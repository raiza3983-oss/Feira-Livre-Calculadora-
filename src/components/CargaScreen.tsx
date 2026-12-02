import React, { useState, useEffect, useMemo } from 'react';
import {
  Truck, Search, Plus, CheckCircle2, Clock, AlertCircle,
  PackageCheck, Box, Boxes, ArrowDownToLine, Check, X,
  FileText, ArrowRight, RefreshCw, Send, ShieldCheck,
  ShoppingCart, User, Building2, Layers, Filter, Copy, ChevronDown,
  UserCheck, Users
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { CURSO_DB, buscarTermoCurso } from '../cursoDatabase';

const traduzirTermoCurso = (termo: string) => buscarTermoCurso(termo)?.significado || termo;

export interface CargaEntry {
  id: string;
  // 1. As colunas / linhas principais:
  vendedor: string;
  empresaFornecedora: string;
  produto: string;
  rastreioRegistro: string;
  notaFiscal: string;
  // Coluna de Cliente da Nota Fiscal:
  clienteNotaFiscal?: string;
  clienteTipo?: 'consumidor_cpf' | 'empresa_cnpj' | 'entrega_cliente' | 'entrega_empresa';
  clienteDocumento?: string;

  // 2. Verificação da área do pedido:
  areaPedidoStatus: 'entregue' | 'pedido_em_andamento' | 'fila_de_pedido' | 'aguardando_pagamento' | 'pagamento_feito' | 'pagamento_na_entrega';

  // 3. Liberação de carga e descarga de mercadorias de vendas:
  liberacaoStatus: 'aguardando_descarga' | 'em_descarga' | 'carga_liberada';
  dataHoraLiberacao?: string;
  responsavelLiberacao?: string;

  // 4. Chegada da mercadorias de vendas / quantidade / estoque:
  dataHoraChegada: string;
  quantidadeEsperada: number;
  quantidadeRecebida: number;
  unidade: 'cx' | 'kg' | 'sc' | 'un' | 'fd';
  statusEstoqueChegada: 'conforme' | 'divergente' | 'pendente';

  // 5. Recebimento e conferência das mercadorias de vendas:
  conferenciaStatus: 'pendente' | 'conferido_ok' | 'com_avarias';
  checklistConferencia: {
    embalagemIntegra: boolean;
    frescorQualidade: boolean;
    validadeLoteOk: boolean;
    pesoConferido: boolean;
  };
  observacoesConferencia?: string;

  // 6. Conferência para venda ou separação:
  destinoConferencia: 'venda_imediata' | 'separacao_encomenda' | 'aguardando_definicao';

  // 7. Pedido pré-estabelecido (busca por mercadorias de vendas):
  isPedidoPreEstabelecido: boolean;
  clientePedidoPreEstabelecido?: string;
  numeroPedidoPreEstabelecido?: string;

  // 8. Mercadorias de vendas no Estoque (embalamento ou empacotamento):
  embalamentoStatus: 'aguardando_embalagem' | 'em_empacotamento' | 'empacotado_pronto';
  tipoEmbalagem: 'caixa_plastica' | 'saco_kraft' | 'bandeja_filme' | 'fardo_padrao' | 'granel';

  // 9. Mercadorias de vendas reservas (pronta entrega ou estoque):
  tipoAlocacaoReserva: 'pronta_entrega' | 'estoque_reserva';
  quantidadeProntaEntrega: number;
  quantidadeEstoqueReserva: number;

  // 10. Mercadoria de venda recebida, pro estoque / mercadorias de vendas:
  enviadoAoEstoque: boolean;
  dataHoraEnvioEstoque?: string;
  precoVendaSugerido: number;
  precoCusto: number;
}

interface ProductItem {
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
}

interface CargaScreenProps {
  products: ProductItem[];
  setProducts: React.Dispatch<React.SetStateAction<ProductItem[]>>;
  defaultVendedor?: string;
  defaultFornecedor?: string;
}

const formatarUnidadeCarga = (qtd: number, unidade: CargaEntry['unidade'] | string) => {
  const plural = Number(qtd) > 1;
  switch (unidade) {
    case 'cx':
    case 'box':
      return plural ? 'caixas' : 'caixa';
    case 'kg':
      return plural ? 'quilos' : 'quilo';
    case 'sc':
    case 'bag':
      return plural ? 'sacos' : 'saco';
    case 'fd':
      return plural ? 'fardos' : 'fardo';
    case 'gram':
      return plural ? 'gramas' : 'grama';
    case 'un':
    case 'unit':
    default:
      return plural ? 'unidades' : 'unidade';
  }
};

export const CargaScreen: React.FC<CargaScreenProps> = ({
  products,
  setProducts,
  defaultVendedor = 'Vendedor Geral',
  defaultFornecedor = 'Distribuidora Ceasa'
}) => {
  // Inicialização das cargas salvas no localStorage ou exemplos realistas
  const [cargas, setCargas] = useState<CargaEntry[]>(() => {
    try {
      const saved = localStorage.getItem('feiralivre_cargas');
      if (saved) {
        const parsed: CargaEntry[] = JSON.parse(saved);
        // Excluir mercadorias testes pré-carregadas (tomate, alface, batata)
        const filtered = parsed.filter(item => {
          const id = item.id || '';
          return id !== 'crg-001' && id !== 'crg-002' && id !== 'crg-003';
        });
        localStorage.setItem('feiralivre_cargas', JSON.stringify(filtered));
        return filtered;
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  // Salvar no localStorage sempre que cargas mudarem
  useEffect(() => {
    localStorage.setItem('feiralivre_cargas', JSON.stringify(cargas));
  }, [cargas]);

  // Estados de busca e filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAreaPedido, setFilterAreaPedido] = useState<string>('todos');
  const [filterLiberacao, setFilterLiberacao] = useState<string>('todos');
  const [filterReserva, setFilterReserva] = useState<string>('todos');

  // Modais
  const [showNewCargaModal, setShowNewCargaModal] = useState(false);
  const [selectedCargaDetails, setSelectedCargaDetails] = useState<CargaEntry | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Formulário de Nova Carga
  const [formVendedor, setFormVendedor] = useState(defaultVendedor);
  const [formFornecedor, setFormFornecedor] = useState(defaultFornecedor);
  const [formProduto, setFormProduto] = useState('');
  const [formRastreio, setFormRastreio] = useState('');
  const [formNotaFiscal, setFormNotaFiscal] = useState('');
  // Coluna de Cliente da Nota Fiscal:
  const [formClienteNotaFiscal, setFormClienteNotaFiscal] = useState('');
  const [formClienteTipo, setFormClienteTipo] = useState<CargaEntry['clienteTipo']>('consumidor_cpf');
  const [formClienteDoc, setFormClienteDoc] = useState('');
  const [formAreaPedido, setFormAreaPedido] = useState<CargaEntry['areaPedidoStatus']>('fila_de_pedido');
  const [formLiberacao, setFormLiberacao] = useState<CargaEntry['liberacaoStatus']>('aguardando_descarga');
  const [formQtdEsperada, setFormQtdEsperada] = useState<number | ''>(20);
  const [formQtdRecebida, setFormQtdRecebida] = useState<number | ''>(20);
  const [formUnidade, setFormUnidade] = useState<CargaEntry['unidade']>('cx');
  const [formDestinoConferencia, setFormDestinoConferencia] = useState<CargaEntry['destinoConferencia']>('venda_imediata');
  const [formIsPedidoPre, setFormIsPedidoPre] = useState(false);
  const [formClientePedido, setFormClientePedido] = useState('');
  const [formEmbalamento, setFormEmbalamento] = useState<CargaEntry['embalamentoStatus']>('aguardando_embalagem');
  const [formTipoEmbalagem, setFormTipoEmbalagem] = useState<CargaEntry['tipoEmbalagem']>('caixa_plastica');
  const [formAlocacao, setFormAlocacao] = useState<CargaEntry['tipoAlocacaoReserva']>('pronta_entrega');
  const [formQtdPronta, setFormQtdPronta] = useState<number | ''>(15);
  const [formQtdReserva, setFormQtdReserva] = useState<number | ''>(5);
  const [formPrecoVenda, setFormPrecoVenda] = useState<number | ''>(10.00);
  const [formPrecoCusto, setFormPrecoCusto] = useState<number | ''>(5.00);

  // Gerar código de rastreio automático se vazio
  const generateRastreioCode = () => {
    const prefix = formProduto ? formProduto.slice(0, 3).toUpperCase() : 'CRG';
    const rand = Math.floor(100 + Math.random() * 900);
    const year = new Date().getFullYear();
    return `RST-${prefix}-${year}-${rand}`;
  };

  // Lista combinada de produtos (passada por props ou localStorage)
  const availableProducts = useMemo(() => {
    let prods = Array.isArray(products) ? [...products] : [];
    if (prods.length === 0) {
      try {
        const saved = localStorage.getItem('feiralivre_products');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) prods = parsed;
        }
      } catch (e) {
        console.error(e);
      }
    }
    return prods.filter(p => p && p.name);
  }, [products]);

  // Lista de Clientes salvos no histórico de vendas e notas fiscais
  const availableCustomers = useMemo(() => {
    const customerNames = new Set<string>();
    try {
      const savedHistory = localStorage.getItem('feiralivre_sales_history');
      if (savedHistory) {
        const parsed = JSON.parse(savedHistory);
        if (Array.isArray(parsed)) {
          parsed.forEach((sale: any) => {
            if (sale?.customerName && typeof sale.customerName === 'string' && sale.customerName.trim()) {
              customerNames.add(sale.customerName.trim());
            }
          });
        }
      }
    } catch (e) {
      console.error(e);
    }
    // Incluir também clientes das cargas existentes
    cargas.forEach(c => {
      if (c.clienteNotaFiscal && c.clienteNotaFiscal.trim()) {
        customerNames.add(c.clienteNotaFiscal.trim());
      }
      if (c.clientePedidoPreEstabelecido && c.clientePedidoPreEstabelecido.trim()) {
        customerNames.add(c.clientePedidoPreEstabelecido.trim());
      }
    });
    return Array.from(customerNames);
  }, [cargas]);

  // Função para carregar dados automaticamente ao selecionar um produto
  const handleSelectProduct = (productName: string) => {
    setFormProduto(productName);
    const found = availableProducts.find(p => p.name.trim().toLowerCase() === productName.trim().toLowerCase());
    if (found) {
      // Quantidade esperada: quantidade salva do produto na página de Produto
      const qtdEsperada = Number(found.quantity) || 0;
      setFormQtdEsperada(qtdEsperada);

      // Quantidade recebida: QUANTIDADE CADASTRADA (salesMerchandiseQty ou weightPerUnit ou fallback para quantity)
      const qtdRecebida = Number(found.salesMerchandiseQty) || Number(found.weightPerUnit) || qtdEsperada;
      setFormQtdRecebida(qtdRecebida);

      // Preço de custo e venda se existirem
      if (found.costPrice) setFormPrecoCusto(found.costPrice);
      if (found.salePrice) setFormPrecoVenda(found.salePrice);
      if (found.empresaFornecedora) setFormFornecedor(found.empresaFornecedora);

      // Mapear unidade se compatível
      if (found.unit === 'box') setFormUnidade('cx');
      else if (found.unit === 'kg') setFormUnidade('kg');
      else if (found.unit === 'bag') setFormUnidade('sc');
      else if (found.unit === 'unit') setFormUnidade('un');

      // Alocação inicial proporcional
      setFormQtdPronta(Math.ceil(qtdRecebida * 0.7));
      setFormQtdReserva(Math.floor(qtdRecebida * 0.3));
    }
  };

  const handleOpenNewCarga = () => {
    setFormVendedor(defaultVendedor);
    setFormFornecedor(defaultFornecedor);
    
    // Se houver produto disponível, pré-preenche com o primeiro produto salvo
    if (availableProducts.length > 0) {
      const first = availableProducts[0];
      setFormProduto(first.name);
      const qtdEsperada = Number(first.quantity) || 0;
      const qtdRecebida = Number(first.salesMerchandiseQty) || Number(first.weightPerUnit) || qtdEsperada;
      setFormQtdEsperada(qtdEsperada);
      setFormQtdRecebida(qtdRecebida);
      if (first.costPrice) setFormPrecoCusto(first.costPrice);
      if (first.salePrice) setFormPrecoVenda(first.salePrice);
      if (first.empresaFornecedora) setFormFornecedor(first.empresaFornecedora);
      if (first.unit === 'box') setFormUnidade('cx');
      else if (first.unit === 'kg') setFormUnidade('kg');
      else if (first.unit === 'bag') setFormUnidade('sc');
      else if (first.unit === 'unit') setFormUnidade('un');
      setFormQtdPronta(Math.ceil(qtdRecebida * 0.7));
      setFormQtdReserva(Math.floor(qtdRecebida * 0.3));
    } else {
      setFormProduto('');
      setFormQtdEsperada(20);
      setFormQtdRecebida(20);
      setFormUnidade('cx');
      setFormQtdPronta(15);
      setFormQtdReserva(5);
      setFormPrecoVenda(10.00);
      setFormPrecoCusto(5.00);
    }

    setFormRastreio(`RST-CRG-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`);
    setFormNotaFiscal(`NF-e ${Math.floor(100 + Math.random() * 900)}.${Math.floor(100 + Math.random() * 900)}-S1`);
    setFormClienteNotaFiscal('');
    setFormClienteTipo('consumidor_cpf');
    setFormClienteDoc('');
    setFormAreaPedido('fila_de_pedido');
    setFormLiberacao('aguardando_descarga');
    setFormDestinoConferencia('venda_imediata');
    setFormIsPedidoPre(false);
    setFormClientePedido('');
    setFormEmbalamento('aguardando_embalagem');
    setFormTipoEmbalagem('caixa_plastica');
    setFormAlocacao('pronta_entrega');
    setShowNewCargaModal(true);
  };

  const handleCreateCarga = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formProduto.trim()) {
      alert('Informe o nome da mercadoria / produto.');
      return;
    }

    const today = new Date().toLocaleDateString('pt-BR');
    const nowTime = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    const newEntry: CargaEntry = {
      id: 'crg-' + Date.now(),
      vendedor: formVendedor.trim() || defaultVendedor,
      empresaFornecedora: formFornecedor.trim() || 'Fornecedor Ceasa',
      produto: formProduto.trim(),
      rastreioRegistro: formRastreio.trim() || generateRastreioCode(),
      notaFiscal: formNotaFiscal.trim() || 'Não informada',
      clienteNotaFiscal: formClienteNotaFiscal.trim() || (formIsPedidoPre && formClientePedido.trim() ? formClientePedido.trim() : undefined),
      clienteTipo: formClienteTipo,
      clienteDocumento: formClienteDoc.trim() || undefined,
      areaPedidoStatus: formAreaPedido,
      liberacaoStatus: formLiberacao,
      dataHoraLiberacao: formLiberacao === 'carga_liberada' ? `${today} ${nowTime}` : undefined,
      responsavelLiberacao: 'Equipe de Pátio',
      dataHoraChegada: `${today} ${nowTime}`,
      quantidadeEsperada: Number(formQtdEsperada) || 0,
      quantidadeRecebida: Number(formQtdRecebida) || 0,
      unidade: formUnidade,
      statusEstoqueChegada: Number(formQtdEsperada) === Number(formQtdRecebida) ? 'conforme' : 'divergente',
      conferenciaStatus: 'pendente',
      checklistConferencia: {
        embalagemIntegra: true,
        frescorQualidade: true,
        validadeLoteOk: true,
        pesoConferido: true
      },
      destinoConferencia: formDestinoConferencia,
      isPedidoPreEstabelecido: formIsPedidoPre,
      clientePedidoPreEstabelecido: formClientePedido.trim(),
      embalamentoStatus: formEmbalamento,
      tipoEmbalagem: formTipoEmbalagem,
      tipoAlocacaoReserva: formAlocacao,
      quantidadeProntaEntrega: Number(formQtdPronta) || 0,
      quantidadeEstoqueReserva: Number(formQtdReserva) || 0,
      enviadoAoEstoque: false,
      precoVendaSugerido: Number(formPrecoVenda) || 10,
      precoCusto: Number(formPrecoCusto) || 5
    };

    setCargas([newEntry, ...cargas]);
    setShowNewCargaModal(false);
    showNotification(`Carga de "${newEntry.produto}" registrada com sucesso!`);
  };

  // 1. Liberação de Carga e Descarga
  const handleToggleLiberacao = (cargaId: string) => {
    setCargas(prev => prev.map(c => {
      if (c.id !== cargaId) return c;
      const today = new Date().toLocaleDateString('pt-BR');
      const nowTime = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      
      let nextStatus: CargaEntry['liberacaoStatus'] = 'em_descarga';
      if (c.liberacaoStatus === 'aguardando_descarga') nextStatus = 'em_descarga';
      else if (c.liberacaoStatus === 'em_descarga') nextStatus = 'carga_liberada';
      else nextStatus = 'aguardando_descarga';

      return {
        ...c,
        liberacaoStatus: nextStatus,
        dataHoraLiberacao: nextStatus === 'carga_liberada' ? `${today} ${nowTime}` : c.dataHoraLiberacao,
        responsavelLiberacao: 'Equipe de Pátio'
      };
    }));
    showNotification('Status de liberação e descarga atualizado!');
  };

  // 2. Verificação da Área do Pedido
  const handleUpdateAreaPedido = (cargaId: string, status: CargaEntry['areaPedidoStatus']) => {
    setCargas(prev => prev.map(c => c.id === cargaId ? { ...c, areaPedidoStatus: status } : c));
    showNotification('Área do pedido atualizada!');
  };

  // 3. Recebimento e Conferência das Mercadorias
  const handleUpdateConferencia = (cargaId: string, status: CargaEntry['conferenciaStatus']) => {
    setCargas(prev => prev.map(c => c.id === cargaId ? { ...c, conferenciaStatus: status } : c));
    showNotification(`Conferência alterada para ${status === 'conferido_ok' ? 'Conferido 100% Ok' : status === 'com_avarias' ? 'Com Avarias' : 'Pendente'}`);
  };

  // 4. Conferência para Venda ou Separação
  const handleUpdateDestino = (cargaId: string, destino: CargaEntry['destinoConferencia']) => {
    setCargas(prev => prev.map(c => c.id === cargaId ? { ...c, destinoConferencia: destino } : c));
    showNotification('Destino de conferência atualizado!');
  };

  // 5. Embalamento / Empacotamento
  const handleUpdateEmbalamento = (cargaId: string, embalamento: CargaEntry['embalamentoStatus']) => {
    setCargas(prev => prev.map(c => c.id === cargaId ? { ...c, embalamentoStatus: embalamento } : c));
    showNotification('Etapa de embalamento e empacotamento atualizada!');
  };

  // 6. Mercadorias Reservas (Pronta Entrega vs Estoque)
  const handleUpdateAlocacao = (cargaId: string, alocacao: CargaEntry['tipoAlocacaoReserva']) => {
    setCargas(prev => prev.map(c => c.id === cargaId ? { ...c, tipoAlocacaoReserva: alocacao } : c));
    showNotification(`Alocação definida para ${alocacao === 'pronta_entrega' ? 'Pronta Entrega' : 'Estoque Reserva'}`);
  };

  // 7. Mercadoria de venda recebida, pro estoque / mercadorias de vendas (Transferência)
  const handleSendToSalesStock = (carga: CargaEntry) => {
    const qtyToAdd = carga.quantidadeRecebida > 0 ? carga.quantidadeRecebida : carga.quantidadeEsperada;
    
    // Mapear unidade
    let mappedUnit: 'kg' | 'gram' | 'box' | 'bag' | 'unit' = 'unit';
    if (carga.unidade === 'cx') mappedUnit = 'box';
    else if (carga.unidade === 'kg') mappedUnit = 'kg';
    else if (carga.unidade === 'sc') mappedUnit = 'bag';
    else if (carga.unidade === 'fd') mappedUnit = 'box';

    // Verificar se já existe um produto com nome similar
    const existingIndex = products.findIndex(p => p.name.trim().toLowerCase() === carga.produto.trim().toLowerCase());

    let updatedProducts: ProductItem[] = [];
    if (existingIndex >= 0) {
      updatedProducts = products.map((p, idx) => {
        if (idx === existingIndex) {
          const currentQty = Number(p.quantity) || 0;
          return {
            ...p,
            quantity: currentQty + qtyToAdd,
            salesMerchandiseQty: (Number(p.salesMerchandiseQty) || currentQty) + qtyToAdd,
            empresaFornecedora: carga.empresaFornecedora || p.empresaFornecedora
          };
        }
        return p;
      });
    } else {
      const newProduct: ProductItem = {
        id: 'prod-' + Date.now(),
        name: carga.produto,
        quantity: qtyToAdd,
        salesMerchandiseQty: qtyToAdd,
        unit: mappedUnit,
        weightPerUnit: 1,
        costPrice: carga.precoCusto || 5.0,
        salePrice: carga.precoVendaSugerido || 10.0,
        empresaFornecedora: carga.empresaFornecedora,
        segmento: 'Hortifruti / Carga Recebida',
        createdAt: new Date().toISOString()
      };
      updatedProducts = [newProduct, ...products];
    }

    setProducts(updatedProducts);
    localStorage.setItem('feiralivre_products', JSON.stringify(updatedProducts));

    // Marcar carga como enviada ao estoque
    const today = new Date().toLocaleDateString('pt-BR');
    const nowTime = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    setCargas(prev => prev.map(c => c.id === carga.id ? { ...c, enviadoAoEstoque: true, dataHoraEnvioEstoque: `${today} ${nowTime}` } : c));

    showNotification(`Mercadoria "${carga.produto}" enviada com sucesso ao estoque de vendas!`);
  };

  // Excluir carga
  const handleDeleteCarga = (cargaId: string) => {
    if (window.confirm('Tem certeza que deseja remover este registro de carga?')) {
      setCargas(prev => prev.filter(c => c.id !== cargaId));
      if (selectedCargaDetails?.id === cargaId) setSelectedCargaDetails(null);
      showNotification('Registro de carga removido.');
    }
  };

  // Filtragem e Busca
  const filteredCargas = useMemo(() => {
    return cargas.filter(c => {
      // Busca em Pedido pré-estabelecido, produto, fornecedor, vendedor, rastreio, nota fiscal
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matches = 
          c.produto.toLowerCase().includes(query) ||
          c.rastreioRegistro.toLowerCase().includes(query) ||
          c.empresaFornecedora.toLowerCase().includes(query) ||
          c.vendedor.toLowerCase().includes(query) ||
          c.notaFiscal.toLowerCase().includes(query) ||
          (c.clienteNotaFiscal && c.clienteNotaFiscal.toLowerCase().includes(query)) ||
          (c.clienteDocumento && c.clienteDocumento.toLowerCase().includes(query)) ||
          (c.clientePedidoPreEstabelecido && c.clientePedidoPreEstabelecido.toLowerCase().includes(query)) ||
          (c.numeroPedidoPreEstabelecido && c.numeroPedidoPreEstabelecido.toLowerCase().includes(query));
        if (!matches) return false;
      }

      if (filterAreaPedido !== 'todos' && c.areaPedidoStatus !== filterAreaPedido) {
        return false;
      }
      if (filterLiberacao !== 'todos' && c.liberacaoStatus !== filterLiberacao) {
        return false;
      }
      if (filterReserva !== 'todos' && c.tipoAlocacaoReserva !== filterReserva) {
        return false;
      }

      return true;
    });
  }, [cargas, searchTerm, filterAreaPedido, filterLiberacao, filterReserva]);

  // Estatísticas Rápidas
  const stats = useMemo(() => {
    return {
      total: cargas.length,
      liberadas: cargas.filter(c => c.liberacaoStatus === 'carga_liberada').length,
      noEstoque: cargas.filter(c => c.enviadoAoEstoque).length,
      emAndamentoFila: cargas.filter(c => c.areaPedidoStatus === 'pedido_em_andamento' || c.areaPedidoStatus === 'fila_de_pedido').length,
      prontaEntrega: cargas.filter(c => c.tipoAlocacaoReserva === 'pronta_entrega').length,
      reserva: cargas.filter(c => c.tipoAlocacaoReserva === 'estoque_reserva').length,
    };
  }, [cargas]);

  // Labels auxiliares
  const getAreaPedidoLabel = (status: CargaEntry['areaPedidoStatus']) => {
    switch (status) {
      case 'entregue':
        return { label: 'Entregue', color: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
      case 'pedido_em_andamento':
        return { label: 'Pedido em Andamento', color: 'bg-blue-100 text-blue-800 border-blue-300' };
      case 'fila_de_pedido':
        return { label: 'Fila de Pedido', color: 'bg-amber-100 text-amber-800 border-amber-300' };
      case 'aguardando_pagamento':
        return { label: 'Aguardando Pagamento', color: 'bg-purple-100 text-purple-800 border-purple-300' };
      case 'pagamento_feito':
        return { label: 'Pagamento Feito', color: 'bg-teal-100 text-teal-800 border-teal-300' };
      case 'pagamento_na_entrega':
        return { label: 'Pagamento na Entrega', color: 'bg-indigo-100 text-indigo-800 border-indigo-300' };
      default:
        return { label: status, color: 'bg-slate-100 text-slate-800 border-slate-300' };
    }
  };

  const getLiberacaoBadge = (status: CargaEntry['liberacaoStatus']) => {
    switch (status) {
      case 'carga_liberada':
        return { label: 'Carga & Descarga Liberada', icon: CheckCircle2, color: 'bg-emerald-600 text-white' };
      case 'em_descarga':
        return { label: 'Em Processo de Descarga', icon: RefreshCw, color: 'bg-amber-500 text-white animate-pulse' };
      case 'aguardando_descarga':
      default:
        return { label: 'Aguardando Descarga', icon: Clock, color: 'bg-slate-700 text-white' };
    }
  };

  return (
    <div
      id="carga-module-screen"
      data-curso-nome={CURSO_DB.nome}
      data-curso-termo={traduzirTermoCurso('component')}
      className="space-y-6 animate-fade-in pb-16 max-w-7xl mx-auto px-2 text-left"
    >
      {/* CABEÇALHO DO MÓDULO CARGA */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-emerald-950 rounded-[32px] p-6 md:p-8 text-white shadow-xl border border-slate-700/60 relative overflow-hidden">
        <div className="absolute -right-6 -bottom-6 opacity-10 pointer-events-none">
          <Truck size={220} />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-800/60 rounded-full border border-emerald-500/30 text-emerald-200 text-[10px] font-black uppercase tracking-wider">
              <Truck size={13} className="text-emerald-300" />
              Logística & Controle de Cargas de Venda
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Aba de Carga & Mercadorias de Vendas
            </h1>
            <p className="text-xs md:text-sm text-slate-300 font-medium max-w-2xl leading-relaxed">
              Vendedor &gt; Empresa Fornecedora &gt; Produto &gt; Rastreio &gt; Nota Fiscal.
              Controle completo de liberação de carga e descarga, conferência, chegada, embalamento e envio direto ao estoque de vendas.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              id="btn-nova-carga"
              onClick={handleOpenNewCarga}
              className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 rounded-2xl font-black text-xs transition-all shadow-lg flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <Plus size={16} />
              Registrar Nova Carga
            </button>
          </div>
        </div>

        {/* MÉTRICAS / CARDS RÁPIDOS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-slate-700/60 text-center">
          <div className="bg-slate-800/50 p-3 rounded-2xl border border-slate-700/40">
            <p className="text-[9px] uppercase font-bold text-slate-400">Total Cargas</p>
            <strong className="text-lg font-black text-white">{stats.total}</strong>
          </div>
          <div className="bg-slate-800/50 p-3 rounded-2xl border border-slate-700/40">
            <p className="text-[9px] uppercase font-bold text-emerald-400">Liberadas</p>
            <strong className="text-lg font-black text-emerald-400">{stats.liberadas}</strong>
          </div>
          <div className="bg-slate-800/50 p-3 rounded-2xl border border-slate-700/40">
            <p className="text-[9px] uppercase font-bold text-blue-400">No Estoque</p>
            <strong className="text-lg font-black text-blue-400">{stats.noEstoque}</strong>
          </div>
          <div className="bg-slate-800/50 p-3 rounded-2xl border border-slate-700/40">
            <p className="text-[9px] uppercase font-bold text-amber-400">Em Fila / Andamento</p>
            <strong className="text-lg font-black text-amber-400">{stats.emAndamentoFila}</strong>
          </div>
          <div className="bg-slate-800/50 p-3 rounded-2xl border border-slate-700/40">
            <p className="text-[9px] uppercase font-bold text-teal-400">Pronta Entrega</p>
            <strong className="text-lg font-black text-teal-300">{stats.prontaEntrega}</strong>
          </div>
          <div className="bg-slate-800/50 p-3 rounded-2xl border border-slate-700/40">
            <p className="text-[9px] uppercase font-bold text-purple-400">Estoque Reserva</p>
            <strong className="text-lg font-black text-purple-300">{stats.reserva}</strong>
          </div>
        </div>
      </div>

      {/* BARRA DE FILTROS E BUSCA POR PEDIDOS PRÉ-ESTABELECIDOS / PRODUTOS */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-slate-200 flex flex-col lg:flex-row items-center justify-between gap-4">
        {/* Campo de Busca por mercadorias de vendas */}
        <div className="relative w-full lg:max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="input-busca-mercadorias-carga"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por produto, rastreio, fornecedor, NF ou pedido..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {/* Filtros em Linha */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto justify-end">
          {/* Filtro Área do Pedido */}
          <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-200">
            <label className="text-[9px] font-extrabold uppercase text-slate-400">Área:</label>
            <select
              value={filterAreaPedido}
              onChange={(e) => setFilterAreaPedido(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="todos">Todos os Pedidos</option>
              <option value="fila_de_pedido">Fila de Pedido</option>
              <option value="pedido_em_andamento">Pedido em Andamento</option>
              <option value="entregue">Entregue</option>
              <option value="aguardando_pagamento">Aguardando Pagamento</option>
              <option value="pagamento_feito">Pagamento Feito</option>
              <option value="pagamento_na_entrega">Pagamento na Entrega</option>
            </select>
          </div>

          {/* Filtro Liberação */}
          <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-200">
            <label className="text-[9px] font-extrabold uppercase text-slate-400">Carga:</label>
            <select
              value={filterLiberacao}
              onChange={(e) => setFilterLiberacao(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="todos">Todas Liberações</option>
              <option value="aguardando_descarga">Aguardando Descarga</option>
              <option value="em_descarga">Em Descarga</option>
              <option value="carga_liberada">Carga Liberada</option>
            </select>
          </div>

          {/* Filtro Alocação Reserva */}
          <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-200">
            <label className="text-[9px] font-extrabold uppercase text-slate-400">Destino:</label>
            <select
              value={filterReserva}
              onChange={(e) => setFilterReserva(e.target.value)}
              className="bg-transparent text-xs font-bold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="todos">Pronta & Reserva</option>
              <option value="pronta_entrega">Pronta Entrega</option>
              <option value="estoque_reserva">Estoque Reserva</option>
            </select>
          </div>
        </div>
      </div>

      {/* TABELA / LISTA PRINCIPAL DE CARGAS */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 bg-slate-50/80 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-800 flex items-center gap-2">
              <Boxes size={16} className="text-emerald-600" />
              Fluxo de Mercadorias de Venda da Carga ({filteredCargas.length})
            </h3>
            <p className="text-[11px] text-slate-500 font-medium">
              Vendedor &gt; Empresa Fornecedora &gt; Produto &gt; Rastreio de Registro &gt; Nota Fiscal
            </p>
          </div>

          {searchTerm && (
            <p className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
              Filtro ativo por busca: "{searchTerm}"
            </p>
          )}
        </div>

        {filteredCargas.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-3">
            <Truck size={48} className="mx-auto text-slate-300" />
            <p className="text-sm font-bold text-slate-600">Nenhum registro de carga encontrado</p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Clique no botão "Registrar Nova Carga" acima para lançar uma nova entrega ou ajuste os termos de busca.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredCargas.map((carga) => {
              const areaBadge = getAreaPedidoLabel(carga.areaPedidoStatus);
              const libBadge = getLiberacaoBadge(carga.liberacaoStatus);
              const LibIcon = libBadge.icon;

              return (
                <div
                  key={carga.id}
                  className={cn(
                    "p-5 transition-all hover:bg-slate-50/70 flex flex-col xl:flex-row items-start xl:items-center justify-between gap-5",
                    carga.enviadoAoEstoque ? "bg-emerald-50/20" : ""
                  )}
                >
                  {/* Bloco 1: As Colunas Principais: Vendedor > Fornecedora > Produto > Rastreio > NF */}
                  <div className="space-y-2 max-w-xl w-full">
                    {/* Linha de Vendedor & Fornecedora */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-extrabold text-[10px] border border-slate-200">
                        <User size={11} className="text-slate-500" />
                        {carga.vendedor}
                      </div>
                      <p className="text-slate-300">&gt;</p>
                      <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-extrabold text-[10px] border border-slate-200 truncate max-w-xs">
                        <Building2 size={11} className="text-slate-500" />
                        {carga.empresaFornecedora}
                      </div>
                    </div>

                    {/* Linha do Produto */}
                    <div className="flex items-baseline gap-2">
                      <h4 className="text-base font-extrabold text-slate-900 tracking-tight">
                        {carga.produto}
                      </h4>
                      <p className="text-xs font-black text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-md">
                        {carga.quantidadeRecebida} {formatarUnidadeCarga(carga.quantidadeRecebida, carga.unidade)}
                      </p>
                      {carga.tipoAlocacaoReserva === 'pronta_entrega' ? (
                        <p className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                          Pronta Entrega ({carga.quantidadeProntaEntrega})
                        </p>
                      ) : (
                        <p className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                          Estoque Reserva ({carga.quantidadeEstoqueReserva})
                        </p>
                      )}
                    </div>

                    {/* Linha Rastreio de Registro > Nota Fiscal */}
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 font-mono">
                      <div className="inline-flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-bold">
                        <label className="text-[9px] text-slate-400 font-sans uppercase font-black">Rastreio:</label>
                        <p>{carga.rastreioRegistro}</p>
                        <button
                          title="Copiar Código de Rastreio"
                          onClick={() => {
                            navigator.clipboard.writeText(carga.rastreioRegistro);
                            showNotification('Rastreio copiado para área de transferência!');
                          }}
                          className="hover:text-emerald-600 ml-0.5 cursor-pointer"
                        >
                          <Copy size={11} />
                        </button>
                      </div>

                      <div className="inline-flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded text-slate-700 font-bold">
                        <FileText size={11} className="text-slate-400" />
                        <label className="text-[9px] text-slate-400 font-sans uppercase font-black">NF:</label>
                        <p>{carga.notaFiscal}</p>
                      </div>

                      {carga.clienteNotaFiscal && (
                        <div className="inline-flex items-center gap-1 bg-amber-50 border border-amber-200/70 px-2 py-0.5 rounded text-amber-900 font-bold">
                          <UserCheck size={11} className="text-amber-600" />
                          <label className="text-[9px] text-amber-600 font-sans uppercase font-black">Cliente NF:</label>
                          <p className="font-sans font-extrabold">{carga.clienteNotaFiscal}</p>
                          {carga.clienteDocumento && (
                            <p className="text-[10px] text-amber-700/80 font-mono font-normal">({carga.clienteDocumento})</p>
                          )}
                        </div>
                      )}

                      <p className="text-[10px] text-slate-400 font-sans">
                        Chegada: {carga.dataHoraChegada}
                      </p>
                    </div>

                    {/* Aviso de Pedido Pré-estabelecido se houver */}
                    {carga.isPedidoPreEstabelecido && (
                      <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 rounded-md">
                        <ShoppingCart size={11} />
                        Pedido Pré-estabelecido: {carga.clientePedidoPreEstabelecido || 'Cliente Cadastrado'} ({carga.numeroPedidoPreEstabelecido || 'Reserva'})
                      </div>
                    )}
                  </div>

                  {/* Bloco 2: Status & Verificações Integradas */}
                  <div className="flex flex-wrap items-center gap-2.5 w-full xl:w-auto">
                    {/* Verificação da Área do Pedido */}
                    <div className="space-y-1">
                      <p className="text-[8px] font-black uppercase tracking-wider text-slate-400">Área do Pedido</p>
                      <div className="relative">
                        <select
                          value={carga.areaPedidoStatus}
                          onChange={(e) => handleUpdateAreaPedido(carga.id, e.target.value as any)}
                          className={cn(
                            "text-[10px] font-extrabold uppercase px-2.5 py-1.5 rounded-xl border appearance-none pr-6 cursor-pointer focus:outline-none transition-all",
                            areaBadge.color
                          )}
                        >
                          <option value="fila_de_pedido">Fila de Pedido</option>
                          <option value="pedido_em_andamento">Pedido em Andamento</option>
                          <option value="entregue">Entregue</option>
                          <option value="aguardando_pagamento">Aguardando Pagamento</option>
                          <option value="pagamento_feito">Pagamento Feito</option>
                          <option value="pagamento_na_entrega">Pagamento na Entrega</option>
                        </select>
                        <ChevronDown size={12} className="absolute right-1.5 top-1/2 -translate-y-1/2 pointer-events-none opacity-60" />
                      </div>
                    </div>

                    {/* Liberação de Carga e Descarga */}
                    <div className="space-y-1">
                      <p className="text-[8px] font-black uppercase tracking-wider text-slate-400">Carga & Descarga</p>
                      <button
                        title="Clique para alternar o status de liberação"
                        onClick={() => handleToggleLiberacao(carga.id)}
                        className={cn(
                          "text-[10px] font-extrabold px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95",
                          libBadge.color
                        )}
                      >
                        <LibIcon size={12} />
                        {libBadge.label}
                      </button>
                    </div>

                    {/* Recebimento & Conferência */}
                    <div className="space-y-1">
                      <p className="text-[8px] font-black uppercase tracking-wider text-slate-400">Conferência</p>
                      <select
                        value={carga.conferenciaStatus}
                        onChange={(e) => handleUpdateConferencia(carga.id, e.target.value as any)}
                        className={cn(
                          "text-[10px] font-extrabold uppercase px-2.5 py-1.5 rounded-xl border focus:outline-none cursor-pointer",
                          carga.conferenciaStatus === 'conferido_ok'
                            ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                            : carga.conferenciaStatus === 'com_avarias'
                            ? "bg-red-50 text-red-800 border-red-300"
                            : "bg-slate-100 text-slate-700 border-slate-300"
                        )}
                      >
                        <option value="pendente">Pendente</option>
                        <option value="conferido_ok">Conferido 100% Ok</option>
                        <option value="com_avarias">Com Avarias</option>
                      </select>
                    </div>

                    {/* Destino da Conferência (Venda Imediata vs Separação) */}
                    <div className="space-y-1">
                      <p className="text-[8px] font-black uppercase tracking-wider text-slate-400">Destino</p>
                      <select
                        value={carga.destinoConferencia}
                        onChange={(e) => handleUpdateDestino(carga.id, e.target.value as any)}
                        className="text-[10px] font-extrabold uppercase px-2 py-1.5 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 focus:outline-none cursor-pointer"
                      >
                        <option value="venda_imediata">Venda Imediata</option>
                        <option value="separacao_encomenda">Separação Pedido</option>
                        <option value="aguardando_definicao">Aguardando</option>
                      </select>
                    </div>

                    {/* Embalamento / Empacotamento */}
                    <div className="space-y-1">
                      <p className="text-[8px] font-black uppercase tracking-wider text-slate-400">Embalamento</p>
                      <select
                        value={carga.embalamentoStatus}
                        onChange={(e) => handleUpdateEmbalamento(carga.id, e.target.value as any)}
                        className={cn(
                          "text-[10px] font-extrabold uppercase px-2 py-1.5 rounded-xl border focus:outline-none cursor-pointer",
                          carga.embalamentoStatus === 'empacotado_pronto'
                            ? "bg-teal-50 text-teal-800 border-teal-300"
                            : carga.embalamentoStatus === 'em_empacotamento'
                            ? "bg-amber-50 text-amber-800 border-amber-300"
                            : "bg-slate-100 text-slate-700 border-slate-200"
                        )}
                      >
                        <option value="aguardando_embalagem">Aguardando</option>
                        <option value="em_empacotamento">Embalando</option>
                        <option value="empacotado_pronto">Pronto Embalado</option>
                      </select>
                    </div>
                  </div>

                  {/* Bloco 3: Botão de Envio ao Estoque e Ações */}
                  <div className="flex items-center gap-2 w-full xl:w-auto justify-end pt-2 xl:pt-0 border-t xl:border-t-0 border-slate-100">
                    {carga.enviadoAoEstoque ? (
                      <div className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-black uppercase">
                        <CheckCircle2 size={15} />
                        No Estoque de Vendas
                      </div>
                    ) : (
                      <button
                        id={`btn-enviar-estoque-${carga.id}`}
                        onClick={() => handleSendToSalesStock(carga)}
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase flex items-center gap-1.5 shadow-sm hover:shadow transition-all cursor-pointer active:scale-95"
                      >
                        <ArrowDownToLine size={15} />
                        Recebido, Pro Estoque
                      </button>
                    )}

                    <button
                      title="Ver Detalhes & Checklist da Carga"
                      onClick={() => setSelectedCargaDetails(carga)}
                      className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
                    >
                      <FileText size={17} />
                    </button>

                    <button
                      title="Excluir Registro"
                      onClick={() => handleDeleteCarga(carga.id)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all cursor-pointer"
                    >
                      <X size={17} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL DETALHES DA CARGA & CHECKLIST DE CONFERÊNCIA */}
      <AnimatePresence>
        {selectedCargaDetails && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl border border-slate-200 text-left"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full inline-block">
                    Ficha de Conferência & Liberação
                  </p>
                  <h3 className="text-xl font-black text-slate-900 mt-1">
                    {selectedCargaDetails.produto}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono">
                    Rastreio: {selectedCargaDetails.rastreioRegistro} | NF: {selectedCargaDetails.notaFiscal}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedCargaDetails(null)}
                  className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-all cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Grid de Informações Detalhadas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-1">
                  <label className="text-[9px] font-black uppercase text-slate-400 block">Vendedor Responsável</label>
                  <p className="font-bold text-slate-800">{selectedCargaDetails.vendedor}</p>
                </div>
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-1">
                  <label className="text-[9px] font-black uppercase text-slate-400 block">Empresa Fornecedora</label>
                  <p className="font-bold text-slate-800">{selectedCargaDetails.empresaFornecedora}</p>
                </div>
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-1">
                  <label className="text-[9px] font-black uppercase text-slate-400 block">Chegada da Carga</label>
                  <p className="font-bold text-slate-800">{selectedCargaDetails.dataHoraChegada}</p>
                </div>
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-1">
                  <label className="text-[9px] font-black uppercase text-slate-400 block">
                    {selectedCargaDetails.quantidadeEsperada <= 1 && selectedCargaDetails.quantidadeRecebida <= 1
                      ? 'Quantidade Esperada e Recebida'
                      : 'Quantidades Esperadas e Recebidas'}
                  </label>
                  <p className="font-bold text-slate-800">
                    Esperado: {selectedCargaDetails.quantidadeEsperada} {formatarUnidadeCarga(selectedCargaDetails.quantidadeEsperada, selectedCargaDetails.unidade)} | Recebido: {selectedCargaDetails.quantidadeRecebida} {formatarUnidadeCarga(selectedCargaDetails.quantidadeRecebida, selectedCargaDetails.unidade)}
                  </p>
                </div>
                {selectedCargaDetails.clienteNotaFiscal && (
                  <div className="bg-amber-50/70 p-3.5 rounded-2xl border border-amber-200/80 space-y-1 sm:col-span-2">
                    <label className="text-[9px] font-black uppercase text-amber-600 flex items-center gap-1">
                      <UserCheck size={12} /> Cliente da Nota Fiscal
                    </label>
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="font-black text-amber-950 text-sm">{selectedCargaDetails.clienteNotaFiscal}</p>
                      {selectedCargaDetails.clienteDocumento && (
                        <p className="bg-white/80 border border-amber-200 px-2 py-0.5 rounded text-amber-900 font-mono text-xs">
                          {selectedCargaDetails.clienteDocumento}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Checklist de Recebimento e Conferência */}
              <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-200/60 space-y-3">
                <h4 className="text-xs font-black uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                  <ShieldCheck size={16} className="text-emerald-600" />
                  Recebimento e Conferência das Mercadorias de Vendas
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedCargaDetails.checklistConferencia.embalagemIntegra}
                      onChange={(e) => {
                        const updated = {
                          ...selectedCargaDetails,
                          checklistConferencia: { ...selectedCargaDetails.checklistConferencia, embalagemIntegra: e.target.checked }
                        };
                        setSelectedCargaDetails(updated);
                        setCargas(prev => prev.map(c => c.id === updated.id ? updated : c));
                      }}
                      className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                    />
                    Embalagem e Caixas Íntegras
                  </label>
                  <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedCargaDetails.checklistConferencia.frescorQualidade}
                      onChange={(e) => {
                        const updated = {
                          ...selectedCargaDetails,
                          checklistConferencia: { ...selectedCargaDetails.checklistConferencia, frescorQualidade: e.target.checked }
                        };
                        setSelectedCargaDetails(updated);
                        setCargas(prev => prev.map(c => c.id === updated.id ? updated : c));
                      }}
                      className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                    />
                    Frescor & Padrão de Qualidade
                  </label>
                  <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedCargaDetails.checklistConferencia.validadeLoteOk}
                      onChange={(e) => {
                        const updated = {
                          ...selectedCargaDetails,
                          checklistConferencia: { ...selectedCargaDetails.checklistConferencia, validadeLoteOk: e.target.checked }
                        };
                        setSelectedCargaDetails(updated);
                        setCargas(prev => prev.map(c => c.id === updated.id ? updated : c));
                      }}
                      className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                    />
                    Lote & Rastreabilidade Conformes
                  </label>
                  <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedCargaDetails.checklistConferencia.pesoConferido}
                      onChange={(e) => {
                        const updated = {
                          ...selectedCargaDetails,
                          checklistConferencia: { ...selectedCargaDetails.checklistConferencia, pesoConferido: e.target.checked }
                        };
                        setSelectedCargaDetails(updated);
                        setCargas(prev => prev.map(c => c.id === updated.id ? updated : c));
                      }}
                      className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                    />
                    Pesagem / Contagem Aferida
                  </label>
                </div>
              </div>

              {/* Botões de Ação no Rodapé do Modal */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  {!selectedCargaDetails.enviadoAoEstoque ? (
                    <button
                      onClick={() => {
                        handleSendToSalesStock(selectedCargaDetails);
                        setSelectedCargaDetails(prev => prev ? { ...prev, enviadoAoEstoque: true } : null);
                      }}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase flex items-center gap-2 shadow cursor-pointer active:scale-95"
                    >
                      <ArrowDownToLine size={15} />
                      Enviar Pro Estoque de Vendas
                    </button>
                  ) : (
                    <p className="text-xs font-extrabold text-emerald-700 flex items-center gap-1.5">
                      <CheckCircle2 size={16} /> Já integrado ao estoque de vendas
                    </p>
                  )}
                </div>

                <button
                  onClick={() => setSelectedCargaDetails(null)}
                  className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL REGISTRAR NOVA CARGA */}
      <AnimatePresence>
        {showNewCargaModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-3xl p-6 md:p-8 max-w-2xl w-full max-h-[92vh] overflow-y-auto space-y-6 shadow-2xl border border-slate-200 text-left"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
                    <Truck size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900">Registrar Entrada de Carga</h3>
                    <p className="text-xs text-slate-500">
                      Fluxo: Vendedor &gt; Fornecedora &gt; Produto &gt; Rastreio &gt; Nota Fiscal
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowNewCargaModal(false)}
                  className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-all cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleCreateCarga} className="space-y-4 text-xs font-medium">
                {/* 1. Colunas Principais: Vendedor & Fornecedora */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-500 block">Vendedor Responsável</label>
                    <input
                      type="text"
                      value={formVendedor}
                      onChange={(e) => setFormVendedor(e.target.value)}
                      placeholder="Nome do vendedor"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-500 block">Empresa Fornecedora</label>
                    <input
                      type="text"
                      value={formFornecedor}
                      onChange={(e) => setFormFornecedor(e.target.value)}
                      placeholder="Ex: Agro Vale / Box Ceasa"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* 2. Produto, Rastreio e Nota Fiscal */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black uppercase text-slate-500 block">
                      Nome da Mercadoria / Produto *
                    </label>
                    {availableProducts.length > 0 && (
                      <p className="text-[9px] font-semibold text-emerald-600">
                        {availableProducts.length} produto{availableProducts.length > 1 ? 's' : ''} salvo{availableProducts.length > 1 ? 's' : ''} disponível
                      </p>
                    )}
                  </div>

                  <div className="relative">
                    <input
                      type="text"
                      required
                      list="lista-produtos-salvos"
                      value={formProduto}
                      onChange={(e) => handleSelectProduct(e.target.value)}
                      placeholder="Selecione ou digite o nome do produto..."
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                    <datalist id="lista-produtos-salvos">
                      {availableProducts.map(p => {
                        const mQtd = p.salesMerchandiseQty || p.weightPerUnit || p.quantity || 0;
                        return (
                          <option key={p.id || p.name} value={p.name}>
                            {p.quantity <= 1 ? 'Quantidade' : 'Quantidades'}: {p.quantity} | {mQtd <= 1 ? 'Mercadoria de venda' : 'Mercadorias de vendas'}: {mQtd} {formatarUnidadeCarga(mQtd, p.unit)}
                          </option>
                        );
                      })}
                    </datalist>
                  </div>

                  {/* Atalhos rápidos para selecionar produtos salvos */}
                  {availableProducts.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <p className="text-[9px] text-slate-400 font-bold uppercase">Produtos Salvos:</p>
                      {availableProducts.slice(0, 5).map(p => (
                        <button
                          key={p.id || p.name}
                          type="button"
                          onClick={() => handleSelectProduct(p.name)}
                          className={cn(
                            "text-[10px] font-semibold px-2 py-0.5 rounded-lg border transition-all cursor-pointer",
                            formProduto.toLowerCase() === p.name.toLowerCase()
                              ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                              : "bg-white text-slate-700 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/50"
                          )}
                        >
                          {p.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-500 block">Rastreio de Registro</label>
                    <input
                      type="text"
                      value={formRastreio}
                      onChange={(e) => setFormRastreio(e.target.value)}
                      placeholder="Ex: RST-TOM-2026-001"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-500 block">Nota Fiscal (NF-e / Danfe)</label>
                    <input
                      type="text"
                      value={formNotaFiscal}
                      onChange={(e) => setFormNotaFiscal(e.target.value)}
                      placeholder="Ex: NF-e 003.819-S1"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                  </div>
                </div>

                {/* Coluna de Cliente da Nota Fiscal */}
                <div className="p-3 bg-amber-50/40 rounded-2xl border border-amber-200/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[10px] font-black uppercase text-amber-900 flex items-center gap-1.5">
                      <UserCheck size={13} className="text-amber-600" />
                      Cliente da Nota Fiscal (Destinatário)
                    </label>
                    <p className="text-[9px] font-bold text-amber-600 bg-amber-100/60 px-2 py-0.5 rounded-md">
                      Nota Fiscal / DANFE
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="sm:col-span-2 space-y-1">
                      <input
                        type="text"
                        list="lista-clientes-nf"
                        value={formClienteNotaFiscal}
                        onChange={(e) => setFormClienteNotaFiscal(e.target.value)}
                        placeholder="Nome do cliente destinatário na nota..."
                        className="w-full bg-white border border-amber-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                      />
                      <datalist id="lista-clientes-nf">
                        {availableCustomers.map(c => (
                          <option key={c} value={c} />
                        ))}
                      </datalist>
                    </div>

                    <div className="space-y-1">
                      <input
                        type="text"
                        value={formClienteDoc}
                        onChange={(e) => setFormClienteDoc(e.target.value)}
                        placeholder="CPF ou CNPJ (Opcional)"
                        className="w-full bg-white border border-amber-200 rounded-xl py-2 px-3 text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                      />
                    </div>
                  </div>

                  {/* Atalhos rápidos de clientes salvos */}
                  {availableCustomers.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <p className="text-[8px] text-amber-700/70 font-black uppercase">Clientes Recentes:</p>
                      {availableCustomers.slice(0, 4).map(c => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setFormClienteNotaFiscal(c)}
                          className={cn(
                            "text-[9px] font-bold px-2 py-0.5 rounded-md border transition-all cursor-pointer",
                            formClienteNotaFiscal === c
                              ? "bg-amber-600 text-white border-amber-600 shadow-xs"
                              : "bg-white text-slate-700 border-amber-200 hover:border-amber-400 hover:bg-amber-50"
                          )}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* 3. Chegada e Quantidades */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-black uppercase text-slate-500 block">
                        {Number(formQtdEsperada || 0) > 1 ? 'Quantidades Esperadas' : 'Quantidade Esperada'}
                      </label>
                      <p className="text-[8px] font-semibold text-slate-400">Página Produto</p>
                    </div>
                    <input
                      type="number"
                      value={formQtdEsperada}
                      onChange={(e) => setFormQtdEsperada(e.target.value ? Number(e.target.value) : '')}
                      placeholder="Quantidade salva do produto"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-black uppercase text-slate-500 block">
                        {Number(formQtdRecebida || 0) > 1 ? 'Quantidades Recebidas' : 'Quantidade Recebida'}
                      </label>
                      <p className="text-[8px] font-semibold text-emerald-600">Mercadoria de venda</p>
                    </div>
                    <input
                      type="number"
                      value={formQtdRecebida}
                      onChange={(e) => {
                        const val = e.target.value ? Number(e.target.value) : '';
                        setFormQtdRecebida(val);
                        if (typeof val === 'number') {
                          setFormQtdPronta(Math.ceil(val * 0.7));
                          setFormQtdReserva(Math.floor(val * 0.3));
                        }
                      }}
                      placeholder="Quantidade cadastrada"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-500 block">
                      {Number(formQtdRecebida || 0) > 1 ? 'Mercadorias de vendas' : 'Mercadoria de venda'}
                    </label>
                    <select
                      value={formUnidade}
                      onChange={(e) => setFormUnidade(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                    >
                      <option value="cx">Caixa / Caixas</option>
                      <option value="kg">Quilo / Quilos</option>
                      <option value="sc">Saco / Sacos</option>
                      <option value="fd">Fardo / Fardos</option>
                      <option value="un">Unidade / Unidades</option>
                    </select>
                  </div>
                </div>

                {/* 4. Área do Pedido & Liberação de Carga/Descarga */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-500 block">Área do Pedido</label>
                    <select
                      value={formAreaPedido}
                      onChange={(e) => setFormAreaPedido(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                    >
                      <option value="fila_de_pedido">Fila de Pedido</option>
                      <option value="pedido_em_andamento">Pedido em Andamento</option>
                      <option value="entregue">Entregue</option>
                      <option value="aguardando_pagamento">Aguardando Pagamento</option>
                      <option value="pagamento_feito">Pagamento Feito</option>
                      <option value="pagamento_na_entrega">Pagamento na Entrega</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-500 block">Liberação Carga & Descarga</label>
                    <select
                      value={formLiberacao}
                      onChange={(e) => setFormLiberacao(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                    >
                      <option value="aguardando_descarga">Aguardando Descarga</option>
                      <option value="em_descarga">Em Descarga no Pátio</option>
                      <option value="carga_liberada">Carga Liberada & Descarregada</option>
                    </select>
                  </div>
                </div>

                {/* 5. Destino de Conferência e Embalamento */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-500 block">Conferência para Venda / Separação</label>
                    <select
                      value={formDestinoConferencia}
                      onChange={(e) => setFormDestinoConferencia(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                    >
                      <option value="venda_imediata">Pronto para Venda Imediata</option>
                      <option value="separacao_encomenda">Separação para Pedidos Pré-estabelecidos</option>
                      <option value="aguardando_definicao">Aguardando Definição</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-500 block">Embalamento / Empacotamento</label>
                    <select
                      value={formEmbalamento}
                      onChange={(e) => setFormEmbalamento(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                    >
                      <option value="aguardando_embalagem">Aguardando Embalamento</option>
                      <option value="em_empacotamento">Em Empacotamento</option>
                      <option value="empacotado_pronto">Empacotado & Pronto</option>
                    </select>
                  </div>
                </div>

                {/* 6. Mercadorias Reservas (Pronta Entrega vs Estoque Reserva) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-500 block">Alocação</label>
                    <select
                      value={formAlocacao}
                      onChange={(e) => setFormAlocacao(e.target.value as any)}
                      className="w-full bg-white border border-slate-200 rounded-xl py-1.5 px-2 text-xs font-semibold text-slate-800 focus:outline-none cursor-pointer"
                    >
                      <option value="pronta_entrega">Pronta Entrega</option>
                      <option value="estoque_reserva">Estoque Reserva</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-500 block">
                      {Number(formQtdPronta || 0) > 1 ? 'Quantidades Pronta Entrega' : 'Quantidade Pronta Entrega'}
                    </label>
                    <input
                      type="number"
                      value={formQtdPronta}
                      onChange={(e) => setFormQtdPronta(e.target.value ? Number(e.target.value) : '')}
                      className="w-full bg-white border border-slate-200 rounded-xl py-1.5 px-2 text-xs font-semibold text-slate-800 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-500 block">
                      {Number(formQtdReserva || 0) > 1 ? 'Quantidades Reserva' : 'Quantidade Reserva'}
                    </label>
                    <input
                      type="number"
                      value={formQtdReserva}
                      onChange={(e) => setFormQtdReserva(e.target.value ? Number(e.target.value) : '')}
                      className="w-full bg-white border border-slate-200 rounded-xl py-1.5 px-2 text-xs font-semibold text-slate-800 focus:outline-none"
                    />
                  </div>
                </div>

                {/* 7. Preços de Custo e Venda */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-500 block">Preço de Custo (R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formPrecoCusto}
                      onChange={(e) => setFormPrecoCusto(e.target.value ? Number(e.target.value) : '')}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-800 focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-500 block">Preço de Venda Sugerido (R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formPrecoVenda}
                      onChange={(e) => setFormPrecoVenda(e.target.value ? Number(e.target.value) : '')}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-800 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Pedido pré-estabelecido checkbox */}
                <div className="bg-indigo-50/60 p-3 rounded-2xl border border-indigo-100 space-y-2">
                  <label className="flex items-center gap-2 text-xs font-bold text-indigo-950 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formIsPedidoPre}
                      onChange={(e) => setFormIsPedidoPre(e.target.checked)}
                      className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                    />
                    Esta carga é destinada a um Pedido Pré-estabelecido / Encomenda
                  </label>
                  {formIsPedidoPre && (
                    <input
                      type="text"
                      value={formClientePedido}
                      onChange={(e) => setFormClientePedido(e.target.value)}
                      placeholder="Nome do cliente ou restaurante encomendante"
                      className="w-full bg-white border border-indigo-200 rounded-xl py-1.5 px-3 text-xs font-semibold text-slate-800 focus:outline-none"
                    />
                  )}
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowNewCargaModal(false)}
                    className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-md cursor-pointer active:scale-95"
                  >
                    Confirmar e Salvar Carga
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* TOAST FLUTUANTE DE NOTIFICAÇÃO */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 border border-slate-800 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs font-black uppercase tracking-wider"
          >
            <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
            <p>{toastMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
