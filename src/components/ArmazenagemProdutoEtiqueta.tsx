import React from 'react';
import { Tag, Package } from 'lucide-react';
import { buscarTermoCurso } from '../cursoDatabase';

export interface ProdutoArmazenagemBase {
  id: string;
  name: string;
  quantity: number;
  unit: 'kg' | 'gram' | 'box' | 'bag' | 'unit';
  weightPerUnit: number;
  costPrice: number;
  salePrice?: number;
  createdAt?: string;
  segmento?: string;
  salesMerchandiseQty?: number;
  empresaFornecedora?: string;
  comercialUnit?: string;
  comercialText?: string;
  tamanho?: string;
  peso?: number;
  etiquetaManual?: string;
  loteManual?: string;
  leitorEtiqueta?: string;
  fotoLote?: string;
  validadeData?: string;
  validadeFoto?: string;
  codigoBarras?: string;
}

export interface ProdutoArmazenagemMetadata {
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
  etiquetaManual?: string;
  loteManual?: string;
  leitorEtiqueta?: string;
  fotoLote?: string;
  validadeData?: string;
  validadeFoto?: string;
  codigoBarras?: string;
  temperaturaArmazenamento?: string;
  condicaoArmazenamento?: string;
}

interface ArmazenagemProdutoEtiquetaProps {
  produto: ProdutoArmazenagemBase | null;
  metadata?: ProdutoArmazenagemMetadata | null;
  codigoFL: string;
  formatUnitLabel: (val: number, unitId: string) => string;
  formatCategoryDisplay: (cat?: string | null) => string;
  nfEmitenteDoc?: string;
  nfEmitenteDocTipo?: string;
  nfEmitenteNome?: string;
}

const traduzir = (termo: string) => buscarTermoCurso(termo)?.significado || termo;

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

export default function ArmazenagemProdutoEtiqueta({
  produto,
  metadata,
  codigoFL,
  formatUnitLabel,
  formatCategoryDisplay,
  nfEmitenteDoc,
  nfEmitenteDocTipo,
  nfEmitenteNome
}: ArmazenagemProdutoEtiquetaProps) {
  if (!produto) {
    return null;
  }

  const meta = metadata || {};
  const qty = Number(produto.quantity || 0);
  const salesMerchQty = Number(produto.salesMerchandiseQty || 0);
  const costPrice = Number(produto.costPrice || 0);
  const totalDesembolso = costPrice * qty;
  const salePrice = Number(produto.salePrice || 0);
  const weightVal =
    produto.salesMerchandiseQty !== undefined &&
    produto.salesMerchandiseQty !== null &&
    Number(produto.salesMerchandiseQty) > 0
      ? Number(produto.salesMerchandiseQty)
      : produto.weightPerUnit !== undefined &&
        produto.weightPerUnit !== null &&
        Number(produto.weightPerUnit) > 0
      ? Number(produto.weightPerUnit)
      : meta.peso !== undefined && meta.peso !== null && Number(meta.peso) > 0
      ? Number(meta.peso)
      : 0;

  const fornecedorBruto = produto.empresaFornecedora || meta.fornecedor || meta.marca || '';
  const fornecedor = isValorPreenchido(fornecedorBruto) ? fornecedorBruto.trim() : '';
  const categoriaRaw = (produto.segmento || meta.categoria || '').trim();
  const categoriaFormatada = categoriaRaw ? formatCategoryDisplay(categoriaRaw) : '';
  const categoria = isValorPreenchido(categoriaFormatada) ? categoriaFormatada : '';
  const tamanho = isValorPreenchido(produto.tamanho) ? produto.tamanho!.trim() : '';

  const etiquetaManualBruta = produto.etiquetaManual || meta.etiquetaManual || '';
  const etiquetaManual = isValorPreenchido(etiquetaManualBruta) ? etiquetaManualBruta.trim() : '';
  const loteBruto = produto.loteManual || meta.loteManual || meta.lote || '';
  const lote = isValorPreenchido(loteBruto) ? loteBruto.trim() : '';
  const leitorBruto = produto.leitorEtiqueta || meta.leitorEtiqueta || '';
  const leitorEtiqueta = isValorPreenchido(leitorBruto) ? leitorBruto.trim() : '';
  const validadeBruta = produto.validadeData || meta.validadeData || meta.validade || '';
  const validade = isValorPreenchido(validadeBruta) ? validadeBruta.trim() : '';
  const codigoBarrasBruto = produto.codigoBarras || meta.codigoBarras || meta.codigoGS1 || '';
  const codigoBarras = isValorPreenchido(codigoBarrasBruto) ? codigoBarrasBruto.trim() : '';
  const fotoLote = produto.fotoLote || meta.fotoLote || meta.fotoPrincipal || '';
  const validadeFoto = produto.validadeFoto || meta.validadeFoto || '';
  const origem = isValorPreenchido(meta.origem) ? meta.origem!.trim() : '';
  const situacao = isValorPreenchido(meta.situacao) ? meta.situacao!.trim() : '';
  const observacoes = isValorPreenchido(meta.observacoes) ? meta.observacoes!.trim() : '';

  const tipoDocEmitente =
    nfEmitenteDocTipo && nfEmitenteDocTipo.trim().toLowerCase() !== 'doc'
      ? nfEmitenteDocTipo.trim()
      : 'Documento';
  const emitenteTexto =
    nfEmitenteNome || nfEmitenteDoc
      ? `${nfEmitenteNome || ''}${nfEmitenteNome && nfEmitenteDoc ? ' · ' : ''}${
          nfEmitenteDoc ? `${tipoDocEmitente}: ${nfEmitenteDoc}` : ''
        }`.trim()
      : '';

  const temDadosProduto =
    qty > 0 ||
    salesMerchQty > 0 ||
    costPrice > 0 ||
    salePrice > 0 ||
    weightVal > 0 ||
    Boolean(tamanho) ||
    Boolean(fornecedor) ||
    Boolean(categoria);

  const temDadosEtiqueta =
    Boolean(etiquetaManual) ||
    Boolean(lote) ||
    Boolean(validade) ||
    Boolean(codigoBarras) ||
    Boolean(leitorEtiqueta) ||
    Boolean(origem) ||
    Boolean(situacao) ||
    Boolean(emitenteTexto) ||
    Boolean(observacoes) ||
    Boolean(fotoLote) ||
    Boolean(validadeFoto);

  return (
    <div
      className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 space-y-3 text-xs"
      data-curso-termo={traduzir('card')}
    >
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
        <div className="flex items-center gap-2 min-w-0">
          <Tag size={14} className="text-emerald-600 shrink-0" />
          <p className="font-bold text-slate-800 truncate">
            Produto selecionado: {produto.name}
          </p>
        </div>
        {isValorPreenchido(codigoFL) && (
          <p className="font-mono tabular-nums text-[11px] font-bold text-indigo-700 shrink-0">
            Código FL: {codigoFL}
          </p>
        )}
      </div>

      {/* Dados da página de Produto (apenas campos preenchidos) */}
      {temDadosProduto && (
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
            <Package size={12} className="text-slate-400" />
            <p>Dados salvos do Produto</p>
          </div>

          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1.5 text-[11px]">
            {qty > 0 && (
              <div>
                <label data-curso-termo={traduzir('label')} className="inline text-slate-500">
                  {qty > 1 ? 'Quantidades cadastradas: ' : 'Quantidade cadastrada: '}
                </label>
                <strong className="text-slate-800 font-mono tabular-nums">
                  {qty} {formatUnitLabel(qty, produto.unit)}
                </strong>
              </div>
            )}
            {salesMerchQty > 0 && (
              <div>
                <label data-curso-termo={traduzir('label')} className="inline text-slate-500">
                  {salesMerchQty > 1 ? 'Quantidades para venda: ' : 'Quantidade para venda: '}
                </label>
                <strong className="text-slate-800 font-mono tabular-nums">
                  {salesMerchQty} {formatUnitLabel(salesMerchQty, produto.unit)}
                </strong>
              </div>
            )}
            {costPrice > 0 && (
              <div>
                <label data-curso-termo={traduzir('label')} className="inline text-slate-500">Custo: </label>
                <strong className="text-slate-800 font-mono tabular-nums">
                  R$ {costPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  {qty > 0
                    ? ` (Total R$ ${totalDesembolso.toLocaleString('pt-BR', {
                        minimumFractionDigits: 2
                      })})`
                    : ''}
                </strong>
              </div>
            )}
            {salePrice > 0 && (
              <div>
                <label data-curso-termo={traduzir('label')} className="inline text-slate-500">Valor de venda: </label>
                <strong className="text-emerald-700 font-mono tabular-nums">
                  R$ {salePrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </strong>
              </div>
            )}
            {weightVal > 0 && (
              <div>
                <label data-curso-termo={traduzir('label')} className="inline text-slate-500">
                  {weightVal > 1 ? 'Mercadorias de vendas: ' : 'Mercadoria de venda: '}
                </label>
                <strong className="text-slate-800 font-mono tabular-nums">
                  {weightVal} {formatUnitLabel(weightVal, produto.unit)}
                </strong>
              </div>
            )}
            {tamanho && (
              <div>
                <label data-curso-termo={traduzir('label')} className="inline text-slate-500">Tamanho: </label>
                <strong className="text-slate-800">{tamanho}</strong>
              </div>
            )}
            {fornecedor && (
              <div>
                <label data-curso-termo={traduzir('label')} className="inline text-slate-500">Empresa fornecedora: </label>
                <strong className="text-slate-800">{fornecedor}</strong>
              </div>
            )}
            {categoria && (
              <div>
                <label data-curso-termo={traduzir('label')} className="inline text-slate-500">Categoria: </label>
                <strong className="text-slate-800">{categoria}</strong>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Dados da página de Etiqueta e Rastreio (apenas campos preenchidos) */}
      {temDadosEtiqueta && (
        <div
          className={`${
            temDadosProduto ? 'pt-2.5 border-t border-slate-200 ' : ''
          }space-y-1.5`}
        >
          <div className="text-[11px] font-bold text-slate-500">
            Dados salvos na Etiqueta e Rastreio
          </div>

          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1.5 text-[11px]">
            {etiquetaManual && (
              <div>
                <label data-curso-termo={traduzir('label')} className="inline text-slate-500">Etiqueta manual: </label>
                <strong className="text-slate-800 font-mono">{etiquetaManual}</strong>
              </div>
            )}
            {lote && (
              <div>
                <label data-curso-termo={traduzir('label')} className="inline text-slate-500">Lote: </label>
                <strong className="text-slate-800 font-mono">{lote}</strong>
              </div>
            )}
            {validade && (
              <div>
                <label data-curso-termo={traduzir('label')} className="inline text-slate-500">Validade: </label>
                <strong className="text-rose-700 font-mono tabular-nums">{validade}</strong>
              </div>
            )}
            {codigoBarras && (
              <div>
                <label data-curso-termo={traduzir('label')} className="inline text-slate-500">Código de barras: </label>
                <strong className="text-slate-800 font-mono tabular-nums break-all">
                  {codigoBarras}
                </strong>
              </div>
            )}
            {leitorEtiqueta && (
              <div>
                <label data-curso-termo={traduzir('label')} className="inline text-slate-500">Leitor de etiqueta: </label>
                <strong className="text-slate-800 font-mono">{leitorEtiqueta}</strong>
              </div>
            )}
            {situacao && (
              <div>
                <label data-curso-termo={traduzir('label')} className="inline text-slate-500">Situação: </label>
                <strong className="text-slate-800">{situacao}</strong>
              </div>
            )}
            {origem && (
              <div>
                <label data-curso-termo={traduzir('label')} className="inline text-slate-500">Origem: </label>
                <strong className="text-slate-800">{origem}</strong>
              </div>
            )}
            {emitenteTexto && (
              <div>
                <label data-curso-termo={traduzir('label')} className="inline text-slate-500">Emitente da Nota Fiscal: </label>
                <strong className="text-slate-800 font-mono">{emitenteTexto}</strong>
              </div>
            )}
            {observacoes && (
              <div>
                <label data-curso-termo={traduzir('label')} className="inline text-slate-500">Observações: </label>
                <p className="inline text-slate-700">{observacoes}</p>
              </div>
            )}
          </div>

          {(fotoLote || validadeFoto) && (
            <div className="pt-2 flex flex-wrap gap-2">
              {fotoLote && (
                <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl p-1.5">
                  <img
                    src={fotoLote}
                    alt={`Foto do lote de ${produto.name}`}
                    className="w-10 h-10 rounded-lg object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <p className="text-[10px] font-semibold text-slate-600 pr-1">
                    Foto do lote
                  </p>
                </div>
              )}
              {validadeFoto && (
                <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl p-1.5">
                  <img
                    src={validadeFoto}
                    alt={`Foto da validade de ${produto.name}`}
                    className="w-10 h-10 rounded-lg object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <p className="text-[10px] font-semibold text-slate-600 pr-1">
                    Foto da validade
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
