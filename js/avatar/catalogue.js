// Qui est qui : l'identité des personnages et la liste des accessoires.
// Ce fichier ne contient que des données (pas de 3D), pour que les règles et les tests puissent le lire partout.
import { ROBES } from './robes.js';
import { MOODS } from '../moods.js';
import { EQUIPES, MOTIFS_SPORT, SPORT, COURS, COMPLETS, deSport, colorable } from './equipes.js';
export { ROBES, EQUIPES, MOTIFS_SPORT, SPORT, COURS, COMPLETS, deSport, colorable };
// Remplis par les packs (js/packs/charger.js) : choix supplémentaires d'un personnage, et accessoires qui lui sont réservés
export const TRAITS = {}, PROPRES = {};
export const DEPARTS = {}; // les humains déjà costumés (packs par discipline) : leur fiche de départ, que l’on peut ensuite changer
export const listeDe = (p, e) => (PROPRES[p]?.[e]?.length ? [...PROPRES[p][e], ...LISTES[e]] : LISTES[e]);
// Tout ce que ce personnage peut porter : sa liste habituelle, puis le vestiaire de sport
export const toutDe = (p, e) => [...new Set([...listeDe(p, e), ...(SPORT[e] || []), ...(COURS[e] || [])])];
export const habillable = (p) => !PERSONNAGES[p]?.fini; // les personnages des packs arrivent tout faits : ni accessoire ni vêtement à choisir
export const EMPLACEMENTS = [
  { id: 'habit', nom: 'Vêtement' }, { id: 'bas', nom: 'Pantalon ou jupe' }, { id: 'pieds', nom: 'Chaussures' }, { id: 'tete', nom: 'Chapeau' }, { id: 'yeux', nom: 'Lunettes' },
  { id: 'visage', nom: 'Visage' }, { id: 'cou', nom: 'Cou' }, { id: 'main', nom: 'Dans la main' }, { id: 'aura', nom: 'Autour' },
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
  chou: { nom: 'Choupette', espece: 'chou de Bruxelles', trait: 'minuscule et très fière', mot: 'Petite ? Non. Concentrée.', c: '#8FD062' },
  moule: { nom: 'Moulette', espece: 'moule', trait: 'commère qui claque du bec', mot: 'Tu connais pas la dernière ?', c: '#4450A0' },
  praline: { nom: 'Baron Praliné', espece: 'praline', trait: 'raffinement fondant', mot: 'Je fonds, mais avec élégance.', c: '#A2603A' },
  // ---- la grande fournée : bêtes, dinosaures, bande de la nuit, légendes ----
  capibara: { nom: 'Zénon', espece: 'capibara', trait: 'calme olympien', mot: 'Tout va bien. Tout va toujours bien.', c: '#A9743F' },
  perroquet: { nom: 'Coco', espece: 'perroquet', trait: 'répète tout, surtout les bêtises', mot: 'Bonne réponse ! Bonne réponse ! Crrr.', c: '#D8262E' },
  chameau: { nom: 'Bosco', espece: 'chameau', trait: 'hautain, mâche en permanence', mot: 'J’ai deux bosses et zéro patience.', c: '#C99A5B' },
  bichon: { nom: 'Biscotte', espece: 'bichon havanais', trait: 'boule de poils survoltée', mot: 'Tu joues ? Tu joues ? Dis, tu joues ?', c: '#26242E' },
  gecko: { nom: 'Zigzag', espece: 'gecko', trait: 'curieux, colle à tout', mot: 'Attends, je regarde ça du plafond.', c: '#7BC043' },
  cerf: { nom: 'Sylvain', espece: 'cerf', trait: 'noble et sur le qui-vive', mot: 'Chut. Une question approche.', c: '#9A623A' },
  loup: { nom: 'Hurlu', espece: 'loup', trait: 'chanteur solitaire, cœur de meute', mot: 'Aouuuh ! Pardon, c’est la lune.', c: '#7F8896' },
  orque: { nom: 'Tempête', espece: 'orque', trait: 'puissance tranquille', mot: 'Je ne plonge que dans les bonnes réponses.', c: '#20232F' },
  dauphin: { nom: 'Écume', espece: 'dauphin', trait: 'joueur et trop doué', mot: 'Trop facile ! Regarde, sans les nageoires !', c: '#6E90BC' },
  baleine: { nom: 'Berthe', espece: 'baleine', trait: 'douce géante qui chantonne', mot: 'Prends ton souffle. Un grand.', c: '#3E6C9E' },
  poisson: { nom: 'Bubulle', espece: 'poisson', trait: 'trois secondes de mémoire', mot: 'C’était quoi, la question ?', c: '#F2742B' },
  trex: { nom: 'Rex', espece: 'tyrannosaure', trait: 'terrible, sauf les bras', mot: 'Je lèverais bien la main…', c: '#6F8C3C' },
  tricera: { nom: 'Trixie', espece: 'tricératops', trait: 'fonceuse au grand cœur', mot: 'Je réponds d’abord, je freine après.', c: '#8E8A72' },
  diplo: { nom: 'Gratte-Ciel', espece: 'diplodocus', trait: 'rêveur, la tête dans les nuages', mot: 'D’ici, je vois déjà la réponse.', c: '#7C93A6' },
  stego: { nom: 'Plaquette', espece: 'stégosaure', trait: 'lente à la détente, très gentille', mot: 'Ah oui ! La question d’avant !', c: '#B07D3E' },
  ptero: { nom: 'Rase-Mottes', espece: 'ptérosaure', trait: 'casse-cou en rase-mottes', mot: 'Atterrir ? Pour quoi faire ?', c: '#B5654A' },
  punk: { nom: 'Rata', espece: 'rat punk', trait: 'rebelle au grand cœur', mot: 'Pas de chrono ! Bon, d’accord.', c: '#F0257E' },
  gothique: { nom: 'Nocturne', espece: 'chauve-souris gothique', trait: 'élégance sombre et soupirs', mot: 'La réponse est… le néant. Ou la B.', c: '#3A3247' },
  grunge: { nom: 'Larsen', espece: 'raton laveur grunge', trait: 'blasé, guitare désaccordée', mot: 'Ouais. Bof. La C, je crois.', c: '#A8322E' },
  zombie: { nom: 'Gérard', espece: 'zombie', trait: 'affamé, un peu décousu', mot: 'Des cerveaux… et des points bonus.', c: '#93B67E' },
  momie: { nom: 'Bandelette', espece: 'momie', trait: 'réveillée après 3 000 ans', mot: 'On est encore mardi ?', c: '#E8DCBE' },
  squelette: { nom: 'Osso', espece: 'squelette', trait: 'la vie de la fête', mot: 'Je suis mort de rire.', c: '#F3ECDC' },
  diable: { nom: 'Pimentin', espece: 'diablotin', trait: 'tentateur de pacotille', mot: 'Copie sur moi. Allez, juste une fois.', c: '#C5281F' },
  cyclope: { nom: 'Monocle', espece: 'cyclope', trait: 'costaud qui louche sur tout', mot: 'J’ai l’œil. Un seul, mais bon.', c: '#5C93A3' },
  minotaure: { nom: 'Dédale', espece: 'minotaure', trait: 'fort comme un bœuf, perdu partout', mot: 'C’est par où, la sortie ?', c: '#6C4028' },
  phenix: { nom: 'Flambard', espece: 'phénix', trait: 'renaît à chaque erreur', mot: 'Raté ? Je brûle et je recommence.', c: '#E3421B' },
  gorgone: { nom: 'Sérénisse', espece: 'gorgone', trait: 'regard pétrifiant, brushing vivant', mot: 'Regarde-moi bien. Ou plutôt, non.', c: '#2F7D4A' },
};

export const LISTES = {
  habit: ['mariniere', 'capuche', 'noel', 'cuir', 'jean', 'smoking', 'hawai', 'carreaux', 'pois', 'dentelle', 'tutu', 'peignoir', 'foot', 'survetement', 'cire', 'doudoune', 'heros', 'astro', 'armure', 'labo', 'gilet', 'pyjama', 'os', 'bagnard'],
  bas: ['jean', 'retrousse', 'pattes', 'noir', 'beige', 'pinces', 'velours', 'large', 'carreaux', 'ecossais', 'wax', 'cargo', 'jogging', 'legging', 'cuir', 'short', 'salocourte', 'bermuda', 'bermudafleurs', 'bouffant', 'jupe', 'mini', 'jupejean', 'volants', 'crayon', 'longue', 'tutu', 'kilt'],
  pieds: ['baskets', 'toile', 'lumineuses', 'richelieu', 'derby', 'mocassins', 'chelsea', 'bottes', 'bottesjaunes', 'cavalieres', 'rangers', 'chantier', 'santiags', 'escarpins', 'talons', 'talonsnoirs', 'babies', 'ballerines', 'sandalestalon', 'sandales', 'espadrilles', 'claquettes', 'chaussons', 'charentaises', 'chaussettes', 'sabots', 'sabotscuir', 'tongs', 'palmes', 'clown', 'roulettes', 'glace', 'lunaires', 'ressorts'],
  tete: ['couronne', 'casquette', 'bonnet', 'sorcier', 'beret', 'chantier', 'pirate', 'viking', 'hautdeforme', 'melon', 'cornet',
    'casque', 'iroquois', 'cornes', 'noel', 'renne', 'lapin', 'cowboy', 'paille', 'toque', 'fete', 'diplome', 'helice', 'hache', 'fleurs', 'scaphandre'],
  yeux: ['rondes', 'soleil', 'monocle', 'heros', 'troisd', 'coeurs', 'plongee', 'scotch', 'etoiles', 'hypnose',
    'vr', 'cacheoeil', 'ski', 'pixels', 'venitien', 'steampunk', 'loupes'],
  visage: ['moustache', 'barbe', 'clown', 'vampire', 'bulle', 'pipe', 'bandana', 'joues', 'pomme',
    'piercing', 'corbeau', 'guerrier', 'rose', 'langue', 'groin', 'perenoel'],
  cou: ['noeud', 'cravate', 'echarpe', 'perles', 'medaille', 'fleurs', 'eclair', 'pointes', 'marin', 'gaufrettes',
    'chaine', 'croix', 'fraise', 'guirlande', 'boa', 'bouee', 'cloche', 'photo'],
  main: ['sucette', 'trophee', 'micro', 'baguette', 'livre', 'tasse', 'ballon', 'drapeau', 'parapluie', 'glace', 'casserole', 'poulet',
    'surf', 'bouquins', 'burger', 'guitare', 'cadeau', 'gsm', 'skate', 'ballons', 'popcorn', 'clap', 'manette', 'pizza', 'sabre', 'marteau', 'trident', 'citrouille', 'sucredorge', 'oeuf', 'vhs', 'radio', 'epee', 'loupe', 'canard', 'bouquet', 'bombe'],
  aura: ['etoiles', 'eclairs', 'coeurs', 'confettis', 'flammes', 'flocons', 'arcenciel', 'lauriers', 'cape', 'drache',
    'anges', 'demons', 'bulles', 'notes', 'chauvesouris', 'cranes', 'feuilles', 'papillons', 'planetes', 'neige', 'fantomes', 'points', 'idee', 'colere', 'sueur', 'haha', 'bravo', 'trefles', 'engrenages', 'tournis', 'brise', 'dodo', 'peur', 'beurk', 'dollars', 'soleil'],
};
// Comment les personnages sont rangés dans l'éditeur
export const FAMILLES = [
  { id: 'poils', nom: 'Poils et pattes', c: '#C97A3A', ids: ['renard', 'chat', 'bichon', 'ours', 'lapin', 'koala', 'loup', 'cerf', 'capibara', 'chameau', 'cochon', 'paresseux'] },
  { id: 'plumes', nom: 'Plumes, écailles et petites bêtes', c: '#6BBF4B', ids: ['hibou', 'perroquet', 'pingouin', 'grenouille', 'gecko', 'tortue', 'abeille', 'axolotl'] },
  { id: 'mer', nom: 'Sous l’eau', c: '#2F8FCB', ids: ['orque', 'dauphin', 'baleine', 'requin', 'poisson', 'pieuvre', 'moule'] },
  { id: 'dinos', nom: 'Dinosaures', c: '#5E8C3A', ids: ['trex', 'tricera', 'diplo', 'stego', 'ptero'] },
  { id: 'rebelles', nom: 'Rebelles et monstres', c: '#7A4394', ids: ['punk', 'gothique', 'grunge', 'zombie', 'squelette', 'momie', 'diable', 'fantome', 'monstre'] },
  { id: 'legendes', nom: 'Légendes', c: '#D22D5D', ids: ['dragon', 'licorne', 'phenix', 'yeti', 'minotaure', 'cyclope', 'gorgone', 'alien', 'robot'] },
  { id: 'choses', nom: 'Drôles de choses', c: '#F2B84B', ids: ['frites', 'gaufre', 'praline', 'chou', 'champignon', 'cactus', 'nuage'] },
];

// Une fiche venue du réseau n'est jamais crue sur parole : on ne garde que ce qui existe.
// « tout » : sur la vignette d'un quiz, même un personnage de pack se déguise.
export function valider(f, tout = false) {
  const r = { p: Object.hasOwn(PERSONNAGES, f?.p) ? f.p : 'renard' }; if (f?.visage === 'sucette' && !f.main) f = { ...f, main: 'sucette' }; // les anciens avatars l'avaient à la bouche
  const libre = tout || habillable(r.p); for (const { id } of EMPLACEMENTS) r[id] = libre && toutDe(r.p, id).includes(f?.[id]) ? f[id] : '';
  for (const t of TRAITS[r.p] || []) r[t.id] = t.choix.some((x) => x.id === f?.[t.id]) ? f[t.id] : DEPARTS[r.p]?.[t.id] ?? t.choix[0].id;
  if (TRAITS[r.p]?.length && !r.bas) r.bas = DEPARTS[r.p]?.bas || 'jean'; // l’humain ne sort pas sans pantalon
  const robes = ROBES[r.p] || []; r.robe = (robes.find((x) => x.id === f?.robe) || robes[0])?.id || '';
  if (libre) { if (Object.hasOwn(EQUIPES, f?.equipe ?? '')) r.equipe = f.equipe; if (Object.hasOwn(MOTIFS_SPORT, f?.motif ?? '')) r.motif = f.motif; if (/^(\d{1,2}|non)$/.test(f?.numero ?? '')) r.numero = `${f.numero}`; } // les couleurs du vestiaire, si on les a choisies
  return r;
}
// La vedette d'une affiche : son costume, sans restriction, et sa pose { mood, cadre, place, angle }
export const POSES = { cadre: ['visage', 'buste', 'pied'], place: ['gauche', 'centre', 'droite'] };
export function vedetteSure(f) {
  const r = valider(f, true), p = f?.pose, q = {}; if (p && typeof p === 'object') { if (Object.hasOwn(MOODS, p.mood || '')) q.mood = p.mood; for (const [k, l] of Object.entries(POSES)) if (l.includes(p[k])) q[k] = p[k]; if (Number.isFinite(p.angle)) q.angle = Math.max(-60, Math.min(60, Math.round(p.angle))); }
  return Object.keys(q).length ? { ...r, pose: q } : r;
}
const un = (l) => l[Math.floor(Math.random() * l.length)];
// Le personnage de départ : une couleur, et rien d'autre. Chacun ajoute ce qui lui plaît, sans rien devoir enlever.
const vivants = () => Object.keys(PERSONNAGES).filter((p) => !PERSONNAGES[p].pion); // un pion ne se tire pas au sort : on le choisit, ou le décor le propose
export function simple(p = un(vivants())) {
  if (DEPARTS[p]) return valider({ p, ...DEPARTS[p] }); // déjà en tenue
  const r = { p, robe: un(ROBES[p] || [{ id: '' }]).id }; for (const t of TRAITS[p] || []) r[t.id] = t.choix[0].id === '' ? '' : un(t.choix).id; if (TRAITS[p]?.length) r.bas = un(LISTES.bas);
  return valider(r);
}
// Le dé : deux à quatre accessoires, pas une avalanche, et une fois sur trois quelque chose autour. « ouvert » écarte ce qui reste à gagner.
// « ici » : les tenues du lieu (tenues-lieu.js). Là, deux tiers des trouvailles viennent du vestiaire, avec des couleurs au hasard.
export function hasard(p = un(vivants()), ouvert = () => true, ici = null) {
  const sport = (id) => (ici?.[id] || []).filter((v) => toutDe(p, id).includes(v) && ouvert(`${id}:${v}`)), habitue = (id) => listeDe(p, id).filter((v) => ouvert(`${id}:${v}`));
  const r = simple(p), n = DEPARTS[p] ? 1 + Math.floor(Math.random() * 2) : 2 + Math.floor(Math.random() * 3), libres = (id) => { const s = sport(id); return s.length && Math.random() < 0.67 ? s : habitue(id); };
  if (ici && habillable(p)) { r.equipe = un(Object.keys(EQUIPES)); r.motif = un(Object.keys(MOTIFS_SPORT)); r.numero = `${1 + Math.floor(Math.random() * 99)}`; }
  const places = EMPLACEMENTS.map((e) => e.id).filter((id) => id !== 'aura' && habitue(id).length).sort(() => Math.random() - 0.5); for (const id of places.slice(0, n)) r[id] = un(libres(id));
  if (r.bas && COMPLETS.has(r.habit) && !TRAITS[p]) { r.bas = ''; if (places[n]) r[places[n]] = un(libres(places[n])); } // la tenue couvre déjà les jambes : on met autre chose à la place
  if (Math.random() < 1 / 3) r.aura = un(habitue('aura'));
  if (DEPARTS[p]) { r.robe = un(ROBES[p]).id; for (const k of ['coupe', 'cheveux', 'regard']) r[k] = un(TRAITS[p].find((t) => t.id === k).choix).id; return valider(r); } // le rôle reste, la tête change
  for (const t of TRAITS[p] || []) if (t.choix[0].id === '' && Math.random() > 0.62) r[t.id] = un(t.choix).id; // barbe, fard et particularités : un peu, pas toujours
  return valider(r);
}
