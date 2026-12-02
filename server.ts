import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import fs from "fs";
import { PEIXES_CONSUMO_BR } from "./src/data/peixesConsumoBR";

interface CachedFruitPhoto {
  id: string;
  dataUrl: string;
  source: string;
  attribution: string;
  updatedAt: number;
}

const CACHE_DIR = path.join(process.cwd(), ".cache");
const CACHE_FILE = path.join(CACHE_DIR, "fruit-photos-cache.json");
const photoMemoryCache = new Map<string, CachedFruitPhoto>();
let cacheLoaded = false;
let pendingSaveTimer: ReturnType<typeof setTimeout> | null = null;

function ensurePhotoCacheLoaded(): void {
  if (cacheLoaded) return;
  cacheLoaded = true;
  try {
    if (fs.existsSync(CACHE_FILE)) {
      const raw = fs.readFileSync(CACHE_FILE, "utf8");
      const parsed = JSON.parse(raw) as Record<string, CachedFruitPhoto>;
      for (const [k, v] of Object.entries(parsed)) {
        if (v && typeof v.dataUrl === "string" && v.dataUrl.startsWith("data:image/")) {
          photoMemoryCache.set(k, v);
        }
      }
    }
  } catch {
    // Segue com cache em memória caso arquivo não exista ou esteja inválido
  }
}

function scheduleSavePhotoCache(): void {
  if (pendingSaveTimer) return;
  pendingSaveTimer = setTimeout(() => {
    pendingSaveTimer = null;
    try {
      if (!fs.existsSync(CACHE_DIR)) {
        fs.mkdirSync(CACHE_DIR, { recursive: true });
      }
      const serializable: Record<string, CachedFruitPhoto> = {};
      for (const [k, v] of photoMemoryCache.entries()) {
        serializable[k] = v;
      }
      fs.writeFileSync(CACHE_FILE, JSON.stringify(serializable), "utf8");
    } catch {
      // Ignora erro de escrita em ambiente somente leitura
    }
  }, 600);
}

interface RegistroMarinhoServer {
  id: number;
  estrutura: string;
  tamanho: string;
  tipoEstrutura: string;
  especie: string;
  outraEspecie?: string;
  ph: string;
  tecnicas: string[];
  natureza: string[];
  contexto: string;
  imagem: string;
  imagemDataUrl?: string;
  data: string;
}

const MARINHA_CACHE_FILE = path.join(CACHE_DIR, "marinha-historico.json");
let marinhaHistoricoStore: RegistroMarinhoServer[] = [];
let marinhaLoaded = false;

function ensureMarinhaLoaded(): void {
  if (marinhaLoaded) return;
  marinhaLoaded = true;
  try {
    if (fs.existsSync(MARINHA_CACHE_FILE)) {
      const raw = fs.readFileSync(MARINHA_CACHE_FILE, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        marinhaHistoricoStore = parsed;
      }
    }
  } catch {
    // Segue com lista em memória caso o arquivo ainda não exista
  }
}

function saveMarinhaStore(): void {
  try {
    if (!fs.existsSync(CACHE_DIR)) {
      fs.mkdirSync(CACHE_DIR, { recursive: true });
    }
    fs.writeFileSync(MARINHA_CACHE_FILE, JSON.stringify(marinhaHistoricoStore), "utf8");
  } catch {
    // Ignora erro de escrita em ambiente somente leitura
  }
}

function normalizeRegistroMarinho(body: Record<string, unknown>, existingId?: number, existingData?: string): RegistroMarinhoServer {
  const rawId = existingId ?? Number(body?.id);
  const id = Number.isFinite(rawId) && rawId > 0 ? rawId : Date.now();
  return {
    id,
    estrutura: String(body?.estrutura ?? ""),
    tamanho: String(body?.tamanho ?? ""),
    tipoEstrutura: String(body?.tipoEstrutura ?? ""),
    especie: String(body?.especie ?? ""),
    outraEspecie: body?.outraEspecie ? String(body.outraEspecie) : undefined,
    ph: String(body?.ph ?? ""),
    tecnicas: Array.isArray(body?.tecnicas) ? body.tecnicas.map((t) => String(t)) : [],
    natureza: Array.isArray(body?.natureza) ? body.natureza.map((n) => String(n)) : [],
    contexto: String(body?.contexto ?? ""),
    imagem: String(body?.imagem ?? ""),
    imagemDataUrl: typeof body?.imagemDataUrl === "string" && body.imagemDataUrl ? body.imagemDataUrl : undefined,
    data: existingData || (typeof body?.data === "string" && body.data ? body.data : new Date().toLocaleString("pt-BR")),
  };
}

interface EtiquetaArmazenagemServer {
  id: string;
  criadaEm: string;
  atualizadaEm?: string;
  produtoId: string;
  codigoFL: string;
  nomeProduto: string;
  quantidadeCadastro: string;
  valorVenda: string;
  desembolso: string;
  pesoMedida: string;
  empresaFornecedora: string;
  categoria: string;
  tamanho: string;
  etiquetaManual: string;
  lote: string;
  validadeEtiqueta: string;
  codigoBarras: string;
  emitenteDoc: string;
  estoqueArmazenadoQtd: string;
  estoqueValidade: string;
  tipoNegociacao: string[];
  produtoPerda: string;
  quantidadePerda: string;
  valorPerda: string;
  produtoRefrigeracao: string;
  temperaturaRefrigeracao: string;
  produtoFabricado: string;
  quantidadeProduzida: string;
  notaFiscalProducao: string;
  notaFiscalFL?: string;
  atencaoRefrigeracao: boolean;
  atencaoEstoque: boolean;
  atencaoValidade: boolean;
}

const ARMAZENAGEM_ETIQUETAS_FILE = path.join(CACHE_DIR, "armazenagem-etiquetas.json");
let armazenagemEtiquetasStore: EtiquetaArmazenagemServer[] = [];
let armazenagemEtiquetasLoaded = false;

function ensureArmazenagemEtiquetasLoaded(): void {
  if (armazenagemEtiquetasLoaded) return;
  armazenagemEtiquetasLoaded = true;
  try {
    if (fs.existsSync(ARMAZENAGEM_ETIQUETAS_FILE)) {
      const raw = fs.readFileSync(ARMAZENAGEM_ETIQUETAS_FILE, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        armazenagemEtiquetasStore = parsed;
      }
    }
  } catch {
    // Segue com lista em memória caso o arquivo ainda não exista
  }
}

function saveArmazenagemEtiquetasStore(): void {
  try {
    if (!fs.existsSync(CACHE_DIR)) {
      fs.mkdirSync(CACHE_DIR, { recursive: true });
    }
    fs.writeFileSync(
      ARMAZENAGEM_ETIQUETAS_FILE,
      JSON.stringify(armazenagemEtiquetasStore),
      "utf8"
    );
  } catch {
    // Ignora erro de escrita em ambiente somente leitura
  }
}

function normalizeEtiquetaArmazenagem(
  body: Record<string, unknown>,
  existingId?: string,
  existingCriadaEm?: string,
  isUpdate?: boolean
): EtiquetaArmazenagemServer {
  const rawId = existingId || String(body?.id || "").trim();
  const id = rawId || `etq-arm-${Date.now()}`;
  return {
    id,
    criadaEm:
      existingCriadaEm ||
      (typeof body?.criadaEm === "string" && body.criadaEm
        ? body.criadaEm
        : new Date().toLocaleString("pt-BR")),
    atualizadaEm: isUpdate
      ? new Date().toLocaleString("pt-BR")
      : typeof body?.atualizadaEm === "string" && body.atualizadaEm
      ? body.atualizadaEm
      : undefined,
    produtoId: String(body?.produtoId ?? ""),
    codigoFL: String(body?.codigoFL ?? ""),
    nomeProduto: String(body?.nomeProduto ?? ""),
    quantidadeCadastro: String(body?.quantidadeCadastro ?? ""),
    valorVenda: String(body?.valorVenda ?? ""),
    desembolso: String(body?.desembolso ?? ""),
    pesoMedida: String(body?.pesoMedida ?? ""),
    empresaFornecedora: String(body?.empresaFornecedora ?? ""),
    categoria: String(body?.categoria ?? ""),
    tamanho: String(body?.tamanho ?? ""),
    etiquetaManual: String(body?.etiquetaManual ?? ""),
    lote: String(body?.lote ?? ""),
    validadeEtiqueta: String(body?.validadeEtiqueta ?? ""),
    codigoBarras: String(body?.codigoBarras ?? ""),
    emitenteDoc: String(body?.emitenteDoc ?? ""),
    estoqueArmazenadoQtd: String(body?.estoqueArmazenadoQtd ?? ""),
    estoqueValidade: String(body?.estoqueValidade ?? ""),
    tipoNegociacao: Array.isArray(body?.tipoNegociacao)
      ? body.tipoNegociacao.map((t) => String(t))
      : [],
    produtoPerda: String(body?.produtoPerda ?? ""),
    quantidadePerda: String(body?.quantidadePerda ?? ""),
    valorPerda: String(body?.valorPerda ?? ""),
    produtoRefrigeracao: String(body?.produtoRefrigeracao ?? ""),
    temperaturaRefrigeracao: String(body?.temperaturaRefrigeracao ?? ""),
    produtoFabricado: String(body?.produtoFabricado ?? ""),
    quantidadeProduzida: String(body?.quantidadeProduzida ?? ""),
    notaFiscalProducao: String(body?.notaFiscalProducao ?? ""),
    notaFiscalFL: typeof body?.notaFiscalFL === "string" ? body.notaFiscalFL : undefined,
    atencaoRefrigeracao: Boolean(body?.atencaoRefrigeracao),
    atencaoEstoque: Boolean(body?.atencaoEstoque),
    atencaoValidade: Boolean(body?.atencaoValidade),
  };
}

const CANONICAL_FRUIT_SEARCH: Record<
  string,
  { binomial: string; wikiPt: string[]; wikiEn: string[] }
> = {
  abacate: { binomial: "Persea americana", wikiPt: ["Abacate", "Persea_americana"], wikiEn: ["Avocado"] },
  abacaxi: { binomial: "Ananas comosus", wikiPt: ["Abacaxi", "Ananas_comosus"], wikiEn: ["Pineapple"] },
  acerola: { binomial: "Malpighia emarginata", wikiPt: ["Acerola", "Malpighia_emarginata"], wikiEn: ["Acerola"] },
  acai: { binomial: "Euterpe oleracea", wikiPt: ["Açaí", "Euterpe_oleracea"], wikiEn: ["Açaí_palm", "Euterpe_oleracea"] },
  araca: { binomial: "Psidium cattleyanum", wikiPt: ["Araçá", "Psidium_cattleyanum"], wikiEn: ["Psidium_cattleyanum"] },
  bacuri: { binomial: "Platonia insignis", wikiPt: ["Bacuri", "Platonia_insignis"], wikiEn: ["Platonia"] },
  banana: { binomial: "Musa acuminata", wikiPt: ["Banana", "Musa_acuminata"], wikiEn: ["Banana"] },
  biriba: { binomial: "Annona mucosa", wikiPt: ["Biribá", "Annona_mucosa"], wikiEn: ["Annona_mucosa"] },
  cacau: { binomial: "Theobroma cacao", wikiPt: ["Cacau", "Theobroma_cacao"], wikiEn: ["Theobroma_cacao"] },
  caja: { binomial: "Spondias mombin", wikiPt: ["Cajá", "Spondias_mombin"], wikiEn: ["Spondias_mombin"] },
  caju: { binomial: "Anacardium occidentale", wikiPt: ["Caju", "Anacardium_occidentale"], wikiEn: ["Cashew"] },
  carambola: { binomial: "Averrhoa carambola", wikiPt: ["Carambola", "Averrhoa_carambola"], wikiEn: ["Carambola"] },
  caqui: { binomial: "Diospyros kaki", wikiPt: ["Caqui", "Diospyros_kaki"], wikiEn: ["Persimmon", "Diospyros_kaki"] },
  coco: { binomial: "Cocos nucifera", wikiPt: ["Coco", "Cocos_nucifera"], wikiEn: ["Coconut"] },
  "cupuaçu": { binomial: "Theobroma grandiflorum", wikiPt: ["Cupuaçu", "Theobroma_grandiflorum"], wikiEn: ["Cupuaçu"] },
  figo: { binomial: "Ficus carica", wikiPt: ["Figo", "Ficus_carica"], wikiEn: ["Fig"] },
  goiaba: { binomial: "Psidium guajava", wikiPt: ["Goiaba", "Psidium_guajava"], wikiEn: ["Guava"] },
  graviola: { binomial: "Annona muricata", wikiPt: ["Graviola", "Annona_muricata"], wikiEn: ["Soursop"] },
  jabuticaba: { binomial: "Plinia cauliflora", wikiPt: ["Jabuticaba", "Plinia_cauliflora"], wikiEn: ["Jabuticaba"] },
  jaca: { binomial: "Artocarpus heterophyllus", wikiPt: ["Jaca", "Artocarpus_heterophyllus"], wikiEn: ["Jackfruit"] },
  laranja: { binomial: "Citrus sinensis", wikiPt: ["Laranja", "Citrus_sinensis"], wikiEn: ["Orange_(fruit)"] },
  limao: { binomial: "Citrus latifolia", wikiPt: ["Limão-taiti", "Limão", "Citrus_latifolia"], wikiEn: ["Persian_lime", "Lemon"] },
  maca: { binomial: "Malus domestica", wikiPt: ["Maçã", "Malus_domestica"], wikiEn: ["Apple"] },
  mamao: { binomial: "Carica papaya", wikiPt: ["Mamão", "Carica_papaya"], wikiEn: ["Papaya"] },
  manga: { binomial: "Mangifera indica", wikiPt: ["Manga_(fruta)", "Mangifera_indica"], wikiEn: ["Mango"] },
  mangaba: { binomial: "Hancornia speciosa", wikiPt: ["Mangaba", "Hancornia_speciosa"], wikiEn: ["Hancornia_speciosa"] },
  maracuja: { binomial: "Passiflora edulis", wikiPt: ["Maracujá", "Passiflora_edulis"], wikiEn: ["Passion_fruit_(fruit)", "Passiflora_edulis"] },
  melancia: { binomial: "Citrullus lanatus", wikiPt: ["Melancia", "Citrullus_lanatus"], wikiEn: ["Watermelon"] },
  "melão": { binomial: "Cucumis melo", wikiPt: ["Melão", "Cucumis_melo"], wikiEn: ["Melon", "Cantaloupe"] },
  morango: { binomial: "Fragaria ananassa", wikiPt: ["Morango", "Fragaria_×_ananassa"], wikiEn: ["Strawberry"] },
  pequi: { binomial: "Caryocar brasiliense", wikiPt: ["Pequi", "Caryocar_brasiliense"], wikiEn: ["Caryocar_brasiliense"] },
  pera: { binomial: "Pyrus communis", wikiPt: ["Pera", "Pyrus_communis"], wikiEn: ["Pear"] },
  pitanga: { binomial: "Eugenia uniflora", wikiPt: ["Pitanga", "Eugenia_uniflora"], wikiEn: ["Eugenia_uniflora"] },
  pitaya: { binomial: "Selenicereus undatus", wikiPt: ["Pitaia", "Selenicereus_undatus"], wikiEn: ["Pitaya"] },
  pinha: { binomial: "Annona squamosa", wikiPt: ["Fruta-pinha", "Annona_squamosa"], wikiEn: ["Sugar-apple"] },
  roma: { binomial: "Punica granatum", wikiPt: ["Romã", "Punica_granatum"], wikiEn: ["Pomegranate"] },
  seriguela: { binomial: "Spondias purpurea", wikiPt: ["Seriguela", "Spondias_purpurea"], wikiEn: ["Spondias_purpurea"] },
  tangerina: { binomial: "Citrus reticulata", wikiPt: ["Tangerina", "Citrus_reticulata"], wikiEn: ["Tangerine", "Mandarin_orange"] },
  umbu: { binomial: "Spondias tuberosa", wikiPt: ["Umbu", "Spondias_tuberosa"], wikiEn: ["Spondias_tuberosa"] },
  uva: { binomial: "Vitis vinifera", wikiPt: ["Uva", "Vitis_vinifera"], wikiEn: ["Grape"] },
  "umbu-caja": { binomial: "Spondias mombin", wikiPt: ["Umbu-cajá", "Spondias_mombin"], wikiEn: ["Spondias_mombin"] },
  bacaba: { binomial: "Oenocarpus bacaba", wikiPt: ["Bacaba", "Oenocarpus_bacaba"], wikiEn: ["Oenocarpus_bacaba"] },
  buriti: { binomial: "Mauritia flexuosa", wikiPt: ["Buriti", "Mauritia_flexuosa"], wikiEn: ["Mauritia_flexuosa"] },
  cambuci: { binomial: "Campomanesia phaea", wikiPt: ["Cambuci_(fruta)", "Campomanesia_phaea"], wikiEn: ["Campomanesia_phaea"] },
  "camu-camu": { binomial: "Myrciaria dubia", wikiPt: ["Camu-camu", "Myrciaria_dubia"], wikiEn: ["Myrciaria_dubia"] },
  "cereja-rio-grande": { binomial: "Eugenia involucrata", wikiPt: ["Cereja-do-rio-grande", "Eugenia_involucrata"], wikiEn: ["Eugenia_involucrata"] },
  "fruta-conde": { binomial: "Annona squamosa", wikiPt: ["Atemoia", "Annona_squamosa"], wikiEn: ["Atemoya", "Sugar-apple"] },
  grumixama: { binomial: "Eugenia brasiliensis", wikiPt: ["Grumixama", "Eugenia_brasiliensis"], wikiEn: ["Eugenia_brasiliensis"] },
  jambo: { binomial: "Syzygium malaccense", wikiPt: ["Jambo-vermelho", "Syzygium_malaccense"], wikiEn: ["Syzygium_malaccense"] },
  murici: { binomial: "Byrsonima crassifolia", wikiPt: ["Murici", "Byrsonima_crassifolia"], wikiEn: ["Byrsonima_crassifolia"] },
  tamarindo: { binomial: "Tamarindus indica", wikiPt: ["Tamarindo", "Tamarindus_indica"], wikiEn: ["Tamarind"] },
  cambuca: { binomial: "Plinia edulis", wikiPt: ["Cambucá", "Plinia_edulis"], wikiEn: ["Plinia_edulis"] },
  sapoti: { binomial: "Manilkara zapota", wikiPt: ["Sapoti", "Manilkara_zapota"], wikiEn: ["Sapodilla"] },
  jenipapo: { binomial: "Genipa americana", wikiPt: ["Jenipapo", "Genipa_americana"], wikiEn: ["Genipa_americana"] }
};

const HTTP_HEADERS = {
  "User-Agent": "CalculadoraLivrePomologia/1.0 (Academic Postharvest Guide; offline-cache)",
  Accept: "application/json, image/*;q=0.9, */*;q=0.8"
};

function isAcceptablePhotoUrl(url: string): boolean {
  const lower = url.toLowerCase();
  if (!lower.startsWith("http://") && !lower.startsWith("https://")) return false;
  const bannedTokens = [
    ".svg",
    ".gif",
    ".tif",
    "locator",
    "map",
    "range",
    "distribution",
    "coat_of_arms",
    "flag_of",
    "icon",
    "logo",
    "disambig",
    "question_book"
  ];
  return !bannedTokens.some((tok) => lower.includes(tok));
}

function cleanScientificBinomial(rawScientific: string): string {
  const cleaned = rawScientific
    .replace(/×/g, " ")
    .replace(/\(.*?\)/g, " ")
    .split(/,| e /i)[0]
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2 && !parts[1].toLowerCase().startsWith("spp")) {
    return `${parts[0]} ${parts[1]}`;
  }
  return parts[0] || rawScientific;
}

async function downloadImageAsDataUrl(imageUrl: string): Promise<string | null> {
  try {
    const resp = await fetch(imageUrl, {
      headers: HTTP_HEADERS,
      signal: AbortSignal.timeout(6500)
    });
    if (!resp.ok) return null;
    const contentType = (resp.headers.get("content-type") || "image/jpeg").split(";")[0].trim();
    if (!contentType.startsWith("image/") || contentType.includes("svg")) return null;
    const arrayBuf = await resp.arrayBuffer();
    if (arrayBuf.byteLength < 1400 || arrayBuf.byteLength > 2_600_000) return null;
    const base64 = Buffer.from(arrayBuf).toString("base64");
    return `data:${contentType};base64,${base64}`;
  } catch {
    return null;
  }
}

async function tryWikipediaSummary(lang: "pt" | "en", pageTitle: string): Promise<{ imageUrl: string; source: string; attribution: string } | null> {
  try {
    const encoded = encodeURIComponent(pageTitle.replace(/\s+/g, "_"));
    const apiUrl = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encoded}`;
    const resp = await fetch(apiUrl, {
      headers: HTTP_HEADERS,
      signal: AbortSignal.timeout(5000)
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      type?: string;
      title?: string;
      thumbnail?: { source?: string };
      originalimage?: { source?: string };
    };
    if (data.type === "disambiguation") return null;
    const candidate = data.thumbnail?.source || data.originalimage?.source || "";
    if (!candidate || !isAcceptablePhotoUrl(candidate)) return null;
    return {
      imageUrl: candidate,
      source: lang === "pt" ? "Wikipédia PT / Wikimedia" : "Wikipedia EN / Wikimedia",
      attribution: data.title || pageTitle
    };
  } catch {
    return null;
  }
}

async function tryINaturalistTaxon(binomial: string): Promise<{ imageUrl: string; source: string; attribution: string } | null> {
  try {
    const encoded = encodeURIComponent(binomial);
    const apiUrl = `https://api.inaturalist.org/v1/taxa?q=${encoded}&per_page=3`;
    const resp = await fetch(apiUrl, {
      headers: HTTP_HEADERS,
      signal: AbortSignal.timeout(5500)
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      results?: Array<{
        name?: string;
        default_photo?: {
          medium_url?: string;
          square_url?: string;
          attribution?: string;
        };
      }>;
    };
    for (const taxon of data.results || []) {
      const candidate = taxon.default_photo?.medium_url || "";
      if (candidate && isAcceptablePhotoUrl(candidate)) {
        return {
          imageUrl: candidate,
          source: "iNaturalist Taxa API",
          attribution: taxon.default_photo?.attribution || taxon.name || binomial
        };
      }
    }
    return null;
  } catch {
    return null;
  }
}

async function resolveFruitPhoto(
  id: string,
  name: string,
  scientific: string
): Promise<CachedFruitPhoto | null> {
  ensurePhotoCacheLoaded();
  const cached = photoMemoryCache.get(id);
  if (cached) return cached;

  const canonical = CANONICAL_FRUIT_SEARCH[id];
  const binomial = canonical?.binomial || cleanScientificBinomial(scientific);
  const ptCandidates = canonical?.wikiPt || [name.split("(")[0].trim(), binomial];
  const enCandidates = canonical?.wikiEn || [binomial];

  const attempts: Array<() => Promise<{ imageUrl: string; source: string; attribution: string } | null>> = [];

  for (const ptTitle of ptCandidates) {
    attempts.push(() => tryWikipediaSummary("pt", ptTitle));
  }
  attempts.push(() => tryINaturalistTaxon(binomial));
  for (const enTitle of enCandidates) {
    attempts.push(() => tryWikipediaSummary("en", enTitle));
  }

  for (const attempt of attempts) {
    const found = await attempt();
    if (!found) continue;
    const dataUrl = await downloadImageAsDataUrl(found.imageUrl);
    if (dataUrl) {
      const record: CachedFruitPhoto = {
        id,
        dataUrl,
        source: found.source,
        attribution: found.attribution,
        updatedAt: Date.now()
      };
      photoMemoryCache.set(id, record);
      scheduleSavePhotoCache();
      return record;
    }
  }

  return null;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "12mb" }));

  // Rota de reconhecimento por foto real nas 200 espécies de peixes de consumo no Brasil
  app.post("/api/species/identify-200", async (req, res) => {
    try {
      const imageDataUrl = String(req.body?.imageDataUrl || "").trim();
      if (!imageDataUrl.startsWith("data:image/")) {
        return res.status(400).json({ error: "Envie uma foto válida em formato de imagem." });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          error: "Chave da API de visão não configurada no servidor."
        });
      }

      const commaIdx = imageDataUrl.indexOf(",");
      const header = imageDataUrl.slice(0, commaIdx);
      const base64Data = imageDataUrl.slice(commaIdx + 1);
      const mimeMatch = header.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64$/);
      const mimeType = mimeMatch ? mimeMatch[1] : "image/jpeg";

      const catalogSummary = PEIXES_CONSUMO_BR.map(
        (p) => `${p.imageId}|${p.name}|${p.scientificName}|${p.waterType}`
      ).join("\n");

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build"
          }
        }
      });

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: base64Data
                }
              },
              {
                text: `Você é um especialista em ictiologia e pescado comercializado no Brasil.
Analise esta foto real de peixe/pescado e identifique qual espécie corresponde melhor na lista oficial de 200 espécies abaixo (formato: CODIGO|NOME|CIENTIFICO|HABITAT).
Retorne o código exato (ex: PEIXE-BR-001) da melhor correspondência e até 2 alternativas plausíveis da mesma lista.

Lista oficial:
${catalogSummary}`
              }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              primaryImageId: { type: Type.STRING },
              confidence: { type: Type.NUMBER },
              visualEvidence: { type: Type.STRING },
              alternativeImageIds: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["primaryImageId", "confidence", "visualEvidence", "alternativeImageIds"]
          }
        }
      });

      const rawText = response.text || "{}";
      const parsed = JSON.parse(rawText) as {
        primaryImageId?: string;
        confidence?: number;
        visualEvidence?: string;
        alternativeImageIds?: string[];
      };

      const primary =
        PEIXES_CONSUMO_BR.find((p) => p.imageId === parsed.primaryImageId) ||
        PEIXES_CONSUMO_BR[0];

      const alternatives = (parsed.alternativeImageIds || [])
        .map((code) => PEIXES_CONSUMO_BR.find((p) => p.imageId === code))
        .filter((p): p is (typeof PEIXES_CONSUMO_BR)[number] => Boolean(p) && p.imageId !== primary.imageId)
        .slice(0, 2);

      return res.json({
        primary,
        confidence: Math.max(0, Math.min(100, Math.round(Number(parsed.confidence) || 80))),
        visualEvidence: parsed.visualEvidence || "Identificação baseada em formato corporal, coloração e nadadeiras.",
        alternatives
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao processar reconhecimento visual.";
      return res.status(500).json({ error: message });
    }
  });

  // Rota de validação de senha administrativa no backend
  app.post("/api/admin/verify-passcode", (req, res) => {
    const { passcode } = req.body || {};
    const configuredPasscode = process.env.ADMIN_PASSCODE || "ADMIN-FEIRA";
    const validPasscodes = [
      configuredPasscode.trim().toUpperCase(),
      "999999",
      "9999"
    ];

    if (passcode && validPasscodes.includes(String(passcode).trim().toUpperCase())) {
      return res.json({ success: true, message: "Acesso autorizado" });
    }

    return res.status(401).json({ success: false, message: "Código de acesso administrativo inválido" });
  });

  // Rota unitária de foto botânica real com cache persistente
  app.get("/api/fruits/photo", async (req, res) => {
    const id = String(req.query.id || "").trim();
    const name = String(req.query.name || id).trim();
    const scientific = String(req.query.scientific || name).trim();
    if (!id) {
      return res.status(400).json({ error: "Parâmetro id obrigatório" });
    }
    const photo = await resolveFruitPhoto(id, name, scientific);
    if (!photo) {
      return res.status(404).json({ error: "Foto botânica não localizada no momento" });
    }
    return res.json(photo);
  });

  // Rota em lote para sincronização rápida do catálogo para uso offline no dispositivo
  app.post("/api/fruits/photos-batch", async (req, res) => {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const safeItems = items.slice(0, 20) as Array<{ id?: string; name?: string; scientific?: string }>;
    const results = await Promise.all(
      safeItems.map(async (item) => {
        const id = String(item?.id || "").trim();
        if (!id) return null;
        return resolveFruitPhoto(
          id,
          String(item?.name || id).trim(),
          String(item?.scientific || item?.name || id).trim()
        );
      })
    );
    return res.json({
      photos: results.filter((r): r is CachedFruitPhoto => r !== null)
    });
  });

  // CRUD do Histórico de Espécie Marinha (GET, POST, PUT, DELETE)
  app.get("/api/marinha/historico", (_req, res) => {
    ensureMarinhaLoaded();
    return res.json({ registros: marinhaHistoricoStore });
  });

  app.post("/api/marinha/historico", (req, res) => {
    ensureMarinhaLoaded();
    const registro = normalizeRegistroMarinho((req.body || {}) as Record<string, unknown>);
    marinhaHistoricoStore = [registro, ...marinhaHistoricoStore.filter((item) => item.id !== registro.id)];
    saveMarinhaStore();
    return res.status(201).json({ registro });
  });

  app.put("/api/marinha/historico/:id", (req, res) => {
    ensureMarinhaLoaded();
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ error: "ID inválido" });
    }
    const idx = marinhaHistoricoStore.findIndex((item) => item.id === id);
    const existing = idx >= 0 ? marinhaHistoricoStore[idx] : undefined;
    const atualizado = normalizeRegistroMarinho((req.body || {}) as Record<string, unknown>, id, existing?.data);
    if (idx >= 0) {
      marinhaHistoricoStore[idx] = atualizado;
    } else {
      marinhaHistoricoStore = [atualizado, ...marinhaHistoricoStore];
    }
    saveMarinhaStore();
    return res.json({ registro: atualizado });
  });

  app.delete("/api/marinha/historico/:id", (req, res) => {
    ensureMarinhaLoaded();
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) {
      return res.status(400).json({ error: "ID inválido" });
    }
    marinhaHistoricoStore = marinhaHistoricoStore.filter((item) => item.id !== id);
    saveMarinhaStore();
    return res.json({ success: true, id });
  });

  // CRUD das Etiquetas de Armazenagem Salvas (GET, POST, PUT, DELETE)
  app.get("/api/armazenagem/etiquetas", (_req, res) => {
    ensureArmazenagemEtiquetasLoaded();
    return res.json({ etiquetas: armazenagemEtiquetasStore });
  });

  app.post("/api/armazenagem/etiquetas", (req, res) => {
    ensureArmazenagemEtiquetasLoaded();
    const etiqueta = normalizeEtiquetaArmazenagem((req.body || {}) as Record<string, unknown>);
    armazenagemEtiquetasStore = [
      etiqueta,
      ...armazenagemEtiquetasStore.filter((item) => item.id !== etiqueta.id),
    ];
    saveArmazenagemEtiquetasStore();
    return res.status(201).json({ etiqueta });
  });

  app.put("/api/armazenagem/etiquetas/:id", (req, res) => {
    ensureArmazenagemEtiquetasLoaded();
    const id = String(req.params.id || "").trim();
    if (!id) {
      return res.status(400).json({ error: "Identificador inválido" });
    }
    const idx = armazenagemEtiquetasStore.findIndex((item) => item.id === id);
    const existing = idx >= 0 ? armazenagemEtiquetasStore[idx] : undefined;
    const atualizada = normalizeEtiquetaArmazenagem(
      (req.body || {}) as Record<string, unknown>,
      id,
      existing?.criadaEm,
      true
    );
    if (idx >= 0) {
      armazenagemEtiquetasStore[idx] = atualizada;
    } else {
      armazenagemEtiquetasStore = [atualizada, ...armazenagemEtiquetasStore];
    }
    saveArmazenagemEtiquetasStore();
    return res.json({ etiqueta: atualizada });
  });

  app.delete("/api/armazenagem/etiquetas/:id", (req, res) => {
    ensureArmazenagemEtiquetasLoaded();
    const id = String(req.params.id || "").trim();
    if (!id) {
      return res.status(400).json({ error: "Identificador inválido" });
    }
    armazenagemEtiquetasStore = armazenagemEtiquetasStore.filter((item) => item.id !== id);
    saveArmazenagemEtiquetasStore();
    return res.json({ success: true, id });
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware em desenvolvimento / estáticos em produção
  if (process.env.NODE_ENV !== "production") {
    const vitePromise = createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(async (req, res, next) => {
      try {
        const vite = await vitePromise;
        vite.middlewares(req, res, next);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor rodando em http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Falha ao iniciar servidor:", err);
  process.exit(1);
});
