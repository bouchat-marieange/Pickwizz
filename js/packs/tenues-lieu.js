// Ce qui va bien dans chaque lieu : les GSM le proposent en premier, et le dé des figurants pioche dedans.
// Aucune 3D ici, que des identifiants. Une pièce que le personnage ne peut pas porter est simplement ignorée.
const l = (s) => s.split(' ');
const L = (h) => Object.fromEntries(Object.entries(h).map(([k, v]) => [k, l(v)]));
const DEHORS = 'casquettesport visiere bandeausport bobsport';
// ---------- sports ----------
const SPORTS = {
  football: { habit: 'foot gardien arbitre survetement', pieds: 'crampons', tete: 'bandeausport casquettesport bonnetski', visage: 'couleurs', cou: 'echarpesport sifflet serviette', main: 'ballonfoot gantsgardien pompons gourde trophee' },
  volley: { habit: 'volley survetement', bas: 'short', pieds: 'salle course', tete: 'bandeausport visiere', cou: 'sifflet serviette', main: 'ballonvolley gourde pompons' },
  basket: { habit: 'maillotbasket survetement arbitre', pieds: 'salle baskets', tete: 'bandeausport casquettesport', cou: 'sifflet serviette', main: 'ballonbasket pompons gourde' },
  natation: { habit: 'nageur maillotbain peignoir survetement', pieds: 'claquettes palmes tongs', tete: 'bonnetbain', yeux: 'natation plongee', cou: 'serviette chrono medaille', main: 'planche gourde' },
  piscine: { habit: 'nageur maillotbain peignoir', bas: 'bermudafleurs', pieds: 'claquettes palmes tongs', tete: 'bonnetbain bobsport', yeux: 'natation plongee', cou: 'serviette bouee', main: 'planche glace' },
  athletisme: { habit: 'athlete survetement', pieds: 'pointes course', tete: 'bandeausport casquettesport', cou: 'medaille chrono serviette', main: 'relais javelot haltere gourde' },
  gymnastique: { habit: 'gymnaste academique survetement', pieds: 'gym', tete: 'bandeausport', cou: 'medaille serviette', main: 'ruban pompons gourde' },
  tennis: { habit: 'tennisjupe tennisshort survetement', pieds: 'course salle', tete: 'visiere bandeausport casquettesport', cou: 'serviette', main: 'raquette gourde trophee' },
  pingpong: { habit: 'pongiste tennisjupe tennisshort', pieds: 'salle', tete: 'bandeausport visiere', cou: 'serviette', main: 'pingpong gourde' },
  judo: { habit: 'judogi judogibleu', tete: 'bandeausport', cou: 'medaille serviette', main: 'gourde' },
  escrime: { habit: 'escrimeur', pieds: 'salle', tete: 'masqueescrime', cou: 'medaille serviette', main: 'fleuret gourde' },
  boxe: { habit: 'boxeur peignoir', pieds: 'boxe', tete: 'casqueboxe', visage: 'protegedents', cou: 'serviette medaille', main: 'gantsboxe gourde' },
  equitation: { habit: 'cavalier', pieds: 'bottescheval cavalieres', tete: 'bombe', cou: 'medaille', main: 'cravache trophee' },
  aviron: { habit: 'rameur giletvoile survetement', pieds: 'course', tete: DEHORS, yeux: 'soleil', cou: 'serviette', main: 'rame gourde' },
  tiralarc: { habit: 'archer survetement', pieds: 'course', tete: 'bobsport casquettesport visiere', yeux: 'soleil', cou: 'medaille', main: 'arc' },
  hockey: { habit: 'hockeyeur', pieds: 'patinshockey', tete: 'casquehockey bonnetski', visage: 'protegedents couleurs', cou: 'echarpesport sifflet', main: 'crosse trophee' },
  rugby: { habit: 'rugby arbitre survetement', pieds: 'crampons', tete: 'casquerugby bandeausport', visage: 'protegedents couleurs', cou: 'echarpesport sifflet', main: 'ballonrugby trophee' },
  cyclisme: { habit: 'cyclisme', pieds: 'course', tete: 'casquevelo casquettesport', yeux: 'velo', cou: 'medaille serviette', main: 'gourde bouquet' },
  escalade: { habit: 'grimpeur', bas: 'jogging', pieds: 'escalade', tete: 'casqueescalade bandeausport', cou: 'corde', main: 'gourde' },
  ski: { habit: 'skieur doudoune', pieds: 'skis chaussuresski', tete: 'casqueski bonnetski', yeux: 'masqueski ski', cou: 'echarpesport medaille', main: 'batonsski' },
  patinage: { habit: 'patinage patineur', pieds: 'patins glace', tete: 'bonnetski couronne', cou: 'echarpesport medaille', main: 'bouquet ruban', aura: 'flocons neige' },
  bowling: { habit: 'bowling', bas: 'jean noir jupe', pieds: 'bowling', tete: 'visiere casquettesport', main: 'boulebowling trophee popcorn' },
  billard: { habit: 'billard', bas: 'noir pinces', pieds: 'richelieu derby', cou: 'noeud', main: 'queue tasse' },
  snooker: { habit: 'billard', bas: 'noir pinces', pieds: 'derby richelieu', cou: 'noeud', main: 'queue tasse trophee' },
  flechettes: { habit: 'flechettes', bas: 'jean noir', pieds: 'baskets', tete: 'casquettesport', cou: 'chaine medaille', main: 'flechette trophee' },
  petanque: { habit: 'petanque mariniere', bas: 'bermuda beige', pieds: 'espadrilles sandales toile', tete: 'bobsport paille casquettesport', yeux: 'soleil', visage: 'moustache', cou: 'metre serviette', main: 'boules gourde' },
  kitesurf: { habit: 'neoprene shorty', bas: 'bermudafleurs', tete: 'casqueskate', yeux: 'soleil', main: 'kite surf' },
  planche: { habit: 'neoprene shorty giletvoile', bas: 'bermudafleurs', yeux: 'soleil', tete: 'bobsport casquettesport', main: 'voile surf' },
  voile: { habit: 'equipier giletvoile mariniere cire', bas: 'beige', pieds: 'bottesjaunes toile', tete: 'casquettesport bonnetski bobsport', yeux: 'soleil', cou: 'echarpesport', main: 'longuevue boussole gourde' },
  courseauto: { habit: 'pilote', pieds: 'course', tete: 'casqueauto casquettesport', yeux: 'soleil', cou: 'medaille', main: 'trophee drapeau gourde' },
  golf: { habit: 'golfeur', bas: 'carreaux pinces bermuda jupe', pieds: 'golf', tete: 'casquettesport visiere', yeux: 'soleil', main: 'club trophee' },
  skatepark: { habit: 'skateur capuche', bas: 'cargo large jean short', pieds: 'toile baskets', tete: 'casqueskate casquettesport bonnet', main: 'skateboard skate gourde' },
};
// ---------- matières : la classe du primaire et sa grande sœur du secondaire (sec_) partagent la même garde-robe ----------
const MATIERES = {
  classe: { habit: 'atelier', bas: 'salocourte jupe jean', tete: 'diplome', yeux: 'rondes loupes', main: 'crayongeant ardoise livre globe calculatrice' },
  ecriture: { habit: 'peintre', bas: 'salocourte', yeux: 'rondes', main: 'crayongeant plumeencrier ardoise livre' },
  francais: { habit: 'mariniere', bas: 'velours longue', tete: 'beret laurier', yeux: 'rondes', cou: 'echarpe fraise', main: 'plumeencrier masques livre bouquins parchemin' },
  anglais: { habit: 'carreaux smoking', bas: 'kilt ecossais', pieds: 'bottesjaunes richelieu', tete: 'melon hautdeforme', yeux: 'monocle rondes', cou: 'noeud', main: 'theanglais parapluie' },
  neerlandais: { habit: 'cire', bas: 'large jean', pieds: 'sabots bottesjaunes', tete: 'bonnet casquevelo', cou: 'echarpe', main: 'tulipe velomini bouquet', aura: 'drache' },
  espagnol: { habit: 'pois', bas: 'volants', pieds: 'espadrilles talons', tete: 'fleurs', main: 'eventailrouge castagnettes guitare', aura: 'soleil' },
  allemand: { habit: 'carreaux', bas: 'velours longue', pieds: 'chaussettes derby', tete: 'aventure', main: 'bretzel chope livre' },
  latin: { habit: 'drape', pieds: 'sandales', tete: 'laurier', main: 'parchemin balance', aura: 'lauriers' },
  maths: { habit: 'carreaux', bas: 'pinces', yeux: 'rondes loupes', cou: 'metre noeud', main: 'compas equerre calculatrice ardoise', aura: 'idee' },
  physique: { habit: 'labo', yeux: 'protection steampunk', cou: 'atome', main: 'aimant pendule', aura: 'planetes eclairs idee' },
  chimie: { habit: 'labo atelier', yeux: 'protection', cou: 'atome', main: 'fiole eprouvettes', aura: 'bulles' },
  biologie: { habit: 'labo explorateur', yeux: 'protection rondes', cou: 'stethoscope', main: 'microscope adn squelettemini loupe', aura: 'papillons feuilles' },
  sciences: { habit: 'labo', yeux: 'protection', cou: 'atome', main: 'fiole microscope aimant adn eprouvettes', aura: 'idee' },
  geographie: { habit: 'explorateur', bas: 'bermuda cargo', pieds: 'rangers', tete: 'aventure', cou: 'photo', main: 'globe boussole longuevue parchemin' },
  histoire: { habit: 'armure drape', tete: 'heaume perruque couronne viking', cou: 'fraise', main: 'parchemin sablier epee plumeencrier' },
  scienceseco: { habit: 'smoking', bas: 'pinces crayon', pieds: 'derby talonsnoirs', yeux: 'rondes', cou: 'cravate', main: 'tirelire calculatrice portable', aura: 'dollars' },
  economie: { habit: 'atelier', bas: 'pinces', yeux: 'rondes', cou: 'cravate', main: 'tirelire balance calculatrice', aura: 'dollars' },
  sociologie: { habit: 'capuche', bas: 'jean wax', yeux: 'rondes', main: 'gsm micro bouquins balance' },
  psychologie: { habit: 'gilet', bas: 'velours', yeux: 'rondes hypnose', main: 'divan taches tasse', aura: 'coeurs idee' },
  philosophie: { habit: 'drape', bas: 'velours noir', pieds: 'sandales', tete: 'laurier beret', visage: 'barbe pipe', main: 'bougie sablier bouquins', aura: 'idee' },
  morale: { habit: 'capuche', bas: 'jean', main: 'balance bougie ballons', aura: 'coeurs arcenciel' },
  religion: { bas: 'longue', main: 'bougie livre parchemin balance', aura: 'anges arcenciel' },
  musique: { habit: 'smoking', tete: 'casquestudio perruque', cou: 'noeud', main: 'petitviolon triangle metronome guitare micro', aura: 'notes' },
  arts: { habit: 'peintre', bas: 'large salocourte', tete: 'beret', main: 'palettepeintre crayongeant', aura: 'arcenciel' },
  medias: { habit: 'reporter', bas: 'jean cargo', tete: 'casquestudio', cou: 'presse photo', main: 'perche cameraepaule micro gsm' },
  video: { habit: 'reporter', bas: 'noir cargo', tete: 'casquestudio', yeux: 'troisd', cou: 'presse', main: 'cameraepaule clap perche popcorn' },
  audio: { habit: 'capuche', tete: 'casquestudio', main: 'perche micro radio', aura: 'notes' },
  informatique: { habit: 'capuche', bas: 'jogging', tete: 'casquestudio', yeux: 'pixels vr', main: 'portable manette robotpoche', aura: 'engrenages' },
  ia: { habit: 'labo capuche', yeux: 'vr pixels', main: 'robotpoche portable', aura: 'engrenages idee' },
  technologie: { habit: 'atelier', bas: 'cargo', pieds: 'chantier', tete: 'chantier', yeux: 'protection', cou: 'metre', main: 'marteau equerre robotpoche', aura: 'engrenages' },
  secondaire: { habit: 'capuche jean', bas: 'large pattes jogging', pieds: 'toile baskets', tete: 'casquestudio casquette', main: 'livre calculatrice gsm skate' },
  amphi: { habit: 'capuche', bas: 'jean', pieds: 'toile', tete: 'diplome', yeux: 'rondes', main: 'portable bouquins tasse' },
};
// ---------- quelques autres lieux qui s'y prêtent ----------
const AUTRES = {
  labo: { ...MATIERES.sciences }, fashionweek: { habit: 'smoking mariniere', yeux: 'soleil rondes', tete: 'beret', cou: 'metre', main: 'gsm' }, atelierarchi: { habit: 'carreaux', bas: 'pinces', yeux: 'rondes', cou: 'metre', main: 'equerre compas crayongeant tasse' }, architecture: { habit: 'carreaux', bas: 'pinces', yeux: 'rondes', cou: 'metre', main: 'equerre compas crayongeant tasse' }, radio: { ...MATIERES.audio }, plateau: { ...MATIERES.video }, montage: { ...MATIERES.video }, galerie: { habit: 'mariniere peintre', tete: 'beret', main: 'palettepeintre' }, museeart: { habit: 'peintre', tete: 'beret', main: 'palettepeintre loupe' }, museenature: { habit: 'explorateur', tete: 'aventure', main: 'loupe squelettemini longuevue' },
  plage: { habit: 'maillotbain nageur mariniere', bas: 'bermudafleurs', pieds: 'tongs sandales claquettes', tete: 'paille bobsport', yeux: 'soleil', cou: 'serviette bouee', main: 'glace surf kite' }, theatre: { habit: 'smoking', tete: 'perruque', cou: 'fraise', main: 'masques bouquet' }, concert: { habit: 'cuir', bas: 'cuir', tete: 'casquestudio iroquois', main: 'guitare micro', aura: 'notes' },
};
const tout = { ...SPORTS, ...MATIERES, ...AUTRES }; for (const k of Object.keys(MATIERES)) if (!['classe', 'secondaire', 'amphi'].includes(k)) tout[`sec_${k}`] = MATIERES[k];
export const TENUES_LIEU = Object.fromEntries(Object.entries(tout).map(([k, h]) => [k, L(h)]));
export const pourLeLieu = (lieu, ou) => (Object.hasOwn(TENUES_LIEU, lieu ?? '') && TENUES_LIEU[lieu][ou]) || [];
// Les personnages d'une discipline : ce qui va avec leur matière (la liste des lieux est celle de leur pack ; pour le sport, tous les terrains)
export const pourLeCours = (lieux, ou) => [...new Set(lieux.flatMap((k) => pourLeLieu(k, ou)))];
export const LIEUX_DE_SPORT = Object.keys(SPORTS);
