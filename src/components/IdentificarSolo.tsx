import React, { useState, useRef } from "react";
import {
  Layers3,
  Camera,
  Image as ImageIcon,
  Search,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  Droplets,
  Mountain,
  Sprout,
  Save,
  Trash2,
  History,
  ShieldCheck,
  RefreshCw,
  ExternalLink,
  Sliders,
  ChevronDown,
  ChevronUp,
  Table,
  Info,
  HelpCircle,
  Sparkles,
  Cpu,
  Activity
} from "lucide-react";
import { classificarImagemSolo, PrevisaoSolo, MetricasTensoresSolo } from "../services/localSoilClassifier";

export interface FracaoGranulometrica {
  fracao: string;
  diametro: string;
  descricao: string;
}

export const TABELA_FRACOES_GRANULOMETRICAS: FracaoGranulometrica[] = [
  { fracao: "Matacão", diametro: "> 200", descricao: "Fragmentos rochosos arredondados ou angulosos superiores a 200 mm." },
  { fracao: "Calhaus", diametro: "20 – 200", descricao: "Pedregulhos e calhaus pedregosos (20 mm a 200 mm)." },
  { fracao: "Cascalho", diametro: "2 – 20", descricao: "Fração pedregosa mineral (2 mm a 20 mm), nódulos petroplínticos e quartzosos." },
  { fracao: "Areia grossa", diametro: "0,2 – 2", descricao: "Partículas visíveis a olho nu (0,2 mm a 2 mm), confere alta macroporosidade e aeração." },
  { fracao: "Areia fina", diametro: "0,05 – 0,2", descricao: "Partículas arenosas finas (0,05 mm a 0,2 mm), conferem textura arenosa suave." },
  { fracao: "Silte", diametro: "0,002 – 0,05", descricao: "Partículas intermediárias (0,002 mm a 0,05 mm), sensação sedosa/talco ao tato quando úmidas." },
  { fracao: "Argila", diametro: "< 0,002", descricao: "Fração coloidal (< 0,002 mm ou < 2 µm), confere plasticidade, pegajosidade, microporosidade e retenção hídrica/nutrientes." }
];

export interface DadosSolo {
  nome: string;
  tituloComposicao: string;
  composicaoTextural: string;
  composicaoMineral: string;
  caracteristicas: string;
  cor: string;
  drenagem: string;
  limitacoes: string;
  fracoesPredominantes: string;
  fracoesDestaque: string[];
}

export const CLASSES_SOLO: DadosSolo[] = [
  {
    nome: "Argissolo",
    tituloComposicao: "Arenoso/Médio no A sobre Argiloso no B | Caulinítico",
    composicaoTextural: "Gradiente textural expressivo (Bt/A > 1,5): horizonte A arenoso ou médio sobre horizonte B textural argiloso ou muito argiloso.",
    composicaoMineral: "Predomínio de argilas 1:1 (caulinita) associadas a óxidos de ferro (goethita e hematita), com CTC baixa a moderada.",
    caracteristicas:
      "Acúmulo de argila no horizonte B (horizonte B textural), com nítida mudança textural entre horizontes e cerosidade nos agregados.",
    cor: "Variável: vermelha, amarela ou acinzentada conforme o teor de ferro e drenagem.",
    drenagem: "Variável, comumente moderada a imperfeita na transição para o B textural.",
    limitacoes: "Pode apresentar acidez, baixa fertilidade natural e forte suscetibilidade à erosão pelo contraste textural entre camadas.",
    fracoesPredominantes: "Argila (< 0,002 mm) concentrada no horizonte B subsuperficial, contrastando com Areia fina/grossa e Silte no horizonte A superficial.",
    fracoesDestaque: ["Argila", "Areia fina", "Areia grossa", "Silte"]
  },
  {
    nome: "Cambissolo",
    tituloComposicao: "Médio a Siltoso-Cascalhento | Primário-Mica",
    composicaoTextural: "Textura heterogênea média ou siltosa a argilosa, com boa fração de cascalhos e blocos subangulares.",
    composicaoMineral: "Rico em minerais primários pouco intemperizados (feldspatos, micas, biotita e quartzo), refletindo juventude pedogenética.",
    caracteristicas:
      "Solo de desenvolvimento intermediário, com horizonte B incipiente e boa presença de minerais primários alteráveis.",
    cor: "Variável: amarelada, bruna ou avermelhada dependendo do substrato rochoso.",
    drenagem: "Variável, geralmente boa em relevos movimentados.",
    limitacoes: "A profundidade efetiva reduzida, pedregosidade, relevo ondulado e fertilidade moderada condicionam seu manejo.",
    fracoesPredominantes: "Textura heterogênea; comumente Silte (0,002–0,05 mm), Areia grossa (0,2–2 mm) e presença de Cascalho (2–20 mm).",
    fracoesDestaque: ["Silte", "Cascalho", "Areia grossa"]
  },
  {
    nome: "Chernossolo",
    tituloComposicao: "Muito Argiloso a Argiloso | Esmectítico com Húmus",
    composicaoTextural: "Argilosa a muito argilosa, com estrutura granular estável e forte agregação biomassa-argila.",
    composicaoMineral: "Argilominerais expansivos 2:1 (esmectitas) com altíssima CTC e elevada saturação por bases (V ≥ 65%), rico em cálcio e magnésio.",
    caracteristicas:
      "Horizonte superficial escuro (A chernozêmico) com elevada fertilidade química natural e argila de alta atividade.",
    cor: "Muito escura ou preta na superfície devido aos complexos cálcio-húmicos.",
    drenagem: "Variável, frequentemente moderada a boa.",
    limitacoes: "A aptidão depende do relevo montanhoso e das condições físicas em profundidade em períodos secos.",
    fracoesPredominantes: "Argila (< 0,002 mm) de alta capacidade de troca (2:1) intimamente associada a Silte (0,002–0,05 mm) e matéria orgânica.",
    fracoesDestaque: ["Argila", "Silte"]
  },
  {
    nome: "Gleissolo",
    tituloComposicao: "Argiloso a Siltoso gleizado | Esmectítico Reduzido",
    composicaoTextural: "Argilosa a muito argilosa e siltosa, com microporosidade saturada sob lençol freático raso.",
    composicaoMineral: "Compostos de ferro no estado reduzido (Fe2+ solúvel/ferroso) conferindo cor cinza/azulada, com esmectitas e ilitas.",
    caracteristicas:
      "Associado a condições de saturação prolongada por água (gleização) e colorações acinzentadas/azuladas redutoras.",
    cor: "Frequentemente cinzenta ou variegada com mosqueados por oscilação do nível d'água.",
    drenagem: "Deficiente ou muito deficiente.",
    limitacoes: "A drenagem deficiente e o alagamento constante condicionam e restringem o uso agrícola, exigindo drenagem artificial.",
    fracoesPredominantes: "Fração fina dominante: Argila (< 0,002 mm) e Silte (0,002–0,05 mm) retendo umidade contínua.",
    fracoesDestaque: ["Argila", "Silte"]
  },
  {
    nome: "Latossolo",
    tituloComposicao: "Muito Argiloso a Médio | Oxídico-Caulinítico",
    composicaoTextural: "Muito argiloso a médio, com altíssima estabilidade estrutural em microagregados esferoidais ('falsa areia' ou pó-de-café).",
    composicaoMineral: "Intemperismo avançado com predomínio de sesquióxidos de ferro (hematita Fe2O3, goethita FeOOH), gibbsita Al(OH)3 e caulinita residual.",
    caracteristicas:
      "Solo geralmente muito profundo (> 2 metros), altamente intemperizado (horizonte B latossólico), muito permeável e bem drenado.",
    cor: "Vermelha viva (hematita), amarela intensa (goethita) ou tonalidades intermediárias uniformes.",
    drenagem: "Excelente e contínua devido à alta macroporosidade entre microagregados.",
    limitacoes: "A fertilidade natural química pode ser baixa (acidez e fixação de fósforo pelos óxidos), exigindo calagem e fosfatagem.",
    fracoesPredominantes: "Argila oxídica (< 0,002 mm) muito microagregada ('pó-de-café'); frações médias incluem Areia fina e Areia grossa.",
    fracoesDestaque: ["Argila", "Areia fina", "Areia grossa"]
  },
  {
    nome: "Luvissolo",
    tituloComposicao: "Médio a Argiloso Ta | Esmectítico com Cascalho",
    composicaoTextural: "Contraste textural entre os horizontes A e B (Bt), frequentemente pedregoso com cascalhos e calhaus.",
    composicaoMineral: "Argila de alta atividade (Ta, CTC > 27 cmolc/kg) do tipo 2:1 (esmectitas) e alta saturação por bases (solo eutrófico).",
    caracteristicas:
      "Apresenta argila de alta atividade (Ta) e acúmulo nítido de argila no horizonte B com alta saturação por bases.",
    cor: "Variável, comumente avermelhada, castanha ou bruna.",
    drenagem: "Variável a moderada, diminuindo no topo do horizonte B.",
    limitacoes: "Pode apresentar limitações de profundidade efetiva, alta suscetibilidade à erosão e encrostamento superficial.",
    fracoesPredominantes: "Horizonte B muito enriquecido em Argila (< 0,002 mm), com ocorrência frequente de Cascalho (2–20 mm) ou Calhaus (20–200 mm).",
    fracoesDestaque: ["Argila", "Cascalho", "Calhaus"]
  },
  {
    nome: "Neossolo Litólico",
    tituloComposicao: "Cascalhento e Pedregoso | Fragmentos de Rocha",
    composicaoTextural: "Esquelética, com grande predomínio de fragmentos grosseiros e pouca fração de terra fina (< 2 mm).",
    composicaoMineral: "Composição mineralógica idêntica à rocha-mãe inalterada subjacente (basalto, granito, arenito, xisto ou quartzito).",
    caracteristicas:
      "Solo pouco desenvolvido, raso (profundidade ≤ 50 cm) diretamente assentado sobre a rocha consolidada.",
    cor: "Variável, espelhando a coloração da matriz rochosa.",
    drenagem: "Variável, rápida em encostas declivosas.",
    limitacoes: "A pequena profundidade restringe o enraizamento, mecanização e retenção hídrica, com alto risco de secas e erosão.",
    fracoesPredominantes: "Predomínio de frações grosseiras: Cascalho (2–20 mm), Calhaus (20–200 mm) e Matacão (> 200 mm) misturados a pouca terra fina.",
    fracoesDestaque: ["Matacão", "Calhaus", "Cascalho"]
  },
  {
    nome: "Neossolo Quartzarênico",
    tituloComposicao: "Arenoso Quartzoso | Quartzo > 95%",
    composicaoTextural: "Essencialmente arenosa (> 70% de areia fina e areia grossa ao longo de todo o perfil até mais de 2 metros), sem coesão.",
    composicaoMineral: "Monomineralítico: dominado por grãos de quartzo (> 95%) arredondados e inertes, com quase ausência de argilominerais e nutrientes.",
    caracteristicas:
      "Solo essencialmente arenoso (> 70% de areia) e muito profundo, com baixíssima retenção de água e nutrientes.",
    cor: "Clara, amarelada ou esbranquiçada uniforme.",
    drenagem: "Excessiva e instantânea devido aos macroporos contínuos de areia.",
    limitacoes: "Baixíssima retenção de água e nutrientes, alta lixiviação de adubos e extrema suscetibilidade à erosão eólica e hídrica.",
    fracoesPredominantes: "Areia fina (0,05–0,2 mm) e Areia grossa (0,2–2 mm) dominantes (> 70% do perfil), com Argila (< 0,002 mm) residual mínima (< 15%).",
    fracoesDestaque: ["Areia fina", "Areia grossa"]
  },
  {
    nome: "Nitossolo",
    tituloComposicao: "Muito Argiloso Nítico | Caulinítico rico em Ferro",
    composicaoTextural: "Argilosa a muito argilosa (> 35% de argila) uniforme e contínua, com estrutura em blocos subangulares reluzentes (cerosidade forte).",
    composicaoMineral: "Caulinita associada a altos teores de hematita e outros óxidos de ferro, conferindo elevada estabilidade física e agregação.",
    caracteristicas:
      "Solo profundo, com horizonte B nítico muito argiloso e estrutura em blocos subangulares com superfícies reluzentes (cerosidade).",
    cor: "Vermelha a vermelho-escura viva e homogênea.",
    drenagem: "Boa a moderada, com alta retenção de umidade útil.",
    limitacoes: "Exige correção de acidez e adubação equilibrada; ótima capacidade de suporte físico mas sensível a tráfego pesado úmido.",
    fracoesPredominantes: "Argila (< 0,002 mm) homogênea e contínua em todo o perfil (> 35% a 70% de argila), com baixos teores de Areia grossa.",
    fracoesDestaque: ["Argila"]
  },
  {
    nome: "Organossolo",
    tituloComposicao: "Orgânico Turfoso Hístico | Carbono Orgânico > 80 g/kg",
    composicaoTextural: "Orgânica turfosa com fibras hêmicas, fíbricas ou sápricas associadas a frações minerais coloidais finas de silte e argila.",
    composicaoMineral: "Carbono orgânico dominante (> 80 g/kg até > 200 g/kg), complexos húmicos insolubilizados e compostos organometálicos.",
    caracteristicas:
      "Apresenta horizonte hístico com espesso acúmulo de material orgânico carbonoso em diferentes graus de decomposição.",
    cor: "Preta intensa ou castanho-escura.",
    drenagem: "Deficiente a muito deficiente, ambiente de banhado ou turfeira.",
    limitacoes: "O uso requer manejo cuidadoso da água e lençol freático, com alto risco de subsidência (afundamento do solo) ou queima de turfa.",
    fracoesPredominantes: "Matéria orgânica coloidal associada a frações minerais finas de Silte (0,002–0,05 mm) e Argila (< 0,002 mm).",
    fracoesDestaque: ["Silte", "Argila"]
  },
  {
    nome: "Planossolo",
    tituloComposicao: "Arenoso sobre Argiloso Denso | Esmectítico B-plânico",
    composicaoTextural: "Transição abrupta: horizonte superficial A arenoso/médio sobre horizonte subsuperficial B plânico adensado e impermeável.",
    composicaoMineral: "Argilominerais expansivos 2:1 (esmectitas) no horizonte B denso, frequentemente associados a dispersão por sódio trocável.",
    caracteristicas:
      "Apresenta mudança textural abrupta e acúmulo denso de argila em subsuperfície com horizonte B plânico pouco permeável.",
    cor: "Acinzentada, esbranquiçada ou variegada no horizonte eluvial sobre B mosqueado.",
    drenagem: "Deficiente, propenso a encharcamento sazonal na estação chuvosa.",
    limitacoes: "Impermeabilidade do horizonte B plânico, asfixia radicular em períodos úmidos e secas severas devido ao enraizamento raso.",
    fracoesPredominantes: "Horizonte A com Areia fina (0,05–0,2 mm) e Areia grossa (0,2–2 mm) sobrejacente a horizonte B denso rico em Argila (< 0,002 mm).",
    fracoesDestaque: ["Areia fina", "Areia grossa", "Argila"]
  },
  {
    nome: "Plintossolo",
    tituloComposicao: "Argiloso mosqueado | Nódulos de Ferro Petrificados",
    composicaoTextural: "Argilosa a franco-argilosa, com presença marcante de nódulos de ferro e mosqueados na granulometria de cascalho.",
    composicaoMineral: "Nódulos e concreções ricas em óxidos de ferro (goethita e hematita) que se petrificam irreversivelmente ao secar (petroplintita).",
    caracteristicas:
      "Apresenta horizonte plíntico com plintita (nódulos de ferro e argila) e mosqueados que endurecem irreversivelmente sob dessecação.",
    cor: "Matriz acinzentada pontilhada de mosqueados vermelhos, amarelados e alaranjados.",
    drenagem: "Imperfeita a moderadamente drenada com oscilações sazonais do lençol freático.",
    limitacoes: "Flutuação do lençol freático e alto risco de petrificação da plintita formando carapaças ferruginosas impeditivas ao enraizamento.",
    fracoesPredominantes: "Argila (< 0,002 mm) associada a nódulos petroplínticos e mosqueados na granulometria de Cascalho (2–20 mm).",
    fracoesDestaque: ["Argila", "Cascalho"]
  },
  {
    nome: "Vertissolo",
    tituloComposicao: "Argiloso Muito Pesado | Esmectítico 2:1 Expansivo",
    composicaoTextural: "Argila muito pesada (> 30% a 60% de argila dispersiva em todo o perfil), consistência muito pegajosa quando molhado e dura quando seco.",
    composicaoMineral: "Domínio absoluto de esmectitas (argilas 2:1 com grande expansão e contração), produzindo superfícies de atrito lisas e reluzentes (slickensides).",
    caracteristicas:
      "Possui elevada proporção de argilas expansivas (esmectitas) que incham quando úmidas e se contraem formando fendas largas quando secas.",
    cor: "Escura, cinza-escura a preta, com brilho ceroso nas fendas.",
    drenagem: "Imperfeita ou deficiente devido à expansão e fechamento de poros.",
    limitacoes: "Fendas profundas na seca, pegajosidade extrema na chuva e janela de preparo muito estreita; exige tração e maquinário adequados.",
    fracoesPredominantes: "Argila muito pesada (< 0,002 mm, > 30% a 60% de argila 2:1 expansiva), com teores mínimos de areia e cascalho.",
    fracoesDestaque: ["Argila"]
  }
];

export interface ResultadoSolo {
  classe: string;
  confianca: number;
  dadosTecnicos?: DadosSolo;
  metricas?: MetricasTensoresSolo;
}

export interface ItemHistoricoSolo {
  id: string;
  data: string;
  imagem: string;
  nomeImagem: string;
  resultados: ResultadoSolo[];
}

const CHAVE_HISTORICO = "calculadora_livre_solos_historico";

export default function IdentificarSolo() {
  const [imagem, setImagem] = useState<string>("");
  const [nomeImagem, setNomeImagem] = useState<string>("");
  const [analisando, setAnalisando] = useState<boolean>(false);
  const [resultados, setResultados] = useState<ResultadoSolo[]>([]);
  const [erro, setErro] = useState<string>("");
  const [busca, setBusca] = useState<string>("");
  const [aba, setAba] = useState<"identificar" | "catalogo" | "historico">("identificar");
  const [salvoFeedback, setSalvoFeedback] = useState<boolean>(false);
  const [soloDetalheModal, setSoloDetalheModal] = useState<DadosSolo | null>(null);
  const [mostrarFracoes, setMostrarFracoes] = useState<boolean>(true);
  const [filtroFracao, setFiltroFracao] = useState<string>("todas");
  const [mostrarExplicacaoMetodologia, setMostrarExplicacaoMetodologia] = useState<boolean>(false);

  const [historico, setHistorico] = useState<ItemHistoricoSolo[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(CHAVE_HISTORICO) || "[]");
      if (!Array.isArray(parsed)) return [];
      return parsed.map((item: ItemHistoricoSolo) => ({
        ...item,
        resultados: Array.isArray(item.resultados)
          ? item.resultados.map((res) => {
              const canonico = CLASSES_SOLO.find(
                (solo) => solo.nome.toLowerCase() === (res.classe || "").toLowerCase()
              );
              return {
                ...res,
                dadosTecnicos: canonico
                  ? { ...res.dadosTecnicos, ...canonico }
                  : res.dadosTecnicos
              };
            })
          : []
      }));
    } catch {
      return [];
    }
  });

  const entradaGaleria = useRef<HTMLInputElement | null>(null);
  const entradaCamera = useRef<HTMLInputElement | null>(null);

  function getIndicadorAssertividade(confianca: number) {
    const pct = Math.round(confianca * 1000) / 10;
    if (pct >= 80) {
      return {
        nivel: "alta" as const,
        rotulo: "Alta Precisão Visual",
        faixa: "≥ 80%",
        corTexto: "text-emerald-800",
        corBg: "bg-emerald-50",
        corBorda: "border-emerald-300",
        corBadge: "bg-emerald-600 text-white",
        corBarra: "bg-emerald-500",
        icone: ShieldCheck,
        descricao: "Excelente concordância de cor, reflectância de óxidos e textura com o banco de dados SiBCS (Embrapa)."
      };
    } else if (pct >= 55) {
      return {
        nivel: "moderada" as const,
        rotulo: "Precisão Moderada",
        faixa: "55% a 79%",
        corTexto: "text-amber-800",
        corBg: "bg-amber-50",
        corBorda: "border-amber-300",
        corBadge: "bg-amber-600 text-white",
        corBarra: "bg-amber-500",
        icone: AlertCircle,
        descricao: "Boa aproximação morfológica e espectral. Recomenda-se examinar também as hipóteses secundárias abaixo."
      };
    } else {
      return {
        nivel: "preliminar" as const,
        rotulo: "Análise Preliminar",
        faixa: "< 55%",
        corTexto: "text-orange-800",
        corBg: "bg-orange-50",
        corBorda: "border-orange-300",
        corBadge: "bg-orange-500 text-white",
        corBarra: "bg-orange-500",
        icone: Info,
        descricao: "Iluminação difusa, sombra ou solo parcialmente coberto. Uma foto mais nítida e iluminada elevará a precisão."
      };
    }
  }

  function persistirHistorico(registros: ItemHistoricoSolo[]) {
    setHistorico(registros);
    try {
      localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(registros));
    } catch {
      setErro(
        "Não foi possível guardar todos os dados. A imagem pode ser grande demais para o armazenamento local."
      );
    }
  }

  function carregarImagem(evento: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0];
    if (!arquivo) return;

    if (!arquivo.type.startsWith("image/")) {
      setErro("Selecione um arquivo de imagem válido (JPG, PNG ou WebP).");
      return;
    }

    setErro("");
    setResultados([]);
    setImagem("");
    setNomeImagem(arquivo.name);
    setSalvoFeedback(false);

    const leitor = new FileReader();

    leitor.onload = async () => {
      const imagemCarregada = String(leitor.result);
      setImagem(imagemCarregada);

      // Análise automática executada imediatamente assim que a foto for carregada
      await identificarSolo(imagemCarregada, arquivo.name);
    };

    leitor.onerror = () => {
      setErro("Não foi possível carregar a imagem.");
    };

    leitor.readAsDataURL(arquivo);
    evento.target.value = "";
  }

  async function identificarSolo(imagemDataUrl: string, arquivoNome: string) {
    setAnalisando(true);
    setErro("");
    setResultados([]);

    try {
      /*
       * PONTO DE INTEGRAÇÃO DO MODELO DE IA:
       * Execução do modelo de visão computacional TensorFlow.js instalado localmente
       * Opera 100% offline no dispositivo sem APIs externas
       */
      const previsoes: PrevisaoSolo[] = await classificarImagemSolo(imagemDataUrl);

      if (!Array.isArray(previsoes) || previsoes.length === 0) {
        setErro(
          "Não foi possível identificar uma classe com segurança. " +
          "Tente uma fotografia mais nítida do solo exposto ou do perfil."
        );
        return;
      }

      const classificadas: ResultadoSolo[] = previsoes
        .filter(
          (item) =>
            typeof item.classe === "string" &&
            Number.isFinite(item.confianca)
        )
        .sort((a, b) => b.confianca - a.confianca)
        .slice(0, 4)
        .map((item) => {
          const dadosTecnicos = CLASSES_SOLO.find(
            (solo) => solo.nome.toLowerCase() === item.classe.toLowerCase()
          );

          return {
            classe: item.classe,
            confianca: item.confianca,
            dadosTecnicos,
            metricas: item.metricas
          };
        });

      setResultados(classificadas);

      // Salva automaticamente a análise recente no histórico local
      if (classificadas.length > 0) {
        const novoRegistro: ItemHistoricoSolo = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          data: new Date().toLocaleString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
          }),
          imagem: imagemDataUrl,
          nomeImagem: arquivoNome || "Foto de perfil de solo",
          resultados: classificadas
        };

        const novoHistorico = [novoRegistro, ...historico.slice(0, 29)];
        persistirHistorico(novoHistorico);
      }
    } catch (e: any) {
      console.error("Erro na classificação local de solo:", e);
      setErro(
        e?.message ||
        "Falha ao executar o modelo de IA local para identificar a imagem."
      );
    } finally {
      setAnalisando(false);
    }
  }

  function handleSalvarManual() {
    if (!imagem || resultados.length === 0) return;
    const jaExiste = historico.some(h => h.imagem === imagem);
    if (!jaExiste) {
      const novoRegistro: ItemHistoricoSolo = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        data: new Date().toLocaleString("pt-BR"),
        imagem,
        nomeImagem: nomeImagem || "Foto de solo",
        resultados
      };
      persistirHistorico([novoRegistro, ...historico]);
    }
    setSalvoFeedback(true);
    setTimeout(() => setSalvoFeedback(false), 3000);
  }

  function removerRegistro(id: string) {
    const atualizado = historico.filter((h) => h.id !== id);
    persistirHistorico(atualizado);
  }

  function limparTudo() {
    setImagem("");
    setNomeImagem("");
    setResultados([]);
    setErro("");
    setSalvoFeedback(false);
  }

  function itemEhDestaqueParaSolo(nomeSolo?: string, fracao?: string): boolean {
    if (!nomeSolo || !fracao) return false;
    const solo = CLASSES_SOLO.find((s) => s.nome.toLowerCase() === nomeSolo.toLowerCase());
    return solo ? solo.fracoesDestaque.includes(fracao) : false;
  }

  const classesFiltradas = CLASSES_SOLO.filter((s) => {
    const matchBusca = `${s.nome} ${s.tituloComposicao} ${s.composicaoTextural} ${s.composicaoMineral} ${s.caracteristicas} ${s.cor} ${s.drenagem} ${s.limitacoes} ${s.fracoesPredominantes}`
      .toLowerCase()
      .includes(busca.toLowerCase());
    const matchFracao =
      filtroFracao === "todas" || s.fracoesDestaque.includes(filtroFracao);
    return matchBusca && matchFracao;
  });

  return (
    <div className="space-y-6">
      {/* CABEÇALHO DA FERRAMENTA */}
      <div className="rounded-2xl border border-amber-900/10 bg-gradient-to-r from-amber-50 via-orange-50 to-stone-50 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-700 text-white shadow">
              <Layers3 className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-stone-900">
                  Identificador de Solos Brasileiros (SiBCS)
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  IA Local Offline
                </span>
              </div>
              <p className="text-xs text-stone-600 mt-0.5">
                Classificação automática por visão computacional direta na foto carregada
              </p>
            </div>
          </div>

          {/* Abas de Navegação */}
          <div className="flex rounded-xl bg-stone-200/70 p-1 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setAba("identificar")}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                aba === "identificar"
                  ? "bg-white text-amber-900 shadow-sm"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <Camera className="h-3.5 w-3.5" />
              Identificar Foto
            </button>
            <button
              type="button"
              onClick={() => setAba("catalogo")}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                aba === "catalogo"
                  ? "bg-white text-amber-900 shadow-sm"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Catálogo (13 Ordens)
            </button>
            <button
              type="button"
              onClick={() => setAba("historico")}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                aba === "historico"
                  ? "bg-white text-amber-900 shadow-sm"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              <History className="h-3.5 w-3.5" />
              Histórico ({historico.length})
            </button>
          </div>
        </div>
      </div>

      {/* ABA 1: IDENTIFICAR POR FOTO */}
      {aba === "identificar" && (
        <div className="space-y-6">
          {/* Card de Upload / Câmera */}
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <div className="mb-4">
              <h3 className="text-base font-bold text-stone-900 flex items-center gap-2">
                <Camera className="h-5 w-5 text-amber-700" />
                Fotografia do Solo ou Perfil
              </h3>
              <p className="text-xs text-stone-500">
                Selecione uma foto da galeria ou capture diretamente com a câmera. A análise com o modelo local de IA se inicia automaticamente.
              </p>
            </div>

            {/* Inputs Ocultos */}
            <input
              ref={entradaGaleria}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={carregarImagem}
            />
            <input
              ref={entradaCamera}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={carregarImagem}
            />

            {/* Área de Visualização da Foto */}
            {imagem ? (
              <div className="relative overflow-hidden rounded-xl border border-stone-200 bg-stone-900">
                <img
                  src={imagem}
                  alt={nomeImagem || "Solo carregado"}
                  className="mx-auto max-h-[380px] w-full object-contain"
                />

                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 flex flex-wrap items-center justify-between gap-3 text-white">
                  <div className="text-xs truncate max-w-xs sm:max-w-md">
                    <span className="font-semibold block truncate">{nomeImagem}</span>
                    <span className="text-stone-300 text-[11px]">Processada em memória volátil local</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => entradaGaleria.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white/20 hover:bg-white/30 px-3 py-1.5 text-xs font-medium backdrop-blur transition-colors"
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      Trocar Foto
                    </button>
                    <button
                      type="button"
                      onClick={limparTudo}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-red-600/80 hover:bg-red-600 px-3 py-1.5 text-xs font-medium backdrop-blur transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remover
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Seletor Inicial sem seletores obrigatórios */
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => entradaGaleria.current?.click()}
                  className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-stone-300 hover:border-amber-600 bg-stone-50/50 hover:bg-amber-50/30 p-8 text-center transition-all group"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                    <ImageIcon className="h-7 w-7" />
                  </div>
                  <div>
                    <span className="text-sm font-bold text-stone-800 group-hover:text-amber-800">
                      Escolher Foto da Galeria
                    </span>
                    <p className="text-xs text-stone-500 mt-1">
                      JPG, PNG ou WebP com solo exposto
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => entradaCamera.current?.click()}
                  className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-stone-300 hover:border-amber-600 bg-stone-50/50 hover:bg-amber-50/30 p-8 text-center transition-all group"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                    <Camera className="h-7 w-7" />
                  </div>
                  <div>
                    <span className="text-sm font-bold text-stone-800 group-hover:text-amber-800">
                      Tirar Foto com a Câmera
                    </span>
                    <p className="text-xs text-stone-500 mt-1">
                      Fotografe o perfil do solo ou trincheira
                    </p>
                  </div>
                </button>
              </div>
            )}
          </div>

          {/* ======================================================== */}
          {/* ÁREA ABAIXO DA FOTO: ESTADO DA ANÁLISE E RESULTADOS       */}
          {/* ======================================================== */}

          {/* 1. Estado de Análise em Andamento */}
          {analisando && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-8 shadow-sm text-center">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700 animate-spin mb-3">
                <LoaderCircle className="h-6 w-6" />
              </div>
              <h4 className="text-base font-bold text-amber-950">
                Analisando Perfil do Solo com IA Local...
              </h4>
              <p className="text-xs text-amber-800/80 max-w-md mx-auto mt-1">
                Extraindo matriz tensorial cromática (Munsell aproximado), índice de rubificação/hematita, mosqueamento e textura estrutural com TensorFlow.js no seu dispositivo.
              </p>
            </div>
          )}

          {/* 2. Mensagem de Erro ou Alerta */}
          {erro && !analisando && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5 shadow-sm flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-xs text-rose-900">
                <p className="font-bold">Aviso na Análise da Imagem</p>
                <p className="mt-0.5">{erro}</p>
                <button
                  type="button"
                  onClick={() => entradaGaleria.current?.click()}
                  className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 transition-colors"
                >
                  <RefreshCw className="h-3 w-3" />
                  Tentar Outra Foto
                </button>
              </div>
            </div>
          )}

          {/* 3. Resultados da Identificação Local */}
          {resultados.length > 0 && !analisando && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-stone-200 pb-3">
                <div>
                  <h4 className="text-base font-bold text-stone-900 flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    Resultados da Identificação Local (SiBCS)
                  </h4>
                  <p className="text-xs text-stone-500">
                    Previsões ranqueadas por similaridade morfológica e tensorial do modelo
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSalvarManual}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-50 px-3.5 py-1.5 text-xs font-semibold text-stone-700 shadow-sm transition-colors"
                  >
                    <Save className="h-3.5 w-3.5 text-amber-700" />
                    {salvoFeedback ? "Salvo no Histórico!" : "Guardar Registro"}
                  </button>
                  <button
                    type="button"
                    onClick={() => entradaGaleria.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    Nova Foto
                  </button>
                </div>
              </div>

              {/* CARD DE MAIOR CONFIANÇA (DESTAQUE) */}
              {resultados[0] && (
                <div className="rounded-2xl border-2 border-amber-500/30 bg-gradient-to-br from-amber-50/60 to-white p-6 shadow-sm">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-amber-600 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-white shadow-xs">
                          Classe Mais Provável (SiBCS)
                        </span>

                        {/* TABELA DE FRAÇÕES AO LADO DO NOME PRINCIPAL */}
                        <button
                          type="button"
                          onClick={() => setMostrarFracoes(prev => !prev)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400 bg-amber-100/90 hover:bg-amber-200 text-amber-950 px-3 py-0.5 text-xs font-bold shadow-xs transition-all cursor-pointer"
                          title="Ver tabela de frações e diâmetro das partículas (mm)"
                        >
                          <Sliders className="h-3.5 w-3.5 text-amber-800" />
                          <span>Frações & Diâmetro (mm)</span>
                          {mostrarFracoes ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                        </button>
                      </div>

                      {/* TÍTULO PRINCIPAL COM COMPOSIÇÃO ENTRE PARÊNTESES ( ) */}
                      <h3 className="text-xl sm:text-2xl font-black text-stone-900 tracking-tight leading-snug">
                        <span>{resultados[0].classe}</span>
                        {resultados[0].dadosTecnicos?.tituloComposicao && (
                          <span className="text-amber-800 font-bold ml-2 text-base sm:text-lg">
                            ({resultados[0].dadosTecnicos.tituloComposicao})
                          </span>
                        )}
                      </h3>
                    </div>

                    {/* INDICADOR VISUAL DE ASSERTIVIDADE E CONFIABILIDADE */}
                    {(() => {
                      const assertividade = getIndicadorAssertividade(resultados[0].confianca);
                      const IconeAssert = assertividade.icone;
                      return (
                        <div className="flex flex-col sm:items-end gap-1 bg-white/80 p-3 rounded-2xl border border-stone-200/80 shadow-xs">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-extrabold border shadow-2xs ${assertividade.corBg} ${assertividade.corTexto} ${assertividade.corBorda}`}>
                              <IconeAssert className="h-3.5 w-3.5 shrink-0" />
                              <span>{assertividade.rotulo}</span>
                            </span>
                            <div className="flex items-center gap-1 bg-amber-50 px-2.5 py-1 rounded-xl border border-amber-200">
                              <span className="text-xs text-stone-500 font-medium">Concordância:</span>
                              <span className="text-sm font-black text-amber-900">
                                {(resultados[0].confianca * 100).toFixed(1)}%
                              </span>
                            </div>
                          </div>
                          <span className="text-[10px] text-stone-500 font-medium">
                            Faixa: {assertividade.faixa} • {assertividade.descricao}
                          </span>
                        </div>
                      );
                    })()}
                  </div>

                  {/* TABELA DE FRAÇÕES E DIÂMETRO DAS PARTÍCULAS (MM) */}
                  {mostrarFracoes && (
                    <div className="mb-4 mt-1 rounded-2xl border border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50/40 p-4 shadow-xs">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-200 pb-2 mb-3">
                        <div className="flex items-center gap-2">
                          <Table className="h-4 w-4 text-amber-800" />
                          <h4 className="text-xs font-bold text-amber-950 uppercase tracking-wider">
                            Classificação Granulométrica (ABNT / Embrapa)
                          </h4>
                        </div>
                        {resultados[0].dadosTecnicos && (
                          <span className="text-[11px] text-amber-900 font-medium">
                            Fração dominante em <strong>{resultados[0].classe}</strong>: <span className="font-bold text-amber-950">{(resultados[0].dadosTecnicos.fracoesDestaque ?? []).join(", ")}</span>
                          </span>
                        )}
                      </div>

                      <div className="overflow-x-auto rounded-xl border border-amber-200 bg-white">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="bg-amber-100/70 text-amber-950 font-bold border-b border-amber-200">
                              <th className="py-2.5 px-3">Frações</th>
                              <th className="py-2.5 px-3 font-mono">Diâmetro das partículas (mm)</th>
                              <th className="py-2.5 px-3">Diagnóstico em {resultados[0].classe}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-amber-100 text-stone-700">
                            {TABELA_FRACOES_GRANULOMETRICAS.map((item) => {
                              const isDestaque = itemEhDestaqueParaSolo(resultados[0].classe, item.fracao);
                              return (
                                <tr
                                  key={item.fracao}
                                  className={isDestaque ? "bg-amber-100/50 font-semibold text-amber-950" : "hover:bg-amber-50/30"}
                                >
                                  <td className="py-2 px-3">
                                    <div className="flex items-center gap-2">
                                      <span className={`inline-block h-2.5 w-2.5 rounded-full ${isDestaque ? "bg-amber-600 ring-2 ring-amber-300" : "bg-stone-300"}`} />
                                      <span className="font-bold text-stone-900">{item.fracao}</span>
                                    </div>
                                  </td>
                                  <td className="py-2 px-3 font-mono font-bold text-amber-900 whitespace-nowrap">
                                    {item.diametro} mm
                                  </td>
                                  <td className="py-2 px-3 text-[11px]">
                                    {isDestaque ? (
                                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-200/90 px-2 py-0.5 text-[10px] font-bold text-amber-950">
                                        ★ Componente típico de {resultados[0].classe}
                                      </span>
                                    ) : (
                                      <span className="text-stone-400 text-[10px]">{item.descricao}</span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Barra de Confiança com Cor Dinâmica de Assertividade */}
                  {(() => {
                    const assertividade = getIndicadorAssertividade(resultados[0].confianca);
                    return (
                      <div className="w-full bg-stone-200 h-2.5 rounded-full overflow-hidden mb-4">
                        <div
                          className={`${assertividade.corBarra} h-full rounded-full transition-all duration-500`}
                          style={{ width: `${Math.min(100, Math.max(10, resultados[0].confianca * 100))}%` }}
                        />
                      </div>
                    );
                  })()}

                  {/* PAINEL TRANSPARENTE: COMO A FOTO FOI LIDA E A ASSERTIVIDADE CALCULADA */}
                  <div className="mb-5">
                    <button
                      type="button"
                      onClick={() => setMostrarExplicacaoMetodologia(prev => !prev)}
                      className="w-full flex items-center justify-between p-3.5 rounded-2xl border border-sky-300 bg-gradient-to-r from-sky-50 via-blue-50/70 to-indigo-50/60 hover:from-sky-100 hover:to-blue-100 text-sky-950 transition-all text-left shadow-xs cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-sky-600 text-white shadow-sm">
                          <Cpu className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-sky-950">
                              Como esta foto foi lida e o resultado calculado?
                            </span>
                            <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-100 text-emerald-800 font-extrabold px-2 py-0.5 rounded-md border border-emerald-300">
                              <ShieldCheck className="h-3 w-3" /> Fonte 100% Segura & Offline
                            </span>
                          </div>
                          <span className="text-[11px] text-sky-700 block mt-0.5">
                            Metodologia científica por tensores de cor (Munsell), reflectância de óxidos de ferro e textura
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-xs font-bold text-sky-800 shrink-0 ml-2">
                        <span>{mostrarExplicacaoMetodologia ? "Ocultar" : "Explicar"}</span>
                        {mostrarExplicacaoMetodologia ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </div>
                    </button>

                    {mostrarExplicacaoMetodologia && (
                      <div className="mt-3 rounded-2xl border border-sky-200 bg-white p-5 shadow-sm space-y-4 text-xs">
                        {/* Resposta direta à segurança e privacidade */}
                        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5">
                          <div className="flex items-center gap-2 text-emerald-950 font-bold text-xs mb-1">
                            <ShieldCheck className="h-4 w-4 text-emerald-700" />
                            <span>Essa fonte é segura? O resultado é positivo e confiável?</span>
                          </div>
                          <p className="text-emerald-900 leading-relaxed text-[11px]">
                            <strong>Sim, é 100% segura e privada.</strong> O modelo de inteligência artificial roda inteiramente <em>dentro do seu próprio navegador</em> através do <strong>TensorFlow.js</strong>. Nenhuma foto do seu solo, lavoura ou propriedade rural é enviada para a internet ou armazenada em servidores externos. O processamento é instantâneo e opera mesmo totalmente offline.
                          </p>
                        </div>

                        {/* Pipeline de 4 Etapas */}
                        <div>
                          <h5 className="font-bold text-stone-900 text-xs mb-2 flex items-center gap-1.5">
                            <Activity className="h-4 w-4 text-sky-700" />
                            Pipeline Científico de Leitura da Foto:
                          </h5>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 space-y-1">
                              <div className="text-[10px] font-black uppercase tracking-wider text-sky-700">1. Matriz de Tensores</div>
                              <p className="text-[11px] text-stone-700">
                                A imagem é convertida em matriz RGB normalizada [0.0 a 1.0] em 224×224 pixels para eliminar distorções de resolução.
                              </p>
                            </div>
                            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 space-y-1">
                              <div className="text-[10px] font-black uppercase tracking-wider text-sky-700">2. Espectro Munsell</div>
                              <p className="text-[11px] text-stone-700">
                                Isola comprimentos de onda: reflectância no vermelho (hematita), amarelo (goethita), cinza (glei) e baixa luminância (carbono orgânico).
                              </p>
                            </div>
                            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 space-y-1">
                              <div className="text-[10px] font-black uppercase tracking-wider text-sky-700">3. Análise Textural</div>
                              <p className="text-[11px] text-stone-700">
                                Convolução e pooling espacial 16×16 medem mosqueados de plintita, descontinuidade textural (A/B) e fragmentos de rocha.
                              </p>
                            </div>
                            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 space-y-1">
                              <div className="text-[10px] font-black uppercase tracking-wider text-sky-700">4. Softmax do SiBCS</div>
                              <p className="text-[11px] text-stone-700">
                                A função exponencial Softmax distribui as pontuações entre as 13 classes do SiBCS (Embrapa) gerando a probabilidade de concordância.
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Parâmetros Reais Detectados na Imagem do Usuário */}
                        {resultados[0].metricas && (
                          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-amber-950 flex items-center gap-1.5 text-xs">
                                <Sparkles className="h-3.5 w-3.5 text-amber-800" />
                                Índices Tensoriais Extraídos da Foto Atual:
                              </span>
                              <span className="text-[10px] font-mono text-amber-900 bg-amber-200/60 px-2 py-0.5 rounded">
                                TensorFlow.js Live Sensor
                              </span>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                              <div className="bg-white p-2 rounded-lg border border-amber-200">
                                <span className="text-stone-500 block text-[10px]">Reflectância Vermelha:</span>
                                <span className="font-bold text-rose-700 font-mono">
                                  {(resultados[0].metricas.indiceVermelho * 100).toFixed(1)}%
                                </span>
                                <span className="text-[9px] text-stone-400 block">Óxidos de ferro / Hematita</span>
                              </div>
                              <div className="bg-white p-2 rounded-lg border border-amber-200">
                                <span className="text-stone-500 block text-[10px]">Reflectância Amarela:</span>
                                <span className="font-bold text-amber-700 font-mono">
                                  {(resultados[0].metricas.indiceAmarelo * 100).toFixed(1)}%
                                </span>
                                <span className="text-[9px] text-stone-400 block">Goethita / Intemperismo</span>
                              </div>
                              <div className="bg-white p-2 rounded-lg border border-amber-200">
                                <span className="text-stone-500 block text-[10px]">Luminância Média:</span>
                                <span className="font-bold text-stone-800 font-mono">
                                  {(resultados[0].metricas.luminosidade * 100).toFixed(1)}%
                                </span>
                                <span className="text-[9px] text-stone-400 block">Claridade do perfil</span>
                              </div>
                              <div className="bg-white p-2 rounded-lg border border-amber-200">
                                <span className="text-stone-500 block text-[10px]">Índice Matéria Orgânica:</span>
                                <span className="font-bold text-stone-900 font-mono">
                                  {(resultados[0].metricas.indiceMateriaOrganica * 100).toFixed(1)}%
                                </span>
                                <span className="text-[9px] text-stone-400 block">Escurecimento por húmus</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Como garantir 100% de precisão visual */}
                        <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 space-y-1 text-[11px] text-stone-700">
                          <span className="font-bold text-stone-900 block text-xs">
                            💡 Dicas para alcançar a faixa de Alta Precisão (≥ 80%):
                          </span>
                          <ul className="list-disc list-inside space-y-0.5 ml-1 text-stone-600">
                            <li><strong>Limpeza superficial:</strong> Remova gravetos, folhas secas ou pedras soltas que possam encobrir a cor real do solo.</li>
                            <li><strong>Iluminação natural suave:</strong> Evite luz solar muito forte ao meio-dia (provoca reflexos esbranquiçados) e sombras escuras.</li>
                            <li><strong>Perfil de corte:</strong> Sempre que possível, fotografe um barranco de estrada ou trincheira onde se veja a transição entre o topo (horizonte A) e a camada abaixo (horizonte B).</li>
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Informações Técnicas da Ordem (Composições Textural, Mineralógica e Diagnósticos) */}
                  {resultados[0].dadosTecnicos ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      {/* CARD 1: COMPOSIÇÃO TEXTURAL */}
                      <div className="rounded-xl bg-white p-3.5 border-2 border-amber-200/90 shadow-2xs">
                        <span className="font-bold text-stone-900 flex items-center gap-1.5 text-amber-900">
                          <Sliders className="h-4 w-4 text-amber-700" />
                          Composição Textural do Solo:
                        </span>
                        <p className="mt-1 text-stone-800 leading-relaxed font-medium">
                          {resultados[0].dadosTecnicos.composicaoTextural}
                        </p>
                      </div>

                      {/* CARD 2: COMPOSIÇÃO MINERALÓGICA */}
                      <div className="rounded-xl bg-white p-3.5 border-2 border-amber-200/90 shadow-2xs">
                        <span className="font-bold text-stone-900 flex items-center gap-1.5 text-amber-900">
                          <Sparkles className="h-4 w-4 text-amber-700" />
                          Composição Mineralógica & Argilominerais:
                        </span>
                        <p className="mt-1 text-stone-800 leading-relaxed font-medium">
                          {resultados[0].dadosTecnicos.composicaoMineral}
                        </p>
                      </div>

                      <div className="space-y-3">
                        <div className="rounded-xl bg-white p-3.5 border border-stone-200">
                          <span className="font-bold text-stone-900 flex items-center gap-1.5 text-amber-900">
                            <Layers3 className="h-3.5 w-3.5" />
                            Características Diagnósticas:
                          </span>
                          <p className="mt-1 text-stone-700 leading-relaxed">
                            {resultados[0].dadosTecnicos.caracteristicas}
                          </p>
                        </div>

                        <div className="rounded-xl bg-white p-3.5 border border-stone-200">
                          <span className="font-bold text-stone-900 flex items-center gap-1.5 text-amber-900">
                            <Droplets className="h-3.5 w-3.5" />
                            Drenagem Típica:
                          </span>
                          <p className="mt-1 text-stone-700">
                            {resultados[0].dadosTecnicos.drenagem}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="rounded-xl bg-white p-3.5 border border-stone-200">
                          <span className="font-bold text-stone-900 flex items-center gap-1.5 text-amber-900">
                            <Sprout className="h-3.5 w-3.5" />
                            Coloração do Perfil:
                          </span>
                          <p className="mt-1 text-stone-700">
                            {resultados[0].dadosTecnicos.cor}
                          </p>
                        </div>

                        <div className="rounded-xl bg-white p-3.5 border border-stone-200">
                          <span className="font-bold text-stone-900 flex items-center gap-1.5 text-rose-800">
                            <AlertCircle className="h-3.5 w-3.5" />
                            Limitações e Manejo:
                          </span>
                          <p className="mt-1 text-stone-700 leading-relaxed">
                            {resultados[0].dadosTecnicos.limitacoes}
                          </p>
                        </div>
                      </div>

                      {/* Card de Frações Granulométricas da Ordem */}
                      <div className="rounded-xl bg-white p-3.5 border border-amber-200 md:col-span-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                          <span className="font-bold text-stone-900 flex items-center gap-1.5 text-amber-900">
                            <Sliders className="h-3.5 w-3.5" />
                            Frações Granulométricas Dominantes no Perfil:
                          </span>
                          <span className="text-[11px] font-bold text-amber-900 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200">
                            {(resultados[0].dadosTecnicos.fracoesDestaque ?? []).join(" • ")}
                          </span>
                        </div>
                        <p className="mt-1 text-stone-700 leading-relaxed text-xs">
                          {resultados[0].dadosTecnicos.fracoesPredominantes}
                        </p>
                        <div className="flex flex-wrap gap-1.5 mt-2.5">
                          {TABELA_FRACOES_GRANULOMETRICAS.map((f) => {
                            const destaque = itemEhDestaqueParaSolo(resultados[0].classe, f.fracao);
                            return (
                              <span
                                key={f.fracao}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] border ${
                                  destaque 
                                    ? "bg-amber-100 border-amber-300 text-amber-950 font-bold shadow-xs" 
                                    : "bg-stone-50 border-stone-200 text-stone-500"
                                }`}
                              >
                                <span>{f.fracao}:</span>
                                <span className="font-mono">{f.diametro} mm</span>
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-stone-500 italic">
                      Informações taxonômicas adicionais disponíveis no catálogo SiBCS.
                    </p>
                  )}
                </div>
              )}

              {/* DEMAIS HIPÓTESES ALTERNATIVAS */}
              {resultados.length > 1 && (
                <div className="space-y-2 pt-2">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                    Hipóteses Alternativas Detectadas
                  </h5>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {resultados.slice(1).map((item, idx) => {
                      const altAssert = getIndicadorAssertividade(item.confianca);
                      const IconeAlt = altAssert.icone;
                      return (
                        <div
                          key={idx}
                          className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm hover:border-amber-300 transition-colors space-y-3"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 border-b border-stone-100 pb-2">
                            <div>
                              <span className="font-bold text-stone-900 text-sm block">
                                {item.classe}
                              </span>
                              {item.dadosTecnicos?.tituloComposicao && (
                                <span className="text-[11px] font-semibold text-amber-800 block mt-0.5">
                                  ({item.dadosTecnicos.tituloComposicao})
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold border ${altAssert.corBg} ${altAssert.corTexto} ${altAssert.corBorda}`}>
                                <IconeAlt className="h-3 w-3" />
                                <span>{altAssert.rotulo}</span>
                              </span>
                              <span className="rounded-lg bg-stone-100 px-2 py-0.5 text-xs font-black text-stone-800">
                                {(item.confianca * 100).toFixed(1)}%
                              </span>
                            </div>
                          </div>

                          <div className="w-full bg-stone-100 h-1.5 rounded-full overflow-hidden">
                            <div
                              className={`${altAssert.corBarra} h-full rounded-full`}
                              style={{ width: `${Math.min(100, Math.max(5, item.confianca * 100))}%` }}
                            />
                          </div>

                          {item.dadosTecnicos && (
                            <div className="space-y-2 text-xs">
                              {/* Composição Textural Resumida */}
                              <div className="rounded-lg bg-stone-50 p-2 border border-stone-200/60">
                                <span className="text-[10px] font-bold text-amber-900 uppercase block">
                                  Composição Textural:
                                </span>
                                <p className="text-[11px] text-stone-700 mt-0.5 line-clamp-2">
                                  {item.dadosTecnicos.composicaoTextural}
                                </p>
                              </div>

                              {/* Composição Mineralógica Resumida */}
                              <div className="rounded-lg bg-stone-50 p-2 border border-stone-200/60">
                                <span className="text-[10px] font-bold text-amber-900 uppercase block">
                                  Mineralogia & Argilominerais:
                                </span>
                                <p className="text-[11px] text-stone-700 mt-0.5 line-clamp-2">
                                  {item.dadosTecnicos.composicaoMineral}
                                </p>
                              </div>
                            </div>
                          )}

                          {item.dadosTecnicos && (
                            <div className="pt-1 border-t border-stone-100 space-y-1">
                              <span className="text-[10px] font-bold text-stone-500 uppercase block">
                                Frações Granulométricas:
                              </span>
                              <div className="flex flex-wrap gap-1">
                                {(item.dadosTecnicos.fracoesDestaque ?? []).map((fn) => {
                                  const fInfo = TABELA_FRACOES_GRANULOMETRICAS.find((f) => f.fracao === fn);
                                  return (
                                    <span
                                      key={fn}
                                      className="inline-flex items-center gap-1 rounded-md bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900"
                                    >
                                      <span>{fn}</span>
                                      {fInfo && (
                                        <span className="font-mono text-[9px] text-amber-700 font-bold">
                                          ({fInfo.diametro} mm)
                                        </span>
                                      )}
                                    </span>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {item.dadosTecnicos && (
                            <button
                              type="button"
                              onClick={() => setSoloDetalheModal(item.dadosTecnicos || null)}
                              className="mt-1 text-[11px] font-semibold text-amber-800 hover:text-amber-900 inline-flex items-center gap-1 cursor-pointer"
                            >
                              Ver características e frações completas
                              <ExternalLink className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* NOTA METODOLÓGICA TÉCNICA */}
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-[11px] text-stone-600 flex items-start gap-2.5">
                <Mountain className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-stone-800">Nota Técnica e Pedológica:</span> A análise por imagem identifica correlações de cor, uniformidade e textura do perfil exposto. A classificação final definitiva conforme as normas da Embrapa (SiBCS) requer coleta em trincheira com análise textural em laboratório e determinação química da saturação por bases (V%).
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ABA 2: CATÁLOGO DE CLASSES (13 ORDENS DO SiBCS) */}
      {aba === "catalogo" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
              <input
                type="text"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar por nome, cor, drenagem ou fração granulométrica..."
                className="w-full rounded-xl border border-stone-300 bg-white py-2 pl-9 pr-4 text-xs placeholder:text-stone-400 focus:border-amber-600 focus:outline-none focus:ring-1 focus:ring-amber-600"
              />
            </div>
            <span className="text-xs text-stone-500 font-medium">
              {classesFiltradas.length} de {CLASSES_SOLO.length} ordens listadas
            </span>
          </div>

          {/* Filtro Rápido por Fração Granulométrica (Diâmetro das Partículas) */}
          <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-3.5 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-950">
              <Sliders className="h-3.5 w-3.5 text-amber-800" />
              <span>Filtrar por Fração Granulométrica e Diâmetro (mm):</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setFiltroFracao("todas")}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  filtroFracao === "todas"
                    ? "bg-amber-800 text-white shadow-xs"
                    : "bg-white text-stone-700 hover:bg-amber-100 border border-stone-200"
                }`}
              >
                Todas as Frações
              </button>
              {TABELA_FRACOES_GRANULOMETRICAS.map((f) => (
                <button
                  key={f.fracao}
                  type="button"
                  onClick={() => setFiltroFracao(f.fracao === filtroFracao ? "todas" : f.fracao)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 ${
                    filtroFracao === f.fracao
                      ? "bg-amber-700 text-white shadow-xs font-bold"
                      : "bg-white text-stone-700 hover:bg-amber-100 border border-stone-200"
                  }`}
                >
                  <span>{f.fracao}</span>
                  <span className="font-mono text-[10px] opacity-80">({f.diametro} mm)</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {classesFiltradas.map((solo) => (
              <div
                key={solo.nome}
                className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="border-b border-stone-100 pb-2.5 mb-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Layers3 className="h-4 w-4 text-amber-700 shrink-0" />
                        <h4 className="text-base font-black text-stone-900">
                          {solo.nome}
                        </h4>
                      </div>
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-200">
                        SiBCS
                      </span>
                    </div>
                    {/* TÍTULO COM COMPOSIÇÃO ENTRE PARÊNTESES ( ) */}
                    <p className="text-xs font-bold text-amber-900 mt-1 leading-snug">
                      ({solo.tituloComposicao})
                    </p>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    {/* Card de Composição Textural */}
                    <div className="rounded-xl bg-amber-50/50 p-2.5 border border-amber-200/80">
                      <span className="font-bold text-amber-950 flex items-center gap-1 text-[11px]">
                        <Sliders className="h-3 w-3 text-amber-700" />
                        Composição Textural:
                      </span>
                      <p className="text-stone-700 text-[11px] mt-0.5 leading-relaxed font-medium">
                        {solo.composicaoTextural}
                      </p>
                    </div>

                    {/* Card de Composição Mineralógica */}
                    <div className="rounded-xl bg-amber-50/50 p-2.5 border border-amber-200/80">
                      <span className="font-bold text-amber-950 flex items-center gap-1 text-[11px]">
                        <Sparkles className="h-3 w-3 text-amber-700" />
                        Composição Mineralógica:
                      </span>
                      <p className="text-stone-700 text-[11px] mt-0.5 leading-relaxed font-medium">
                        {solo.composicaoMineral}
                      </p>
                    </div>

                    <div>
                      <span className="font-semibold text-stone-800 block">Características Diagnósticas:</span>
                      <p className="text-stone-600 text-[11px] mt-0.5">{solo.caracteristicas}</p>
                    </div>

                    <div>
                      <span className="font-semibold text-stone-800 block">Coloração Típica:</span>
                      <p className="text-stone-600 text-[11px] mt-0.5">{solo.cor}</p>
                    </div>

                    <div>
                      <span className="font-semibold text-stone-800 block">Drenagem Natural:</span>
                      <p className="text-stone-600 text-[11px] mt-0.5">{solo.drenagem}</p>
                    </div>

                    {/* Frações e Diâmetro da Partícula no Card */}
                    <div className="rounded-lg bg-stone-50 p-2 border border-stone-200">
                      <span className="font-bold text-stone-900 block text-[11px]">
                        Frações & Granulometria Típica (mm):
                      </span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {solo.fracoesDestaque.map((fn) => {
                          const fInfo = TABELA_FRACOES_GRANULOMETRICAS.find((f) => f.fracao === fn);
                          return (
                            <span
                              key={fn}
                              className="inline-flex items-center gap-1 rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-amber-950 border border-stone-200 shadow-2xs"
                            >
                              <span>{fn}</span>
                              {fInfo && (
                                <span className="font-mono text-[9px] text-amber-700 font-bold">
                                  ({fInfo.diametro} mm)
                                </span>
                              )}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <div className="rounded-lg bg-rose-50/70 p-2 border border-rose-100">
                      <span className="font-bold text-rose-900 block text-[11px]">Limitações:</span>
                      <p className="text-rose-800 text-[11px] mt-0.5">{solo.limitacoes}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-2 pt-2 border-t border-stone-100">
                  <button
                    type="button"
                    onClick={() => setSoloDetalheModal(solo)}
                    className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-amber-800 hover:text-amber-950 hover:bg-amber-50 py-1.5 rounded-lg transition-colors cursor-pointer"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Ver Ficha Técnica Completa
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setAba("identificar");
                      entradaGaleria.current?.click();
                    }}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-700 hover:bg-amber-800 py-2 text-xs font-semibold text-white shadow-xs transition-colors cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    Identificar Foto desta Classe
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ABA 3: HISTÓRICO DE IDENTIFICAÇÕES */}
      {aba === "historico" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-stone-200 pb-3">
            <div>
              <h4 className="text-base font-bold text-stone-900">
                Histórico de Identificações Realizadas
              </h4>
              <p className="text-xs text-stone-500">
                Registros gravados localmente no navegador do seu dispositivo
              </p>
            </div>

            {historico.length > 0 && (
              <button
                type="button"
                onClick={() => persistirHistorico([])}
                className="inline-flex items-center gap-1.5 text-xs text-rose-600 hover:text-rose-800 font-semibold"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Limpar Todo o Histórico
              </button>
            )}
          </div>

          {historico.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 p-12 text-center bg-stone-50/50">
              <History className="h-10 w-10 text-stone-400 mx-auto mb-3" />
              <p className="text-sm font-semibold text-stone-700">Nenhum registro no histórico</p>
              <p className="text-xs text-stone-500 mt-1">
                As fotos analisadas com o modelo de IA local serão salvas aqui automaticamente.
              </p>
              <button
                type="button"
                onClick={() => setAba("identificar")}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-amber-700 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800 transition-colors"
              >
                <Camera className="h-3.5 w-3.5" />
                Identificar Primeiro Solo
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {historico.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    {item.imagem && (
                      <img
                        src={item.imagem}
                        alt={item.nomeImagem}
                        className="h-16 w-16 rounded-xl object-cover border border-stone-200 shrink-0 bg-stone-100"
                      />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-stone-900">
                          {item.resultados[0]?.classe || "Classe identificada"}
                        </span>
                        {item.resultados[0]?.dadosTecnicos?.tituloComposicao && (
                          <span className="text-xs font-semibold text-amber-800 hidden sm:inline">
                            ({item.resultados[0].dadosTecnicos.tituloComposicao})
                          </span>
                        )}
                        {item.resultados[0] && (
                          <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                            {(item.resultados[0].confianca * 100).toFixed(1)}%
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-stone-500 mt-0.5">{item.nomeImagem}</p>
                      <span className="text-[11px] text-stone-400">{item.data}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => {
                        setImagem(item.imagem);
                        setNomeImagem(item.nomeImagem);
                        setResultados(item.resultados);
                        setAba("identificar");
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-amber-50 hover:bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900 transition-colors"
                    >
                      Ver Detalhes
                    </button>
                    <button
                      type="button"
                      onClick={() => removerRegistro(item.id)}
                      className="p-1.5 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Excluir do histórico"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL DE FICHA TÉCNICA */}
      {soloDetalheModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-stone-200 pb-3 mb-4">
              <div>
                <h3 className="text-lg font-black text-stone-900 flex items-center gap-2">
                  <Layers3 className="h-5 w-5 text-amber-700" />
                  <span>{soloDetalheModal.nome}</span>
                  <span className="text-xs font-normal text-stone-400">(SiBCS)</span>
                </h3>
                <p className="text-xs font-bold text-amber-800 mt-0.5">
                  ({soloDetalheModal.tituloComposicao})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSoloDetalheModal(null)}
                className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {/* Composição Textural no Modal */}
              <div className="rounded-xl bg-amber-50/70 p-3 border border-amber-200">
                <span className="font-bold text-amber-950 flex items-center gap-1.5 text-xs">
                  <Sliders className="h-3.5 w-3.5 text-amber-700" />
                  Composição Textural:
                </span>
                <p className="text-stone-800 mt-1 leading-relaxed font-medium">
                  {soloDetalheModal.composicaoTextural}
                </p>
              </div>

              {/* Composição Mineralógica no Modal */}
              <div className="rounded-xl bg-amber-50/70 p-3 border border-amber-200">
                <span className="font-bold text-amber-950 flex items-center gap-1.5 text-xs">
                  <Sparkles className="h-3.5 w-3.5 text-amber-700" />
                  Composição Mineralógica & Argilominerais:
                </span>
                <p className="text-stone-800 mt-1 leading-relaxed font-medium">
                  {soloDetalheModal.composicaoMineral}
                </p>
              </div>

              <div className="rounded-xl bg-stone-50 p-3">
                <span className="font-bold text-stone-900 block">Características Diagnósticas:</span>
                <p className="text-stone-700 mt-1">{soloDetalheModal.caracteristicas}</p>
              </div>

              <div className="rounded-xl bg-stone-50 p-3">
                <span className="font-bold text-stone-900 block">Coloração Típica:</span>
                <p className="text-stone-700 mt-1">{soloDetalheModal.cor}</p>
              </div>

              <div className="rounded-xl bg-stone-50 p-3">
                <span className="font-bold text-stone-900 block">Drenagem Natural:</span>
                <p className="text-stone-700 mt-1">{soloDetalheModal.drenagem}</p>
              </div>

              {/* Tabela de Frações no Modal */}
              <div className="rounded-xl bg-amber-50/80 p-3.5 border border-amber-200">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="font-bold text-amber-950 flex items-center gap-1.5">
                    <Sliders className="h-3.5 w-3.5 text-amber-800" />
                    Frações & Granulometria (mm):
                  </span>
                  <span className="text-[10px] font-bold text-amber-900 bg-white px-2 py-0.5 rounded border border-amber-200">
                    {(soloDetalheModal.fracoesDestaque ?? []).join(" • ")}
                  </span>
                </div>
                <p className="text-stone-700 text-xs mb-2.5">
                  {soloDetalheModal.fracoesPredominantes}
                </p>

                <div className="overflow-x-auto rounded-lg border border-amber-200 bg-white">
                  <table className="w-full text-left text-[11px]">
                    <thead>
                      <tr className="bg-amber-100/70 text-amber-950 font-bold border-b border-amber-200">
                        <th className="py-1.5 px-2.5">Frações</th>
                        <th className="py-1.5 px-2.5 font-mono">Diâmetro (mm)</th>
                        <th className="py-1.5 px-2.5">Classificação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-amber-100 text-stone-700">
                      {TABELA_FRACOES_GRANULOMETRICAS.map((item) => {
                        const isDestaque = (soloDetalheModal.fracoesDestaque ?? []).includes(item.fracao);
                        return (
                          <tr
                            key={item.fracao}
                            className={isDestaque ? "bg-amber-100/50 font-bold text-amber-950" : ""}
                          >
                            <td className="py-1.5 px-2.5 flex items-center gap-1.5">
                              <span className={`inline-block h-2 w-2 rounded-full ${isDestaque ? "bg-amber-600" : "bg-stone-300"}`} />
                              {item.fracao}
                            </td>
                            <td className="py-1.5 px-2.5 font-mono text-amber-900">
                              {item.diametro} mm
                            </td>
                            <td className="py-1.5 px-2.5 text-[10px]">
                              {isDestaque ? (
                                <span className="text-amber-900 font-bold">★ Típico de {soloDetalheModal.nome}</span>
                              ) : (
                                <span className="text-stone-400">{item.descricao}</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-xl bg-rose-50 p-3 border border-rose-200">
                <span className="font-bold text-rose-950 block">Limitações de Uso e Manejo:</span>
                <p className="text-rose-900 mt-1">{soloDetalheModal.limitacoes}</p>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSoloDetalheModal(null)}
                className="rounded-xl bg-stone-800 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-900"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
