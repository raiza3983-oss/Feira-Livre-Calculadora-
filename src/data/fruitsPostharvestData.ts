export interface VarietyPostharvestSpec {
  name: string;
  tempC: string;
  humidityPct: string;
  shelfLife: string;
  visualTraits: string;
  guidance: string;
  /** Assinatura cromática dominante desta variedade para diferenciação óptica offline */
  colorProfile?: 'green' | 'dark-green' | 'yellow' | 'orange' | 'red' | 'bicolor-red-green' | 'purple-black' | 'brown' | 'pink-magenta' | 'cream';
  elongationHint?: 'globose' | 'oval' | 'elongated';
}

export interface FruitVisualSignature {
  /** Cores externas ou internas predominantes observadas em fotos da fruta */
  primaryColors: Array<'red' | 'orange' | 'yellow' | 'lime-green' | 'dark-green' | 'purple-black' | 'brown' | 'pink-magenta' | 'cream'>;
  /** Formato geométrico típico: 1.0 = esférico, 1.25 = oval/piriforme, >1.55 = alongado */
  aspectRatioTarget: number;
  /** Rugosidade/textura superficial: 'smooth' (lisa/cerosa), 'medium' (levemente porosa/pruína), 'rough' (escamas, espinhos, reticulada, brácteas) */
  surfaceTexture: 'smooth' | 'medium' | 'rough';
  /** Presença frequente de gradiente bicolor (ex: manga Tommy, caju, maçã Gala, goiaba aberta) */
  bicolorTendency: number; // 0.0 a 1.0
  /** Brilho especular típico da epiderme */
  glossiness: 'high' | 'moderate' | 'matte';
}

export interface Fruit {
  id: string;
  name: string;
  scientific: string;
  region: string;
  varieties: string[];
  /** Temperatura recomendada de conservação refrigerada (validada por espécie/maturação) */
  tempIdeal: string;
  /** Faixa de umidade relativa do ar recomendada no armazenamento */
  humidityIdeal: string;
  /** Prazo estimado de conservação refrigerada vs. ambiente */
  shelfLife: string;
  /** Fisiologia pós-colheita */
  respiration: 'Climatérico' | 'Não climatérico';
  /** Sensibilidade a dano por frio (chilling injury) */
  chillingSensitivity: string;
  /** Ponto de colheita e índices de maturidade */
  harvest: string;
  /** Manejo de armazenamento, atmosfera e etileno */
  storage: string;
  /** Sinais críticos, distúrbios fisiológicos e orientações fitossanitárias */
  notes: string;
  /** Parâmetros específicos por variedade/cultivar quando aplicável */
  varietySpecs: VarietyPostharvestSpec[];
  /** Assinatura morfológica e espectral para o classificador TensorFlow.js offline */
  visualSignature: FruitVisualSignature;
}

/**
 * Catálogo Técnico Validado de Frutas Brasileiras e Comerciais (52 espécies)
 * Parâmetros baseados em literatura de pós-colheita tropical e temperada
 * (Embrapa Agroindústria Tropical, Embrapa Mandioca e Fruticultura, Embrapa Clima Temperado e CEAGESP).
 */
export const FRUITS_CATALOG: Fruit[] = [
  {
    id: 'abacate',
    name: 'Abacate',
    scientific: 'Persea americana',
    region: 'Nacional e comercial',
    varieties: ['Hass', 'Margarida', 'Breda', 'Fortuna', 'Geada', 'Quintal'],
    tempIdeal: '5 °C a 13 °C (varia por raça/cultivar)',
    humidityIdeal: '85% a 90%',
    shelfLife: '14 a 28 dias refrigerado · 4 a 7 dias em 22 °C',
    respiration: 'Climatérico',
    chillingSensitivity: 'Alta nas cultivares tropicais (< 10 °C); moderada no Hass (< 4,5 °C)',
    harvest: 'Teor de matéria seca mínima (21% a 23% no Hass; 18% a 20% em tropicais), perda do brilho intenso da casca e calibre comercial.',
    storage: 'Resfriar conforme a raça botânica: antilhanas/híbridas (Geada, Fortuna) entre 10 °C e 13 °C; Hass firme entre 5 °C e 7 °C. Sensível ao etileno exógeno.',
    notes: 'Escurecimento da polpa e feixes vasculares indica dano por frio ou sobrematuração; antracnose manifesta manchas circulares escuras no amadurecimento.',
    varietySpecs: [
      {
        name: 'Hass',
        tempC: '5 °C a 7 °C (firme) · 2 °C a 4 °C (maduro)',
        humidityPct: '85% a 90%',
        shelfLife: '21 a 28 dias refrigerado · 5 a 7 dias ambiente',
        visualTraits: 'Casca rugosa espessa, verde-escura na colheita passando a roxo-escura/preta quando maduro.',
        guidance: 'Teor mínimo de 23% de matéria seca na colheita; suporta cadeia fria mais baixa que variedades tropicais.',
        colorProfile: 'purple-black',
        elongationHint: 'oval'
      },
      {
        name: 'Margarida',
        tempC: '8 °C a 10 °C (firme)',
        humidityPct: '85% a 90%',
        shelfLife: '14 a 21 dias refrigerado · 4 a 6 dias ambiente',
        visualTraits: 'Fruto grande globoso (600 g a 900 g), casca verde espessa levemente rugosa.',
        guidance: 'Híbrido guatemalense × antilhano de safra tardia; não refrigerar abaixo de 7 °C enquanto firme.',
        colorProfile: 'dark-green',
        elongationHint: 'globose'
      },
      {
        name: 'Breda / Fortuna / Quintal',
        tempC: '10 °C a 13 °C (de vez) · 7 °C a 8 °C (maduro)',
        humidityPct: '85% a 90%',
        shelfLife: '10 a 18 dias refrigerado · 3 a 5 dias ambiente',
        visualTraits: 'Formato piriforme, casca verde lisa e brilhante mesmo após amadurecer.',
        guidance: 'Sensíveis ao escurecimento interno por frio se mantidos abaixo de 10 °C antes da maturação.',
        colorProfile: 'green',
        elongationHint: 'oval'
      }
    ],
    visualSignature: {
      primaryColors: ['dark-green', 'lime-green', 'purple-black'],
      aspectRatioTarget: 1.28,
      surfaceTexture: 'medium',
      bicolorTendency: 0.15,
      glossiness: 'moderate'
    }
  },
  {
    id: 'abacaxi',
    name: 'Abacaxi',
    scientific: 'Ananas comosus',
    region: 'Nacional e comercial',
    varieties: ['Pérola', 'Smooth Cayenne', 'BRS Vitória', 'Jupi'],
    tempIdeal: '7 °C a 12 °C',
    humidityIdeal: '85% a 90%',
    shelfLife: '14 a 28 dias refrigerado · 4 a 7 dias ambiente',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Alta abaixo de 7 °C (escurecimento interno próximo ao cilindro central)',
    harvest: 'Mínimo de 12 °Brix de sólidos solúveis, achatamento dos frutilhos ("olhos") e início do amarelecimento basal conforme a distância do mercado.',
    storage: 'Frutos "pintados" (meia-cor) exigem 10 °C a 12 °C; frutos maduros suportam 7 °C a 10 °C. Manter pedúnculo aparado (2 cm) e tratado contra podridão-negra.',
    notes: 'Não acumula açúcar após colhido. Escurecimento translúcido interno (mancha-fisiológica) ocorre entre 5 °C e 6 °C e só aparece ao cortar.',
    varietySpecs: [
      {
        name: 'Pérola',
        tempC: '8 °C a 12 °C',
        humidityPct: '85% a 90%',
        shelfLife: '14 a 21 dias refrigerado · 4 a 6 dias ambiente',
        visualTraits: 'Formato cônico, casca verde-amarelada mesmo maduro, polpa branco-pérola suculenta.',
        guidance: 'A casca pode permanecer parcialmente verde com polpa já doce (≥ 12 °Brix); evitar empilhamento horizontal sem berço.',
        colorProfile: 'green',
        elongationHint: 'oval'
      },
      {
        name: 'Smooth Cayenne (Havaí)',
        tempC: '7 °C a 10 °C (maduro) · 10 °C a 12 °C (pintado)',
        humidityPct: '85% a 90%',
        shelfLife: '18 a 28 dias refrigerado · 5 a 7 dias ambiente',
        visualTraits: 'Formato cilíndrico-ovalado robusto, casca alaranjado-amarela quando maduro e polpa amarela.',
        guidance: 'Maior acidez titulável e boa resistência de transporte quando colhido com 25% a 50% de casca amarela.',
        colorProfile: 'yellow',
        elongationHint: 'oval'
      },
      {
        name: 'BRS Vitória',
        tempC: '8 °C a 11 °C',
        humidityPct: '85% a 90%',
        shelfLife: '15 a 24 dias refrigerado · 5 a 7 dias ambiente',
        visualTraits: 'Folhas da coroa sem espinhos, cilindro uniforme e casca amarela intensa na maturação.',
        guidance: 'Elevado teor de açúcares (frequentemente > 14 °Brix) e menor incidência de escurecimento interno.',
        colorProfile: 'yellow',
        elongationHint: 'oval'
      }
    ],
    visualSignature: {
      primaryColors: ['yellow', 'orange', 'lime-green'],
      aspectRatioTarget: 1.42,
      surfaceTexture: 'rough',
      bicolorTendency: 0.45,
      glossiness: 'moderate'
    }
  },
  {
    id: 'acerola',
    name: 'Acerola',
    scientific: 'Malpighia emarginata',
    region: 'Tropical e regional',
    varieties: ['Junko', 'Olivier', 'Flor Branca', 'Cabocla', 'BRS Sertaneja'],
    tempIdeal: '0 °C a 2 °C (madura) · 7 °C a 8 °C (de vez)',
    humidityIdeal: '90% a 95%',
    shelfLife: '6 a 10 dias refrigerada · 1 a 2 dias ambiente',
    respiration: 'Climatérico',
    chillingSensitivity: 'Frutos verdes/de vez sofrem dano abaixo de 5 °C; maduros toleram 0 °C a 2 °C',
    harvest: 'Para mesa/suco imediato: casca vermelha brilhante (≥ 7 °Brix). Para indústria de vitamina C: estádio verde-fisiológico ("de vez").',
    storage: 'Pré-resfriamento rápido nas primeiras 2 horas após colheita em bandejas rasas perfuradas (máx. 10 cm de camada) para evitar esmagamento.',
    notes: 'Taxa respiratória altíssima; amolece e fermenta em menos de 36 h sob calor ambiente. Para polpa congelada, conservar a -18 °C (até 12 meses).',
    varietySpecs: [
      {
        name: 'Olivier / Cabocla (Mesa e Polpa)',
        tempC: '0 °C a 2 °C (vermelha)',
        humidityPct: '90% a 95%',
        shelfLife: '6 a 8 dias refrigerada · 24 a 36 h ambiente',
        visualTraits: 'Fruto trilobado vermelho-escarlate brilhante, epiderme muito fina.',
        guidance: 'Manusear pelo pedúnculo e embalar em cumbucas PET ventiladas de 250 g a 500 g.',
        colorProfile: 'red',
        elongationHint: 'globose'
      },
      {
        name: 'Junko (Verde Vitamina C)',
        tempC: '7 °C a 8 °C',
        humidityPct: '90% a 95%',
        shelfLife: '8 a 12 dias refrigerada · 2 a 3 dias ambiente',
        visualTraits: 'Fruto firme verde-claro a amarelado antes da síntese de antocianinas.',
        guidance: 'Destinada à extração industrial de ácido ascórbico; manter acima de 6 °C para evitar manchas de frio.',
        colorProfile: 'green',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['red', 'orange'],
      aspectRatioTarget: 1.02,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.2,
      glossiness: 'high'
    }
  },
  {
    id: 'acai',
    name: 'Açaí',
    scientific: 'Euterpe oleracea',
    region: 'Amazônia e áreas irrigadas',
    varieties: ['BRS Pará', 'BRS Pai d’Égua', 'Açaí-preto (violáceo)', 'Açaí-branco (verde)'],
    tempIdeal: '0 °C a 4 °C (fruto in natura) · -18 °C (polpa)',
    humidityIdeal: '85% a 90%',
    shelfLife: '2 a 4 dias (fruto resfriado) · 12 a 24 h ambiente · 6 a 12 meses polpa a -18 °C',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Baixa no fruto maduro resfriado por curto período',
    harvest: 'Cachos com frutos negro-violáceos recobertos por pruína cinza-azulada ("açaí tuíra"), desprendendo facilmente das ráquilas.',
    storage: 'Acondicionar frutos limpos em basquetas plásticas vazadas (nunca sacos abafados ao sol) entre 0 °C e 4 °C e despolpar em até 24–48 horas.',
    notes: 'Exige branqueamento térmico (80 °C por 10 s seguido de resfriamento rápido, conforme MAPA/ANVISA) antes do despolpamento para inativação de patógenos como Trypanosoma cruzi.',
    varietySpecs: [
      {
        name: 'Açaí Violáceo / BRS Pará',
        tempC: '0 °C a 4 °C (fruto) · -18 °C (polpa)',
        humidityPct: '85% a 90%',
        shelfLife: '48 a 72 h (fruto resfriado) · 12 h ambiente',
        visualTraits: 'Bagas esféricas pequenas (1,2 a 1,5 cm) roxo-escuras quase pretas com camada de pruína fosca.',
        guidance: 'Transportar à sombra com ventilação; processar com água potável clorada e branqueamento obrigatório.',
        colorProfile: 'purple-black',
        elongationHint: 'globose'
      },
      {
        name: 'Açaí-branco (Tingui)',
        tempC: '2 °C a 5 °C (fruto) · -18 °C (polpa)',
        humidityPct: '85% a 90%',
        shelfLife: '48 a 72 h (fruto resfriado)',
        visualTraits: 'Bagas esféricas verde-oliva brilhantes a opacas na maturação plena (sem antocianinas).',
        guidance: 'Mesma exigência sanitária de branqueamento térmico e congelamento imediato da polpa.',
        colorProfile: 'dark-green',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['purple-black'],
      aspectRatioTarget: 1.0,
      surfaceTexture: 'medium',
      bicolorTendency: 0.05,
      glossiness: 'matte'
    }
  },
  {
    id: 'araca',
    name: 'Araçá',
    scientific: 'Psidium cattleyanum e Psidium guineense',
    region: 'Nativo (Mata Atlântica, Sul e Cerrado)',
    varieties: ['Araçá-amarelo (Ya-cy)', 'Araçá-vermelho (Irapuã)', 'Araçá-do-campo'],
    tempIdeal: '6 °C a 8 °C',
    humidityIdeal: '90% a 95%',
    shelfLife: '5 a 8 dias refrigerado · 1 a 2 dias ambiente',
    respiration: 'Climatérico',
    chillingSensitivity: 'Moderada abaixo de 5 °C (manchas pardas na epiderme)',
    harvest: 'Mudança completa da cor de fundo (amarelo-ouro ou vermelho-vinho) mantendo firmeza leve ao toque, com cálice persistente.',
    storage: 'Embalar em bandejas rasas com filme perfurado entre 6 °C e 8 °C; não empilhar mais de duas camadas de frutos.',
    notes: 'Epiderme delicada e alta atividade respiratória; excelente aptidão para congelamento de polpa (-18 °C) quando muito maduro.',
    varietySpecs: [
      {
        name: 'Araçá-amarelo (Cultivar Ya-cy)',
        tempC: '6 °C a 8 °C',
        humidityPct: '90% a 95%',
        shelfLife: '5 a 7 dias refrigerado · 1 a 2 dias ambiente',
        visualTraits: 'Baga globosa pequena (2,5 a 4 cm) amarelo-intensa lisa coroada pelo cálice.',
        guidance: 'Colher pela manhã nas horas frescas e refrigerar imediatamente.',
        colorProfile: 'yellow',
        elongationHint: 'globose'
      },
      {
        name: 'Araçá-vermelho / Roxo',
        tempC: '5 °C a 7 °C',
        humidityPct: '90% a 95%',
        shelfLife: '6 a 8 dias refrigerado · 2 dias ambiente',
        visualTraits: 'Baga globosa vermelho-escura a grená brilhante com polpa esbranquiçada a rosada.',
        guidance: 'Ligeiramente mais firme que o amarelo; separar frutos rachados pela chuva.',
        colorProfile: 'red',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['yellow', 'red'],
      aspectRatioTarget: 1.05,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.15,
      glossiness: 'high'
    }
  },
  {
    id: 'bacuri',
    name: 'Bacuri',
    scientific: 'Platonia insignis',
    region: 'Amazônia Oriental e Meio-Norte',
    varieties: ['Tipos regionais com sementes', 'Clones partenocárpicos (mais polpa)'],
    tempIdeal: '10 °C a 12 °C (fruto inteiro) · -18 °C (polpa)',
    humidityIdeal: '85% a 90%',
    shelfLife: '10 a 15 dias refrigerado · 5 a 7 dias ambiente',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Moderada abaixo de 8 °C (exsudação resinosa e escurecimento da casca)',
    harvest: 'Coleta imediata após queda natural do fruto maduro sobre solo limpo/forrado; casca amarelo-citrina a pardacenta aromática.',
    storage: 'Casca grossa resinosa protege a polpa branca interna; conservar entre 10 °C e 12 °C em local ventilado sem amontoamento excessivo.',
    notes: 'Manchas de látex amarelo na casca são naturais da espécie, porém trincas profundas na queda permitem fermentação interna da polpa.',
    varietySpecs: [
      {
        name: 'Bacuri Regional (Fruto Inteiro)',
        tempC: '10 °C a 12 °C',
        humidityPct: '85% a 90%',
        shelfLife: '10 a 15 dias refrigerado · 5 a 7 dias ambiente',
        visualTraits: 'Fruto ovalado robusto de casca grossa amarelo-pardacenta com pontuações resinosas.',
        guidance: 'Despolpar em ambiente higienizado; polpa congelada a -18 °C mantém aroma intenso por até 12 meses.',
        colorProfile: 'yellow',
        elongationHint: 'oval'
      }
    ],
    visualSignature: {
      primaryColors: ['yellow', 'brown'],
      aspectRatioTarget: 1.22,
      surfaceTexture: 'medium',
      bicolorTendency: 0.25,
      glossiness: 'moderate'
    }
  },
  {
    id: 'banana',
    name: 'Banana',
    scientific: 'Musa spp.',
    region: 'Nacional e comercial',
    varieties: ['Prata / BRS Platina', 'Nanica (Cavendish)', 'Terra', 'Maçã / BRS Princesa', 'Ouro'],
    tempIdeal: '13 °C a 14 °C',
    humidityIdeal: '85% a 95%',
    shelfLife: '14 a 28 dias (verde 13–14 °C) · 3 a 6 dias madura em ambiente',
    respiration: 'Climatérico',
    chillingSensitivity: 'Muito alta abaixo de 12 °C ("friagem": casca acinzentada/opaca com feixes escuros sob a epiderme)',
    harvest: 'Grau de enchimento das pencas (3/4 gorda para transporte longo; gorda com quinas arredondadas para mercado local), ainda em estádio verde (grau 1 ou 2 de Von Loesecke).',
    storage: 'Manter estritamente entre 13 °C e 14 °C com ventilação constante para remoção de calor vital e etileno; climatização controlada usa 15 °C a 18 °C.',
    notes: 'Jamais armazenar em geladeira doméstica (4 °C) se desejar preservar a cor amarela da casca. Pintas de senescência ("pintada") indicam pico de doçura, não doença; já podridão-da-coroa escurece o almofadão.',
    varietySpecs: [
      {
        name: 'Prata / BRS Platina',
        tempC: '13 °C a 14 °C',
        humidityPct: '90% a 95%',
        shelfLife: '18 a 25 dias (verde 13–14 °C) · 4 a 6 dias madura',
        visualTraits: 'Frutos retos a levemente curvos, 5 quinas discretas, amarelo-claro vivo quando madura.',
        guidance: 'Tolera até 12,5 °C por curto período, mas ideal comercial é 13,5 °C; boa resistência ao despencamento.',
        colorProfile: 'yellow',
        elongationHint: 'elongated'
      },
      {
        name: 'Nanica / Caturra (Cavendish)',
        tempC: '13,5 °C a 14,5 °C',
        humidityPct: '90% a 95%',
        shelfLife: '14 a 21 dias (verde 14 °C) · 3 a 5 dias madura',
        visualTraits: 'Fruto comprido e recurvado, cilíndrico sem quinas vivas, casca amarelo-ouro a pintada.',
        guidance: 'Mais sensível ao frio (< 13 °C) e ao amassamento mecânico que a Prata; usar protetores de polietileno.',
        colorProfile: 'yellow',
        elongationHint: 'elongated'
      },
      {
        name: 'Terra (Comprida / Pacovan)',
        tempC: '12 °C a 14 °C',
        humidityPct: '85% a 90%',
        shelfLife: '20 a 28 dias refrigerada · 6 a 10 dias ambiente',
        visualTraits: 'Fruto grande (22 a 30 cm) com quinas pronunciadas, casca amarelo-alaranjada que escurece na maturação plena.',
        guidance: 'Consumida cozida/assada inclusive com casca escura, desde que a polpa salmão esteja firme e sem mofo.',
        colorProfile: 'orange',
        elongationHint: 'elongated'
      },
      {
        name: 'Maçã / BRS Princesa',
        tempC: '13 °C a 14 °C',
        humidityPct: '90% a 95%',
        shelfLife: '12 a 18 dias refrigerada · 3 a 5 dias madura',
        visualTraits: 'Fruto mais curto, roliço, casca muito fina amarelo-clara e polpa branca aromática.',
        guidance: 'Casca racha se houver queda brusca de umidade (< 80%) seguida de reumidificação.',
        colorProfile: 'yellow',
        elongationHint: 'elongated'
      }
    ],
    visualSignature: {
      primaryColors: ['yellow', 'lime-green'],
      aspectRatioTarget: 2.15,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.25,
      glossiness: 'moderate'
    }
  },
  {
    id: 'biriba',
    name: 'Biribá',
    scientific: 'Annona mucosa',
    region: 'Amazônia e Mata Atlântica',
    varieties: ['Tipos regionais lisos e de proeminências longas'],
    tempIdeal: '12 °C a 15 °C',
    humidityIdeal: '85% a 90%',
    shelfLife: '5 a 8 dias a 13 °C · 2 a 3 dias ambiente',
    respiration: 'Climatérico',
    chillingSensitivity: 'Alta abaixo de 11 °C (escurecimento imediato dos bicos carpelares)',
    harvest: 'Início da mudança de verde-claro para amarelo-limão nas bases das proeminências (aréolas), ainda firme.',
    storage: 'Acondicionar individualmente em rede de espuma (foam net) em caixa de camada única a 12–15 °C.',
    notes: 'Os bicos da casca oxidam e ficam pretos ao menor atrito mecânico mesmo com a polpa mucilaginosa interna intacta; avaliar firmeza e odor.',
    varietySpecs: [
      {
        name: 'Biribá Regional Amazônico',
        tempC: '12 °C a 15 °C',
        humidityPct: '85% a 90%',
        shelfLife: '5 a 8 dias refrigerado · 2 a 3 dias ambiente',
        visualTraits: 'Sincarpo amarelo-vivo coberto por saliências cônicas macias que escurecem nas pontas.',
        guidance: 'Colher de vez com tesoura e embalar com proteção individual imediata.',
        colorProfile: 'yellow',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['yellow', 'lime-green'],
      aspectRatioTarget: 1.12,
      surfaceTexture: 'rough',
      bicolorTendency: 0.3,
      glossiness: 'matte'
    }
  },
  {
    id: 'cacau',
    name: 'Cacau',
    scientific: 'Theobroma cacao',
    region: 'Bahia, Pará, Espírito Santo e Rondônia',
    varieties: ['Forasteiro (Comum)', 'Trinitário (Clones CCN 51, PS 1319)', 'Crioulo / Catongo'],
    tempIdeal: '12 °C a 15 °C (fruto fresco) · 20 °C a 25 °C seco (amêndoa 7% umidade)',
    humidityIdeal: '85% a 90% (fruto fresco) · 65% a 70% (amêndoas secas)',
    shelfLife: '7 a 12 dias (fruto íntegro) · 6 a 12 meses (amêndoas fermentadas e secas)',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Fruto fresco escurece o pericarpo abaixo de 10 °C',
    harvest: 'Mudança da cor dos sulcos do fruto (verde para amarelo no Forasteiro; vermelho-vinho para alaranjado nos clones trinitários) e som oco suave ao toque.',
    storage: 'Frutos inteiros aguardam quebra à sombra ventilada por até 3–5 dias (pré-condicionamento da polpa) antes da fermentação (5 a 7 dias) e secagem até 7% de umidade.',
    notes: 'Descartar frutos com manchas negras endurecidas (vassoura-de-bruxa ou podridão-parda por Phytophthora) antes de misturar a polpa mucilaginosa.',
    varietySpecs: [
      {
        name: 'Forasteiro / Cacau Comum',
        tempC: '13 °C a 15 °C (fruto para polpa)',
        humidityPct: '85% a 90%',
        shelfLife: '8 a 12 dias (fruto fechado)',
        visualTraits: 'Cabaça sulcada oblonga verde quando imatura e amarelo-ouro intenso quando madura.',
        guidance: 'Quebrar sem cortar as sementes internas; polpa branca rende suco/geleia (-18 °C congelada).',
        colorProfile: 'yellow',
        elongationHint: 'elongated'
      },
      {
        name: 'Clones Trinitários (CCN 51 / PS 1319)',
        tempC: '13 °C a 15 °C (fruto) · ≤ 25 °C (amêndoa seca)',
        humidityPct: '85% a 90% (fruto) · < 70% (amêndoa)',
        shelfLife: '7 a 10 dias (fruto fechado)',
        visualTraits: 'Cabaça alongada rugosa vermelho-púrpura passando a vermelho-alaranjado nos sulcos.',
        guidance: 'Observar a cor do fundo dos sulcos para evitar colher frutos imaturos sem açúcar suficiente na polpa.',
        colorProfile: 'red',
        elongationHint: 'elongated'
      }
    ],
    visualSignature: {
      primaryColors: ['yellow', 'orange', 'red', 'brown'],
      aspectRatioTarget: 1.75,
      surfaceTexture: 'rough',
      bicolorTendency: 0.4,
      glossiness: 'moderate'
    }
  },
  {
    id: 'caja',
    name: 'Cajá',
    scientific: 'Spondias mombin',
    region: 'Norte e Nordeste',
    varieties: ['Clones regionais selecionados (Cajá-mirim / Taperebá)'],
    tempIdeal: '9 °C a 10 °C (fruto fresco) · -18 °C (polpa)',
    humidityIdeal: '85% a 90%',
    shelfLife: '6 a 9 dias refrigerado · 2 a 3 dias ambiente',
    respiration: 'Climatérico',
    chillingSensitivity: 'Alta abaixo de 8 °C (depressões aquosas e perda do aroma característico)',
    harvest: 'Frutos "de vez" (amarelo-esverdeados firmes) colhidos manualmente ou aparados em redes limpas antes de baterem no chão.',
    storage: 'Pré-resfriar a 9–10 °C em caixas rasas higienizadas; se colhido totalmente maduro do chão, sanitizar em água clorada e despolpar em até 24 h.',
    notes: 'Perfurações puntiformes com amolecimento circunvizinho podem indicar mosca-das-frutas; separar imediatamente do lote.',
    varietySpecs: [
      {
        name: 'Cajá / Taperebá Selecionado',
        tempC: '9 °C a 10 °C',
        humidityPct: '85% a 90%',
        shelfLife: '6 a 9 dias refrigerado · 2 dias ambiente',
        visualTraits: 'Drupa elipsoidal pequena (3 a 4,5 cm) amarelo-alaranjada lisa e muito aromática.',
        guidance: 'Evitar geladeira doméstica abaixo de 7 °C no fruto in natura; para armazenamento longo, congelar polpa a -18 °C.',
        colorProfile: 'orange',
        elongationHint: 'oval'
      }
    ],
    visualSignature: {
      primaryColors: ['orange', 'yellow'],
      aspectRatioTarget: 1.35,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.15,
      glossiness: 'high'
    }
  },
  {
    id: 'caju',
    name: 'Caju',
    scientific: 'Anacardium occidentale',
    region: 'Nordeste e Cerrado',
    varieties: ['CCP 76', 'BRS 189', 'BRS 226 (Planaltina)', 'BRS 265'],
    tempIdeal: '0 °C a 2 °C (pedúnculo de mesa)',
    humidityIdeal: '90% a 95% (pedúnculo) · 65% a 70% (castanha)',
    shelfLife: '15 a 25 dias (0–2 °C sob PVC) · 1 a 2 dias ambiente',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Baixa no pedúnculo maduro (suporta 0 °C a 2 °C sem injúria fisiológica)',
    harvest: 'Pedúnculo completamente desenvolvido, firme, com sólidos solúveis ≥ 10,5 °Brix, colhido por torção suave preservando a castanha.',
    storage: 'O pedúnculo exige resfriamento rápido (0 °C a 2 °C) em bandejas revestidas com espuma e filme de PVC esticável para conter a perda de água (que causa murcha rápida). A castanha seca guarda-se separada (< 9% de umidade) em ambiente seco.',
    notes: 'Epiderme finíssima sem camada cerosa espessa: qualquer unha ou impacto gera mancha aquosa e fermentação alcoólica em poucas horas sem frio.',
    varietySpecs: [
      {
        name: 'CCP 76 / BRS 189 (Pedúnculo Vermelho-Laranja)',
        tempC: '0 °C a 2 °C',
        humidityPct: '90% a 95%',
        shelfLife: '20 a 25 dias (0–2 °C embalado) · 36 a 48 h ambiente',
        visualTraits: 'Pedúnculo piriforme carnudo laranja-avermelhado brilhante acoplado à castanha cinza-acastanhada.',
        guidance: 'Padrão ouro para caju de mesa; resfriar a 2 °C em até 4 horas após colheita.',
        colorProfile: 'bicolor-red-green',
        elongationHint: 'oval'
      },
      {
        name: 'BRS 226 / Caju Amarelo',
        tempC: '0 °C a 2 °C',
        humidityPct: '90% a 95%',
        shelfLife: '15 a 20 dias (0–2 °C embalado) · 24 a 48 h ambiente',
        visualTraits: 'Pedúnculo amarelo-claro a dourado brilhante com castanha na extremidade apical.',
        guidance: 'Evitar condensação de água livre dentro da bandeja para prevenir mofo-cinzento e Rhizopus.',
        colorProfile: 'yellow',
        elongationHint: 'oval'
      }
    ],
    visualSignature: {
      primaryColors: ['orange', 'red', 'yellow'],
      aspectRatioTarget: 1.38,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.65,
      glossiness: 'high'
    }
  },
  {
    id: 'carambola',
    name: 'Carambola',
    scientific: 'Averrhoa carambola',
    region: 'Sudeste, Nordeste e regiões tropicais',
    varieties: ['B-10', 'Arkin', 'Golden Star', 'Nota 10'],
    tempIdeal: '5 °C a 9 °C',
    humidityIdeal: '85% a 90%',
    shelfLife: '21 a 28 dias refrigerada · 4 a 6 dias ambiente',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Moderada abaixo de 5 °C (escurecimento das nervuras e depressões pardas)',
    harvest: 'Transição do verde-claro para amarelo-ouro nos sulcos entre as 5 quinas ("color break" a 75% amarela), mantendo as bordas firmes.',
    storage: 'Embalar frutos protegidos com papel seda ou alvéolos macios a 7–9 °C (meia-cor) ou 5–7 °C (amarela) com UR 90%.',
    notes: 'Escurecimento seco apenas no fio das quinas costuma ser abrasão mecânica ou desidratação, sem comprometer a polpa se não houver amolecimento. Nota alimentar: contraindicada para pessoas com insuficiência renal.',
    varietySpecs: [
      {
        name: 'B-10 / Arkin (Doce Comercial)',
        tempC: '5 °C a 8 °C',
        humidityPct: '85% a 90%',
        shelfLife: '21 a 28 dias refrigerada · 5 dias ambiente',
        visualTraits: 'Formato estrelado com 5 gomos largos e carnudos, cor amarelo-ouro a alaranjada cerosa.',
        guidance: 'Gomos mais espessos reduzem quebra das quinas no transporte.',
        colorProfile: 'yellow',
        elongationHint: 'oval'
      }
    ],
    visualSignature: {
      primaryColors: ['yellow', 'lime-green'],
      aspectRatioTarget: 1.48,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.3,
      glossiness: 'high'
    }
  },
  {
    id: 'caqui',
    name: 'Caqui',
    scientific: 'Diospyros kaki',
    region: 'Sul e Sudeste',
    varieties: ['Fuyu', 'Rama Forte', 'Giombo', 'Taubaté', 'Kyoto'],
    tempIdeal: '0 °C a 1 °C',
    humidityIdeal: '90% a 95%',
    shelfLife: '30 a 75 dias (Fuyu/Giombo a 0 °C) · 10 a 20 dias (Rama Forte) · 3 a 6 dias ambiente',
    respiration: 'Climatérico',
    chillingSensitivity: 'Sensível na faixa intermediária de 3 °C a 8 °C (geleificação interna); seguro entre 0 °C e 1 °C!',
    harvest: 'Coloração alaranjada ou avermelhada plena conforme a cultivar e cálice íntegro aderido ao fruto.',
    storage: 'Atenção crítica: caquis sofrem distúrbio fisiológico severo entre 3 °C e 8 °C (geladeira doméstica comum por longo prazo); em câmara comercial mantêm-se a 0 °C–1 °C. Cultivares taninosas (Rama Forte, Giombo) passam por destanização antes da venda.',
    notes: 'Fuyu é não-adstringente e consumido crocante; Rama Forte é consumido macio/gelatinoso após destanização, não devendo ser confundido com podridão se o cálice estiver sadio e sem odor ácido.',
    varietySpecs: [
      {
        name: 'Fuyu (Crocante Não-Taninoso)',
        tempC: '0 °C a 1 °C',
        humidityPct: '90% a 95%',
        shelfLife: '45 a 75 dias a 0 °C · 5 a 8 dias ambiente',
        visualTraits: 'Fruto achatado globoso, casca alaranjada firme e brilhante, consumido duro.',
        guidance: 'Extremamente sensível ao etileno (1 ppm já induz amolecimento indesejado); não estocar junto com maçã ou banana.',
        colorProfile: 'orange',
        elongationHint: 'globose'
      },
      {
        name: 'Rama Forte (Macio Destanizado)',
        tempC: '0 °C a 1 °C (pré-destanização) · 10 °C a 15 °C (giro rápido maduro)',
        humidityPct: '90% a 95%',
        shelfLife: '15 a 30 dias firme a 0 °C · 2 a 4 dias após destanização',
        visualTraits: 'Fruto globoso levemente achatado, vermelho-intenso translúcido quando pronto para consumo.',
        guidance: 'Após destanização (etileno/etanol), a textura macia exige bandeja alveolada de camada única.',
        colorProfile: 'red',
        elongationHint: 'globose'
      },
      {
        name: 'Giombo (Chocolate / Taninoso)',
        tempC: '0 °C a 1 °C',
        humidityPct: '90% a 95%',
        shelfLife: '30 a 60 dias a 0 °C · 5 a 7 dias após destanização',
        visualTraits: 'Formato ovóide/cônico alongado, casca alaranjada brilhante.',
        guidance: 'Destanizado com CO2 mantém a polpa firme e crocante; destanizado com etileno fica macio.',
        colorProfile: 'orange',
        elongationHint: 'oval'
      }
    ],
    visualSignature: {
      primaryColors: ['orange', 'red'],
      aspectRatioTarget: 0.92,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.15,
      glossiness: 'high'
    }
  },
  {
    id: 'coco',
    name: 'Coco',
    scientific: 'Cocos nucifera',
    region: 'Litoral, Nordeste, Sudeste e perímetros irrigados',
    varieties: ['Anão-verde (água)', 'Anão-amarelo', 'Gigante / Híbrido (coco seco)'],
    tempIdeal: '10 °C a 12 °C (coco verde) · 0 °C a 2 °C ou ambiente seco (coco seco)',
    humidityIdeal: '85% a 90% (coco verde) · 75% a 80% (coco seco)',
    shelfLife: '21 a 28 dias (verde a 11 °C) · 30 a 60 dias (coco seco)',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Coco verde escurece a epiderme abaixo de 8 °C em 7–10 dias',
    harvest: 'Coco verde para água: 6 a 7 meses após abertura da inflorescência (máximo volume de água e ~5,5 a 6,5 °Brix). Coco seco para polpa/leite: 11 a 12 meses.',
    storage: 'Coco verde: manter a 10–12 °C para preservar a casca verde comercial; aplicação de cera ou filme reduz manchas pardas. Coco seco sem fibra: ambiente ventilado seco ou 0–2 °C.',
    notes: 'Manchas marrons externas na fibra do coco verde não alteram a água se o endocarpo não estiver trincado; já vazamento nos "olhos" germinativos do coco seco indica deterioração imediata.',
    varietySpecs: [
      {
        name: 'Anão-verde (Coco Verde para Água)',
        tempC: '10 °C a 12 °C',
        humidityPct: '85% a 90%',
        shelfLife: '21 a 28 dias refrigerado · 7 a 10 dias à sombra',
        visualTraits: 'Fruto grande oval-triangular, epicarpo verde-vivo liso e fibroso.',
        guidance: 'Nunca expor diretamente ao sol após colhido (eleva pressão interna e oxida açúcares da água).',
        colorProfile: 'green',
        elongationHint: 'oval'
      },
      {
        name: 'Gigante / Híbrido (Coco Seco Desfibrado)',
        tempC: '0 °C a 2 °C (longo prazo) ou 18 °C a 24 °C ventilado',
        humidityPct: '75% a 80%',
        shelfLife: '45 a 60 dias refrigerado · 20 a 30 dias ambiente seco',
        visualTraits: 'Endocarpo lenhoso marrom-escuro fibroso com três poros basais característicos.',
        guidance: 'Rejeitar unidades sem ruído de água ao agitar ou com mofo nos poros germinativos.',
        colorProfile: 'brown',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['lime-green', 'dark-green', 'brown'],
      aspectRatioTarget: 1.18,
      surfaceTexture: 'medium',
      bicolorTendency: 0.15,
      glossiness: 'moderate'
    }
  },
  {
    id: 'cupuaçu',
    name: 'Cupuaçu',
    scientific: 'Theobroma grandiflorum',
    region: 'Amazônia e Sul da Bahia',
    varieties: ['BRS Carimbó', 'Codajás', 'Mamau (sem sementes)', 'Redondo'],
    tempIdeal: '12 °C a 14 °C (fruto íntegro) · -18 °C (polpa)',
    humidityIdeal: '85% a 90%',
    shelfLife: '8 a 14 dias (fruto íntegro a 12 °C) · 4 a 6 dias ambiente · 12 meses polpa -18 °C',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Moderada abaixo de 10 °C (perda de voláteis aromáticos)',
    harvest: 'Desprendimento natural do fruto maduro na árvore, exalando aroma intenso característico através do pedúnculo.',
    storage: 'Escovar o pilosamento marrom solto, lavar o fruto inteiro em água clorada antes da quebra e armazenar entre 12 °C e 14 °C ou despolpar e congelar a -18 °C.',
    notes: 'A casca lenhosa espessa impede visualizar polpa fermentada ou broca-do-fruto (Conotrachelus); inspecionar orifícios de saída de larvas e odor antes de quebrar.',
    varietySpecs: [
      {
        name: 'BRS Carimbó / Cupuaçu Tradicional',
        tempC: '12 °C a 14 °C (fruto) · -18 °C (polpa)',
        humidityPct: '85% a 90%',
        shelfLife: '8 a 14 dias (fruto íntegro) · 4 a 6 dias ambiente',
        visualTraits: 'Cápsula elipsoidal grande recoberta por pilosidade marrom-ferrugínea aveludada.',
        guidance: 'Não empilhar frutos de forma que quebrem a casca; congelar a polpa logo após a extração.',
        colorProfile: 'brown',
        elongationHint: 'elongated'
      }
    ],
    visualSignature: {
      primaryColors: ['brown'],
      aspectRatioTarget: 1.55,
      surfaceTexture: 'rough',
      bicolorTendency: 0.05,
      glossiness: 'matte'
    }
  },
  {
    id: 'figo',
    name: 'Figo',
    scientific: 'Ficus carica',
    region: 'Sul e Sudeste (Valinhos, Serra Gaúcha)',
    varieties: ['Roxo de Valinhos', 'Pingo de Mel (Branco)', 'Turco'],
    tempIdeal: '0 °C a 2 °C',
    humidityIdeal: '85% a 90%',
    shelfLife: '7 a 10 dias a 0–2 °C · 1 a 2 dias ambiente',
    respiration: 'Climatérico',
    chillingSensitivity: 'Baixa (tolera 0 °C sem danos de frio, desde que não congele abaixo de -2 °C)',
    harvest: 'Para mesa: fruto inchado com estrias arroxeadas longitudinais e ostíolo ("olho") fechado ou recém-aberto sem gota azeda; para doce industrial: fruto verde inchado ("figo rami").',
    storage: 'Pré-resfriamento por ar forçado para 0 °C–2 °C em cumbucas alveoladas individuais; umidade acima de 92% favorece rachaduras e Alternaria/Botrytis.',
    notes: 'Exsudação espumosa ou gota turva pelo ostíolo indica fermentação interna por leveduras transportadas por mosquinhas-do-figo.',
    varietySpecs: [
      {
        name: 'Roxo de Valinhos (Mesa)',
        tempC: '0 °C a 2 °C',
        humidityPct: '85% a 90%',
        shelfLife: '7 a 10 dias a 0–2 °C · 24 a 48 h ambiente',
        visualTraits: 'Sicônio piriforme roxo-violáceo aveludado com estrias claras perto do pedúnculo.',
        guidance: 'Manter cadeia de frio ininterrupta de 1 °C do packing house ao ponto de venda.',
        colorProfile: 'purple-black',
        elongationHint: 'oval'
      },
      {
        name: 'Pingo de Mel / Figo Verde Industrial',
        tempC: '0 °C a 2 °C',
        humidityPct: '85% a 90%',
        shelfLife: '8 a 12 dias a 0–2 °C',
        visualTraits: 'Fruto piriforme verde-amarelado claro, polpa âmbar muito doce.',
        guidance: 'Evitar abrasão do látex na colheita usando luvas macias.',
        colorProfile: 'green',
        elongationHint: 'oval'
      }
    ],
    visualSignature: {
      primaryColors: ['purple-black', 'lime-green'],
      aspectRatioTarget: 1.25,
      surfaceTexture: 'medium',
      bicolorTendency: 0.3,
      glossiness: 'matte'
    }
  },
  {
    id: 'goiaba',
    name: 'Goiaba',
    scientific: 'Psidium guajava',
    region: 'Nacional e comercial',
    varieties: ['Paluma', 'Pedro Sato', 'Cortibel', 'Sassaoka / Kumagai (Branca)', 'Tailandesa'],
    tempIdeal: '8 °C a 10 °C (de vez) · 5 °C a 8 °C (madura)',
    humidityIdeal: '85% a 90%',
    shelfLife: '14 a 21 dias refrigerada · 3 a 5 dias ambiente',
    respiration: 'Climatérico',
    chillingSensitivity: 'Moderada a alta abaixo de 5 °C em frutos "de vez" (manchas pardas e falha no amadurecimento)',
    harvest: 'Transição da casca de verde-escuro para verde-mate claro ("quebra de cor") com firmeza de polpa preservada.',
    storage: 'Embalar frutos em redes de polietileno expandido e conservar entre 8 °C e 10 °C; para frutos já amarelos prontos para consumo, usar 5 °C a 7 °C.',
    notes: 'Pontuações deprimidas com halo escuro na casca indicam antracnose ou dano mecânico; orifícios minúsculos com halo aquoso sugerem larvas de mosca-das-frutas.',
    varietySpecs: [
      {
        name: 'Pedro Sato / Cortibel / Tailandesa (Mesa Vermelha)',
        tempC: '8 °C a 10 °C',
        humidityPct: '85% a 90%',
        shelfLife: '14 a 21 dias a 8 °C · 3 a 5 dias ambiente',
        visualTraits: 'Casca verde-clara levemente rugosa, polpa espessa rosa-avermelhada crocante.',
        guidance: 'Cortibel e Tailandesa mantêm firmeza de prateleira superior quando colhidas no estádio verde-claro.',
        colorProfile: 'green',
        elongationHint: 'oval'
      },
      {
        name: 'Paluma (Dupla Aptidão Vermelha)',
        tempC: '8 °C a 10 °C (de vez) · 5 °C a 7 °C (madura)',
        humidityPct: '85% a 90%',
        shelfLife: '12 a 16 dias refrigerada · 3 a 4 dias ambiente',
        visualTraits: 'Fruto piriforme liso, casca amarela quando madura e polpa vermelho-intensa.',
        guidance: 'Amadurece rapidamente após o pico climatérico; alto rendimento industrial.',
        colorProfile: 'yellow',
        elongationHint: 'oval'
      },
      {
        name: 'Kumagai / Sassaoka (Goiaba Branca)',
        tempC: '7 °C a 9 °C',
        humidityPct: '85% a 90%',
        shelfLife: '15 a 21 dias refrigerada · 4 a 6 dias ambiente',
        visualTraits: 'Casca verde-pálida lisa quase branca-esverdeada, polpa creme consistente.',
        guidance: 'Extremamente sensível a marcas de dedos na casca clara; usar luvas e rede protetora.',
        colorProfile: 'green',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['lime-green', 'yellow', 'red'],
      aspectRatioTarget: 1.15,
      surfaceTexture: 'medium',
      bicolorTendency: 0.4,
      glossiness: 'moderate'
    }
  },
  {
    id: 'graviola',
    name: 'Graviola',
    scientific: 'Annona muricata',
    region: 'Nordeste, Norte e Sudeste',
    varieties: ['Morada', 'Crioula', 'Lisa', 'Blanca'],
    tempIdeal: '12 °C a 15 °C (fruto inteiro) · -18 °C (polpa)',
    humidityIdeal: '85% a 90%',
    shelfLife: '7 a 10 dias a 13 °C · 3 a 5 dias ambiente',
    respiration: 'Climatérico',
    chillingSensitivity: 'Alta abaixo de 12 °C (endurecimento do mesocarpo, casca bronzeada/preta e bloqueio enzimático do amadurecimento)',
    harvest: 'Mudança do verde-escuro brilhante para verde-mate pálido e afastamento dos acúleos (falsos espinhos) que se tornam flexíveis.',
    storage: 'Colher com pedúnculo, apoiar verticalmente ou sobre espuma macia entre 12 °C e 15 °C; uma vez macia, processar ou refrigerar polpa a -18 °C.',
    notes: 'Perfurações secas escuras com galeria endurecida são típicas da broca-da-graviola (Cerconota anonella), mas não significam podridão generalizada se circunscritas.',
    varietySpecs: [
      {
        name: 'Morada / Crioula',
        tempC: '13 °C a 15 °C',
        humidityPct: '85% a 90%',
        shelfLife: '7 a 10 dias a 13 °C · 3 a 4 dias ambiente',
        visualTraits: 'Sincarpo grande cordiforme (1,5 a 4 kg), casca verde-escura a verde-oliva com acúleos recurvados e polpa branca.',
        guidance: 'Nunca baixar a câmara fria abaixo de 12 °C antes do amolecimento completo ("pedra de frio").',
        colorProfile: 'dark-green',
        elongationHint: 'oval'
      }
    ],
    visualSignature: {
      primaryColors: ['dark-green', 'lime-green'],
      aspectRatioTarget: 1.42,
      surfaceTexture: 'rough',
      bicolorTendency: 0.15,
      glossiness: 'moderate'
    }
  },
  {
    id: 'jabuticaba',
    name: 'Jabuticaba',
    scientific: 'Plinia cauliflora e Plinia jaboticaba',
    region: 'Centro-Sul, Sudeste e Goiás',
    varieties: ['Sabará', 'Paulista / Açu', 'híbrida (Olho-de-boi)', 'Rajada'],
    tempIdeal: '6 °C a 10 °C (ou 2 °C a 4 °C para giro curto sem condensação)',
    humidityIdeal: '90% a 95%',
    shelfLife: '5 a 8 dias refrigerada · 1 a 2 dias ambiente',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Baixa a moderada (suporta 6 °C sem perda de antocianinas)',
    harvest: 'Baga totalmente negro-violácea brilhante e levemente cedente ao toque; não adoça fora do tronco.',
    storage: 'Colher sem rasgar a inserção peduncular (principal porta de fermentação), resfriar rápido entre 6 °C e 10 °C em cumbucas ventiladas.',
    notes: 'Perde até 5% de massa em 24 h sem refrigeração, enrugando a casca e iniciando fermentação da polpa em 48 h sob calor.',
    varietySpecs: [
      {
        name: 'Sabará',
        tempC: '6 °C a 8 °C',
        humidityPct: '90% a 95%',
        shelfLife: '5 a 7 dias refrigerada · 24 a 36 h ambiente',
        visualTraits: 'Baga globosa menor (2 cm), casca fina preta muito brilhante e polpa translúcida doce.',
        guidance: 'Casca mais fina exige colheita delicada sem comprimir o fruto.',
        colorProfile: 'purple-black',
        elongationHint: 'globose'
      },
      {
        name: 'Paulista / Açu',
        tempC: '6 °C a 10 °C',
        humidityPct: '90% a 95%',
        shelfLife: '6 a 9 dias refrigerada · 2 dias ambiente',
        visualTraits: 'Baga maior (até 3 cm) de casca coriácea mais espessa roxo-preta.',
        guidance: 'Casca firme confere 1 a 2 dias extras de resistência ao transporte.',
        colorProfile: 'purple-black',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['purple-black'],
      aspectRatioTarget: 1.0,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.05,
      glossiness: 'high'
    }
  },
  {
    id: 'jaca',
    name: 'Jaca',
    scientific: 'Artocarpus heterophyllus',
    region: 'Nordeste, Sudeste e regiões tropicais',
    varieties: ['Jaca Dura', 'Jaca Mole', 'Jaca Manteiga'],
    tempIdeal: '12 °C a 14 °C (inteira) · 2 °C a 4 °C (bagos minimamente processados)',
    humidityIdeal: '85% a 90%',
    shelfLife: '14 a 28 dias (inteira a 13 °C) · 4 a 6 dias ambiente · 5 a 8 dias (bagos a 3 °C)',
    respiration: 'Climatérico',
    chillingSensitivity: 'Alta abaixo de 11 °C no fruto inteiro (casca marrom-escura e degradação da polpa)',
    harvest: 'Afastamento e achatamento das saliências cônicas da casca, mudança de verde-escuro para verde-amarelado, som cavo ao bater e última folha do pedúnculo amarela.',
    storage: 'Frutos inteiros: 12 °C a 14 °C sobre estrados acolchoados. Bagos extraídos higienizados: embalagens seladas/PET entre 2 °C e 4 °C.',
    notes: 'Podridão por Rhizopus produz micélio acinzentado com pontos pretos nas áreas machucadas da casca.',
    varietySpecs: [
      {
        name: 'Jaca Dura (Crocante)',
        tempC: '12 °C a 14 °C (inteira) · 2 °C a 4 °C (bagos)',
        humidityPct: '85% a 90%',
        shelfLife: '18 a 28 dias inteira a 13 °C · 6 a 8 dias bagos a 3 °C',
        visualTraits: 'Sincarpo gigante elipsoidal verde-amarelado tuberculado; bagos internos amarelos firmes e grandes.',
        guidance: 'Excelente rendimento para minimamente processado resfriado a 3 °C.',
        colorProfile: 'green',
        elongationHint: 'elongated'
      },
      {
        name: 'Jaca Mole / Manteiga',
        tempC: '12 °C a 14 °C (inteira) · -18 °C (polpa/compota)',
        humidityPct: '85% a 90%',
        shelfLife: '10 a 16 dias inteira a 13 °C · 3 a 4 dias ambiente',
        visualTraits: 'Sincarpo que cede à pressão dos dedos quando maduro, bagos macios muito doces e aromáticos.',
        guidance: 'Amolece rapidamente; comercializar logo após o pico aromático.',
        colorProfile: 'yellow',
        elongationHint: 'elongated'
      }
    ],
    visualSignature: {
      primaryColors: ['lime-green', 'dark-green', 'yellow'],
      aspectRatioTarget: 1.52,
      surfaceTexture: 'rough',
      bicolorTendency: 0.25,
      glossiness: 'matte'
    }
  },
  {
    id: 'laranja',
    name: 'Laranja',
    scientific: 'Citrus sinensis',
    region: 'Nacional e comercial',
    varieties: ['Pera', 'Bahia (Umbigo)', 'Lima', 'Valência / Natal'],
    tempIdeal: '5 °C a 8 °C',
    humidityIdeal: '85% a 90%',
    shelfLife: '28 a 56 dias refrigerada · 7 a 14 dias ambiente',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Moderada em frutos tropicais abaixo de 4 °C (depressões oleosas na casca - pitting)',
    harvest: 'Relação sólidos solúveis/acidez (ratio) ≥ 9,5 a 10 e rendimento de suco ≥ 45%; em clima tropical a casca pode permanecer parcialmente verde mesmo com polpa madura.',
    storage: 'Lavar, aplicar cera comercial para reduzir perda hídrica e conservar entre 5 °C e 8 °C com renovação de ar para evitar acúmulo de voláteis.',
    notes: 'Bolor-verde (Penicillium digitatum) e bolor-azul (P. italicum) penetram por microferimentos nas glândulas de óleo; isolar imediatamente frutos esporulados.',
    varietySpecs: [
      {
        name: 'Pera / Valência / Natal',
        tempC: '5 °C a 7 °C',
        humidityPct: '85% a 90%',
        shelfLife: '35 a 56 dias refrigerada · 10 a 14 dias ambiente',
        visualTraits: 'Esférica a levemente oval, casca amarelo-alaranjada ou verde-amarelada fina.',
        guidance: 'Suporta longo armazenamento refrigerado quando encerada.',
        colorProfile: 'orange',
        elongationHint: 'globose'
      },
      {
        name: 'Bahia (Navel / Umbigo)',
        tempC: '5 °C a 8 °C',
        humidityPct: '85% a 90%',
        shelfLife: '28 a 42 dias refrigerada · 7 a 10 dias ambiente',
        visualTraits: 'Fruto grande globoso laranja-vivo com estrutura de "umbigo" na extremidade estiliana.',
        guidance: 'Inspecionar a cavidade do umbigo quanto a rachaduras ou podridão-negra (Alternaria).',
        colorProfile: 'orange',
        elongationHint: 'globose'
      },
      {
        name: 'Laranja-Lima',
        tempC: '7 °C a 9 °C',
        humidityPct: '85% a 90%',
        shelfLife: '21 a 30 dias refrigerada · 7 a 10 dias ambiente',
        visualTraits: 'Casca amarelo-clara a esverdeada, baixa acidez, muito suave.',
        guidance: 'Menor acidez torna o fruto ligeiramente mais suscetível a podridões pós-colheita; evitar impactos.',
        colorProfile: 'yellow',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['orange', 'yellow', 'lime-green'],
      aspectRatioTarget: 1.03,
      surfaceTexture: 'medium',
      bicolorTendency: 0.25,
      glossiness: 'moderate'
    }
  },
  {
    id: 'limao',
    name: 'Limão',
    scientific: 'Citrus latifolia, Citrus limon e Citrus aurantiifolia',
    region: 'Nacional e exportação',
    varieties: ['Tahiti (Lima-ácida)', 'Siciliano', 'Galego', 'Cravo (Rosa)'],
    tempIdeal: '8 °C a 10 °C (Tahiti) · 10 °C a 13 °C (Siciliano)',
    humidityIdeal: '85% a 90%',
    shelfLife: '28 a 45 dias (Tahiti) · 30 a 90 dias (Siciliano) · 7 a 12 dias ambiente',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Alta abaixo de 7 °C no Tahiti e abaixo de 10 °C no Siciliano (oleocelose e manchas deprimidas)',
    harvest: 'Tahiti: diâmetro ≥ 47 mm, casca verde-esmeralda tornando-se lisa (perda da rugosidade juvenil) e ≥ 42% de suco. Não colher frutos molhados de orvalho/chuva!',
    storage: 'Colher seco para evitar ruptura das bolsas de óleo essencial (oleocelose). Conservar Tahiti a 8–10 °C no escuro (luz acelera o amarelecimento indesejado da casca).',
    notes: 'Manchas prateadas/corticosas de ácaro-da-ferrugem são apenas cosméticas e não afetam o suco; já podridão-peduncular amolece a base do fruto.',
    varietySpecs: [
      {
        name: 'Tahiti (Lima-ácida Tahiti)',
        tempC: '8 °C a 10 °C',
        humidityPct: '85% a 90%',
        shelfLife: '28 a 45 dias a 9 °C · 7 a 10 dias ambiente',
        visualTraits: 'Globoso-oval sem sementes, casca verde-esmeralda lisa e brilhante.',
        guidance: 'Evitar etileno na câmara (desverdecimento faz perder valor comercial no Brasil e Europa).',
        colorProfile: 'green',
        elongationHint: 'globose'
      },
      {
        name: 'Siciliano',
        tempC: '10 °C a 13 °C',
        humidityPct: '85% a 90%',
        shelfLife: '30 a 90 dias a 11 °C · 10 a 15 dias ambiente',
        visualTraits: 'Elíptico amarelo-brilhante com mamilo apical pronunciado e casca espessa aromática.',
        guidance: 'Não refrigerar abaixo de 10 °C para evitar membranose interna e depressões na casca.',
        colorProfile: 'yellow',
        elongationHint: 'oval'
      },
      {
        name: 'Cravo (Limão-rosa / Caipira)',
        tempC: '7 °C a 9 °C',
        humidityPct: '85% a 90%',
        shelfLife: '14 a 21 dias refrigerado · 4 a 6 dias ambiente',
        visualTraits: 'Arredondado rústico com casca alaranjada solta tipo tangerina e polpa ácida alaranjada.',
        guidance: 'Mais perecível e sujeito a murchamento que o Tahiti; manter alta umidade relativa.',
        colorProfile: 'orange',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['lime-green', 'dark-green', 'yellow'],
      aspectRatioTarget: 1.12,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.1,
      glossiness: 'high'
    }
  },
  {
    id: 'maca',
    name: 'Maçã',
    scientific: 'Malus domestica',
    region: 'Sul (SC, RS, PR) e Nordeste irrigado (Eva/Julieta)',
    varieties: ['Gala (Royal/Maxi)', 'Fuji', 'Granny Smith', 'Eva', 'Pink Lady'],
    tempIdeal: '0 °C a 2 °C',
    humidityIdeal: '90% a 95%',
    shelfLife: '60 a 180 dias em câmara fria (até 9 meses em AC) · 7 a 14 dias ambiente',
    respiration: 'Climatérico',
    chillingSensitivity: 'Baixa (Fuji e Pink Lady exigem controle de CO2 e 0,5 °C a 1,5 °C para evitar degenerescência interna)',
    harvest: 'Teste de iodo-amido (índice 3 a 5), firmeza de polpa (≥ 70 N na Gala; ≥ 65 N na Fuji) e sólidos solúveis ≥ 11,5 a 13 °Brix.',
    storage: 'Resfriar entre 0 °C e 2 °C com UR 90–95%. Emissora intensa de etileno: não armazenar no mesmo compartimento fechado com folhosas, caqui Fuyu, kiwi ou melancia.',
    notes: '"Bitter pit" forma pequenas depressões escuras corticosas por deficiência de cálcio (fisiológico, não infeccioso); já mofo-azul (Penicillium expansum) é mole, aquoso e pode produzir patulina — descartar o fruto inteiro!',
    varietySpecs: [
      {
        name: 'Gala (Royal / Maxi Gala)',
        tempC: '0 °C a 1 °C',
        humidityPct: '90% a 95%',
        shelfLife: '60 a 120 dias em frio convencional · 7 a 10 dias ambiente',
        visualTraits: 'Tronco-cônica vermelha viva estriada sobre fundo amarelo-creme, casca brilhante.',
        guidance: 'Perde crocância (farinhamento) mais rápido que a Fuji se exposta a mais de 20 °C na gôndola.',
        colorProfile: 'bicolor-red-green',
        elongationHint: 'globose'
      },
      {
        name: 'Fuji',
        tempC: '0 °C a 1,5 °C',
        humidityPct: '90% a 95%',
        shelfLife: '120 a 180 dias em frio convencional · 10 a 15 dias ambiente',
        visualTraits: 'Arredondada levemente oblata, vermelho-rosada opaca estriada, muito suculenta e doce.',
        guidance: 'Excelente retenção de crocância; "pêra d’água" (watercore) pode surgir em colheitas tardias.',
        colorProfile: 'red',
        elongationHint: 'globose'
      },
      {
        name: 'Granny Smith (Maçã Verde)',
        tempC: '0 °C a 1 °C',
        humidityPct: '90% a 95%',
        shelfLife: '120 a 180 dias a 0 °C · 10 a 14 dias ambiente',
        visualTraits: 'Globosa verde-viva uniforme com lenticelas brancas visíveis e alta acidez.',
        guidance: 'Suscetível à escaldadura superficial da casca em estocagem longa sem controle de etileno.',
        colorProfile: 'green',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['red', 'yellow', 'lime-green'],
      aspectRatioTarget: 0.98,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.55,
      glossiness: 'high'
    }
  },
  {
    id: 'mamao',
    name: 'Mamão',
    scientific: 'Carica papaya',
    region: 'Espírito Santo, Bahia, Rio Grande do Norte e Ceará',
    varieties: ['Formosa (Tainung 1)', 'Solo / Sunrise Solo (Papaya)', 'Golden / Aliança'],
    tempIdeal: '10 °C a 12 °C (estádios 1–3) · 7 °C a 9 °C (maduro estádio 4–5)',
    humidityIdeal: '85% a 90%',
    shelfLife: '14 a 21 dias refrigerado · 4 a 7 dias ambiente',
    respiration: 'Climatérico',
    chillingSensitivity: 'Alta abaixo de 9 °C em frutos abaixo de 50% amarelos (escaldadura, retenção de cor verde e maturação desuniforme)',
    harvest: 'Estádio 1 ( até 15% de estrias amarelas) para transporte longo/exportação; estádios 2 a 3 (25% a 50% amarelo) para mercado interno.',
    storage: 'Manuseio ultra-cuidadoso (casca muito fina); tratamento hidrotérmico (48 °C/20 min) controla antracnose pós-colheita. Conservar a 10–12 °C.',
    notes: 'Manchas circulares deprimidas cor-de-salmão/escuras no fruto maduro são típicas de antracnose (Colletotrichum gloeosporioides); sardas fisiológicas miúdas ("mancha-fisiológica") são apenas superficiais.',
    varietySpecs: [
      {
        name: 'Formosa (Grupo Formosa / Tainung 1)',
        tempC: '10 °C a 12 °C',
        humidityPct: '85% a 90%',
        shelfLife: '14 a 21 dias refrigerado · 4 a 6 dias ambiente',
        visualTraits: 'Fruto grande alongado cilíndrico (1,0 a 1,8 kg), casca verde-alaranjada e polpa vermelho-salmão.',
        guidance: 'Acondicionar na horizontal com proteção de papel/espuma evitando atrito entre pedúnculos.',
        colorProfile: 'orange',
        elongationHint: 'elongated'
      },
      {
        name: 'Papaya / Sunrise Solo / Golden',
        tempC: '10 °C a 12 °C (estádio 2) · 8 °C (maduro)',
        humidityPct: '85% a 90%',
        shelfLife: '14 a 21 dias refrigerado · 4 a 7 dias ambiente',
        visualTraits: 'Fruto piriforme individual (350 g a 600 g), casca amarelo-dourada lisa e polpa alaranjado-avermelhada.',
        guidance: 'Golden possui casca mais clara sensível a abrasões mecânicas; usar rede individual.',
        colorProfile: 'yellow',
        elongationHint: 'oval'
      }
    ],
    visualSignature: {
      primaryColors: ['orange', 'yellow', 'lime-green'],
      aspectRatioTarget: 1.65,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.55,
      glossiness: 'moderate'
    }
  },
  {
    id: 'manga',
    name: 'Manga',
    scientific: 'Mangifera indica',
    region: 'Vale do São Francisco (BA/PE), Sudeste e todo o Brasil',
    varieties: ['Palmer', 'Tommy Atkins', 'Kent', 'Keitt', 'Espada', 'Rosa', 'Ubá'],
    tempIdeal: '10 °C a 13 °C (firme/de vez) · 8 °C a 10 °C (madura)',
    humidityIdeal: '85% a 90%',
    shelfLife: '18 a 28 dias refrigerada · 5 a 8 dias ambiente',
    respiration: 'Climatérico',
    chillingSensitivity: 'Alta abaixo de 10 °C em frutos fisiologicamente verdes (casca acinzentada, lenticelas escurecidas e ausência de aroma)',
    harvest: 'Enchimento dos "ombros" acima da inserção peduncular, início do amarelecimento da polpa junto ao caroço e matéria seca ≥ 14% a 15%.',
    storage: 'Cortar o pedúnculo deixando 1 cm e inverter para escorrer o látex cáustico antes da lavagem (evita queima de látex). Armazenar entre 10 °C e 12 °C.',
    notes: '"Colapso interno" (soft nose) amolece a polpa no ápice sem lesão externa em solos deficientes em cálcio; manchas negras ramificadas na maturação indicam antracnose.',
    varietySpecs: [
      {
        name: 'Palmer',
        tempC: '10 °C a 12 °C',
        humidityPct: '85% a 90%',
        shelfLife: '18 a 25 dias refrigerada · 5 a 7 dias ambiente',
        visualTraits: 'Alongada elegante, casca roxo-avermelhada escura pasando a vermelho-alaranjada, polpa sem fibras.',
        guidance: 'A cor vermelha/roxa surge ainda no pé mesmo com o fruto imaturo — guiar colheita pela polpa creme-amarela interna!',
        colorProfile: 'bicolor-red-green',
        elongationHint: 'elongated'
      },
      {
        name: 'Tommy Atkins',
        tempC: '10 °C a 12 °C (firme) · 8 °C a 10 °C (madura)',
        humidityPct: '85% a 90%',
        shelfLife: '21 a 28 dias refrigerada · 6 a 8 dias ambiente',
        visualTraits: 'Oval robusta, casca espessa bicolor vermelho-carmim, laranja e verde-amarelada.',
        guidance: 'Maior resistência ao manuseio mecânico e antracnose no transporte longo.',
        colorProfile: 'bicolor-red-green',
        elongationHint: 'oval'
      },
      {
        name: 'Espada',
        tempC: '11 °C a 13 °C',
        humidityPct: '85% a 90%',
        shelfLife: '12 a 18 dias refrigerada · 4 a 6 dias ambiente',
        visualTraits: 'Alongada achatada lateralmente com ápice recurvado ("S"), casca permanece verde a verde-amarelada.',
        guidance: 'Mais fibrosa e sensível ao frio abaixo de 11 °C.',
        colorProfile: 'green',
        elongationHint: 'elongated'
      },
      {
        name: 'Rosa / Haden / Ubá',
        tempC: '10 °C a 12 °C',
        humidityPct: '85% a 90%',
        shelfLife: '12 a 18 dias refrigerada · 4 a 6 dias ambiente',
        visualTraits: 'Amarelo-ouro com rubor róseo-avermelhado nos ombros (Rosa/Haden) ou pequena amarela intensa (Ubá).',
        guidance: 'Casca mais delicada que Tommy Atkins; refrigerar rapidamente após tratamento do pedúnculo.',
        colorProfile: 'orange',
        elongationHint: 'oval'
      }
    ],
    visualSignature: {
      primaryColors: ['red', 'orange', 'yellow', 'lime-green'],
      aspectRatioTarget: 1.35,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.78,
      glossiness: 'moderate'
    }
  },
  {
    id: 'mangaba',
    name: 'Mangaba',
    scientific: 'Hancornia speciosa',
    region: 'Nordeste (Tabuleiros Costeiros) e Cerrado',
    varieties: ['Populações costeiras (var. speciosa)', 'Populações do Cerrado (var. gardneri)'],
    tempIdeal: '8 °C a 10 °C (de vez) · 6 °C (madura) · -18 °C (polpa)',
    humidityIdeal: '85% a 90%',
    shelfLife: '7 a 10 dias (de vez a 8–10 °C) · 2 a 3 dias ("de caída" ambiente)',
    respiration: 'Climatérico',
    chillingSensitivity: 'Alta abaixo de 6 °C no fruto "de vez" (retenção de látex adstringente e escurecimento)',
    harvest: 'Estádio "de vez" (verde-amarelada com estrias avermelhadas, coagulando menos látex) para transporte, ou "de caída" (macia e aromática) para uso imediato.',
    storage: 'Embalar frutos "de vez" em bandejas com filme PVC a 8–10 °C; frutos "de caída" são extremamente moles e devem ser processados ou refrigerados a 6 °C em camada única.',
    notes: 'Frutos colhidos totalmente verdes nunca perdem o látex viscoso mesmo amolecendo; sempre verificar o estádio fisiológico.',
    varietySpecs: [
      {
        name: 'Mangaba Costeira / Cerrado',
        tempC: '8 °C a 10 °C',
        humidityPct: '85% a 90%',
        shelfLife: '7 a 10 dias refrigerada · 2 a 3 dias madura',
        visualTraits: 'Baga globosa a ovóide amarelo-esverdeada com manchas/estrias avermelhadas ferrugíneas.',
        guidance: 'Lavar o látex residual do pedúnculo antes da embalagem.',
        colorProfile: 'bicolor-red-green',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['yellow', 'lime-green', 'red'],
      aspectRatioTarget: 1.08,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.5,
      glossiness: 'moderate'
    }
  },
  {
    id: 'maracuja',
    name: 'Maracujá',
    scientific: 'Passiflora edulis, Passiflora alata e outras',
    region: 'Nacional e comercial',
    varieties: ['Amarelo Azedo (BRS Gigante Amarelo / Sol do Cerrado)', 'Maracujá-doce (P. alata)', 'Roxo (P. edulis f. edulis)'],
    tempIdeal: '7 °C a 10 °C',
    humidityIdeal: '85% a 90%',
    shelfLife: '21 a 28 dias (embalado a 8 °C) · 5 a 8 dias ambiente',
    respiration: 'Climatérico',
    chillingSensitivity: 'Alta abaixo de 6 °C (manchas vermelhas/aquosas na casca e perda de aroma do suco)',
    harvest: 'Mínimo de 30% a 50% da casca amarela (ou alaranjada no doce) e alto peso específico (> 33% de rendimento de polpa). Evitar colher frutos caídos há dias no solo úmido.',
    storage: 'Envolver ou ensacar com filme poliolefínico/PEBD perfurado entre 7 °C e 10 °C e UR 90% para evitar o murchamento precoce do pericarpo esponjoso.',
    notes: 'Enrugamento moderado da casca ocorre por perda de água da casca branca interna e frequentemente coincide com polpa mais concentrada e doce — avaliar peso do fruto e ausência de manchas fúngicas moles!',
    varietySpecs: [
      {
        name: 'Amarelo Azedo / BRS Gigante Amarelo',
        tempC: '7 °C a 10 °C',
        humidityPct: '85% a 90%',
        shelfLife: '21 a 28 dias a 8 °C · 5 a 7 dias ambiente',
        visualTraits: 'Globoso a oval grande, casca amarelo-canário lisa quando recém-colhida ou levemente enrugada.',
        guidance: 'Selecionar frutos pesados para o volume (cavidade cheia de arilos alaranjados).',
        colorProfile: 'yellow',
        elongationHint: 'globose'
      },
      {
        name: 'Maracujá-doce (Passiflora alata)',
        tempC: '8 °C a 10 °C',
        humidityPct: '85% a 90%',
        shelfLife: '18 a 25 dias a 9 °C · 5 a 8 dias ambiente',
        visualTraits: 'Formato piriforme/ovalado alaranjado-ouro brilhante, consumido de colher.',
        guidance: 'Acondicionar em caixas alveoladas individuais tipo exportação para preservar a casca lisa.',
        colorProfile: 'orange',
        elongationHint: 'oval'
      },
      {
        name: 'Maracujá-roxo (Gulupa)',
        tempC: '5 °C a 7 °C',
        humidityPct: '85% a 90%',
        shelfLife: '21 a 30 dias a 6 °C · 6 a 8 dias ambiente',
        visualTraits: 'Esférico menor (5 a 6 cm), casca roxo-escura coriácea e polpa menos ácida muito aromática.',
        guidance: 'Mais tolerante ao frio (5–7 °C) por originar-se de altitudes subtropicais.',
        colorProfile: 'purple-black',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['yellow', 'orange', 'purple-black'],
      aspectRatioTarget: 1.14,
      surfaceTexture: 'medium',
      bicolorTendency: 0.15,
      glossiness: 'high'
    }
  },
  {
    id: 'melancia',
    name: 'Melancia',
    scientific: 'Citrullus lanatus',
    region: 'Nacional e comercial (GO, RN, BA, RS, TO, SP)',
    varieties: ['Crimson Sweet / Top Gun', 'Sugar Baby / Mini Sem Sementes', 'Charleston Gray'],
    tempIdeal: '10 °C a 15 °C (inteira) · 2 °C a 4 °C (fatiada/embalada)',
    humidityIdeal: '85% a 90%',
    shelfLife: '14 a 21 dias (inteira a 12 °C) · 7 a 10 dias ambiente fresco · 2 a 4 dias (cortada a 3 °C)',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Alta abaixo de 10 °C no fruto inteiro (depressões na casca, perda do licopeno vermelho e sabor estranho)',
    harvest: 'Secamento da gavinha adjacente ao pedúnculo, mancha de encosto no solo passando de branco-esverdeado para amarelo-manteiga e ≥ 10 °Brix no centro.',
    storage: 'Inteira: 10 °C a 15 °C longe de fontes de etileno (etileno em melancia causa maceração aquosa e desprendimento placentário interno em poucos dias!). Cortada: estritamente refrigerada a 2–4 °C envolta em filme sanitizado.',
    notes: 'Jamais expor melancias fatiadas sem refrigeração no balcão (polpa de baixa acidez, pH ~5,2–5,6, favorece multiplicação bacteriana rápida acima de 8 °C).',
    varietySpecs: [
      {
        name: 'Crimson Sweet / Top Gun (Rajada)',
        tempC: '10 °C a 15 °C (inteira)',
        humidityPct: '85% a 90%',
        shelfLife: '14 a 21 dias a 12 °C · 7 a 10 dias sombra ventilada',
        visualTraits: 'Globosa-oblonga pesada com faixas alternadas verde-claras e verde-escuras; polpa vermelha viva.',
        guidance: 'Não empilhar mais de 3 a 4 camadas sem proteção amortecedora.',
        colorProfile: 'dark-green',
        elongationHint: 'globose'
      },
      {
        name: 'Sugar Baby / Mini Sem Sementes',
        tempC: '10 °C a 13 °C (inteira)',
        humidityPct: '85% a 90%',
        shelfLife: '14 a 21 dias a 12 °C · 7 dias ambiente',
        visualTraits: 'Esférica compacta (2 a 4 kg), casca verde-escura quase preta uniforme.',
        guidance: 'Casca mais fina que Crimson Sweet; acondicionar em caixas de papelão ondulado.',
        colorProfile: 'dark-green',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['dark-green', 'lime-green', 'red'],
      aspectRatioTarget: 1.15,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.45,
      glossiness: 'moderate'
    }
  },
  {
    id: 'melão',
    name: 'Melão',
    scientific: 'Cucumis melo',
    region: 'Rio Grande do Norte, Ceará e Vale do São Francisco',
    varieties: ['Amarelo (Inodorus)', 'Pele de Sapo', 'Cantaloupe (Reticulado)', 'Gália', 'Orange Flesh'],
    tempIdeal: '7 °C a 10 °C (Amarelo/Pele de Sapo) · 2 °C a 5 °C (Cantaloupe)',
    humidityIdeal: '85% a 95%',
    shelfLife: '28 a 35 dias (Amarelo/Pele de Sapo) · 12 a 16 dias (Cantaloupe/Gália)',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Amarelo e Pele de Sapo sofrem injúria abaixo de 7 °C; Cantaloupe maduro suporta 2 °C a 5 °C',
    harvest: 'Amarelo/Pele de Sapo (Inodorus, não climatéricos): mínimo 10 °Brix. Cantaloupe/Gália (climatéricos aromáticos): formação completa do rendilhamento e início da fenda de abscisão no pedúnculo.',
    storage: 'Separar por grupo fisiológico! Amarelo e Pele de Sapo a 7–10 °C (UR 85–90%); Cantaloupe e Gália a 2–5 °C (UR 90–95%) pois respiram mais e liberam etileno.',
    notes: 'Atenção: embora o catálogo classifique o Amarelo (dominante no Brasil) como não climatérico, cultivares aromáticas rendilhadas (Cantaloupe/Gália) são climatéricas e têm metade da vida de prateleira.',
    varietySpecs: [
      {
        name: 'Melão Amarelo (Valenciano)',
        tempC: '7 °C a 10 °C',
        humidityPct: '85% a 90%',
        shelfLife: '28 a 35 dias a 8 °C · 10 a 14 dias ambiente',
        visualTraits: 'Ovalado com casca amarelo-ouro sulcada longitudinalmente e polpa branco-esverdeada crocante.',
        guidance: 'Alta resistência pós-colheita; evitar temperaturas abaixo de 6 °C (manchas pardas na casca).',
        colorProfile: 'yellow',
        elongationHint: 'oval'
      },
      {
        name: 'Pele de Sapo',
        tempC: '8 °C a 10 °C',
        humidityPct: '85% a 90%',
        shelfLife: '28 a 40 dias a 9 °C · 10 a 15 dias ambiente',
        visualTraits: 'Elipsoidal grande, casca verde-escura mosqueada/rajada rugosa, polpa branco-creme muito doce.',
        guidance: 'Atinge frequentemente 12 a 14 °Brix; excelente vida de prateleira.',
        colorProfile: 'dark-green',
        elongationHint: 'elongated'
      },
      {
        name: 'Cantaloupe / Gália (Rendilhado)',
        tempC: '2 °C a 5 °C',
        humidityPct: '90% a 95%',
        shelfLife: '12 a 16 dias a 3 °C · 3 a 5 dias ambiente',
        visualTraits: 'Esférico coberto por rede corticoide bege em relevo, polpa salmão (Cantaloupe) ou verde-clara (Gália).',
        guidance: 'Climatérico aromático: pré-resfriar rapidamente e manter a 3 °C para frear o amolecimento.',
        colorProfile: 'cream',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['yellow', 'dark-green', 'cream'],
      aspectRatioTarget: 1.24,
      surfaceTexture: 'medium',
      bicolorTendency: 0.25,
      glossiness: 'moderate'
    }
  },
  {
    id: 'morango',
    name: 'Morango',
    scientific: 'Fragaria × ananassa',
    region: 'Sul de Minas, Espírito Santo, São Paulo, Paraná e RS',
    varieties: ['San Andreas', 'Albion', 'Oso Grande', 'Camino Real', 'Fronteras'],
    tempIdeal: '0 °C a 2 °C',
    humidityIdeal: '90% a 95%',
    shelfLife: '5 a 8 dias a 0–1 °C · 1 a 2 dias ambiente',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Nenhuma acima do ponto de congelamento (-0,8 °C); o atraso no resfriamento é a maior causa de perda!',
    harvest: '75% a 100% da superfície vermelha brilhante com cálice verde turgescente aderido; colher nas horas frescas da manhã direto na cumbuca final (sem repasse).',
    storage: 'Pré-resfriamento por ar forçado para 0 °C–2 °C em até 1–2 horas após a colheita! Nunca lavar antes de armazenar (umidade livre dispara mofo-cinzento Botrytis cinerea em horas).',
    notes: 'Não amadurece nem adoça após colhido. Qualquer micélio branco/cinza em uma baga contamina toda a cumbuca rapidamente ("ninho de Botrytis").',
    varietySpecs: [
      {
        name: 'San Andreas / Albion (Dia Neutro Firme)',
        tempC: '0 °C a 1,5 °C',
        humidityPct: '90% a 95%',
        shelfLife: '6 a 8 dias a 0 °C · 24 a 36 h ambiente',
        visualTraits: 'Cônico vermelho-vivo brilhante com aquênios externos dourados e cálice verde vivo.',
        guidance: 'Higienizar somente imediatamente antes do consumo.',
        colorProfile: 'red',
        elongationHint: 'oval'
      }
    ],
    visualSignature: {
      primaryColors: ['red'],
      aspectRatioTarget: 1.15,
      surfaceTexture: 'rough',
      bicolorTendency: 0.25,
      glossiness: 'high'
    }
  },
  {
    id: 'pequi',
    name: 'Pequi',
    scientific: 'Caryocar brasiliense',
    region: 'Cerrado (MG, GO, MT, TO, BA)',
    varieties: ['Populações nativas com espinhos', 'Clones selecionados sem espinhos no caroço (Embrapa/Emater)'],
    tempIdeal: '6 °C a 8 °C (caroços/pirênios frescos) · -18 °C (congelado a vácuo)',
    humidityIdeal: '85% a 90%',
    shelfLife: '8 a 12 dias (pirênios embalados a 6 °C) · 3 a 4 dias (fruto inteiro ambiente) · 12 meses a -18 °C',
    respiration: 'Climatérico',
    chillingSensitivity: 'Moderada abaixo de 5 °C no fruto inteiro (escurecimento enzimático do mesocarpo)',
    harvest: 'Coleta dos frutos recém-caídos naturalmente no solo (sinal de síntese completa de óleo e carotenoides amarelo-alaranjados no caroço interno).',
    storage: 'Descascar o exocarpo verde-pardacento, selecionar pirênios amarelos sadios, embalar em bandeja/filme PVC a 6–8 °C ou branquear e congelar a -18 °C.',
    notes: 'Atenção máxima de segurança alimentar: nas populações tradicionais, o endocarpo sob a polpa amarela possui centenas de microespinhos rígidos — roer suavemente sem jamais morder o caroço!',
    varietySpecs: [
      {
        name: 'Pequi do Cerrado (Fruto ou Caroço Amarelo)',
        tempC: '6 °C a 8 °C (in natura) · -18 °C (congelado)',
        humidityPct: '85% a 90%',
        shelfLife: '8 a 12 dias a 6 °C · 3 a 4 dias ambiente',
        visualTraits: 'Casca externa verde-acinzentada globosa; interior com 1 a 4 caroços revestidos de polpa amarelo-ouro intensa.',
        guidance: 'Descartar caroços perfurados pela broca-do-pequi (Carmenta) antes de embalar.',
        colorProfile: 'orange',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['orange', 'yellow', 'lime-green'],
      aspectRatioTarget: 1.05,
      surfaceTexture: 'medium',
      bicolorTendency: 0.45,
      glossiness: 'moderate'
    }
  },
  {
    id: 'pera',
    name: 'Pera',
    scientific: 'Pyrus communis e Pyrus pyrifolia',
    region: 'Sul do Brasil e importação comercial',
    varieties: ['Williams (Bartlett)', 'Packham’s Triumph', 'Rocha', 'Abate Fetel', 'Asiática (Housui)'],
    tempIdeal: '-0,5 °C a 1 °C (conservação) · 18 °C a 20 °C (amadurecimento pré-consumo)',
    humidityIdeal: '90% a 95%',
    shelfLife: '60 a 150 dias a 0 °C · 3 a 6 dias após climatização para consumo',
    respiration: 'Climatérico',
    chillingSensitivity: 'Baixa; pelo contrário, peras europeias necessitam de período de frio (0 °C) para amadurecerem uniformemente depois em 18–20 °C!',
    harvest: 'Colhidas fisiologicamente maduras mas firmes (firmeza 65 a 80 N); se amadurecerem na árvore ficam granulosas ou com escurecimento central.',
    storage: 'Conservar entre -0,5 °C e 1 °C (ponto de congelamento ~ -1,6 °C) com UR 92%. Retirar para 18–20 °C por 3 a 5 dias para atingir textura amanteigada.',
    notes: 'Atrito de transporte ("friction discoloration") escurece a casca delicada da Williams amarela assim que o fruto amadurece.',
    varietySpecs: [
      {
        name: 'Williams / Rocha',
        tempC: '0 °C a 1 °C',
        humidityPct: '90% a 95%',
        shelfLife: '60 a 120 dias a 0 °C · 3 a 5 dias madura ambiente',
        visualTraits: 'Piriforme clássica, verde-clara na colheita passando a amarelo-ouro aromática (com russeting na Rocha).',
        guidance: 'Quando a casca da Williams fica totalmente amarela, o giro de venda deve ser imediato.',
        colorProfile: 'yellow',
        elongationHint: 'oval'
      },
      {
        name: 'Packham’s Triumph / Abate Fetel',
        tempC: '-0,5 °C a 0,5 °C',
        humidityPct: '90% a 95%',
        shelfLife: '90 a 150 dias a 0 °C · 5 a 7 dias ambiente',
        visualTraits: 'Piriforme bojuda irregular verde (Packham’s) ou comprida esguia (Abate Fetel).',
        guidance: 'Mantém coloração esverdeada a amarelo-esverdeada mesmo macia e pronta para consumo.',
        colorProfile: 'green',
        elongationHint: 'elongated'
      }
    ],
    visualSignature: {
      primaryColors: ['yellow', 'lime-green', 'brown'],
      aspectRatioTarget: 1.4,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.2,
      glossiness: 'moderate'
    }
  },
  {
    id: 'pitanga',
    name: 'Pitanga',
    scientific: 'Eugenia uniflora',
    region: 'Nativa do Brasil (Pernambuco ao Rio Grande do Sul)',
    varieties: ['Tropicana (Vermelha comercial)', 'Pitanga-roxa/preta', 'Pitanga-laranja'],
    tempIdeal: '6 °C a 8 °C',
    humidityIdeal: '90% a 95%',
    shelfLife: '5 a 7 dias refrigerada · 1 a 2 dias ambiente',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Moderada abaixo de 5 °C (perda de brilho e sabor resinoso acentuado)',
    harvest: 'Coloração vermelha intensa ou roxo-preta uniforme (redução dos compostos resinosos adstringentes) colhida com pedúnculo.',
    storage: 'Resfriar imediatamente entre 6 °C e 8 °C em cumbucas rasas PET ventiladas (camada máxima de 4 cm) para evitar ruptura dos gomos.',
    notes: 'Os 7 a 10 gomos longitudinais têm epiderme membranácea que extravasa suco ao menor aperto; para indústria, congelar imediatamente a -18 °C.',
    varietySpecs: [
      {
        name: 'Pitanga Vermelha / Tropicana',
        tempC: '6 °C a 8 °C',
        humidityPct: '90% a 95%',
        shelfLife: '5 a 7 dias a 7 °C · 24 a 36 h ambiente',
        visualTraits: 'Baga achatada costada (8 a 10 gomos) vermelho-rubi muito brilhante.',
        guidance: 'Colher com pedúnculo para não rasgar a cavidade basal.',
        colorProfile: 'red',
        elongationHint: 'globose'
      },
      {
        name: 'Pitanga-roxa / Preta',
        tempC: '6 °C a 8 °C',
        humidityPct: '90% a 95%',
        shelfLife: '5 a 7 dias a 7 °C · 24 a 36 h ambiente',
        visualTraits: 'Baga costada vinho-escura a preta brilhante, rica em antocianinas e mais doce.',
        guidance: 'Extremamente delicada quando madura; ideal para consumo rápido ou geleia/polpa.',
        colorProfile: 'purple-black',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['red', 'orange', 'purple-black'],
      aspectRatioTarget: 0.88,
      surfaceTexture: 'medium',
      bicolorTendency: 0.15,
      glossiness: 'high'
    }
  },
  {
    id: 'pitaya',
    name: 'Pitaya',
    scientific: 'Selenicereus undatus, S. costaricensis e S. megalanthus',
    region: 'Sul, Sudeste, Pará e Cerrado',
    varieties: ['Polpa Branca (Casca Vermelha)', 'Polpa Vermelha/Roxa', 'Pitaya Amarela (Colombiana)'],
    tempIdeal: '7 °C a 10 °C (cultivares vermelhas) · 10 °C a 12 °C (amarela)',
    humidityIdeal: '85% a 90%',
    shelfLife: '18 a 25 dias a 8 °C · 5 a 8 dias ambiente',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Alta abaixo de 5 °C–6 °C (translucidez aquosa da polpa periférica e murcha marrom das brácteas)',
    harvest: '28 a 35 dias após antese, com casca 100% magenta-avermelhada (ou amarela) e apenas as pontas das brácteas ("escamas") ainda esverdeadas; colher com tesoura em corte "V" no cladódio.',
    storage: 'Conservar entre 7 °C e 10 °C com UR 85–90% em caixas alveoladas de camada única para não quebrar nem amassar as brácteas foliáceas.',
    notes: 'Não aumenta doçura após colhida. Secamento apenas das pontas das brácteas ocorre por perda de água normal; já manchas circulares alaranjadas/moles na casca indicam antracnose ou bipolaris.',
    varietySpecs: [
      {
        name: 'Casca Rosa / Polpa Branca (S. undatus)',
        tempC: '7 °C a 10 °C',
        humidityPct: '85% a 90%',
        shelfLife: '18 a 25 dias a 8 °C · 6 a 8 dias ambiente',
        visualTraits: 'Casca rosa-magenta vibrante com brácteas pontiagudas esverdeadas; polpa branca com microssementes pretas.',
        guidance: 'Preservar a turgescência das brácteas mantendo UR próxima de 90%.',
        colorProfile: 'pink-magenta',
        elongationHint: 'oval'
      },
      {
        name: 'Polpa Vermelha / Roxa (S. costaricensis)',
        tempC: '7 °C a 10 °C',
        humidityPct: '85% a 90%',
        shelfLife: '15 a 22 dias a 8 °C · 5 a 7 dias ambiente',
        visualTraits: 'Casca vermelho-púrpura com brácteas mais curtas e polpa interna magenta-escura rica em betalaínas.',
        guidance: 'Geralmente apresenta 1 a 3 °Brix acima da polpa branca.',
        colorProfile: 'pink-magenta',
        elongationHint: 'globose'
      },
      {
        name: 'Pitaya Amarela (S. megalanthus)',
        tempC: '10 °C a 12 °C',
        humidityPct: '85% a 90%',
        shelfLife: '20 a 28 dias a 11 °C · 7 a 10 dias ambiente',
        visualTraits: 'Casca amarela mamilada (espinhos removidos na escovação pós-colheita) e polpa branca muito doce (18–20 °Brix).',
        guidance: 'Mais sensível ao frio abaixo de 9 °C que as pitayas de casca vermelha.',
        colorProfile: 'yellow',
        elongationHint: 'oval'
      }
    ],
    visualSignature: {
      primaryColors: ['pink-magenta', 'red', 'cream'],
      aspectRatioTarget: 1.28,
      surfaceTexture: 'rough',
      bicolorTendency: 0.55,
      glossiness: 'moderate'
    }
  },
  {
    id: 'pinha',
    name: 'Pinha (Ata)',
    scientific: 'Annona squamosa',
    region: 'Nordeste (BA, AL, PE, CE) e Sudeste',
    varieties: ['Pinha Tradicional (Escamosa)', 'Sem Sementes (Brazilian Seedless)', 'Pinha Roxa'],
    tempIdeal: '12 °C a 15 °C',
    humidityIdeal: '85% a 90%',
    shelfLife: '7 a 12 dias a 13 °C · 3 a 5 dias ambiente',
    respiration: 'Climatérico',
    chillingSensitivity: 'Muito alta abaixo de 11 °C (escurecimento cinza-chumbo entre os gomos e endurecimento irreversível)',
    harvest: 'Afastamento dos carpelos ("gomos") revelando linhas creme-amareladas nos sulcos intercarpelares, enquanto o fruto ainda está firme.',
    storage: 'Embalar individualmente em rede protetora e armazenar entre 12 °C e 15 °C. Nunca colocar na gaveta inferior de geladeira doméstica fria (4 °C) antes de estar totalmente macia.',
    notes: 'Quando sobremadura, os gomos se desprendem facilmente e o fruto fende; inspecionar fendas quanto à presença de mofo ou larvas.',
    varietySpecs: [
      {
        name: 'Pinha / Ata Tradicional',
        tempC: '12 °C a 15 °C',
        humidityPct: '85% a 90%',
        shelfLife: '7 a 12 dias a 13 °C · 3 a 5 dias ambiente',
        visualTraits: 'Sincarpo globoso-cordiforme formado por gomos arredondados verde-glaucos com sulcos claros.',
        guidance: 'Ponto ideal de colheita: sulcos entre escamas abrindo na cor creme-esverdeada.',
        colorProfile: 'green',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['lime-green', 'cream'],
      aspectRatioTarget: 1.05,
      surfaceTexture: 'rough',
      bicolorTendency: 0.35,
      glossiness: 'matte'
    }
  },
  {
    id: 'roma',
    name: 'Romã',
    scientific: 'Punica granatum',
    region: 'Semiárido Nordestino (PE/BA), Sudeste e importada',
    varieties: ['Wonderful', 'Valenciana / Mollar', 'Molar Regional'],
    tempIdeal: '5 °C a 7 °C',
    humidityIdeal: '90% a 95%',
    shelfLife: '45 a 90 dias a 6 °C · 14 a 21 dias ambiente fresco',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Moderada abaixo de 5 °C por mais de 3 semanas (cascas manchadas de pardo e arilos pálidos)',
    harvest: 'Som metálico ao toque, formação de faces levemente angulosas, acidez titulável < 1,85% (Wonderful) e arilos internos vermelho-rubi ≥ 16 °Brix.',
    storage: 'Manter entre 5 °C e 7 °C com alta umidade (90–95%) ou revestimento modificado para evitar o ressecamento coriáceo e encolhimento da casca.',
    notes: 'Rachaduras na árvore decorrem de estresse hídrico seguido de chuva/irrigação pesada e são porta aberta para Aspergillus/Penicillium ("coração-preto" interno invisível por fora em alguns frutos).',
    varietySpecs: [
      {
        name: 'Wonderful',
        tempC: '6 °C a 7 °C',
        humidityPct: '90% a 95%',
        shelfLife: '60 a 90 dias a 6,5 °C · 15 a 21 dias ambiente',
        visualTraits: 'Globosa grande coroada pelo cálice tubular, casca vermelho-carmim intensa e arilos rubi agridoce.',
        guidance: 'Tolerância ligeiramente menor a 5 °C que a Mollar; ótimo desempenho a 7 °C.',
        colorProfile: 'red',
        elongationHint: 'globose'
      },
      {
        name: 'Mollar / Regional',
        tempC: '5 °C a 7 °C',
        humidityPct: '90% a 95%',
        shelfLife: '45 a 60 dias a 5 °C · 12 a 18 dias ambiente',
        visualTraits: 'Casca amarelo-rosada a avermelhada clara, arilos doces de semente macia.',
        guidance: 'Manter UR elevada para impedir aspecto pergamináceo da casca.',
        colorProfile: 'bicolor-red-green',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['red', 'orange'],
      aspectRatioTarget: 1.04,
      surfaceTexture: 'medium',
      bicolorTendency: 0.3,
      glossiness: 'moderate'
    }
  },
  {
    id: 'seriguela',
    name: 'Seriguela',
    scientific: 'Spondias purpurea',
    region: 'Nordeste e áreas tropicais secas',
    varieties: ['Clones regionais vermelhos e amarelos'],
    tempIdeal: '10 °C a 12 °C',
    humidityIdeal: '85% a 90%',
    shelfLife: '7 a 10 dias a 11 °C · 2 a 4 dias ambiente',
    respiration: 'Climatérico',
    chillingSensitivity: 'Alta abaixo de 9 °C (depressões escuras na casca e não amadurecimento de frutos "de vez")',
    harvest: 'Estádio "de vez" (transição do verde brilhante para amarelo-alaranjado ou avermelhado na metade apical) para mercado distante; vermelho-púrpura para consumo local.',
    storage: 'Embalar em cumbucas ventiladas entre 10 °C e 12 °C com UR 90% evitando empilhamento profundo.',
    notes: 'Quando totalmente madura tem casca tensa que racha sob compressão, acelerando fermentação.',
    varietySpecs: [
      {
        name: 'Seriguela Vermelha Tradicional',
        tempC: '10 °C a 12 °C',
        humidityPct: '85% a 90%',
        shelfLife: '7 a 10 dias a 11 °C · 2 a 4 dias ambiente',
        visualTraits: 'Drupa oblonga pequena (3 cm) bicolor verde-amarela a vermelho-viva brilhante.',
        guidance: 'Colher no início da pigmentação vermelha para ampliar 4 a 5 dias de comercialização.',
        colorProfile: 'red',
        elongationHint: 'oval'
      }
    ],
    visualSignature: {
      primaryColors: ['red', 'orange', 'yellow', 'lime-green'],
      aspectRatioTarget: 1.32,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.65,
      glossiness: 'high'
    }
  },
  {
    id: 'tangerina',
    name: 'Tangerina (Mexerica / Morgote)',
    scientific: 'Citrus reticulata e tangores híbridos',
    region: 'Sudeste, Sul e Centro-Oeste',
    varieties: ['Ponkan', 'Murcott (Morgote)', 'Mexerica-do-Rio / Cravo', 'Dekopon'],
    tempIdeal: '4 °C a 7 °C',
    humidityIdeal: '85% a 90%',
    shelfLife: '14 a 28 dias (Ponkan) · 30 a 45 dias (Murcott) · 5 a 10 dias ambiente',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Moderada abaixo de 3 °C–4 °C (manchas oleosas deprimidas na casca)',
    harvest: 'Colher sempre com alicate rente ao cálice! Puxar com a mão arranca a roseta ("plugging") na Ponkan e Mexerica, abrindo entrada direta para fungos.',
    storage: 'Conservar entre 4 °C e 7 °C com UR 85–90%. Evitar atraso na colheita da Ponkan ("bufamento" descola a casca dos gomos e seca as vesículas).',
    notes: 'Casca fofa estufada ("puffiness") na Ponkan é senescência fisiológica, não doença, mas reduz resistência mecânica no transporte.',
    varietySpecs: [
      {
        name: 'Ponkan / Dekopon',
        tempC: '5 °C a 7 °C',
        humidityPct: '85% a 90%',
        shelfLife: '14 a 25 dias a 6 °C · 5 a 8 dias ambiente',
        visualTraits: 'Globosa achatada grande (com colar/mamilo elevado na Dekopon), casca alaranjada frouxa fácil de descascar.',
        guidance: 'Colheita obrigatória com tesoura/alicate; não suporta pressão de empilhamento alto.',
        colorProfile: 'orange',
        elongationHint: 'globose'
      },
      {
        name: 'Murcott (Tangor Morgote)',
        tempC: '4 °C a 6 °C',
        humidityPct: '85% a 90%',
        shelfLife: '30 a 45 dias a 5 °C · 8 a 12 dias ambiente',
        visualTraits: 'Achatada de casca fina muito aderente laranja-avermelhada lisa e suco intenso.',
        guidance: 'Casca aderida confere excelente resistência ao transporte e armazenamento frio.',
        colorProfile: 'orange',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['orange', 'yellow'],
      aspectRatioTarget: 0.9,
      surfaceTexture: 'medium',
      bicolorTendency: 0.2,
      glossiness: 'moderate'
    }
  },
  {
    id: 'umbu',
    name: 'Umbu',
    scientific: 'Spondias tuberosa',
    region: 'Caatinga e Semiárido Nordestino',
    varieties: ['BRS 48 / BRS 68 (Umbu-gigante)', 'Populações nativas da Caatinga'],
    tempIdeal: '9 °C a 11 °C',
    humidityIdeal: '85% a 90%',
    shelfLife: '8 a 12 dias ("inchado/de vez" a 10 °C) · 2 a 4 dias ambiente',
    respiration: 'Climatérico',
    chillingSensitivity: 'Alta abaixo de 8 °C (manchas pardas irregulares na epiderme)',
    harvest: 'Estádio "inchado" (fruto atingiu tamanho final, casca verde-clara lisa brilhante perdendo pilosidade) para mesa e transporte; maduro amarelado mole para umbuzada/polpa.',
    storage: 'Conservar frutos "inchados" entre 9 °C e 11 °C; não colher por derriça com vara diretamente no chão pedregoso.',
    notes: 'Amolecimento rápido após o pico climatérico torna a polpa quase líquida dentro da casca; processar prontamente a -18 °C quando maduro.',
    varietySpecs: [
      {
        name: 'Umbu Nativo / BRS Umbu-Gigante',
        tempC: '9 °C a 11 °C',
        humidityPct: '85% a 90%',
        shelfLife: '8 a 12 dias a 10 °C · 2 a 4 dias ambiente',
        visualTraits: 'Drupa arredondada (3 a 5 cm nos gigantes) verde-amarelada pálida translúcida.',
        guidance: 'Colher manual no estádio "de vez" duplica a vida útil comercial.',
        colorProfile: 'green',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['lime-green', 'yellow'],
      aspectRatioTarget: 1.04,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.15,
      glossiness: 'moderate'
    }
  },
  {
    id: 'uva',
    name: 'Uva',
    scientific: 'Vitis vinifera e Vitis labrusca (híbridas)',
    region: 'Vale do São Francisco (PE/BA), Serra Gaúcha, Norte do PR e SP',
    varieties: ['BRS Vitória (Preta sem semente)', 'Thompson / Itália (Verde)', 'Niágara Rosada', 'Isabel', 'BRS Isis (Vermelha)'],
    tempIdeal: '-0,5 °C a 1 °C',
    humidityIdeal: '90% a 95%',
    shelfLife: '30 a 90 dias (V. vinifera a 0 °C c/ SO2) · 12 a 25 dias (Niágara/Isabel) · 2 a 4 dias ambiente',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Nenhuma acima de -1 °C (bagas doces congelam apenas abaixo de -2 °C)',
    harvest: 'Não adoça após cortada da videira! Colher com sólidos solúveis mínimos da cultivar (14 °Brix em Niágara; 16 a 19 °Brix em Vitória/Thompson/Isis) segurando apenas pelo engaço para preservar a pruína.',
    storage: 'Resfriar rapidamente para 0 °C com UR 90–95% (impede dessecamento e desgrane do engaço verde); em caixas de exportação usa-se gerador de SO2 contra Botrytis cinerea.',
    notes: 'A camada esbranquiçada fosca sobre a baga é **pruína** (cera natural protetora e sinal de frescor, não resíduo químico!). Bagas rachadas com odor avinagrado indicam podridão-ácida.',
    varietySpecs: [
      {
        name: 'BRS Vitória / Isabel (Preta/Roxa)',
        tempC: '0 °C a 1 °C',
        humidityPct: '90% a 95%',
        shelfLife: '35 a 60 dias (Vitória a 0 °C) · 15 a 25 dias (Isabel)',
        visualTraits: 'Cachos compactos de bagas roxo-pretas recobertas por pruína cinza-azulada.',
        guidance: 'Evitar oscilação térmica que gere gotículas de água dentro da cumbuca.',
        colorProfile: 'purple-black',
        elongationHint: 'oval'
      },
      {
        name: 'Itália / Thompson / Sugraone (Verde)',
        tempC: '-0,5 °C a 0,5 °C',
        humidityPct: '90% a 95%',
        shelfLife: '45 a 90 dias a 0 °C (com proteção SO2) · 3 a 5 dias ambiente',
        visualTraits: 'Cachos de bagas verde-amareladas translúcidas ovais a globosas.',
        guidance: 'Escurecimento das bagas verdes no balcão indica manuseio excessivo, luz intensa ou perda hídrica do engaço.',
        colorProfile: 'green',
        elongationHint: 'oval'
      },
      {
        name: 'Niágara Rosada / BRS Isis',
        tempC: '0 °C a 1 °C',
        humidityPct: '90% a 95%',
        shelfLife: '14 a 21 dias (Niágara) · 45 a 60 dias (BRS Isis)',
        visualTraits: 'Bagas rosado-avermelhadas aromáticas (Niágara globosa; Isis alongada crocante).',
        guidance: 'Niágara desgrana mais facilmente se o engaço ressecar; manter UR ≥ 90%.',
        colorProfile: 'red',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['purple-black', 'lime-green', 'red'],
      aspectRatioTarget: 1.18,
      surfaceTexture: 'medium',
      bicolorTendency: 0.25,
      glossiness: 'matte'
    }
  },
  {
    id: 'umbu-caja',
    name: 'Umbu-cajá',
    scientific: 'Spondias × bahiensis (Spondias spp.)',
    region: 'Nordeste (BA, PE, RN, CE)',
    varieties: ['Clones Precoce, Supremo e materiais regionais'],
    tempIdeal: '9 °C a 11 °C',
    humidityIdeal: '85% a 90%',
    shelfLife: '7 a 10 dias a 10 °C · 2 a 3 dias ambiente',
    respiration: 'Climatérico',
    chillingSensitivity: 'Alta abaixo de 8 °C (escurecimento epidérmico)',
    harvest: 'Estádio "de vez" (início da cor amarelo-ouro sobre verde-claro, firme) com corte cuidadoso do pedúnculo.',
    storage: 'Acondicionar em caixas rasas forradas entre 9 °C e 11 °C; polpa processada congelada a -18 °C conserva acidez e compostos bioativos.',
    notes: 'Combina a suculência do umbu com o aroma e carotenoides do cajá; sensível a impactos de queda.',
    varietySpecs: [
      {
        name: 'Umbu-cajá Regional / Supremo',
        tempC: '9 °C a 11 °C',
        humidityPct: '85% a 90%',
        shelfLife: '7 a 10 dias a 10 °C · 2 a 3 dias ambiente',
        visualTraits: 'Drupa piriforme-arredondada amarelo-canário lisa.',
        guidance: 'Sanitizar em água clorada antes do despolpamento.',
        colorProfile: 'yellow',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['yellow', 'orange'],
      aspectRatioTarget: 1.1,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.2,
      glossiness: 'high'
    }
  },
  {
    id: 'bacaba',
    name: 'Bacaba',
    scientific: 'Oenocarpus bacaba',
    region: 'Amazônia e transição Cerrado-Amazônia',
    varieties: ['Bacaba-verdadeira', 'Bacaba-de-leque (O. distichus)'],
    tempIdeal: '2 °C a 5 °C (frutos limpos) · -18 °C (vinho/polpa)',
    humidityIdeal: '85% a 90%',
    shelfLife: '3 a 5 dias (fruto resfriado) · 24 h ambiente · 6 a 12 meses polpa -18 °C',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Baixa para curto resfriamento pré-processamento',
    harvest: 'Cachos com drupas negro-arroxeadas recobertas por pruína esbranquiçada e mesocarpo oleaginoso macio.',
    storage: 'Debulhar cachos sobre lona limpa, manter frutos ventilados a 2–5 °C e processar com branqueamento térmico (80 °C/10 s) seguido de congelamento a -18 °C.',
    notes: 'Alto teor lipídico (óleo nobre semelhante ao azeite) oxida e rança rapidamente se os frutos amassados ficarem expostos ao calor.',
    varietySpecs: [
      {
        name: 'Bacaba Amazônica',
        tempC: '2 °C a 5 °C (fruto) · -18 °C (polpa)',
        humidityPct: '85% a 90%',
        shelfLife: '3 a 5 dias resfriada · 24 h ambiente',
        visualTraits: 'Drupa elipsóide roxo-escura com pruína clara e polpa creme-leitosa.',
        guidance: 'Aplicar as mesmas boas práticas higiênicas e branqueamento térmico do açaí.',
        colorProfile: 'purple-black',
        elongationHint: 'oval'
      }
    ],
    visualSignature: {
      primaryColors: ['purple-black'],
      aspectRatioTarget: 1.2,
      surfaceTexture: 'medium',
      bicolorTendency: 0.05,
      glossiness: 'matte'
    }
  },
  {
    id: 'buriti',
    name: 'Buriti',
    scientific: 'Mauritia flexuosa',
    region: 'Veredas do Cerrado, Amazônia e Meio-Norte',
    varieties: ['Ecótipos regionais de polpa alaranjada ou avermelhada'],
    tempIdeal: '10 °C a 12 °C (fruto íntegro) · -18 °C (polpa)',
    humidityIdeal: '85% a 90%',
    shelfLife: '7 a 12 dias a 11 °C · 3 a 5 dias ambiente · 12 meses polpa -18 °C',
    respiration: 'Climatérico',
    chillingSensitivity: 'Moderada abaixo de 8 °C (endurecimento do mesocarpo dificultando a despolpa)',
    harvest: 'Queda natural de frutos fisiologicamente maduros ou corte de cachos quando os primeiros frutos caem espontaneamente.',
    storage: 'Frutos firmes "de vez" amadurecem em 2–4 dias em ambiente sombreado; para conservar frutos maduros usar 10–12 °C antes da imersão em água morna limpa (35–40 °C) para soltar as escamas.',
    notes: 'Nunca deixar frutos submersos na mesma água parada por mais de 12–24 h (causa fermentação ácida e contaminação microbiológica).',
    varietySpecs: [
      {
        name: 'Buriti das Veredas / Amazônico',
        tempC: '10 °C a 12 °C',
        humidityPct: '85% a 90%',
        shelfLife: '7 a 12 dias a 11 °C · 3 a 5 dias ambiente',
        visualTraits: 'Drupa elipsóide revestida por escamas córneas imbricadas castanho-avermelhadas brilhantes.',
        guidance: 'Riquíssimo em betacaroteno e óleo; proteger a polpa extraída da luz e congelar a -18 °C.',
        colorProfile: 'brown',
        elongationHint: 'oval'
      }
    ],
    visualSignature: {
      primaryColors: ['brown', 'red'],
      aspectRatioTarget: 1.25,
      surfaceTexture: 'rough',
      bicolorTendency: 0.1,
      glossiness: 'high'
    }
  },
  {
    id: 'cambuci',
    name: 'Cambuci',
    scientific: 'Campomanesia phaea',
    region: 'Mata Atlântica (Serra do Mar - SP, RJ, MG)',
    varieties: ['Acessos nativos e pomares agroflorestais'],
    tempIdeal: '6 °C a 8 °C (in natura) · -18 °C (fruto inteiro congelado)',
    humidityIdeal: '90% a 95%',
    shelfLife: '5 a 8 dias a 7 °C · 2 a 3 dias ambiente · 12 meses inteiro a -18 °C',
    respiration: 'Climatérico',
    chillingSensitivity: 'Moderada abaixo de 5 °C no fruto fresco',
    harvest: 'Coleta em redes suspensas sob a copa quando o fruto amacia levemente e exala perfume cítrico-adocicado intenso (mantém cor verde mesmo maduro!).',
    storage: 'Conservar entre 6 °C e 8 °C para giro rápido, ou lavar, secar e congelar o fruto inteiro diretamente a -18 °C (prática consagrada dos produtores da Rota do Cambuci).',
    notes: 'Formato romboidal ("disco voador") único; a cor permanece verde, portanto a maturação é aferida pelo aroma intenso e leve maciez central.',
    varietySpecs: [
      {
        name: 'Cambuci da Serra do Mar',
        tempC: '6 °C a 8 °C (fresco) · -18 °C (congelado)',
        humidityPct: '90% a 95%',
        shelfLife: '5 a 8 dias resfriado · 12 meses congelado',
        visualTraits: 'Baga verde achatada com crista horizontal mediana lembrando um peão ou disco.',
        guidance: 'Aparar em sombrite suspenso evita rachaduras na queda.',
        colorProfile: 'green',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['lime-green', 'dark-green'],
      aspectRatioTarget: 0.78,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.05,
      glossiness: 'moderate'
    }
  },
  {
    id: 'camu-camu',
    name: 'Camu-camu',
    scientific: 'Myrciaria dubia',
    region: 'Amazônia (várzeas) e cultivos em terra firme',
    varieties: ['Populações ribeirinhas e clones de alto teor de ácido ascórbico'],
    tempIdeal: '6 °C a 10 °C (fresco) · -18 °C (polpa)',
    humidityIdeal: '90% a 95%',
    shelfLife: '6 a 9 dias a 8 °C · 2 a 3 dias ambiente',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Moderada abaixo de 5 °C (escurecimento da casca)',
    harvest: 'Estádio semi-maduro a maduro (50% a 100% da casca vermelho-arroxeada) concilia máximo teor de vitamina C (até 2.800 mg/100 g!) com cor atraente.',
    storage: 'Pré-resfriar em caixas ventiladas rasas entre 6 °C e 10 °C; para preservação nutricional integral da vitamina C, despolpar e congelar rapidamente a -18 °C.',
    notes: 'Exposição ao calor e oxigênio degrada rapidamente o ácido ascórbico mesmo antes de surgir deterioração visual.',
    varietySpecs: [
      {
        name: 'Camu-camu Amazônico',
        tempC: '6 °C a 10 °C',
        humidityPct: '90% a 95%',
        shelfLife: '6 a 9 dias a 8 °C · 2 dias ambiente',
        visualTraits: 'Baga esférica lisa (2 a 3 cm) bicolor verde-rosada a vinho-púrpura brilhante.',
        guidance: 'Evitar recipientes metálicos não inoxidáveis no processamento (oxidam a vitamina C).',
        colorProfile: 'bicolor-red-green',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['red', 'purple-black', 'lime-green'],
      aspectRatioTarget: 1.0,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.55,
      glossiness: 'high'
    }
  },
  {
    id: 'cereja-rio-grande',
    name: 'Cereja-do-rio-grande',
    scientific: 'Eugenia involucrata',
    region: 'Sul e Sudeste',
    varieties: ['Seleções pomícolas regionais'],
    tempIdeal: '4 °C a 6 °C',
    humidityIdeal: '90% a 95%',
    shelfLife: '5 a 7 dias a 5 °C · 1 a 2 dias ambiente',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Baixa acima de 3 °C',
    harvest: 'Baga totalmente vermelho-escura a roxo-vinho brilhante, mantendo as brácteas foliáceas basais e o pedúnculo longo.',
    storage: 'Colher direto em cumbucas pequenas ventiladas (150 g a 250 g) e resfriar a 4–6 °C.',
    notes: 'Distingue-se da cereja europeia (Prunus avium) pelas sépalas foliáceas persistentes no ápice e duas brácteas na base do fruto.',
    varietySpecs: [
      {
        name: 'Cereja-do-rio-grande Nativa',
        tempC: '4 °C a 6 °C',
        humidityPct: '90% a 95%',
        shelfLife: '5 a 7 dias a 5 °C · 24 a 48 h ambiente',
        visualTraits: 'Baga elipsóide vermelho-rubi a vinho-preta coroada por sépalas verdes alongadas.',
        guidance: 'Colher com pedúnculo intacto evita extravasamento de suco.',
        colorProfile: 'red',
        elongationHint: 'oval'
      }
    ],
    visualSignature: {
      primaryColors: ['red', 'purple-black'],
      aspectRatioTarget: 1.2,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.15,
      glossiness: 'high'
    }
  },
  {
    id: 'fruta-conde',
    name: 'Fruta-do-conde (Atemoia / Conde)',
    scientific: 'Annona squamosa e Annona × atemoya',
    region: 'Sudeste, Sul e Nordeste irrigado',
    varieties: ['Atemoia Gefner', 'Atemoia Thompson', 'Conde Crioula / Lisa'],
    tempIdeal: '12 °C a 15 °C (Conde) · 10 °C a 13 °C (Atemoia)',
    humidityIdeal: '85% a 90%',
    shelfLife: '8 a 14 dias refrigerada · 3 a 5 dias ambiente',
    respiration: 'Climatérico',
    chillingSensitivity: 'Alta abaixo de 10 °C na Atemoia e abaixo de 12 °C na Fruta-do-conde (escurecimento da casca e polpa encaroçada)',
    harvest: 'Mudança da cor de verde-escuro para verde-claro amarelado nos intervalos entre as proeminências, mantendo firmeza.',
    storage: 'Proteger com rede de polietileno expandido em caixa de camada única; Atemoia Gefner tolera 10–12 °C com menor índice de rachadura que a Conde tradicional.',
    notes: 'Rachaduras longitudinais perto do pedúnculo ocorrem no pico respiratório se houver variação brusca de umidade; consumir ou refrigerar a polpa logo que amaciar.',
    varietySpecs: [
      {
        name: 'Atemoia Gefner / Thompson',
        tempC: '10 °C a 13 °C',
        humidityPct: '85% a 90%',
        shelfLife: '10 a 14 dias a 11 °C · 4 a 6 dias ambiente',
        visualTraits: 'Cordiforme verde-clara com proeminências pontiagudas unidas (não se soltam em gomos individuais como a pinha).',
        guidance: 'Maior vida útil pós-colheita e menos sementes que a fruta-do-conde pura.',
        colorProfile: 'green',
        elongationHint: 'oval'
      },
      {
        name: 'Fruta-do-conde Crioula',
        tempC: '12 °C a 15 °C',
        humidityPct: '85% a 90%',
        shelfLife: '7 a 10 dias a 13 °C · 3 a 4 dias ambiente',
        visualTraits: 'Globosa formada por tubérculos arredondados verde-claros que se destacam na maturação.',
        guidance: 'Manter estritamente acima de 12 °C enquanto firme.',
        colorProfile: 'green',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['lime-green'],
      aspectRatioTarget: 1.15,
      surfaceTexture: 'rough',
      bicolorTendency: 0.2,
      glossiness: 'matte'
    }
  },
  {
    id: 'grumixama',
    name: 'Grumixama',
    scientific: 'Eugenia brasiliensis',
    region: 'Mata Atlântica (BA a SC)',
    varieties: ['Grumixama-preta/roxa', 'Grumixama-amarela'],
    tempIdeal: '5 °C a 7 °C',
    humidityIdeal: '90% a 95%',
    shelfLife: '5 a 7 dias a 6 °C · 1 a 2 dias ambiente',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Baixa a moderada abaixo de 4 °C',
    harvest: 'Coloração roxo-escura brilhante (ou amarela plena na var. leucocarpa) com cálice de 4 sépalas verdes proeminentes.',
    storage: 'Resfriar entre 5 °C e 7 °C em cumbucas ventiladas de baixa altura logo após a colheita matinal.',
    notes: 'Epiderme fina sensível à compressão e desidratação do pedúnculo longo.',
    varietySpecs: [
      {
        name: 'Grumixama-roxa',
        tempC: '5 °C a 7 °C',
        humidityPct: '90% a 95%',
        shelfLife: '5 a 7 dias a 6 °C · 24 a 48 h ambiente',
        visualTraits: 'Baga globosa roxo-preta brilhante coroada por cálice verde estrelado bem visível.',
        guidance: 'Manter o pedúnculo unido ao fruto prolonga o frescor visual.',
        colorProfile: 'purple-black',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['purple-black', 'yellow'],
      aspectRatioTarget: 1.0,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.15,
      glossiness: 'high'
    }
  },
  {
    id: 'jambo',
    name: 'Jambo',
    scientific: 'Syzygium malaccense, S. jambos e S. aqueum',
    region: 'Norte, Nordeste e Sudeste litorâneo',
    varieties: ['Jambo-vermelho (Malaccense)', 'Jambo-rosa/amarelo (S. jambos)', 'Jambo-branco'],
    tempIdeal: '10 °C a 12 °C',
    humidityIdeal: '90% a 95%',
    shelfLife: '6 a 10 dias a 11 °C · 2 a 3 dias ambiente',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Alta abaixo de 8 °C (translucidez aquosa, depressões e desbotamento das antocianinas)',
    harvest: 'Pigmentação vermelho-carmim completa (ou creme-rosada no jambo-rosa), polpa branca esponjosa-crocante e ausência de danos de queda.',
    storage: 'Embalar individualmente com filme PVC ou alvéolos macios entre 10 °C e 12 °C (UR 90–95% pois perde água muito rápido pela cutícula fina).',
    notes: 'Qualquer batida leve marca a casca vermelha com mancha esbranquiçada/parda deprimida em poucas horas.',
    varietySpecs: [
      {
        name: 'Jambo-vermelho (Syzygium malaccense)',
        tempC: '10 °C a 12 °C',
        humidityPct: '90% a 95%',
        shelfLife: '6 a 10 dias a 11 °C · 2 a 3 dias ambiente',
        visualTraits: 'Piriforme campanulado vermelho-magenta intenso e ceroso com polpa branca nívea interna.',
        guidance: 'Proteger contra perda de umidade e nunca refrigerar abaixo de 9 °C.',
        colorProfile: 'red',
        elongationHint: 'oval'
      },
      {
        name: 'Jambo-rosa / Branco',
        tempC: '10 °C a 12 °C',
        humidityPct: '90% a 95%',
        shelfLife: '5 a 8 dias a 11 °C · 2 dias ambiente',
        visualTraits: 'Globoso-oval amarelo-creme com rubor róseo delicado e aroma intenso de rosas.',
        guidance: 'Extremamente delicado ao manuseio; usar bandejas rasas.',
        colorProfile: 'cream',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['red', 'pink-magenta', 'cream'],
      aspectRatioTarget: 1.32,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.25,
      glossiness: 'high'
    }
  },
  {
    id: 'murici',
    name: 'Murici',
    scientific: 'Byrsonima crassifolia e B. verbascifolia',
    region: 'Amazônia, Nordeste e Cerrado',
    varieties: ['Murici-da-praia / tabuleiro', 'Murici-do-cerrado', 'Açu'],
    tempIdeal: '10 °C a 12 °C (fresco) · -18 °C (fruto/polpa)',
    humidityIdeal: '85% a 90%',
    shelfLife: '4 a 6 dias a 10 °C · 1 a 2 dias ambiente · 12 meses a -18 °C',
    respiration: 'Climatérico',
    chillingSensitivity: 'Moderada abaixo de 8 °C no fruto in natura',
    harvest: 'Drupa amarela aromática colhida em lonas limpas no início da queda natural.',
    storage: 'Resfriar entre 10 °C e 12 °C a seco (tradicionalmente conservava-se imerso em água potável trocada diariamente por curto prazo, mas a refrigeração seca ou congelamento a -18 °C é muito mais segura microbiologicamente).',
    notes: 'Aroma butírico intenso (lembrando queijo maturado) é natural dos ésteres voláteis do murici maduro, não devendo ser confundido com deterioração quando o fruto está íntegro.',
    varietySpecs: [
      {
        name: 'Murici Regional',
        tempC: '10 °C a 12 °C (fresco) · -18 °C (congelado)',
        humidityPct: '85% a 90%',
        shelfLife: '4 a 6 dias a 10 °C · 24 a 48 h ambiente',
        visualTraits: 'Drupa globosa pequena (1,5 a 2 cm) amarelo-ouro cerosa.',
        guidance: 'Congelar frutos inteiros higienizados ou polpa a -18 °C para uso prolongado.',
        colorProfile: 'yellow',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['yellow', 'orange'],
      aspectRatioTarget: 1.0,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.1,
      glossiness: 'moderate'
    }
  },
  {
    id: 'tamarindo',
    name: 'Tamarindo',
    scientific: 'Tamarindus indica',
    region: 'Nordeste, Norte de Minas e Centro-Oeste',
    varieties: ['Tamarindo Ácido Comum', 'Tamarindo Doce (Tailandês)'],
    tempIdeal: '7 °C a 10 °C (vagem madura) ou 18 °C a 22 °C seco',
    humidityIdeal: '70% a 75%',
    shelfLife: '60 a 120 dias a 7–10 °C · 20 a 35 dias em ambiente seco ventilado',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Baixa; sensível ao excesso de umidade (> 80% UR favorece bolores na casca quebradiça)',
    harvest: 'Vagem marrom-canela quebradiça que se desprende da polpa interna escura ao pressionar levemente com os dedos (~18% a 22% de umidade na polpa).',
    storage: 'Diferente da maioria das frutas, exige **umidade relativa moderada a baixa (70% a 75%)** entre 7 °C e 10 °C para evitar mofo e absorção de água pela polpa rica em açúcares.',
    notes: 'Pequenos furos circulares perfeitos na vagem seca indicam caruncho (Caryedon serratus); descartar vagens perfuradas ou com micélio fúngico interno.',
    varietySpecs: [
      {
        name: 'Tamarindo Ácido / Doce em Vagem',
        tempC: '7 °C a 10 °C',
        humidityPct: '70% a 75%',
        shelfLife: '60 a 120 dias a 8 °C · 20 a 35 dias ambiente seco',
        visualTraits: 'Vagem alongada recurvada e estrangulada entre as sementes, casca marrom-canela fosca quebradiça.',
        guidance: 'Manter em local seco e protegido de insetos de grãos armazenados.',
        colorProfile: 'brown',
        elongationHint: 'elongated'
      }
    ],
    visualSignature: {
      primaryColors: ['brown'],
      aspectRatioTarget: 2.25,
      surfaceTexture: 'medium',
      bicolorTendency: 0.05,
      glossiness: 'matte'
    }
  },
  {
    id: 'cambuca',
    name: 'Cambucá',
    scientific: 'Plinia edulis',
    region: 'Mata Atlântica (RJ, SP, ES)',
    varieties: ['Populações nativas e pomares de conservação'],
    tempIdeal: '8 °C a 10 °C',
    humidityIdeal: '90% a 95%',
    shelfLife: '5 a 8 dias a 9 °C · 2 a 3 dias ambiente',
    respiration: 'Não climatérico',
    chillingSensitivity: 'Moderada abaixo de 6 °C (escurecimento da casca canelada)',
    harvest: 'Baga globosa-achatada totalmente amarelo-alaranjada intensa; não desenvolve doçura plena se colhida verde do tronco.',
    storage: 'Acondicionar em cumbucas rasas ventiladas entre 8 °C e 10 °C; polpa translúcida gelificada também congela muito bem a -18 °C.',
    notes: 'Semelhante em estrutura interna à jabuticaba, porém maior (4 a 6 cm) e de casca amarelo-ouro levemente sulcada.',
    varietySpecs: [
      {
        name: 'Cambucá da Mata Atlântica',
        tempC: '8 °C a 10 °C',
        humidityPct: '90% a 95%',
        shelfLife: '5 a 8 dias a 9 °C · 2 a 3 dias ambiente',
        visualTraits: 'Baga globosa amarelo-alaranjada viva com suaves sulcos longitudinais.',
        guidance: 'Colher completamente colorido para garantir equilíbrio açúcar/acidez.',
        colorProfile: 'orange',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['orange', 'yellow'],
      aspectRatioTarget: 0.92,
      surfaceTexture: 'smooth',
      bicolorTendency: 0.15,
      glossiness: 'moderate'
    }
  },
  // Mais frutas brasileiras e comerciais essenciais do catálogo expandido
  {
    id: 'sapoti',
    name: 'Sapoti',
    scientific: 'Manilkara zapota',
    region: 'Nordeste e regiões litorâneas tropicais',
    varieties: ['Oval', 'Redondo / Paulista', 'BRS Itapirema'],
    tempIdeal: '14 °C a 16 °C (firme) · 10 °C (maduro)',
    humidityIdeal: '85% a 90%',
    shelfLife: '14 a 21 dias a 15 °C · 4 a 7 dias ambiente',
    respiration: 'Climatérico',
    chillingSensitivity: 'Muito alta abaixo de 12 °C no fruto firme (retenção de taninos adstringentes e polpa endurecida)',
    harvest: 'Raspagem leve da película marrom furfurácea revelando subepiderme amarelo-acastanhada (não mais verde) e ausência de exsudação de látex branco.',
    storage: 'Escovar suavemente a casca para retirar a escama solta e manter entre 14 °C e 16 °C até amaciar.',
    notes: 'Frutos colhidos imaturos mantêm látex coagulado e sabor travoso mesmo moles.',
    varietySpecs: [
      {
        name: 'Sapoti Oval / Redondo',
        tempC: '14 °C a 16 °C',
        humidityPct: '85% a 90%',
        shelfLife: '14 a 21 dias a 15 °C · 4 a 7 dias ambiente',
        visualTraits: 'Baga globosa a oval de casca marrom-ferrugínea áspera semelhante à batata/kiwi.',
        guidance: 'Confirmar desaparecimento da linha verde sob a casca antes da colheita.',
        colorProfile: 'brown',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['brown'],
      aspectRatioTarget: 1.12,
      surfaceTexture: 'rough',
      bicolorTendency: 0.05,
      glossiness: 'matte'
    }
  },
  {
    id: 'jenipapo',
    name: 'Jenipapo',
    scientific: 'Genipa americana',
    region: 'Nordeste, Amazônia, Pantanal e Mata Atlântica',
    varieties: ['Tipos regionais de casca parda'],
    tempIdeal: '12 °C a 14 °C',
    humidityIdeal: '85% a 90%',
    shelfLife: '8 a 12 dias a 13 °C · 4 a 6 dias ambiente',
    respiration: 'Climatérico',
    chillingSensitivity: 'Moderada abaixo de 10 °C',
    harvest: 'Mudança do cinza-esverdeado para pardo-amarelado opaco e maciez flexível da casca (ou coleta logo após queda natural).',
    storage: 'Manter em caixas ventiladas a 12–14 °C; para licores, doces e polpa, congelar a polpa a -18 °C.',
    notes: 'Frutos imaturos oxidam em azul-escuro (genipina) ao serem cortados; no fruto maduro a polpa é pardo-adocicada e aromática.',
    varietySpecs: [
      {
        name: 'Jenipapo Nativo',
        tempC: '12 °C a 14 °C',
        humidityPct: '85% a 90%',
        shelfLife: '8 a 12 dias a 13 °C · 4 a 6 dias ambiente',
        visualTraits: 'Baga globosa pardo-acinzentada fosca com cicatriz calicinal circular saliente no ápice.',
        guidance: 'Evitar amassamento excessivo que acelera fermentação interna.',
        colorProfile: 'brown',
        elongationHint: 'globose'
      }
    ],
    visualSignature: {
      primaryColors: ['brown'],
      aspectRatioTarget: 1.15,
      surfaceTexture: 'medium',
      bicolorTendency: 0.1,
      glossiness: 'matte'
    }
  }
];
