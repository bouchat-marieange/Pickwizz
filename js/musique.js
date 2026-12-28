// Les musiques d'ambiance : de vrais enregistrements sous licence libre, lus en direct depuis Wikimedia Commons.
// Vingt-cinq morceaux seulement sont dans le projet (dossier son/) : ils ont été composés pour le jeu, cinq pour les lieux nobles par outils/musiques.py dix nappes calmes par outils/nappes.py et dix pièces sans nappe, guitare et piano jazz, par outils/reflexions.py. Les musiciens et les licences s'affichent dans le panneau « Son et musique ».
const COMMONS = 'https://upload.wikimedia.org/wikipedia/commons/';
const nomDe = (f) => f.split('/')[2];
// La version MP3 d'abord, lisible partout ; le fichier d'origine en secours.
const local = (f) => f.startsWith('son/');
export const adresses = (f) => (local(f) ? [new URL('../' + f, import.meta.url).href] : f.endsWith('.mp3') ? [COMMONS + f] : [`${COMMONS}transcoded/${f}/${nomDe(f)}.mp3`, COMMONS + f]);
export const fiche = (f) => (local(f) ? null : 'https://commons.wikimedia.org/wiki/File:' + nomDe(f));

export const LICENCES = {
  dp: { nom: 'domaine public' },
  cc0: { nom: 'CC0', url: 'https://creativecommons.org/publicdomain/zero/1.0/deed.fr' },
  by3: { nom: 'CC BY 3.0', url: 'https://creativecommons.org/licenses/by/3.0/deed.fr' },
  by3us: { nom: 'CC BY 3.0 US', url: 'https://creativecommons.org/licenses/by/3.0/us/deed.fr' },
  by4: { nom: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/deed.fr' },
  pw: { nom: 'libre, comme le jeu' },
};

// Un morceau : [fichier, titre, réglage du volume en dB, début en secondes (pour sauter un silence)].
// Le réglage met tous les morceaux au même volume sans écraser leurs nuances : outils/sons.html le calcule.
export const PISTES = {
  ostende: {
    nom: 'Train pour Ostende', style: 'Piano', ambiance: 'la plaine qui défile, la mer au bout', qui: 'Kai Engel', licence: 'by4',
    morceaux: [['f/fa/Kai_Engel_-_02_-_September.ogg', 'September', 0.4, 0], ['0/02/Kai_Engel_-_04_-_Behind_Your_Window.ogg', 'Behind Your Window', 0.4, 0], ['a/af/Kai_Engel_-_09_-_Sunset.ogg', 'Sunset', 2.3, 0], ['f/f5/Kai_Engel_-_05_-_April.ogg', 'April', -2.9, 0.5]],
  },
  sablon: {
    nom: 'Valse du Sablon', style: 'Guitare classique', ambiance: 'trois temps, très lents', qui: 'Michael Laucke', oeuvre: 'Erik Satie, Gymnopédies', licence: 'dp',
    morceaux: [['a/a6/Satie_Gymnopedie_No_1_performed_by_Michael_Laucke.flac', 'Gymnopédie n° 1', 0.8, 0], ['3/3d/Satie_Gymnopedie_No_2_performed_by_Michael_Laucke.flac', 'Gymnopédie n° 2', 0.7, 0], ['d/db/Satie_Gymnopedie_No_3_performed_by_Michael_Laucke.flac', 'Gymnopédie n° 3', 0.8, 0]],
  },
  serres: {
    nom: 'Serres de Laeken', style: 'Guitare acoustique', ambiance: 'calme et lumineuse', qui: 'Jason Shaw', licence: 'by3us',
    morceaux: [['2/27/Jason_Shaw_-_RIVER_MEDITATION.ogg', 'River Meditation', -7.8, 0], ['c/cb/Jason_Shaw_-_ACOUSTIC_MEDITATION.ogg', 'Acoustic Meditation', -9.8, 0], ['5/5c/Jason_Shaw_-_RUNNING_WATERS.ogg', 'Running Waters', -9.5, 0], ['2/2d/Jason_Shaw_-_SERENITY.ogg', 'Serenity', -6.4, 0]],
  },
  pluie: {
    nom: 'Kot sous la pluie', style: 'Lo-fi', ambiance: 'rythme tranquille, électro douce', qui: 'Broke For Free', licence: 'by3',
    morceaux: [['7/73/Broke_For_Free_-_03_-_Day_Bird.ogg', 'Day Bird', -10.3, 0], ['9/9b/Broke_For_Free_-_02_-_My_Always_Mood.ogg', 'My Always Mood', -9.3, 0], ['b/bc/Broke_For_Free_-_05_-_Mells_Parade.ogg', 'Mell’s Parade', -8.6, 0], ['6/68/Broke_For_Free_-_01_-_Night_Owl.ogg', 'Night Owl', -9.6, 0]],
  },
  malines: {
    nom: 'Dimanche à Malines', style: 'Piano classique', ambiance: 'Bach, idéal pour se concentrer', qui: 'Kimiko Ishizaka', oeuvre: 'J. S. Bach, Variations Goldberg', licence: 'cc0',
    morceaux: [['e/e6/Kimiko_Ishizaka_-_01_-_Aria.ogg', 'Aria', 7.6, 1.6], ['4/49/Kimiko_Ishizaka_-_14_-_Variatio_13_a_2_Clav.ogg', 'Variation 13', 5.5, 0], ['1/1e/Kimiko_Ishizaka_-_20_-_Variatio_19_a_1_Clav.ogg', 'Variation 19', 4.2, 0], ['9/9e/Kimiko_Ishizaka_-_03_-_Variatio_2_a_1_Clav.ogg', 'Variation 2', 4.2, 0]],
  },
  marolles: {
    nom: 'Bossa des Marolles', style: 'Bossa nova', ambiance: 'rythme souple, pas pressée', qui: 'Kevin MacLeod', licence: 'by3',
    morceaux: [['6/60/Bossa_Antigua_%28ISRC_USUAN1700069%29.mp3', 'Bossa Antigua', 1.3, 0.3], ['7/70/Casa_Bossa_Nova_%28ISRC_USUAN1600012%29.mp3', 'Casa Bossa Nova', -5.6, 2]],
  },
  canal: {
    nom: 'Nuit sur le canal', style: 'Jazz feutré', ambiance: 'fin de soirée, lumières sur l’eau', qui: 'Kevin MacLeod', licence: 'by3',
    morceaux: [['2/2d/Kevin_MacLeod_-_Night_on_the_Docks_-_Sax.ogg', 'Night on the Docks', 2.4, 11.8], ['e/e9/Lobby_Time_%28ISRC_USUAN1600054%29.mp3', 'Lobby Time', -4.1, 1.2], ['4/4d/Kevin_MacLeod_-_Backed_Vibes_Clean.ogg', 'Backed Vibes', -7.3, 0]],
  },
  fagnes: {
    nom: 'Brume sur les Fagnes', style: 'Piano mystérieux', ambiance: 'lent, un peu énigmatique', qui: 'La Pianista', oeuvre: 'Erik Satie, Gnossiennes', licence: 'dp',
    morceaux: [['0/07/Gnossienne_5_%28Satie%29.ogg', 'Gnossienne n° 5', -3, 0], ['e/e9/Gnossienne_4_%28Satie%29.ogg', 'Gnossienne n° 4', 8.5, 1.2], ['9/91/Satie_-_Gnossienne_1.ogg', 'Gnossienne n° 1', 9.9, 1.2], ['1/10/Gnossienne_3_%28Satie%29.ogg', 'Gnossienne n° 3', 11, 2]],
  },
  cuistax: {
    nom: 'Cuistax sur la digue', style: 'Folk', ambiance: 'balade ensoleillée en bord de mer', qui: 'Jason Shaw', licence: 'by3us',
    morceaux: [['e/ec/Jason_Shaw_-_GREEN_LEAVES.ogg', 'Green Leaves', -3.7, 0], ['4/47/Jason_Shaw_-_12_MORNINGS.ogg', '12 Mornings', -8.4, 0], ['2/2c/Jason_Shaw_-_ONE_FINE_DAY.ogg', 'One Fine Day', -6.8, 0], ['3/33/Jason_Shaw_-_MOUNTAIN_SUN.ogg', 'Mountain Sun', -10, 0]],
  },
  meuse: {
    nom: 'Lever du jour sur la Meuse', style: 'Orchestre', ambiance: 'flûte, hautbois et cordes', qui: 'orchestre symphonique pour Musopen', oeuvre: 'Edvard Grieg, Peer Gynt', licence: 'dp',
    morceaux: [['1/1a/Musopen_-_Morning.ogg', 'Au matin', -2.1, 0]],
  },
  galeries: {
    nom: 'Galeries Saint-Hubert', style: 'Piano, harpe et cordes', ambiance: 'feutrée, pour réfléchir à plusieurs', qui: 'composé pour Pickwizz', licence: 'pw',
    morceaux: [['son/lin.mp3', 'Lin et travertin', 0, 0], ['son/ligne.mp3', 'Ligne claire', 0, 0], ['son/reflets.mp3', 'Reflets', 0, 0], ['son/cristal.mp3', 'Cristal', 0, 0], ['son/echappement.mp3', 'Échappement', 0, 0]],
  },
  etangs: {
    nom: 'Étangs d’Ixelles', style: 'Nappes douces', ambiance: 'un fond qui se fait oublier', qui: 'composé pour Pickwizz', licence: 'pw',
    morceaux: [['son/brume.mp3', 'Brume', 0, 0], ['son/canopee.mp3', 'Canopée', 0, 0], ['son/maree.mp3', 'Marée lente', 0, 0], ['son/verriere.mp3', 'Verrière', 0, 0], ['son/encre.mp3', 'Encre bleue', 0, 0], ['son/cloitre.mp3', 'Cloître', 0, 0], ['son/orbite.mp3', 'Orbite', 0, 0], ['son/bois.mp3', 'Bois flotté', 0, 0], ['son/neige.mp3', 'Première neige', 0, 0], ['son/pierres.mp3', 'Pierres chaudes', 0, 0]],
  },
  cambre: {
    nom: 'Jardins de la Cambre', style: 'Guitare et piano jazz', ambiance: 'des notes douces et du silence, pour réfléchir', qui: 'composé pour Pickwizz', licence: 'pw',
    morceaux: [['son/jasmin.mp3', 'Thé au jasmin', 0, 0], ['son/dimanche.mp3', 'Dimanche lent', 0, 0], ['son/page.mp3', 'Page blanche', 0, 0], ['son/fenetre.mp3', 'Fenêtre ouverte', 0, 0], ['son/rue.mp3', 'Rue calme', 0, 0], ['son/matin.mp3', 'Petit matin', 0, 0], ['son/fil.mp3', 'Le fil des idées', 0, 0], ['son/valse.mp3', 'Valse du soir', 0, 0], ['son/tilleuls.mp3', 'Sous les tilleuls', 0, 0], ['son/galets.mp3', 'Galets', 0, 0]],
  },
};
export const ORDRE = Object.keys(PISTES);
export const gainDe = (m) => 10 ** (m[2] / 20);

// ================= la tension =================
// k va de 0 (tout va bien) à 1 (plus le temps). La musique presse un peu le pas et monte d'un rien, comme un vinyle qu'on accélère.
export const TEMPO = (k) => 1 + 0.07 * k;
// Une vraie horloge et un vrai cœur s'y ajoutent. departs : où commence chaque tic (ou battement) dans l'enregistrement.
export const BRUITS = {
  tic: { fichier: '5/56/Clock_ticking.ogg', titre: 'Clock ticking', qui: 'natalie', licence: 'dp', departs: [0.1, 4.104, 6.094, 7.111, 10.073, 12.097, 16.106], duree: 0.4 },
  coeur: { fichier: '7/75/Heartbeat.ogg', titre: 'Heartbeat', qui: 'HerbertBoland', licence: 'by3', departs: [0.14, 1.037], duree: 0.72 },
};
// Fenêtre de tension : les 5 dernières minutes d'un long chrono, le dernier tiers d'une question courte.
export const fenetre = (duree) => Math.min(300, Math.max(7, duree * 0.35));
export function tension(reste, duree) {
  const f = fenetre(duree); if (reste > f || reste <= 0) return 0;
  const k = 1 - reste / f; return Math.min(1, 0.12 + 0.88 * k ** 1.35);
}
