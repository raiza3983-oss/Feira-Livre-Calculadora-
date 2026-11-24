import React, { useState, useEffect, useRef } from 'react';
import { Camera, Save, History, Trash2, CheckCircle2, X, Eye, AlertTriangle, CheckSquare, Square, Pencil } from 'lucide-react';
import { CURSO_DB, buscarTermoCurso, pesquisarCurso } from '../cursoDatabase';

const traduzirTermoCurso = (termo: string) => buscarTermoCurso(termo)?.significado || termo;
const obterResumoCurso = () => ({ nome: CURSO_DB.nome, buscarTermoCurso, pesquisarCurso, traduzirTermoCurso });

interface RegistroMarinho {
  id: number;
  estrutura: string;
  tamanho: string;
  tipoEstrutura: string;
  especie: string;
  outraEspecie?: string;
  ph: string;
  tecnicas: string[];
  outraTecnica?: string;
  natureza: string[];
  contexto: string;
  imagem: string;
  imagemDataUrl?: string;
  data: string;
}

const TECNICAS_LIMPEZA = [
  'Filtragem',
  'Renovável',
  'Raspagem',
  'Produto de limpar água de tanque',
  'Outro',
];

const NATUREZAS = [
  'Praia',
  'Rio',
  'Lagoa',
  'Mar',
  'Outro',
];

const ESPECIES = [
  'Peixe',
  'Crustáceo',
  'Mariscos',
  'Outro',
];

function comprimirImagemParaDataUrl(arquivo: File, maxDim = 960): Promise<string> {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onerror = () => reject(new Error('Não foi possível ler o arquivo de imagem.'));
    leitor.onload = () => {
      const dataUrlOriginal = typeof leitor.result === 'string' ? leitor.result : '';
      if (!dataUrlOriginal) {
        reject(new Error('Arquivo de imagem inválido.'));
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(dataUrlOriginal);
      img.onload = () => {
        try {
          const largura = img.naturalWidth || img.width;
          const altura = img.naturalHeight || img.height;
          if (!largura || !altura) {
            resolve(dataUrlOriginal);
            return;
          }

          const escala = Math.min(1, maxDim / Math.max(largura, altura));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(largura * escala));
          canvas.height = Math.max(1, Math.round(altura * escala));
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(dataUrlOriginal);
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } catch {
          resolve(dataUrlOriginal);
        }
      };
      img.src = dataUrlOriginal;
    };
    leitor.readAsDataURL(arquivo);
  });
}

export const IdentificarMarinha: React.FC = () => {
  const resumoCurso = obterResumoCurso();
  const [estrutura, setEstrutura] = useState('');
  const [tamanho, setTamanho] = useState('');
  const [tipoEstrutura, setTipoEstrutura] = useState('');
  const [especie, setEspecie] = useState('');
  const [outraEspecie, setOutraEspecie] = useState('');
  const [ph, setPh] = useState('');

  const [tecnicas, setTecnicas] = useState<string[]>([]);
  const [natureza, setNatureza] = useState<string[]>([]);

  const [contexto, setContexto] = useState('');
  const [imagem, setImagem] = useState('');
  const [imagemPreview, setImagemPreview] = useState('');
  const [imagemErro, setImagemErro] = useState('');
  const [imagemAmpliada, setImagemAmpliada] = useState<{ src: string; nome: string } | null>(null);

  const [historico, setHistorico] = useState<RegistroMarinho[]>(() => {
    try {
      const salvo = localStorage.getItem('historico_marinha');
      if (salvo) {
        const parsed = JSON.parse(salvo);
        return Array.isArray(parsed) ? parsed : [];
      }
      return [];
    } catch {
      return [];
    }
  });
  const [mostrarHistorico, setMostrarHistorico] = useState(false);
  const [salvoFeedback, setSalvoFeedback] = useState<'create' | 'update' | null>(null);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  // GET: carregar histórico do servidor e sincronizar com armazenamento local
  useEffect(() => {
    let ativo = true;
    const carregarHistorico = async () => {
      try {
        const resp = await fetch('/api/marinha/historico');
        if (!resp.ok) return;
        const payload = await resp.json() as { registros?: RegistroMarinho[] };
        const remotos = Array.isArray(payload?.registros) ? payload.registros : [];
        if (!ativo || remotos.length === 0) return;

        setHistorico((atuais) => {
          const porId = new Map<number, RegistroMarinho>();
          for (const item of remotos) porId.set(item.id, item);
          for (const item of atuais) {
            if (!porId.has(item.id)) porId.set(item.id, item);
          }
          return Array.from(porId.values()).sort((a, b) => b.id - a.id);
        });
      } catch {
        // Segue usando o armazenamento local quando offline
      }
    };
    carregarHistorico();
    return () => {
      ativo = false;
    };
  }, []);

  // Salvar histórico no armazenamento local
  useEffect(() => {
    try {
      localStorage.setItem('historico_marinha', JSON.stringify(historico));
    } catch {
      // Ignora erro de cota de armazenamento local
    }
  }, [historico]);

  // Selecionar técnicas (permite marcar ou desmarcar livremente)
  const marcarTecnica = (opcao: string) => {
    if (tecnicas.includes(opcao)) {
      setTecnicas(tecnicas.filter((item) => item !== opcao));
    } else {
      setTecnicas([...tecnicas, opcao]);
    }
  };

  const marcarTodasTecnicas = () => {
    setTecnicas([...TECNICAS_LIMPEZA]);
  };

  const desmarcarTodasTecnicas = () => {
    setTecnicas([]);
  };

  // Selecionar natureza (permite marcar ou desmarcar livremente)
  const marcarNatureza = (opcao: string) => {
    if (natureza.includes(opcao)) {
      setNatureza(natureza.filter((item) => item !== opcao));
    } else {
      setNatureza([...natureza, opcao]);
    }
  };

  const marcarTodasNaturezas = () => {
    setNatureza([...NATUREZAS]);
  };

  const desmarcarTodasNaturezas = () => {
    setNatureza([]);
  };

  // Selecionar e visualizar imagem do aparelho na página
  const selecionarImagem = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const arquivo = e.target.files?.[0];
    if (!arquivo) return;

    if (!arquivo.type.startsWith('image/')) {
      setImagemErro('Selecione um arquivo de imagem válido (JPG, PNG ou WebP).');
      return;
    }

    setImagemErro('');
    setImagem(arquivo.name);

    try {
      const dataUrl = await comprimirImagemParaDataUrl(arquivo);
      setImagemPreview(dataUrl);
    } catch {
      setImagemErro('Não foi possível carregar a visualização da imagem selecionada.');
      setImagemPreview('');
    }
  };

  const limparImagemSelecionada = () => {
    setImagem('');
    setImagemPreview('');
    setImagemErro('');
  };

  const limparFormulario = () => {
    setEstrutura('');
    setTamanho('');
    setTipoEstrutura('');
    setEspecie('');
    setOutraEspecie('');
    setPh('');
    setTecnicas([]);
    setNatureza([]);
    setContexto('');
    setImagem('');
    setImagemPreview('');
    setImagemErro('');
    setEditandoId(null);
  };

  // POST (criar) / PUT (atualizar) registro
  const salvarRegistro = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editandoId !== null) {
      const registroExistente = historico.find((r) => r.id === editandoId);
      const registroAtualizado: RegistroMarinho = {
        id: editandoId,
        estrutura,
        tamanho,
        tipoEstrutura,
        especie,
        outraEspecie: outraEspecie || undefined,
        ph,
        tecnicas,
        natureza,
        contexto,
        imagem,
        imagemDataUrl: imagemPreview || undefined,
        data: registroExistente?.data || new Date().toLocaleString('pt-BR'),
      };

      setHistorico((prev) =>
        prev.map((item) => (item.id === editandoId ? registroAtualizado : item))
      );

      try {
        await fetch(`/api/marinha/historico/${editandoId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(registroAtualizado),
        });
      } catch {
        // Mantém atualizado localmente caso offline
      }

      limparFormulario();
      setSalvoFeedback('update');
      setTimeout(() => setSalvoFeedback(null), 3500);
      return;
    }

    const novoRegistro: RegistroMarinho = {
      id: Date.now(),
      estrutura,
      tamanho,
      tipoEstrutura,
      especie,
      outraEspecie: outraEspecie || undefined,
      ph,
      tecnicas,
      natureza,
      contexto,
      imagem,
      imagemDataUrl: imagemPreview || undefined,
      data: new Date().toLocaleString('pt-BR'),
    };

    setHistorico((prev) => [novoRegistro, ...prev]);

    try {
      await fetch('/api/marinha/historico', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(novoRegistro),
      });
    } catch {
      // Mantém salvo localmente caso offline
    }

    limparFormulario();
    setSalvoFeedback('create');
    setTimeout(() => setSalvoFeedback(null), 3500);
  };

  // Preparar registro para edição (PUT)
  const editarRegistro = (registro: RegistroMarinho) => {
    setEditandoId(registro.id);
    setEstrutura(registro.estrutura || '');
    setTamanho(registro.tamanho || '');
    setTipoEstrutura(registro.tipoEstrutura || '');
    setEspecie(registro.especie || '');
    setOutraEspecie(registro.outraEspecie || '');
    setPh(registro.ph || '');
    setTecnicas(Array.isArray(registro.tecnicas) ? registro.tecnicas : []);
    setNatureza(Array.isArray(registro.natureza) ? registro.natureza : []);
    setContexto(registro.contexto || '');
    setImagem(registro.imagem || '');
    setImagemPreview(registro.imagemDataUrl || '');
    setImagemErro('');
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // DELETE: excluir registro
  const apagarRegistro = async (id: number) => {
    setHistorico((prev) => prev.filter((registro) => registro.id !== id));
    if (editandoId === id) {
      limparFormulario();
    }
    try {
      await fetch(`/api/marinha/historico/${id}`, {
        method: 'DELETE',
      });
    } catch {
      // Mantém remoção local caso offline
    }
  };

  const todasTecnicasMarcadas = tecnicas.length === TECNICAS_LIMPEZA.length;
  const todasNaturezasMarcadas = natureza.length === NATUREZAS.length;

  return (
    <div className="space-y-5" data-curso={resumoCurso.nome}>
      {/* FORMULÁRIO */}
      <form
        ref={formRef}
        onSubmit={salvarRegistro}
        data-curso-termo={editandoId !== null ? resumoCurso.traduzirTermoCurso('update') : resumoCurso.traduzirTermoCurso('save')}
        className="rounded-3xl border border-sky-300 bg-gradient-to-br from-slate-950 via-blue-950 to-cyan-900 p-5 sm:p-7 text-white shadow-xl space-y-5"
      >
        <h2 className="text-xl font-black">
          Registro Marinho
        </h2>

        {/* ESTRUTURA */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold mb-2">
              Estrutura
            </label>

            <input
              value={estrutura}
              onChange={(e) => setEstrutura(e.target.value)}
              placeholder="Qual a estrutura usada?"
              className="w-full rounded-xl p-3 bg-white text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div>
            <label className="block text-sm font-bold mb-2">
              Tamanho da estrutura
            </label>

            <input
              value={tamanho}
              onChange={(e) => setTamanho(e.target.value)}
              placeholder="Ex.: 5 metros ou 1000 litros"
              className="w-full rounded-xl p-3 bg-white text-slate-900 placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* QUAL É A ESTRUTURA */}
        <div>
          <label className="block text-sm font-bold mb-2">
            Qual é a estrutura?
          </label>

          <input
            value={tipoEstrutura}
            onChange={(e) => setTipoEstrutura(e.target.value)}
            placeholder="Descreva a estrutura"
            className="w-full rounded-xl p-3 bg-white text-slate-900 placeholder:text-slate-400"
          />
        </div>

        {/* ID */}
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-bold text-white mb-2">
              ID — Espécie marinha
            </label>

            <select
              value={especie}
              onChange={(e) => setEspecie(e.target.value)}
              className="w-full rounded-xl p-3 bg-white text-slate-900"
            >
              <option value="">Selecione</option>

              {ESPECIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div data-curso-termo={resumoCurso.traduzirTermoCurso('name')}>
            <label className="block text-sm font-bold text-white mb-2">
              Outro — Especifique a espécie marinha ({resumoCurso.traduzirTermoCurso('background')})
            </label>

            <textarea
              value={outraEspecie}
              onChange={(e) => setOutraEspecie(e.target.value)}
              placeholder="Explicações da espécie marinha (ex.: Camarão, Lagosta, Ostra, características...)"
              rows={4}
              className="w-full rounded-xl p-3 bg-white text-slate-900 placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* COLUNA RENOVADA DE QUANTIDADE DA CRIAÇÃO DE ESPÉCIES + TÉCNICA USADA PRA LIMPEZA D'ÁGUA OU NATUREZA */}
        <div className="rounded-2xl bg-white/10 border border-sky-300/30 p-4 sm:p-5 space-y-5">
          <div>
            <label className="block text-sm font-bold mb-2">
              Quantidade da Criação de Espécies
            </label>

            <input
              type="text"
              value={ph}
              onChange={(e) => setPh(e.target.value)}
              placeholder="Ex.: 500 unidades ou 200 kg"
              className="w-full rounded-xl p-3 bg-white text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* TÉCNICA USADA — LIMPEZA D'ÁGUA */}
            <div className="rounded-2xl bg-white/10 border border-white/20 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-black">
                  Técnica usada — Limpeza D'água
                </h3>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={todasTecnicasMarcadas ? desmarcarTodasTecnicas : marcarTodasTecnicas}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/15 hover:bg-white/25 px-2.5 py-1 text-xs font-bold text-white cursor-pointer transition-colors"
                  >
                    {todasTecnicasMarcadas ? <Square size={13} /> : <CheckSquare size={13} />}
                    <div>{todasTecnicasMarcadas ? 'Desmarcar todas' : 'Marcar todas'}</div>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {TECNICAS_LIMPEZA.map((opcao) => (
                  <label
                    key={opcao}
                    className="flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 p-3 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={tecnicas.includes(opcao)}
                      onChange={() => marcarTecnica(opcao)}
                    />

                    {opcao}
                  </label>
                ))}
              </div>
            </div>

            {/* NATUREZA */}
            <div className="rounded-2xl bg-white/10 border border-white/20 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-black">
                  Natureza
                </h3>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={todasNaturezasMarcadas ? desmarcarTodasNaturezas : marcarTodasNaturezas}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/15 hover:bg-white/25 px-2.5 py-1 text-xs font-bold text-white cursor-pointer transition-colors"
                  >
                    {todasNaturezasMarcadas ? <Square size={13} /> : <CheckSquare size={13} />}
                    <div>{todasNaturezasMarcadas ? 'Desmarcar todas' : 'Marcar todas'}</div>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {NATUREZAS.map((opcao) => (
                  <label
                    key={opcao}
                    className="flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 p-3 cursor-pointer transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={natureza.includes(opcao)}
                      onChange={() => marcarNatureza(opcao)}
                    />

                    {opcao}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* CONTEXTO PARA "OUTRA" TÉCNICA USADA OU "OUTRA" NATUREZA */}
          <div data-curso-termo={resumoCurso.traduzirTermoCurso('background')}>
            <label className="block text-sm font-bold text-white mb-2">
              Contexto — "Outra" técnica usada ou "Outra" natureza ({resumoCurso.traduzirTermoCurso('background')})
            </label>

            <textarea
              value={contexto}
              onChange={(e) => setContexto(e.target.value)}
              placeholder='Insira aqui os detalhes de "Outra" técnica usada ou "Outra" natureza...'
              rows={4}
              className="w-full rounded-xl p-3 bg-white text-slate-900 placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* IMAGEM DO APARELHO */}
        <div className="rounded-2xl bg-white/10 border border-white/20 p-4 space-y-3">
          <h3 className="font-black">
            Imagem ({resumoCurso.traduzirTermoCurso('image')})
          </h3>

          <label className="flex items-center justify-center gap-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 p-3 font-black cursor-pointer transition-colors">
            <Camera size={18} />

            Selecionar imagem do aparelho

            <input
              type="file"
              accept="image/*"
              onChange={selecionarImagem}
              className="hidden"
            />
          </label>

          {imagemErro && (
            <div className="rounded-xl bg-amber-500/20 border border-amber-300/50 text-amber-100 p-3 text-xs font-semibold flex items-center gap-2">
              <AlertTriangle size={16} />
              <div>{imagemErro}</div>
            </div>
          )}

          {imagem && (
            <p className="text-sm text-yellow-200">
              Arquivo selecionado: {imagem}
            </p>
          )}

          {imagemPreview && (
            <div className="rounded-2xl bg-slate-950/60 border border-white/20 p-3 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-sky-200">
                  Visualização da imagem inserida
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setImagemAmpliada({
                        src: imagemPreview,
                        nome: imagem || 'Imagem selecionada',
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-transparent border border-white/30 hover:bg-white/15 px-2.5 py-1 text-xs font-bold text-white cursor-pointer transition-colors"
                  >
                    <Eye size={14} />
                    <div>Ampliar</div>
                  </button>
                  <button
                    type="button"
                    onClick={limparImagemSelecionada}
                    className="inline-flex items-center gap-1 rounded-lg bg-red-500/30 hover:bg-red-500/50 px-2.5 py-1 text-xs font-bold text-white cursor-pointer transition-colors"
                  >
                    <X size={14} />
                    <div>Remover</div>
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setImagemAmpliada({
                    src: imagemPreview,
                    nome: imagem || 'Imagem selecionada',
                  })
                }
                className="block w-full rounded-xl overflow-hidden bg-white/95 p-2 cursor-pointer"
              >
                <img
                  src={imagemPreview}
                  alt={imagem || 'Imagem inserida'}
                  className="w-full max-h-72 object-contain mx-auto rounded-lg"
                />
              </button>
            </div>
          )}
        </div>

        {salvoFeedback && (
          <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-100 px-4 py-3 text-sm font-bold flex items-center gap-2">
            <CheckCircle2 size={18} />
            <div>
              {salvoFeedback === 'update'
                ? 'Registro atualizado no histórico com sucesso!'
                : 'Registro salvo no histórico com sucesso!'}
            </div>
          </div>
        )}

        {/* SALVAR / ATUALIZAR */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="submit"
            data-curso-termo={editandoId !== null ? resumoCurso.traduzirTermoCurso('update') : resumoCurso.traduzirTermoCurso('save')}
            className="flex-1 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 p-4 font-black flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            <Save size={20} />

            {editandoId !== null ? 'Atualizar no Histórico' : 'Salvar no Histórico'}
          </button>

          {editandoId !== null && (
            <button
              type="button"
              onClick={limparFormulario}
              className="rounded-xl bg-white/15 hover:bg-white/25 text-white px-5 py-4 font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <X size={18} />
              Cancelar
            </button>
          )}
        </div>
      </form>

      {/* HISTÓRICO */}
      <section
        className="rounded-3xl bg-white border p-5 shadow-sm space-y-4"
        data-curso-termo={resumoCurso.traduzirTermoCurso('load')}
      >
        <button
          type="button"
          onClick={() => setMostrarHistorico(!mostrarHistorico)}
          className="w-full flex items-center justify-between text-slate-900 cursor-pointer"
        >
          <h2 className="text-xl font-black flex items-center gap-2">
            <History size={20} />

            Histórico ({historico.length})
          </h2>

          <p>
            {mostrarHistorico ? 'Ocultar' : 'Mostrar'}
          </p>
        </button>

        {mostrarHistorico && (
          <div className="space-y-4">
            {historico.map((registro) => (
              <article
                key={registro.id}
                className="rounded-2xl border border-slate-200 p-4 space-y-3 text-slate-800"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div>
                    <strong>Estrutura:</strong> {registro.estrutura || '—'}
                  </div>

                  <div>
                    <strong>Tamanho da estrutura:</strong> {registro.tamanho || '—'}
                  </div>

                  <div className="md:col-span-2">
                    <strong>Qual é a estrutura?</strong> {registro.tipoEstrutura || '—'}
                  </div>

                  <div>
                    <strong>ID — Espécie marinha:</strong> {registro.especie || '—'}
                  </div>

                  <div>
                    <strong>Outro — Especifique a espécie marinha:</strong> {registro.outraEspecie || '—'}
                  </div>

                  <div>
                    <strong>Quantidade da Criação de Espécies:</strong> {registro.ph || '—'}
                  </div>

                  <div>
                    <strong>Técnica usada — Limpeza D'água:</strong> {(registro.tecnicas ?? []).join(', ') || '—'}
                  </div>

                  <div>
                    <strong>Natureza:</strong> {(registro.natureza ?? []).join(', ') || '—'}
                  </div>

                  <div className="md:col-span-2">
                    <strong>Contexto — "Outra" técnica usada ou "Outra" natureza:</strong> {registro.contexto || '—'}
                  </div>

                  <div className="md:col-span-2">
                    <strong>Imagem:</strong> {registro.imagem || '—'}
                  </div>
                </div>

                {registro.imagemDataUrl && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setImagemAmpliada({
                          src: registro.imagemDataUrl as string,
                          nome: registro.imagem || 'Imagem',
                        })
                      }
                      className="block w-full sm:w-auto rounded-xl border border-slate-200 bg-slate-50 p-2 hover:border-sky-400 transition-colors cursor-pointer"
                    >
                      <img
                        src={registro.imagemDataUrl}
                        alt={registro.imagem || 'Imagem'}
                        className="max-h-56 w-full sm:w-72 object-contain rounded-lg"
                      />
                    </button>
                  </div>
                )}

                <p className="text-xs text-slate-500">
                  {registro.data}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => editarRegistro(registro)}
                    data-curso-termo={resumoCurso.traduzirTermoCurso('update')}
                    className="flex items-center gap-1.5 text-sky-700 hover:text-sky-800 font-bold cursor-pointer"
                  >
                    <Pencil size={16} />

                    Editar
                  </button>

                  <button
                    type="button"
                    onClick={() => apagarRegistro(registro.id)}
                    data-curso-termo={resumoCurso.traduzirTermoCurso('delete')}
                    className="flex items-center gap-1.5 text-red-600 hover:text-red-700 font-bold cursor-pointer"
                  >
                    <Trash2 size={16} />

                    Excluir
                  </button>
                </div>
              </article>
            ))}

            {historico.length === 0 && (
              <p className="text-center text-slate-500 py-6">
                Nenhum registro salvo.
              </p>
            )}
          </div>
        )}
      </section>

      {/* MODAL PARA VISUALIZAR IMAGEM AMPLIADA */}
      {imagemAmpliada && (
        <div
          className="fixed inset-0 z-50 bg-transparent flex items-center justify-center p-4"
          onClick={() => setImagemAmpliada(null)}
        >
          <div
            className="bg-transparent rounded-2xl max-w-2xl w-full p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-950/65 backdrop-blur-sm px-3 py-2 text-white">
              <div className="text-sm font-bold truncate">
                {imagemAmpliada.nome}
              </div>
              <button
                type="button"
                onClick={() => setImagemAmpliada(null)}
                className="p-1.5 rounded-lg hover:bg-white/15 text-white cursor-pointer"
                aria-label="Fechar"
              >
                <X size={18} />
              </button>
            </div>
            <div className="bg-transparent rounded-xl p-2 flex items-center justify-center">
              <img
                src={imagemAmpliada.src}
                alt={imagemAmpliada.nome}
                className="max-h-[70vh] max-w-full object-contain rounded-lg shadow-2xl"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
