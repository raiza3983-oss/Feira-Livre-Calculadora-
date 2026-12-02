import React, { useEffect, useState } from 'react';
import { CURSO_DB, buscarTermoCurso } from '../cursoDatabase';

const traduzirTermoCurso = (termo: string) => buscarTermoCurso(termo)?.significado || termo;

type Menu = { id: number; title: string; options: string[] };
type Selected = { menuId: number; menuTitle: string; option: string };
type RecordItem = {
  id: string;
  createdAt: string;
  selected: Selected[];
  explanations: string[];
  conclusion: string;
  reflection: string;
};

const STORAGE_KEY = 'identificar-organico-registros-v1';

const MENUS: Menu[] = [
  {
    id: 1,
    title: 'Plantas',
    options: [
      'Abóbora', 'Acelga', 'Aipo', 'Alface', 'Alho', 'Alho-poró', 'Batata', 'Beringela',
      'Beterraba', 'Brócolis', 'Cebola', 'Cenoura', 'Couve', 'Couve-flor', 'Ervilha',
      'Aspargo', 'Espinafre', 'Feijão', 'Manjericão', 'Milho', 'Morango', 'Nabo',
      'Pepino', 'Pimentão', 'Rabanete', 'Salsa', 'Tomate'
    ]
  },
  {
    id: 2,
    title: 'Manejo e Cuidados',
    options: [
      'Horário ideal para regar', 'Técnicas de irrigação', 'Aproveitamento da água da chuva',
      'Adição de matéria orgânica', 'Compostagem doméstica', 'Plantas adaptadas ao clima',
      'Cobertura do solo (mulching)', 'Aeração do solo', 'Adubos verdes', 'Podas e limpeza',
      'Monitoramento das plantas', 'Controle natural de pragas', 'Armadilhas para insetos',
      'Plantas repelentes'
    ]
  },
  {
    id: 3,
    title: 'Prevenção e Saúde',
    options: [
      'Irrigação na quantidade correta', 'Espaçamento adequado', 'Podas e remoção de folhas mortas',
      'Mulching', 'Associação/consórcio de culturas', 'Monitoramento regular de pragas e sinais de doença'
    ]
  },
  {
    id: 4,
    title: 'Planejamento e Técnicas de Plantio',
    options: [
      'Seleção de sementes e mudas', 'Preparo do solo antes do plantio', 'Plantio direto com sementes',
      'Plantio em bandejas e sementeiras', 'Plantio por mudas e transplante', 'Plantio por enxertos',
      'Cultivo em vasos e jardineiras', 'Plantio em canteiros elevados', 'Plantio em espiral de ervas',
      'Espaçamento entre plantas', 'Uso de estacas e suportes', 'Associação de culturas',
      'Planejamento do ciclo de plantio', 'Adubação orgânica', 'Barreiras físicas de proteção',
      'Manejo integrado do solo', 'Cultivo por estações do ano', 'Plantio escalonado e replantio'
    ]
  },
  {
    id: 5,
    title: 'Técnicas',
    options: [
      'Tipos de cultivo: hortaliças, frutas, ervas e ornamentais', 'Escolha do local para cultivo',
      'Avaliação da incidência de luz solar', 'Cultivo em meia-sombra', 'Proteção contra sombra e calor excessivo',
      'Ventilação adequada', 'Proteção contra ventos fortes', 'Adaptação a diferentes espaços',
      'Cultivo em sacadas e varandas', 'Escolha de vasos e recipientes', 'Cultivo em jardins verticais',
      'Posicionamento das plantas conforme a luz', 'Uso de iluminação artificial (grow lights)',
      'Rotação de vasos e plantas móveis', 'Proteção contra excesso de sol e calor',
      'Proteção contra chuvas intensas', 'Proteção contra frio e geadas', 'Adaptação das plantas ao clima local'
    ]
  },
  {
    id: 6,
    title: 'Sustentabilidade',
    options: [
      'Observação visual das folhas, caules e raízes', 'Identificação de deficiências nutricionais',
      'Acompanhamento do crescimento das plantas', 'Medição da produtividade',
      'Identificação precoce de pragas e doenças', 'Controle natural de pragas e doenças',
      'Registro das observações da horta', 'Acompanhamento do desenvolvimento e das colheitas',
      'Uso de aplicativos para monitoramento', 'Poda de limpeza', 'Poda de formação',
      'Poda apical (pinçamento)', 'Controle de brotos laterais e desbaste',
      'Remoção de flores e frutos em excesso (raleio)', 'Higienização das ferramentas de poda',
      'Reaproveitamento de resíduos da horta', 'Compostagem de resíduos vegetais',
      'Reciclagem e aproveitamento de materiais no cultivo'
    ]
  },
  {
    id: 7,
    title: 'Colheita',
    options: [
      'Identificação do momento certo para colher', 'Colheita gradual e contínua',
      'Uso correto de ferramentas de colheita', 'Horários ideais para colher',
      'Colheita de hortaliças folhosas', 'Colheita de frutas e legumes',
      'Colheita de raízes e tubérculos', 'Colheita de ervas aromáticas',
      'Colheita de plantas frutíferas', 'Colheita de leguminosas e vagens',
      'Remoção cuidadosa de frutos e legumes', 'Higienização das ferramentas de colheita',
      'Armazenamento adequado dos alimentos', 'Armazenamento de hortaliças folhosas',
      'Armazenamento de frutas e legumes', 'Conservação de ervas aromáticas',
      'Armazenamento de raízes e tubérculos', 'Consumo consciente e planejamento das refeições',
      'Conservação, geleias e fermentação', 'Armazenamento de sementes para futuros plantios',
      'Redução do desperdício e aproveitamento da colheita'
    ]
  },
  {
    id: 8,
    title: 'Compostagem',
    options: [
      'Materiais que podem ser utilizados na compostagem', 'Materiais que devem ser evitados',
      'Escolha do local e recipiente para compostagem', 'Separação de materiais verdes e marrons',
      'Proporção entre materiais ricos em carbono e nitrogênio', 'Montagem das camadas da composteira',
      'Aeração e revolvimento do composto', 'Controle da umidade', 'Monitoramento da temperatura',
      'Tempo de decomposição e identificação do composto pronto', 'Passo a passo da compostagem doméstica',
      'Aplicação do composto diretamente no solo', 'Uso do composto em vasos e canteiros',
      'Composto como cobertura do solo (mulching)', 'Preparação e uso de fertilizante líquido',
      'Cultivo de brotos a partir de restos vegetais', 'Reaproveitamento de resíduos orgânicos',
      'Benefícios da compostagem para a fertilidade do solo'
    ]
  }
];

// Explicações-base dos assuntos detalhados no material organizado durante o curso.
const EXPLANATIONS: Record<string, string> = {
  'Horário ideal para regar': 'Prefira as horas mais frescas, especialmente o início da manhã. Regue junto à base da planta e verifique a umidade do solo para evitar tanto a seca quanto o encharcamento.',
  'Técnicas de irrigação': 'Escolha a técnica conforme a cultura e o espaço disponível. Direcione a água à região das raízes e procure reduzir perdas por escorrimento e evaporação.',
  'Aproveitamento da água da chuva': 'A captação pode complementar a irrigação. Armazene a água em recipiente limpo e tampado, protegido contra mosquitos e contaminação.',
  'Adição de matéria orgânica': 'A matéria orgânica melhora a estrutura do solo e favorece sua atividade biológica. Utilize composto pronto ou esterco bem curtido.',
  'Compostagem doméstica': 'Separe resíduos adequados, alterne materiais verdes e marrons e acompanhe umidade e aeração até obter composto escuro, homogêneo e com cheiro terroso.',
  'Cobertura do solo (mulching)': 'A cobertura ajuda a conservar a umidade, proteger a superfície do solo e reduzir plantas espontâneas. Evite manter material úmido encostado no caule.',
  'Espaçamento adequado': 'O espaço entre plantas deve considerar o porte adulto e as necessidades de luz, água e circulação de ar de cada espécie.',
  'Escolha do local para cultivo': 'Avalie luz solar, ventilação, acesso à água e proteção contra calor, vento ou chuva excessivos antes de escolher o local.',
  'Escolha de vasos e recipientes': 'O recipiente deve comportar as raízes e o desenvolvimento da planta. Verifique o volume, a estabilidade e a presença de furos de drenagem.',
  'Cultivo em sacadas e varandas': 'Organize vasos e suportes considerando luz, vento, drenagem, peso e segurança. Jardins verticais podem aproveitar melhor espaços pequenos.',
  'Acompanhamento do crescimento das plantas': 'Observe folhas, caules, flores e frutos regularmente. Registre datas e medidas para acompanhar o desenvolvimento e reconhecer mudanças.',
  'Poda de formação': 'A poda de formação orienta a estrutura da planta conforme a espécie e o objetivo do cultivo. Use ferramentas limpas e evite cortes desnecessários.',
  'Reciclagem e aproveitamento de materiais no cultivo': 'Materiais reaproveitados podem virar vasos, suportes e estruturas, desde que estejam limpos, sejam seguros e ofereçam estabilidade e drenagem.',
  'Colheita de raízes e tubérculos': 'O momento depende da espécie e do ciclo de cultivo. Solte o solo com cuidado para retirar os produtos sem cortes ou danos.',
  'Colheita de frutas e legumes': 'Observe os sinais de maturação próprios de cada espécie, como tamanho, cor e firmeza. Retire com cuidado para não ferir a planta.',
  'Consumo consciente e planejamento das refeições': 'Planeje o consumo conforme a quantidade colhida e a durabilidade dos alimentos. Priorize os itens mais perecíveis para reduzir desperdícios.',
  'Conservação, geleias e fermentação': 'Mantenha higiene rigorosa e siga receitas testadas. Não improvise acidez, processamento ou armazenamento de conservas em temperatura ambiente.',
  'Materiais que devem ser evitados': 'Evite carnes, ossos, laticínios, alimentos oleosos, plantas doentes ou infestadas e materiais contaminados, que podem causar odores, atrair animais ou espalhar problemas.',
  'Materiais que podem ser utilizados na compostagem': 'Podem ser usados restos crus de frutas e verduras, folhas secas, podas sadias, borra de café, cascas de ovos e papel ou papelão sem revestimentos inadequados.',
  'Controle da umidade': 'Mantenha o composto úmido como uma esponja torcida, sem encharcar. Acrescente materiais secos quando houver excesso de água.',
  'Aeração e revolvimento do composto': 'Revolver o material favorece a entrada de ar e a decomposição. Ajuste a frequência às condições e ao volume da composteira.'
};

function explain(option: string, menuTitle: string) {
  return (
    EXPLANATIONS[option] ||
    `${option}. Este assunto pertence ao menu ${menuTitle}. Observe as necessidades da espécie e as condições do local, e aplique as orientações correspondentes do material do curso.`
  );
}

export default function IdentificarOrganico() {
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [tab, setTab] = useState<'menus' | 'resultado' | 'observacoes'>('menus');
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [current, setCurrent] = useState<RecordItem | null>(null);
  const [reflection, setReflection] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'warn'; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      try {
        setRecords(JSON.parse(data));
      } catch {
        setRecords([]);
      }
    }
  }, []);

  function showFeedback(type: 'success' | 'warn', text: string) {
    setFeedback({ type, text });
    setTimeout(() => {
      setFeedback(prev => (prev?.text === text ? null : prev));
    }, 3500);
  }

  function persist(next: RecordItem[]) {
    setRecords(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  function generate() {
    const chosen = MENUS.flatMap(menu =>
      menu.options
        .filter(option => selected[`${menu.id}:${option}`])
        .map(option => ({ menuId: menu.id, menuTitle: menu.title, option }))
    );
    if (!chosen.length) {
      showFeedback('warn', 'Selecione pelo menos uma opção.');
      return;
    }
    const explanations = chosen.map(item => explain(item.option, item.menuTitle));
    const titles = [...new Set(chosen.map(item => item.menuTitle))];
    const conclusion = `As ${chosen.length} opções selecionadas abrangem ${titles.join(', ')}. Em conjunto, os assuntos permitem relacionar o planejamento, o manejo, o acompanhamento das plantas, a colheita e o aproveitamento dos recursos. Considere as características de cada espécie e as condições locais ao aplicar as orientações.`;
    setCurrent({
      id: editingId || String(Date.now()),
      createdAt: new Date().toLocaleString('pt-BR'),
      selected: chosen,
      explanations,
      conclusion,
      reflection
    });
    setTab('resultado');
  }

  function save() {
    if (!current) return;
    const item = { ...current, reflection };
    const found = records.find(r => r.id === item.id);
    persist(found ? records.map(r => (r.id === item.id ? item : r)) : [item, ...records]);
    setCurrent(item);
    setEditingId(null);
    showFeedback('success', 'Resultado e reflexão salvos neste dispositivo.');
  }

  function openRecord(item: RecordItem) {
    setCurrent(item);
    setReflection(item.reflection);
    setEditingId(item.id);
    setTab('resultado');
  }

  function removeRecord(id: string) {
    persist(records.filter(r => r.id !== id));
    if (current?.id === id) setCurrent(null);
    setConfirmDeleteId(null);
    showFeedback('success', 'Registro excluído.');
  }

  const count = Object.values(selected).filter(Boolean).length;

  return (
    <main
      className="min-h-screen bg-slate-50 px-4 py-5 text-slate-800"
      data-curso-nome={CURSO_DB.nome}
      data-curso-termo={traduzirTermoCurso('component')}
    >
      <div className="mx-auto max-w-3xl space-y-5">
        <header className="rounded-3xl bg-emerald-800 p-6 text-white shadow">
          <div className="text-sm font-semibold text-emerald-100">FEIRA LIVRE CALCULADORA</div>
          <h1 className="mt-2 text-3xl font-extrabold">🌱 Identificar Orgânico</h1>
        </header>

        {feedback && (
          <div
            className={`rounded-2xl px-4 py-3 text-sm font-bold shadow-sm ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                : 'bg-amber-50 border border-amber-200 text-amber-800'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <nav className="grid grid-cols-3 gap-2 rounded-2xl bg-white p-2 shadow-sm">
          {(['menus', 'resultado', 'observacoes'] as const).map(t => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-xl px-2 py-3 text-sm font-bold cursor-pointer ${
                tab === t ? 'bg-emerald-700 text-white' : 'text-slate-600'
              }`}
            >
              {t === 'menus' ? 'Menus' : t === 'resultado' ? 'Resultado' : 'Observações salvas'}
            </button>
          ))}
        </nav>

        {tab === 'menus' && (
          <section className="space-y-4">
            <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">
              <strong>Selecionadas: {count}</strong>
              <button
                type="button"
                onClick={() => setSelected({})}
                className="font-semibold text-rose-700 cursor-pointer"
              >
                Limpar seleção
              </button>
            </div>
            {MENUS.map(menu => (
              <section key={menu.id} className="rounded-2xl bg-white p-5 shadow-sm">
                <h2 className="mb-4 text-lg font-extrabold text-emerald-900">
                  {menu.id}. {menu.title}
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {menu.options.map(option => {
                    const key = `${menu.id}:${option}`;
                    return (
                      <label
                        key={key}
                        className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={!!selected[key]}
                          onChange={() => setSelected(old => ({ ...old, [key]: !old[key] }))}
                          className="mt-0.5 h-4 w-4 accent-emerald-700"
                        />
                        <div>{option}</div>
                      </label>
                    );
                  })}
                </div>
              </section>
            ))}
            <button
              type="button"
              onClick={generate}
              className="w-full rounded-2xl bg-emerald-700 px-5 py-4 font-extrabold text-white cursor-pointer"
            >
              Gerar resultado ({count})
            </button>
          </section>
        )}

        {tab === 'resultado' && (
          <section className="space-y-4">
            {!current ? (
              <div className="rounded-2xl bg-white p-6 text-center">
                Selecione opções nos menus e gere um resultado.
              </div>
            ) : (
              <>
                <div className="rounded-2xl bg-white p-5 shadow-sm">
                  <h2 className="text-xl font-extrabold text-emerald-900">
                    Resultado das opções selecionadas
                  </h2>
                  {current.selected.map((item, i) => (
                    <article
                      key={`${item.menuId}-${item.option}`}
                      className="border-b border-slate-100 py-4 last:border-0"
                    >
                      <div className="text-xs font-bold uppercase text-emerald-700">
                        Menu {item.menuId} — {item.menuTitle}
                      </div>
                      <h3 className="mt-1 font-bold">
                        {i + 1}. {item.option}
                      </h3>
                      <p className="mt-2 text-sm leading-6">{current.explanations[i]}</p>
                    </article>
                  ))}
                  <div className="mt-4 rounded-xl bg-emerald-50 p-4">
                    <h3 className="font-extrabold text-emerald-900">Conclusão integrada</h3>
                    <p className="mt-2 text-sm leading-6">{current.conclusion}</p>
                  </div>
                </div>
                <div className="rounded-2xl bg-white p-5 shadow-sm">
                  <h2 className="text-xl font-extrabold text-emerald-900">Minha Reflexão Final</h2>
                  <textarea
                    value={reflection}
                    onChange={e => setReflection(e.target.value)}
                    rows={5}
                    placeholder="Escreva suas ideias e pensamentos..."
                    className="mt-3 w-full rounded-xl border border-slate-300 p-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={save}
                    className="mt-3 w-full rounded-xl bg-emerald-700 px-4 py-3 font-bold text-white cursor-pointer"
                  >
                    Salvar resultado e reflexão
                  </button>
                </div>
              </>
            )}
          </section>
        )}

        {tab === 'observacoes' && (
          <section className="space-y-3">
            <h2 className="text-xl font-extrabold text-emerald-900">Observações salvas</h2>
            {!records.length ? (
              <div className="rounded-2xl bg-white p-6 text-center">
                Nenhum resultado salvo neste dispositivo.
              </div>
            ) : (
              records.map(record => (
                <article key={record.id} className="rounded-2xl bg-white p-4 shadow-sm">
                  <h3 className="font-bold text-emerald-900">
                    {record.selected.length} opção(ões) — {record.createdAt}
                  </h3>
                  <p className="mt-2 text-sm">
                    {record.selected.map(item => item.option).join(' • ')}
                  </p>
                  <p className="mt-2 text-sm text-slate-600">
                    Reflexão: {record.reflection || 'Não registrada.'}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openRecord(record)}
                      className="rounded-lg bg-emerald-100 px-4 py-2 text-sm font-bold text-emerald-900 cursor-pointer"
                    >
                      Consultar / editar
                    </button>
                    {confirmDeleteId === record.id ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => removeRecord(record.id)}
                          className="rounded-lg bg-rose-600 px-3 py-2 text-sm font-bold text-white cursor-pointer"
                        >
                          Confirmar exclusão
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-bold text-slate-600 cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(record.id)}
                        className="px-3 py-2 text-sm font-bold text-rose-700 cursor-pointer"
                      >
                        Excluir
                      </button>
                    )}
                  </div>
                </article>
              ))
            )}
          </section>
        )}
      </div>
    </main>
  );
}
