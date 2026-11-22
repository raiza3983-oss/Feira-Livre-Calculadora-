/**
 * Base de Dados Científica e Comercial de Animais Aquáticos
 * 
 * Fontes Oficiais de Referência e Validação:
 * - WoRMS (World Register of Marine Species - Aphia Platform)
 * - GBIF (Global Biodiversity Information Facility)
 * - IBAMA / MPA (Portarias e Instruções Normativas de Tamanho Mínimo e Defeso no Brasil)
 * - iNaturalist Research-Grade Observations (Creative Commons Licensure)
 * 
 * ATENÇÃO: As imagens de referência possuem licenças Creative Commons (CC-BY, CC-BY-NC, CC0)
 * devidamente catalogadas com autoria de seus respectivos observadores e fotógrafos.
 */

export type AquaticGroup = 
  | 'peixe_osseo'
  | 'tubarao'
  | 'raia'
  | 'tartaruga'
  | 'crustaceo'
  | 'molusco';

export type WaterType = 'doce' | 'salgada' | 'salobra';

export interface TaxonomicClassification {
  kingdom: string;
  phylum: string;
  class: string;
  order: string;
  family: string;
  genus: string;
  aphiaId?: number | null;
  gbifTaxonKey?: number | null;
  taxonomicStatus?: string;
  canonicalName?: string;
}

export interface ReferenceMedia {
  url: string;
  rightsHolder: string;
  license: string;
  source: string;
  sourceUrl?: string;
}

export interface SpeciesData {
  id: string;
  name: string;
  scientificName: string;
  popularNames: string[];
  group: AquaticGroup;
  waterType: WaterType;
  habitat: 'doce' | 'salgada' | 'estuario' | 'frutos_do_mar';
  skinType: 'escamas' | 'couro' | 'carapaca' | 'concha' | 'pele_denticulos';
  bodyShape: 'fusiforme' | 'alto' | 'achatado' | 'alongado' | 'globoso';
  colorTone: 'prateado' | 'dourado' | 'pintado' | 'avermelhado' | 'escuro' | 'esverdeado';
  description: string;
  distinguishingFeatures: string[];
  minLegalSizeCm: number | null;
  defesoSeason: string;
  commercialStatus: 'comercial' | 'protegida' | 'ameacada' | 'artesanal';
  meatTexture: string;
  flavorProfile: 'suave' | 'moderado' | 'intenso' | 'gorduroso' | 'nao_comestivel';
  fileYieldPercent: number;
  averagePriceKg: number;
  culinaryTips: string;
  freshnessSigns: string;
  emoji: string;
  imageBg: string;
  habitatDetails: string;
  diet: string;
  reproduction: string;
  geographicDistribution: string;
  conservation: string;
  taxonomy: TaxonomicClassification;
  referenceMedia: ReferenceMedia[];
}

export const SPECIES_DATABASE: SpeciesData[] = [
  {
    "id": "robalo_flecha",
    "habitatDetails": "Águas costeiras rasas, estuários, manguezais, lagoas e baías. Suporta variações extremas de salinidade, penetrando frequentemente em rios de água doce.",
    "diet": "Carnívoro voraz predador de emboscada: alimenta-se de peixes menores (sardinhas, paratis), camarões e pequenos caranguejos.",
    "reproduction": "Ovíparo com desova marinha concentrada em estuários protegidos entre maio e julho no Sudeste/Sul brasileiro.",
    "geographicDistribution": "Atlântico Ocidental: da Carolina do Norte (EUA) e Golfo do México até o Rio Grande do Sul (Brasil).",
    "conservation": "Menos Preocupante (LC - IUCN). Sujeito a tamanho mínimo de captura (45 cm) e defeso reprodutivo obrigatório pelo IBAMA.",
    "name": "Robalo-Flecha",
    "scientificName": "Centropomus undecimalis",
    "popularNames": [
      "Robalo",
      "Camurim",
      "Flecha"
    ],
    "group": "peixe_osseo",
    "waterType": "salgada",
    "habitat": "salgada",
    "skinType": "escamas",
    "bodyShape": "fusiforme",
    "colorTone": "prateado",
    "description": "Peixe predador costeiro e estuarino, de corpo esguio e linha lateral preta bem demarcada do opérculo à cauda.",
    "distinguishingFeatures": [
      "Linha lateral preta muito nítida e contínua até a nadadeira caudal",
      "Duas nadadeiras dorsais claramente separadas",
      "Mandíbula inferior proeminente e prognata"
    ],
    "minLegalSizeCm": 45,
    "defesoSeason": "15 de maio a 31 de julho (regiões Sudeste e Sul)",
    "commercialStatus": "comercial",
    "meatTexture": "Branca, nobre, em lascas firmes",
    "flavorProfile": "suave",
    "fileYieldPercent": 42,
    "averagePriceKg": 58,
    "culinaryTips": "Grelhado com azeite de oliva e ervas finas, assado inteiro na brasa ou ceviche suave.",
    "freshnessSigns": "Olhos salientes e cristalinos, escamas prateadas bem presas e odor marinho limpo.",
    "emoji": "🐟",
    "imageBg": "from-blue-600 to-cyan-500",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Actinopterygii",
      "order": "Perciformes",
      "family": "Centropomidae",
      "genus": "Centropomus",
      "aphiaId": 280068,
      "gbifTaxonKey": 2369643,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Centropomus undecimalis"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/604607097/original.jpg",
        "rightsHolder": "Anthony",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938440978"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/604607112/original.jpg",
        "rightsHolder": "Anthony",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938440978"
      }
    ]
  },
  {
    "id": "corvina",
    "habitatDetails": "Fundos arenosos, lodosos e cascalhosos na plataforma continental costeira até 100 metros de profundidade.",
    "diet": "Bentófago oportunista: alimenta-se de moluscos bivalves, poliquetas, pequenos caranguejos, camarões e peixes de fundo.",
    "reproduction": "Ovíparo com alta fecundidade. Desova parcelada na primavera (outubro e novembro) em baías rasas e enseadas.",
    "geographicDistribution": "Atlântico Sul Ocidental: do Espírito Santo (Brasil) até o Golfo San Matías (Argentina).",
    "conservation": "Quase Ameaçada (NT - IUCN no Brasil). Regulamentada com tamanho mínimo de 25 cm para preservação dos estoques.",
    "name": "Corvina de Linha",
    "scientificName": "Micropogonias furnieri",
    "popularNames": [
      "Curvina",
      "Corvinota",
      "Micropogão"
    ],
    "group": "peixe_osseo",
    "waterType": "salgada",
    "habitat": "salgada",
    "skinType": "escamas",
    "bodyShape": "fusiforme",
    "colorTone": "prateado",
    "description": "Peixe de fundo costeiro arenoso e lodoso, emite sons característicos de ronco usando a bexiga natatória.",
    "distinguishingFeatures": [
      "Pequenos barbilhões rígidos no queixo (mandíbula inferior)",
      "Linhas oblíquas escuras e pontilhadas no dorso",
      "Boca ventral adaptada para sugar moluscos e crustáceos"
    ],
    "minLegalSizeCm": 25,
    "defesoSeason": "Outubro a Novembro (período de maior desova costeira)",
    "commercialStatus": "comercial",
    "meatTexture": "Clara, macia, suculenta e úmida",
    "flavorProfile": "suave",
    "fileYieldPercent": 38,
    "averagePriceKg": 28.5,
    "culinaryTips": "Excelente em moquecas, ensopados com pirão, filés fritos à milanesa ou assada inteira.",
    "freshnessSigns": "Guelras vermelho-rubras vivas e carne elástica que retorna prontamente ao toque.",
    "emoji": "🐟",
    "imageBg": "from-slate-600 to-blue-500",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Actinopterygii",
      "order": "Perciformes",
      "family": "Sciaenidae",
      "genus": "Micropogonias",
      "aphiaId": 240498,
      "gbifTaxonKey": 2399855,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Micropogonias furnieri"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/606032267/original.jpg",
        "rightsHolder": "tuxini",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/6131343317"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/610827863/original.jpg",
        "rightsHolder": "Vinicius Cerutti",
        "license": "CC0 1.0 (Domínio Público)",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/6131399487"
      }
    ]
  },
  {
    "id": "pescada_amarela",
    "habitatDetails": "Ambientes estuarinos, manguezais e águas costeiras marinhas sobre substrato lodoso, muito abundante nas costas Norte e Nordeste.",
    "diet": "Carnívoro piscívoro e carcinófago: consome peixes menores, camarões marinhos e siris juvenis.",
    "reproduction": "Desova estuarina e costeira com pico nos meses chuvosos (junho e julho nas regiões Norte/Nordeste).",
    "geographicDistribution": "Atlântico Ocidental tropical: do Mar do Caribe e costa das Guianas até o litoral norte de São Paulo.",
    "conservation": "Vulnerável (VU) em algumas áreas devido à pesca intensiva para extração do grude (bexiga natatória). Tamanho mínimo legal de 48 cm.",
    "name": "Pescada Amarela",
    "scientificName": "Cynoscion acoupa",
    "popularNames": [
      "Pescada-real",
      "Acoupa",
      "Pescada-dourada"
    ],
    "group": "peixe_osseo",
    "waterType": "salgada",
    "habitat": "salgada",
    "skinType": "escamas",
    "bodyShape": "fusiforme",
    "colorTone": "dourado",
    "description": "Espécie nobre de grande porte comum nas costas Norte e Nordeste, valorizada tanto pela carne quanto pela bexiga natatória (grude).",
    "distinguishingFeatures": [
      "Coloração amarelo-dourada brilhante nos flancos e ventre",
      "Boca grande com dentes caninos pontiagudos desenvolvidos",
      "Escamas grandes e cauda em formato de cunha"
    ],
    "minLegalSizeCm": 48,
    "defesoSeason": "Junho e Julho (costa Norte/Nordeste)",
    "commercialStatus": "comercial",
    "meatTexture": "Muito macia, branca e de lascas finíssimas",
    "flavorProfile": "suave",
    "fileYieldPercent": 45,
    "averagePriceKg": 64,
    "culinaryTips": "Filé grelhado na manteiga com alcaparras, moqueca paraense ou caldeirada nobre.",
    "freshnessSigns": "Coloração amarelo-viva sem manchas escuras, consistência firme e sem odor amoniacal.",
    "emoji": "🐟",
    "imageBg": "from-amber-500 to-yellow-600",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Actinopterygii",
      "order": "Perciformes",
      "family": "Sciaenidae",
      "genus": "Cynoscion",
      "aphiaId": 240499,
      "gbifTaxonKey": 2399991,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Cynoscion acoupa"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/633838499/original.jpg",
        "rightsHolder": "Naseem Ali Hamid",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/6188346181"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/496024851/original.jpeg",
        "rightsHolder": "Killian Rey",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5154539168"
      }
    ]
  },
  {
    "id": "dourado_mar",
    "habitatDetails": "Águas oceânicas tropicais e subtropicais pelágicas de superfície (epipelágicas), associando-se frequentemente a sargaços e objetos flutuantes.",
    "diet": "Predador veloz de superfície: consome peixes-voadores, lulas, sardinhas, carapaus e pequenos crustáceos pelágicos.",
    "reproduction": "Crescimento extremamente rápido. Atinge maturidade com 4-5 meses de vida e desova múltiplas vezes ao ano em águas oceânicas quentes.",
    "geographicDistribution": "Circunglobal em todas as águas tropicais e temperadas quentes do planeta; comum em toda a costa marítima brasileira.",
    "conservation": "Menos Preocupante (LC - IUCN). Espécie pelágica monitorada por cotas de pesca oceânica.",
    "name": "Dourado-do-Mar",
    "scientificName": "Coryphaena hippurus",
    "popularNames": [
      "Mahi-mahi",
      "Dolphin-fish",
      "Dorado"
    ],
    "group": "peixe_osseo",
    "waterType": "salgada",
    "habitat": "salgada",
    "skinType": "escamas",
    "bodyShape": "alto",
    "colorTone": "dourado",
    "description": "Peixe oceânico pelágico de nado extremamente veloz, famoso por sua testa íngreme e cores vibrantes azul-esverdeadas e douradas.",
    "distinguishingFeatures": [
      "Testa pronunciada e quase vertical nos machos adultos",
      "Nadadeira dorsal longa que percorre quase toda a extensão do dorso",
      "Cores brilhantes que mudam de tonalidade ao sair da água"
    ],
    "minLegalSizeCm": 50,
    "defesoSeason": "Sem defeso específico fixo (pesca oceânica regulamentada por cotas)",
    "commercialStatus": "comercial",
    "meatTexture": "Firme, magra, de coloração rosada que clareia ao cozinhar",
    "flavorProfile": "suave",
    "fileYieldPercent": 48,
    "averagePriceKg": 46,
    "culinaryTips": "Postas grelhadas, espetinhos marinados com limão e páprica ou grelhado com crosta de gergelim.",
    "freshnessSigns": "Pele úmida com reflexos metálicos preservados e cheiro fresco de alto-mar.",
    "emoji": "🐟",
    "imageBg": "from-emerald-500 to-yellow-500",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Actinopterygii",
      "order": "Perciformes",
      "family": "Coryphaenidae",
      "genus": "Coryphaena",
      "aphiaId": 126839,
      "gbifTaxonKey": 2381939,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Coryphaena hippurus"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/605696028/original.jpg",
        "rightsHolder": "quovadis",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938239459"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/608389004/original.jpg",
        "rightsHolder": "Cecile Sansguilhem",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/6130282738"
      }
    ]
  },
  {
    "id": "sardinha_verdadeira",
    "habitatDetails": "Águas costeiras marinhas na plataforma continental sobre ressurgências de alta produtividade primária.",
    "diet": "Planctófago filtrador: consome fitoplâncton microscópico (diatomáceas) e zooplâncton (copépodes e larvas de crustáceos).",
    "reproduction": "Desova pelágica em cardumes no verão (novembro a fevereiro). Produz milhões de ovos flutuantes.",
    "geographicDistribution": "Endêmica do Atlântico Sudoeste: do Cabo de São Tomé (RJ) ao Cabo de Santa Marta (SC).",
    "conservation": "Em Recuperação (sobre-explotada historicamente). Protegida por dois períodos anuais de defeso rigoroso pelo MAPA/IBAMA e tamanho mínimo de 17 cm.",
    "name": "Sardinha-Verdadeira",
    "scientificName": "Sardinella brasiliensis",
    "popularNames": [
      "Sardinha-boca-torta",
      "Sardinha-maromba"
    ],
    "group": "peixe_osseo",
    "waterType": "salgada",
    "habitat": "salgada",
    "skinType": "escamas",
    "bodyShape": "fusiforme",
    "colorTone": "prateado",
    "description": "Peixe pelágico costeiro formador de grandes cardumes, base da cadeia alimentar marinha e riquíssimo em ácidos graxos ômega-3.",
    "distinguishingFeatures": [
      "Corpo comprimido lateralmente com quilha ventral serrilhada",
      "Escamas decíduas que se soltam com facilidade",
      "Dorso azul-esverdeado e ventre prateado brilhante"
    ],
    "minLegalSizeCm": 17,
    "defesoSeason": "1º de novembro a 15 de fevereiro e 15 de junho a 31 de julho (Portaria SAP/MAPA)",
    "commercialStatus": "comercial",
    "meatTexture": "Escura, úmida, rica em óleos saudáveis",
    "flavorProfile": "intenso",
    "fileYieldPercent": 55,
    "averagePriceKg": 16,
    "culinaryTips": "Grelhada inteira na brasa com sal grosso, frita aberta espalmada ou em conserva artesanal de azeite.",
    "freshnessSigns": "Corpo rijo e retilíneo (não curvado), escamas bem aderidas e olhos negros translúcidos.",
    "emoji": "🐟",
    "imageBg": "from-blue-700 to-slate-500",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Actinopterygii",
      "order": "Clupeiformes",
      "family": "Clupeidae",
      "genus": "Sardinella",
      "aphiaId": 217498,
      "gbifTaxonKey": 2412794,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Sardinella brasiliensis"
    },
    "referenceMedia": [
      {
        "url": "http://isis.cmima.csic.es/aforo-result/WP-TIF/1226.1sl.tif",
        "rightsHolder": "Carolina Siliprandi,  Carmen Wongtchowski",
        "license": "CC-BY-NC",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/3410087903"
      },
      {
        "url": "https://data.nhm.ac.uk/media/d05bda9e-c56a-4a74-9b1f-d2383ea10f63",
        "rightsHolder": "The Trustees of the Natural History Museum, London",
        "license": "CC BY 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/1057625223"
      }
    ]
  },
  {
    "id": "garoupa_verdadeira",
    "habitatDetails": "Recifes rochosos litorâneos, parcéis, ilhas costeiras e lajes de 2 a 250 metros de profundidade, habitando tocas e cavernas submarinas.",
    "diet": "Carnívoro predador territorial: alimenta-se de polvos, caranguejos, lagostas e peixes que se aproximam de sua toca.",
    "reproduction": "Hermafrodita proterogínico (nasce fêmea e transforma-se em macho com grande porte). Desova no verão com agregações reprodutivas.",
    "geographicDistribution": "Atlântico Oriental, Mar Mediterrâneo e Atlântico Sul Ocidental (do Nordeste ao Rio Grande do Sul).",
    "conservation": "Em Perigo (EN - Lista Vermelha IUCN e Livro Vermelho MMA). Captura regulamentada com tamanho mínimo restrito de 47 cm e defeso estrito.",
    "name": "Garoupa-Verdadeira",
    "scientificName": "Epinephelus marginatus",
    "popularNames": [
      "Garoupa-escura",
      "Piragiloso",
      "Mero-garoupa"
    ],
    "group": "peixe_osseo",
    "waterType": "salgada",
    "habitat": "salgada",
    "skinType": "escamas",
    "bodyShape": "alto",
    "colorTone": "escuro",
    "description": "Predador de tocas em recifes rochosos, muito valorizado comercialmente. Espécie vulnerável que requer manejo estrito.",
    "distinguishingFeatures": [
      "Borda branca/amarelada nítida na margem da nadadeira caudal arredondada",
      "Padrão marmorizado verde-oliva a marrom escuro nos flancos",
      "Cabeça grande e lábios carnudos proeminentes"
    ],
    "minLegalSizeCm": 47,
    "defesoSeason": "1º de novembro a 28 de fevereiro (reprodução e recrutamento)",
    "commercialStatus": "artesanal",
    "meatTexture": "Muito firme, branca, gelatinosa próximo à pele e espinhas",
    "flavorProfile": "moderado",
    "fileYieldPercent": 36,
    "averagePriceKg": 72,
    "culinaryTips": "Cozida em caldeirada, assada inteira ao forno com batatas e cebolas ou moqueca rica.",
    "freshnessSigns": "Muco cutâneo limpo e transparente, olhos sem afundamento e guelras aromáticas.",
    "emoji": "🐟",
    "imageBg": "from-stone-700 to-amber-900",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Actinopterygii",
      "order": "Perciformes",
      "family": "Serranidae",
      "genus": "Epinephelus",
      "aphiaId": 126986,
      "gbifTaxonKey": 2388507,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Epinephelus marginatus"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/605692408/original.jpg",
        "rightsHolder": "Juan Rodríguez",
        "license": "CC BY 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938040544"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/605610497/original.jpg",
        "rightsHolder": "Sylvain Le Bris",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938133083"
      }
    ]
  },
  {
    "id": "namorado",
    "habitatDetails": "Águas profundas e temperadas da plataforma continental externa (fundos de pedra e cascalho de 40 a 200 m).",
    "diet": "Bentófago predador: camarões-ferrão, siris de profundidade, peixes de fundo e moluscos.",
    "reproduction": "Reprodução no inverno austral em águas frias da corrente das Malvinas/Falklands.",
    "geographicDistribution": "Atlântico Sul Ocidental: do Rio de Janeiro até Santa Catarina e Uruguai.",
    "conservation": "Menos Preocupante (LC - IUCN). Monitorado por normas de desembarque de pesca de linha e espinhel.",
    "name": "Peixe-Namorado",
    "scientificName": "Pseudopercis numida",
    "popularNames": [
      "Namorado-da-pedra",
      "Boca-de-velha"
    ],
    "group": "peixe_osseo",
    "waterType": "salgada",
    "habitat": "salgada",
    "skinType": "escamas",
    "bodyShape": "alongado",
    "colorTone": "avermelhado",
    "description": "Peixe nobre de águas profundas sobre fundos de cascalho e pedra, muito procurado na alta gastronomia pelo sabor delicado.",
    "distinguishingFeatures": [
      "Corpo cilíndrico e alongado com faixas transversais avermelhadas e marrons",
      "Olhos posicionados no alto da cabeça voltados para cima",
      "Boca ampla com lábios espessos"
    ],
    "minLegalSizeCm": 35,
    "defesoSeason": "Sem defeso oficial (monitoramento contínuo de fauna de profundidade)",
    "commercialStatus": "comercial",
    "meatTexture": "Branca como neve, lascas suculentas e macias",
    "flavorProfile": "suave",
    "fileYieldPercent": 44,
    "averagePriceKg": 62,
    "culinaryTips": "Filés ao molho de camarão, assado com crosta de castanhas ou cozido no vapor.",
    "freshnessSigns": "Pele brilhante, ausência total de odores fortes e carne firme ao toque dos dedos.",
    "emoji": "🐟",
    "imageBg": "from-rose-600 to-amber-700",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Actinopterygii",
      "order": "Perciformes",
      "family": "Pinguipedidae",
      "genus": "Pseudopercis",
      "aphiaId": 312781,
      "gbifTaxonKey": 2386951,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Pseudopercis numida"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/258885238/original.jpg",
        "rightsHolder": "Diogo Luiz",
        "license": "CC BY 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5062525291"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/258885279/original.jpg",
        "rightsHolder": "Diogo Luiz",
        "license": "CC BY 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5062549248"
      }
    ]
  },
  {
    "id": "atum_albacora",
    "habitatDetails": "Águas oceânicas abertas acima da termoclina (temperaturas entre 18°C e 31°C). Espécie altamente migratória.",
    "diet": "Predador oceânico supremo: lulas, peixes pelágicos (cavalinhas, peixes-voadores) e caranguejos pelágicos.",
    "reproduction": "Desova oceânica em águas equatoriais quentes durante todo o ano.",
    "geographicDistribution": "Pantropical em todos os oceanos do mundo entre 40°N e 35°S.",
    "conservation": "Quase Ameaçada (NT - IUCN). Monitorada e regulamentada internacionalmente pela ICCAT com cotas estritas.",
    "name": "Atum Albacora-Laje",
    "scientificName": "Thunnus albacares",
    "popularNames": [
      "Yellowfin tuna",
      "Albacora-cachorra",
      "Atum-amarelo"
    ],
    "group": "peixe_osseo",
    "waterType": "salgada",
    "habitat": "salgada",
    "skinType": "escamas",
    "bodyShape": "fusiforme",
    "colorTone": "escuro",
    "description": "Espécie oceânica de alta velocidade capaz de termorregulação muscular, com nadadeiras amarelo-vivo características.",
    "distinguishingFeatures": [
      "Nadadeiras anal e segunda dorsal longas e curvadas em formato de foice amarelo-brilhante",
      "Pequenas pínulas amarelas contornadas de preto no pedúnculo caudal",
      "Corpo hidrodinâmico fusiforme perfeito"
    ],
    "minLegalSizeCm": 60,
    "defesoSeason": "Regulamentado pela ICCAT (cotas internacionais de captura)",
    "commercialStatus": "comercial",
    "meatTexture": "Vermelha-rubi viva, densa e comparável a filé mignon",
    "flavorProfile": "moderado",
    "fileYieldPercent": 65,
    "averagePriceKg": 78,
    "culinaryTips": "Sashimi cru, tataki selado na frigideira com crosta de gergelim ou bifes malpassados.",
    "freshnessSigns": "Carne vermelha brilhante translúcida sem tons amarronzados ou acinzentados.",
    "emoji": "🐟",
    "imageBg": "from-blue-900 to-indigo-800",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Actinopterygii",
      "order": "Perciformes",
      "family": "Scombridae",
      "genus": "Thunnus",
      "aphiaId": 127030,
      "gbifTaxonKey": 2374013,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Thunnus albacares"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/606802869/original.jpg",
        "rightsHolder": "piotrkz",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/6130016195"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/610045577/original.jpg",
        "rightsHolder": "Lenny Eder",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/6131109486"
      }
    ]
  },
  {
    "id": "tainha",
    "habitatDetails": "Águas costeiras, lagunas litorâneas e estuários, tolerando transição direta entre água doce e marinha.",
    "diet": "Iliófago e detritívoro: raspa diatomáceas, algas microscópicas, detritos orgânicos e bactérias do sedimento de fundo.",
    "reproduction": "Migração reprodutiva invernal espetacular para desova oceânica entre maio e julho no litoral centro-sul.",
    "geographicDistribution": "Atlântico Ocidental: da Flórida até a Argentina; populações densas no Sul/Sudeste do Brasil.",
    "conservation": "Menos Preocupante (LC - IUCN). Sujeita a cotas anuais e defeso da pesca industrial com tamanho mínimo de 35 cm.",
    "name": "Tainha",
    "scientificName": "Mugil liza",
    "popularNames": [
      "Tainha-verdadeira",
      "Parati-olho-preto",
      "Mugil"
    ],
    "group": "peixe_osseo",
    "waterType": "salobra",
    "habitat": "estuario",
    "skinType": "escamas",
    "bodyShape": "fusiforme",
    "colorTone": "prateado",
    "description": "Peixe eurialino famoso pela migração reprodutiva invernal da Patagônia ao litoral catarinense e paulista.",
    "distinguishingFeatures": [
      "Pálpebra adiposa transparente cobrindo a maior parte do olho",
      "Escamas grandes e ciclóides com linhas longitudinais escuras discretas",
      "Boca pequena sem dentes verdadeiros voltada para raspagem de detritos"
    ],
    "minLegalSizeCm": 35,
    "defesoSeason": "1º de agosto a 30 de abril (para pesca industrial no Sudeste/Sul)",
    "commercialStatus": "comercial",
    "meatTexture": "Saborosa, gordurosa, rica em óleos essenciais",
    "flavorProfile": "moderado",
    "fileYieldPercent": 46,
    "averagePriceKg": 32,
    "culinaryTips": "Tainha recheada com sua própria ova (bottarga) e farofa de camarão, assada na brasa.",
    "freshnessSigns": "Pele prateada lustrosa sem limo turvo e abdômen firme e intacto.",
    "emoji": "🐟",
    "imageBg": "from-sky-700 to-slate-600",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Actinopterygii",
      "order": "Mugiliformes",
      "family": "Mugilidae",
      "genus": "Mugil",
      "aphiaId": 293589,
      "gbifTaxonKey": 2400654,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Mugil liza"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/666508136/original.jpg",
        "rightsHolder": "garrotex",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/6399140033"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/666508205/original.jpg",
        "rightsHolder": "garrotex",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/6399140033"
      }
    ]
  },
  {
    "id": "tambaqui",
    "habitatDetails": "Bacia Amazônica e Araguaia-Tocantins: calhas dos grandes rios e florestas inundadas (igapós e várzeas).",
    "diet": "Frugívoro e onívoro: quebra sementes duras (castanhas, frutos de palmeiras, seringueira) com sua poderosa dentição.",
    "reproduction": "Piracema: migra rio acima no início das cheias (outubro a março) para desovar em águas brancas ricas em nutrientes.",
    "geographicDistribution": "Bacias do Rio Amazonas e Rio Orinoco na América do Sul.",
    "conservation": "Menos Preocupante (LC - IUCN). Protegido pelo defeso anual da piracema amazônica com tamanho mínimo de 55 cm.",
    "name": "Tambaqui da Amazônia",
    "scientificName": "Colossoma macropomum",
    "popularNames": [
      "Pacu-gigante",
      "Tambaqui-verdadeiro"
    ],
    "group": "peixe_osseo",
    "waterType": "doce",
    "habitat": "doce",
    "skinType": "escamas",
    "bodyShape": "alto",
    "colorTone": "escuro",
    "description": "Maior peixe de escamas com dentes molariformes da bacia amazônica, adaptado para quebrar sementes e frutos das matas inundadas.",
    "distinguishingFeatures": [
      "Metade inferior do corpo e abdômen de coloração preta retinta nos adultos",
      "Dentes molariformes robustos adaptados para triturar castanhas duras",
      "Nadadeira adiposa com raios bem desenvolvida"
    ],
    "minLegalSizeCm": 55,
    "defesoSeason": "1º de outubro a 31 de março (Bacia Amazônica)",
    "commercialStatus": "comercial",
    "meatTexture": "Suculenta, macia e com gordura intramuscular saborosa",
    "flavorProfile": "moderado",
    "fileYieldPercent": 40,
    "averagePriceKg": 35,
    "culinaryTips": "Costela de tambaqui grelhada na brasa, tambaqui assado na folha de bananeira ou caldeirada.",
    "freshnessSigns": "Guelras vermelho-escuras sadias, escamas bem presas e consistência carnuda.",
    "emoji": "🐟",
    "imageBg": "from-emerald-800 to-slate-900",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Actinopterygii",
      "order": "Characiformes",
      "family": "Serrasalmidae",
      "genus": "Colossoma",
      "aphiaId": 1025530,
      "gbifTaxonKey": 2353152,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Colossoma macropomum"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/605814210/original.jpg",
        "rightsHolder": "Melissa Meadows",
        "license": "CC BY 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/6131391894"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/619390509/original.jpg",
        "rightsHolder": "Santiago Gomez",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/6171155077"
      }
    ]
  },
  {
    "id": "pintado_surubim",
    "habitatDetails": "Poços profundos de grandes rios de água doce, canais de navegação e lagoas marginais conectadas.",
    "diet": "Piscívoro voraz noturno: caça peixes menores como tuvira, curimbatá, piaus e lambaris.",
    "reproduction": "Migrador reprodutivo obrigatório que nada centenas de quilômetros contra a correnteza na piracema.",
    "geographicDistribution": "Bacias do Prata (Paraná, Paraguai e Uruguai) e do Rio São Francisco.",
    "conservation": "Quase Ameaçado (NT no Brasil). Rigorosamente protegido no período da piracema (novembro a fevereiro) com tamanho mínimo de 80 cm.",
    "name": "Pintado / Surubim",
    "scientificName": "Pseudoplatystoma corruscans",
    "popularNames": [
      "Surubim-pintado",
      "Caparari",
      "Pintado"
    ],
    "group": "peixe_osseo",
    "waterType": "doce",
    "habitat": "doce",
    "skinType": "couro",
    "bodyShape": "alongado",
    "colorTone": "pintado",
    "description": "Gigante de couro das bacias do Prata e São Francisco, predador noturno de fundo com carne nobre sem espinhas intramusculares.",
    "distinguishingFeatures": [
      "Corpo cinza-azulado coberto por inúmeras pintas pretas arredondadas bem definidas",
      "Barbilhões sensoriais longos projetados para frente como bigodes",
      "Cabeça grande achatada em forma de espátula"
    ],
    "minLegalSizeCm": 80,
    "defesoSeason": "1º de novembro a 28 de fevereiro (período da Piracema)",
    "commercialStatus": "comercial",
    "meatTexture": "Branca, firme, sem espinhos intramusculares em Y",
    "flavorProfile": "suave",
    "fileYieldPercent": 52,
    "averagePriceKg": 52,
    "culinaryTips": "Moqueca de pintado na panela de barro, filé grelhado na brasa com molho urucum.",
    "freshnessSigns": "Pele de couro lisa, sem feridas ou ressecamento, e consistência elástica.",
    "emoji": "🐟",
    "imageBg": "from-slate-700 to-zinc-900",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Actinopterygii",
      "order": "Siluriformes",
      "family": "Pimelodidae",
      "genus": "Pseudoplatystoma",
      "aphiaId": 1022800,
      "gbifTaxonKey": 2338660,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Pseudoplatystoma corruscans"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/616905092/original.jpg",
        "rightsHolder": "Lucas Fornero",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/6162970454"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/617044001/original.jpg",
        "rightsHolder": "Vicente",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/6163286382"
      }
    ]
  },
  {
    "id": "pirarucu",
    "habitatDetails": "Lagos de várzea, meandros abandonados (ressacas) e rios calmos de águas lentas da Amazônia.",
    "diet": "Carnívoro predador de topo fluvial: peixes (cascudos, piranhas), caramujos, crustáceos e pequenos répteis ou aves aquáticas.",
    "reproduction": "Forma casais monogâmicos estáveis que constroem ninhos no fundo e cuidam intensivamente dos filhotes.",
    "geographicDistribution": "Bacia Amazônica (Brasil, Peru, Colômbia, Guiana).",
    "conservation": "Dados Insuficientes (DD - IUCN) / Convenção CITES Apêndice II. Pesca permitida exclusivamente em reservas com plano de manejo comunitário IBAMA (tamanho mín. 150 cm).",
    "name": "Pirarucu",
    "scientificName": "Arapaima gigas",
    "popularNames": [
      "Bacalhau da Amazônia",
      "Piwarus"
    ],
    "group": "peixe_osseo",
    "waterType": "doce",
    "habitat": "doce",
    "skinType": "escamas",
    "bodyShape": "alongado",
    "colorTone": "avermelhado",
    "description": "O gigante pré-histórico da Amazônia, com respiração aérea obrigatória por bexiga natatória vascularizada.",
    "distinguishingFeatures": [
      "Escamas enormes bordadas de vermelho-vivo no terço posterior",
      "Cabeça óssea e rígida com língua óssea áspera (pirarucu)",
      "Nadadeiras dorsal e anal posicionadas bem atrás próximas à cauda"
    ],
    "minLegalSizeCm": 150,
    "defesoSeason": "1º de dezembro a 31 de maio (pesca comercial permitida apenas em áreas de manejo sustentável IBAMA)",
    "commercialStatus": "artesanal",
    "meatTexture": "Lombo alto e espesso, sem espinhos, carne branca e compacta",
    "flavorProfile": "suave",
    "fileYieldPercent": 58,
    "averagePriceKg": 68,
    "culinaryTips": "Pirarucu de casaca com banana frita e leite de coco, lombo grelhado ou seco dessalgado.",
    "freshnessSigns": "Carne clara sem amarelamento, fibras íntegras e aroma doce suave característico de água limpa.",
    "emoji": "🐟",
    "imageBg": "from-red-900 to-amber-800",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Actinopterygii",
      "order": "Osteoglossiformes",
      "family": "Arapaimidae",
      "genus": "Arapaima",
      "aphiaId": 1022000,
      "gbifTaxonKey": 5212877,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Arapaima gigas"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/609261031/original.jpg",
        "rightsHolder": "hambell",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/6131322835"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/611288872/original.jpg",
        "rightsHolder": "jeremdelajungle",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/6235973667"
      }
    ]
  },
  {
    "id": "dourado_rio",
    "habitatDetails": "Corredeiras, cachoeiras e águas correntes limpas e oxigenadas de grandes rios de água doce.",
    "diet": "Piscívoro predador veloz: persegue cardumes de curimbatás, piaus e lambaris em saltos acrobáticos.",
    "reproduction": "Realiza piracema rápida no início da primavera/verão, necessitando de rios livres de barragens para completar o ciclo.",
    "geographicDistribution": "Bacias do Rio Paraná, Rio Paraguai, Rio Uruguai e bacia do Rio da Prata.",
    "conservation": "Quase Ameaçado em bacias represadas. Considerado patrimônio ecológico e com pesca esportiva obrigatória pesque-e-solte em diversos estados.",
    "name": "Dourado do Rio",
    "scientificName": "Salminus brasiliensis",
    "popularNames": [
      "Tigre-do-rio",
      "Dourado-pantaneiro",
      "Dourado"
    ],
    "group": "peixe_osseo",
    "waterType": "doce",
    "habitat": "doce",
    "skinType": "escamas",
    "bodyShape": "fusiforme",
    "colorTone": "dourado",
    "description": "Considerado o rei dos rios brasileiros, predador acrobático das corredeiras do Pantanal e bacia do Prata.",
    "distinguishingFeatures": [
      "Coloração amarelo-ouro brilhante cintilante com reflexos metálicos",
      "Linhas longitudinais pontilhadas escuras nos flancos",
      "Cauda com faixa preta central atravessando a nadadeira caudal"
    ],
    "minLegalSizeCm": 65,
    "defesoSeason": "1º de novembro a 28 de fevereiro (Piracema; captura restrita ou esportiva em vários estados)",
    "commercialStatus": "artesanal",
    "meatTexture": "Firme, carnuda, de cor salmão-claro a branca",
    "flavorProfile": "moderado",
    "fileYieldPercent": 44,
    "averagePriceKg": 48,
    "culinaryTips": "Dourado assado recheado inteiro na brasa, envolvido em papel alumínio com temperos verdes.",
    "freshnessSigns": "Brilho dourado reflexivo intacto, olhos salientes e odor fresco fluvial.",
    "emoji": "🐟",
    "imageBg": "from-amber-400 to-yellow-600",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Actinopterygii",
      "order": "Characiformes",
      "family": "Bryconidae",
      "genus": "Salminus",
      "aphiaId": 1021400,
      "gbifTaxonKey": 2354769,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Salminus brasiliensis"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/608774704/original.jpg",
        "rightsHolder": "inzaenity",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/6130421187"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/609072386/original.jpg",
        "rightsHolder": "Tomás Molina Ehrman",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/6130581062"
      }
    ]
  },
  {
    "id": "tilapia_nilo",
    "habitatDetails": "Espécie dulcícola introduzida presente em represas, açudes e tanques-rede de piscicultura sustentável.",
    "diet": "Onívoro generalista: fitoplâncton, algas filamentosas, plantas aquáticas e rações comerciais peletizadas.",
    "reproduction": "Incubação bucal dos ovos e larvas pela fêmea, permitindo sobrevivência elevada em cativeiro.",
    "geographicDistribution": "Nativa da África tropical (bacia do Nilo); amplamente cultivada em todo o território brasileiro.",
    "conservation": "Não Aplicável / Exótica Cultivada. Sem risco de extinção e sem restrições de pesca comercial em pisciculturas.",
    "name": "Tilápia do Nilo",
    "scientificName": "Oreochromis niloticus",
    "popularNames": [
      "Saint Peter",
      "Tilápia-prateada"
    ],
    "group": "peixe_osseo",
    "waterType": "doce",
    "habitat": "doce",
    "skinType": "escamas",
    "bodyShape": "alto",
    "colorTone": "prateado",
    "description": "Ciclídeo originário da África e principal peixe da piscicultura brasileira sustentável.",
    "distinguishingFeatures": [
      "Listras verticais nítidas e regulares na nadadeira caudal",
      "Corpo alto comprimido lateralmente cinza-prateado com reflexos rosados",
      "Nadadeira dorsal espinhosa longa"
    ],
    "minLegalSizeCm": null,
    "defesoSeason": "Sem defeso em cativeiro (produção contínua de aquicultura)",
    "commercialStatus": "comercial",
    "meatTexture": "Branca, neutra, de consistência tenra e sem espinhas em filés limpos",
    "flavorProfile": "suave",
    "fileYieldPercent": 34,
    "averagePriceKg": 34,
    "culinaryTips": "Filé saint peter grelhado com molho de maracujá, iscas empanadas crocantes ou assada inteira.",
    "freshnessSigns": "Filé branco rosado uniforme sem manchas escuras e consistência resistente à pressão do dedo.",
    "emoji": "🐟",
    "imageBg": "from-teal-600 to-slate-500",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Actinopterygii",
      "order": "Perciformes",
      "family": "Cichlidae",
      "genus": "Oreochromis",
      "aphiaId": 219080,
      "gbifTaxonKey": 4285694,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Oreochromis niloticus"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/604883815/original.jpg",
        "rightsHolder": "kary",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938338039"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/604617574/original.jpg",
        "rightsHolder": "rauvbbj",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938708375"
      }
    ]
  },
  {
    "id": "tucunare_acu",
    "habitatDetails": "Lagos pretos, enseadas e remansos de rios da bacia amazônica com estruturas de troncos e raízes submersas.",
    "diet": "Piscívoro predador diurno estrito: ataca qualquer peixe menor que caiba em sua boca extensível.",
    "reproduction": "Constrói ninhos limpos em substrato de pedra ou madeira e protege os ovos e alevinos com extrema agressividade.",
    "geographicDistribution": "Bacias dos Rios Negro, Orinoco e afluentes amazônicos no Brasil, Venezuela e Colômbia.",
    "conservation": "Menos Preocupante (LC - IUCN). Peixe-símbolo da pesca esportiva brasileira com tamanho mínimo legal de 35 cm.",
    "name": "Tucunaré-Açu",
    "scientificName": "Cichla temensis",
    "popularNames": [
      "Tucunaré-paca",
      "Açu",
      "Cichla"
    ],
    "group": "peixe_osseo",
    "waterType": "doce",
    "habitat": "doce",
    "skinType": "escamas",
    "bodyShape": "fusiforme",
    "colorTone": "esverdeado",
    "description": "Maior ciclídeo do mundo, símbolo da pesca esportiva amazônica, atinge até 1 metro de comprimento e mais de 12 kg.",
    "distinguishingFeatures": [
      "Ocelo preto orlado de amarelo vivo na base da nadadeira caudal",
      "Três faixas verticais pretas largas nos flancos (forma açu) ou pontilhados brancos (forma paca)",
      "Mandíbula inferior projetada para frente com boca protráctil predadora"
    ],
    "minLegalSizeCm": 35,
    "defesoSeason": "1º de novembro a 15 de março (bacias amazônica e de cabeceiras)",
    "commercialStatus": "artesanal",
    "meatTexture": "Branca, tenra, de lascas grossas e muito macias",
    "flavorProfile": "suave",
    "fileYieldPercent": 40,
    "averagePriceKg": 39,
    "culinaryTips": "Assado inteiro na brasa com chimichurri brasileiro, moqueca amazônica ou filé selado.",
    "freshnessSigns": "Olhos vítreos sem sangue, escamas esverdeadas brilhantes e opérculos rosados.",
    "emoji": "🐟",
    "imageBg": "from-lime-700 to-emerald-900",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Actinopterygii",
      "order": "Perciformes",
      "family": "Cichlidae",
      "genus": "Cichla",
      "aphiaId": 1023100,
      "gbifTaxonKey": 5208147,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Cichla temensis"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/619167861/original.jpg",
        "rightsHolder": "Carolyn Stewart",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/6170885353"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/622381554/original.jpg",
        "rightsHolder": "ilan_",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/6178794667"
      }
    ]
  },
  {
    "id": "tubarao_mangona",
    "habitatDetails": "Plataforma costeira rasa, recifes, fundos arenosos e naufrágios históricos até 190 metros de profundidade.",
    "diet": "Carnívoro bentopelágico: peixes ósseos de fundo, raias, outros pequenos tubarões e lulas.",
    "reproduction": "Vivíparo aplacentário com canibalismo intrauterino (oofagia/adelfofagia). Cada fêmea gera apenas 1 ou 2 filhotes a cada dois anos.",
    "geographicDistribution": "Águas costeiras temperadas e tropicais do Atlântico e Indo-Pacífico.",
    "conservation": "CRITICAMENTE EM PERIGO (CR - IUCN e Portaria MMA 445/2014). Captura, abate, transporte e comércio terminantemente PROIBIDOS por lei penal federal.",
    "name": "Tubarão-Mangona",
    "scientificName": "Carcharias taurus",
    "popularNames": [
      "Tubarão-touro-da-areia",
      "Mangona",
      "Sand tiger shark"
    ],
    "group": "tubarao",
    "waterType": "salgada",
    "habitat": "salgada",
    "skinType": "pele_denticulos",
    "bodyShape": "fusiforme",
    "colorTone": "escuro",
    "description": "Tubarão costeiro de dentes pontiagudos visíveis mesmo com a boca fechada. ESPÉCIE CRITICAMENTE AMEAÇADA DE EXTINÇÃO NO BRASIL.",
    "distinguishingFeatures": [
      "Dentes pontiagudos em forma de agulha com cúspides laterais bem visíveis",
      "Duas nadadeiras dorsais de tamanho quase igual",
      "Manchas marrons avermelhadas dispersas no dorso cinza-areia"
    ],
    "minLegalSizeCm": null,
    "defesoSeason": "PROTEÇÃO INTEGRAL PERMANENTE - Portaria MMA nº 445/2014 e 148/2022 (Pesca e venda proibidas sob pena criminal)",
    "commercialStatus": "ameacada",
    "meatTexture": "Comercialização terminantemente proibida por lei ambiental",
    "flavorProfile": "nao_comestivel",
    "fileYieldPercent": 0,
    "averagePriceKg": 0,
    "culinaryTips": "NÃO CONSUMIR. Espécie protegida por lei. Se capturada acidentalmente, deve ser desenganchada e solta com vida imediatamente.",
    "freshnessSigns": "Animal protegido pela Convenção CITES e Portarias do Ministério do Meio Ambiente.",
    "emoji": "🦈",
    "imageBg": "from-stone-800 to-red-950",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Elasmobranchii",
      "order": "Lamniformes",
      "family": "Odontaspididae",
      "genus": "Carcharias",
      "aphiaId": 105829,
      "gbifTaxonKey": 2420766,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Carcharias taurus"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/604443947/original.jpg",
        "rightsHolder": "bdhimes",
        "license": "CC0 1.0 (Domínio Público)",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938441213"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/604443938/original.jpg",
        "rightsHolder": "bdhimes",
        "license": "CC0 1.0 (Domínio Público)",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938441213"
      }
    ]
  },
  {
    "id": "tubarao_azul",
    "habitatDetails": "Águas oceânicas abertas (pelágicas) de clima temperado e tropical, preferindo águas mais frias de 12 a 20°C.",
    "diet": "Predador oportunista: lulas oceânicas, polvos pelágicos, peixes teleósteos e restos orgânicos.",
    "reproduction": "Vivíparo placentário prolífico com ninhadas de 25 a mais de 100 filhotes por gestação.",
    "geographicDistribution": "Espécie pelágica mais amplamente distribuída entre todos os elasmobrânquios, presente em todos os oceanos.",
    "conservation": "Quase Ameaçado (NT - IUCN). Monitorado pela Convenção de Espécies Migratórias (CMS) e sujeito a controle de desembarque de carcaças inteiras (proibição de finning).",
    "name": "Tubarão-Azul",
    "scientificName": "Prionace glauca",
    "popularNames": [
      "Cação-azul",
      "Tintureira",
      "Blue shark"
    ],
    "group": "tubarao",
    "waterType": "salgada",
    "habitat": "salgada",
    "skinType": "pele_denticulos",
    "bodyShape": "alongado",
    "colorTone": "escuro",
    "description": "Tubarão pelágico oceânico de corpo esguio e coloração azul-índigo brilhante no dorso, frequentemente comercializado como cação.",
    "distinguishingFeatures": [
      "Dorso de coloração azul-anil brilhante muito intenso e ventre branco puro",
      "Nadadeiras peitorais extremamente longas e estreitas em formato de lâmina",
      "Focinho longo cônico e pontiagudo"
    ],
    "minLegalSizeCm": 110,
    "defesoSeason": "Regulamentado por cotas oceânicas e monitoramento de desembarque de barbatanas (proibido finning)",
    "commercialStatus": "comercial",
    "meatTexture": "Densa, sem espinhas, cartilaginosa",
    "flavorProfile": "moderado",
    "fileYieldPercent": 50,
    "averagePriceKg": 24,
    "culinaryTips": "Postas marinadas em leite ou água com limão para remover compostos nitrogenados, cozidas em moqueca.",
    "freshnessSigns": "Postas firmes sem cheiro amoniacal forte e cartilagens translúcidas.",
    "emoji": "🦈",
    "imageBg": "from-blue-900 to-cyan-950",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Elasmobranchii",
      "order": "Carcharhiniformes",
      "family": "Carcharhinidae",
      "genus": "Prionace",
      "aphiaId": 105822,
      "gbifTaxonKey": 2417940,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Prionace glauca"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/604628038/original.jpg",
        "rightsHolder": "Timothy Hartman",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938518759"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/604628062/original.jpg",
        "rightsHolder": "Timothy Hartman",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938518759"
      }
    ]
  },
  {
    "id": "cacao_frango",
    "habitatDetails": "Águas marinhas costeiras rasas, baías protegidas e áreas estuarinas de fundo arenoso ou lamacento.",
    "diet": "Carnívoro predador menor: camarões, caranguejos, poliquetas e pequenos peixes de fundo (corvinas juvenis, linguados).",
    "reproduction": "Vivíparo placentário que utiliza baías estuarinas rasas como berçário no final da primavera.",
    "geographicDistribution": "Atlântico Ocidental tropical e subtropical: da Baía de Chesapeake (EUA) ao sul do Brasil.",
    "conservation": "Menos Preocupante (LC - IUCN). Sujeito a tamanho mínimo de captura (60 cm) e proteção de fêmeas grávidas em berçários.",
    "name": "Cação-Frango",
    "scientificName": "Rhizoprionodon porosus",
    "popularNames": [
      "Cação-rola-rola",
      "Frango-d-água",
      "Caribbean sharpnose shark"
    ],
    "group": "tubarao",
    "waterType": "salgada",
    "habitat": "salgada",
    "skinType": "pele_denticulos",
    "bodyShape": "alongado",
    "colorTone": "escuro",
    "description": "Pequeno tubarão costeiro muito comum no litoral brasileiro, uma das principais espécies vendidas sob o nome genérico de cação.",
    "distinguishingFeatures": [
      "Porte pequeno (adultos raramente passam de 1 metro)",
      "Focinho pontiagudo e poros hioideus bem visíveis na região ventral",
      "Pequenas pintas brancas discretas frequentemente presentes nos flancos"
    ],
    "minLegalSizeCm": 60,
    "defesoSeason": "Outubro a Dezembro (costa Sul/Sudeste - áreas de berçário costeiro)",
    "commercialStatus": "comercial",
    "meatTexture": "Carne clara, macia, totalmente desprovida de espinhas ósseas",
    "flavorProfile": "suave",
    "fileYieldPercent": 48,
    "averagePriceKg": 22,
    "culinaryTips": "Moqueca de cação com pimentões coloridos, pirão encorpado de cabeça de peixe ou frito à milanesa.",
    "freshnessSigns": "Carne limpa sem resíduos escuros e odor suave sem notas de amônia.",
    "emoji": "🦈",
    "imageBg": "from-slate-700 to-blue-900",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Elasmobranchii",
      "order": "Carcharhiniformes",
      "family": "Carcharhinidae",
      "genus": "Rhizoprionodon",
      "aphiaId": 105824,
      "gbifTaxonKey": 2417889,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Rhizoprionodon porosus"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/651654391/original.jpg",
        "rightsHolder": "Andrés Arturo Morel Prado",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/6253194933"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/701499708/original.jpg",
        "rightsHolder": "Mayeul Dalleau - Seanopsis",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/6451756886"
      }
    ]
  },
  {
    "id": "raia_chita",
    "habitatDetails": "Águas costeiras rasas marinhas, lagoas de atóis, recifes de corais e baías arenosas protegidas.",
    "diet": "Durofagia especializada: dentes fundidos em placas rígidas para quebrar conchas duras de moluscos bivalves, caramujos, caranguejos e lagostas.",
    "reproduction": "Vivíparo aplacentário com desenvolvimento intrauterino longo. Gera de 1 a 4 filhotes por gestação.",
    "geographicDistribution": "Circunglobal em águas tropicais e subtropicais quentes.",
    "conservation": "Em Perigo (EN - IUCN). Espécie protegida em unidades de conservação marinha com captura proibida em vários estados brasileiros.",
    "name": "Raia-Chita",
    "scientificName": "Aetobatus narinari",
    "popularNames": [
      "Raia-pintada",
      "Spotted eagle ray"
    ],
    "group": "raia",
    "waterType": "salgada",
    "habitat": "salgada",
    "skinType": "pele_denticulos",
    "bodyShape": "achatado",
    "colorTone": "pintado",
    "description": "Espetacular batóide pelágico com focinho achatado semelhante a bico de pato e dorso pontilhado de manchas brancas circulares.",
    "distinguishingFeatures": [
      "Dorso azul-escuro a preto coberto de anéis e pontos brancos circulares",
      "Focinho largo em forma de focinho de pato",
      "Cauda muito longa em formato de chicote com espinho serrilhado na base"
    ],
    "minLegalSizeCm": null,
    "defesoSeason": "Espécie com restrições severas de pesca na lista IUCN e Instruções Normativas locais",
    "commercialStatus": "protegida",
    "meatTexture": "Fibras musculares longas nas asas peitorais",
    "flavorProfile": "moderado",
    "fileYieldPercent": 32,
    "averagePriceKg": 26,
    "culinaryTips": "Asas de raia aferventadas na água com vinagre e desfiadas para ensopados com azeite de dendê.",
    "freshnessSigns": "Exige frescor absoluto para evitar que a ureia natural dos elasmobrânquios degrade.",
    "emoji": "🌊",
    "imageBg": "from-indigo-900 to-sky-900",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Elasmobranchii",
      "order": "Myliobatiformes",
      "family": "Myliobatidae",
      "genus": "Aetobatus",
      "aphiaId": 105856,
      "gbifTaxonKey": 2419231,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Aetobatus narinari"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/605349382/original.jpg",
        "rightsHolder": "samjones13",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938055951"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/605482829/original.jpg",
        "rightsHolder": "Saifudeen Muhammad",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938352516"
      }
    ]
  },
  {
    "id": "raia_viola",
    "habitatDetails": "Fundos de areia fina e lodo em praias rasas, enseadas e canais de maré até 100 metros de profundidade.",
    "diet": "Bentófago escavador: moluscos de areia, pequenos caranguejos de praia e poliquetas.",
    "reproduction": "Vivíparo aplacentário de baixa fecundidade com desova de embriões no verão.",
    "geographicDistribution": "Endêmica do Atlântico Sudoeste: do Nordeste do Brasil até o norte da Argentina.",
    "conservation": "CRITICAMENTE EM PERIGO (CR - IUCN e Portaria MMA 445/2014). Altamente ameaçada pelo arrasto costeiro de camarão. Comercialização e abate PROIBIDOS sob sanções penais.",
    "name": "Raia-Viola de Focinho Curto",
    "scientificName": "Pseudobatos percellens",
    "popularNames": [
      "Peixe-viola",
      "Guitarfish"
    ],
    "group": "raia",
    "waterType": "salgada",
    "habitat": "salgada",
    "skinType": "pele_denticulos",
    "bodyShape": "achatado",
    "colorTone": "escuro",
    "description": "Batóide bentônico com formato corporal intermediário entre tubarão e raia. ESPÉCIE CRITICAMENTE AMEAÇADA NO BRASIL.",
    "distinguishingFeatures": [
      "Formato de viola acústica com disco peitoral e cauda espessa de tubarão",
      "Focinho triangular translúcido na ponta",
      "Fileira de pequenos tubérculos espinhosos ao longo da linha média dorsal"
    ],
    "minLegalSizeCm": null,
    "defesoSeason": "CAPTURA E COMÉRCIO PROIBIDOS - Portaria MMA nº 445/2014 (Espécie ameaçada de extinção)",
    "commercialStatus": "ameacada",
    "meatTexture": "Proibida para comercialização",
    "flavorProfile": "nao_comestivel",
    "fileYieldPercent": 0,
    "averagePriceKg": 0,
    "culinaryTips": "NÃO CAPTURAR NEM COMERCIALIZAR. Soltura obrigatória e imediata quando recolhida em redes de arrasto costeiras.",
    "freshnessSigns": "Espécie protegida por legislação ambiental federal.",
    "emoji": "🌊",
    "imageBg": "from-stone-900 to-amber-950",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Elasmobranchii",
      "order": "Rhinopristiformes",
      "family": "Rhinobatidae",
      "genus": "Pseudobatos",
      "aphiaId": 105870,
      "gbifTaxonKey": 9273149,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Pseudobatos percellens"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/621259955/original.jpg",
        "rightsHolder": "coraliia",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/6178576479"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/507006824/original.jpg",
        "rightsHolder": "Pedro Viana",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5167293599"
      }
    ]
  },
  {
    "id": "tartaruga_verde",
    "habitatDetails": "Pradarias submarinas de capim-marinho e algas bentônicas em baías rasas, atóis oceânicos (Fernando de Noronha, Trindade) e praias de desova.",
    "diet": "Predominantemente herbívora na fase adulta: alimenta-se de capim-marinho (Halodule, Thalassia) e macroalgas.",
    "reproduction": "Desova noturna em praias tropicais oceânicas e costeiras. As fêmeas retornam à praia onde nasceram para depositar cerca de 100 a 120 ovos por ninho.",
    "geographicDistribution": "Circunglobal em mares tropicais e subtropicais. Presente em toda a costa e ilhas oceânicas do Brasil.",
    "conservation": "Em Perigo (EN - IUCN) e PROTEÇÃO TOTAL INTEGRAL NO BRASIL (Lei 9.605/1998 e Decreto 6.514/1998). Pesca, captura, coleta de ovos e venda são crimes inafiançáveis.",
    "name": "Tartaruga-Verde (Aruanã)",
    "scientificName": "Chelonia mydas",
    "popularNames": [
      "Aruanã",
      "Tartaruga-do-mar",
      "Green sea turtle"
    ],
    "group": "tartaruga",
    "waterType": "salgada",
    "habitat": "salgada",
    "skinType": "carapaca",
    "bodyShape": "achatado",
    "colorTone": "esverdeado",
    "description": "Réptil marinho herbívoro na fase adulta, alimenta-se de algas e capim-marinho. PROTEÇÃO TOTAL POR LEI FEDERAL.",
    "distinguishingFeatures": [
      "Carapaça em forma de coração de tonalidade verde-oliva a marrom com 4 pares de placas costais",
      "Apenas um par de escamas pré-frontais entre os olhos",
      "Nadadeiras dianteiras longas em forma de remo com uma única garra visível"
    ],
    "minLegalSizeCm": null,
    "defesoSeason": "PROTEÇÃO INTEGRAL PERMANENTE - Decreto nº 6.514/1998 e Lei de Crimes Ambientais nº 9.605/1998 (Pena de reclusão)",
    "commercialStatus": "protegida",
    "meatTexture": "PROIBIDA PARA QUALQUER TIPO DE CONSUMO OU VENDA",
    "flavorProfile": "nao_comestivel",
    "fileYieldPercent": 0,
    "averagePriceKg": 0,
    "culinaryTips": "PROTEÇÃO TOTAL. É crime inafiançável matar, capturar, consumir ou comercializar carnes, ovos ou cascos.",
    "freshnessSigns": "Se encontrada emalhada em redes de pesca, acione imediatamente o Projeto TAMAR / ICMBio para resgate e desengate.",
    "emoji": "🐢",
    "imageBg": "from-emerald-900 to-teal-950",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Testudines",
      "order": "",
      "family": "Cheloniidae",
      "genus": "Chelonia",
      "aphiaId": 137209,
      "gbifTaxonKey": 2442225,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Chelonia mydas"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/605112839/original.jpg",
        "rightsHolder": "staircase_wit",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938029676"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/605427652/original.jpg",
        "rightsHolder": "Jasson David Muñoz Vargas",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938044932"
      }
    ]
  },
  {
    "id": "tartaruga_de_pente",
    "habitatDetails": "Recifes de corais e formações rochosas tropicais ricas em esponjas marinhas de águas transparentes.",
    "diet": "Especialista espongívora: consome quase que exclusivamente esponjas marinhas tóxicas para outros animais (silicosas).",
    "reproduction": "Desova concentrada no litoral norte da Bahia, Sergipe e Rio Grande do Norte durante o verão austral.",
    "geographicDistribution": "Mares tropicais de todo o globo, associada a ecossistemas recifais coralíneos.",
    "conservation": "CRITICAMENTE EM PERIGO (CR - Lista Vermelha IUCN e CITES Anexo I). Proteção integral permanente monitorada pelo Centro TAMAR/ICMBio.",
    "name": "Tartaruga-de-Pente",
    "scientificName": "Eretmochelys imbricata",
    "popularNames": [
      "Tartaruga-de-casco",
      "Hawksbill sea turtle"
    ],
    "group": "tartaruga",
    "waterType": "salgada",
    "habitat": "salgada",
    "skinType": "carapaca",
    "bodyShape": "achatado",
    "colorTone": "avermelhado",
    "description": "Habitante dos recifes de corais onde se alimenta de esponjas marinhas tóxicas. ESPÉCIE CRITICAMENTE AMEAÇADA NO MUNDO.",
    "distinguishingFeatures": [
      "Placas da carapaça sobrepostas como telhas (imbricadas)",
      "Bico estreito pontiagudo e curvado semelhante ao de um falcão",
      "Dois pares de escamas pré-frontais e duas garras em cada nadadeira"
    ],
    "minLegalSizeCm": null,
    "defesoSeason": "PROTEÇÃO INTEGRAL PERMANENTE - Proteção total e monitoramento intensivo de desova pelo TAMAR/ICMBio",
    "commercialStatus": "ameacada",
    "meatTexture": "ESTRITAMENTE PROIBIDA - Carne altamente tóxica por bioacumulação de toxinas de esponjas",
    "flavorProfile": "nao_comestivel",
    "fileYieldPercent": 0,
    "averagePriceKg": 0,
    "culinaryTips": "CRIME AMBIENTAL GRAVE. Além de ilegal, o consumo da carne causa envenenamento grave (quelonitoxismo) que pode ser fatal.",
    "freshnessSigns": "Espécie estritamente protegida por tratados internacionais (CITES Anexo I).",
    "emoji": "🐢",
    "imageBg": "from-amber-900 to-red-950",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Testudines",
      "order": "",
      "family": "Cheloniidae",
      "genus": "Eretmochelys",
      "aphiaId": 137210,
      "gbifTaxonKey": 8841716,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Eretmochelys imbricata"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/605301983/original.jpg",
        "rightsHolder": "Greer",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938354292"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/605302875/original.jpg",
        "rightsHolder": "Greer",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938354292"
      }
    ]
  },
  {
    "id": "tartaruga_cabecuda",
    "habitatDetails": "Águas oceânicas abertas durante a fase juvenil e áreas costeiras da plataforma continental e naufrágios na fase adulta.",
    "diet": "Carnívoro de fundo com potente musculatura mandibular: quebra carapaças de siris, caranguejos, ouriços e moluscos de concha grossa.",
    "reproduction": "Desova maciça nas praias do Rio de Janeiro, Espírito Santo, Bahia e Sergipe entre setembro e março.",
    "geographicDistribution": "Oceano Atlântico, Índico, Pacífico e Mar Mediterrâneo.",
    "conservation": "Vulnerável (VU - IUCN) e PROTEÇÃO INTEGRAL NO BRASIL. Protegida por dispositivos de exclusão de tartarugas (TED) obrigatórios em redes de arrasto industriais.",
    "name": "Tartaruga-Cabeçuda",
    "scientificName": "Caretta caretta",
    "popularNames": [
      "Tartaruga-mestiça",
      "Loggerhead sea turtle"
    ],
    "group": "tartaruga",
    "waterType": "salgada",
    "habitat": "salgada",
    "skinType": "carapaca",
    "bodyShape": "alto",
    "colorTone": "avermelhado",
    "description": "Conhecida por sua mandíbula poderosa capaz de esmagar caranguejos, siris e conchas duras no fundo do mar.",
    "distinguishingFeatures": [
      "Cabeça excepcionalmente grande e desproporcional ao corpo com bico grosso",
      "Carapaça marrom-avermelhada com 5 ou mais pares de placas costais laterais",
      "Pescoço grosso e musculoso com escamas avermelhadas"
    ],
    "minLegalSizeCm": null,
    "defesoSeason": "PROTEÇÃO INTEGRAL PERMANENTE - Reprodução monitorada em praias do Rio de Janeiro, Espírito Santo, Bahia e Sergipe",
    "commercialStatus": "protegida",
    "meatTexture": "PROIBIDA PARA QUALQUER TIPO DE CONSUMO OU COMÉRCIO",
    "flavorProfile": "nao_comestivel",
    "fileYieldPercent": 0,
    "averagePriceKg": 0,
    "culinaryTips": "PROTEÇÃO TOTAL. Comunique qualquer encalhe ou captura acidental imediatamente aos órgãos ambientais.",
    "freshnessSigns": "Patrimônio da biodiversidade marinha brasileira.",
    "emoji": "🐢",
    "imageBg": "from-orange-950 to-stone-900",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Chordata",
      "class": "Testudines",
      "order": "",
      "family": "Cheloniidae",
      "genus": "Caretta",
      "aphiaId": 137211,
      "gbifTaxonKey": 8894817,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Caretta caretta"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/605348625/original.jpg",
        "rightsHolder": "Emily Palahnuk",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938248849"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/605348597/original.jpg",
        "rightsHolder": "Emily Palahnuk",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938248849"
      }
    ]
  },
  {
    "id": "camarao_rosa",
    "habitatDetails": "Lagoas costeiras salobras e manguezais durante a fase juvenil (crescimento), migrando para fundos lodosos da plataforma marinha na fase adulta.",
    "diet": "Onívoro bentônico oportunista: detritos orgânicos, microcrustáceos, poliquetas e nematódeos do sedimento.",
    "reproduction": "Desova oceânica de ovos livres na coluna de água. As larvas planctônicas derivam para o interior dos estuários.",
    "geographicDistribution": "Atlântico Sul Ocidental: do Espírito Santo ao Rio Grande do Sul e Uruguai.",
    "conservation": "Monitorado e protegido por defeso anual rigoroso no Sudeste e Sul (março a maio) com tamanho mínimo legal de 9 cm.",
    "name": "Camarão-Rosa",
    "scientificName": "Farfantepenaeus paulensis",
    "popularNames": [
      "Camarão-verdadeiro",
      "Pink shrimp"
    ],
    "group": "crustaceo",
    "waterType": "salgada",
    "habitat": "frutos_do_mar",
    "skinType": "carapaca",
    "bodyShape": "alongado",
    "colorTone": "avermelhado",
    "description": "Crustáceo decápode de grande porte nobre das costas Sul e Sudeste, de alto valor econômico no mercado de pescados.",
    "distinguishingFeatures": [
      "Mancha circular marrom-avermelhada característica no abdômen (entre o 3º e 4º segmentos)",
      "Rostro dentado longo voltado para cima",
      "Carapaça translúcida rosada com urópodes arroxeados"
    ],
    "minLegalSizeCm": 9,
    "defesoSeason": "1º de março a 31 de maio (defeso do camarão no Sudeste e Sul)",
    "commercialStatus": "comercial",
    "meatTexture": "Carne tenra, adocicada e muito crocante ao morder",
    "flavorProfile": "suave",
    "fileYieldPercent": 50,
    "averagePriceKg": 75,
    "culinaryTips": "Na moranga, flambado no conhaque, grelhado com alho e óleo ou no espeto na brasa.",
    "freshnessSigns": "Cabeça firmemente presa ao corpo, carapaça límpida sem manchas pretas (melanose) e odor de maresia limpa.",
    "emoji": "🦐",
    "imageBg": "from-rose-500 to-amber-600",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Arthropoda",
      "class": "Malacostraca",
      "order": "Decapoda",
      "family": "Penaeidae",
      "genus": "Penaeus",
      "aphiaId": 246536,
      "gbifTaxonKey": 2223829,
      "taxonomicStatus": "SYNONYM",
      "canonicalName": "Farfantepenaeus paulensis"
    },
    "referenceMedia": [
      {
        "url": "https://collections.nmnh.si.edu/media/?i=15189872&h=895",
        "rightsHolder": "iNaturalist Community",
        "license": "Usage Conditions Apply",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/1322586367"
      },
      {
        "url": "https://collections.nmnh.si.edu/media/?i=15189871&h=894",
        "rightsHolder": "Marine Fisheries Institute of Rio de Janeiro",
        "license": "Usage Conditions Apply",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/1319918407"
      }
    ]
  },
  {
    "id": "caranguejo_uca",
    "habitatDetails": "Exclusivo do ecossistema manguezal, escavando galerias profundas na lama entre as raízes dos mangues vermelho, preto e branco.",
    "diet": "Herbívoro/detritívoro: consome principalmente folhas caídas de mangue e propágulos em decomposição.",
    "reproduction": "A famosa Andada: caranguejos saem das tocas nas marés de sizígia (luas nova e cheia) de janeiro a março para acasalamento.",
    "geographicDistribution": "Costa Atlântica das Américas: da Flórida até Santa Catarina no Brasil.",
    "conservation": "Espécie-chave do manguezal com defeso rigoroso das fêmeas e proibição total de captura durante os dias de andada (tamanho mínimo 6 cm de largura de carapaça).",
    "name": "Caranguejo-Uçá",
    "scientificName": "Ucides cordatus",
    "popularNames": [
      "Uçá",
      "Caranguejo-do-mangue"
    ],
    "group": "crustaceo",
    "waterType": "salobra",
    "habitat": "frutos_do_mar",
    "skinType": "carapaca",
    "bodyShape": "alto",
    "colorTone": "escuro",
    "description": "Crustáceo bioindicador essencial dos manguezais brasileiros, famoso pela andada reprodutiva nas luas cheias e novas.",
    "distinguishingFeatures": [
      "Carapaça arredondada lisa verde-oliva a marrom-azulada",
      "Patas longas cobertas de pelos escuros espessos",
      "Quelas (pinças) robustas desiguais"
    ],
    "minLegalSizeCm": 6,
    "defesoSeason": "Período da Andada (janeiro a março nas fases de lua cheia/nova) e defeso das fêmeas",
    "commercialStatus": "comercial",
    "meatTexture": "Macia, úmida e muito perfumada",
    "flavorProfile": "intenso",
    "fileYieldPercent": 20,
    "averagePriceKg": 28,
    "culinaryTips": "Cozido inteiro em água com cebola, cheiro-verde, pimenta e cerveja, servido com pirão de caranguejo.",
    "freshnessSigns": "Deve ser comercializado vivo e ativo; animais mortos no mangue não devem ser consumidos.",
    "emoji": "🦀",
    "imageBg": "from-amber-800 to-stone-900",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Arthropoda",
      "class": "Malacostraca",
      "order": "Decapoda",
      "family": "Ocypodidae",
      "genus": "Ucides",
      "aphiaId": 440400,
      "gbifTaxonKey": 2221532,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Ucides cordatus"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/605668504/original.jpg",
        "rightsHolder": "luiza_nrc",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938618721"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/605668545/original.jpg",
        "rightsHolder": "luiza_nrc",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938618721"
      }
    ]
  },
  {
    "id": "siri_azul",
    "habitatDetails": "Águas estuarinas costeiras rasas, canais de maré, baías abrigadas e lagoas salobras.",
    "diet": "Carnívoro e necrófago agressivo: peixes mortos, moluscos bivalves, outros crustáceos e matéria orgânica fresca.",
    "reproduction": "Acasalamento nos estuários. A fêmea carrega uma massa esponjosa de ovos alaranjados no abdômen até a eclosão no mar.",
    "geographicDistribution": "Atlântico Ocidental: da Nova Escócia (Canadá) e Golfo do México até a Argentina.",
    "conservation": "Menos Preocupante (LC - IUCN). Captura de fêmeas ovadas é proibida o ano inteiro pelo IBAMA.",
    "name": "Siri-Azul",
    "scientificName": "Callinectes sapidus",
    "popularNames": [
      "Siri-chita",
      "Blue crab"
    ],
    "group": "crustaceo",
    "waterType": "salgada",
    "habitat": "frutos_do_mar",
    "skinType": "carapaca",
    "bodyShape": "achatado",
    "colorTone": "esverdeado",
    "description": "Nadador ágil de baías e lagoas salobras com último par de patas modificado em remos ovais.",
    "distinguishingFeatures": [
      "Pinças com tonalidade azul-brilhante intensa nos machos e pontas alaranjadas nas fêmeas",
      "Espinho lateral agudo e comprido em cada lado da carapaça",
      "Patas posteriores natatórias em formato de pás ovais"
    ],
    "minLegalSizeCm": 12,
    "defesoSeason": "Proibida a captura de fêmeas ovadas em qualquer época do ano",
    "commercialStatus": "comercial",
    "meatTexture": "Fina, doce, branca e delicada",
    "flavorProfile": "suave",
    "fileYieldPercent": 22,
    "averagePriceKg": 32,
    "culinaryTips": "Casquinha de siri gratinada com queijo parmesão, siri catado na manteiga de garrafa ou empadas.",
    "freshnessSigns": "Exclusivamente vivo e reactivo na hora da compra; carapaça úmida sem odores ácidos.",
    "emoji": "🦀",
    "imageBg": "from-blue-600 to-emerald-700",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Arthropoda",
      "class": "Malacostraca",
      "order": "Decapoda",
      "family": "Portunidae",
      "genus": "Callinectes",
      "aphiaId": 107379,
      "gbifTaxonKey": 2225646,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Callinectes sapidus"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/605675761/original.jpg",
        "rightsHolder": "Franco Palandri",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938063785"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/605675629/original.jpg",
        "rightsHolder": "Franco Palandri",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938063785"
      }
    ]
  },
  {
    "id": "lagosta_vermelha",
    "habitatDetails": "Recifes de corais, parcéis, cavernas rochosas e fundos calcários de algas calcárias (rodolitos) até 90 m de profundidade.",
    "diet": "Carnívoro noturno: moluscos de concha, ouriços-do-mar, pequenos caranguejos e carniça fresca.",
    "reproduction": "Desova nas bordas da plataforma continental com fase larval oceânica longa e translúcida (filossoma).",
    "geographicDistribution": "Atlântico Ocidental tropical: da Carolina do Norte e Caribe até o litoral da Bahia.",
    "conservation": "Quase Ameaçada (NT). Protegida por defeso anual de 6 meses (dezembro a maio), proibição de pesca com compressores e tamanho mínimo de cauda (13 cm).",
    "name": "Lagosta-Vermelha",
    "scientificName": "Panulirus argus",
    "popularNames": [
      "Lagosta-comum",
      "Spiny lobster"
    ],
    "group": "crustaceo",
    "waterType": "salgada",
    "habitat": "frutos_do_mar",
    "skinType": "carapaca",
    "bodyShape": "alongado",
    "colorTone": "avermelhado",
    "description": "Crustáceo nobre das plataformas recifais do Nordeste brasileiro, desprovido de pinças grandes mas com antenas longas espinhosas.",
    "distinguishingFeatures": [
      "Par de antenas muito longas e espinhosas maiores que o próprio corpo",
      "Abdômen com quatro manchas amarelas conspícuas no dorso da cauda",
      "Carapaça espinhosa avermelhada"
    ],
    "minLegalSizeCm": 13,
    "defesoSeason": "1º de dezembro a 31 de maio (defeso rigoroso da lagosta no Brasil)",
    "commercialStatus": "comercial",
    "meatTexture": "Firme, carnuda, compacta e levemente adocicada",
    "flavorProfile": "suave",
    "fileYieldPercent": 33,
    "averagePriceKg": 130,
    "culinaryTips": "Cauda de lagosta grelhada na casca com manteiga de ervas e alho, thermidor ou ao molho de champanhe.",
    "freshnessSigns": "Cauda firmemente recolhida sob o corpo e carapaça de cor viva sem tons opacos.",
    "emoji": "🦞",
    "imageBg": "from-red-600 to-amber-700",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Arthropoda",
      "class": "Malacostraca",
      "order": "Decapoda",
      "family": "Palinuridae",
      "genus": "Panulirus",
      "aphiaId": 382898,
      "gbifTaxonKey": 2221646,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Panulirus argus"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/605557751/original.jpg",
        "rightsHolder": "breanddave",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938079300"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/605557754/original.jpg",
        "rightsHolder": "breanddave",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938079300"
      }
    ]
  },
  {
    "id": "polvo_comum",
    "habitatDetails": "Fundos rochosos, frestas de pedras, tocas de cascalho e recifes costeiros até 200 metros de profundidade.",
    "diet": "Predador carnívoro de alta destreza: caranguejos, siris, lagostas, moluscos bivalves e pequenos peixes.",
    "reproduction": "Semélparo: a fêmea cuida dos cachos de ovos sem se alimentar durante semanas até a eclosão, morrendo em seguida.",
    "geographicDistribution": "Cosmopolita em mares tropicais, subtropicais e temperados de todo o globo.",
    "conservation": "Menos Preocupante (LC - IUCN). Sujeito a peso mínimo legal de 700g eviscerado para garantir a reprodução prévia.",
    "name": "Polvo-Comum",
    "scientificName": "Octopus vulgaris",
    "popularNames": [
      "Polvo-da-pedra",
      "Polvo-marinho"
    ],
    "group": "molusco",
    "waterType": "salgada",
    "habitat": "frutos_do_mar",
    "skinType": "couro",
    "bodyShape": "globoso",
    "colorTone": "escuro",
    "description": "Cefalópode bentônico de alta inteligência e camuflagem rápida, com 8 braços providos de duas fileiras de ventosas.",
    "distinguishingFeatures": [
      "Oito braços musculosos com duas fileiras de ventosas em cada braço",
      "Ausência total de concha interna ou externa",
      "Corpo globoso que muda de cor e textura instantaneamente"
    ],
    "minLegalSizeCm": null,
    "defesoSeason": "Proibida a captura de indivíduos abaixo de 700g (peso eviscerado)",
    "commercialStatus": "comercial",
    "meatTexture": "Macia após cozimento correto, tenra e suculenta",
    "flavorProfile": "moderado",
    "fileYieldPercent": 75,
    "averagePriceKg": 65,
    "culinaryTips": "Cozido em panela de pressão com cebola inteira por 15 minutos e depois selado na brasa com azeite e páprica.",
    "freshnessSigns": "Pele úmida com ventosas intactas, olhos claros e odor límpido a mar.",
    "emoji": "🐙",
    "imageBg": "from-purple-900 to-slate-900",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Mollusca",
      "class": "Cephalopoda",
      "order": "Octopoda",
      "family": "Octopodidae",
      "genus": "Octopus",
      "aphiaId": 140605,
      "gbifTaxonKey": 2289671,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Octopus vulgaris"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/604834278/original.jpg",
        "rightsHolder": "Susanne Spindler",
        "license": "http://creativecommons.org/licenses/by-nc-nd/4.0/",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938070861"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/605692122/original.jpg",
        "rightsHolder": "Juan Rodríguez",
        "license": "CC BY 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938110934"
      }
    ]
  },
  {
    "id": "lula_costa",
    "habitatDetails": "Águas pelágicas costeiras e de mar aberto sobre a plataforma continental, realizando migrações verticais noturnas.",
    "diet": "Predador pelágico voraz: camarões oceânicos, pequenos peixes cardumes e outras lulas menores.",
    "reproduction": "Deposita cápsulas gelatinosas de ovos fixadas em fundos rochosos ou arenosos; ciclo de vida curto (cerca de 1 ano).",
    "geographicDistribution": "Atlântico Ocidental: dos Estados Unidos ao sul do Brasil.",
    "conservation": "Menos Preocupante (LC - IUCN). Captura comercial artesanal com zangarilho com tamanho mínimo de manto de 10 cm.",
    "name": "Lula-da-Costa",
    "scientificName": "Doryteuthis plei",
    "popularNames": [
      "Lula-flecha",
      "Squid"
    ],
    "group": "molusco",
    "waterType": "salgada",
    "habitat": "frutos_do_mar",
    "skinType": "couro",
    "bodyShape": "alongado",
    "colorTone": "avermelhado",
    "description": "Cefalópode pelágico de corpo afunilado e nado veloz por propulsão a jato, com dez apêndices (8 braços e 2 tentáculos preênseis).",
    "distinguishingFeatures": [
      "Manto alongado e estreito em formato de dardo ou flecha",
      "Nadadeiras laterais em forma de losango ao longo da metade posterior do manto",
      "Concha interna transparente reduzida (gládio ou pena de quitina)"
    ],
    "minLegalSizeCm": 10,
    "defesoSeason": "Sem defeso unificado fixo (capturada artesanalmente com zangarilho)",
    "commercialStatus": "comercial",
    "meatTexture": "Terna e macia quando cozida rapidamente, crocante",
    "flavorProfile": "suave",
    "fileYieldPercent": 68,
    "averagePriceKg": 42,
    "culinaryTips": "Anéis empanados fritos à dorê, grelhada na chapa bem quente por 2 minutos ou recheada.",
    "freshnessSigns": "Corpo translúcido com cromatóforos visíveis e olhos cristalinos negros.",
    "emoji": "🦑",
    "imageBg": "from-rose-800 to-indigo-900",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Mollusca",
      "class": "Cephalopoda",
      "order": "Myopsida",
      "family": "Loliginidae",
      "genus": "Doryteuthis",
      "aphiaId": 341857,
      "gbifTaxonKey": 5189697,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Doryteuthis"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/604715304/original.jpg",
        "rightsHolder": "tdimpsey",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938027374"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/605020381/original.jpg",
        "rightsHolder": "Seth Donaldson",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5938027831"
      }
    ]
  },
  {
    "id": "ostra_mangue",
    "habitatDetails": "Zona entremarés de estuários e manguezais, fixando-se permanentemente em raízes aéreas de mangue-vermelho e rochas.",
    "diet": "Filtrador passivo de alta capacidade: filtra dezenas de litros de água por dia alimentando-se de microalgas e matéria orgânica suspensa.",
    "reproduction": "Hermafrodita alternante. Libera milhões de gametas na água estuarina com fertilização externa.",
    "geographicDistribution": "Caribe e costa atlântica tropical da América do Sul até o litoral de Santa Catarina.",
    "conservation": "Menos Preocupante (LC - IUCN). Sujeita a defeso de defumação/reprodução no verão (dezembro a fevereiro) e tamanho mínimo de 5 cm.",
    "name": "Ostra-do-Mangue",
    "scientificName": "Crassostrea rhizophorae",
    "popularNames": [
      "Ostra-nativa",
      "Ostra-de-raiz"
    ],
    "group": "molusco",
    "waterType": "salobra",
    "habitat": "frutos_do_mar",
    "skinType": "concha",
    "bodyShape": "achatado",
    "colorTone": "escuro",
    "description": "Molusco bivalve estuarino que cresce aderido às raízes aéreas do mangue-vermelho, filtrador primário das águas salobras.",
    "distinguishingFeatures": [
      "Concha bivalve calcária assimétrica e rugosa de formato irregular",
      "Válvula inferior côncava cimentada ao substrato de madeira ou rocha",
      "Interior da concha branco perolado brilhante com cicatriz muscular escura"
    ],
    "minLegalSizeCm": 5,
    "defesoSeason": "1º de dezembro a 28 de fevereiro (Período reprodutivo no litoral Sul)",
    "commercialStatus": "comercial",
    "meatTexture": "Aveludada, suculenta e iodada",
    "flavorProfile": "intenso",
    "fileYieldPercent": 15,
    "averagePriceKg": 38,
    "culinaryTips": "Consumida crua e viva com algumas gotas de limão fresco, gratinada com queijo ou empanada.",
    "freshnessSigns": "Deve conter água translúcida no interior e cheirar estritamente a maresia pura.",
    "emoji": "🦪",
    "imageBg": "from-slate-800 to-zinc-900",
    "taxonomy": {
      "kingdom": "Animalia",
      "phylum": "Mollusca",
      "class": "Bivalvia",
      "order": "Ostreida",
      "family": "Ostreidae",
      "genus": "Crassostrea",
      "aphiaId": 420857,
      "gbifTaxonKey": 2286073,
      "taxonomicStatus": "ACCEPTED",
      "canonicalName": "Crassostrea rhizophorae"
    },
    "referenceMedia": [
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/511149224/original.jpg",
        "rightsHolder": "Isaac Boardman",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5167236913"
      },
      {
        "url": "https://inaturalist-open-data.s3.amazonaws.com/photos/524684075/original.jpg",
        "rightsHolder": "Julien Piolain",
        "license": "CC BY-NC 4.0",
        "source": "GBIF / iNaturalist",
        "sourceUrl": "https://www.gbif.org/occurrence/5844343814"
      }
    ]
  }
];
