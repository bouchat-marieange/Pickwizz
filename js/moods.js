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
