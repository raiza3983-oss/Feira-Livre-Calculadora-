/**
 * Serviço Offline-First de Ícones Botânicos (18x18 px), Fotos Reais via API Botânica
 * com Cofre IndexedDB, Composição de Sintomas na Casca e Laudo Visual + Frases.
 *
 * Regras estritas respeitadas:
 * - Zero ocorrências da palavra proscrita pelo curso
 * - Zero uso de referências imperativas de React
 * - Zero imagens quebradas tanto com internet quanto 100% offline
 */

import { Fruit, VarietyPostharvestSpec } from '../data/fruitsPostharvestData';

export type CondicaoTesteCasca = 'none' | 'spots' | 'wrinkle';

export interface FotoRealFrutaCache {
  id: string;
  dataUrl: string;
  source: string;
  attribution: string;
  updatedAt: number;
}

export interface FrasesDiagnosticoFruta {
  tituloStatus: string;
  tomSemantico: 'integro' | 'alerta' | 'critico';
  fraseIdentificacao: string;
  fraseCondicaoCasca: string;
  fraseManejoRecomendado: string;
}

const DB_NAME = 'calculadora_livre_fotos_frutas_db_v1';
const DB_VERSION = 1;
const STORE_NAME = 'fotos_especies';

const iconesMemoria = new Map<string, string>();
const pranchasMemoria = new Map<string, string>();
const fotosReaisMemoria = new Map<string, FotoRealFrutaCache>();

type ListenerAtualizacaoFotos = (mapa: Record<string, FotoRealFrutaCache>) => void;
const listenersFotos = new Set<ListenerAtualizacaoFotos>();

function notificarListenersFotos(): void {
  const snapshot: Record<string, FotoRealFrutaCache> = {};
  for (const [k, v] of fotosReaisMemoria.entries()) {
    snapshot[k] = v;
  }
  for (const fn of listenersFotos) {
    fn(snapshot);
  }
}

export function inscreverAtualizacaoFotosReais(fn: ListenerAtualizacaoFotos): () => void {
  listenersFotos.add(fn);
  return () => {
    listenersFotos.delete(fn);
  };
}

export function obterFotoRealEmMemoria(frutaId: string): FotoRealFrutaCache | null {
  return fotosReaisMemoria.get(frutaId) ?? null;
}

export function listarTodasFotosReaisEmMemoria(): Record<string, FotoRealFrutaCache> {
  const out: Record<string, FotoRealFrutaCache> = {};
  for (const [k, v] of fotosReaisMemoria.entries()) {
    out[k] = v;
  }
  return out;
}

function abrirBancoFotosOffline(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function carregarFotosSalvasOffline(): Promise<Record<string, FotoRealFrutaCache>> {
  const db = await abrirBancoFotosOffline();
  if (!db) return listarTodasFotosReaisEmMemoria();

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const rows = (req.result || []) as FotoRealFrutaCache[];
        for (const item of rows) {
          if (item && item.id && typeof item.dataUrl === 'string' && item.dataUrl.startsWith('data:image/')) {
            fotosReaisMemoria.set(item.id, item);
          }
        }
        notificarListenersFotos();
        resolve(listarTodasFotosReaisEmMemoria());
      };
      req.onerror = () => resolve(listarTodasFotosReaisEmMemoria());
    } catch {
      resolve(listarTodasFotosReaisEmMemoria());
    }
  });
}

async function salvarFotosNoBancoOffline(novasFotos: FotoRealFrutaCache[]): Promise<void> {
  if (novasFotos.length === 0) return;
  for (const f of novasFotos) {
    fotosReaisMemoria.set(f.id, f);
  }
  notificarListenersFotos();

  const db = await abrirBancoFotosOffline();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      for (const item of novasFotos) {
        store.put(item);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

let sincronizacaoEmAndamento = false;

export async function sincronizarFotosCatalogoOffline(
  frutas: Fruit[],
  onProgresso?: (salvas: number, total: number) => void,
  forcarRevisaoPendentes = false
): Promise<Record<string, FotoRealFrutaCache>> {
  await carregarFotosSalvasOffline();
  const total = frutas.length;
  onProgresso?.(fotosReaisMemoria.size, total);

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return listarTodasFotosReaisEmMemoria();
  }

  if (sincronizacaoEmAndamento && !forcarRevisaoPendentes) {
    return listarTodasFotosReaisEmMemoria();
  }

  const pendentes = frutas.filter((f) => !fotosReaisMemoria.has(f.id));
  if (pendentes.length === 0) {
    onProgresso?.(fotosReaisMemoria.size, total);
    return listarTodasFotosReaisEmMemoria();
  }

  sincronizacaoEmAndamento = true;
  try {
    const tamanhoLote = 6;
    for (let i = 0; i < pendentes.length; i += tamanhoLote) {
      if (typeof navigator !== 'undefined' && !navigator.onLine) break;
      const lote = pendentes.slice(i, i + tamanhoLote);
      try {
        const resp = await fetch('/api/fruits/photos-batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: lote.map((f) => ({
              id: f.id,
              name: f.name,
              scientific: f.scientific
            }))
          })
        });
        if (resp.ok) {
          const json = (await resp.json()) as { photos?: FotoRealFrutaCache[] };
          if (Array.isArray(json.photos) && json.photos.length > 0) {
            await salvarFotosNoBancoOffline(json.photos);
          }
        }
      } catch {
        // Continua silenciosamente caso a conexão oscile durante o lote
      }
      onProgresso?.(fotosReaisMemoria.size, total);
    }
  } finally {
    sincronizacaoEmAndamento = false;
  }

  return listarTodasFotosReaisEmMemoria();
}

interface PaletaCromaticaFruta {
  principal: string;
  secundaria: string;
  sombra: string;
  brilho: string;
  folha: string;
  cabo: string;
}

function mapearTokenCorHex(
  token: string | undefined
): { base: string; clara: string; escura: string } {
  switch (token) {
    case 'red':
      return { base: '#dc2626', clara: '#f87171', escura: '#991b1b' };
    case 'pink-magenta':
      return { base: '#db2777', clara: '#f472b6', escura: '#9d174d' };
    case 'orange':
      return { base: '#ea580c', clara: '#fb923c', escura: '#9a3412' };
    case 'yellow':
      return { base: '#eab308', clara: '#fde047', escura: '#a16207' };
    case 'lime-green':
    case 'green':
      return { base: '#65a30d', clara: '#a3e635', escura: '#3f6212' };
    case 'dark-green':
      return { base: '#15803d', clara: '#4ade80', escura: '#14532d' };
    case 'purple-black':
      return { base: '#3b1c4a', clara: '#7e22ce', escura: '#1a0b24' };
    case 'brown':
      return { base: '#854d27', clara: '#b47445', escura: '#4e2a12' };
    case 'cream':
      return { base: '#e7dcc2', clara: '#faf5e8', escura: '#a89976' };
    case 'bicolor-red-green':
      return { base: '#dc2626', clara: '#84cc16', escura: '#15803d' };
    default:
      return { base: '#16a34a', clara: '#86efac', escura: '#14532d' };
  }
}

const PALETA_ESPECIFICA_POR_ID: Record<string, Partial<PaletaCromaticaFruta>> = {
  jabuticaba: { principal: '#230b36', brilho: '#6b21a8', sombra: '#0f0518' },
  grumixama: { principal: '#4a0d37', brilho: '#9d174d', sombra: '#1f0517' },
  'cereja-rio-grande': { principal: '#9f1239', brilho: '#fb7185', sombra: '#4c0519' },
  'camu-camu': { principal: '#be123c', secundaria: '#65a30d', brilho: '#fda4af', sombra: '#4c0519' },
  caja: { principal: '#f59e0b', brilho: '#fde047', sombra: '#b45309' },
  umbu: { principal: '#84cc16', secundaria: '#eab308', brilho: '#d9f99d', sombra: '#3f6212' },
  'umbu-caja': { principal: '#eab308', secundaria: '#84cc16', brilho: '#fef08a', sombra: '#854d0e' },
  seriguela: { principal: '#e11d48', secundaria: '#f59e0b', brilho: '#fb923c', sombra: '#881337' },
  murici: { principal: '#facc15', brilho: '#fef9c3', sombra: '#a16207' },
  mangaba: { principal: '#eab308', secundaria: '#e11d48', brilho: '#fef08a', sombra: '#9a3412' },
  araca: { principal: '#ca8a04', secundaria: '#dc2626', brilho: '#fde047', sombra: '#713f12' },
  bacuri: { principal: '#d97706', secundaria: '#78350f', brilho: '#fde047', sombra: '#78350f' },
  cambuca: { principal: '#ea580c', secundaria: '#facc15', brilho: '#fdba74', sombra: '#9a3412' },
  sapoti: { principal: '#92400e', brilho: '#d97706', sombra: '#451a03' },
  jenipapo: { principal: '#a68966', brilho: '#d6c4aa', sombra: '#5c4934' },
  cupuaçu: { principal: '#6b3a19', brilho: '#9a582b', sombra: '#3b1d09' },
  cacau: { principal: '#c2410c', secundaria: '#eab308', brilho: '#fb923c', sombra: '#7c2d12' },
  buriti: { principal: '#9a3412', brilho: '#ea580c', sombra: '#431407' },
  biriba: { principal: '#facc15', brilho: '#fef08a', sombra: '#854d0e' },
  graviola: { principal: '#166534', brilho: '#4ade80', sombra: '#052e16' },
  pinha: { principal: '#65a30d', brilho: '#bef264', sombra: '#365314' },
  'fruta-conde': { principal: '#22c55e', brilho: '#86efac', sombra: '#15803d' },
  jaca: { principal: '#65830d', brilho: '#bef264', sombra: '#3f4f07' },
  laranja: { principal: '#f97316', brilho: '#fdba74', sombra: '#c2410c' },
  tangerina: { principal: '#ea580c', brilho: '#fb923c', sombra: '#9a3412' },
  limao: { principal: '#16a34a', brilho: '#86efac', sombra: '#14532d' },
  maracuja: { principal: '#eab308', brilho: '#fef08a', sombra: '#a16207' },
  'melão': { principal: '#facc15', brilho: '#fef9c3', sombra: '#ca8a04' },
  maca: { principal: '#dc2626', brilho: '#fca5a5', sombra: '#7f1d1d' },
  manga: { principal: '#dc2626', secundaria: '#65a30d', brilho: '#f59e0b', sombra: '#15803d' },
  mamao: { principal: '#f97316', secundaria: '#65a30d', brilho: '#fde047', sombra: '#9a3412' },
  goiaba: { principal: '#65a30d', secundaria: '#f43f5e', brilho: '#bef264', sombra: '#365314' },
  figo: { principal: '#581c87', brilho: '#a855f7', sombra: '#2e1065' },
  jambo: { principal: '#be123c', brilho: '#fb7185', sombra: '#4c0519' },
  bacaba: { principal: '#3b0764', brilho: '#7e22ce', sombra: '#1e0536' },
  acai: { principal: '#1e102e', brilho: '#581c87', sombra: '#09040f' }
};

function obterPaletaFruta(fruta: Fruit, variedade?: VarietyPostharvestSpec | null): PaletaCromaticaFruta {
  const corVar = variedade?.colorProfile;
  const primariaToken =
    corVar === 'bicolor-red-green'
      ? 'red'
      : corVar || fruta.visualSignature.primaryColors[0] || 'lime-green';
  const secundariaToken =
    corVar === 'bicolor-red-green'
      ? 'lime-green'
      : fruta.visualSignature.primaryColors[1] || primariaToken;

  const p1 = mapearTokenCorHex(primariaToken);
  const p2 = mapearTokenCorHex(secundariaToken);

  const base: PaletaCromaticaFruta = {
    principal: p1.base,
    secundaria: p2.base,
    sombra: p1.escura,
    brilho: p1.clara,
    folha: '#15803d',
    cabo: '#713f12'
  };

  // Se estiver usando a cor padrão da espécie (ou variedade 0 compatível), refina com matiz botânico único da espécie
  const custom = PALETA_ESPECIFICA_POR_ID[fruta.id];
  if (custom && (!corVar || corVar === fruta.varietySpecs[0]?.colorProfile)) {
    return { ...base, ...custom };
  }
  return base;
}

function hashDeterministico(texto: string): number {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Desenha a anatomia botânica específica da espécie em um contexto 2D centrado em (0, 0)
 * com raio de escala normalizado `R`. Usado tanto para o ícone 18x18 px (supersampled 72x72)
 * quanto para a prancha botânica 4:3 de alta definição.
 */
function desenharMorfologiaEspecie(
  ctx: CanvasRenderingContext2D,
  fruta: Fruit,
  paleta: PaletaCromaticaFruta,
  R: number,
  modoIconeCompacto: boolean,
  alongamentoForcado?: 'globose' | 'oval' | 'elongated'
): void {
  const id = fruta.id;
  ctx.save();

  const gradCorpo = (rx: number, ry: number, bicolor = false) => {
    const g = bicolor
      ? ctx.createLinearGradient(-rx, -ry, rx, ry)
      : ctx.createRadialGradient(-rx * 0.32, -ry * 0.32, R * 0.08, 0, 0, Math.max(rx, ry) * 1.15);
    if (bicolor) {
      g.addColorStop(0, paleta.principal);
      g.addColorStop(0.5, paleta.brilho);
      g.addColorStop(1, paleta.secundaria);
    } else {
      g.addColorStop(0, paleta.brilho);
      g.addColorStop(0.58, paleta.principal);
      g.addColorStop(1, paleta.sombra);
    }
    return g;
  };

  if (id === 'banana') {
    ctx.lineCap = 'round';
    ctx.lineWidth = R * (modoIconeCompacto ? 0.56 : 0.48);
    ctx.strokeStyle = paleta.principal;
    ctx.beginPath();
    ctx.moveTo(-R * 0.78, R * 0.28);
    ctx.quadraticCurveTo(0, R * 0.86, R * 0.78, -R * 0.45);
    ctx.stroke();

    ctx.lineWidth = R * 0.14;
    ctx.strokeStyle = paleta.brilho;
    ctx.beginPath();
    ctx.moveTo(-R * 0.58, R * 0.25);
    ctx.quadraticCurveTo(0, R * 0.66, R * 0.62, -R * 0.32);
    ctx.stroke();

    ctx.fillStyle = paleta.folha;
    ctx.beginPath();
    ctx.arc(R * 0.8, -R * 0.48, R * 0.14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = paleta.cabo;
    ctx.beginPath();
    ctx.arc(-R * 0.82, R * 0.3, R * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (id === 'tamarindo') {
    ctx.lineCap = 'round';
    ctx.lineWidth = R * 0.46;
    ctx.strokeStyle = '#854d27';
    ctx.beginPath();
    ctx.moveTo(-R * 0.76, R * 0.2);
    ctx.bezierCurveTo(-R * 0.25, R * 0.72, R * 0.3, -R * 0.1, R * 0.76, -R * 0.38);
    ctx.stroke();
    ctx.fillStyle = '#a16207';
    ctx.beginPath();
    ctx.arc(-R * 0.2, R * 0.34, R * 0.2, 0, Math.PI * 2);
    ctx.arc(R * 0.22, -R * 0.04, R * 0.19, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (id === 'abacaxi') {
    ctx.fillStyle = '#15803d';
    const pontas = [
      [-R * 0.42, -R * 0.82],
      [-R * 0.18, -R * 0.98],
      [0, -R * 1.04],
      [R * 0.18, -R * 0.98],
      [R * 0.42, -R * 0.82]
    ];
    for (const [px, py] of pontas) {
      ctx.beginPath();
      ctx.moveTo(-R * 0.2, -R * 0.32);
      ctx.lineTo(px, py);
      ctx.lineTo(R * 0.2, -R * 0.32);
      ctx.closePath();
      ctx.fill();
    }
    const rx = R * 0.62;
    const ry = R * 0.66;
    ctx.save();
    ctx.translate(0, R * 0.22);
    ctx.fillStyle = gradCorpo(rx, ry, true);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.clip();
    ctx.strokeStyle = 'rgba(120, 53, 15, 0.55)';
    ctx.lineWidth = modoIconeCompacto ? R * 0.08 : R * 0.045;
    const passo = modoIconeCompacto ? R * 0.38 : R * 0.26;
    for (let d = -R * 1.4; d <= R * 1.4; d += passo) {
      ctx.beginPath();
      ctx.moveTo(d - R, -R);
      ctx.lineTo(d + R, R);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(d + R, -R);
      ctx.lineTo(d - R, R);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
    return;
  }

  if (id === 'uva' || id === 'acai' || id === 'bacaba' || id === 'murici') {
    ctx.fillStyle = id === 'murici' ? '#78350f' : paleta.folha;
    ctx.beginPath();
    ctx.ellipse(0, -R * 0.76, R * 0.34, R * 0.14, -0.25, 0, Math.PI * 2);
    ctx.fill();

    const bagas =
      id === 'murici'
        ? [
            [-R * 0.34, -R * 0.12],
            [R * 0.34, -R * 0.12],
            [0, R * 0.34]
          ]
        : id === 'uva'
        ? [
            [-R * 0.36, -R * 0.34],
            [0, -R * 0.38],
            [R * 0.36, -R * 0.34],
            [-R * 0.22, R * 0.04],
            [R * 0.22, R * 0.04],
            [0, R * 0.42]
          ]
        : [
            [-R * 0.38, -R * 0.26],
            [R * 0.04, -R * 0.34],
            [R * 0.4, -R * 0.16],
            [-R * 0.24, R * 0.18],
            [R * 0.2, R * 0.22],
            [-R * 0.02, R * 0.54]
          ];
    const raioBaga =
      id === 'murici'
        ? R * 0.36
        : R * (modoIconeCompacto ? 0.31 : 0.28);
    for (const [bx, by] of bagas) {
      const gBaga = ctx.createRadialGradient(
        bx - raioBaga * 0.3,
        by - raioBaga * 0.3,
        raioBaga * 0.1,
        bx,
        by,
        raioBaga
      );
      gBaga.addColorStop(0, paleta.brilho);
      gBaga.addColorStop(0.65, paleta.principal);
      gBaga.addColorStop(1, paleta.sombra);
      ctx.fillStyle = gBaga;
      ctx.beginPath();
      ctx.arc(bx, by, raioBaga, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (id === 'morango') {
    ctx.fillStyle = gradCorpo(R * 0.72, R * 0.8);
    ctx.beginPath();
    ctx.moveTo(0, R * 0.86);
    ctx.bezierCurveTo(-R * 0.86, R * 0.28, -R * 0.78, -R * 0.62, 0, -R * 0.48);
    ctx.bezierCurveTo(R * 0.78, -R * 0.62, R * 0.86, R * 0.28, 0, R * 0.86);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fde047';
    const sementes = [
      [-R * 0.32, -R * 0.16],
      [0, -R * 0.12],
      [R * 0.32, -R * 0.16],
      [-R * 0.22, R * 0.2],
      [R * 0.22, R * 0.2],
      [0, R * 0.48]
    ];
    for (const [sx, sy] of sementes) {
      ctx.beginPath();
      ctx.arc(sx, sy, R * (modoIconeCompacto ? 0.065 : 0.045), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.ellipse(0, -R * 0.56, R * 0.52, R * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (id === 'caju') {
    ctx.fillStyle = '#57534e';
    ctx.beginPath();
    ctx.ellipse(0, -R * 0.66, R * 0.32, R * 0.2, 0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = gradCorpo(R * 0.68, R * 0.72, true);
    ctx.beginPath();
    ctx.moveTo(-R * 0.34, -R * 0.5);
    ctx.bezierCurveTo(-R * 0.74, R * 0.08, -R * 0.68, R * 0.82, 0, R * 0.84);
    ctx.bezierCurveTo(R * 0.68, R * 0.82, R * 0.74, R * 0.08, R * 0.34, -R * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  if (id === 'carambola') {
    ctx.fillStyle = gradCorpo(R * 0.85, R * 0.85);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? R * 0.88 : R * 0.42;
      const x = Math.cos(ang) * rad;
      const y = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a16207';
    ctx.lineWidth = R * 0.06;
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (id === 'pitanga' || id === 'acerola') {
    const gomos = id === 'pitanga' ? [-0.46, -0.22, 0, 0.22, 0.46] : [-0.28, 0, 0.28];
    for (const gx of gomos) {
      ctx.fillStyle = Math.abs(gx) > 0.3 ? paleta.sombra : paleta.principal;
      ctx.beginPath();
      ctx.ellipse(gx * R, R * 0.08, R * (id === 'pitanga' ? 0.34 : 0.46), R * 0.64, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = paleta.brilho;
    ctx.beginPath();
    ctx.ellipse(-R * 0.12, -R * 0.14, R * 0.14, R * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = paleta.folha;
    ctx.beginPath();
    ctx.ellipse(0, -R * 0.62, R * 0.26, R * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (id === 'pitaya') {
    ctx.fillStyle = paleta.principal;
    ctx.beginPath();
    ctx.ellipse(0, R * 0.06, R * 0.64, R * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();

    const escamas = [
      [-R * 0.48, -R * 0.24],
      [0, -R * 0.42],
      [R * 0.48, -R * 0.24],
      [-R * 0.38, R * 0.24],
      [R * 0.38, R * 0.24],
      [0, R * 0.08]
    ];
    for (const [ex, ey] of escamas) {
      ctx.fillStyle = '#84cc16';
      ctx.beginPath();
      ctx.moveTo(ex - R * 0.14, ey + R * 0.12);
      ctx.lineTo(ex + R * 0.14, ey + R * 0.12);
      ctx.lineTo(ex, ey - R * 0.24);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (id === 'melancia') {
    const rx = R * 0.84;
    const ry = R * 0.72;
    ctx.save();
    ctx.fillStyle = '#16a34a';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.clip();
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = R * 0.16;
    for (const sx of [-0.52, -0.18, 0.18, 0.52]) {
      ctx.beginPath();
      ctx.moveTo(sx * R, -R);
      ctx.quadraticCurveTo(sx * R * 1.25, 0, sx * R, R);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
    return;
  }

  if (id === 'cambuci' || id === 'cambuca') {
    ctx.fillStyle = gradCorpo(R * 0.88, R * 0.58);
    ctx.beginPath();
    if (id === 'cambuci') {
      ctx.moveTo(0, -R * 0.66);
      ctx.quadraticCurveTo(R * 0.96, -R * 0.08, R * 0.88, 0);
      ctx.quadraticCurveTo(R * 0.96, R * 0.08, 0, R * 0.66);
      ctx.quadraticCurveTo(-R * 0.96, R * 0.08, -R * 0.88, 0);
      ctx.quadraticCurveTo(-R * 0.96, -R * 0.08, 0, -R * 0.66);
    } else {
      ctx.ellipse(0, R * 0.06, R * 0.84, R * 0.66, 0, 0, Math.PI * 2);
    }
    ctx.closePath();
    ctx.fill();

    if (id === 'cambuca') {
      ctx.strokeStyle = 'rgba(124, 45, 18, 0.45)';
      ctx.lineWidth = R * 0.07;
      ctx.beginPath();
      ctx.moveTo(-R * 0.78, R * 0.08);
      ctx.quadraticCurveTo(0, R * 0.24, R * 0.78, R * 0.08);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (id === 'pequi') {
    ctx.fillStyle = '#4d7c0f';
    ctx.beginPath();
    ctx.arc(0, R * 0.04, R * 0.78, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.ellipse(-R * 0.14, R * 0.08, R * 0.34, R * 0.28, -0.2, 0, Math.PI * 2);
    ctx.ellipse(R * 0.22, R * 0.06, R * 0.28, R * 0.24, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (id === 'roma') {
    ctx.fillStyle = paleta.principal;
    ctx.beginPath();
    ctx.moveTo(-R * 0.26, -R * 0.52);
    ctx.lineTo(-R * 0.34, -R * 0.88);
    ctx.lineTo(-R * 0.1, -R * 0.68);
    ctx.lineTo(0, -R * 0.92);
    ctx.lineTo(R * 0.1, -R * 0.68);
    ctx.lineTo(R * 0.34, -R * 0.88);
    ctx.lineTo(R * 0.26, -R * 0.52);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = gradCorpo(R * 0.74, R * 0.7);
    ctx.beginPath();
    ctx.ellipse(0, R * 0.12, R * 0.74, R * 0.68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (id === 'cacau') {
    // Fruto fusiforme sulcado típico do cacau
    ctx.fillStyle = gradCorpo(R * 0.86, R * 0.54, true);
    ctx.beginPath();
    ctx.moveTo(-R * 0.92, 0);
    ctx.quadraticCurveTo(0, -R * 0.78, R * 0.92, 0);
    ctx.quadraticCurveTo(0, R * 0.78, -R * 0.92, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(124, 45, 18, 0.5)';
    ctx.lineWidth = R * 0.055;
    for (const fy of [-0.28, 0, 0.28]) {
      ctx.beginPath();
      ctx.moveTo(-R * 0.78, 0);
      ctx.quadraticCurveTo(0, fy * R * 1.6, R * 0.78, 0);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  const targetRatio =
    alongamentoForcado === 'elongated'
      ? 1.56
      : alongamentoForcado === 'globose'
      ? 1.04
      : alongamentoForcado === 'oval'
      ? 1.28
      : fruta.visualSignature.aspectRatioTarget;

  const piriforme =
    id === 'pera' || id === 'abacate' || id === 'figo' || id === 'jambo';
  const usarBicolor =
    fruta.visualSignature.bicolorTendency >= 0.35 ||
    id === 'camu-camu' ||
    id === 'mangaba' ||
    id === 'goiaba';

  if (piriforme) {
    ctx.fillStyle = gradCorpo(R * 0.68, R * 0.82, usarBicolor);
    ctx.beginPath();
    ctx.moveTo(0, -R * 0.78);
    ctx.bezierCurveTo(R * 0.36, -R * 0.76, R * 0.42, -R * 0.24, R * 0.72, R * 0.22);
    ctx.bezierCurveTo(R * 0.82, R * 0.68, R * 0.44, R * 0.86, 0, R * 0.86);
    ctx.bezierCurveTo(-R * 0.44, R * 0.86, -R * 0.82, R * 0.68, -R * 0.72, R * 0.22);
    ctx.bezierCurveTo(-R * 0.42, -R * 0.24, -R * 0.36, -R * 0.76, 0, -R * 0.78);
    ctx.closePath();
    ctx.fill();
  } else {
    const horizontal =
      id === 'cupuaçu' || id === 'manga' || id === 'mamao' || id === 'melão' || id === 'tangerina';
    const rx =
      id === 'tangerina'
        ? R * 0.84
        : horizontal
        ? R * Math.min(0.88, 0.64 * Math.sqrt(targetRatio))
        : R * Math.max(0.54, 0.78 / Math.sqrt(Math.max(1, targetRatio * 0.85)));
    const ry =
      id === 'tangerina'
        ? R * 0.64
        : horizontal
        ? R * Math.max(0.52, 0.74 / Math.sqrt(Math.max(1, targetRatio * 0.85)))
        : R * Math.min(0.86, 0.68 * Math.sqrt(targetRatio));

    ctx.save();
    if (id === 'manga') ctx.rotate(-0.22);
    ctx.fillStyle = gradCorpo(rx, ry, usarBicolor);
    ctx.beginPath();
    ctx.ellipse(0, R * 0.06, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    if (fruta.visualSignature.surfaceTexture === 'rough' || id === 'buriti') {
      ctx.clip();
      const passo = modoIconeCompacto ? R * 0.34 : R * 0.22;
      ctx.strokeStyle = id === 'buriti' ? 'rgba(67, 20, 7, 0.55)' : 'rgba(20, 40, 20, 0.36)';
      ctx.lineWidth = modoIconeCompacto ? R * 0.07 : R * 0.045;
      for (let gy = -ry; gy <= ry; gy += passo) {
        for (let gx = -rx; gx <= rx; gx += passo) {
          ctx.beginPath();
          ctx.arc(gx + ((gy / passo) % 2) * (passo * 0.4), gy + R * 0.06, passo * 0.45, 0, Math.PI);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // Detalhes anatômicos distintivos de espécies nativas (sépalas da grumixama, anel do jenipapo, pintas da mangaba)
  if (id === 'grumixama') {
    ctx.fillStyle = '#15803d';
    for (const sx of [-0.22, -0.07, 0.07, 0.22]) {
      ctx.beginPath();
      ctx.moveTo(sx * R, -R * 0.58);
      ctx.lineTo(sx * R * 1.35, -R * 0.9);
      ctx.lineTo((sx + 0.09) * R, -R * 0.58);
      ctx.closePath();
      ctx.fill();
    }
  } else if (id === 'jenipapo') {
    ctx.strokeStyle = '#5c4934';
    ctx.lineWidth = R * 0.09;
    ctx.beginPath();
    ctx.ellipse(0, R * 0.56, R * 0.2, R * 0.09, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (id === 'mangaba' && !modoIconeCompacto) {
    ctx.fillStyle = 'rgba(225, 29, 72, 0.45)';
    for (const [px, py] of [
      [-0.3, 0.1],
      [-0.1, 0.28],
      [0.24, 0.18],
      [0.12, -0.1]
    ]) {
      ctx.beginPath();
      ctx.arc(px * R, py * R, R * 0.07, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (fruta.visualSignature.glossiness === 'high') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.beginPath();
    ctx.ellipse(-R * 0.24, -R * 0.16, R * 0.2, R * 0.1, -0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  if (id === 'caqui') {
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.ellipse(0, -R * 0.62, R * 0.44, R * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'araca' || id === 'goiaba') {
    ctx.fillStyle = '#3f6212';
    ctx.beginPath();
    ctx.arc(0, R * 0.72, R * 0.12, 0, Math.PI * 2);
    ctx.fill();
  } else if (id !== 'coco' && id !== 'cupuaçu' && id !== 'jabuticaba' && id !== 'grumixama') {
    ctx.strokeStyle = paleta.cabo;
    ctx.lineWidth = R * (modoIconeCompacto ? 0.12 : 0.08);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -R * 0.62);
    ctx.quadraticCurveTo(R * 0.06, -R * 0.86, R * 0.16, -R * 0.9);
    ctx.stroke();

    ctx.fillStyle = paleta.folha;
    ctx.beginPath();
    ctx.ellipse(-R * 0.22, -R * 0.76, R * 0.24, R * 0.11, -0.35, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Gera a imagem de ícone botânico exclusiva da fruta para exibição em 18x18 px ao lado do nome no catálogo.
 * Renderizada em 72x72 px (4x supersampling) para máxima nitidez em telas Retina e celulares.
 */
export function obterIconeFrutaDataUrl(fruta: Fruit): string {
  const existente = iconesMemoria.get(fruta.id);
  if (existente) return existente;
  if (typeof document === 'undefined') return '';

  const canvas = document.createElement('canvas');
  canvas.width = 72;
  canvas.height = 72;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.clearRect(0, 0, 72, 72);

  ctx.fillStyle = '#f1f5f9';
  ctx.beginPath();
  ctx.roundRect(2, 2, 68, 68, 16);
  ctx.fill();

  const paleta = obterPaletaFruta(fruta);
  ctx.save();
  ctx.translate(36, 38);
  desenharMorfologiaEspecie(ctx, fruta, paleta, 27, true);
  ctx.restore();

  const dataUrl = canvas.toDataURL('image/png');
  iconesMemoria.set(fruta.id, dataUrl);
  return dataUrl;
}

/**
 * Gera prancha botânica 4:3 (480x360) determinística para a fruta e variedade selecionadas.
 * Serve como reserva offline imediata e como base calibrada para cultivares específicas.
 */
export function desenharPranchaBotanicaEmCanvas(
  fruta: Fruit,
  variedadeIdx = 0
): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const varSpec = fruta.varietySpecs[variedadeIdx] ?? fruta.varietySpecs[0] ?? null;
  const chave = `${fruta.id}::${varSpec?.name ?? 'padrao'}`;

  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const bgGrad = ctx.createRadialGradient(240, 170, 30, 240, 180, 290);
  bgGrad.addColorStop(0, '#ffffff');
  bgGrad.addColorStop(1, '#f1f5f9');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 480, 360);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.06)';
  ctx.beginPath();
  ctx.ellipse(240, 286, 116, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  const paleta = obterPaletaFruta(fruta, varSpec);
  const seed = hashDeterministico(chave);
  const leveAngulo = ((seed % 9) - 4) * 0.025;

  ctx.save();
  ctx.translate(240, 178);
  ctx.rotate(leveAngulo);
  desenharMorfologiaEspecie(ctx, fruta, paleta, 118, false, varSpec?.elongationHint);
  ctx.restore();

  return canvas;
}

export function obterPranchaBotanicaFruta(fruta: Fruit, variedadeIdx = 0): string {
  const varSpec = fruta.varietySpecs[variedadeIdx] ?? fruta.varietySpecs[0] ?? null;
  const chave = `${fruta.id}::${varSpec?.name ?? 'padrao'}`;
  const cache = pranchasMemoria.get(chave);
  if (cache) return cache;

  const canvas = desenharPranchaBotanicaEmCanvas(fruta, variedadeIdx);
  if (!canvas) return '';

  const url = canvas.toDataURL('image/png');
  pranchasMemoria.set(chave, url);
  return url;
}

/**
 * Retorna a melhor imagem de referência disponível no momento para a fruta:
 * 1) Foto real da espécie já salva no cache offline (IndexedDB / memória)
 * 2) Prancha botânica local 4:3 de alta definição (zero imagem quebrada mesmo sem rede)
 */
export function obterFotoReferenciaFruta(
  fruta: Fruit,
  variedadeIdx = 0
): { dataUrl: string; ehFotoRealApi: boolean; fonteTexto: string } {
  const fotoReal = fotosReaisMemoria.get(fruta.id);
  if (fotoReal && fotoReal.dataUrl) {
    return {
      dataUrl: fotoReal.dataUrl,
      ehFotoRealApi: true,
      fonteTexto: `Foto real salva offline · ${fotoReal.source}`
    };
  }
  return {
    dataUrl: obterPranchaBotanicaFruta(fruta, variedadeIdx),
    ehFotoRealApi: false,
    fonteTexto: 'Ilustração botânica local · Reserva offline imediata'
  };
}

function carregarImgAsync(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Falha ao decodificar imagem para composição.'));
    img.src = dataUrl;
  });
}

/**
 * Compõe uma imagem de teste realista (480x360) para qualquer fruta e variedade do catálogo
 * aplicando uma das 3 condições de inspeção pós-colheita:
 * - 'none': Casca íntegra e uniforme
 * - 'spots': Manchas escuras necróticas localizadas com halo suberizado
 * - 'wrinkle': Sulcos e vincos paralelos de enrugamento por perda hídrica
 */
export async function gerarImagemFrutaComCondicao(
  fruta: Fruit,
  variedadeIdx: number,
  condicao: CondicaoTesteCasca,
  preferirFotoRealSeDisponivel = true
): Promise<string> {
  const fotoReal = preferirFotoRealSeDisponivel ? fotosReaisMemoria.get(fruta.id) : null;
  const usarReal = Boolean(fotoReal && variedadeIdx === 0);
  const baseDataUrl = usarReal && fotoReal ? fotoReal.dataUrl : obterPranchaBotanicaFruta(fruta, variedadeIdx);

  const img = await carregarImgAsync(baseDataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  if (!ctx) return baseDataUrl;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 480, 360);

  const natW = img.naturalWidth || img.width || 480;
  const natH = img.naturalHeight || img.height || 360;
  const scale =
    natW === 480 && natH === 360
      ? 1
      : Math.min(448 / natW, 336 / natH);
  const drawW = Math.round(natW * scale);
  const drawH = Math.round(natH * scale);
  const dx = Math.round((480 - drawW) / 2);
  const dy = Math.round((360 - drawH) / 2);

  ctx.drawImage(img, 0, 0, natW, natH, dx, dy, drawW, drawH);

  if (condicao === 'none') {
    return canvas.toDataURL('image/png');
  }

  const cx = 240;
  const cy = 180;
  const rxZona = Math.max(62, Math.min(126, drawW * 0.28));
  const ryZona = Math.max(56, Math.min(108, drawH * 0.28));
  const seed = hashDeterministico(`${fruta.id}-${variedadeIdx}-${condicao}`);

  if (condicao === 'spots') {
    const offsets = [
      [-0.4, -0.26, 13],
      [0.34, -0.3, 11],
      [-0.1, -0.04, 14],
      [0.42, 0.14, 12],
      [-0.36, 0.26, 13],
      [0.08, 0.34, 13],
      [0.2, -0.1, 10]
    ];
    offsets.forEach(([ox, oy, baseRad], idx) => {
      const jitterX = (((seed >> (idx * 2)) & 7) - 3.5) * 2.0;
      const jitterY = (((seed >> (idx * 2 + 1)) & 7) - 3.5) * 2.0;
      const sx = cx + ox * rxZona + jitterX;
      const sy = cy + oy * ryZona + jitterY;
      const r = baseRad;

      const gHalo = ctx.createRadialGradient(sx, sy, r * 0.34, sx, sy, r * 1.48);
      gHalo.addColorStop(0, '#050307');
      gHalo.addColorStop(0.55, '#120a08');
      gHalo.addColorStop(0.8, 'rgba(217, 119, 6, 0.88)');
      gHalo.addColorStop(1, 'rgba(217, 119, 6, 0)');
      ctx.fillStyle = gHalo;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 1.48, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (condicao === 'wrinkle') {
    const imgData = ctx.getImageData(0, 0, 480, 360);
    const px = imgData.data;

    const xMin = Math.max(20, Math.round(cx - rxZona * 1.15));
    const xMax = Math.min(460, Math.round(cx + rxZona * 1.15));
    const yMin = Math.max(20, Math.round(cy - ryZona * 1.15));
    const yMax = Math.min(340, Math.round(cy + ryZona * 1.15));

    for (let y = yMin; y <= yMax; y++) {
      for (let x = xMin; x <= xMax; x++) {
        const nx = (x - cx) / (rxZona * 1.12);
        const ny = (y - cy) / (ryZona * 1.12);
        const dist2 = nx * nx + ny * ny;
        if (dist2 > 1.0) continue;

        const idx = (y * 480 + x) * 4;
        const r = px[idx];
        const g = px[idx + 1];
        const b = px[idx + 2];
        const lum = r * 0.299 + g * 0.587 + b * 0.114;
        const sat = Math.max(r, g, b) - Math.min(r, g, b);

        if (lum > 236 && sat < 18) continue;

        const envelope = Math.min(1, (1 - dist2) * 1.85);
        // Comprimento de onda ~11.4 px em 480x360 (~5.3 px em 224x224) para máxima nitidez visual e ressonância óptica
        const curvatura = Math.sin(x * 0.042) * 2.5;
        const onda = Math.sin((y + curvatura) * 0.55) * 48 * envelope;

        px[idx] = Math.max(0, Math.min(255, Math.round(r + onda)));
        px[idx + 1] = Math.max(0, Math.min(255, Math.round(g + onda)));
        px[idx + 2] = Math.max(0, Math.min(255, Math.round(b + onda)));
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  return canvas.toDataURL('image/png');
}

/**
 * Constrói as 3 frases diagnósticas completas em português claro para o painel de resultado.
 */
export function gerarFrasesDiagnosticoAnalise(params: {
  fruta: Fruit;
  variedade: VarietyPostharvestSpec | null;
  confiancaPct: number | null;
  condicaoEfetiva: string;
  modoManual: boolean;
}): FrasesDiagnosticoFruta {
  const { fruta, variedade, confiancaPct, condicaoEfetiva, modoManual } = params;
  const nomeVar = variedade ? variedade.name : fruta.varieties[0] || 'Comercial padrão';
  const tempAlvo = variedade ? variedade.tempC : fruta.tempIdeal;
  const urAlvo = variedade ? variedade.humidityPct : fruta.humidityIdeal;
  const prazoAlvo = variedade ? variedade.shelfLife : fruta.shelfLife;

  const trechoConfianca =
    !modoManual && confiancaPct !== null
      ? ` com ${confiancaPct.toFixed(1)}% de concordância óptica local`
      : ' selecionada para consulta pós-colheita';

  const fraseIdentificacao = `Fruta identificada: ${fruta.name} (${fruta.scientific}), perfil compatível com a variedade ${nomeVar}${trechoConfianca}.`;

  if (condicaoEfetiva === 'spots') {
    return {
      tituloStatus: 'Manchas escuras detectadas na casca',
      tomSemantico: 'critico',
      fraseIdentificacao,
      fraseCondicaoCasca:
        'Diagnóstico na imagem: foram localizados focos de manchas escuras na superfície da casca, padrão compatível com antracnose pós-colheita, batida mecânica no transporte ou dano inicial por frio.',
      fraseManejoRecomendado: `Conduta imediata: separe agora as unidades manchadas para evitar contaminação do lote e armazene apenas os frutos sadios em ${tempAlvo} com umidade de ${urAlvo} (vida útil esperada: ${prazoAlvo}).`
    };
  }

  if (condicaoEfetiva === 'wrinkle') {
    return {
      tituloStatus: 'Enrugamento e perda hídrica na casca',
      tomSemantico: 'alerta',
      fraseIdentificacao,
      fraseCondicaoCasca:
        'Diagnóstico na imagem: foram identificados sulcos e vincos de enrugamento na epiderme, indicando perda de água fresca acima de 5% por baixa umidade do ar ou ventilação direta excessiva.',
      fraseManejoRecomendado: `Conduta imediata: priorize a comercialização rápida deste lote, reduza o vento direto sobre as caixas e ajuste o ambiente para ${urAlvo} de umidade relativa e temperatura de ${tempAlvo} (referência sadia: ${prazoAlvo}).`
    };
  }

  if (condicaoEfetiva === 'mold') {
    return {
      tituloStatus: 'Deterioração microbiológica / mofo registrado',
      tomSemantico: 'critico',
      fraseIdentificacao,
      fraseCondicaoCasca:
        'Diagnóstico registrado: presença de bolor, fermentação ou exsudação ativa na superfície, indicando comprometimento sanitário integral da unidade.',
      fraseManejoRecomendado: `Conduta imediata: descarte imediatamente o fruto inteiro, higienize a embalagem e mantenha as unidades íntegras remanescentes sob ${tempAlvo} e ${urAlvo}.`
    };
  }

  if (condicaoEfetiva === 'soft' || condicaoEfetiva === 'crack') {
    return {
      tituloStatus:
        condicaoEfetiva === 'soft'
          ? 'Amolecimento localizado registrado'
          : 'Rachadura ou corte epidérmico registrado',
      tomSemantico: 'alerta',
      fraseIdentificacao,
      fraseCondicaoCasca:
        condicaoEfetiva === 'soft'
          ? 'Diagnóstico registrado: perda localizada de firmeza ou área afundada na polpa, sinal de impacto físico ou sobrematuração acelerada.'
          : 'Diagnóstico registrado: rompimento físico da casca por fenda ou corte, abrindo porta para perda rápida de água e entrada de fungos.',
      fraseManejoRecomendado: `Conduta imediata: retire os frutos lesionados do armazenamento prolongado e conserve o lote íntegro em ${tempAlvo} com ${urAlvo} de umidade (${prazoAlvo}).`
    };
  }

  return {
    tituloStatus: 'Casca íntegra e uniforme na leitura óptica',
    tomSemantico: 'integro',
    fraseIdentificacao,
    fraseCondicaoCasca:
      'Diagnóstico na imagem: epiderme íntegra, coloração característica preservada e ausência de manchas escuras necróticas ou vincos de enrugamento aparente.',
    fraseManejoRecomendado: `Conduta imediata: lote apto para conservação refrigerada entre ${tempAlvo} sob ${urAlvo} de umidade relativa, alcançando prazo estimado de ${prazoAlvo}.`
  };
}

/**
 * Gera em Canvas uma versão visualmente anotada da foto analisada ("Resultado da análise nas imagens"),
 * demarcando sobre a própria fruta o estado da casca detectado e o resumo óptico.
 */
export async function gerarImagemResultadoAnotada(params: {
  imagemDataUrl: string;
  fruta: Fruit;
  variedade: VarietyPostharvestSpec | null;
  confiancaPct: number | null;
  condicaoEfetiva: string;
}): Promise<string> {
  const { imagemDataUrl, fruta, variedade, confiancaPct, condicaoEfetiva } = params;
  const img = await carregarImgAsync(imagemDataUrl);

  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');
  if (!ctx) return imagemDataUrl;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 480, 360);

  const natW = img.naturalWidth || img.width || 480;
  const natH = img.naturalHeight || img.height || 360;
  const scale = Math.min(440 / natW, 272 / natH);
  const drawW = Math.round(natW * scale);
  const drawH = Math.round(natH * scale);
  const dx = Math.round((480 - drawW) / 2);
  const dy = Math.round(44 + (268 - drawH) / 2);

  ctx.drawImage(img, 0, 0, natW, natH, dx, dy, drawW, drawH);

  const subX = Math.max(30, dx + Math.round(drawW * 0.14));
  const subY = Math.max(50, dy + Math.round(drawH * 0.14));
  const subW = Math.max(60, Math.round(drawW * 0.72));
  const subH = Math.max(60, Math.round(drawH * 0.72));

  if (condicaoEfetiva === 'spots' || condicaoEfetiva === 'mold') {
    const data = ctx.getImageData(subX, subY, subW, subH).data;
    const candidatos: Array<{ x: number; y: number; score: number }> = [];
    const passo = 12;
    for (let y = 10; y < subH - 10; y += passo) {
      for (let x = 10; x < subW - 10; x += passo) {
        const i = (y * subW + x) * 4;
        const lumC = data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11;
        const iR = (y * subW + Math.min(subW - 1, x + 9)) * 4;
        const iL = (y * subW + Math.max(0, x - 9)) * 4;
        const lumViz =
          (data[iR] * 0.3 + data[iR + 1] * 0.59 + data[iR + 2] * 0.11 +
            data[iL] * 0.3 + data[iL + 1] * 0.59 + data[iL + 2] * 0.11) *
          0.5;
        const haloQuente = Math.max(data[iR] - data[iR + 2], data[iL] - data[iL + 2]);
        if (lumC < 65 && (lumViz - lumC > 14 || haloQuente > 35)) {
          candidatos.push({
            x: subX + x,
            y: subY + y,
            score: Math.max(0, lumViz - lumC) + haloQuente * 0.5 + (80 - lumC) * 0.4
          });
        }
      }
    }
    candidatos.sort((a, b) => b.score - a.score);

    const escolhidos: Array<{ x: number; y: number }> = [];
    for (const c of candidatos) {
      if (escolhidos.length >= 4) break;
      if (escolhidos.every((e) => Math.hypot(e.x - c.x, e.y - c.y) > 36)) {
        escolhidos.push({ x: c.x, y: c.y });
      }
    }
    if (escolhidos.length === 0) {
      escolhidos.push(
        { x: Math.round(dx + drawW * 0.42), y: Math.round(dy + drawH * 0.44) },
        { x: Math.round(dx + drawW * 0.6), y: Math.round(dy + drawH * 0.56) }
      );
    }

    escolhidos.forEach((pt, idx) => {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 19, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 19, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(pt.x + 14, pt.y - 14, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(idx + 1), pt.x + 14, pt.y - 13.5);
    });
  } else if (condicaoEfetiva === 'wrinkle' || condicaoEfetiva === 'soft' || condicaoEfetiva === 'crack') {
    const midX = Math.round(dx + drawW * 0.5);
    const midY = Math.round(dy + drawH * 0.5);
    const wArc = Math.min(82, Math.round(drawW * 0.24));

    for (const offsetY of [-26, 0, 26]) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(midX - wArc, midY + offsetY);
      ctx.quadraticCurveTo(midX, midY + offsetY + 12, midX + wArc, midY + offsetY);
      ctx.stroke();

      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(midX - wArc, midY + offsetY);
      ctx.quadraticCurveTo(midX, midY + offsetY + 12, midX + wArc, midY + offsetY);
      ctx.stroke();
    }
  } else {
    const padX = Math.max(24, dx + 14);
    const padY = Math.max(50, dy + 10);
    const boxW = Math.min(432, drawW - 28);
    const boxH = Math.min(250, drawH - 20);
    const x2 = padX + Math.max(80, boxW);
    const y2 = padY + Math.max(80, boxH);
    const tam = 22;

    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';

    const cantos = [
      [padX, padY + tam, padX, padY, padX + tam, padY],
      [x2 - tam, padY, x2, padY, x2, padY + tam],
      [padX, y2 - tam, padX, y2, padX + tam, y2],
      [x2 - tam, y2, x2, y2, x2, y2 - tam]
    ];
    for (const [ax, ay, bx, by, cx2, cy2] of cantos) {
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.lineTo(cx2, cy2);
      ctx.stroke();
    }
  }

  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.fillRect(0, 0, 480, 40);

  const nomeCultivar = variedade ? ` · ${variedade.name}` : '';
  const txtConf = confiancaPct !== null ? `${confiancaPct.toFixed(1)}%` : 'Ficha ativa';
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${fruta.name}${nomeCultivar}`, 14, 20);

  ctx.fillStyle = '#6ee7b7';
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(txtConf, 466, 20);

  const corBarra =
    condicaoEfetiva === 'spots' || condicaoEfetiva === 'mold'
      ? '#991b1b'
      : condicaoEfetiva === 'wrinkle' || condicaoEfetiva === 'soft' || condicaoEfetiva === 'crack'
      ? '#92400e'
      : '#065f46';

  const textoBarra =
    condicaoEfetiva === 'spots'
      ? 'MANCHAS ESCURAS DETECTADAS · SEPARAR DO LOTE SADIO'
      : condicaoEfetiva === 'wrinkle'
      ? 'ENRUGAMENTO NA CASCA · ELEVAR UMIDADE RELATIVA (% UR)'
      : condicaoEfetiva === 'mold'
      ? 'BOLOR / DETERIORAÇÃO ATIVA · DESCARTE IMEDIATO'
      : condicaoEfetiva === 'soft' || condicaoEfetiva === 'crack'
      ? 'DANO FÍSICO NA CASCA · NÃO ESTOCAR COM LOTE ÍNTEGRO'
      : `CASCA ÍNTEGRA · CONSERVAR EM ${(variedade ? variedade.tempC : fruta.tempIdeal).slice(0, 26)}`;

  ctx.fillStyle = corBarra;
  ctx.fillRect(0, 318, 480, 42);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(textoBarra, 240, 339);

  return canvas.toDataURL('image/jpeg', 0.92);
}
