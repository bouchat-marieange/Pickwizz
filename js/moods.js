// Les moods : une humeur envoyée depuis le GSM. Des éléments apparaissent autour du personnage et il joue l'émotion.
// Que des données (pas de 3D), pour que les règles, les robots et les tests puissent le lire partout.
// a : éléments autour (voir ACCESSOIRES.aura) ; cri : ton du cri ; vu : le personnage de la vignette.
// Les gestes sont dans avatar/humeurs.js, sous le même nom.
export const MOODS = {
  joie: { nom: 'Joie', a: 'soleil', cri: 'content', vu: { p: 'bichon' } },
  rire: { nom: 'Fou rire', a: 'haha', cri: 'rire', vu: { p: 'squelette' } },
  amour: { nom: 'Amour', a: 'coeurs', cri: 'content', vu: { p: 'capibara' } },
  bravo: { nom: 'Bravo', a: 'bravo', cri: 'content', vu: { p: 'pingouin' } },
  fete: { nom: 'La fête', a: 'confettis', cri: 'content', vu: { p: 'perroquet' } },
  idee: { nom: 'Une idée !', a: 'idee', cri: 'surpris', vu: { p: 'hibou' } },
  question: { nom: 'Pas compris', a: 'points', cri: 'surpris', vu: { p: 'poisson' } },
  reflexion: { nom: 'Ça tourne', a: 'engrenages', vu: { p: 'robot' } },
  surprise: { nom: 'Surprise', a: 'eclairs', cri: 'surpris', vu: { p: 'axolotl' } },
  stress: { nom: 'Le stress', a: 'sueur', cri: 'surpris', vu: { p: 'cochon' } },
  peur: { nom: 'La frousse', a: 'peur', cri: 'surpris', vu: { p: 'chat', robe: 'noir' } },
  colere: { nom: 'Colère', a: 'colere', cri: 'appel', vu: { p: 'dragon', robe: 'rouge' } },
  tristesse: { nom: 'Tristesse', a: 'drache', cri: 'triste', vu: { p: 'koala' } },
  brise: { nom: 'Cœur brisé', a: 'brise', cri: 'triste', vu: { p: 'gothique' } },
  degout: { nom: 'Beurk', a: 'beurk', cri: 'triste', vu: { p: 'grenouille' } },
  sommeil: { nom: 'Gros dodo', a: 'dodo', vu: { p: 'paresseux' } },
  tournis: { nom: 'Le tournis', a: 'tournis', cri: 'triste', vu: { p: 'cyclope' } },
  fierte: { nom: 'Fierté', a: 'etoiles', cri: 'appel', vu: { p: 'phenix' } },
  musique: { nom: 'En musique', a: 'notes', cri: 'content', vu: { p: 'loup' } },
  chance: { nom: 'Porte-bonheur', a: 'trefles', cri: 'content', vu: { p: 'lapin' } },
  jackpot: { nom: 'Jackpot', a: 'dollars', cri: 'content', vu: { p: 'renard' } },
  zen: { nom: 'Zen', a: 'bulles', vu: { p: 'tortue' } },
  lune: { nom: 'Dans la lune', a: 'planetes', vu: { p: 'alien' } },
  papillons: { nom: 'Papillons', a: 'papillons', cri: 'content', vu: { p: 'licorne' } },
  froid: { nom: 'Glagla', a: 'neige', cri: 'triste', vu: { p: 'chameau' } },
  chaud: { nom: 'Canicule', a: 'flammes', cri: 'triste', vu: { p: 'yeti' } },
  honte: { nom: 'Mort de honte', a: 'cranes', cri: 'triste', vu: { p: 'requin' } },
  bouh: { nom: 'Bouh !', a: 'fantomes', cri: 'appel', vu: { p: 'fantome' } },
};
export const HUMEUR = 3.6; // secondes

// ================= super moods =================
// De vraies petites scènes, à débloquer : chacune a son défi. Elles n'apparaissent que sur le GSM de la personne qui les a gagnées.
// d : secondes ; coup : ce que la scène fait aux autres personnages (voir Piste.coup). Les gestes sont dans avatar/supermoods.js, sous le même nom.
const bonnes = (n) => ({ t: n > 1 ? `Trouve ${n} bonnes réponses` : 'Trouve une première bonne réponse', si: (j) => j.bonnes >= n });
const suite = (n) => ({ t: `Enchaîne ${n} bonnes réponses`, si: (j) => j.serie >= n });
const points = (n) => ({ t: `Dépasse ${n.toLocaleString('fr-BE')} points`, si: (j) => j.score > n });
const juste = (f) => (j, c) => j.part === 1 && f(j, c);
// si(joueur, contexte) : contexte = { q, justes (les bonnes réponses, la plus rapide d'abord), n, duree, fin }
export const SUPERS = {
  lotus: { nom: 'Lévitation', d: 5, vu: { p: 'tortue' }, defi: bonnes(1) },
  moonwalk: { nom: 'Moonwalk', d: 5, cri: 'content', vu: { p: 'pingouin' }, defi: bonnes(2) },
  ninja: { nom: 'Ninja', d: 5, vu: { p: 'renard' }, defi: bonnes(3) },
  teleport: { nom: 'Téléportation', d: 4.8, vu: { p: 'alien' }, defi: bonnes(4) },
  agent: { nom: 'Détective chic', d: 5, vu: { p: 'loup' }, defi: bonnes(5) },
  biolum: { nom: 'Bioluminescence', d: 5.4, vu: { p: 'axolotl' }, defi: bonnes(6) },
  heros: { nom: 'Super-héros', d: 5, cri: 'content', vu: { p: 'cochon' }, defi: bonnes(8) },
  dab: { nom: 'Dab', d: 3.6, cri: 'content', vu: { p: 'lapin' }, defi: suite(2) },
  combustion: { nom: 'Combustion spontanée', d: 5.2, vu: { p: 'phenix' }, defi: suite(3) },
  sabre: { nom: 'Bâton fluo', d: 5, vu: { p: 'robot' }, defi: suite(4) },
  attaque: { nom: 'Attaque fracassante', d: 5.4, coup: 'souffler', cri: 'appel', vu: { p: 'chat' }, defi: suite(5) },
  fusee: { nom: 'Décollage', d: 5.6, vu: { p: 'ours' }, defi: suite(7) },
  eclair: { nom: 'Sprint final', d: 4.6, cri: 'content', vu: { p: 'capibara' }, defi: { t: 'Réponds juste en moins de 4 secondes', si: juste((j) => j.delai < 4000) } },
  jul: { nom: 'Peace à l’envers', d: 4.2, cri: 'content', vu: { p: 'grenouille' }, defi: { t: 'Réponds juste en moins de 4 secondes, trois fois', si: (j) => j.eclairs >= 3 } },
  epee: { nom: 'L’épée légendaire', d: 5, cri: 'appel', vu: { p: 'dragon' }, defi: { t: 'Sois la personne la plus rapide à trouver', si: juste((j, c) => c.justes[0] === j) } },
  siuuu: { nom: 'But !', d: 4.4, coup: 'trembler', cri: 'appel', vu: { p: 'koala' }, defi: { t: 'Sois la personne la plus rapide, deux fois', si: (j) => j.premiers >= 2 } },
  panique: { nom: 'Panique totale', d: 4.6, cri: 'surpris', vu: { p: 'poisson' }, defi: { t: 'Réponds juste dans les 5 dernières secondes', si: juste((j, c) => j.delai > c.duree - 5000) } },
  geant: { nom: 'Taille géante', d: 5, coup: 'trembler', cri: 'appel', vu: { p: 'yeti' }, defi: { t: 'Prends la tête du classement', si: (j) => j.rang === 1 && j.score > 0 } },
  snob: { nom: 'Grand dédain', d: 4.6, vu: { p: 'licorne' }, defi: { t: 'Garde la tête trois questions de suite', si: (j) => j.regne >= 3 } },
  duckwalk: { nom: 'Pas du canard', d: 5, cri: 'content', vu: { p: 'perroquet' }, defi: { t: 'Gagne trois places d’un coup', si: (j) => j.avant && j.avant - j.rang >= 3 } },
  robotique: { nom: 'Danse du robot', d: 4.8, vu: { p: 'cyclope' }, defi: { t: 'Sois la seule personne à trouver', si: juste((j, c) => c.justes.length === 1 && c.n > 2) } },
  twist: { nom: 'Le grand twist', d: 5, cri: 'content', vu: { p: 'gothique' }, defi: { t: 'Trouve à deux, quand personne d’autre ne sait', si: juste((j, c) => c.justes.length === 2 && c.n > 3) } },
  floss: { nom: 'Le floss', d: 4.4, cri: 'content', vu: { p: 'hibou' }, defi: { t: 'Remets une liste dans le bon ordre', si: juste((j, c) => c.q.type === 'ordre') } },
  goinfre: { nom: 'Grosse fringale', d: 5.2, vu: { p: 'paresseux' }, defi: { t: 'Trouve toutes les réponses d’une question à plusieurs réponses', si: juste((j, c) => c.q.type === 'multi') } },
  disco: { nom: 'Boule à facettes', d: 5.2, cri: 'content', vu: { p: 'bichon' }, defi: { t: 'Réponds juste à une question à points doublés', si: juste((j, c) => c.q.x === 2) } },
  cornes: { nom: 'Cornes du rock', d: 4.4, cri: 'appel', vu: { p: 'squelette' }, defi: points(3000) },
  toupie: { nom: 'Toupie sur la tête', d: 4.8, cri: 'content', vu: { p: 'pieuvre' }, defi: points(6000) },
  popcorn: { nom: 'Pop-corn', d: 5, vu: { p: 'chameau' }, defi: { t: 'Donne ton avis à un sondage', si: (j, c) => c.q.type === 'sondage' && !!j.rep } },
  vapeur: { nom: 'Fumée par les oreilles', d: 4.6, vu: { p: 'requin' }, defi: { t: 'Trouve juste après une erreur', si: juste((j) => j.rebond) } },
  consterne: { nom: 'Consternation', d: 3.8, cri: 'triste', vu: { p: 'fantome' }, defi: { t: 'Trouve une partie des bonnes réponses', si: (j) => j.part > 0 && j.part < 1 } },
  mini: { nom: 'Tout petit', d: 4.8, cri: 'surpris', vu: { p: 'praline' }, defi: { t: 'Rate une question, ça arrive à tout le monde', si: (j) => j.part === 0 } },
  flaque: { nom: 'Je me liquéfie', d: 5, cri: 'triste', vu: { p: 'cactus' }, defi: { t: 'Rate deux questions de suite', si: (j) => j.rates >= 2 } },
  couette: { nom: 'Sous la couette', d: 5.6, vu: { p: 'monstre' }, defi: { t: 'Porte la lanterne rouge du classement', si: (j, c) => c.n > 3 && j.rang === c.n } },
  micro: { nom: 'Micro lâché', d: 4.6, cri: 'content', vu: { p: 'gecko' }, defi: { t: 'Monte sur le podium à la fin', si: (j, c) => c.fin && j.rang <= 3 } },
  barbare: { nom: 'Mode barbare', d: 5.4, coup: 'ecraser', cri: 'appel', vu: { p: 'minotaure' }, defi: { t: 'Gagne la partie', si: (j, c) => c.fin && j.rang === 1 } },
};
// Les moods favoris : cinq au plus, rangés dans l'ordre où on les a choisis, et toujours en tête de liste
export const MAX_FAVORIS = 5, enTete = (ids, aimes) => [...aimes.filter((x) => ids.includes(x)), ...ids.filter((x) => !aimes.includes(x))];
export const lireFavoris = (l) => [...new Set(Array.isArray(l) ? l : [])].filter((x) => typeof x === 'string' && (Object.hasOwn(MOODS, x) || Object.hasOwn(SUPERS, x))).slice(0, MAX_FAVORIS);
export const basculerFavori = (aimes, id) => (aimes.includes(id) ? aimes.filter((x) => x !== id) : aimes.length < MAX_FAVORIS ? [...aimes, id] : null); // null : c'est complet
export const superDe = (x) => (x.startsWith('mood:') && Object.hasOwn(SUPERS, x.slice(5)) ? SUPERS[x.slice(5)] : null);
