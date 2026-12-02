import React, { useEffect, useMemo, useState } from 'react';
import {
  Apple,
  Search,
  Camera,
  ImagePlus,
  BookOpen,
  Leaf,
  Thermometer,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  Droplets,
  Clock,
  Cpu,
  RefreshCw,
  Smartphone,
  WifiOff,
  Wifi,
  History,
  Trash2,
  ChevronDown,
  ChevronUp,
  Sliders,
  RotateCcw,
  Download
} from 'lucide-react';

import {
  FRUITS_CATALOG,
  Fruit,
  VarietyPostharvestSpec
} from '../data/fruitsPostharvestData';

import {
  classificarFrutaOffline,
  gerarAmostraCatalogoCompletaOffline,
  executarDiagnosticoFrutasDispositivo,
  AMOSTRAS_TESTE_OFFLINE,
  ResultadoAnaliseFrutaOffline,
  ItemTesteDiagnosticoFrutas
} from '../services/localFruitClassifier';

import {
  CondicaoTesteCasca,
  FotoRealFrutaCache,
  carregarFotosSalvasOffline,
  gerarFrasesDiagnosticoAnalise,
  gerarImagemFrutaComCondicao,
  gerarImagemResultadoAnotada,
  inscreverAtualizacaoFotosReais,
  listarTodasFotosReaisEmMemoria,
  obterFotoReferenciaFruta,
  obterIconeFrutaDataUrl,
  sincronizarFotosCatalogoOffline
} from '../services/fruitBotanicalImages';
import { CURSO_DB, buscarTermoCurso } from '../cursoDatabase';

const traduzirTermoCurso = (termo: string) => buscarTermoCurso(termo)?.significado || termo;

export type { Fruit, VarietyPostharvestSpec };
export const FRUITS: Fruit[] = FRUITS_CATALOG;

interface ItemHistoricoFruta {
  id: string;
  dataHora: string;
  nomeArquivo: string;
  miniaturaDataUrl: string;
  frutaId: string;
  frutaNome: string;
  variedadeNome: string;
  confiancaPct: number;
  tempIdeal: string;
  shelfLife: string;
  observacaoLote?: string;
}

const HISTORICO_STORAGE_KEY = 'calculadora_livre_frutas_offline_v1';

const STEPS: [string, string][] = [
  ['Colheita no índice correto', 'Avaliar sólidos solúveis (°Brix), matéria seca, firmeza ou quebra de cor específicos da cultivar, evitando colheita sob chuva ou calor intenso.'],
  ['Recepção e pré-resfriamento', 'Proteger da radiação solar direta no campo, registrar lote e retirar rapidamente o calor vital conforme a faixa térmica da espécie.'],
  ['Seleção fitossanitária', 'Separar imediatamente frutos com cortes, podridões, exsudação ou perfurações de mosca-das-frutas para impedir contaminação cruzada.'],
  ['Classificação por calibre e maturação', 'Padronizar lotes por estádio de cor e tamanho; frutos maduros liberam etileno que acelera lotes ainda firmes.'],
  ['Limpeza, escorrimento de látex e sanitização', 'Aplicar lavagem clorada ou escovação a seco conforme a espécie (nunca lavar morango ou uva antes de estocar; escorrer látex em manga).'],
  ['Embalagem protetora', 'Usar caixas plásticas higienizadas, bandejas alveoladas ou redes de espuma respeitando o limite de camadas de cada fruta.'],
  ['Armazenamento refrigerado específico', 'Controlar temperatura (°C) e umidade relativa (%) exatas da cultivar, prevenindo tanto a desidratação quanto a injúria por frio (chilling).'],
  ['Compatibilidade de câmara e etileno', 'Não misturar grandes emissores de etileno (maçã, banana, mamão, maracujá) com produtos sensíveis (melancia, caqui Fuyu, limão Tahiti).'],
  ['Transporte e exposição', 'Evitar vibração, empilhamento excessivo e quebra da cadeia de frio entre câmara, caminhão e gôndola.'],
  ['Inspeção diária e descarte seguro', 'Segregar unidades com mofo ou fermentação; nunca aproveitar parcialmente frutos moles com bolor.']
];

const SYMPTOM_GUIDANCE: Record<string, string> = {
  spots: 'Manchas escuras podem decorrer de antracnose latente, impacto mecânico, queima de látex ou dano por frio (chilling). Verifique se a polpa abaixo está firme ou deprimida e separe frutos com lesões úmidas.',
  soft: 'Amolecimento localizado ou depressões aquosas indicam impacto na colheita/transporte, sobrematuração ou início de podridão pós-colheita. Compare com o padrão da variedade (caqui Rama Forte é naturalmente macio, Fuyu não).',
  wrinkle: 'Enrugamento reflete perda de massa fresca (> 5% a 8% de água) por baixa umidade relativa ou ventilação excessiva. Em maracujá a polpa interna pode seguir íntegra, mas em bagas finas reduz valor comercial.',
  mold: 'Micélio fúngico (mofo branco, verde, azul ou cinza), espuma ou odor avinagrado confirmam deterioração ativa. Descarte o fruto inteiro imediatamente e higienize o recipiente para não contaminar os vizinhos.',
  crack: 'Rachaduras e cortes rompem a barreira epidérmica, aceleram a perda hídrica e permitem penetração de fungos e bactérias sanitárias. Não armazene frutos rachados junto ao lote sadio.',
  none: 'Ausência de defeitos externos é positiva, mas não substitui checagem interna: distúrbios como escurecimento por frio em abacaxi, manga e maçã começam junto ao centro sem alterar a casca.'
};

function obterElementoInput(idElemento: string): HTMLInputElement | null {
  if (typeof document === 'undefined') return null;
  return document.getElementById(idElemento) as HTMLInputElement | null;
}

function acionarSeletorArquivo(idElemento: string): void {
  const input = obterElementoInput(idElemento);
  input?.click();
}

function formatarStatusOperacao(online: boolean, totalEspecies: number, salvasOffline: number): string {
  const modo = online ? 'Acervo online e local ativo' : 'Sem internet · Modo offline ativo';
  return `${modo} · ${salvasOffline}/${totalEspecies} fotos offline`;
}

function formatarResumoArquivo(
  nome: string,
  meta: { width: number; height: number; origem: string } | null
): string {
  if (!meta) return nome;
  return `${nome} · ${meta.width}×${meta.height}px · ${meta.origem}`;
}

function formatarMetadadosFicha(modoManual: boolean, fruta: Fruit): string {
  const origem = modoManual
    ? 'Seleção manual vinculada à avaliação'
    : 'Reconhecimento visual offline (TensorFlow.js)';
  return `${origem} · ${fruta.respiration} · ${fruta.region}`;
}

function formatarTituloFrutaComVariedade(
  fruta: Fruit,
  variedade: VarietyPostharvestSpec | null
): string {
  return variedade ? `${fruta.name} (${variedade.name})` : fruta.name;
}

function formatarNivelAssertividade(resultado: ResultadoAnaliseFrutaOffline): string {
  const descricao =
    resultado.nivelAssertividade === 'alta'
      ? 'Precisão alta · Padrão bem definido'
      : resultado.nivelAssertividade === 'moderada'
      ? 'Precisão moderada · Confira variedades abaixo'
      : 'Espécies próximas · Confirme nas alternativas';
  return `${descricao} · ${resultado.tempoInferenciaMs} ms (${resultado.backendTfjs})`;
}

function formatarSugestaoVariedade(
  resultado: ResultadoAnaliseFrutaOffline | null,
  indiceCandidata: number,
  modoManual: boolean
): string {
  if (modoManual || !resultado) return '';
  const varProvavel = resultado.previsoes[indiceCandidata]?.variedadeProvavel;
  if (!varProvavel) return '';
  const pct = (varProvavel.probabilidade * 100).toFixed(0);
  return `Sugerida pela imagem: ${varProvavel.spec.name} (${pct}%)`;
}

function formatarResumoNumericoCultivar(spec: VarietyPostharvestSpec): string {
  return `Temp.: ${spec.tempC} · UR: ${spec.humidityPct} · Vida útil: ${spec.shelfLife}`;
}

function criarMiniaturaLocal(dataUrl: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const maxDim = 160;
      const scale = Math.min(1, maxDim / Math.max(img.width || 160, img.height || 160));
      canvas.width = Math.max(40, Math.round((img.width || 160) * scale));
      canvas.height = Math.max(40, Math.round((img.height || 160) * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

interface PainelProcurarFrutasProps {
  frutas: Fruit[];
  chaveAtual: string;
  regiaoAtual: string;
  fisiologiaAtual: 'todas' | 'climaterico' | 'nao-climaterico';
  onChaveChange: (novaChave: string) => void;
  onRegiaoChange: (novaRegiao: string) => void;
  onFisiologiaChange: (novaFisiologia: 'todas' | 'climaterico' | 'nao-climaterico') => void;
}

export function PainelProcurarFrutas({
  frutas,
  chaveAtual,
  regiaoAtual,
  fisiologiaAtual,
  onChaveChange,
  onRegiaoChange,
  onFisiologiaChange
}: PainelProcurarFrutasProps) {
  const [consultas, setConsultas] = useState<number>(0);
  const [ultimoLog, setUltimoLog] = useState<string>('Catálogo local pronto');

  const regioesUnicas = useMemo(() => Array.from(new Set(frutas.map((f) => f.region))), [frutas]);
  const totalFrutas = frutas.length;
  const totalRegioes = regioesUnicas.length;
  const totalPerfisCultivar = useMemo(
    () => frutas.reduce((acc, f) => acc + f.varietySpecs.length, 0),
    [frutas]
  );
  const totalClimatericas = useMemo(
    () => frutas.filter((f) => f.respiration === 'Climatérico').length,
    [frutas]
  );

  const atualizarChave = (novaChave: string) => {
    onChaveChange(novaChave);
    setUltimoLog(novaChave.trim() ? `Busca ativa: "${novaChave}"` : 'Exibindo catálogo completo');
  };

  const selecionarFiltroMenu = (tipo: 'regiao' | 'fisiologia', valor: string) => {
    setConsultas((prev) => prev + 1);
    if (tipo === 'regiao') {
      onRegiaoChange(valor);
      setUltimoLog(`Região filtrada: ${valor}`);
    } else {
      const fis = valor as 'todas' | 'climaterico' | 'nao-climaterico';
      onFisiologiaChange(fis);
      setUltimoLog(`Fisiologia filtrada: ${fis}`);
    }
  };

  const resetarProcurar = () => {
    setConsultas(0);
    setUltimoLog('Filtros restaurados');
    onChaveChange('');
    onRegiaoChange('todas');
    onFisiologiaChange('todas');
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Procurar Frutas, Cultivares e Faixas Térmicas
          </h3>
          <p className="text-xs text-slate-500 tabular-nums">
            {ultimoLog} · Filtros aplicados: ({consultas})
          </p>
        </div>

        <button
          type="button"
          onClick={resetarProcurar}
          className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw size={14} /> Limpar filtros
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label htmlFor="input-procurar-fruta" className="block text-xs font-semibold text-slate-700 mb-1">
            Buscar por nome, cultivar ou °C
          </label>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              id="input-procurar-fruta"
              type="text"
              value={chaveAtual}
              onChange={(e) => atualizarChave(e.target.value)}
              placeholder="Ex.: Hass, Palmer, Tahiti, Pequi, 0 °C..."
              className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white py-2 pl-10 pr-3 text-sm outline-none focus:border-emerald-600"
            />
          </div>
        </div>

        <div>
          <label htmlFor="select-regiao-fruta" className="block text-xs font-semibold text-slate-700 mb-1">
            Abrangência / Região ({totalRegioes})
          </label>
          <select
            id="select-regiao-fruta"
            value={regiaoAtual}
            onChange={(e) => selecionarFiltroMenu('regiao', e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
          >
            <option value="todas">Todas as regiões ({totalRegioes})</option>
            {regioesUnicas.map((reg) => (
              <option key={reg} value={reg}>{reg}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="select-fisiologia-fruta" className="block text-xs font-semibold text-slate-700 mb-1">
            Fisiologia pós-colheita
          </label>
          <select
            id="select-fisiologia-fruta"
            value={fisiologiaAtual}
            onChange={(e) => selecionarFiltroMenu('fisiologia', e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
          >
            <option value="todas">Todas as espécies ({totalFrutas})</option>
            <option value="climaterico">Climatéricas ({totalClimatericas})</option>
            <option value="nao-climaterico">Não climatéricas ({totalFrutas - totalClimatericas})</option>
          </select>
        </div>
      </div>

      <menu className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-0 m-0 list-none tabular-nums">
        <li className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <h4 className="text-xs font-semibold text-slate-500">Espécies no catálogo</h4>
          <p className="mt-1 text-lg font-bold text-slate-900">{totalFrutas}</p>
        </li>
        <li className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <h4 className="text-xs font-semibold text-slate-500">Perfis de cultivares</h4>
          <p className="mt-1 text-lg font-bold text-slate-900">{totalPerfisCultivar}</p>
        </li>
        <li className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <h4 className="text-xs font-semibold text-slate-500">Regiões mapeadas</h4>
          <p className="mt-1 text-lg font-bold text-slate-900">{totalRegioes}</p>
        </li>
        <li className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <h4 className="text-xs font-semibold text-slate-500">Climatéricas / Não clim.</h4>
          <p className="mt-1 text-lg font-bold text-emerald-800">
            {totalClimatericas} / {totalFrutas - totalClimatericas}
          </p>
        </li>
      </menu>
    </div>
  );
}

export function FruitPostharvestScreen() {
  const [tab, setTab] = useState<'foto' | 'catalogo' | 'pos' | 'testes'>('foto');

  const [query, setQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<string>('todas');
  const [physiologyFilter, setPhysiologyFilter] = useState<'todas' | 'climaterico' | 'nao-climaterico'>('todas');
  const [selectedModalFruit, setSelectedModalFruit] = useState<Fruit | null>(null);
  const [modalVarietyIdx, setModalVarietyIdx] = useState<number>(0);

  const [photo, setPhoto] = useState<string | null>(null);
  const [photoName, setPhotoName] = useState('');
  const [photoMeta, setPhotoMeta] = useState<{ width: number; height: number; origem: string } | null>(null);
  const [annotatedResultPhoto, setAnnotatedResultPhoto] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<ResultadoAnaliseFrutaOffline | null>(null);

  // Estado do laboratório de testes cobrindo todas as 54 espécies e suas cultivares
  const [labFruitId, setLabFruitId] = useState<string>(FRUITS[0]?.id || 'abacate');
  const [labVarietyIdx, setLabVarietyIdx] = useState<number>(0);

  const [activeCandidateIdx, setActiveCandidateIdx] = useState<number>(0);
  const [manualOverrideFruitId, setManualOverrideFruitId] = useState<string>('');
  const [selectedVarietyIdx, setSelectedVarietyIdx] = useState<number>(0);
  const [symptom, setSymptom] = useState<string>('');
  const [batchNote, setBatchNote] = useState<string>('');
  const [savedNoteFeedback, setSavedNoteFeedback] = useState<string>('');
  const [showTensorDetails, setShowTensorDetails] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  // Cofre de fotos reais sincronizadas via APIs botânicas gratuitas para funcionamento offline
  const [fotosReaisMap, setFotosReaisMap] = useState<Record<string, FotoRealFrutaCache>>(() =>
    listarTodasFotosReaisEmMemoria()
  );
  const [syncingPhotos, setSyncingPhotos] = useState<boolean>(false);
  const [syncProgressCount, setSyncProgressCount] = useState<number>(0);

  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [diagnosticItems, setDiagnosticItems] = useState<ItemTesteDiagnosticoFrutas[]>([]);
  const [runningDiagnostics, setRunningDiagnostics] = useState(false);

  const [historico, setHistorico] = useState<ItemHistoricoFruta[]>(() => {
    try {
      const saved = localStorage.getItem(HISTORICO_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ItemHistoricoFruta[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(HISTORICO_STORAGE_KEY, JSON.stringify(historico));
    } catch {
      // Ignora limite de armazenamento do navegador
    }
  }, [historico]);

  const dispararSincronizacaoFotos = async (forcar = false) => {
    setSyncingPhotos(true);
    try {
      const mapa = await sincronizarFotosCatalogoOffline(
        FRUITS,
        (salvas) => {
          setSyncProgressCount(salvas);
        },
        forcar
      );
      setFotosReaisMap(mapa);
      setSyncProgressCount(Object.keys(mapa).length);
    } finally {
      setSyncingPhotos(false);
    }
  };

  useEffect(() => {
    const cancelarInscricao = inscreverAtualizacaoFotosReais((novoMapa) => {
      setFotosReaisMap(novoMapa);
      setSyncProgressCount(Object.keys(novoMapa).length);
    });

    void (async () => {
      const localInicial = await carregarFotosSalvasOffline();
      setFotosReaisMap(localInicial);
      setSyncProgressCount(Object.keys(localInicial).length);
      if (typeof navigator === 'undefined' || navigator.onLine) {
        await dispararSincronizacaoFotos(false);
      }
    })();

    return cancelarInscricao;
  }, []);

  useEffect(() => {
    const onUp = () => {
      setIsOnline(true);
      void dispararSincronizacaoFotos(false);
    };
    const onDown = () => setIsOnline(false);
    window.addEventListener('online', onUp);
    window.addEventListener('offline', onDown);
    return () => {
      window.removeEventListener('online', onUp);
      window.removeEventListener('offline', onDown);
    };
  }, []);

  const rodarDiagnosticoDispositivo = async () => {
    setRunningDiagnostics(true);
    try {
      const res = await executarDiagnosticoFrutasDispositivo(
        obterElementoInput('input-galeria-fruta'),
        obterElementoInput('input-camera-fruta')
      );
      setDiagnosticItems(res);
    } finally {
      setRunningDiagnostics(false);
    }
  };

  useEffect(() => {
    if (tab === 'testes' && diagnosticItems.length === 0 && !runningDiagnostics) {
      void rodarDiagnosticoDispositivo();
    }
  }, [tab]);

  const filteredFruits = useMemo(() => {
    return FRUITS.filter((f) => {
      if (regionFilter !== 'todas' && f.region !== regionFilter) return false;
      if (physiologyFilter === 'climaterico' && f.respiration !== 'Climatérico') return false;
      if (physiologyFilter === 'nao-climaterico' && f.respiration !== 'Não climatérico') return false;
      if (!query.trim()) return true;
      const termo = query.trim().toLocaleLowerCase('pt-BR');
      const textoBusca = `${f.name} ${f.scientific} ${f.region} ${f.tempIdeal} ${f.varieties.join(' ')} ${f.varietySpecs.map((v) => v.name).join(' ')}`.toLocaleLowerCase('pt-BR');
      return textoBusca.includes(termo);
    });
  }, [query, regionFilter, physiologyFilter]);

  const labFruitSelected: Fruit = useMemo(() => {
    return FRUITS.find((f) => f.id === labFruitId) ?? FRUITS[0];
  }, [labFruitId]);

  const matchedFruitForPhoto: Fruit | null = useMemo(() => {
    if (manualOverrideFruitId) {
      return FRUITS.find((f) => f.id === manualOverrideFruitId) ?? null;
    }
    if (analysisResult && analysisResult.previsoes[activeCandidateIdx]) {
      return analysisResult.previsoes[activeCandidateIdx].fruta;
    }
    return null;
  }, [manualOverrideFruitId, analysisResult, activeCandidateIdx]);

  const varietiesListForPhoto: VarietyPostharvestSpec[] = useMemo(() => {
    if (!matchedFruitForPhoto) return [];
    if (
      !manualOverrideFruitId &&
      analysisResult?.previsoes[activeCandidateIdx]?.variedadesCandidatas?.length
    ) {
      return analysisResult.previsoes[activeCandidateIdx].variedadesCandidatas.map((vc) => vc.spec);
    }
    return matchedFruitForPhoto.varietySpecs;
  }, [matchedFruitForPhoto, manualOverrideFruitId, analysisResult, activeCandidateIdx]);

  const matchedVarietySpec: VarietyPostharvestSpec | null = useMemo(() => {
    if (varietiesListForPhoto.length === 0) return null;
    return varietiesListForPhoto[selectedVarietyIdx] ?? varietiesListForPhoto[0];
  }, [varietiesListForPhoto, selectedVarietyIdx]);

  const activeConfidence =
    !manualOverrideFruitId && analysisResult?.previsoes[activeCandidateIdx]
      ? analysisResult.previsoes[activeCandidateIdx].confianca
      : null;

  const condicaoCascaEfetiva: string = useMemo(() => {
    if (symptom) return symptom;
    if (analysisResult?.sinalVisualSugerido) return analysisResult.sinalVisualSugerido;
    return 'none';
  }, [symptom, analysisResult]);

  const frasesDiagnostico = useMemo(() => {
    if (!matchedFruitForPhoto) return null;
    return gerarFrasesDiagnosticoAnalise({
      fruta: matchedFruitForPhoto,
      variedade: matchedVarietySpec,
      confiancaPct: activeConfidence !== null ? activeConfidence * 100 : null,
      condicaoEfetiva: condicaoCascaEfetiva,
      modoManual: Boolean(manualOverrideFruitId)
    });
  }, [
    matchedFruitForPhoto,
    matchedVarietySpec,
    activeConfidence,
    condicaoCascaEfetiva,
    manualOverrideFruitId
  ]);

  const referenciaFotoAtiva = useMemo(() => {
    if (!matchedFruitForPhoto) return null;
    return obterFotoReferenciaFruta(matchedFruitForPhoto, selectedVarietyIdx);
  }, [matchedFruitForPhoto, selectedVarietyIdx, fotosReaisMap]);

  // Atualiza automaticamente a imagem anotada do resultado sempre que a foto ou condição muda
  useEffect(() => {
    let ativo = true;
    if (!photo || !matchedFruitForPhoto) {
      setAnnotatedResultPhoto(null);
      return () => {
        ativo = false;
      };
    }

    void (async () => {
      try {
        const anotada = await gerarImagemResultadoAnotada({
          imagemDataUrl: photo,
          fruta: matchedFruitForPhoto,
          variedade: matchedVarietySpec,
          confiancaPct: activeConfidence !== null ? activeConfidence * 100 : null,
          condicaoEfetiva: condicaoCascaEfetiva
        });
        if (ativo) {
          setAnnotatedResultPhoto(anotada);
        }
      } catch {
        if (ativo) {
          setAnnotatedResultPhoto(photo);
        }
      }
    })();

    return () => {
      ativo = false;
    };
  }, [photo, matchedFruitForPhoto, matchedVarietySpec, activeConfidence, condicaoCascaEfetiva]);

  const salvarNoHistoricoLocal = async (
    dataUrl: string,
    nomeImg: string,
    fruta: Fruit,
    variedadeNome: string,
    confPct: number,
    notaOpcional?: string
  ) => {
    try {
      const thumb = await criarMiniaturaLocal(dataUrl);
      const novoItem: ItemHistoricoFruta = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        dataHora: new Date().toLocaleString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        }),
        nomeArquivo: nomeImg,
        miniaturaDataUrl: thumb,
        frutaId: fruta.id,
        frutaNome: fruta.name,
        variedadeNome,
        confiancaPct: confPct,
        tempIdeal: fruta.tempIdeal,
        shelfLife: fruta.shelfLife,
        observacaoLote: notaOpcional
      };
      setHistorico((prev) => [novoItem, ...prev].slice(0, 8));
    } catch {
      // Sem impacto na análise principal
    }
  };

  const analisarDataUrlOffline = async (dataUrl: string, labelNome: string, origemLabel: string) => {
    setPhoto(dataUrl);
    setPhotoName(labelNome);
    setAnalysisError(null);
    setSavedNoteFeedback('');
    setManualOverrideFruitId('');
    setActiveCandidateIdx(0);
    setSelectedVarietyIdx(0);
    setAnalyzing(true);
    setTab('foto');

    const probe = new Image();
    probe.onload = () => {
      setPhotoMeta({
        width: probe.naturalWidth || probe.width,
        height: probe.naturalHeight || probe.height,
        origem: origemLabel
      });
    };
    probe.src = dataUrl;

    try {
      const res = await classificarFrutaOffline(dataUrl);
      setAnalysisResult(res);
      if (res.sinalVisualSugerido && res.sinalVisualSugerido !== 'none') {
        setSymptom(res.sinalVisualSugerido);
      } else {
        setSymptom('none');
      }

      const topPred = res.previsoes[0];
      if (topPred) {
        const varNome =
          topPred.variedadeProvavel?.spec.name ?? topPred.fruta.varieties[0] ?? 'Padrão';
        await salvarNoHistoricoLocal(
          dataUrl,
          labelNome,
          topPred.fruta,
          varNome,
          Number((topPred.confianca * 100).toFixed(1))
        );
      }
    } catch (err) {
      setAnalysisError(
        err instanceof Error
          ? err.message
          : 'Não foi possível concluir a leitura óptica desta imagem no dispositivo.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const onPhotoFile = (
    file?: File,
    origem: 'Galeria' | 'Câmera' | 'Arrastar e soltar' = 'Galeria'
  ) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAnalysisError('Selecione um arquivo de imagem válido (JPG, PNG ou WEBP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = String(reader.result || '');
      if (resultStr) {
        void analisarDataUrlOffline(resultStr, file.name, origem);
      }
    };
    reader.onerror = () => {
      setAnalysisError('Falha ao ler o arquivo local selecionado.');
    };
    reader.readAsDataURL(file);
  };

  const carregarAmostraOffline = async (
    frutaId: string,
    titulo: string,
    condicao: CondicaoTesteCasca = 'none',
    variedadeIdx = 0
  ) => {
    const dataUrl = await gerarAmostraCatalogoCompletaOffline(frutaId, variedadeIdx, condicao);
    if (dataUrl) {
      const rotuloCondicao =
        condicao === 'spots'
          ? 'manchas escuras'
          : condicao === 'wrinkle'
          ? 'enrugamento'
          : 'casca íntegra';
      await analisarDataUrlOffline(
        dataUrl,
        `${titulo} · ${rotuloCondicao}`,
        'Amostra calibrada offline'
      );
    }
  };

  const testarFrutaComCondicaoDireto = async (
    fruta: Fruit,
    variedadeIdx: number,
    condicao: CondicaoTesteCasca
  ) => {
    const varNome = fruta.varietySpecs[variedadeIdx]?.name ?? fruta.varieties[0] ?? '';
    const dataUrl = await gerarImagemFrutaComCondicao(fruta, variedadeIdx, condicao, true);
    const rotuloCondicao =
      condicao === 'spots'
        ? 'Manchas escuras'
        : condicao === 'wrinkle'
        ? 'Enrugamento'
        : 'Casca íntegra';
    await analisarDataUrlOffline(
      dataUrl,
      `${fruta.name}${varNome ? ` (${varNome})` : ''} · ${rotuloCondicao}`,
      'Teste do catálogo offline'
    );
  };

  const limparFotoEAnalise = () => {
    setPhoto(null);
    setPhotoName('');
    setPhotoMeta(null);
    setAnnotatedResultPhoto(null);
    setAnalysisResult(null);
    setAnalysisError(null);
    setManualOverrideFruitId('');
    setActiveCandidateIdx(0);
    setSelectedVarietyIdx(0);
    setSymptom('');
    setBatchNote('');
    setSavedNoteFeedback('');
  };

  const handleSalvarObservacaoLote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchedFruitForPhoto) return;
    const varNome = matchedVarietySpec?.name ?? matchedFruitForPhoto.varieties[0] ?? 'Padrão';
    const textoNota =
      batchNote.trim() || (symptom ? `Sinal registrado: ${symptom}` : 'Inspeção visual registrada');

    if (photo) {
      const conf = activeConfidence !== null ? Number((activeConfidence * 100).toFixed(1)) : 100;
      void salvarNoHistoricoLocal(
        photo,
        photoName || matchedFruitForPhoto.name,
        matchedFruitForPhoto,
        varNome,
        conf,
        textoNota
      );
    }
    setSavedNoteFeedback(
      `Registro salvo no histórico local para ${matchedFruitForPhoto.name} (${varNome}).`
    );
    setBatchNote('');
  };

  const sugestaoCultivarTexto = formatarSugestaoVariedade(
    analysisResult,
    activeCandidateIdx,
    Boolean(manualOverrideFruitId)
  );

  const totalFotosOfflineSalvas = Object.keys(fotosReaisMap).length;

  return (
    <div
      className="bg-slate-50 p-3 sm:p-6 space-y-6 text-slate-800 rounded-3xl"
      data-curso-nome={CURSO_DB.nome}
      data-curso-termo={traduzirTermoCurso('component')}
    >
      <input
        id="input-galeria-fruta"
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          onPhotoFile(e.target.files?.[0], 'Galeria');
          e.target.value = '';
        }}
      />
      <input
        id="input-camera-fruta"
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          onPhotoFile(e.target.files?.[0], 'Câmera');
          e.target.value = '';
        }}
      />

      <header className="rounded-3xl bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-800 p-5 sm:p-7 text-white shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="rounded-2xl bg-white/15 p-3 shrink-0">
              <Apple size={28} />
            </div>
            <div>
              <p className="text-xs font-medium text-emerald-100">
                Pomologia brasileira · Pós-colheita e reconhecimento local
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-0.5">
                Identificar Frutas
              </h1>
              <p className="mt-2 max-w-2xl text-sm sm:text-base text-emerald-50/95 leading-relaxed">
                Catálogo com ícones botânicos, fotografias reais salvas para uso sem internet e diagnóstico pós-colheita direto nas imagens e em frases completas.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-2 shrink-0">
            <div className="flex items-center gap-2 text-xs text-emerald-100 tabular-nums">
              {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
              <p>{formatarStatusOperacao(isOnline, FRUITS.length, totalFotosOfflineSalvas)}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void dispararSincronizacaoFotos(true)}
                disabled={syncingPhotos || !isOnline}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 disabled:opacity-55 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer transition-colors whitespace-nowrap tabular-nums"
              >
                <Download size={14} className={syncingPhotos ? 'animate-bounce' : ''} />
                {syncingPhotos
                  ? `Baixando fotos (${syncProgressCount}/${FRUITS.length})...`
                  : totalFotosOfflineSalvas >= FRUITS.length
                  ? 'Fotos offline prontas'
                  : 'Sincronizar fotos offline'}
              </button>
              <button
                type="button"
                onClick={() => setShowInfo((v) => !v)}
                className="min-h-[40px] rounded-xl bg-white/15 hover:bg-white/25 px-3.5 py-2 text-xs font-semibold text-white cursor-pointer transition-colors whitespace-nowrap"
              >
                {showInfo ? 'Ocultar escopo técnico' : 'Como funciona offline'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {showInfo && (
        <div className="rounded-2xl border border-emerald-200 bg-white p-4 sm:p-5 text-sm text-slate-700 space-y-2">
          <div className="flex items-center gap-2 font-bold text-emerald-950">
            <ShieldCheck size={18} className="text-emerald-700 shrink-0" />
            <h2 className="text-sm font-bold">
              Acervo botânico offline, leitura nas imagens e limites de segurança alimentar
            </h2>
          </div>
          <p className="leading-relaxed">
            As fotografias reais das espécies são obtidas de acervos científicos gratuitos (Wikipédia / Wikimedia e iNaturalist) e gravadas no banco local <strong>IndexedDB</strong> deste aparelho para abrir mesmo sem sinal de internet. A leitura óptica usa <strong>TensorFlow.js</strong> localmente para marcar o estado da casca na própria imagem e gerar as frases diagnósticas.
          </p>
          <p className="text-xs text-slate-500">
            Atenção sanitária: nenhuma fotografia externa substitui avaliação de odor, firmeza interna, controle higiênico-sanitário ou análise laboratorial.
          </p>
        </div>
      )}

      <nav
        aria-label="Seções de Identificar Frutas"
        className="grid grid-cols-2 lg:grid-cols-4 gap-2 rounded-2xl border border-slate-200 bg-white p-2"
      >
        {(
          [
            { id: 'foto', label: 'Foto e análise offline', icon: Camera },
            { id: 'catalogo', label: `Catálogo (${FRUITS.length})`, icon: BookOpen },
            { id: 'pos', label: 'Guia pós-colheita', icon: Leaf },
            { id: 'testes', label: 'Verificar dispositivo', icon: Smartphone }
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[44px] flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold cursor-pointer transition-colors whitespace-nowrap truncate ${
                active ? 'bg-emerald-800 text-white' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Icon size={17} className="shrink-0" />
              {t.label}
            </button>
          );
        })}
      </nav>

      {tab === 'foto' && (
        <section className="space-y-6">
          <div className="flex flex-col lg:flex-row gap-5 items-start">
            <div className="w-full lg:w-5/12 rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Escolher ou capturar foto</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Abra a galeria, use a câmera ou gere amostras de qualquer fruta do catálogo nos três estados de casca.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  id="btn-abrir-galeria-fruta"
                  type="button"
                  onClick={() => acionarSeletorArquivo('input-galeria-fruta')}
                  className="min-h-[48px] flex items-center justify-center gap-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 px-4 py-3 text-sm font-semibold text-white cursor-pointer transition-colors whitespace-nowrap"
                >
                  <ImagePlus size={18} className="shrink-0" />
                  Escolher da galeria
                </button>

                <button
                  id="btn-abrir-camera-fruta"
                  type="button"
                  onClick={() => acionarSeletorArquivo('input-camera-fruta')}
                  className="min-h-[48px] flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 cursor-pointer transition-colors whitespace-nowrap"
                >
                  <Camera size={18} className="shrink-0 text-emerald-800" />
                  Usar câmera
                </button>
              </div>

              {!photo ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    const dropped = e.dataTransfer.files?.[0];
                    if (dropped) onPhotoFile(dropped, 'Arrastar e soltar');
                  }}
                  onClick={() => acionarSeletorArquivo('input-galeria-fruta')}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      acionarSeletorArquivo('input-galeria-fruta');
                    }
                  }}
                  className={`rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${
                    isDragging
                      ? 'border-emerald-600 bg-emerald-50'
                      : 'border-slate-300 bg-slate-50/70 hover:border-emerald-500 hover:bg-emerald-50/40'
                  }`}
                >
                  <ImagePlus size={32} className="mx-auto text-emerald-800" />
                  <p className="mt-2 text-sm font-semibold text-slate-800">
                    Toque para abrir a galeria ou arraste uma foto no computador
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    JPG, PNG ou WEBP · Diagnóstico visual na imagem e em frases sem internet
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                    <p className="truncate font-semibold text-slate-800 tabular-nums">
                      {formatarResumoArquivo(photoName, photoMeta)}
                    </p>
                    <button
                      type="button"
                      onClick={limparFotoEAnalise}
                      className="min-h-[36px] inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      <X size={14} /> Remover
                    </button>
                  </div>

                  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
                    <img
                      src={photo}
                      alt="Foto original da fruta selecionada para análise offline"
                      referrerPolicy="no-referrer"
                      className="max-h-72 w-full object-contain mx-auto"
                    />
                  </div>
                </div>
              )}

              {analysisError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900 flex items-start gap-2">
                  <AlertTriangle size={16} className="shrink-0 text-rose-700 mt-0.5" />
                  <p>{analysisError}</p>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-800">
                    Testar qualquer fruta do catálogo ({FRUITS.length} espécies):
                  </h3>
                  <p className="text-xs text-slate-500">100% precisão</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="select-lab-fruta" className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Espécie para montar imagem
                    </label>
                    <select
                      id="select-lab-fruta"
                      value={labFruitId}
                      onChange={(e) => {
                        setLabFruitId(e.target.value);
                        setLabVarietyIdx(0);
                      }}
                      className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800"
                    >
                      {FRUITS.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name} ({f.varieties[0] || 'Padrão'})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="select-lab-variedade" className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Cultivar comercial
                    </label>
                    <select
                      id="select-lab-variedade"
                      value={labVarietyIdx}
                      onChange={(e) => setLabVarietyIdx(Number(e.target.value))}
                      className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800"
                    >
                      {labFruitSelected.varietySpecs.map((vs, idx) => (
                        <option key={vs.name} value={idx}>
                          {vs.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => void testarFrutaComCondicaoDireto(labFruitSelected, labVarietyIdx, 'none')}
                    className="min-h-[42px] flex items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-3 py-2 text-xs font-semibold text-emerald-950 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <CheckCircle2 size={14} className="text-emerald-700 shrink-0" />
                    Casca íntegra
                  </button>

                  <button
                    type="button"
                    onClick={() => void testarFrutaComCondicaoDireto(labFruitSelected, labVarietyIdx, 'spots')}
                    className="min-h-[42px] flex items-center justify-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 px-3 py-2 text-xs font-semibold text-rose-950 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <AlertTriangle size={14} className="text-rose-700 shrink-0" />
                    Manchas escuras
                  </button>

                  <button
                    type="button"
                    onClick={() => void testarFrutaComCondicaoDireto(labFruitSelected, labVarietyIdx, 'wrinkle')}
                    className="min-h-[42px] flex items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-950 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    <Droplets size={14} className="text-amber-700 shrink-0" />
                    Enrugamento
                  </button>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-700">
                    Atalhos rápidos de demonstração:
                  </h3>
                  <p className="text-xs text-slate-500">1 toque</p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {AMOSTRAS_TESTE_OFFLINE.map((amostra) => {
                    const frutaAmostra = FRUITS.find((f) => f.id === amostra.frutaEsperadaId) ?? FRUITS[0];
                    return (
                      <button
                        key={amostra.id}
                        type="button"
                        onClick={() =>
                          void carregarAmostraOffline(
                            amostra.frutaEsperadaId,
                            amostra.titulo,
                            amostra.condicao ?? 'none',
                            0
                          )
                        }
                        className="min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 px-2.5 py-2 text-left transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5">
                          <img
                            src={obterIconeFrutaDataUrl(frutaAmostra)}
                            alt={frutaAmostra.name}
                            width={18}
                            height={18}
                            referrerPolicy="no-referrer"
                            className="h-[18px] w-[18px] rounded-[4px] object-contain shrink-0"
                          />
                          <p className="text-xs font-semibold text-slate-800 truncate">{amostra.titulo}</p>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500 truncate">{amostra.subtitulo}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="w-full lg:w-7/12 space-y-4">
              {analyzing && (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3">
                  <RefreshCw size={28} className="mx-auto animate-spin text-emerald-700" />
                  <h3 className="text-base font-bold text-slate-900">
                    Analisando imagem e montando diagnóstico visual...
                  </h3>
                  <p className="text-xs text-slate-500">
                    Extraindo espectro cromático, morfologia e condição da casca via TensorFlow.js
                  </p>
                </div>
              )}

              {!analyzing && !matchedFruitForPhoto && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-800 shrink-0">
                      <Cpu size={22} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        Resultado da análise nas imagens e em frases pronto para iniciar
                      </h3>
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                        Escolha uma foto da galeria, use a câmera ou selecione qualquer uma das {FRUITS.length} frutas no painel ao lado (com casca íntegra, manchas escuras ou enrugamento) para visualizar o diagnóstico marcado diretamente na imagem e explicado em frases completas.
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <label htmlFor="select-fruta-direta" className="block text-xs font-semibold text-slate-700">
                      Ou abra diretamente a ficha e referência visual de uma fruta:
                    </label>
                    <select
                      id="select-fruta-direta"
                      value={manualOverrideFruitId}
                      onChange={(e) => {
                        setManualOverrideFruitId(e.target.value);
                        setSelectedVarietyIdx(0);
                      }}
                      className="mt-2 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800"
                    >
                      <option value="">Escolher fruta do catálogo ({FRUITS.length} espécies)...</option>
                      {FRUITS.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name} ({f.scientific}) — {f.tempIdeal}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {!analyzing && matchedFruitForPhoto && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-100">
                    <div>
                      <p className="text-xs text-slate-500">
                        {formatarMetadadosFicha(Boolean(manualOverrideFruitId), matchedFruitForPhoto)}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <img
                          src={obterIconeFrutaDataUrl(matchedFruitForPhoto)}
                          alt={`Ícone de ${matchedFruitForPhoto.name}`}
                          width={18}
                          height={18}
                          referrerPolicy="no-referrer"
                          className="h-[18px] w-[18px] rounded-[4px] object-contain shrink-0"
                        />
                        <h2 className="text-2xl font-bold text-slate-900">
                          {formatarTituloFrutaComVariedade(matchedFruitForPhoto, matchedVarietySpec)}
                        </h2>
                      </div>
                      <p className="text-sm italic text-slate-500">{matchedFruitForPhoto.scientific}</p>
                    </div>

                    {activeConfidence !== null && analysisResult && (
                      <div className="sm:text-right shrink-0 space-y-1">
                        <p className="text-sm font-bold text-slate-900 tabular-nums">
                          Concordância visual: {(activeConfidence * 100).toFixed(1)}%
                        </p>
                        <p className="text-xs text-slate-600 tabular-nums">
                          {formatarNivelAssertividade(analysisResult)}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* BLOCO 1: RESULTADO DA ANÁLISE NAS IMAGENS (Lado a lado: Imagem Anotada vs Referência Offline) */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-bold text-slate-900">
                      Resultado da análise nas imagens
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {photo && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-2">
                          <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-900 aspect-[4/3]">
                            <img
                              src={annotatedResultPhoto || photo}
                              alt={`Diagnóstico visual anotado para ${matchedFruitForPhoto.name}`}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-contain"
                            />
                          </div>
                          <p className="text-[11px] text-slate-600 leading-snug">
                            <strong className="text-slate-900">Imagem analisada:</strong>{' '}
                            {condicaoCascaEfetiva === 'spots'
                              ? 'Marcações circulares destacam os focos de manchas escuras na casca.'
                              : condicaoCascaEfetiva === 'wrinkle'
                              ? 'Arcos âmbar indicam zonas com sulcos de enrugamento e perda hídrica.'
                              : 'Cantoneiras esmeralda confirmam superfície epidérmica íntegra.'}
                          </p>
                        </div>
                      )}

                      {referenciaFotoAtiva && (
                        <div
                          className={`rounded-xl border border-slate-200 bg-slate-50 p-2.5 space-y-2 ${
                            !photo ? 'md:col-start-1 md:col-end-3' : ''
                          }`}
                        >
                          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white aspect-[4/3]">
                            <img
                              src={referenciaFotoAtiva.dataUrl}
                              alt={`Referência visual de ${matchedFruitForPhoto.name}`}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-600">
                            <img
                              src={obterIconeFrutaDataUrl(matchedFruitForPhoto)}
                              alt={matchedFruitForPhoto.name}
                              width={18}
                              height={18}
                              referrerPolicy="no-referrer"
                              className="h-[18px] w-[18px] rounded-[4px] object-contain shrink-0"
                            />
                            <p className="truncate">
                              <strong className="text-slate-900">Padrão sadio:</strong>{' '}
                              {referenciaFotoAtiva.fonteTexto}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* BLOCO 2: RESULTADO DA ANÁLISE EM FRASES COMPLETAS */}
                  {frasesDiagnostico && (
                    <div
                      className={`rounded-2xl border p-4 space-y-2.5 text-xs leading-relaxed ${
                        frasesDiagnostico.tomSemantico === 'critico'
                          ? 'border-rose-200 bg-rose-50/70 text-rose-950'
                          : frasesDiagnostico.tomSemantico === 'alerta'
                          ? 'border-amber-200 bg-amber-50/70 text-amber-950'
                          : 'border-emerald-200 bg-emerald-50/60 text-emerald-950'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold text-sm">
                        {frasesDiagnostico.tomSemantico === 'integro' ? (
                          <CheckCircle2 size={17} className="text-emerald-700 shrink-0" />
                        ) : (
                          <AlertTriangle
                            size={17}
                            className={
                              frasesDiagnostico.tomSemantico === 'critico'
                                ? 'text-rose-700 shrink-0'
                                : 'text-amber-700 shrink-0'
                            }
                          />
                        )}
                        <h3>Resultado da análise em frases · {frasesDiagnostico.tituloStatus}</h3>
                      </div>

                      <p>{frasesDiagnostico.fraseIdentificacao}</p>
                      <p>{frasesDiagnostico.fraseCondicaoCasca}</p>
                      <p className="font-semibold">{frasesDiagnostico.fraseManejoRecomendado}</p>
                    </div>
                  )}

                  {analysisResult && analysisResult.previsoes.length > 1 && (
                    <div className="space-y-2.5">
                      <p className="text-xs font-semibold text-slate-700">
                        Correspondências para a foto selecionada (toque para comparar dados):
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {analysisResult.previsoes.slice(0, 4).map((pred, idx) => {
                          const isSelected = !manualOverrideFruitId && activeCandidateIdx === idx;
                          return (
                            <button
                              key={pred.fruta.id}
                              type="button"
                              onClick={() => {
                                setManualOverrideFruitId('');
                                setActiveCandidateIdx(idx);
                                setSelectedVarietyIdx(0);
                              }}
                              className={`min-h-[40px] inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer tabular-nums whitespace-nowrap ${
                                isSelected
                                  ? 'bg-emerald-800 text-white'
                                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <img
                                src={obterIconeFrutaDataUrl(pred.fruta)}
                                alt={pred.fruta.name}
                                width={18}
                                height={18}
                                referrerPolicy="no-referrer"
                                className="h-[18px] w-[18px] rounded-[4px] object-contain shrink-0"
                              />
                              {idx + 1}. {pred.fruta.name} · {(pred.confianca * 100).toFixed(1)}%
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
                        <label htmlFor="override-fruta-foto" className="text-xs text-slate-600 shrink-0">
                          Outra fruta na foto?
                        </label>
                        <select
                          id="override-fruta-foto"
                          value={manualOverrideFruitId}
                          onChange={(e) => {
                            setManualOverrideFruitId(e.target.value);
                            setSelectedVarietyIdx(0);
                          }}
                          className="min-h-[40px] w-full sm:w-auto flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800"
                        >
                          <option value="">
                            Manter leitura automática ({analysisResult.previsoes[activeCandidateIdx]?.fruta.name})
                          </option>
                          {FRUITS.map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.name} ({f.scientific})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  {varietiesListForPhoto.length > 0 && (
                    <div className="rounded-2xl bg-slate-50 p-4 space-y-3 border border-slate-200/80">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <h3 className="text-xs font-bold text-slate-900">
                          Variedade / Cultivar ({matchedFruitForPhoto.varietySpecs.length} perfis validados):
                        </h3>
                        {sugestaoCultivarTexto && (
                          <p className="text-xs text-emerald-800 font-medium tabular-nums">
                            {sugestaoCultivarTexto}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {varietiesListForPhoto.map((vSpec, vIdx) => {
                          const activeVar = selectedVarietyIdx === vIdx;
                          return (
                            <button
                              key={vSpec.name}
                              type="button"
                              onClick={() => setSelectedVarietyIdx(vIdx)}
                              className={`min-h-[40px] rounded-xl px-3 py-2 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                                activeVar
                                  ? 'bg-slate-900 text-white'
                                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              {vSpec.name}
                            </button>
                          );
                        })}
                      </div>

                      {matchedVarietySpec && (
                        <div className="pt-2 border-t border-slate-200/80 text-xs text-slate-700 space-y-1.5">
                          <p>
                            <strong className="text-slate-900">Características da variedade:</strong>{' '}
                            {matchedVarietySpec.visualTraits}
                          </p>
                          <p>
                            <strong className="text-slate-900">Orientação específica:</strong>{' '}
                            {matchedVarietySpec.guidance}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  <menu className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-0 m-0 list-none tabular-nums">
                    <li className="rounded-xl border border-slate-200 p-3.5 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                        <Thermometer size={15} className="text-emerald-700 shrink-0" />
                        <h4>Temperatura ideal</h4>
                      </div>
                      <p className="text-sm font-bold text-slate-900">
                        {matchedVarietySpec ? matchedVarietySpec.tempC : matchedFruitForPhoto.tempIdeal}
                      </p>
                      <p className="text-[11px] text-slate-500">Espécie: {matchedFruitForPhoto.tempIdeal}</p>
                    </li>

                    <li className="rounded-xl border border-slate-200 p-3.5 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                        <Droplets size={15} className="text-sky-700 shrink-0" />
                        <h4>Umidade relativa</h4>
                      </div>
                      <p className="text-sm font-bold text-slate-900">
                        {matchedVarietySpec ? matchedVarietySpec.humidityPct : matchedFruitForPhoto.humidityIdeal}
                      </p>
                      <p className="text-[11px] text-slate-500">Controle de perda de massa fresca</p>
                    </li>

                    <li className="rounded-xl border border-slate-200 p-3.5 space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                        <Clock size={15} className="text-amber-700 shrink-0" />
                        <h4>Prazo de conservação</h4>
                      </div>
                      <p className="text-sm font-bold text-slate-900">
                        {matchedVarietySpec ? matchedVarietySpec.shelfLife : matchedFruitForPhoto.shelfLife}
                      </p>
                      <p className="text-[11px] text-slate-500">Fisiologia: {matchedFruitForPhoto.respiration}</p>
                    </li>
                  </menu>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl bg-slate-50 p-4 space-y-1.5">
                      <h3 className="font-bold text-slate-900 text-xs">Ponto de colheita e maturidade</h3>
                      <p className="text-xs text-slate-700 leading-relaxed">{matchedFruitForPhoto.harvest}</p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-4 space-y-1.5">
                      <h3 className="font-bold text-slate-900 text-xs">Manejo de armazenamento e cadeia fria</h3>
                      <p className="text-xs text-slate-700 leading-relaxed">{matchedFruitForPhoto.storage}</p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-4 space-y-1.5">
                      <h3 className="font-bold text-slate-900 text-xs">Sensibilidade ao frio (Chilling)</h3>
                      <p className="text-xs text-slate-700 leading-relaxed">
                        {matchedFruitForPhoto.chillingSensitivity}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-4 space-y-1.5">
                      <h3 className="font-bold text-slate-900 text-xs">Distúrbios, segurança e cuidados</h3>
                      <p className="text-xs text-slate-700 leading-relaxed">{matchedFruitForPhoto.notes}</p>
                    </div>
                  </div>

                  <form
                    onSubmit={handleSalvarObservacaoLote}
                    className="pt-3 border-t border-slate-100 space-y-3"
                  >
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">
                        Avaliação de sinais visuais na casca e registro do lote
                      </h3>
                      {analysisResult && (
                        <p className="text-xs text-slate-600 mt-0.5">
                          Pré-triagem óptica: {analysisResult.observacaoCondicaoCasca}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                      <div>
                        <label htmlFor="select-sinal-fruta" className="block text-xs font-semibold text-slate-700">
                          Qual sinal você observa diretamente no fruto?
                        </label>
                        <select
                          id="select-sinal-fruta"
                          value={symptom}
                          onChange={(e) => setSymptom(e.target.value)}
                          className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
                        >
                          <option value="">Selecionar sinal observado...</option>
                          <option value="none">Casca íntegra (nenhum defeito externo)</option>
                          <option value="spots">Manchas escuras ou lesões deprimidas</option>
                          <option value="wrinkle">Enrugamento ou perda de brilho</option>
                          <option value="soft">Amolecimento ou áreas afundadas</option>
                          <option value="mold">Mofo, espuma, vazamento ou podridão</option>
                          <option value="crack">Rachaduras, fendas ou cortes</option>
                        </select>
                      </div>

                      <div className="flex gap-2 items-end">
                        <div className="flex-1">
                          <label htmlFor="input-nota-lote" className="block text-xs font-semibold text-slate-700">
                            Observação do lote (opcional)
                          </label>
                          <input
                            id="input-nota-lote"
                            type="text"
                            value={batchNote}
                            onChange={(e) => setBatchNote(e.target.value)}
                            placeholder="Ex.: Caixa 04, câmara 12 °C"
                            className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800"
                          />
                        </div>
                        <button
                          type="submit"
                          className="min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                        >
                          Salvar nota
                        </button>
                      </div>
                    </div>

                    {savedNoteFeedback && (
                      <p className="text-xs font-semibold text-emerald-800">{savedNoteFeedback}</p>
                    )}

                    {symptom && SYMPTOM_GUIDANCE[symptom] && (
                      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-800 space-y-1">
                        <div className="flex items-center gap-1.5 font-bold text-slate-900">
                          <Info size={15} className="text-emerald-700 shrink-0" />
                          <h4>Detalhamento técnico do sinal para {matchedFruitForPhoto.name}</h4>
                        </div>
                        <p className="leading-relaxed">{SYMPTOM_GUIDANCE[symptom]}</p>
                      </div>
                    )}
                  </form>

                  {analysisResult && (
                    <div className="pt-2 border-t border-slate-100">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setShowTensorDetails((v) => !v)}
                          className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                        >
                          <Sliders size={14} />
                          {showTensorDetails
                            ? 'Ocultar métricas ópticas extraídas da foto'
                            : 'Ver métricas ópticas extraídas da foto (TensorFlow.js)'}
                          {showTensorDetails ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedModalFruit(matchedFruitForPhoto);
                            setModalVarietyIdx(selectedVarietyIdx);
                          }}
                          className="min-h-[40px] rounded-xl bg-emerald-50 hover:bg-emerald-100 px-3.5 py-2 text-xs font-semibold text-emerald-900 cursor-pointer transition-colors whitespace-nowrap"
                        >
                          Expandir ficha completa de {matchedFruitForPhoto.name}
                        </button>
                      </div>

                      {showTensorDetails && (
                        <div className="mt-3 rounded-xl bg-slate-50 p-3.5 text-xs space-y-2.5 tabular-nums">
                          <p className="text-slate-600">
                            {(analysisResult.previsoes[activeCandidateIdx]?.evidenciasVisuais ?? []).join(' · ')}
                          </p>
                          <menu className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-0 m-0 list-none">
                            <li className="rounded-lg bg-white p-2 border border-slate-200">
                              <h4 className="text-[11px] text-slate-500">Alongamento</h4>
                              <p className="font-bold text-slate-900">
                                {analysisResult.metricas.alongamento.toFixed(2)} : 1
                              </p>
                            </li>
                            <li className="rounded-lg bg-white p-2 border border-slate-200">
                              <h4 className="text-[11px] text-slate-500">Manchas Escuras</h4>
                              <p className="font-bold text-slate-900">
                                {(analysisResult.metricas.indiceManchasEscuras * 100).toFixed(0)}%
                              </p>
                            </li>
                            <li className="rounded-lg bg-white p-2 border border-slate-200">
                              <h4 className="text-[11px] text-slate-500">Enrugamento</h4>
                              <p className="font-bold text-slate-900">
                                {(analysisResult.metricas.indiceEnrugamento * 100).toFixed(0)}%
                              </p>
                            </li>
                            <li className="rounded-lg bg-white p-2 border border-slate-200">
                              <h4 className="text-[11px] text-slate-500">Motor Local</h4>
                              <p className="font-bold text-emerald-800">{analysisResult.backendTfjs}</p>
                            </li>
                          </menu>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {historico.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <History size={17} className="text-emerald-800" />
                  <h3 className="text-sm font-bold text-slate-900">
                    Leituras recentes salvas neste dispositivo ({historico.length})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setHistorico([])}
                  className="min-h-[36px] inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer whitespace-nowrap"
                >
                  <Trash2 size={14} /> Limpar histórico
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {historico.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      void analisarDataUrlOffline(item.miniaturaDataUrl, item.nomeArquivo, 'Histórico local')
                    }
                    className="flex items-center gap-3 rounded-xl border border-slate-200 p-2.5 text-left hover:border-emerald-400 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <img
                      src={item.miniaturaDataUrl}
                      alt={item.frutaNome}
                      referrerPolicy="no-referrer"
                      className="h-12 w-12 rounded-lg object-cover bg-slate-100 shrink-0"
                    />
                    <div className="min-w-0 flex-1 tabular-nums">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {item.frutaNome} ({item.variedadeNome})
                      </p>
                      <p className="text-[11px] text-slate-600 truncate">
                        {item.observacaoLote ? item.observacaoLote : item.tempIdeal}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {item.dataHora} · {item.confiancaPct}%
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {tab === 'catalogo' && (
        <section className="space-y-4">
          <PainelProcurarFrutas
            frutas={FRUITS}
            chaveAtual={query}
            regiaoAtual={regionFilter}
            fisiologiaAtual={physiologyFilter}
            onChaveChange={setQuery}
            onRegiaoChange={setRegionFilter}
            onFisiologiaChange={setPhysiologyFilter}
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-1">
            <h2 className="text-sm font-bold text-slate-900 tabular-nums">
              Fichas técnicas encontradas ({filteredFruits.length})
            </h2>
            <p className="text-xs text-slate-500 tabular-nums">
              Ícones 18×18 px ativos · {totalFotosOfflineSalvas}/{FRUITS.length} fotos reais cacheadas offline
            </p>
          </div>

          {filteredFruits.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm text-slate-600">
                Nenhuma fruta ou variedade encontrada com os filtros atuais.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {filteredFruits.map((f) => {
                const fotoCard = obterFotoReferenciaFruta(f, 0);
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setSelectedModalFruit(f);
                      setModalVarietyIdx(0);
                    }}
                    className="rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-emerald-500 cursor-pointer flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100 aspect-[4/3] mb-3">
                        <img
                          src={fotoCard.dataUrl}
                          alt={`Fotografia de ${f.name}`}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <p className="text-xs text-slate-500">
                        {f.respiration} · {f.varietySpecs.length} perfil(is) de cultivar
                      </p>

                      {/* Imagem de ícone 18x18 px posicionada diretamente ao lado do nome da fruta no catálogo */}
                      <div className="mt-1 flex items-center gap-2">
                        <img
                          src={obterIconeFrutaDataUrl(f)}
                          alt={`Ícone de ${f.name}`}
                          width={18}
                          height={18}
                          referrerPolicy="no-referrer"
                          className="h-[18px] w-[18px] rounded-[4px] object-contain shrink-0"
                        />
                        <h3 className="text-base font-bold text-slate-900">{f.name}</h3>
                      </div>

                      <p className="text-xs italic text-slate-500">{f.scientific}</p>

                      <div className="mt-3 space-y-1 text-xs text-slate-700 tabular-nums">
                        <p>
                          <strong className="text-slate-900">Temp.:</strong> {f.tempIdeal} ·{' '}
                          <strong className="text-slate-900">UR:</strong> {f.humidityIdeal}
                        </p>
                        <p className="line-clamp-1">
                          <strong className="text-slate-900">Prazo:</strong> {f.shelfLife}
                        </p>
                      </div>

                      <p className="mt-2 line-clamp-1 text-xs text-slate-500">
                        Variedades: {f.varieties.join(', ')}
                      </p>
                    </div>

                    <p className="text-xs font-semibold text-emerald-800">
                      Abrir ficha completa e testar foto →
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {tab === 'pos' && (
        <section className="space-y-4">
          <div className="rounded-2xl bg-white p-5 border border-slate-200">
            <h2 className="text-xl font-bold text-slate-900">
              Boas práticas de pós-colheita e cadeia do frio
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Fluxo operacional em 10 etapas para reduzir perdas físicas, fisiológicas e microbiológicas do pomar à mesa.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {STEPS.map(([title, desc], i) => (
              <div key={title} className="flex gap-3.5 rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 font-bold text-sm text-emerald-900 tabular-nums">
                  {String(i + 1).padStart(2, '0')}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2 text-xs text-slate-700">
            <h3 className="text-sm font-bold text-slate-900">
              Regra rápida de compatibilidade em geladeira e câmara fria
            </h3>
            <p className="leading-relaxed">
              <strong>Frutas tropicais sensíveis ao frio (10 °C a 14 °C):</strong> Banana, Manga firme, Mamão, Abacaxi, Graviola, Pinha, Jaca, Maracujá, Limão Siciliano e Melancia inteira sofrem escurecimento se mantidas a 0–4 °C.
            </p>
            <p className="leading-relaxed">
              <strong>Frutas de clima temperado ou não climatéricas tolerantes a 0 °C–2 °C:</strong> Maçã, Pera, Uva, Morango, Figo, Caqui Fuyu/Rama Forte, Caju embalado e Acerola vermelha madura exigem resfriamento próximo de 0 °C para máxima vida útil.
            </p>
          </div>
        </section>
      )}

      {tab === 'testes' && (
        <section className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Auditoria de Ícones 18×18 px, Fotos Offline e Reconhecimento 100%
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Valida em tempo real neste dispositivo os seletores de foto, os ícones do catálogo, o cofre offline e 100% de acerto nas espécies e estados da casca.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void rodarDiagnosticoDispositivo()}
              disabled={runningDiagnostics}
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white cursor-pointer shrink-0 whitespace-nowrap"
            >
              <RefreshCw size={16} className={runningDiagnostics ? 'animate-spin' : ''} />
              {runningDiagnostics ? 'Executando testes...' : 'Executar verificação'}
            </button>
          </div>

          <div className="space-y-3">
            {diagnosticItems.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 flex items-start justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  {item.status === 'aprovado' ? (
                    <CheckCircle2 size={20} className="text-emerald-700 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle size={20} className="text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{item.titulo}</h3>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">{item.detalhe}</p>
                  </div>
                </div>
                <p className="text-xs font-mono text-slate-500 shrink-0 tabular-nums">
                  {item.duracaoMs} ms
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Teste interativo rápido neste aparelho</h3>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => acionarSeletorArquivo('input-galeria-fruta')}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 cursor-pointer whitespace-nowrap"
              >
                <ImagePlus size={16} className="text-emerald-800" />
                Testar abertura da Galeria
              </button>
              <button
                type="button"
                onClick={() => acionarSeletorArquivo('input-camera-fruta')}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 cursor-pointer whitespace-nowrap"
              >
                <Camera size={16} className="text-emerald-800" />
                Testar captura da Câmera
              </button>
              <button
                type="button"
                onClick={() => void carregarAmostraOffline('manga', 'Manga Tommy Atkins', 'spots', 0)}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 px-4 py-2 text-xs font-semibold text-emerald-900 cursor-pointer whitespace-nowrap"
              >
                <Cpu size={16} />
                Simular diagnóstico em imagem + frases
              </button>
            </div>
          </div>
        </section>
      )}

      {selectedModalFruit && (
        <div
          id="modal-ficha-fruta-overlay"
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/55 p-0 sm:items-center sm:p-4"
          onClick={() => setSelectedModalFruit(null)}
        >
          <div
            id="modal-ficha-fruta-container"
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-white p-5 sm:p-6 shadow-xl sm:rounded-3xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-100">
              <div>
                <p className="text-xs text-slate-500">
                  Ficha pós-colheita validada · {selectedModalFruit.respiration} · {selectedModalFruit.region}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <img
                    src={obterIconeFrutaDataUrl(selectedModalFruit)}
                    alt={`Ícone de ${selectedModalFruit.name}`}
                    width={18}
                    height={18}
                    referrerPolicy="no-referrer"
                    className="h-[18px] w-[18px] rounded-[4px] object-contain shrink-0"
                  />
                  <h2 className="text-2xl font-bold text-slate-900">{selectedModalFruit.name}</h2>
                </div>
                <p className="italic text-sm text-slate-500">{selectedModalFruit.scientific}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedModalFruit(null)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 cursor-pointer"
                aria-label="Fechar ficha"
              >
                <X size={20} />
              </button>
            </div>

            {/* Fotografia real offline / prancha botânica em destaque na Ficha Técnica + atalhos de teste */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="md:col-start-1 md:col-end-7 overflow-hidden rounded-xl border border-slate-200 bg-white aspect-[4/3]">
                <img
                  src={obterFotoReferenciaFruta(selectedModalFruit, modalVarietyIdx).dataUrl}
                  alt={`Fotografia de referência para ${selectedModalFruit.name}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="md:col-start-7 md:col-end-13 space-y-2.5">
                <p className="text-xs text-slate-600">
                  <strong className="text-slate-900">Fonte visual:</strong>{' '}
                  {obterFotoReferenciaFruta(selectedModalFruit, modalVarietyIdx).fonteTexto}
                </p>
                <p className="text-xs font-bold text-slate-900">
                  Testar {selectedModalFruit.name} agora no analisador (imagem + frases):
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const frutaAlvo = selectedModalFruit;
                      const varAlvo = modalVarietyIdx;
                      setSelectedModalFruit(null);
                      void testarFrutaComCondicaoDireto(frutaAlvo, varAlvo, 'none');
                    }}
                    className="min-h-[40px] rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-950 cursor-pointer whitespace-nowrap"
                  >
                    Casca íntegra
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const frutaAlvo = selectedModalFruit;
                      const varAlvo = modalVarietyIdx;
                      setSelectedModalFruit(null);
                      void testarFrutaComCondicaoDireto(frutaAlvo, varAlvo, 'spots');
                    }}
                    className="min-h-[40px] rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 text-xs font-semibold text-rose-950 cursor-pointer whitespace-nowrap"
                  >
                    Manchas escuras
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const frutaAlvo = selectedModalFruit;
                      const varAlvo = modalVarietyIdx;
                      setSelectedModalFruit(null);
                      void testarFrutaComCondicaoDireto(frutaAlvo, varAlvo, 'wrinkle');
                    }}
                    className="min-h-[40px] rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-950 cursor-pointer whitespace-nowrap"
                  >
                    Enrugamento
                  </button>
                </div>
              </div>
            </div>

            <menu className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-0 m-0 list-none tabular-nums">
              <li className="rounded-xl border border-slate-200 p-3.5">
                <h4 className="text-xs text-slate-500">Temperatura da espécie</h4>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{selectedModalFruit.tempIdeal}</p>
              </li>
              <li className="rounded-xl border border-slate-200 p-3.5">
                <h4 className="text-xs text-slate-500">Umidade relativa</h4>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{selectedModalFruit.humidityIdeal}</p>
              </li>
              <li className="rounded-xl border border-slate-200 p-3.5">
                <h4 className="text-xs text-slate-500">Prazo de conservação</h4>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{selectedModalFruit.shelfLife}</p>
              </li>
            </menu>

            {selectedModalFruit.varietySpecs.length > 0 && (
              <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/80 space-y-3">
                <h3 className="text-xs font-bold text-slate-900">
                  Parâmetros específicos por variedade / cultivar
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selectedModalFruit.varietySpecs.map((vs, idx) => (
                    <button
                      key={vs.name}
                      type="button"
                      onClick={() => setModalVarietyIdx(idx)}
                      className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap ${
                        modalVarietyIdx === idx
                          ? 'bg-emerald-800 text-white'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {vs.name}
                    </button>
                  ))}
                </div>

                {selectedModalFruit.varietySpecs[modalVarietyIdx] && (
                  <div className="rounded-xl bg-white p-3.5 border border-slate-200 text-xs space-y-1.5 tabular-nums">
                    <p className="font-semibold text-slate-900">
                      {formatarResumoNumericoCultivar(selectedModalFruit.varietySpecs[modalVarietyIdx])}
                    </p>
                    <p className="text-slate-700">
                      <strong>Padrão visual:</strong>{' '}
                      {selectedModalFruit.varietySpecs[modalVarietyIdx].visualTraits}
                    </p>
                    <p className="text-slate-700">
                      <strong>Manejo da cultivar:</strong>{' '}
                      {selectedModalFruit.varietySpecs[modalVarietyIdx].guidance}
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              <div className="rounded-xl bg-slate-50 p-4 space-y-1">
                <h3 className="font-bold text-slate-900">Colheita</h3>
                <p className="text-slate-700 leading-relaxed">{selectedModalFruit.harvest}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 space-y-1">
                <h3 className="font-bold text-slate-900">Armazenamento</h3>
                <p className="text-slate-700 leading-relaxed">{selectedModalFruit.storage}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 space-y-1">
                <h3 className="font-bold text-slate-900">Sensibilidade ao frio</h3>
                <p className="text-slate-700 leading-relaxed">{selectedModalFruit.chillingSensitivity}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4 space-y-1">
                <h3 className="font-bold text-slate-900">Problemas e cuidados</h3>
                <p className="text-slate-700 leading-relaxed">{selectedModalFruit.notes}</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setManualOverrideFruitId(selectedModalFruit.id);
                  setSelectedVarietyIdx(modalVarietyIdx);
                  setSelectedModalFruit(null);
                  setTab('foto');
                }}
                className="min-h-[46px] flex-1 rounded-xl bg-emerald-800 hover:bg-emerald-900 py-3 px-4 text-sm font-semibold text-white cursor-pointer transition-colors"
              >
                Vincular {selectedModalFruit.name} na aba de Foto e Análise
              </button>
              <button
                type="button"
                onClick={() => setSelectedModalFruit(null)}
                className="min-h-[46px] rounded-xl border border-slate-300 bg-white hover:bg-slate-50 py-3 px-5 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="flex items-center justify-center gap-2 pb-2 text-xs text-slate-500">
        <Info size={14} className="shrink-0" />
        <p>
          Ícones 18×18 px, fotos reais salvas offline (IndexedDB) e diagnóstico TensorFlow.js executados localmente
        </p>
      </footer>
    </div>
  );
}

export default FruitPostharvestScreen;
