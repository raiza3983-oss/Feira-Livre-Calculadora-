import React, { useState, useEffect } from 'react';
import { Tag, CheckCircle, Copy, Save, Pencil, Trash2, X, Check } from 'lucide-react';
import {
  ProdutoArmazenagemBase,
  ProdutoArmazenagemMetadata
} from './ArmazenagemProdutoEtiqueta';
import { buscarTermoCurso } from '../cursoDatabase';

export interface EtiquetaArmazenagemSalva {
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

interface ArmazenagemEtiquetaFinalProps {
  products: ProdutoArmazenagemBase[];
  productsSmartMetadata: Record<string, ProdutoArmazenagemMetadata>;
  selectedProductId: string;
  onConcluirCicloProduto?: () => void;
  editandoEtiquetaId?: string;
  onEditarEtiqueta?: (etq: EtiquetaArmazenagemSalva) => void;
  onCancelarEdicaoEtiqueta?: () => void;
  obterCodigoFLProduto: (prod: ProdutoArmazenagemBase) => string;
  formatUnitLabel: (val: number, unitId: string) => string;
  formatCategoryDisplay: (cat?: string | null) => string;
  nfEmitenteDoc?: string;
  nfEmitenteDocTipo?: string;
  nfEmitenteNome?: string;
  // Dados atuais da página Armazenagem
  quantidadeArmazenagem: string;
  dataValidadeArmazenagem: string;
  tipoVendaArmazenagem: string[];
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

const ETIQUETAS_ARMAZENAGEM_KEY = 'armazenagem_etiquetas_geradas_v1';
const API_ARMAZENAGEM_ETIQUETAS = '/api/armazenagem/etiquetas';
const traduzir = (termo: string) => buscarTermoCurso(termo)?.significado || termo;

function lerEtiquetasArmazenagem(): EtiquetaArmazenagemSalva[] {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return [];
  try {
    const bruto = localStorage.getItem(ETIQUETAS_ARMAZENAGEM_KEY);
    if (!bruto) return [];
    const parsed = JSON.parse(bruto);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function ArmazenagemEtiquetaFinal({
  products,
  productsSmartMetadata,
  selectedProductId,
  onConcluirCicloProduto,
  editandoEtiquetaId,
  onEditarEtiqueta,
  onCancelarEdicaoEtiqueta,
  obterCodigoFLProduto,
  formatUnitLabel,
  formatCategoryDisplay,
  nfEmitenteDoc,
  nfEmitenteDocTipo,
  nfEmitenteNome,
  quantidadeArmazenagem,
  dataValidadeArmazenagem,
  tipoVendaArmazenagem,
  produtoPerda,
  quantidadePerda,
  valorPerda,
  produtoRefrigeracao,
  temperaturaRefrigeracao,
  produtoFabricado,
  quantidadeProduzida,
  notaFiscalProducao,
  notaFiscalFL,
  atencaoRefrigeracao,
  atencaoEstoque,
  atencaoValidade
}: ArmazenagemEtiquetaFinalProps) {
  const [etiquetasSalvas, setEtiquetasSalvas] = useState<EtiquetaArmazenagemSalva[]>(() =>
    lerEtiquetasArmazenagem()
  );
  const [feedbackSalva, setFeedbackSalva] = useState<string>('');
  const [feedbackExclusao, setFeedbackExclusao] = useState<string>('');
  const [confirmandoExclusaoId, setConfirmandoExclusaoId] = useState<string | null>(null);
  const [copiada, setCopiada] = useState<boolean>(false);
  const [salvando, setSalvando] = useState<boolean>(false);
  const [dataHoraAtual, setDataHoraAtual] = useState<string>(() =>
    new Date().toLocaleString('pt-BR')
  );

  // GET: carrega etiquetas de armazenagem salvas no servidor e sincroniza com o aparelho
  useEffect(() => {
    let ativo = true;
    const carregarEtiquetasServidor = async () => {
      try {
        const resp = await fetch(API_ARMAZENAGEM_ETIQUETAS, { method: 'GET' });
        if (!resp.ok) return;
        const json = (await resp.json()) as { etiquetas?: EtiquetaArmazenagemSalva[] };
        if (!ativo || !Array.isArray(json?.etiquetas)) return;
        const locais = lerEtiquetasArmazenagem();
        const mapa = new Map<string, EtiquetaArmazenagemSalva>();
        for (const item of json.etiquetas) {
          if (item && item.id) mapa.set(item.id, item);
        }
        for (const item of locais) {
          if (item && item.id && !mapa.has(item.id)) mapa.set(item.id, item);
        }
        const mescladas = Array.from(mapa.values());
        setEtiquetasSalvas(mescladas);
        try {
          localStorage.setItem(ETIQUETAS_ARMAZENAGEM_KEY, JSON.stringify(mescladas));
        } catch {
          // ignora erro de quota
        }
      } catch {
        // segue com os dados locais do aparelho
      }
    };
    carregarEtiquetasServidor();
    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    setDataHoraAtual(new Date().toLocaleString('pt-BR'));
    const timer = setInterval(() => {
      setDataHoraAtual(new Date().toLocaleString('pt-BR'));
    }, 30000);
    return () => clearInterval(timer);
  }, [selectedProductId]);

  const produto = products.find((p) => p.id === selectedProductId) || null;
  const meta = selectedProductId ? productsSmartMetadata[selectedProductId] || {} : {};
  const semProduto = !produto;

  const isValorPreenchido = (val?: string | null): boolean => {
    if (!val) return false;
    const norm = String(val).trim();
    if (!norm) return false;
    const vazios = [
      'não informado',
      'não informada',
      'não cadastrado',
      'não cadastrada',
      'sem categoria',
      'sem data',
      'sem °c',
      'não selecionada',
      'nenhuma marcada',
      '-',
      '0',
      '0,00',
      '0.00'
    ];
    return !vazios.includes(norm.toLowerCase());
  };

  const codigoFL = produto ? obterCodigoFLProduto(produto) : '';
  const nomeProduto = produto?.name || '';

  const qty = Number(produto?.quantity || 0);
  const costPrice = Number(produto?.costPrice || 0);
  const totalDesembolso = costPrice * qty;
  const salePrice = Number(produto?.salePrice || 0);
  const weightVal = produto
    ? produto.salesMerchandiseQty !== undefined &&
      produto.salesMerchandiseQty !== null &&
      Number(produto.salesMerchandiseQty) > 0
      ? Number(produto.salesMerchandiseQty)
      : produto.weightPerUnit !== undefined &&
        produto.weightPerUnit !== null &&
        Number(produto.weightPerUnit) > 0
      ? Number(produto.weightPerUnit)
      : meta.peso !== undefined && meta.peso !== null && Number(meta.peso) > 0
      ? Number(meta.peso)
      : 0
    : 0;

  const quantidadeCadastroTexto =
    produto && qty > 0 ? `${qty} ${formatUnitLabel(qty, produto.unit)}` : '';
  const valorVendaTexto =
    produto && salePrice > 0
      ? `R$ ${salePrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
      : '';
  const desembolsoTexto =
    produto && costPrice > 0
      ? `R$ ${costPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}${
          qty > 0
            ? ` (Total R$ ${totalDesembolso.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})`
            : ''
        }`
      : '';
  const parseNumeroEtiqueta = (texto: string) => {
    const m = String(texto || '').replace(',', '.').match(/([0-9]+(?:\.[0-9]+)?)/);
    return m ? Number(m[1]) : 1;
  };
  const labelQuantidadeCadastro = qty > 1 ? 'Quantidades cadastradas' : 'Quantidade cadastrada';
  const labelMercadoriaVenda = weightVal > 1 ? 'Mercadorias de vendas' : 'Mercadoria de venda';
  const pesoMedidaTexto =
    produto && weightVal > 0 ? `${weightVal} ${formatUnitLabel(weightVal, produto.unit)}` : '';
  const empresaTexto = (
    produto?.empresaFornecedora ||
    meta.fornecedor ||
    meta.marca ||
    ''
  ).trim();
  const categoriaRaw = (produto?.segmento || meta.categoria || '').trim();
  const categoriaTexto = categoriaRaw ? formatCategoryDisplay(categoriaRaw) : '';
  const tamanhoTexto = (produto?.tamanho || '').trim();
  const etiquetaManualTexto = (produto?.etiquetaManual || meta.etiquetaManual || '').trim();
  const loteTexto = (produto?.loteManual || meta.loteManual || meta.lote || '').trim();
  const validadeEtiquetaTexto = (
    produto?.validadeData ||
    meta.validadeData ||
    meta.validade ||
    ''
  ).trim();
  const codigoBarrasTexto = (
    produto?.codigoBarras ||
    meta.codigoBarras ||
    meta.codigoGS1 ||
    ''
  ).trim();
  const tipoDocEmitente =
    nfEmitenteDocTipo && nfEmitenteDocTipo.trim().toLowerCase() !== 'doc'
      ? nfEmitenteDocTipo.trim()
      : 'Documento';
  const emitenteDocTexto =
    nfEmitenteNome || nfEmitenteDoc
      ? `${nfEmitenteNome || ''}${nfEmitenteNome && nfEmitenteDoc ? ' · ' : ''}${
          nfEmitenteDoc ? `${tipoDocEmitente}: ${nfEmitenteDoc}` : ''
        }`.trim()
      : '';

  const itensAtencao: string[] = [];
  if (atencaoRefrigeracao) itensAtencao.push('Refrigeração');
  if (atencaoEstoque) itensAtencao.push('Estoque');
  if (atencaoValidade) itensAtencao.push('Validade');

  const nfFLAtual = produto
    ? (notaFiscalProducao && notaFiscalProducao.trim()
        ? notaFiscalProducao.trim()
        : notaFiscalFL && notaFiscalFL.trim()
        ? notaFiscalFL.trim()
        : codigoFL)
    : '';

  const estoqueQtdLimpa = quantidadeArmazenagem.trim();
  const estoqueUnidadeTexto =
    produto && estoqueQtdLimpa
      ? `${estoqueQtdLimpa} ${formatUnitLabel(Number(estoqueQtdLimpa) || 1, produto.unit)}`
      : estoqueQtdLimpa;
  const estoqueValLimpa = dataValidadeArmazenagem.trim() || validadeEtiquetaTexto;
  const temEstoquePreenchido =
    isValorPreenchido(estoqueQtdLimpa) || Boolean(dataValidadeArmazenagem.trim());
  const temNegociacao = tipoVendaArmazenagem.length > 0;
  const perdaQtdLimpa = quantidadePerda.trim();
  const perdaUnidadeTexto =
    produto && isValorPreenchido(perdaQtdLimpa)
      ? `${perdaQtdLimpa} ${formatUnitLabel(Number(perdaQtdLimpa) || 1, produto.unit)}`
      : isValorPreenchido(perdaQtdLimpa)
      ? perdaQtdLimpa
      : '';
  const perdaValorLimpo = valorPerda.trim();
  const temPerdaPreenchida =
    isValorPreenchido(perdaQtdLimpa) || isValorPreenchido(perdaValorLimpo);
  const tempLimpa = temperaturaRefrigeracao.trim();
  const temRefrigeracaoPreenchida = Boolean(tempLimpa);
  const prodQtdLimpa = quantidadeProduzida.trim();
  const prodUnidadeTexto =
    produto && isValorPreenchido(prodQtdLimpa)
      ? `${prodQtdLimpa} ${formatUnitLabel(Number(prodQtdLimpa) || 1, produto.unit)}`
      : isValorPreenchido(prodQtdLimpa)
      ? prodQtdLimpa
      : '';
  const temManufaturaPreenchida =
    isValorPreenchido(prodQtdLimpa) || Boolean(notaFiscalProducao.trim()) || itensAtencao.length > 0;

  const temAlgumDadoProduto = Boolean(
    quantidadeCadastroTexto ||
      valorVendaTexto ||
      desembolsoTexto ||
      pesoMedidaTexto ||
      empresaTexto ||
      categoriaTexto ||
      tamanhoTexto ||
      etiquetaManualTexto ||
      loteTexto ||
      validadeEtiquetaTexto ||
      codigoBarrasTexto ||
      emitenteDocTexto
  );

  const temManufaturaLinha =
    isValorPreenchido(prodQtdLimpa) ||
    Boolean(notaFiscalProducao.trim()) ||
    Boolean(notaFiscalFL && notaFiscalFL.trim());

  const temAlgumDadoArmazenagem =
    temEstoquePreenchido ||
    temNegociacao ||
    temPerdaPreenchida ||
    temRefrigeracaoPreenchida ||
    temManufaturaPreenchida ||
    temManufaturaLinha;

  const salvarEtiquetaArmazenagem = async () => {
    if (!produto || salvando) return;

    setSalvando(true);
    const emEdicao = Boolean(editandoEtiquetaId);
    const etiquetaExistente = emEdicao
      ? etiquetasSalvas.find((e) => e.id === editandoEtiquetaId)
      : undefined;

    const payloadEtiqueta: EtiquetaArmazenagemSalva = {
      id: emEdicao ? editandoEtiquetaId! : `etq-arm-${Date.now()}`,
      criadaEm: etiquetaExistente?.criadaEm || new Date().toLocaleString('pt-BR'),
      atualizadaEm: emEdicao ? new Date().toLocaleString('pt-BR') : undefined,
      produtoId: produto.id,
      codigoFL,
      nomeProduto: produto.name,
      quantidadeCadastro: quantidadeCadastroTexto,
      valorVenda: valorVendaTexto,
      desembolso: desembolsoTexto,
      pesoMedida: pesoMedidaTexto,
      empresaFornecedora: empresaTexto,
      categoria: categoriaTexto,
      tamanho: tamanhoTexto,
      etiquetaManual: etiquetaManualTexto,
      lote: loteTexto,
      validadeEtiqueta: validadeEtiquetaTexto,
      codigoBarras: codigoBarrasTexto,
      emitenteDoc: emitenteDocTexto,
      estoqueArmazenadoQtd: isValorPreenchido(estoqueQtdLimpa) ? estoqueUnidadeTexto : '',
      estoqueValidade: estoqueValLimpa,
      tipoNegociacao: [...tipoVendaArmazenagem],
      produtoPerda: temPerdaPreenchida ? produto.name : '',
      quantidadePerda: temPerdaPreenchida ? perdaUnidadeTexto : '',
      valorPerda: temPerdaPreenchida ? perdaValorLimpo : '',
      produtoRefrigeracao: temRefrigeracaoPreenchida ? produto.name : '',
      temperaturaRefrigeracao: tempLimpa,
      produtoFabricado: produto.name,
      quantidadeProduzida: prodUnidadeTexto,
      notaFiscalProducao: nfFLAtual,
      notaFiscalFL: nfFLAtual,
      atencaoRefrigeracao,
      atencaoEstoque,
      atencaoValidade
    };

    let registroFinal = payloadEtiqueta;

    try {
      const resp = await fetch(
        emEdicao
          ? `${API_ARMAZENAGEM_ETIQUETAS}/${encodeURIComponent(editandoEtiquetaId!)}`
          : API_ARMAZENAGEM_ETIQUETAS,
        {
          method: emEdicao ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payloadEtiqueta)
        }
      );
      if (resp.ok) {
        const json = (await resp.json()) as { etiqueta?: EtiquetaArmazenagemSalva };
        if (json?.etiqueta) {
          registroFinal = json.etiqueta;
        }
      }
    } catch {
      // mantém salvamento local caso o servidor esteja offline
    }

    const atualizadas = emEdicao
      ? etiquetasSalvas.map((item) => (item.id === registroFinal.id ? registroFinal : item))
      : [registroFinal, ...etiquetasSalvas];

    setEtiquetasSalvas(atualizadas);
    try {
      localStorage.setItem(ETIQUETAS_ARMAZENAGEM_KEY, JSON.stringify(atualizadas));
    } catch {
      // ignora erro de quota
    }
    setFeedbackSalva(
      emEdicao
        ? `Etiqueta do produto "${produto.name}" atualizada (PUT)!`
        : `Etiqueta do produto "${produto.name}" salva! Os seletores foram liberados para adicionar outro produto.`
    );
    setTimeout(() => setFeedbackSalva(''), 4500);
    setSalvando(false);
    if (emEdicao && onCancelarEdicaoEtiqueta) {
      onCancelarEdicaoEtiqueta();
    }
    if (onConcluirCicloProduto) {
      onConcluirCicloProduto();
    }
  };

  // DELETE: exclui etiqueta salva no servidor e sincroniza com o aparelho
  const deletarEtiquetaServidor = async (id: string, nomeExcluido?: string) => {
    try {
      await fetch(`${API_ARMAZENAGEM_ETIQUETAS}/${encodeURIComponent(id)}`, {
        method: 'DELETE'
      });
    } catch {
      // ignora erro de rede e mantém exclusão local
    }
    const filtradas = etiquetasSalvas.filter((item) => item.id !== id);
    setEtiquetasSalvas(filtradas);
    try {
      localStorage.setItem(ETIQUETAS_ARMAZENAGEM_KEY, JSON.stringify(filtradas));
    } catch {
      // ignora erro de quota
    }
    setConfirmandoExclusaoId(null);
    if (editandoEtiquetaId === id) {
      onCancelarEdicaoEtiqueta?.();
      onConcluirCicloProduto?.();
    }
    setFeedbackExclusao(
      nomeExcluido
        ? `Produto salvo "${nomeExcluido}" excluído da etiqueta de armazenagem.`
        : 'Etiqueta salva excluída com sucesso.'
    );
    setTimeout(() => setFeedbackExclusao(''), 4000);
  };

  const copiarEtiqueta = async () => {
    if (!produto) return;
    const agoraCopia = new Date().toLocaleString('pt-BR');
    const linhas: string[] = [
      'ETIQUETA DE ARMAZENAGEM',
      `Produto: ${produto.name} · Código FL: ${codigoFL} · Data e hora: ${agoraCopia}`
    ];
    if (quantidadeCadastroTexto) linhas.push(`${labelQuantidadeCadastro}: ${quantidadeCadastroTexto}`);
    if (valorVendaTexto) linhas.push(`Valor de venda: ${valorVendaTexto}`);
    if (desembolsoTexto) linhas.push(`Custo: ${desembolsoTexto}`);
    if (pesoMedidaTexto) linhas.push(`${labelMercadoriaVenda}: ${pesoMedidaTexto}`);
    if (empresaTexto) linhas.push(`Empresa fornecedora: ${empresaTexto}`);
    if (categoriaTexto) linhas.push(`Categoria: ${categoriaTexto}`);
    if (tamanhoTexto) linhas.push(`Tamanho: ${tamanhoTexto}`);
    if (etiquetaManualTexto) linhas.push(`Etiqueta manual: ${etiquetaManualTexto}`);
    if (loteTexto) linhas.push(`Lote: ${loteTexto}`);
    if (validadeEtiquetaTexto) linhas.push(`Validade: ${validadeEtiquetaTexto}`);
    if (codigoBarrasTexto) linhas.push(`Código de barras: ${codigoBarrasTexto}`);
    if (emitenteDocTexto) linhas.push(`Emitente da Nota Fiscal: ${emitenteDocTexto}`);
    if (isValorPreenchido(estoqueQtdLimpa)) {
      linhas.push(`Estoque armazenado: ${estoqueUnidadeTexto}`);
    }
    if (dataValidadeArmazenagem.trim()) {
      linhas.push(`Validade do estoque: ${dataValidadeArmazenagem.trim()}`);
    }
    if (temNegociacao) linhas.push(`Tipo de negociação: ${tipoVendaArmazenagem.join(' / ')}`);
    if (isValorPreenchido(perdaQtdLimpa)) {
      linhas.push(`Perda de estoque: ${perdaUnidadeTexto}`);
    }
    if (isValorPreenchido(perdaValorLimpo)) {
      linhas.push(`Valor da perda: R$ ${perdaValorLimpo}`);
    }
    if (temRefrigeracaoPreenchida) linhas.push(`Refrigeração: ${tempLimpa} °C`);
    if (isValorPreenchido(prodQtdLimpa)) {
      linhas.push(`${parseNumeroEtiqueta(prodQtdLimpa) > 1 ? 'Quantidades produzidas' : 'Quantidade produzida'}: ${prodUnidadeTexto}`);
    }
    if (temManufaturaLinha && nfFLAtual) {
      linhas.push(`Nota Fiscal FL: ${nfFLAtual}`);
    }
    if (itensAtencao.length > 0) linhas.push(`Produtos com atenção: ${itensAtencao.join(', ')}`);

    try {
      await navigator.clipboard.writeText(linhas.join('\n'));
      setCopiada(true);
      setTimeout(() => setCopiada(false), 2500);
    } catch {
      // ignora se clipboard não estiver disponível
    }
  };

  return (
    <div
      className="bg-white rounded-3xl border border-slate-200 p-5 md:p-6 space-y-5"
      data-curso-termo={`${traduzir('save')} / ${traduzir('setItem')}`}
    >
      {/* Cabeçalho da etiqueta final */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Tag size={20} />
          </div>
          <div>
            <h3 className="font-black text-slate-900 text-lg">
              Etiqueta da Página de Armazenagem (1 produto por etiqueta)
            </h3>
            <p className="text-xs text-slate-500">
              Exibe apenas os dados preenchidos e salvos do produto selecionado em Estoque armazenado, lado a lado e sem abreviações.
            </p>
          </div>
        </div>
      </div>

      {/* Corpo da Etiqueta Consolidada */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 md:p-5 space-y-4">
        {semProduto ? (
          <div className="rounded-xl bg-amber-50 border border-amber-200 text-amber-900 px-3.5 py-2.5 text-xs font-bold">
            Bloqueado sem produto: selecione 1 produto salvo em Estoque armazenado para visualizar e salvar os dados preenchidos.
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <p className="text-[11px] font-bold text-indigo-600 block">
                  Etiqueta de Armazenagem (1 produto)
                </p>
                <h4 className="text-base font-black text-slate-900">{nomeProduto}</h4>
              </div>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono tabular-nums text-xs text-right">
                <div>
                  <label data-curso-termo={traduzir('label')} className="inline text-slate-500">Código FL: </label>
                  <strong className="text-indigo-700">{codigoFL}</strong>
                </div>
                <div>
                  <label data-curso-termo={traduzir('label')} className="inline text-slate-500">Data e hora: </label>
                  <strong className="text-slate-800">{dataHoraAtual}</strong>
                </div>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              {/* 1. Dados salvos do Produto e Etiqueta (lado a lado, nomes completos) */}
              {temAlgumDadoProduto && (
                <div className="space-y-1.5">
                  <div className="font-bold text-slate-700">Dados salvos do Produto e Etiqueta</div>
                  <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1.5 text-[11px] text-slate-600">
                    {quantidadeCadastroTexto && (
                      <div>
                        <label data-curso-termo={traduzir('label')} className="inline">{labelQuantidadeCadastro}: </label>
                        <strong className="text-slate-900 font-mono tabular-nums">
                          {quantidadeCadastroTexto}
                        </strong>
                      </div>
                    )}
                    {valorVendaTexto && (
                      <div>
                        <label data-curso-termo={traduzir('label')} className="inline">Valor de venda: </label>
                        <strong className="text-emerald-700 font-mono tabular-nums">
                          {valorVendaTexto}
                        </strong>
                      </div>
                    )}
                    {desembolsoTexto && (
                      <div>
                        <label data-curso-termo={traduzir('label')} className="inline">Custo: </label>
                        <strong className="text-slate-900 font-mono tabular-nums">
                          {desembolsoTexto}
                        </strong>
                      </div>
                    )}
                    {pesoMedidaTexto && (
                      <div>
                        <label data-curso-termo={traduzir('label')} className="inline">{labelMercadoriaVenda}: </label>
                        <strong className="text-slate-900 font-mono tabular-nums">
                          {pesoMedidaTexto}
                        </strong>
                      </div>
                    )}
                    {empresaTexto && (
                      <div>
                        <label data-curso-termo={traduzir('label')} className="inline">Empresa fornecedora: </label>
                        <strong className="text-slate-900">{empresaTexto}</strong>
                      </div>
                    )}
                    {categoriaTexto && (
                      <div>
                        <label data-curso-termo={traduzir('label')} className="inline">Categoria: </label>
                        <strong className="text-slate-900">{categoriaTexto}</strong>
                      </div>
                    )}
                    {tamanhoTexto && (
                      <div>
                        <label data-curso-termo={traduzir('label')} className="inline">Tamanho: </label>
                        <strong className="text-slate-900">{tamanhoTexto}</strong>
                      </div>
                    )}
                    {etiquetaManualTexto && (
                      <div>
                        <label data-curso-termo={traduzir('label')} className="inline">Etiqueta manual: </label>
                        <strong className="text-slate-900 font-mono">{etiquetaManualTexto}</strong>
                      </div>
                    )}
                    {loteTexto && (
                      <div>
                        <label data-curso-termo={traduzir('label')} className="inline">Lote: </label>
                        <strong className="text-slate-900 font-mono">{loteTexto}</strong>
                      </div>
                    )}
                    {validadeEtiquetaTexto && (
                      <div>
                        <label data-curso-termo={traduzir('label')} className="inline">Validade: </label>
                        <strong className="text-slate-900 font-mono tabular-nums">
                          {validadeEtiquetaTexto}
                        </strong>
                      </div>
                    )}
                    {codigoBarrasTexto && (
                      <div>
                        <label data-curso-termo={traduzir('label')} className="inline">Código de barras: </label>
                        <strong className="text-slate-900 font-mono tabular-nums">
                          {codigoBarrasTexto}
                        </strong>
                      </div>
                    )}
                    {emitenteDocTexto && (
                      <div>
                        <label data-curso-termo={traduzir('label')} className="inline">Emitente da Nota Fiscal: </label>
                        <strong className="text-slate-900 font-mono">{emitenteDocTexto}</strong>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 2. Registros preenchidos na Página Armazenagem (lado a lado, nomes completos) */}
              {temAlgumDadoArmazenagem && (
                <div
                  className={`${
                    temAlgumDadoProduto ? 'pt-3 border-t border-slate-200 ' : ''
                  }space-y-1.5`}
                >
                  <div className="font-bold text-slate-700">Dados preenchidos na Armazenagem</div>
                  <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1.5 text-[11px] text-slate-600">
                    {isValorPreenchido(estoqueQtdLimpa) && (
                      <div>
                        <label data-curso-termo={traduzir('label')} className="inline">Estoque armazenado: </label>
                        <strong className="text-slate-900 font-mono tabular-nums">
                          {estoqueUnidadeTexto}
                        </strong>
                      </div>
                    )}
                    {dataValidadeArmazenagem.trim() && (
                      <div>
                        <label data-curso-termo={traduzir('label')} className="inline">Validade do estoque: </label>
                        <strong className="text-slate-900 font-mono tabular-nums">
                          {dataValidadeArmazenagem.trim()}
                        </strong>
                      </div>
                    )}
                    {temNegociacao && (
                      <div>
                        <label data-curso-termo={traduzir('label')} className="inline">Tipo de negociação: </label>
                        <strong className="text-slate-900">
                          {tipoVendaArmazenagem.join(' / ')}
                        </strong>
                      </div>
                    )}
                    {isValorPreenchido(perdaQtdLimpa) && (
                      <div>
                        <label data-curso-termo={traduzir('label')} className="inline">Perda de estoque: </label>
                        <strong className="text-rose-700 font-mono tabular-nums">
                          {perdaUnidadeTexto}
                        </strong>
                      </div>
                    )}
                    {isValorPreenchido(perdaValorLimpo) && (
                      <div>
                        <label data-curso-termo={traduzir('label')} className="inline">Valor da perda: </label>
                        <strong className="text-rose-700 font-mono tabular-nums">
                          R$ {perdaValorLimpo}
                        </strong>
                      </div>
                    )}
                    {temRefrigeracaoPreenchida && (
                      <div>
                        <label data-curso-termo={traduzir('label')} className="inline">Refrigeração: </label>
                        <strong className="text-sky-700 font-mono tabular-nums">
                          {tempLimpa} °C
                        </strong>
                      </div>
                    )}
                    {isValorPreenchido(prodQtdLimpa) && (
                      <div>
                        <label data-curso-termo={traduzir('label')} className="inline">
                          {parseNumeroEtiqueta(prodQtdLimpa) > 1 ? 'Quantidades produzidas: ' : 'Quantidade produzida: '}
                        </label>
                        <strong className="text-slate-900 font-mono tabular-nums">
                          {prodUnidadeTexto}
                        </strong>
                      </div>
                    )}
                    {temManufaturaLinha && nfFLAtual && (
                      <div>
                        <label data-curso-termo={traduzir('label')} className="inline">Nota Fiscal FL: </label>
                        <strong className="text-indigo-700 font-mono tabular-nums">
                          {nfFLAtual}
                        </strong>
                      </div>
                    )}
                    {itensAtencao.length > 0 && (
                      <div>
                        <label data-curso-termo={traduzir('label')} className="inline">Produtos com atenção: </label>
                        <strong className="text-amber-700">{itensAtencao.join(', ')}</strong>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {feedbackSalva && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 px-3.5 py-2.5 text-xs font-bold flex items-center gap-2">
            <CheckCircle size={16} className="text-emerald-600 shrink-0" />
            <p>{feedbackSalva}</p>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            type="button"
            disabled={semProduto || salvando}
            onClick={salvarEtiquetaArmazenagem}
            className={`flex-1 font-black text-xs rounded-xl px-4 py-3 flex items-center justify-center gap-2 border-0 ${
              semProduto || salvando
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : editandoEtiquetaId
                ? 'bg-amber-600 hover:bg-amber-700 text-white cursor-pointer'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer'
            }`}
          >
            <Save size={15} />
            {editandoEtiquetaId
              ? 'ATUALIZAR ETIQUETA SALVA'
              : 'CRIAR E SALVAR ETIQUETA DA ARMAZENAGEM'}
          </button>

          {editandoEtiquetaId && onCancelarEdicaoEtiqueta && (
            <button
              type="button"
              onClick={() => {
                onCancelarEdicaoEtiqueta();
                if (onConcluirCicloProduto) onConcluirCicloProduto();
              }}
              className="font-bold text-xs rounded-xl px-4 py-3 flex items-center justify-center gap-2 border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 cursor-pointer"
            >
              <X size={15} />
              Cancelar edição
            </button>
          )}

          <button
            type="button"
            disabled={semProduto}
            onClick={copiarEtiqueta}
            className={`font-bold text-xs rounded-xl px-4 py-3 flex items-center justify-center gap-2 border-0 ${
              semProduto
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-slate-900 hover:bg-slate-800 text-white cursor-pointer'
            }`}
          >
            {copiada ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
            {copiada ? 'Copiada!' : 'Copiar Etiqueta'}
          </button>
        </div>
      </div>

      {/* Histórico das etiquetas geradas na Armazenagem (Editar via PUT, Excluir via DELETE e rodapé informativo) */}
      <div className="space-y-3 pt-2 border-t border-slate-200">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-black uppercase text-slate-700">
            Etiquetas de Armazenagem Salvas ({etiquetasSalvas.length})
          </h4>
        </div>

        {feedbackExclusao && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 text-rose-800 px-3.5 py-2.5 text-xs font-bold flex items-center gap-2">
            <CheckCircle size={15} className="text-rose-600 shrink-0" />
            <p>{feedbackExclusao}</p>
          </div>
        )}

        {etiquetasSalvas.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-500">
            Nenhuma etiqueta de armazenagem salva ainda.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {etiquetasSalvas.map((etq) => {
              const atencaoLista = [
                etq.atencaoRefrigeracao ? 'Refrigeração' : '',
                etq.atencaoEstoque ? 'Estoque' : '',
                etq.atencaoValidade ? 'Validade' : ''
              ].filter(Boolean);

              const nfFlExibicao = isValorPreenchido(etq.notaFiscalFL)
                ? etq.notaFiscalFL!
                : isValorPreenchido(etq.notaFiscalProducao)
                ? etq.notaFiscalProducao
                : isValorPreenchido(etq.codigoFL)
                ? etq.codigoFL
                : '';

              const emitenteLimpo = isValorPreenchido(etq.emitenteDoc)
                ? etq.emitenteDoc.replace(/\bDoc:/gi, 'Documento:')
                : '';

              const itensProdutoSalvo: { label: string; value: string; className?: string }[] = [];
              if (isValorPreenchido(etq.quantidadeCadastro)) {
                itensProdutoSalvo.push({
                  label: parseNumeroEtiqueta(etq.quantidadeCadastro) > 1 ? 'Quantidades cadastradas' : 'Quantidade cadastrada',
                  value: etq.quantidadeCadastro
                });
              }
              if (isValorPreenchido(etq.valorVenda)) {
                itensProdutoSalvo.push({
                  label: 'Valor de venda',
                  value: etq.valorVenda,
                  className: 'text-emerald-700'
                });
              }
              if (isValorPreenchido(etq.desembolso)) {
                itensProdutoSalvo.push({ label: 'Custo', value: etq.desembolso });
              }
              if (isValorPreenchido(etq.pesoMedida)) {
                itensProdutoSalvo.push({
                  label: parseNumeroEtiqueta(etq.pesoMedida) > 1 ? 'Mercadorias de vendas' : 'Mercadoria de venda',
                  value: etq.pesoMedida
                });
              }
              if (isValorPreenchido(etq.empresaFornecedora)) {
                itensProdutoSalvo.push({
                  label: 'Empresa fornecedora',
                  value: etq.empresaFornecedora
                });
              }
              if (isValorPreenchido(etq.categoria)) {
                itensProdutoSalvo.push({ label: 'Categoria', value: etq.categoria });
              }
              if (isValorPreenchido(etq.tamanho)) {
                itensProdutoSalvo.push({ label: 'Tamanho', value: etq.tamanho });
              }
              if (isValorPreenchido(etq.etiquetaManual)) {
                itensProdutoSalvo.push({ label: 'Etiqueta manual', value: etq.etiquetaManual });
              }
              if (isValorPreenchido(etq.lote)) {
                itensProdutoSalvo.push({ label: 'Lote', value: etq.lote });
              }
              if (isValorPreenchido(etq.validadeEtiqueta)) {
                itensProdutoSalvo.push({ label: 'Validade', value: etq.validadeEtiqueta });
              }
              if (isValorPreenchido(etq.codigoBarras)) {
                itensProdutoSalvo.push({ label: 'Código de barras', value: etq.codigoBarras });
              }
              if (emitenteLimpo) {
                itensProdutoSalvo.push({
                  label: 'Emitente da Nota Fiscal',
                  value: emitenteLimpo
                });
              }

              const itensArmazenagemSalva: { label: string; value: string; className?: string }[] =
                [];
              if (isValorPreenchido(etq.estoqueArmazenadoQtd)) {
                itensArmazenagemSalva.push({
                  label: 'Estoque armazenado',
                  value: etq.estoqueArmazenadoQtd
                });
              }
              if (
                isValorPreenchido(etq.estoqueValidade) &&
                etq.estoqueValidade !== etq.validadeEtiqueta
              ) {
                itensArmazenagemSalva.push({
                  label: 'Validade do estoque',
                  value: etq.estoqueValidade
                });
              }
              if (etq.tipoNegociacao && etq.tipoNegociacao.length > 0) {
                itensArmazenagemSalva.push({
                  label: 'Tipo de negociação',
                  value: etq.tipoNegociacao.join(' / ')
                });
              }
              if (isValorPreenchido(etq.quantidadePerda)) {
                itensArmazenagemSalva.push({
                  label: 'Perda de estoque',
                  value: etq.quantidadePerda,
                  className: 'text-rose-700'
                });
              }
              if (isValorPreenchido(etq.valorPerda)) {
                itensArmazenagemSalva.push({
                  label: 'Valor da perda',
                  value: `R$ ${etq.valorPerda}`,
                  className: 'text-rose-700'
                });
              }
              if (isValorPreenchido(etq.temperaturaRefrigeracao)) {
                itensArmazenagemSalva.push({
                  label: 'Refrigeração',
                  value: `${etq.temperaturaRefrigeracao} °C`,
                  className: 'text-sky-700'
                });
              }
              if (isValorPreenchido(etq.quantidadeProduzida)) {
                itensArmazenagemSalva.push({
                  label: parseNumeroEtiqueta(etq.quantidadeProduzida) > 1 ? 'Quantidades produzidas' : 'Quantidade produzida',
                  value: etq.quantidadeProduzida
                });
              }
              if (nfFlExibicao) {
                itensArmazenagemSalva.push({
                  label: 'Nota Fiscal FL',
                  value: nfFlExibicao,
                  className: 'text-indigo-700'
                });
              }
              if (atencaoLista.length > 0) {
                itensArmazenagemSalva.push({
                  label: 'Produtos com atenção',
                  value: atencaoLista.join(', '),
                  className: 'text-amber-700'
                });
              }

              return (
                <div
                  key={etq.id}
                  className="rounded-2xl border border-slate-200 bg-white p-3.5 text-[11px] space-y-2"
                >
                  <div className="flex items-start justify-between gap-2 pb-1.5 border-b border-slate-100">
                    <div>
                      <strong className="text-xs text-slate-900 block">{etq.nomeProduto}</strong>
                      <p className="font-mono tabular-nums text-[10px] text-indigo-700">
                        Código FL: {etq.codigoFL} · Data e hora: {etq.criadaEm}
                        {etq.atualizadaEm ? ` · Atualizada em: ${etq.atualizadaEm}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {onEditarEtiqueta && (
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmandoExclusaoId(null);
                            onEditarEtiqueta(etq);
                          }}
                          aria-label="Editar etiqueta salva"
                          className="text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border-0 cursor-pointer px-2.5 py-1 rounded-lg font-bold text-[10px] flex items-center gap-1"
                          data-curso-termo={traduzir('update')}
                        >
                          <Pencil size={12} />
                          Editar
                        </button>
                      )}

                      {confirmandoExclusaoId === etq.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => void deletarEtiquetaServidor(etq.id, etq.nomeProduto)}
                            aria-label="Confirmar exclusão da etiqueta salva"
                            className="text-white bg-rose-600 hover:bg-rose-700 border-0 cursor-pointer px-2.5 py-1 rounded-lg font-bold text-[10px] flex items-center gap-1"
                            data-curso-termo={traduzir('delete')}
                          >
                            <Check size={12} />
                            Confirmar
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmandoExclusaoId(null)}
                            aria-label="Cancelar exclusão"
                            className="text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 border-0 cursor-pointer px-2 py-1 rounded-lg font-bold text-[10px]"
                            data-curso-termo={traduzir('close')}
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmandoExclusaoId(etq.id)}
                          aria-label="Excluir etiqueta salva"
                          className="text-rose-600 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 border-0 cursor-pointer px-2.5 py-1 rounded-lg font-bold text-[10px] flex items-center gap-1"
                          data-curso-termo={traduzir('delete')}
                        >
                          <Trash2 size={12} />
                          Excluir
                        </button>
                      )}
                    </div>
                  </div>

                  {itensProdutoSalvo.length > 0 && (
                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-slate-600">
                      {itensProdutoSalvo.map((item) => (
                        <div key={`${etq.id}-prod-${item.label}`}>
                          <label data-curso-termo={traduzir('label')} className="inline">{item.label}: </label>
                          <strong className={`font-mono tabular-nums ${item.className || 'text-slate-900'}`}>
                            {item.value}
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}

                  {itensArmazenagemSalva.length > 0 && (
                    <div
                      className={`${
                        itensProdutoSalvo.length > 0 ? 'pt-1.5 border-t border-slate-100 ' : ''
                      }flex flex-wrap items-baseline gap-x-4 gap-y-1 text-slate-600`}
                    >
                      {itensArmazenagemSalva.map((item) => (
                        <div key={`${etq.id}-arm-${item.label}`}>
                          <label data-curso-termo={traduzir('label')} className="inline">{item.label}: </label>
                          <strong className={`font-mono tabular-nums ${item.className || 'text-slate-900'}`}>
                            {item.value}
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Rodapé dentro do bloco de Etiquetas de Armazenagem Salvas */}
        <div
          className="rounded-2xl bg-emerald-50/80 border border-emerald-200 px-4 py-3.5 text-center space-y-1"
          data-curso-termo={traduzir('footer')}
        >
          <p className="text-xs font-black text-emerald-900 uppercase tracking-wide">
            SALVAR A ETIQUETA DA PRODUÇÃO DE ARMAZENAGEM NA PÁGINA &quot;ETIQUETA&quot; NO BOTÃO VERDE &quot;VER ETIQUETA&quot;
          </p>
          <p className="text-xs font-semibold text-emerald-800">
            Produção de vendas atacado e varejo, armazenamento e qualidade. Salve no aparelho quando tiver pronto!
          </p>
        </div>
      </div>
    </div>
  );
}
