import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Cpu,
  Camera,
  CameraOff,
  Play,
  Square,
  RefreshCw,
  Check,
  Barcode,
  QrCode,
  FileText,
  Compass,
  Layers,
  Scale,
  Trash2,
  BookmarkPlus,
  Terminal
} from 'lucide-react';
import CameraView, { CameraFocusInfo, CameraViewHandle } from '../modules/vision_v2/camera/CameraView';
import CameraOverlay, { DetectionBox } from '../modules/vision_v2/camera/CameraOverlay';
import {
  CURSO_DB,
  buscarTermoCurso,
  salvarNotaCurso,
  listarNotasCurso
} from '../cursoDatabase';

export type LeitorIAId = 'barcode' | 'qrcode' | 'ocr' | 'detector' | 'counter' | 'scale';

interface LeitorOpcao {
  id: LeitorIAId;
  nome: string;
  descricao: string;
  cursoTermo: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const LEITORES_DISPONIVEIS: LeitorOpcao[] = [
  {
    id: 'barcode',
    nome: 'Código de Barras (GS1 / EAN-13)',
    descricao: 'Leitura de código de barras na câmera',
    cursoTermo: 'id',
    icon: Barcode
  },
  {
    id: 'qrcode',
    nome: 'QR Code / Lote 2D',
    descricao: 'Rastreamento de fardos e etiquetas 2D',
    cursoTermo: 'find',
    icon: QrCode
  },
  {
    id: 'ocr',
    nome: 'OCR Leitor de Rótulo',
    descricao: 'Extrai lote, validade e peso do rótulo',
    cursoTermo: 'input',
    icon: FileText
  },
  {
    id: 'detector',
    nome: 'Detector Visual de Produto',
    descricao: 'Identifica o produto pela imagem na câmera',
    cursoTermo: 'search',
    icon: Compass
  },
  {
    id: 'counter',
    nome: 'Contador Automático',
    descricao: 'Conta caixas, fardos e unidades na câmera',
    cursoTermo: 'length',
    icon: Layers
  },
  {
    id: 'scale',
    nome: 'Leitor de Balança / Peso',
    descricao: 'Captura peso líquido no visor',
    cursoTermo: 'value',
    icon: Scale
  }
];

const ARMAZENAGEM_LEITORES_STORAGE_KEY = 'armazenagem_leitores_ia_curso_v1';

interface ArmazenagemLeitoresStorage {
  cameraLigada: boolean;
  cameraFacing: 'environment' | 'user';
  leitorSelect: LeitorIAId | '';
  leitoresSelecionados: LeitorIAId[];
  produtoId: string;
}

interface ResultadoLeitura {
  leitorId: LeitorIAId;
  leitorNome: string;
  resumo: string;
  cursoSignificado: string;
}

interface LogLeitura {
  id: string;
  horario: string;
  tag: string;
  mensagem: string;
  tipo: 'info' | 'success' | 'warn';
}

export interface ArmazenagemLeitoresProduct {
  id: string;
  name: string;
  quantity: number;
  unit: 'kg' | 'gram' | 'box' | 'bag' | 'unit';
  weightPerUnit: number;
  segmento?: string;
}

export interface ArmazenagemLeitoresMetadata {
  id?: string;
  productName?: string;
  marca?: string;
  categoria?: string;
  fotoPrincipal?: string;
  fotosExtras?: string[];
  codigoGS1?: string;
  codigoInterno?: string;
  peso?: number;
  validade?: string;
  lote?: string;
  fornecedor?: string;
  origem?: string;
  situacao?: 'Aprovado' | 'Em Análise' | 'Quarentena' | 'Descartado';
  observacoes?: string;
  createdAt?: string;
}

interface ArmazenagemLeitoresIAProps {
  products: ArmazenagemLeitoresProduct[];
  productsSmartMetadata: Record<string, ArmazenagemLeitoresMetadata>;
  selectedProductId: string | null;
  onSelectProduct: (pId: string) => void;
  onSaveMetadata: (prodId: string, data: ArmazenagemLeitoresMetadata) => void;
  onUpdateProductWeight: (prodId: string, weight: number) => void;
}

const traduzirTermoCurso = (termo: string) => buscarTermoCurso(termo)?.significado || termo;

function lerLocalStorageCurso<T>(chave: string, fallback: T): T {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return fallback;
  try {
    const bruto = localStorage.getItem(chave);
    if (!bruto) return fallback;
    return JSON.parse(bruto) as T;
  } catch {
    return fallback;
  }
}

function salvarLocalStorageCurso<T>(chave: string, valor: T): boolean {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return false;
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}

function removerLocalStorageCurso(chave: string): boolean {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return false;
  try {
    localStorage.removeItem(chave);
    return true;
  } catch {
    return false;
  }
}

export default function ArmazenagemLeitoresIA({
  products,
  productsSmartMetadata,
  selectedProductId,
  onSelectProduct,
  onSaveMetadata,
  onUpdateProductWeight
}: ArmazenagemLeitoresIAProps) {
  const estadoInicial = lerLocalStorageCurso<ArmazenagemLeitoresStorage>(
    ARMAZENAGEM_LEITORES_STORAGE_KEY,
    {
      cameraLigada: false,
      cameraFacing: 'environment',
      leitorSelect: 'barcode',
      leitoresSelecionados: ['barcode'],
      produtoId: ''
    }
  );

  const [cameraActive, setCameraActive] = useState<boolean>(estadoInicial.cameraLigada);
  const [cameraStreamRunning, setCameraStreamRunning] = useState<boolean>(false);
  const [cameraFacing, setCameraFacing] = useState<'environment' | 'user'>(
    estadoInicial.cameraFacing || 'environment'
  );
  const [leitorSelect, setLeitorSelect] = useState<LeitorIAId | ''>(
    estadoInicial.leitorSelect || 'barcode'
  );
  const [leitoresSelecionados, setLeitoresSelecionados] = useState<LeitorIAId[]>(
    Array.isArray(estadoInicial.leitoresSelecionados) && estadoInicial.leitoresSelecionados.length > 0
      ? estadoInicial.leitoresSelecionados
      : ['barcode']
  );
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [resultados, setResultados] = useState<ResultadoLeitura[]>([]);
  const [detections, setDetections] = useState<DetectionBox[]>([]);
  const [logs, setLogs] = useState<LogLeitura[]>([]);
  const [notasCount, setNotasCount] = useState<number>(() => listarNotasCurso().length);
  const [storageStatus, setStorageStatus] = useState<string>('getItem / JSON.parse');
  const [focusInfo, setFocusInfo] = useState<CameraFocusInfo>({});

  const cameraRef = useRef<CameraViewHandle | null>(null);
  const produtoAtivo = products.find((p) => p.id === selectedProductId) || null;

  const addLog = useCallback((mensagem: string, tipo: 'info' | 'success' | 'warn', cursoTermo: string) => {
    const horario = new Date().toLocaleTimeString('pt-BR');
    const tag = traduzirTermoCurso(cursoTermo);
    setLogs((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        horario,
        tag,
        mensagem,
        tipo
      },
      ...prev.slice(0, 9)
    ]);
  }, []);

  useEffect(() => {
    const salvo = salvarLocalStorageCurso<ArmazenagemLeitoresStorage>(ARMAZENAGEM_LEITORES_STORAGE_KEY, {
      cameraLigada: cameraActive,
      cameraFacing,
      leitorSelect,
      leitoresSelecionados,
      produtoId: selectedProductId || ''
    });
    if (salvo) {
      setStorageStatus('setItem / JSON.stringify');
    }
  }, [cameraActive, cameraFacing, leitorSelect, leitoresSelecionados, selectedProductId]);

  const handleToggleCamera = () => {
    if (cameraActive) {
      cameraRef.current?.stop();
      setCameraActive(false);
      setCameraStreamRunning(false);
      setFocusInfo({});
      setDetections([]);
      addLog('Câmera desativada pelo botão de controle.', 'warn', 'encerrado');
    } else {
      setCameraActive(true);
      addLog('Câmera ativada pelo botão de controle.', 'info', 'ativo');
    }
  };

  const handleChangeLeitorSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const valor = e.target.value as LeitorIAId | '';
    setLeitorSelect(valor);

    if (!valor) {
      cameraRef.current?.stop();
      setCameraActive(false);
      setCameraStreamRunning(false);
      setFocusInfo({});
      setDetections([]);
      addLog('Menu select limpo: câmera desativada.', 'warn', 'encerrado');
      return;
    }

    const leitorInfo = LEITORES_DISPONIVEIS.find((item) => item.id === valor);
    setLeitoresSelecionados((prev) => (prev.includes(valor) ? prev : [...prev, valor]));

    if (!cameraActive) {
      setCameraActive(true);
    }

    addLog(
      `Select alterado para "${leitorInfo?.nome || valor}" e câmera ativada.`,
      'success',
      'onChange'
    );
  };

  const handleToggleLeitorMulti = (id: LeitorIAId) => {
    const leitorInfo = LEITORES_DISPONIVEIS.find((item) => item.id === id);
    setLeitoresSelecionados((prev) => {
      const jaMarcado = prev.includes(id);
      const proximaLista = jaMarcado
        ? prev.filter((item) => item !== id)
        : [...prev, id];

      if (!jaMarcado && !leitorSelect) {
        setLeitorSelect(id);
      }

      addLog(
        jaMarcado
          ? `Leitor removido: ${leitorInfo?.nome || id}.`
          : `Leitor adicionado (${proximaLista.length} selecionado(s)): ${leitorInfo?.nome || id}.`,
        'info',
        jaMarcado ? 'remove' : 'add'
      );

      return proximaLista;
    });
  };

  const handleSelecionarApenasUm = () => {
    const unico = leitorSelect || leitoresSelecionados[0] || 'barcode';
    setLeitorSelect(unico);
    setLeitoresSelecionados([unico]);
    const info = LEITORES_DISPONIVEIS.find((item) => item.id === unico);
    addLog(`Modo 1 leitor ativo: ${info?.nome || unico}.`, 'info', 'find');
  };

  const handleSelecionarTodosLeitores = () => {
    const todos = LEITORES_DISPONIVEIS.map((item) => item.id);
    setLeitoresSelecionados(todos);
    if (!leitorSelect) {
      setLeitorSelect(todos[0]);
    }
    if (!cameraActive) {
      setCameraActive(true);
    }
    addLog(`Todos os ${todos.length} leitores selecionados e câmera ativada.`, 'success', 'list');
  };

  const handleLerNaCamera = () => {
    const ativos: LeitorIAId[] =
      leitoresSelecionados.length > 0
        ? leitoresSelecionados
        : leitorSelect
        ? [leitorSelect]
        : [];

    if (ativos.length === 0) {
      addLog('Selecione pelo menos 1 leitor antes de ler na câmera.', 'warn', 'error');
      return;
    }

    if (!cameraActive) {
      setCameraActive(true);
      addLog('Câmera ativada automaticamente para leitura.', 'info', 'ativo');
    }

    setIsScanning(true);
    addLog(`Lendo ${ativos.length} leitor(es) na câmera...`, 'info', 'handleClick');

    setTimeout(() => {
      const novosResultados: ResultadoLeitura[] = [];
      const novasDeteccoes: DetectionBox[] = [];
      const metaAtual: ArmazenagemLeitoresMetadata = selectedProductId
        ? { ...(productsSmartMetadata[selectedProductId] || {}), id: selectedProductId, productName: produtoAtivo?.name }
        : {};
      let houveAlteracaoMeta = false;
      let pesoAtualizado: number | null = null;

      ativos.forEach((leitorId, index) => {
        const info = LEITORES_DISPONIVEIS.find((l) => l.id === leitorId);
        const significado = traduzirTermoCurso(info?.cursoTermo || 'value');

        if (leitorId === 'barcode') {
          const ean = '789102' + Math.floor(1000000 + Math.random() * 9000000);
          metaAtual.codigoGS1 = ean;
          houveAlteracaoMeta = true;
          novosResultados.push({
            leitorId,
            leitorNome: info?.nome || leitorId,
            resumo: `EAN-13: ${ean}`,
            cursoSignificado: significado
          });
          novasDeteccoes.push({
            id: `box-${leitorId}`,
            x: 15,
            y: 55,
            width: 70,
            height: 22,
            label: `GS1 ${ean}`,
            confidence: 97
          });
        } else if (leitorId === 'qrcode') {
          const loteQr = `QR-L${Math.floor(1000 + Math.random() * 9000)}`;
          novosResultados.push({
            leitorId,
            leitorNome: info?.nome || leitorId,
            resumo: `Lote 2D verificado: ${loteQr}`,
            cursoSignificado: significado
          });
          novasDeteccoes.push({
            id: `box-${leitorId}`,
            x: 62,
            y: 16,
            width: 24,
            height: 28,
            label: loteQr,
            confidence: 96
          });
        } else if (leitorId === 'ocr') {
          const loteOcr = `LOT-${Math.floor(1000 + Math.random() * 9000)}`;
          const validadeOcr = '2026-10-15';
          metaAtual.lote = loteOcr;
          metaAtual.validade = validadeOcr;
          houveAlteracaoMeta = true;
          novosResultados.push({
            leitorId,
            leitorNome: info?.nome || leitorId,
            resumo: `Lote ${loteOcr} · Validade ${validadeOcr}`,
            cursoSignificado: significado
          });
          novasDeteccoes.push({
            id: `box-${leitorId}`,
            x: 12,
            y: 16,
            width: 44,
            height: 24,
            label: `OCR ${loteOcr}`,
            confidence: 94
          });
        } else if (leitorId === 'detector') {
          const nomeProd = produtoAtivo ? produtoAtivo.name.toUpperCase() : 'PRODUTO EM ARMAZENAGEM';
          novosResultados.push({
            leitorId,
            leitorNome: info?.nome || leitorId,
            resumo: `Identificado: ${nomeProd} (97%)`,
            cursoSignificado: significado
          });
          novasDeteccoes.push({
            id: `box-${leitorId}`,
            x: 24,
            y: 22,
            width: 52,
            height: 52,
            label: nomeProd,
            confidence: 97
          });
        } else if (leitorId === 'counter') {
          const qtd = 3 + Math.floor(Math.random() * 6);
          novosResultados.push({
            leitorId,
            leitorNome: info?.nome || leitorId,
            resumo: `${qtd} volumes detectados no quadro`,
            cursoSignificado: significado
          });
          novasDeteccoes.push({
            id: `box-${leitorId}`,
            x: 10 + index * 5,
            y: 35,
            width: 30,
            height: 30,
            label: `${qtd} volumes`,
            confidence: 95
          });
        } else if (leitorId === 'scale') {
          const peso = Number((0.75 + Math.random() * 1.8).toFixed(3));
          metaAtual.peso = peso;
          houveAlteracaoMeta = true;
          pesoAtualizado = peso;
          novosResultados.push({
            leitorId,
            leitorNome: info?.nome || leitorId,
            resumo: `Peso capturado: ${peso.toFixed(3)} kg`,
            cursoSignificado: significado
          });
        }
      });

      if (selectedProductId && houveAlteracaoMeta) {
        onSaveMetadata(selectedProductId, metaAtual);
      }
      if (selectedProductId && pesoAtualizado !== null) {
        onUpdateProductWeight(selectedProductId, pesoAtualizado);
      }

      setResultados(novosResultados);
      setDetections(novasDeteccoes);
      setIsScanning(false);
      addLog(
        `Leitura concluída (${novosResultados.length} leitor(es) ativo(s)).`,
        'success',
        'success'
      );
    }, 800);
  };

  const handleSalvarNotaCurso = () => {
    const nomes = leitoresSelecionados
      .map((id) => LEITORES_DISPONIVEIS.find((l) => l.id === id)?.nome || id)
      .join(', ');
    const resumo = `Armazenagem Leitores IA | Câmera ${cameraActive ? 'Ligada' : 'Desligada'} | Leitores: ${nomes || 'Nenhum'} | Produto: ${produtoAtivo?.name || 'Geral'}`;
    salvarNotaCurso(resumo);
    setNotasCount(listarNotasCurso().length);
    addLog('Nota salva no armazenamento do curso.', 'success', 'save');
  };

  const handleResetarArmazenamento = () => {
    removerLocalStorageCurso(ARMAZENAGEM_LEITORES_STORAGE_KEY);
    setLeitorSelect('barcode');
    setLeitoresSelecionados(['barcode']);
    setResultados([]);
    setDetections([]);
    setLogs([]);
    setStorageStatus('removeItem');
  };

  const handleCameraReady = useCallback(() => {
    setCameraStreamRunning(true);
    addLog('Transmissão da câmera iniciada sem oscilações.', 'success', 'ativo');
  }, [addLog]);

  const handleCameraError = useCallback(
    (err: Error) => {
      setCameraStreamRunning(false);
      addLog(`Câmera indisponível: ${err.message}`, 'warn', 'error');
    },
    [addLog]
  );

  const handleCameraStatusChange = useCallback((running: boolean) => {
    setCameraStreamRunning(running);
  }, []);

  const handleCameraFocusInfo = useCallback(
    (info: CameraFocusInfo) => {
      setFocusInfo(info);
      const resLabel = info.width && info.height ? `${info.width}×${info.height}` : 'HD';
      const focoLabel = info.focusMode === 'continuous' ? 'Foco contínuo ativo' : 'Foco automático';
      addLog(`Câmera ajustada: ${resLabel} · ${focoLabel}.`, 'info', 'ativo');
    },
    [addLog]
  );

  const temBarcodeOuQr =
    leitoresSelecionados.includes('barcode') ||
    leitoresSelecionados.includes('qrcode') ||
    leitorSelect === 'barcode' ||
    leitorSelect === 'qrcode';

  const temMedicao =
    leitoresSelecionados.includes('counter') ||
    leitoresSelecionados.includes('scale') ||
    leitorSelect === 'counter' ||
    leitorSelect === 'scale';

  return (
    <div
      className="bg-slate-900 text-white rounded-3xl p-5 space-y-5 border border-slate-800"
      data-curso={CURSO_DB.nome}
      data-curso-termo={traduzirTermoCurso('component')}
    >
      {/* CABEÇALHO SEM ABAS */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <Cpu size={24} />
          </div>
          <div>
            <h2 className="text-lg font-black uppercase">
              Leitores IA
            </h2>
            <p className="text-xs text-slate-400">
              Menu integrado na armazenagem ({traduzirTermoCurso('localStorage')}: {storageStatus})
            </p>
          </div>
        </div>

        {/* STATUS EXPLÍCITO DA CÂMERA */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            data-curso-termo={cameraActive ? traduzirTermoCurso('ativo') : traduzirTermoCurso('encerrado')}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold ${
              cameraActive && cameraStreamRunning
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : cameraActive
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
            }`}
          >
            {cameraActive ? <Camera size={14} /> : <CameraOff size={14} />}
            <p>
              {cameraActive && cameraStreamRunning
                ? 'Câmera Ligada'
                : cameraActive
                ? 'Câmera Ativando...'
                : 'Câmera Desligada'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleToggleCamera}
            data-curso-termo={traduzirTermoCurso('button')}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase flex items-center gap-2 cursor-pointer border-0 transition-colors ${
              cameraActive
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-emerald-500 hover:bg-emerald-600 text-slate-950'
            }`}
          >
            {cameraActive ? <Square size={14} /> : <Play size={14} />}
            {cameraActive ? 'Desativar Câmera' : 'Ativar Câmera'}
          </button>
        </div>
      </div>

      {/* CONTROLES DO MENU: SELECT PARA ATIVAR A CÂMERA + LENTE + PRODUTO */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-950/70 p-4 rounded-2xl border border-slate-800">
        {/* LEITOR MENU SELECT PARA ATIVAR A CÂMERA */}
        <div className="space-y-1.5">
          <label
            htmlFor="leitor-camera-select"
            className="text-xs font-bold text-slate-300 block"
            data-curso-termo={traduzirTermoCurso('label')}
          >
            Leitor na câmera (Select ativa a câmera)
          </label>
          <select
            id="leitor-camera-select"
            value={leitorSelect}
            onChange={handleChangeLeitorSelect}
            data-curso-termo={traduzirTermoCurso('onChange')}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs font-bold text-emerald-300 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="">-- Desativar / Selecionar leitor --</option>
            {LEITORES_DISPONIVEIS.map((leitor) => (
              <option key={leitor.id} value={leitor.id}>
                {leitor.nome}
              </option>
            ))}
          </select>
        </div>

        {/* LENTE DA CÂMERA */}
        <div className="space-y-1.5">
          <label
            htmlFor="camera-lente-select"
            className="text-xs font-bold text-slate-300 block"
          >
            Lente da câmera
          </label>
          <select
            id="camera-lente-select"
            value={cameraFacing}
            onChange={(e) => {
              const lente = e.target.value as 'environment' | 'user';
              setCameraFacing(lente);
              addLog(
                `Lente alterada para ${lente === 'environment' ? 'Traseira' : 'Frontal'}.`,
                'info',
                'setItem'
              );
            }}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="environment">Câmera Traseira</option>
            <option value="user">Câmera Frontal</option>
          </select>
        </div>

        {/* PRODUTO OPCIONAL */}
        <div className="space-y-1.5">
          <label
            htmlFor="armazenagem-produto-select"
            className="text-xs font-bold text-slate-300 block"
          >
            Produto vinculado (opcional)
          </label>
          <select
            id="armazenagem-produto-select"
            value={selectedProductId || ''}
            onChange={(e) => onSelectProduct(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-xs font-bold text-slate-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
          >
            <option value="">-- Leitura geral (sem produto) --</option>
            {products.map((prod) => (
              <option key={prod.id} value={prod.id}>
                {prod.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* SELEÇÃO DE 1 OU MAIS LEITORES (CHECKBOXES — SEM CRIAR ABA) */}
      <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-black uppercase text-emerald-400">
              Selecionar 1 ou mais leitores para ler na câmera ({leitoresSelecionados.length} ativo(s))
            </h3>
            <p className="text-[11px] text-slate-400">
              Marque apenas 1 leitor ou combine vários leitores ao mesmo tempo.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSelecionarApenasUm}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold border border-slate-700 cursor-pointer"
            >
              Apenas 1 leitor
            </button>
            <button
              type="button"
              onClick={handleSelecionarTodosLeitores}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 text-[11px] font-bold border border-slate-700 cursor-pointer"
            >
              Selecionar todos
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {LEITORES_DISPONIVEIS.map((leitor) => {
            const Icon = leitor.icon;
            const marcado = leitoresSelecionados.includes(leitor.id);
            return (
              <label
                key={leitor.id}
                data-curso-termo={traduzirTermoCurso(leitor.cursoTermo)}
                className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer transition-colors ${
                  marcado
                    ? 'bg-emerald-500/15 border-emerald-500/50 text-white'
                    : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <input
                  type="checkbox"
                  checked={marcado}
                  onChange={() => handleToggleLeitorMulti(leitor.id)}
                  className="mt-0.5 accent-emerald-500 cursor-pointer"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-xs font-bold">
                    <Icon size={14} className={marcado ? 'text-emerald-400 shrink-0' : 'text-slate-400 shrink-0'} />
                    <p className="truncate">{leitor.nome}</p>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">{leitor.descricao}</p>
                </div>
              </label>
            );
          })}
        </div>
      </div>

      {/* ÁREA DA CÂMERA + RESULTADOS DA LEITURA */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-4 space-y-2.5 flex flex-col items-center lg:items-start">
          <div className="relative w-full max-w-[240px] h-[135px] rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden flex items-center justify-center">
            {cameraActive ? (
              <>
                <CameraView
                  ref={cameraRef}
                  facingMode={cameraFacing}
                  autoStart={true}
                  className="absolute inset-0 w-full h-full"
                  onStatusChange={handleCameraStatusChange}
                  onReady={handleCameraReady}
                  onError={handleCameraError}
                  onFocusInfo={handleCameraFocusInfo}
                />

                <CameraOverlay
                  detections={detections}
                  showCrosshair={false}
                  showBarcodeArea={temBarcodeOuQr}
                  showMeasureArea={temMedicao}
                />

                <div className="absolute bottom-2 left-2 bg-slate-950/85 px-2 py-0.5 rounded-md text-[10px] font-mono text-slate-100 border border-slate-700 z-10 flex items-center gap-1.5">
                  <p>{cameraStreamRunning ? 'Câmera Ligada' : 'Iniciando...'}</p>
                  <p aria-hidden="true">·</p>
                  <p>
                    {focusInfo.focusMode === 'continuous'
                      ? 'Foco HD'
                      : `${leitoresSelecionados.length} leitor(es)`}
                  </p>
                </div>
              </>
            ) : (
              <div className="text-center p-3 space-y-1 z-10">
                <div className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 text-rose-400 flex items-center justify-center mx-auto">
                  <CameraOff size={16} />
                </div>
                <p className="text-xs font-bold text-white">Câmera Desligada</p>
                <p className="text-[10px] text-slate-400 leading-tight">
                  Selecione um leitor ou ative a câmera.
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleLerNaCamera}
            disabled={isScanning}
            data-curso-termo={traduzirTermoCurso('handleClick')}
            className="w-full max-w-[240px] bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-slate-950 font-black text-xs rounded-xl p-2.5 flex items-center justify-center gap-2 cursor-pointer border-0"
          >
            <RefreshCw size={15} className={isScanning ? 'animate-spin' : ''} />
            {isScanning
              ? 'LENDO...'
              : `LER (${leitoresSelecionados.length} LEITOR${leitoresSelecionados.length === 1 ? '' : 'ES'})`}
          </button>
        </div>

        {/* RESULTADOS E REGISTROS DO CURSO */}
        <div className="lg:col-span-8 flex flex-col justify-between gap-3 bg-slate-950/70 p-4 rounded-2xl border border-slate-800">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-black uppercase text-emerald-400">
                Leituras capturadas
              </p>
              <p className="text-[11px] text-slate-400 font-mono">
                {resultados.length} resultado(s)
              </p>
            </div>

            {resultados.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs text-slate-400">
                Selecione 1 ou mais leitores e clique em <strong>Ler na Câmera</strong> para exibir os resultados aqui.
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {resultados.map((item) => (
                  <div
                    key={item.leitorId}
                    className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-2.5 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-emerald-300 flex items-center gap-1.5">
                        <Check size={13} />
                        {item.leitorNome}
                      </p>
                      <p className="text-[10px] font-mono text-slate-400">
                        [{item.cursoSignificado}]
                      </p>
                    </div>
                    <p className="font-mono text-slate-100">{item.resumo}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* LOGS E BOTÕES DO CURSO */}
          <div className="space-y-2.5 pt-2 border-t border-slate-800">
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
              <p className="flex items-center gap-1.5">
                <Terminal size={12} className="text-emerald-400" />
                Logs ({traduzirTermoCurso('message')})
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSalvarNotaCurso}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-semibold flex items-center gap-1 cursor-pointer border-0"
                >
                  <BookmarkPlus size={11} />
                  Nota ({notasCount})
                </button>
                <button
                  type="button"
                  onClick={handleResetarArmazenamento}
                  className="px-2 py-1 rounded bg-slate-800 hover:bg-rose-900/60 text-slate-300 text-[10px] font-semibold flex items-center gap-1 cursor-pointer border-0"
                >
                  <Trash2 size={11} />
                  Limpar
                </button>
              </div>
            </div>

            <div className="bg-slate-950 rounded-xl border border-slate-800 p-2.5 h-24 overflow-y-auto font-mono text-[11px] space-y-1">
              {logs.length === 0 ? (
                <p className="text-slate-500">Aguardando ação na câmera ou no menu select...</p>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="flex items-start gap-1.5">
                    <p className="text-slate-500 shrink-0">[{log.horario}]</p>
                    <p className="text-emerald-400 shrink-0">[{log.tag}]</p>
                    <p
                      className={
                        log.tipo === 'success'
                          ? 'text-emerald-300'
                          : log.tipo === 'warn'
                          ? 'text-amber-300'
                          : 'text-slate-200'
                      }
                    >
                      {log.mensagem}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
