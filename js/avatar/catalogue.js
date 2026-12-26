// Qui est qui : l'identité des personnages et la liste des accessoires.
// Ce fichier ne contient que des données (pas de 3D), pour que les règles et les tests puissent le lire partout.
export const EMPLACEMENTS = [
  { id: 'tete', nom: 'Chapeau' }, { id: 'yeux', nom: 'Lunettes' }, { id: 'visage', nom: 'Visage' },
  { id: 'cou', nom: 'Cou' }, { id: 'main', nom: 'Dans la main' }, { id: 'aura', nom: 'Autour' },
];

// trait : son caractère en deux mots ; mot : ce qu'il dirait
export const PERSONNAGES = {
  renard: { nom: 'Goupil', espece: 'renard', trait: 'malin comme pas deux', mot: 'Je le savais avant la question.', c: '#F47A20' },
  hibou: { nom: 'Professeur Hou', espece: 'hibou', trait: 'savant et distrait', mot: 'Élémentaire. Enfin, je crois.', c: '#7B4173' },
  chat: { nom: 'Mirza', espece: 'chat', trait: 'royalement blasé', mot: 'Réveille-moi au podium.', c: '#FBC62B' },
  robot: { nom: 'Boulon', espece: 'robot', trait: 'logique, mais buggé', mot: 'Calcul en cours. Bip. Bzzt.', c: '#3DB9B7' },
  grenouille: { nom: 'Croâ', espece: 'grenouille', trait: 'incapable de tenir en place', mot: 'On y va ? On y va ? On y va ?', c: '#7ADD9E' },
  fantome: { nom: 'Bouh', espece: 'fantôme', trait: 'farceur trouillard', mot: 'Bouh ! Pardon, je me suis fait peur.', c: '#CFC4F5' },
  dragon: { nom: 'Braise', espece: 'dragon', trait: 'fanfaron au grand cœur', mot: 'Admirez. J’ai dit : admirez.', c: '#D22D5D' },
  pieuvre: { nom: 'Octavie', espece: 'pieuvre', trait: 'fait huit choses à la fois', mot: 'Une seconde, j’ai les mains prises.', c: '#FF7FB2' },
  pingouin: { nom: 'Amédée', espece: 'pingouin', trait: 'cérémonieux et maladroit', mot: 'Mes hommages. Oups.', c: '#25335E' },
  axolotl: { nom: 'Lotl', espece: 'axolotl', trait: 'émerveillé par tout', mot: 'Oh ! Une question ! J’adore !', c: '#FF928A' },
  monstre: { nom: 'Broum', espece: 'monstre poilu', trait: 'gros rire, gros câlins', mot: 'HA ! HA ! HA ! Encore !', c: '#7A4394' },
  ours: { nom: 'Marcel', espece: 'ours', trait: 'gourmand et pas pressé', mot: 'On répond d’abord ou on mange ?', c: '#7E4C2C' },
  lapin: { nom: 'Zébulon', espece: 'lapin', trait: 'monté sur ressorts', mot: 'Hein ? Quoi ? Où ? Qui ?', c: '#F4D8A8' },
  licorne: { nom: 'Paillette', espece: 'licorne', trait: 'star jusqu’au bout des sabots', mot: 'Mon bon profil, s’il te plaît.', c: '#C6B0F0' },
  alien: { nom: 'Blip', espece: 'extraterrestre', trait: 'perplexe devant les humains', mot: 'Vos questions sont… étranges.', c: '#5CD699' },
  frites: { nom: 'Fritje', espece: 'cornet de frites', trait: 'zwanzeur de Bruxelles', mot: 'Facile ? Non, peut-être !', c: '#E5344E' },
  nuage: { nom: 'Drache', espece: 'nuage', trait: 'poète mélancolique', mot: 'Il pleut dans mon cœur. Et sur mes pieds.', c: '#A9DAF5' },
  requin: { nom: 'Croc', espece: 'requin', trait: 'faux dur, vrai tendre', mot: 'Même pas peur. Tu me tiens la nageoire ?', c: '#2F70E0' },
  paresseux: { nom: 'Tantôt', espece: 'paresseux', trait: 'au ralenti, toujours', mot: 'Je réponds… tantôt.', c: '#CBB098' },
  champignon: { nom: 'Pleurote', espece: 'champignon', trait: 'zen et moelleux', mot: 'Respire. La réponse va pousser.', c: '#DB2B52' },
  abeille: { nom: 'Bzzette', espece: 'abeille', trait: 'débordée, mais ravie', mot: 'Pas le temps ! Si ! Non ! Vite !', c: '#FDC62A' },
  yeti: { nom: 'Kouglof', espece: 'yéti', trait: 'géant affreusement timide', mot: 'Ne me regardez pas tous en même temps.', c: '#A4CCEC' },
  cactus: { nom: 'Piquette', espece: 'cactus', trait: 'ronchon au cœur tendre', mot: 'Câlin ? Approche un peu, pour voir.', c: '#4FBC8A' },
  gaufre: { nom: 'Lîdje', espece: 'gaufre de Liège', trait: 'optimiste perlée de sucre', mot: 'Tout va croustiller !', c: '#F9A13C' },
  tortue: { nom: 'Turbo', espece: 'tortue', trait: 'se croit très rapide', mot: 'Trop tard, j’ai déjà fini. Presque.', c: '#66D1A1' },
  koala: { nom: 'Kali', espece: 'koala', trait: 'pot de colle affectueux', mot: 'Je peux m’accrocher à toi ?', c: '#9BA3B8' },
  cochon: { nom: 'Truffe', espece: 'cochon', trait: 'rit trop fort, toujours', mot: 'Groin ! Pardon. Groin groin !', c: '#FF9EC4' },
  // ---- nouveaux, dans le même style ----
  chou: { nom: 'Choupette', espece: 'chou de Bruxelles', trait: 'minuscule et très fière', mot: 'Petite ? Non. Concentrée.', c: '#8FD062', neuf: true },
  moule: { nom: 'Moulette', espece: 'moule', trait: 'commère qui claque du bec', mot: 'Tu connais pas la dernière ?', c: '#4450A0', neuf: true },
  praline: { nom: 'Baron Praliné', espece: 'praline', trait: 'raffinement fondant', mot: 'Je fonds, mais avec élégance.', c: '#A2603A', neuf: true },
};

export const LISTES = {
  tete: ['couronne', 'casquette', 'bonnet', 'sorcier', 'beret', 'chantier', 'pirate', 'viking', 'hautdeforme', 'melon', 'cornet'],
  yeux: ['rondes', 'soleil', 'monocle', 'heros', 'troisd', 'coeurs', 'plongee', 'scotch', 'etoiles', 'hypnose'],
  visage: ['moustache', 'barbe', 'clown', 'vampire', 'sucette', 'bulle', 'pipe', 'bandana', 'joues', 'pomme'],
  cou: ['noeud', 'cravate', 'echarpe', 'perles', 'medaille', 'fleurs', 'eclair', 'pointes', 'marin', 'gaufrettes'],
  main: ['trophee', 'micro', 'baguette', 'livre', 'tasse', 'ballon', 'drapeau', 'parapluie', 'glace', 'casserole', 'poulet'],
  aura: ['etoiles', 'eclairs', 'coeurs', 'confettis', 'flammes', 'flocons', 'arcenciel', 'lauriers', 'cape', 'drache'],
};
export const NOUVEAUX = { tete: ['melon', 'cornet'], yeux: ['hypnose'], visage: ['pomme'], cou: ['gaufrettes'], main: ['casserole', 'poulet'], aura: ['drache'] };

// Une fiche venue du réseau n'est jamais crue sur parole : on ne garde que ce qui existe.
export function valider(f) {
  const r = { p: Object.hasOwn(PERSONNAGES, f?.p) ? f.p : 'renard' };
  for (const { id } of EMPLACEMENTS) r[id] = LISTES[id].includes(f?.[id]) ? f[id] : '';
  return r;
}
const un = (l) => l[Math.floor(Math.random() * l.length)];
// Au hasard, mais portable : deux à quatre accessoires, pas une avalanche.
export function hasard(p = un(Object.keys(PERSONNAGES))) {
  const r = { p }, melange = EMPLACEMENTS.map((e) => e.id).sort(() => Math.random() - 0.5), n = 2 + Math.floor(Math.random() * 3);
  for (const id of melange) r[id] = '';
  for (const id of melange.slice(0, n)) r[id] = un(LISTES[id]);
  return valider(r);
}
