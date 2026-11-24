import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  X, Camera, CameraOff, Barcode, QrCode, Cpu, Scale, FileText, CheckSquare,
  Package, Image, Plus, Terminal, Check, Upload, Compass, Layers, Monitor,
  Play, Square, RefreshCw, Database, ChevronDown, Trash2, BookmarkPlus
} from 'lucide-react';
import { motion } from 'motion/react';
import CameraView, { CameraViewHandle } from '../modules/vision_v2/camera/CameraView';
import CameraOverlay, { DetectionBox } from '../modules/vision_v2/camera/CameraOverlay';
import {
  CURSO_DB,
  buscarTermoCurso,
  pesquisarCurso,
  salvarNotaCurso,
  listarNotasCurso
} from '../cursoDatabase';

const traduzirTermoCurso = (termo: string) => buscarTermoCurso(termo)?.significado || termo;
const obterResumoCurso = () => ({
  nome: CURSO_DB.nome,
  buscarTermoCurso,
  pesquisarCurso,
  traduzirTermoCurso
});

const VISION_STORAGE_KEY = 'vision_painel_ia_storage_v1';
const VISION_LOGS_STORAGE_KEY = 'vision_painel_ia_logs_v1';

interface ProductMetadata {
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
}

interface VisionAIModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Array<{
    id: string;
    name: string;
    quantity: number;
    unit: 'kg' | 'gram' | 'box' | 'bag' | 'unit';
    weightPerUnit: number;
    segmento?: string;
  }>;
  productsSmartMetadata: Record<string, ProductMetadata>;
  selectedProductId: string | null;
  onSelectProduct: (pId: string) => void;
  onSaveMetadata: (prodId: string, data: ProductMetadata) => void;
  onUpdateProductWeight: (prodId: string, weight: number) => void;
}

type TabType =
  | 'overview'
  | 'barcode'
  | 'qrcode'
  | 'detector'
  | 'counter'
  | 'ocr'
  | 'scale'
  | 'evidence'
  | 'conference'
  | 'inventory';

type CameraPanelPreset = 'ia-auto' | 'ia-leitura' | 'ia-contagem' | 'ia-auditoria';

interface VisionLogEntry {
  id: string;
  msg: string;
  type: 'info' | 'success' | 'warn';
  timestamp: string;
  cursoTag?: string;
}

interface VisionStoredConfig {
  cameraLigada: boolean;
  cameraFacing: 'environment' | 'user';
  painelModo: CameraPanelPreset;
  abaAtiva: TabType;
  produtoId?: string | null;
}

function lerArmazenagemCurso<T>(chave: string, fallback: T): T {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return fallback;
  try {
    const bruto = localStorage.getItem(chave);
    if (!bruto) return fallback;
    return JSON.parse(bruto) as T;
  } catch {
    return fallback;
  }
}

function salvarArmazenagemCurso<T>(chave: string, valor: T): boolean {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return false;
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}

function removerArmazenagemCurso(chave: string): boolean {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return false;
  try {
    localStorage.removeItem(chave);
    return true;
  } catch {
    return false;
  }
}

const PAINEL_CAMERA_MODOS: Array<{
  id: CameraPanelPreset;
  label: string;
  tab: TabType;
  cursoTermo: string;
}> = [
  { id: 'ia-auto', label: 'IA Auto (Visão Geral)', tab: 'overview', cursoTermo: 'default' },
  { id: 'ia-leitura', label: 'Leitura GS1 / OCR', tab: 'barcode', cursoTermo: 'find' },
  { id: 'ia-contagem', label: 'Detector & Contagem', tab: 'counter', cursoTermo: 'list' },
  { id: 'ia-auditoria', label: 'Evidências & Carga', tab: 'evidence', cursoTermo: 'save' }
];

const MODULOS_LATERAIS: Array<{
  id: TabType;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  cursoTermo: string;
}> = [
  { id: 'overview', label: 'Visão Geral', icon: Monitor, cursoTermo: 'component' },
  { id: 'barcode', label: 'Código de Barras', icon: Barcode, cursoTermo: 'id' },
  { id: 'qrcode', label: 'QR Code', icon: QrCode, cursoTermo: 'find' },
  { id: 'detector', label: 'Detector de Produtos', icon: Compass, cursoTermo: 'search' },
  { id: 'counter', label: 'Contador Automático', icon: Layers, cursoTermo: 'length' },
  { id: 'ocr', label: 'OCR Leitor de Texto', icon: FileText, cursoTermo: 'input' },
  { id: 'scale', label: 'Leitor de Balança', icon: Scale, cursoTermo: 'value' },
  { id: 'evidence', label: 'Evidências & Fotos', icon: Image, cursoTermo: 'save' },
  { id: 'conference', label: 'Conferência Carga', icon: CheckSquare, cursoTermo: 'update' },
  { id: 'inventory', label: 'Inventário Rápido', icon: Package, cursoTermo: 'list' }
];

export default function VisionAIModal({
  isOpen,
  onClose,
  products,
  productsSmartMetadata,
  selectedProductId,
  onSelectProduct,
  onSaveMetadata,
  onUpdateProductWeight
}: VisionAIModalProps) {
  const resumoCurso = obterResumoCurso();

  const storedConfig = lerArmazenagemCurso<VisionStoredConfig>(VISION_STORAGE_KEY, {
    cameraLigada: true,
    cameraFacing: 'environment',
    painelModo: 'ia-auto',
    abaAtiva: 'overview',
    produtoId: null
  });

  const [activeTab, setActiveTab] = useState<TabType>(storedConfig.abaAtiva || 'overview');
  const [cameraActive, setCameraActive] = useState<boolean>(storedConfig.cameraLigada ?? true);
  const [cameraStreamRunning, setCameraStreamRunning] = useState<boolean>(false);
  const [cameraFacing, setCameraFacing] = useState<'environment' | 'user'>(
    storedConfig.cameraFacing || 'environment'
  );
  const [cameraPanelPreset, setCameraPanelPreset] = useState<CameraPanelPreset>(
    storedConfig.painelModo || 'ia-auto'
  );
  const [isClickSelectOpen, setIsClickSelectOpen] = useState<boolean>(false);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [logs, setLogs] = useState<VisionLogEntry[]>(() =>
    lerArmazenagemCurso<VisionLogEntry[]>(VISION_LOGS_STORAGE_KEY, [])
  );
  const [notasCursoCount, setNotasCursoCount] = useState<number>(() => listarNotasCurso().length);
  const [storageFeedback, setStorageFeedback] = useState<string>('getItem / JSON.parse');

  const cameraRef = useRef<CameraViewHandle | null>(null);
  const clickSelectContainerRef = useRef<HTMLDivElement | null>(null);

  const currentProduct = products.find((p) => p.id === selectedProductId);
  const activeMeta = selectedProductId ? (productsSmartMetadata[selectedProductId] ?? null) : null;

  // OCR state
  const [ocrText, setOcrText] = useState<string>('');
  const [ocrResult, setOcrResult] = useState<{ lote?: string; validade?: string; peso?: number }>({});

  // Barcode / GS1 state
  const [scannedCode, setScannedCode] = useState<string>('');
  const [barcodeResult, setBarcodeResult] = useState<{ format?: string; category?: string; manufacturer?: string }>({});

  // Object Counter state
  const [counterCount, setCounterCount] = useState<number>(0);
  const [counterType, setCounterType] = useState<string>('Unidades');

  // Scale state
  const [scaleConnection, setScaleConnection] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [scaleWeight, setScaleWeight] = useState<number>(0);
  const [scaleMethod, setScaleMethod] = useState<'bluetooth' | 'usb' | 'serial' | 'ocr'>('bluetooth');

  // Evidence state
  const [evidenceNotes, setEvidenceNotes] = useState<string>('');
  const [evidencePhotos, setEvidencePhotos] = useState<string[]>([]);
  const [evidenceMainPhoto, setEvidenceMainPhoto] = useState<string>('');

  // Conference state
  const [confQuantity, setConfQuantity] = useState<number>(0);
  const [confStatus, setConfStatus] = useState<'pending' | 'verified' | 'failed'>('pending');

  // Bounding box overlays
  const [detections, setDetections] = useState<DetectionBox[]>([]);

  const addLog = useCallback((msg: string, type: 'info' | 'success' | 'warn' = 'info', cursoTermo?: string) => {
    const time = new Date().toLocaleTimeString('pt-BR');
    const termoTraduzido = cursoTermo ? traduzirTermoCurso(cursoTermo) : undefined;
    setLogs((prev) => {
      const next: VisionLogEntry[] = [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          msg,
          type,
          timestamp: time,
          cursoTag: termoTraduzido
        },
        ...prev.slice(0, 19)
      ];
      salvarArmazenagemCurso(VISION_LOGS_STORAGE_KEY, next);
      return next;
    });
  }, []);

  // Persistir configurações do Painel Vision via setItem + JSON.stringify
  useEffect(() => {
    const ok = salvarArmazenagemCurso<VisionStoredConfig>(VISION_STORAGE_KEY, {
      cameraLigada: cameraActive,
      cameraFacing,
      painelModo: cameraPanelPreset,
      abaAtiva: activeTab,
      produtoId: selectedProductId
    });
    if (ok) {
      setStorageFeedback('setItem / JSON.stringify');
    }
  }, [cameraActive, cameraFacing, cameraPanelPreset, activeTab, selectedProductId]);

  // Fechar dropdown Click Select ao clicar fora
  useEffect(() => {
    if (!isClickSelectOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        clickSelectContainerRef.current &&
        !clickSelectContainerRef.current.contains(event.target as Node)
      ) {
        setIsClickSelectOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isClickSelectOpen]);

  // Restaurar produto armazenado caso nenhum esteja selecionado ao abrir
  useEffect(() => {
    if (!isOpen) return;
    const saved = lerArmazenagemCurso<VisionStoredConfig | null>(VISION_STORAGE_KEY, null);
    if (saved?.produtoId && !selectedProductId && products.some((p) => p.id === saved.produtoId)) {
      onSelectProduct(saved.produtoId);
    }
  }, [isOpen, products, selectedProductId, onSelectProduct]);

  // Carregar evidências do produto ativo
  useEffect(() => {
    if (selectedProductId && activeMeta) {
      setEvidenceNotes(activeMeta.observacoes || '');
      const nextExtras = activeMeta.fotosExtras || [];
      setEvidencePhotos((prev) =>
        prev.length === nextExtras.length && prev.every((item, idx) => item === nextExtras[idx])
          ? prev
          : nextExtras
      );
      setEvidenceMainPhoto(activeMeta.fotoPrincipal || '');
      setConfQuantity(currentProduct?.quantity || 1);
      setConfStatus(activeMeta.situacao === 'Aprovado' ? 'verified' : 'pending');
    } else {
      setEvidenceNotes('');
      setEvidencePhotos((prev) => (prev.length === 0 ? prev : []));
      setEvidenceMainPhoto('');
      setConfQuantity(currentProduct?.quantity || 1);
      setConfStatus('pending');
    }
  }, [selectedProductId, activeMeta, currentProduct?.quantity]);

  // Gerar overlays de detecção conforme aba e câmera
  useEffect(() => {
    if (!cameraActive) {
      setDetections([]);
      return;
    }

    let interval: ReturnType<typeof setInterval> | undefined;
    if (activeTab === 'detector') {
      interval = setInterval(() => {
        if (currentProduct) {
          setDetections([
            {
              id: 'det-1',
              x: 25 + Math.random() * 6,
              y: 20 + Math.random() * 6,
              width: 45 + Math.random() * 4,
              height: 50 + Math.random() * 4,
              label: `${currentProduct.name.toUpperCase()}`,
              confidence: 90 + Math.floor(Math.random() * 9)
            }
          ]);
        } else {
          setDetections([
            {
              id: 'det-unknown',
              x: 30,
              y: 30,
              width: 40,
              height: 40,
              label: 'AGUARDANDO PRODUTO',
              confidence: 60
            }
          ]);
        }
      }, 1500);
    } else if (activeTab === 'counter') {
      interval = setInterval(() => {
        const count = 3 + Math.floor(Math.random() * 5);
        setCounterCount(count);
        const list: DetectionBox[] = [];
        for (let i = 0; i < count; i++) {
          list.push({
            id: `count-${i}`,
            x: 10 + i * 12 + Math.random() * 4,
            y: 30 + Math.random() * 30,
            width: 10,
            height: 12,
            label: `${currentProduct?.name || 'Item'} #${i + 1}`,
            confidence: 98
          });
        }
        setDetections(list);
      }, 2000);
    } else {
      setDetections([]);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeTab, cameraActive, currentProduct, selectedProductId]);

  if (!isOpen) return null;

  const cameraLigadaReal = cameraActive && cameraStreamRunning;

  const triggerScan = () => {
    if (!cameraActive) {
      addLog('Câmera desligada. Ative a câmera para analisar.', 'warn', 'error');
      return;
    }
    setIsScanning(true);
    addLog(`Processamento iniciado no módulo: ${activeTab.toUpperCase()}`, 'info', 'load');

    setTimeout(() => {
      setIsScanning(false);

      if (activeTab === 'barcode') {
        const generatedCode = '789102' + Math.floor(1000000 + Math.random() * 9000000);
        setScannedCode(generatedCode);
        setBarcodeResult({
          format: 'EAN-13 (GS1 Brasil)',
          category: currentProduct?.segmento || 'Alimentos / Hortifrúti',
          manufacturer: 'Distribuidora Sabor Local Ltda'
        });
        addLog(`Código EAN-13 detectado: ${generatedCode}`, 'success', 'success');

        if (selectedProductId) {
          const updated: ProductMetadata = {
            ...(productsSmartMetadata[selectedProductId] || {}),
            id: selectedProductId,
            codigoGS1: generatedCode,
            productName: currentProduct?.name
          };
          onSaveMetadata(selectedProductId, updated);
          addLog(`Código vinculado ao produto ${currentProduct?.name} e salvo no armazenamento.`, 'success', 'setItem');
        }
      } else if (activeTab === 'qrcode') {
        const qrContent = `https://feiralivre.app/trace/sku-${selectedProductId || '000'}?lot=L${Math.floor(Math.random() * 9000)}`;
        setScannedCode(qrContent);
        addLog(`QR Code / DataMatrix verificado: ${qrContent}`, 'success', 'find');
      } else if (activeTab === 'detector') {
        if (!selectedProductId) {
          addLog('Nenhum produto selecionado para comparação.', 'warn', 'error');
          return;
        }
        addLog(`Detector identificou ${currentProduct?.name} (97.4%).`, 'success', 'success');
      } else if (activeTab === 'counter') {
        addLog(`Contagem finalizada: ${counterCount} volumes (${counterType}).`, 'success', 'list');
      } else if (activeTab === 'ocr') {
        const l = 'LOT-' + Math.floor(Math.random() * 9000 + 1000);
        const val = '2026-10-15';
        const p = Number((0.5 + Math.random() * 2).toFixed(3));
        setOcrResult({ lote: l, validade: val, peso: p });
        setOcrText(`PROD: ${currentProduct?.name || 'ALIMENTO'}\nLOT: ${l}\nVAL: ${val}\nPESO LIQ: ${p} kg\nORIGEM: BRASIL`);
        addLog(`OCR concluído. Lote: ${l}, Validade: ${val}`, 'success', 'success');

        if (selectedProductId) {
          const updated: ProductMetadata = {
            ...(productsSmartMetadata[selectedProductId] || {}),
            id: selectedProductId,
            lote: l,
            validade: val,
            peso: p,
            productName: currentProduct?.name
          };
          onSaveMetadata(selectedProductId, updated);
          onUpdateProductWeight(selectedProductId, p);
          addLog(`Dados OCR salvos na Ficha do produto.`, 'success', 'setItem');
        }
      } else if (activeTab === 'scale') {
        const weightMock = Number((0.8 + Math.random() * 1.5).toFixed(3));
        setScaleWeight(weightMock);
        addLog(`Leitura de peso estabilizada: ${weightMock.toFixed(3)} kg`, 'success', 'value');

        if (selectedProductId) {
          const updated: ProductMetadata = {
            ...(productsSmartMetadata[selectedProductId] || {}),
            id: selectedProductId,
            peso: weightMock,
            productName: currentProduct?.name
          };
          onSaveMetadata(selectedProductId, updated);
          onUpdateProductWeight(selectedProductId, weightMock);
          addLog(`Peso ${weightMock.toFixed(3)} kg gravado para ${currentProduct?.name}.`, 'success', 'update');
        }
      } else {
        addLog(`Leitura de painel concluída no módulo ${activeTab}.`, 'success', 'success');
      }
    }, 1400);
  };

  const connectScale = () => {
    setScaleConnection('connecting');
    addLog(`Iniciando conexão com balança via ${scaleMethod}...`, 'info', 'load');
    setTimeout(() => {
      setScaleConnection('connected');
      const base = currentProduct?.weightPerUnit || 1.15;
      setScaleWeight(base);
      addLog(`Balança conectada e estabilizada (${base.toFixed(3)} kg).`, 'success', 'success');
    }, 1000);
  };

  const saveEvidenceData = () => {
    if (!selectedProductId) {
      addLog('Selecione um produto para salvar as evidências.', 'warn', 'error');
      return;
    }

    const updated: ProductMetadata = {
      ...(productsSmartMetadata[selectedProductId] || {}),
      id: selectedProductId,
      productName: currentProduct?.name,
      fotoPrincipal: evidenceMainPhoto,
      fotosExtras: evidencePhotos,
      observacoes: evidenceNotes
    };

    onSaveMetadata(selectedProductId, updated);
    addLog(`Evidências salvas para o produto ${currentProduct?.name}.`, 'success', 'save');
  };

  const toggleCamera = async () => {
    if (cameraActive) {
      cameraRef.current?.stop();
      setCameraActive(false);
      setCameraStreamRunning(false);
      addLog('Câmera desligada pelo operador.', 'warn', 'encerrado');
    } else {
      setCameraActive(true);
      addLog('Câmera ligada pelo operador.', 'info', 'ativo');
      setTimeout(() => {
        cameraRef.current?.start();
      }, 150);
    }
  };

  const handleSelectCameraFacing = (facing: 'environment' | 'user') => {
    setCameraFacing(facing);
    setStorageFeedback('setItem / JSON.stringify');
    addLog(
      `Click Select: câmera alterada para ${facing === 'environment' ? 'Traseira' : 'Frontal'}.`,
      'info',
      'setItem'
    );
  };

  const handleSelectPanelPreset = (preset: typeof PAINEL_CAMERA_MODOS[number]) => {
    setCameraPanelPreset(preset.id);
    setActiveTab(preset.tab);
    setIsClickSelectOpen(false);
    setStorageFeedback('setItem / JSON.stringify');
    addLog(`Click Select Painel IA Câmera: ${preset.label}.`, 'success', preset.cursoTermo);
  };

  const handleClearStorageLogs = () => {
    removerArmazenagemCurso(VISION_LOGS_STORAGE_KEY);
    setLogs([]);
    setStorageFeedback('removeItem');
  };

  const handleResetVisionStorage = () => {
    removerArmazenagemCurso(VISION_STORAGE_KEY);
    removerArmazenagemCurso(VISION_LOGS_STORAGE_KEY);
    setCameraFacing('environment');
    setCameraPanelPreset('ia-auto');
    setActiveTab('overview');
    setLogs([]);
    setStorageFeedback('removeItem');
  };

  const handleSaveCourseNote = () => {
    const resumoNota = `Vision IA | Câmera ${cameraLigadaReal ? 'Ligada' : 'Desligada'} | Lente ${
      cameraFacing === 'environment' ? 'Traseira' : 'Frontal'
    } | Aba ${activeTab} | Produto ${currentProduct?.name || 'Nenhum'}`;
    salvarNotaCurso(resumoNota);
    setNotasCursoCount(listarNotasCurso().length);
    setStorageFeedback('setItem / JSON.stringify');
    addLog(`Registro salvo em notas do curso (${resumoNota}).`, 'success', 'save');
  };

  const activePresetInfo =
    PAINEL_CAMERA_MODOS.find((m) => m.id === cameraPanelPreset) || PAINEL_CAMERA_MODOS[0];

  return (
    <div
      className="fixed inset-0 bg-slate-950/80 z-50 flex items-center justify-center p-4 overflow-y-auto"
      data-curso={resumoCurso.nome}
    >
      <div className="bg-slate-900 border border-slate-800 rounded-[28px] w-full max-w-6xl overflow-hidden shadow-2xl flex flex-col md:h-[88vh] h-auto font-sans text-slate-100">
        {/* CABEÇALHO (header) */}
        <header
          data-curso-termo={traduzirTermoCurso('header')}
          className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shrink-0"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20 shrink-0">
              <Cpu size={20} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span data-curso-termo={traduzirTermoCurso('title')} className="font-semibold text-slate-300">
                  Vision AI
                </span>
                <span aria-hidden="true">·</span>
                <span data-curso-termo={traduzirTermoCurso('localStorage')}>
                  Armazenagem: {storageFeedback}
                </span>
              </div>
              <h2 className="text-base font-bold text-white tracking-tight truncate">
                Painel Vision IA Câmera
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* INDICADOR EXPLÍCITO: CÂMERA LIGADA / CÂMERA DESLIGADA */}
            <div
              data-curso-termo={cameraActive ? traduzirTermoCurso('ativo') : traduzirTermoCurso('encerrado')}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 ${
                cameraLigadaReal
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : cameraActive
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                  : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
              }`}
            >
              {cameraActive ? <Camera size={14} /> : <CameraOff size={14} />}
              <span>
                {cameraLigadaReal
                  ? 'Câmera Ligada'
                  : cameraActive
                  ? 'Câmera Ligada (Aguardando vídeo)'
                  : 'Câmera Desligada'}
              </span>
            </div>

            {/* SELETOR DO PRODUTO EM CONFERÊNCIA */}
            <div
              data-curso-termo={traduzirTermoCurso('label')}
              className="flex items-center gap-3 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800"
            >
              <div className="text-left">
                <span className="text-[10px] text-slate-400 font-semibold block">
                  Produto ({traduzirTermoCurso('name')})
                </span>
                <select
                  value={selectedProductId || ''}
                  onChange={(e) => {
                    onSelectProduct(e.target.value);
                    addLog(`Produto selecionado alterado.`, 'info', 'onChange');
                  }}
                  data-curso-termo={traduzirTermoCurso('input')}
                  className="bg-transparent text-xs font-bold text-emerald-400 focus:outline-none border-0 p-0 pr-6 cursor-pointer"
                >
                  <option value="" className="bg-slate-900 text-slate-300">
                    -- Selecione um produto --
                  </option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id} className="bg-slate-900 text-slate-100">
                      {p.name.toUpperCase()} ({p.unit.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>
              {selectedProductId && (
                <span
                  data-curso-termo={traduzirTermoCurso('id')}
                  className="bg-slate-800 text-slate-300 text-[10px] font-mono tabular-nums px-2 py-1 rounded"
                >
                  ID-{selectedProductId.substring(0, 5).toUpperCase()}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              data-curso-termo={traduzirTermoCurso('close')}
              aria-label="Fechar painel"
              className="w-9 h-9 rounded-xl bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center transition-colors border border-slate-700 hover:bg-slate-700 cursor-pointer shrink-0"
            >
              <X size={16} />
            </button>
          </div>
        </header>

        {/* CORPO PRINCIPAL */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0">
          {/* BARRA LATERAL DE MÓDULOS */}
          <aside className="w-full md:w-64 bg-slate-950/40 border-b md:border-b-0 md:border-r border-slate-800 flex flex-col md:h-full max-h-[260px] md:max-h-none overflow-y-auto shrink-0 p-3.5 space-y-1">
            <span className="text-[11px] text-slate-400 font-semibold px-3 py-1 mb-1 block">
              Módulos do Painel ({traduzirTermoCurso('list')})
            </span>

            {MODULOS_LATERAIS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  data-curso-termo={traduzirTermoCurso(tab.cursoTermo)}
                  onClick={() => {
                    setActiveTab(tab.id);
                    addLog(`Módulo alterado para: ${tab.label}`, 'info', tab.cursoTermo);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl border-0 text-left font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon size={15} className={isActive ? 'text-white shrink-0' : 'text-slate-400 shrink-0'} />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </aside>

          {/* ÁREA DE TRABALHO CENTRAL + DIREITA */}
          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
            {/* WORKSPACE ESQUERDO: CÂMERA + CLICK SELECT + ARMAZENAGEM + LOGS */}
            <div className="flex-1 p-5 flex flex-col justify-between overflow-y-auto space-y-4">
              {/* CONTAINER DA CÂMERA */}
              <div className="relative aspect-video rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden flex flex-col items-center justify-center min-h-[220px]">
                {cameraActive ? (
                  <>
                    <CameraView
                      ref={cameraRef}
                      facingMode={cameraFacing}
                      autoStart={true}
                      className="absolute inset-0 w-full h-full"
                      onStatusChange={(running) => setCameraStreamRunning(running)}
                      onReady={() => addLog('Câmera ligada e transmissão iniciada.', 'success', 'ativo')}
                      onError={(err) => {
                        setCameraStreamRunning(false);
                        addLog(`Câmera desligada ou indisponível: ${err.message}`, 'warn', 'error');
                      }}
                    />

                    <CameraOverlay
                      detections={detections}
                      showCrosshair={activeTab === 'overview' || activeTab === 'detector'}
                      showBarcodeArea={activeTab === 'barcode' || activeTab === 'qrcode'}
                      showMeasureArea={activeTab === 'counter' || activeTab === 'scale'}
                    />

                    {cameraLigadaReal && (
                      <motion.div
                        animate={{ y: ['0%', '100%', '0%'] }}
                        transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                        className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent z-10 pointer-events-none"
                      />
                    )}

                    <div className="absolute bottom-3 left-3 bg-slate-950/85 px-2.5 py-1 rounded-lg text-[11px] font-mono text-slate-100 border border-slate-700 z-10 flex items-center gap-2">
                      <span>{cameraLigadaReal ? 'Câmera Ligada' : 'Câmera Ligada (Standby)'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{cameraFacing === 'environment' ? 'Traseira' : 'Frontal'}</span>
                    </div>
                  </>
                ) : (
                  <div className="text-center space-y-3 p-6 z-10">
                    <div className="w-12 h-12 rounded-full bg-slate-900 flex items-center justify-center text-rose-400 border border-slate-800 mx-auto">
                      <CameraOff size={24} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">Câmera Desligada</h4>
                      <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1">
                        Clique em "Ligar Câmera" para ativar o vídeo e os sensores do painel.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* BARRA DE CONTROLES: CÂMERA LIGADA/DESLIGADA + BUTTON CLICK SELECT DO PAINEL DE IA CÂMERA */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  {/* BOTÃO LIGAR / DESLIGAR CÂMERA */}
                  <button
                    type="button"
                    onClick={toggleCamera}
                    data-curso-termo={traduzirTermoCurso('button')}
                    className={`px-4 py-2 text-xs font-bold rounded-xl transition-colors border-0 cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 ${
                      cameraActive
                        ? 'bg-rose-600/20 text-rose-300 hover:bg-rose-600/30 border border-rose-500/30'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    }`}
                  >
                    {cameraActive ? <Square size={13} /> : <Play size={13} />}
                    <span>{cameraActive ? 'Desligar Câmera' : 'Ligar Câmera'}</span>
                  </button>

                  {/* BUTTON DE CLICK SELECT DE PAINEL DE IA CÂMERA */}
                  <div className="relative" ref={clickSelectContainerRef}>
                    <button
                      type="button"
                      onClick={() => setIsClickSelectOpen((prev) => !prev)}
                      data-curso-termo={`${traduzirTermoCurso('handleClick')} / ${traduzirTermoCurso('setItem')}`}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs rounded-xl border border-slate-700 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Camera size={13} className="text-emerald-400" />
                      <span>Click Select: {activePresetInfo.label}</span>
                      <ChevronDown size={14} className="text-slate-400" />
                    </button>

                    {isClickSelectOpen && (
                      <div className="absolute left-0 bottom-full mb-2 w-72 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-3 z-30 space-y-3">
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-bold text-slate-400">
                            Lente da Câmera ({traduzirTermoCurso('setItem')})
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleSelectCameraFacing('environment')}
                              className={`px-2.5 py-2 rounded-xl text-xs font-semibold cursor-pointer border transition-colors ${
                                cameraFacing === 'environment'
                                  ? 'bg-emerald-600 text-white border-emerald-500'
                                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                              }`}
                            >
                              Traseira
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSelectCameraFacing('user')}
                              className={`px-2.5 py-2 rounded-xl text-xs font-semibold cursor-pointer border transition-colors ${
                                cameraFacing === 'user'
                                  ? 'bg-emerald-600 text-white border-emerald-500'
                                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                              }`}
                            >
                              Frontal
                            </button>
                          </div>
                        </div>

                        <div className="space-y-1.5 pt-2 border-t border-slate-800">
                          <div className="text-[11px] font-bold text-slate-400">
                            Modo do Painel IA Câmera ({traduzirTermoCurso('JSON.stringify')})
                          </div>
                          <div className="space-y-1">
                            {PAINEL_CAMERA_MODOS.map((preset) => (
                              <button
                                key={preset.id}
                                type="button"
                                onClick={() => handleSelectPanelPreset(preset)}
                                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer border transition-colors flex items-center justify-between ${
                                  cameraPanelPreset === preset.id
                                    ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40'
                                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                                }`}
                              >
                                <span>{preset.label}</span>
                                <span className="text-[10px] text-slate-400 font-mono">
                                  {traduzirTermoCurso(preset.cursoTermo)}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* ANÁLISE POR IA */}
                  <button
                    type="button"
                    onClick={triggerScan}
                    disabled={isScanning || !cameraActive}
                    data-curso-termo={traduzirTermoCurso('onClick')}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white font-bold text-xs rounded-xl border-0 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RefreshCw size={13} className={isScanning ? 'animate-spin' : ''} />
                    <span>{isScanning ? 'Analisando...' : 'Análise por IA'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <Database size={13} className="text-emerald-400" />
                  <span data-curso-termo={traduzirTermoCurso('localStorage')}>
                    {traduzirTermoCurso('localStorage')} ativo
                  </span>
                </div>
              </div>

              {/* BARRA DE FUNÇÕES DE ARMAZENAMENTO DO CURSO */}
              <div className="bg-slate-950/60 px-4 py-2.5 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex flex-wrap items-center gap-2 text-slate-300 font-mono text-[11px]">
                  <span className="text-emerald-400 font-bold">Armazenagem:</span>
                  <span>getItem ({traduzirTermoCurso('getItem')})</span>
                  <span aria-hidden="true">·</span>
                  <span>setItem ({traduzirTermoCurso('setItem')})</span>
                  <span aria-hidden="true">·</span>
                  <span>removeItem ({traduzirTermoCurso('removeItem')})</span>
                  <span aria-hidden="true">·</span>
                  <span>JSON.parse / JSON.stringify</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveCourseNote}
                    data-curso-termo={traduzirTermoCurso('save')}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-semibold border border-slate-700 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <BookmarkPlus size={12} />
                    <span>Salvar Nota ({notasCursoCount})</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetVisionStorage}
                    data-curso-termo={traduzirTermoCurso('removeItem')}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/50 text-slate-200 hover:text-rose-200 text-[11px] font-semibold border border-slate-700 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Trash2 size={12} />
                    <span>Resetar Armazenagem</span>
                  </button>
                </div>
              </div>

              {/* CONSOLE DE LOGS DO PAINEL */}
              <div className="bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden flex flex-col h-40">
                <div className="bg-slate-950 px-4 py-2 border-b border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] font-mono font-semibold text-slate-400 flex items-center gap-2">
                    <Terminal size={12} className="text-emerald-400" />
                    Console de Logs ({traduzirTermoCurso('message')}) · {logs.length} registros
                  </span>
                  <button
                    type="button"
                    onClick={handleClearStorageLogs}
                    data-curso-termo={traduzirTermoCurso('removeItem')}
                    className="text-[11px] font-semibold text-slate-400 hover:text-white border-0 bg-transparent cursor-pointer"
                  >
                    Limpar ({traduzirTermoCurso('removeItem')})
                  </button>
                </div>
                <div className="flex-1 p-3.5 font-mono text-[11px] tabular-nums overflow-y-auto space-y-1.5">
                  {logs.length === 0 ? (
                    <div className="text-slate-500">
                      Nenhum registro salvo. Use a câmera, o Click Select ou os módulos para gravar no armazenamento local.
                    </div>
                  ) : (
                    logs.map((log) => (
                      <div key={log.id} className="flex gap-2 items-start leading-relaxed">
                        <span className="text-slate-500 shrink-0">[{log.timestamp}]</span>
                        {log.cursoTag && (
                          <span className="text-emerald-400 shrink-0">[{log.cursoTag}]</span>
                        )}
                        <span
                          className={
                            log.type === 'success'
                              ? 'text-emerald-300 font-semibold'
                              : log.type === 'warn'
                              ? 'text-amber-300 font-semibold'
                              : 'text-slate-200'
                          }
                        >
                          {log.msg}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* WORKSPACE DIREITO: 10 MÓDULOS INTEGRADOS */}
            <div className="w-full lg:w-[400px] bg-slate-950/30 border-t lg:border-t-0 lg:border-l border-slate-800 p-5 overflow-y-auto flex flex-col justify-between">
              <div className="space-y-6">
                {/* 1. VISÃO GERAL */}
                {activeTab === 'overview' && (
                  <div className="space-y-4" data-curso-termo={traduzirTermoCurso('component')}>
                    <div className="space-y-1">
                      <span className="text-[11px] text-emerald-400 font-semibold block">
                        Painel Geral ({traduzirTermoCurso('status')})
                      </span>
                      <h3 className="text-base font-bold text-white">Visão Multimodal</h3>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Painel conectado ao dicionário do curso com estado de câmera, Click Select e armazenamento local.
                      </p>
                    </div>

                    <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2.5 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">Estado da Câmera:</span>
                        <span className={cameraLigadaReal ? 'text-emerald-400 font-bold' : 'text-amber-300 font-bold'}>
                          {cameraLigadaReal ? 'Câmera Ligada' : cameraActive ? 'Ligada (Standby)' : 'Câmera Desligada'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">Lente Selecionada:</span>
                        <span className="text-slate-200 font-semibold">
                          {cameraFacing === 'environment' ? 'Traseira' : 'Frontal'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">Armazenagem ({traduzirTermoCurso('localStorage')}):</span>
                        <span className="text-slate-200 font-mono text-[11px]">{storageFeedback}</span>
                      </div>
                    </div>

                    <div className="bg-emerald-950/20 p-4 rounded-2xl border border-emerald-900/40 space-y-2">
                      <div className="flex gap-2 text-emerald-400 items-center">
                        <Check size={16} className="shrink-0" />
                        <div className="text-xs font-bold">Como usar este painel</div>
                      </div>
                      <p className="text-xs text-emerald-200/80 leading-relaxed">
                        Selecione o produto no topo, escolha o modo no botão <strong>Click Select</strong>, mantenha a câmera ligada e clique em <strong>Análise por IA</strong>.
                      </p>
                    </div>
                  </div>
                )}

                {/* 2. CÓDIGO DE BARRAS */}
                {activeTab === 'barcode' && (
                  <div className="space-y-4" data-curso-termo={traduzirTermoCurso('id')}>
                    <div className="space-y-1">
                      <span className="text-[11px] text-emerald-400 font-semibold block">
                        Rastreador GS1 ({traduzirTermoCurso('id')})
                      </span>
                      <h3 className="text-base font-bold text-white">Código de Barras</h3>
                      <p className="text-xs text-slate-300">
                        Leitura e vinculação de códigos EAN-13, EAN-8, UPC e GTIN.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="text-xs font-semibold text-slate-400 block mb-1">
                          Último Código Lido ({traduzirTermoCurso('value')})
                        </label>
                        <div className="relative">
                          <Barcode size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400" />
                          <input
                            type="text"
                            readOnly
                            value={scannedCode || 'Aguardando varredura...'}
                            className="w-full pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono tabular-nums font-bold text-emerald-400 focus:outline-none"
                          />
                        </div>
                      </div>

                      {scannedCode && (
                        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2 font-mono text-xs">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Formato:</span>
                            <span className="text-slate-200 font-bold">{barcodeResult.format}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Categoria ({traduzirTermoCurso('category')}):</span>
                            <span className="text-slate-200 font-bold">{barcodeResult.category}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Produtor:</span>
                            <span className="text-slate-200 font-bold">{barcodeResult.manufacturer}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 3. QR CODE */}
                {activeTab === 'qrcode' && (
                  <div className="space-y-4" data-curso-termo={traduzirTermoCurso('find')}>
                    <div className="space-y-1">
                      <span className="text-[11px] text-emerald-400 font-semibold block">
                        Leitor de QR ({traduzirTermoCurso('find')})
                      </span>
                      <h3 className="text-base font-bold text-white">QR Code / DataMatrix</h3>
                      <p className="text-xs text-slate-300">
                        Rastreabilidade de fardo e lotes agrícolas de produtores certificados.
                      </p>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-400 block mb-1">
                        Conteúdo Lido ({traduzirTermoCurso('input')})
                      </label>
                      <textarea
                        readOnly
                        rows={3}
                        value={scannedCode || 'Nenhum QR Code no quadro...'}
                        className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono font-bold text-emerald-400 focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* 4. DETECTOR DE PRODUTOS */}
                {activeTab === 'detector' && (
                  <div className="space-y-4" data-curso-termo={traduzirTermoCurso('search')}>
                    <div className="space-y-1">
                      <span className="text-[11px] text-emerald-400 font-semibold block">
                        Visão Computacional ({traduzirTermoCurso('search')})
                      </span>
                      <h3 className="text-base font-bold text-white">Detector de Produtos</h3>
                      <p className="text-xs text-slate-300">
                        Usa a foto cadastrada na ficha técnica como referência para conferência visual.
                      </p>
                    </div>

                    {currentProduct ? (
                      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                        <div className="flex items-center gap-3">
                          {activeMeta?.fotoPrincipal ? (
                            <img
                              src={activeMeta.fotoPrincipal}
                              alt="Referência"
                              className="w-12 h-12 rounded-lg object-cover border border-slate-800"
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500">
                              <Image size={16} />
                            </div>
                          )}
                          <div>
                            <span className="text-[11px] text-slate-400 block">
                              Referência ({traduzirTermoCurso('name')})
                            </span>
                            <span className="text-xs font-bold text-white">{currentProduct.name.toUpperCase()}</span>
                          </div>
                        </div>

                        {cameraActive && (
                          <div className="bg-emerald-950/20 p-3 rounded-xl border border-emerald-900/40 flex items-center justify-between text-xs">
                            <span className="font-semibold text-emerald-300">Correspondência IA:</span>
                            <span className="font-mono tabular-nums font-bold text-emerald-400">97.4%</span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-4 text-center bg-slate-950 border border-slate-800 rounded-2xl text-xs text-slate-400 font-semibold">
                        Selecione um produto no topo para ativar o detector.
                      </div>
                    )}
                  </div>
                )}

                {/* 5. CONTADOR AUTOMÁTICO */}
                {activeTab === 'counter' && (
                  <div className="space-y-4" data-curso-termo={traduzirTermoCurso('length')}>
                    <div className="space-y-1">
                      <span className="text-[11px] text-emerald-400 font-semibold block">
                        Conferência Automatizada ({traduzirTermoCurso('length')})
                      </span>
                      <h3 className="text-base font-bold text-white">Contador de Objetos</h3>
                      <p className="text-xs text-slate-300">
                        Contagem de volumes ou unidades por segmentação visual.
                      </p>
                    </div>

                    <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center space-y-1">
                      <span className="text-xs text-slate-400 font-semibold block">Quantidade constatada</span>
                      <div className="text-3xl font-mono tabular-nums font-bold text-emerald-400">
                        {counterCount} <span className="text-sm font-sans text-slate-300">volumes</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-xs font-semibold text-slate-400 block mb-1">
                          Tipo ({traduzirTermoCurso('type')})
                        </label>
                        <select
                          value={counterType}
                          onChange={(e) => setCounterType(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-xs font-semibold text-slate-200 focus:outline-none"
                        >
                          <option value="Unidades">Unidades Individuais</option>
                          <option value="Caixas">Caixas / Engradados</option>
                          <option value="Fardos">Fardos de Saco</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setCounterCount(0);
                          addLog('Contador zerado pelo operador.', 'info', 'remove');
                        }}
                        className="self-end py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl text-xs font-bold cursor-pointer"
                      >
                        Limpar Contador
                      </button>
                    </div>
                  </div>
                )}

                {/* 6. OCR LEITOR DE TEXTO */}
                {activeTab === 'ocr' && (
                  <div className="space-y-4" data-curso-termo={traduzirTermoCurso('input')}>
                    <div className="space-y-1">
                      <span className="text-[11px] text-emerald-400 font-semibold block">
                        Processamento de Texto ({traduzirTermoCurso('input')})
                      </span>
                      <h3 className="text-base font-bold text-white">OCR (Leitura de Rótulos)</h3>
                      <p className="text-xs text-slate-300">
                        Extrai lote, validade e peso diretamente de rótulos e etiquetas.
                      </p>
                    </div>

                    <div className="space-y-3 font-mono">
                      <div>
                        <label className="text-xs font-semibold text-slate-400 block mb-1 font-sans">
                          Texto Extraído ({traduzirTermoCurso('description')})
                        </label>
                        <textarea
                          readOnly
                          rows={4}
                          value={ocrText || 'Aguardando captura ou análise por IA...'}
                          className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs font-semibold text-slate-200 focus:outline-none"
                        />
                      </div>

                      {ocrResult.lote && (
                        <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-2 text-xs tabular-nums">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Lote:</span>
                            <span className="text-emerald-400 font-bold">{ocrResult.lote}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Validade ({traduzirTermoCurso('date')}):</span>
                            <span className="text-emerald-400 font-bold">{ocrResult.validade}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Peso ({traduzirTermoCurso('value')}):</span>
                            <span className="text-emerald-400 font-bold">{ocrResult.peso?.toFixed(3)} kg</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 7. LEITOR DE BALANÇA */}
                {activeTab === 'scale' && (
                  <div className="space-y-4" data-curso-termo={traduzirTermoCurso('value')}>
                    <div className="space-y-1">
                      <span className="text-[11px] text-emerald-400 font-semibold block">
                        Pesagem ({traduzirTermoCurso('value')})
                      </span>
                      <h3 className="text-base font-bold text-white">Leitor de Balança</h3>
                      <p className="text-xs text-slate-300">
                        Conexão por Bluetooth, USB, Serial ou leitura via câmera OCR.
                      </p>
                    </div>

                    <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 text-center space-y-2">
                      <span className="text-xs text-slate-400 font-semibold block">Leitura atual</span>
                      <div className="text-3xl font-mono tabular-nums font-bold text-emerald-400">
                        {scaleWeight.toFixed(3)} <span className="text-sm font-sans text-slate-300">kg</span>
                      </div>
                      <div className="text-xs font-semibold text-slate-300">
                        Situação:{' '}
                        {scaleConnection === 'connected'
                          ? 'Estabilizada'
                          : scaleConnection === 'connecting'
                          ? 'Conectando...'
                          : 'Desconectada'}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-xs font-semibold text-slate-400 block mb-1">Canal</label>
                        <select
                          value={scaleMethod}
                          onChange={(e) => setScaleMethod(e.target.value as 'bluetooth' | 'usb' | 'serial' | 'ocr')}
                          className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-xs font-semibold text-slate-200 focus:outline-none"
                        >
                          <option value="bluetooth">Bluetooth Smart</option>
                          <option value="usb">USB Direct</option>
                          <option value="serial">Serial Com Port</option>
                          <option value="ocr">OCR Visor</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={connectScale}
                        className="self-end py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer border-0"
                      >
                        {scaleConnection === 'connected' ? 'Reconectar' : 'Parear Balança'}
                      </button>
                    </div>
                  </div>
                )}

                {/* 8. EVIDÊNCIAS & FOTOS */}
                {activeTab === 'evidence' && (
                  <div className="space-y-4" data-curso-termo={traduzirTermoCurso('save')}>
                    <div className="space-y-1">
                      <span className="text-[11px] text-emerald-400 font-semibold block">
                        Auditoria ({traduzirTermoCurso('image')})
                      </span>
                      <h3 className="text-base font-bold text-white">Evidências e Fotos</h3>
                      <p className="text-xs text-slate-300">
                        Salve fotos e observações na ficha do produto selecionado.
                      </p>
                    </div>

                    {selectedProductId ? (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-xs text-slate-400 font-semibold block">
                            Foto Principal do Lote ({traduzirTermoCurso('image')})
                          </label>
                          <div className="flex items-center gap-3">
                            {evidenceMainPhoto ? (
                              <div className="relative shrink-0">
                                <img
                                  src={evidenceMainPhoto}
                                  alt="Foto principal"
                                  className="w-16 h-16 rounded-xl object-cover border border-slate-800"
                                  referrerPolicy="no-referrer"
                                />
                                <button
                                  type="button"
                                  onClick={() => setEvidenceMainPhoto('')}
                                  className="absolute -top-1.5 -right-1.5 bg-slate-900 text-white p-0.5 rounded-full hover:bg-rose-600 border border-slate-700 cursor-pointer"
                                >
                                  <X size={10} />
                                </button>
                              </div>
                            ) : (
                              <div className="w-16 h-16 rounded-xl bg-slate-950 border border-dashed border-slate-700 flex items-center justify-center text-slate-500 shrink-0">
                                <Image size={18} />
                              </div>
                            )}

                            <div className="flex-1 space-y-2">
                              <input
                                type="text"
                                placeholder="Cole o link da foto principal..."
                                value={evidenceMainPhoto}
                                onChange={(e) => setEvidenceMainPhoto(e.target.value)}
                                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
                              />
                              <label className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer inline-flex items-center gap-1.5 border border-slate-700">
                                <Upload size={12} /> Carregar Foto
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => {
                                    if (e.target.files && e.target.files[0]) {
                                      const r = new FileReader();
                                      r.onload = (ev) => {
                                        if (ev.target?.result) setEvidenceMainPhoto(ev.target.result as string);
                                      };
                                      r.readAsDataURL(e.target.files[0]);
                                    }
                                  }}
                                  className="hidden"
                                />
                              </label>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs text-slate-400 font-semibold block">Fotos Auxiliares</label>
                          <div className="flex flex-wrap gap-2 items-center">
                            {evidencePhotos.map((url, i) => (
                              <div key={i} className="relative">
                                <img
                                  src={url}
                                  alt="Auxiliar"
                                  className="w-12 h-12 rounded-lg object-cover border border-slate-800"
                                  referrerPolicy="no-referrer"
                                />
                                <button
                                  type="button"
                                  onClick={() => setEvidencePhotos(evidencePhotos.filter((_, idx) => idx !== i))}
                                  className="absolute -top-1.5 -right-1.5 bg-slate-900 text-white p-0.5 rounded-full hover:bg-rose-600 border border-slate-700 cursor-pointer"
                                >
                                  <X size={8} />
                                </button>
                              </div>
                            ))}

                            <label className="w-12 h-12 rounded-lg border border-dashed border-slate-700 hover:border-slate-500 bg-slate-950 flex items-center justify-center text-slate-400 cursor-pointer transition-colors">
                              <Plus size={14} />
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                  if (e.target.files && e.target.files[0]) {
                                    const r = new FileReader();
                                    r.onload = (ev) => {
                                      if (ev.target?.result) setEvidencePhotos([...evidencePhotos, ev.target.result as string]);
                                    };
                                    r.readAsDataURL(e.target.files[0]);
                                  }
                                }}
                                className="hidden"
                              />
                            </label>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-xs text-slate-400 font-semibold block">
                            Observações ({traduzirTermoCurso('description')})
                          </label>
                          <textarea
                            rows={2}
                            placeholder="Notas de acondicionamento..."
                            value={evidenceNotes}
                            onChange={(e) => setEvidenceNotes(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={saveEvidenceData}
                          data-curso-termo={traduzirTermoCurso('save')}
                          className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-colors border-0 cursor-pointer"
                        >
                          Salvar Evidências ({traduzirTermoCurso('save')})
                        </button>
                      </div>
                    ) : (
                      <div className="p-4 text-center bg-slate-950 border border-slate-800 rounded-2xl text-xs text-slate-400 font-semibold">
                        Selecione um produto para gerenciar evidências.
                      </div>
                    )}
                  </div>
                )}

                {/* 9. CONFERÊNCIA DE ENTRADA */}
                {activeTab === 'conference' && (
                  <div className="space-y-4" data-curso-termo={traduzirTermoCurso('update')}>
                    <div className="space-y-1">
                      <span className="text-[11px] text-emerald-400 font-semibold block">
                        Inspeção de Lotes ({traduzirTermoCurso('update')})
                      </span>
                      <h3 className="text-base font-bold text-white">Conferência de Entrada</h3>
                      <p className="text-xs text-slate-300">
                        Valide lote, validade e quantidade antes de aprovar a entrada no estoque.
                      </p>
                    </div>

                    {selectedProductId ? (
                      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 font-semibold">Lote atual:</span>
                          <span className="text-white font-bold font-mono">{activeMeta?.lote || 'Aguardando OCR'}</span>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 font-semibold">Validade:</span>
                          <span className="text-white font-bold font-mono tabular-nums">
                            {activeMeta?.validade || 'Aguardando OCR'}
                          </span>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 font-semibold">Peso esperado:</span>
                          <span className="text-white font-bold font-mono tabular-nums">
                            {currentProduct?.weightPerUnit?.toFixed(3) || '0.000'} kg
                          </span>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 font-semibold">Situação ({traduzirTermoCurso('status')}):</span>
                          <span className="text-emerald-400 font-bold">
                            {confStatus === 'verified' ? 'Aprovado' : 'Pendente'}
                          </span>
                        </div>

                        <div className="pt-2 border-t border-slate-800 space-y-1">
                          <label className="text-xs text-slate-400 font-semibold block">Quantidade Contada</label>
                          <input
                            type="number"
                            value={confQuantity}
                            onChange={(e) => setConfQuantity(Number(e.target.value))}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-2 text-xs font-mono tabular-nums font-bold text-slate-200 focus:outline-none"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setConfStatus('verified');
                            addLog('Lote conferido e aprovado pelo operador.', 'success', 'update');

                            const updated: ProductMetadata = {
                              ...(productsSmartMetadata[selectedProductId] || {}),
                              id: selectedProductId,
                              situacao: 'Aprovado',
                              productName: currentProduct?.name
                            };
                            onSaveMetadata(selectedProductId, updated);
                          }}
                          className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-colors border-0 cursor-pointer"
                        >
                          Aprovar Conferência ({traduzirTermoCurso('update')})
                        </button>
                      </div>
                    ) : (
                      <div className="p-4 text-center bg-slate-950 border border-slate-800 rounded-2xl text-xs text-slate-400 font-semibold">
                        Selecione um produto para realizar conferência.
                      </div>
                    )}
                  </div>
                )}

                {/* 10. INVENTÁRIO RÁPIDO */}
                {activeTab === 'inventory' && (
                  <div className="space-y-4" data-curso-termo={traduzirTermoCurso('list')}>
                    <div className="space-y-1">
                      <span className="text-[11px] text-emerald-400 font-semibold block">
                        Controle Geral ({traduzirTermoCurso('list')})
                      </span>
                      <h3 className="text-base font-bold text-white">Inventário Rápido</h3>
                      <p className="text-xs text-slate-300">
                        Lista das mercadorias monitoradas no estoque e situação de conferência.
                      </p>
                    </div>

                    <div className="bg-slate-950 rounded-2xl border border-slate-800 divide-y divide-slate-800 overflow-hidden max-h-[240px] overflow-y-auto">
                      {products.length === 0 ? (
                        <div className="p-4 text-center text-xs text-slate-400">
                          Nenhum produto cadastrado no inventário.
                        </div>
                      ) : (
                        products.map((p) => {
                          const m = productsSmartMetadata[p.id] || {};
                          return (
                            <div key={p.id} className="p-3 flex justify-between items-center text-xs">
                              <div className="text-left min-w-0 pr-2">
                                <span className="text-slate-200 font-bold block truncate">{p.name}</span>
                                <span className="text-[11px] text-slate-400 font-mono">Lote: {m.lote || 'N/A'}</span>
                              </div>
                              <span
                                className={`px-2 py-0.5 rounded-lg text-[11px] font-bold shrink-0 ${
                                  m.situacao === 'Aprovado'
                                    ? 'bg-emerald-500/15 text-emerald-300'
                                    : m.situacao === 'Quarentena'
                                    ? 'bg-amber-500/15 text-amber-300'
                                    : m.situacao === 'Descartado'
                                    ? 'bg-rose-500/15 text-rose-300'
                                    : 'bg-slate-800 text-slate-300'
                                }`}
                              >
                                {m.situacao || 'Pendente'}
                              </span>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* RODAPÉ (footer) */}
              <footer
                data-curso-termo={traduzirTermoCurso('footer')}
                className="pt-4 border-t border-slate-800 shrink-0"
              >
                <button
                  type="button"
                  onClick={onClose}
                  data-curso-termo={traduzirTermoCurso('close')}
                  className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white font-bold text-xs rounded-xl transition-colors border border-slate-700 cursor-pointer"
                >
                  Concluir e Sair do Vision AI
                </button>
              </footer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
