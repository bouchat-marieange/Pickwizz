// Les lieux du jeu, en données pures : l'interface et les tests peuvent lire ce fichier sans charger la 3D.
// nom : dans le panneau de choix ; phrase : une ligne d'ambiance ; c : couleur dominante (bordure, pastille)
export const NOMS_DECORS = {
  chapiteau: { nom: 'Chapiteau', phrase: 'La grande piste, ses tambours et son public', c: '#E8384F' },
  noel: { nom: 'Noël au chalet', phrase: 'Neige à la fenêtre et feu dans la cheminée', c: '#C62F3B' },
  paques: { nom: 'Jardin de Pâques', phrase: 'Les cloches reviennent de Rome, les œufs éclosent', c: '#7CC96B' },
  halloween: { nom: 'Halloween', phrase: 'Un manoir, une grosse lune et des citrouilles rieuses', c: '#F08A24' },
  anniversaire: { nom: 'Anniversaire', phrase: 'Ballons, guirlandes et gâteau à étages', c: '#F06AB5' },
  comedy: { nom: 'Comedy club', phrase: 'Un mur de briques, un micro et des néons', c: '#D9552F' },
  cinema: { nom: 'Cinéma', phrase: 'Pop-corn, bobines et faisceau du projecteur', c: '#B3202E' },
  theatre: { nom: 'Théâtre', phrase: 'Dorures, loges et rideau à l’italienne', c: '#C99A3A' },
  salon: { nom: 'Salon', phrase: 'Il drache dehors, le chat dort, le pouf attend', c: '#5E9C86' },
  bar: { nom: 'Estaminet', phrase: 'Zinc, miroirs et limonades de toutes les couleurs', c: '#9A5B2C' },
  videoclub: { nom: 'Vidéo-club 1986', phrase: 'Néons, cassettes et télés à gros tube', c: '#C03BD6' },
  plage: { nom: 'Digue d’Ostende', phrase: 'Cabines, cuistax, mouettes et châteaux de sable', c: '#2FA8D5' },
  jungle: { nom: 'Jungle préhistorique', phrase: 'Un volcan qui fume et des dinosaures au loin', c: '#2E8B4F' },
  espace: { nom: 'Espace', phrase: 'Planètes, étoiles filantes et soucoupes', c: '#5B4BD6' },
};
export const LIEUX = Object.keys(NOMS_DECORS);
