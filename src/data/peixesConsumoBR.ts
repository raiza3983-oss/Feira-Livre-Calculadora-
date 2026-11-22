export interface PeixeConsumoBR {
  id: string;
  index: number;
  imageId: string;
  imagePath: string;
  name: string;
  scientificName: string;
  waterType: 'Água Doce' | 'Água Salgada' | 'Estuarino';
}

const RAW_200_PEIXES: Array<[string, string, 'Água Doce' | 'Água Salgada' | 'Estuarino']> = [
  // Linha 1 (1 - 20)
  ['Tilápia', 'Oreochromis niloticus', 'Água Doce'],
  ['Tambaqui', 'Colossoma macropomum', 'Água Doce'],
  ['Pacu', 'Piaractus mesopotamicus', 'Água Doce'],
  ['Pintado', 'Pseudoplatystoma corruscans', 'Água Doce'],
  ['Cachara', 'Pseudoplatystoma reticulatum', 'Água Doce'],
  ['Pirarucu', 'Arapaima gigas', 'Água Doce'],
  ['Sardinha', 'Sardinella brasiliensis', 'Água Salgada'],
  ['Atum', 'Thunnus albacares', 'Água Salgada'],
  ['Corvina', 'Micropogonias furnieri', 'Água Salgada'],
  ['Dourado', 'Salminus brasiliensis', 'Água Doce'],
  ['Traíra', 'Hoplias malabaricus', 'Água Doce'],
  ['Tucunaré', 'Cichla ocellaris', 'Água Doce'],
  ['Robalo', 'Centropomus undecimalis', 'Estuarino'],
  ['Merluza', 'Merluccius hubbsi', 'Água Salgada'],
  ['Arari', 'Chalceus macrolepidotus', 'Água Doce'],
  ['Matrinxã', 'Brycon amazonicus', 'Água Doce'],
  ['Piau', 'Leporinus friderici', 'Água Doce'],
  ['Jundiá', 'Rhamdia quelen', 'Água Doce'],
  ['Surubim', 'Pseudoplatystoma fasciatum', 'Água Doce'],
  ['Surubim-Chicote', 'Sorubim lima', 'Água Doce'],

  // Linha 2 (21 - 40)
  ['Pacamã', 'Lophiosilurus alexandri', 'Água Doce'],
  ['Mandi', 'Pimelodus maculatus', 'Água Doce'],
  ['Curimatã', 'Prochilodus lineatus', 'Água Doce'],
  ['Pirapitinga', 'Piaractus brachypomus', 'Água Doce'],
  ['Jacundá', 'Crenicichla lepidota', 'Água Doce'],
  ['Lambari', 'Astyanax altiparanae', 'Água Doce'],
  ['Cará', 'Geophagus brasiliensis', 'Água Doce'],
  ['Barbado', 'Pinirampus pirinampu', 'Água Doce'],
  ['Branquinha', 'Curimata inornata', 'Água Doce'],
  ['Bagre', 'Genidens barbus', 'Estuarino'],
  ['Mapará', 'Hypophthalmus edentatus', 'Água Doce'],
  ['Apaiari', 'Astronotus ocellatus', 'Água Doce'],
  ['Tucunaré-Azul', 'Cichla piquiti', 'Água Doce'],
  ['Piranha', 'Pygocentrus nattereri', 'Água Doce'],
  ['Peixe-Rei', 'Odontesthes bonariensis', 'Estuarino'],
  ['Caranha', 'Lutjanus cyanopterus', 'Água Salgada'],
  ['Guarú', 'Poecilia vivipara', 'Água Doce'],
  ['Xaréu', 'Caranx hippos', 'Água Salgada'],
  ['Olhete', 'Seriola lalandi', 'Água Salgada'],
  ['Olho-de-Boi', 'Seriola dumerili', 'Água Salgada'],

  // Linha 3 (41 - 60)
  ['Badejo', 'Mycteroperca bonaci', 'Água Salgada'],
  ['Dentão', 'Lutjanus jocu', 'Água Salgada'],
  ['Cação', 'Prionace glauca', 'Água Salgada'],
  ['Raia', 'Dasyatis americana', 'Água Salgada'],
  ['Serra', 'Scomberomorus brasiliensis', 'Água Salgada'],
  ['Anchova', 'Pomatomus saltatrix', 'Água Salgada'],
  ['Bonito', 'Katsuwonus pelamis', 'Água Salgada'],
  ['Cavala', 'Scomberomorus cavalla', 'Água Salgada'],
  ['Dourado-do-Mar', 'Coryphaena hippurus', 'Água Salgada'],
  ['Espada', 'Trichiurus lepturus', 'Água Salgada'],
  ['Albacora', 'Thunnus obesus', 'Água Salgada'],
  ['Marlim', 'Makaira nigricans', 'Água Salgada'],
  ['Agulhão', 'Tylosurus crocodilus', 'Água Salgada'],
  ['Peixe-Vela', 'Istiophorus platypterus', 'Água Salgada'],
  ['Galo', 'Selene vomer', 'Água Salgada'],
  ['Vermelho', 'Lutjanus purpureus', 'Água Salgada'],
  ['Pampo', 'Trachinotus carolinus', 'Água Salgada'],
  ['Palombeta', 'Chloroscombrus chrysurus', 'Água Salgada'],
  ['Carapitanga', 'Lutjanus jocu', 'Água Salgada'],
  ['Cioba', 'Lutjanus analis', 'Água Salgada'],

  // Linha 4 (61 - 80)
  ['Cangulo', 'Balistes capriscus', 'Água Salgada'],
  ['Parati', 'Mugil curema', 'Estuarino'],
  ['Sargo', 'Archosargus probatocephalus', 'Água Salgada'],
  ['Robalo-Marinho', 'Centropomus parallelus', 'Estuarino'],
  ['Guaiúba', 'Ocyurus chrysurus', 'Água Salgada'],
  ['Linguado', 'Paralichthys brasiliensis', 'Água Salgada'],
  ['Pescadinha', 'Macrodon ancylodon', 'Água Salgada'],
  ['Abadejo', 'Genypterus brasiliensis', 'Água Salgada'],
  ['Linguado-do-Mar', 'Paralichthys orbignyanus', 'Água Salgada'],
  ['Enchova', 'Pomatomus saltatrix', 'Água Salgada'],
  ['Anchoveta', 'Engraulis anchoita', 'Água Salgada'],
  ['Sardinha-Marinha', 'Opisthonema oglinum', 'Água Salgada'],
  ['Guaivira', 'Oligoplites saurus', 'Água Salgada'],
  ['Pargo', 'Pagrus pagrus', 'Água Salgada'],
  ['Ciigua', 'Sphyraena guachancho', 'Água Salgada'],
  ['Bicuda', 'Sphyraena barracuda', 'Água Salgada'],
  ['Trilha', 'Mullus argentinae', 'Água Salgada'],
  ['Pirá', 'Conorhynchos conirostris', 'Água Doce'],
  ['Araiá', 'Potamotrygon motoro', 'Água Doce'],
  ['Tainha', 'Mugil liza', 'Estuarino'],

  // Linha 5 (81 - 100)
  ['Aruá', 'Pomacea canaliculata', 'Água Doce'],
  ['Peixe-Espada', 'Trichiurus lepturus', 'Água Salgada'],
  ['Marimbá', 'Diplodus argenteus', 'Água Salgada'],
  ['Xira', 'Haemulon plumierii', 'Água Salgada'],
  ['Sororoca', 'Scomberomorus brasiliensis', 'Água Salgada'],
  ['Miraguaia', 'Pogonias cromis', 'Água Salgada'],
  ['Pirambeba', 'Serrasalmus brandtii', 'Água Doce'],
  ['Jatuarana', 'Brycon amazonicus', 'Água Doce'],
  ['Piraíba', 'Brachyplatystoma filamentosum', 'Água Doce'],
  ['Piraí', 'Brachyplatystoma vaillantii', 'Água Doce'],
  ['Piauçu', 'Megaleporinus macrocephalus', 'Água Doce'],
  ['Maca-Mirim', 'Leporinus obtusidens', 'Água Doce'],
  ['Curimbatá', 'Prochilodus lineatus', 'Água Doce'],
  ['Piavuçu', 'Leporinus macrocephalus', 'Água Doce'],
  ['Caparari', 'Pseudoplatystoma tigrinum', 'Água Doce'],
  ['Jurupoca', 'Hemisorubim platyrhynchos', 'Água Doce'],
  ['Piraiúba', 'Brachyplatystoma rousseauxii', 'Água Doce'],
  ['Mandubé', 'Ageneiosus inermis', 'Água Doce'],
  ['Piau-Cinza', 'Schizodon borellii', 'Água Doce'],
  ['Piau-Três-Pintas', 'Leporinus friderici', 'Água Doce'],

  // Linha 6 (101 - 120)
  ['Piabanha', 'Brycon insignis', 'Água Doce'],
  ['Moxotó', 'Prochilodus brevis', 'Água Doce'],
  ['Traíra-do-Rio', 'Hoplias lacerdae', 'Água Doce'],
  ['Caximbau', 'Trachelyopterus galeatus', 'Água Doce'],
  ['Acará-do-Rio', 'Geophagus surinamensis', 'Água Doce'],
  ['Ituí', 'Apteronotus albifrons', 'Água Doce'],
  ['Piapara', 'Megaleporinus obtusidens', 'Água Doce'],
  ['Bico-de-Pato', 'Sorubim lima', 'Água Doce'],
  ['Guabiru', 'Erythrinus erythrinus', 'Água Doce'],
  ['Ubarana', 'Elops saurus', 'Estuarino'],
  ['Mandizinho', 'Pimelodella gracilis', 'Água Doce'],
  ['Taimu', 'Mugil incilis', 'Estuarino'],
  ['Jacundá-do-Rio', 'Crenicichla saxatilis', 'Água Doce'],
  ['Piau-Pintado', 'Leporinus maculatus', 'Água Doce'],
  ['Lambari-do-Rio', 'Astyanax bimaculatus', 'Água Doce'],
  ['Caçapava', 'Steindachnerina insculpta', 'Água Doce'],
  ['Cascudo', 'Hypostomus plecostomus', 'Água Doce'],
  ['Bagrinho', 'Rhamdia voulezi', 'Água Doce'],
  ['Caborja', 'Hoplosternum littorale', 'Água Doce'],
  ['Tamoatá', 'Callichthys callichthys', 'Água Doce'],

  // Linha 7 (121 - 140)
  ['Acari', 'Pterygoplichthys pardalis', 'Água Doce'],
  ['Curimatã-Doce', 'Prochilodus nigricans', 'Água Doce'],
  ['Branquinha-Doce', 'Potamorhina latior', 'Água Doce'],
  ['Piau-de-Cabeça', 'Anostomoides laticeps', 'Água Doce'],
  ['Jeju', 'Hoplerythrinus unitaeniatus', 'Água Doce'],
  ['Canivete', 'Leporinus striatus', 'Água Doce'],
  ['Moréia', 'Gymnothorax funebris', 'Água Salgada'],
  ['Jacaré-Peixe', 'Lepisosteus oculatus', 'Água Doce'],
  ['Tira-Teima', 'Serrasalmus rhombeus', 'Água Doce'],
  ['Pescadinho', 'Plagioscion squamosissimus', 'Água Doce'],
  ['Fidalgo', 'Ageneiosus ucayalensis', 'Água Doce'],
  ['Perca', 'Perca fluviatilis', 'Água Doce'],
  ['Acará-Bandeira', 'Pterophyllum scalare', 'Água Doce'],
  ['Apaiari-Azul', 'Astronotus crassipinnis', 'Água Doce'],
  ['Ateriná', 'Atherinella brasiliensis', 'Estuarino'],
  ['Piratinga', 'Brachyplatystoma vaillantii', 'Água Doce'],
  ['Pirarara', 'Phractocephalus hemioliopterus', 'Água Doce'],
  ['Douradozinho', 'Salminus hilarii', 'Água Doce'],
  ['Pampo-Doce', 'Metynnis hypsauchen', 'Água Doce'],
  ['Pescada-Branca', 'Plagioscion squamosissimus', 'Água Doce'],

  // Linha 8 (141 - 160)
  ['Tambaqui-Mirim', 'Colossoma macropomum', 'Água Doce'],
  ['Pacuzinho', 'Myleus rubripinnis', 'Água Doce'],
  ['Curimbatazinho', 'Prochilodus argenteus', 'Água Doce'],
  ['Lambari-Mirim', 'Astyanax fasciatus', 'Água Doce'],
  ['Matrinxã-Mirim', 'Brycon cephalus', 'Água Doce'],
  ['Piauçu-Mirim', 'Leporinus piau', 'Água Doce'],
  ['Aracu', 'Schizodon fasciatus', 'Água Doce'],
  ['Tuvira', 'Gymnotus carapo', 'Água Doce'],
  ['Piau-Mirim', 'Leporinus lacustris', 'Água Doce'],
  ['Caiapó', 'Mylossoma duriventre', 'Água Doce'],
  ['Canário', 'Cichlasoma portalegrense', 'Água Doce'],
  ['Sardinhão', 'Pellona castelnaeana', 'Água Doce'],
  ['Piraputanga', 'Brycon hilarii', 'Água Doce'],
  ['Douradinho', 'Oligosarcus hepsetus', 'Água Doce'],
  ['Escaliar', 'Pterophyllum altum', 'Água Doce'],
  ['Betta', 'Betta splendens', 'Água Doce'],
  ['Oscar', 'Astronotus ocellatus', 'Água Doce'],
  ['Discus', 'Symphysodon aequifasciatus', 'Água Doce'],
  ['Acará-Disco', 'Symphysodon discus', 'Água Doce'],
  ['Acará-Severo', 'Heros severus', 'Água Doce'],

  // Linha 9 (161 - 180)
  ['Molinésia', 'Poecilia sphenops', 'Água Doce'],
  ['Guppy', 'Poecilia reticulata', 'Água Doce'],
  ['Platy', 'Xiphophorus maculatus', 'Água Doce'],
  ['Espada-Ornamental', 'Xiphophorus hellerii', 'Água Doce'],
  ['Combattente', 'Betta imbellis', 'Água Doce'],
  ['Tetra', 'Hyphessobrycon eques', 'Água Doce'],
  ['Neon', 'Paracheirodon innesi', 'Água Doce'],
  ['Rodóstomo', 'Hemigrammus rhodostomus', 'Água Doce'],
  ['Barbo', 'Puntigrus tetrazona', 'Água Doce'],
  ['Corydora', 'Corydoras paleatus', 'Água Doce'],
  ['Limpa-Vidros', 'Otocinclus vittatus', 'Água Doce'],
  ['SAE', 'Crossocheilus oblongus', 'Água Doce'],
  ['Killi', 'Nothobranchius rachovii', 'Água Doce'],
  ['Killifish', 'Aphyosemion australe', 'Água Doce'],
  ['Peixe-Anjo', 'Pomacanthus paru', 'Água Salgada'],
  ['Ramirezi', 'Mikrogeophagus ramirezi', 'Água Doce'],
  ['Apistograma', 'Apistogramma cacatuoides', 'Água Doce'],
  ['Coridora', 'Corydoras aeneus', 'Água Doce'],
  ['Cascudo-Anão', 'Ancistrus cirrhosus', 'Água Doce'],
  ['Otocinclus', 'Otocinclus affinis', 'Água Doce'],

  // Linha 10 (181 - 200)
  ['Kirin', 'Amphilophus citrinellus', 'Água Doce'],
  ['Danio', 'Danio rerio', 'Água Doce'],
  ['Rasbora', 'Trigonostigma heteromorpha', 'Água Doce'],
  ['Labeo', 'Epalzeorhynchos bicolor', 'Água Doce'],
  ['Cyrtocara', 'Cyrtocara moorii', 'Água Doce'],
  ['Aulonocara', 'Aulonocara nyassae', 'Água Doce'],
  ['Malawi', 'Maylandia zebra', 'Água Doce'],
  ['Tanganyika', 'Neolamprologus brichardi', 'Água Doce'],
  ['Ciclídeo', 'Cichlasoma dimerus', 'Água Doce'],
  ['Peixe-Borboleta', 'Chaetodon striatus', 'Água Salgada'],
  ['Chaetodon', 'Chaetodon ocellatus', 'Água Salgada'],
  ['Zebrasoma', 'Zebrasoma flavescens', 'Água Salgada'],
  ['Acanthurus', 'Acanthurus coeruleus', 'Água Salgada'],
  ['Amphiprion', 'Amphiprion ocellaris', 'Água Salgada'],
  ['Pomacanthus', 'Pomacanthus arcuatus', 'Água Salgada'],
  ['Haemulon', 'Haemulon aurolineatum', 'Água Salgada'],
  ['Lutjanus', 'Lutjanus synagris', 'Água Salgada'],
  ['Scomber', 'Scomber colias', 'Água Salgada'],
  ['Cavala-Verdadeira', 'Scomberomorus regalis', 'Água Salgada'],
  ['Caranguejo', 'Ucides cordatus', 'Estuarino']
];

function slugify(value: string, index: number): string {
  const base = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${base}-${String(index).padStart(3, '0')}`;
}

export const PEIXES_CONSUMO_BR: PeixeConsumoBR[] = RAW_200_PEIXES.map(
  ([name, scientificName, waterType], idx) => {
    const index = idx + 1;
    const code = `PEIXE-BR-${String(index).padStart(3, '0')}`;
    return {
      id: slugify(name, index),
      index,
      imageId: code,
      imagePath: `/assets/peixes-200/${code}.png`,
      name,
      scientificName,
      waterType
    };
  }
);
