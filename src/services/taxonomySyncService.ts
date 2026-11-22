/**
 * Serviço de Integração Taxonômica Online (WoRMS e GBIF)
 * 
 * ATENÇÃO - DIRETRIZ ARQUITETURAL:
 * Este serviço é utilizado EXCLUSIVAMENTE para preparação, enriquecimento e 
 * sincronização prévia da base de dados local quando há conexão com a internet.
 * 
 * DURANTE A IDENTIFICAÇÃO VISUAL DE FOTOGRAFIAS:
 * NENHUMA CHAMADA EXTERNA É REALIZADA. O reconhecimento opera 100% local e offline
 * no dispositivo via TensorFlow.js, preservando a privacidade e a segurança do usuário.
 */

export interface WoRMSRecord {
  AphiaID: number;
  url: string;
  scientificname: string;
  authority: string;
  status: string; // 'accepted', 'unaccepted', etc.
  unacceptreason?: string;
  valid_AphiaID?: number;
  valid_name?: string;
  valid_authority?: string;
  kingdom: string;
  phylum: string;
  class: string;
  order: string;
  family: string;
  genus: string;
  citation?: string;
  lsid?: string;
}

export interface GBIFSpeciesMatch {
  usageKey: number;
  scientificName: string;
  canonicalName: string;
  rank: string;
  status: string;
  confidence: number;
  matchType: string;
  kingdom: string;
  phylum: string;
  class: string;
  order: string;
  family: string;
  genus: string;
  species?: string;
  synonym?: boolean;
}

export interface GBIFMediaItem {
  identifier: string; // URL da imagem
  format?: string;
  license: string; // ex: 'http://creativecommons.org/licenses/by/4.0/'
  rightsHolder?: string;
  creator?: string;
  publisher?: string;
  sourceUrl?: string;
  basisOfRecord?: string;
  eventDate?: string;
}

export interface EnrichedTaxonomyResult {
  scientificName: string;
  canonicalName: string;
  authority?: string;
  taxonomicStatus: string;
  aphiaId?: number;
  gbifTaxonKey?: number;
  wormsUrl?: string;
  gbifUrl?: string;
  hierarchy: {
    kingdom: string;
    phylum: string;
    class: string;
    order: string;
    family: string;
    genus: string;
  };
  synonyms: string[];
  referenceMedia: Array<{
    url: string;
    rightsHolder: string;
    license: string;
    source: 'GBIF' | 'WoRMS' | 'iNaturalist';
    sourceUrl: string;
  }>;
}

const LOCAL_STORAGE_ENRICHMENTS_KEY = 'pescapro_taxonomy_enrichments_v1';

/**
 * Consulta a API REST oficial do WoRMS (World Register of Marine Species)
 */
export async function fetchWoRMSTaxonomy(scientificName: string): Promise<WoRMSRecord | null> {
  const cleanName = scientificName.trim();
  const url = `https://www.marinespecies.org/rest/AphiaRecordsByName/${encodeURIComponent(cleanName)}?like=false&marine_only=false`;

  try {
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      if (response.status === 204 || response.status === 404) return null;
      console.warn(`WoRMS API retornou status ${response.status}`);
      return null;
    }

    const data: WoRMSRecord[] = await response.json();
    if (!Array.isArray(data) || data.length === 0) return null;

    // Prioriza registro aceito ('accepted')
    const accepted = data.find(r => r.status.toLowerCase() === 'accepted');
    return accepted || data[0];
  } catch (err) {
    console.warn('Erro ao consultar WoRMS REST API:', err);
    return null;
  }
}

/**
 * Consulta a GBIF Species Match API
 */
export async function fetchGBIFSpeciesMatch(scientificName: string): Promise<GBIFSpeciesMatch | null> {
  const url = `https://api.gbif.org/v1/species/match?name=${encodeURIComponent(scientificName.trim())}`;

  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const data: GBIFSpeciesMatch = await response.json();
    if (data.matchType === 'NONE') return null;
    return data;
  } catch (err) {
    console.warn('Erro ao consultar GBIF Species API:', err);
    return null;
  }
}

/**
 * Consulta a GBIF Occurrence API para obter fotos de ocorrências reais com metadados de licença
 */
export async function fetchGBIFOccurrenceMedia(taxonKey: number, limit = 4): Promise<GBIFMediaItem[]> {
  const url = `https://api.gbif.org/v1/occurrence/search?taxonKey=${taxonKey}&mediaType=StillImage&limit=${limit}`;

  try {
    const response = await fetch(url);
    if (!response.ok) return [];
    const data = await response.json();

    const mediaList: GBIFMediaItem[] = [];

    if (data.results && Array.isArray(data.results)) {
      for (const occ of data.results) {
        if (occ.media && Array.isArray(occ.media)) {
          for (const m of occ.media) {
            if (m.identifier && (m.format?.includes('image') || m.identifier.match(/\.(jpg|jpeg|png|webp)/i))) {
              // Limpeza e normalização da licença
              let lic = m.license || 'Creative Commons (Atribuição)';
              if (lic.includes('by/4.0')) lic = 'CC BY 4.0';
              else if (lic.includes('by-nc/4.0')) lic = 'CC BY-NC 4.0';
              else if (lic.includes('zero/1.0') || lic.includes('cc0')) lic = 'CC0 (Domínio Público)';
              else if (lic.includes('by-sa/4.0')) lic = 'CC BY-SA 4.0';

              mediaList.push({
                identifier: m.identifier,
                format: m.format,
                license: lic,
                rightsHolder: m.rightsHolder || m.creator || occ.recordedBy || 'iNaturalist Observer',
                creator: m.creator,
                publisher: m.publisher || occ.datasetName || 'GBIF Occurrence',
                sourceUrl: `https://www.gbif.org/occurrence/${occ.key}`,
                basisOfRecord: occ.basisOfRecord,
                eventDate: occ.eventDate
              });
            }
          }
        }
      }
    }

    return mediaList.slice(0, limit);
  } catch (err) {
    console.warn('Erro ao consultar GBIF Occurrence Media API:', err);
    return [];
  }
}

/**
 * Sincroniza e enriquece os dados científicos de uma espécie usando WoRMS e GBIF
 */
export async function syncTaxonomyData(scientificName: string): Promise<EnrichedTaxonomyResult | null> {
  // 1. Consulta WoRMS e GBIF em paralelo
  const [wormsRecord, gbifRecord] = await Promise.all([
    fetchWoRMSTaxonomy(scientificName),
    fetchGBIFSpeciesMatch(scientificName)
  ]);

  if (!wormsRecord && !gbifRecord) {
    return null;
  }

  // 2. Se tivermos chave no GBIF, busca fotos com licença
  let mediaList: GBIFMediaItem[] = [];
  const taxonKey = gbifRecord?.usageKey;
  if (taxonKey) {
    mediaList = await fetchGBIFOccurrenceMedia(taxonKey, 3);
  }

  const result: EnrichedTaxonomyResult = {
    scientificName: wormsRecord?.valid_name || gbifRecord?.scientificName || scientificName,
    canonicalName: wormsRecord?.scientificname || gbifRecord?.canonicalName || scientificName,
    authority: wormsRecord?.valid_authority || wormsRecord?.authority,
    taxonomicStatus: wormsRecord?.status || gbifRecord?.status || 'Validado',
    aphiaId: wormsRecord?.valid_AphiaID || wormsRecord?.AphiaID,
    gbifTaxonKey: gbifRecord?.usageKey,
    wormsUrl: wormsRecord ? `https://www.marinespecies.org/aphia.php?p=taxdetails&id=${wormsRecord.AphiaID}` : undefined,
    gbifUrl: gbifRecord ? `https://www.gbif.org/species/${gbifRecord.usageKey}` : undefined,
    hierarchy: {
      kingdom: wormsRecord?.kingdom || gbifRecord?.kingdom || 'Animalia',
      phylum: wormsRecord?.phylum || gbifRecord?.phylum || 'Chordata',
      class: wormsRecord?.class || gbifRecord?.class || 'Actinopterygii',
      order: wormsRecord?.order || gbifRecord?.order || '',
      family: wormsRecord?.family || gbifRecord?.family || '',
      genus: wormsRecord?.genus || gbifRecord?.genus || ''
    },
    synonyms: [],
    referenceMedia: mediaList.map(m => ({
      url: m.identifier,
      rightsHolder: m.rightsHolder || 'Autor do registro',
      license: m.license,
      source: 'GBIF' as const,
      sourceUrl: m.sourceUrl || ''
    }))
  };

  // Salva no armazenamento local (localStorage) para permitir uso 100% offline posterior
  saveEnrichmentLocally(scientificName, result);

  return result;
}

/**
 * Salva os dados enriquecidos localmente para consumo offline
 */
export function saveEnrichmentLocally(scientificName: string, data: EnrichedTaxonomyResult) {
  try {
    const existing = getStoredEnrichments();
    existing[scientificName.toLowerCase().trim()] = {
      ...data,
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(LOCAL_STORAGE_ENRICHMENTS_KEY, JSON.stringify(existing));
  } catch (err) {
    console.warn('Não foi possível salvar enriquecimento taxonômico no localStorage:', err);
  }
}

/**
 * Recupera os dados enriquecidos do armazenamento local offline
 */
export function getStoredEnrichments(): Record<string, EnrichedTaxonomyResult & { updatedAt?: string }> {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_ENRICHMENTS_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}
