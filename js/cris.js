// Les vrais cris des personnages et les vrais bruitages : enregistrements libres de Wikimedia Commons, en version douce et mignonne.
// Une fiche : f = chemin du fichier (même format que musique.js : adresses(f) et fiche(f) marchent tels quels), titre, qui, l = clé de LICENCES,
//   db = réglage du niveau (crête du passage le plus fort vers -6 dBFS), ton = vitesse de lecture (1 = d’origine ; plus haut = plus petit et plus aigu),
//   doux = fréquence d’un filtre passe-bas en Hz, quand l’enregistrement est trop vif.
// Les passages : [début, durée] en secondes DANS le fichier ; la durée entendue est durée / ton.
//   appel = cri ordinaire (toujours présent) ; content ; triste ; rire ; surpris. S’il manque une humeur, prendre appel.
// Une espèce peut être un tableau de fiches : piocher dans celles qui ont l’humeur demandée.
// À la lecture : fondu d’entrée de 5 à 10 ms, fondu de sortie de 60 à 120 ms (certains fonds sonores ne s’arrêtent pas net).
export const CRIS = {
  robot: null, // lui seul garde la voix de synthèse

  // Les animaux
  // un fennec, le renard des sables
  renard: { f: '5/5f/Fennec_Singing.ogg', titre: 'Fennec Singing', qui: 'Eosin-Y', l: 'dp', db: 1.5, ton: 1.1, doux: 5000, appel: [[9.05, 0.58], [0.71, 0.64], [21.11, 1.14]], content: [[4.53, 1.35]], triste: [[12.79, 1.32]] },
  hibou: [
    { f: 'd/d8/Joseph_SARDIN_-_Chouette_hulotte_2.ogg', titre: 'Joseph SARDIN - Chouette hulotte 2', qui: 'Joseph Sardin', l: 'cc0', db: -3, ton: 1.15, appel: [[0.12, 1.09], [5.19, 1.52]] },
    { f: 'e/ea/Barred_Owl%2C_Yellowstone_National_Park.oga', titre: 'Barred Owl, Yellowstone National Park', qui: 'National Park Service (États-Unis)', l: 'dp', db: -3.5, ton: 1.15, doux: 2500, appel: [[1.81, 1.16]], surpris: [[0.35, 0.43]] },
  ],
  chat: [
    { f: '6/6b/Meow_of_a_pleading_cat.oga', titre: 'Meow of a pleading cat', qui: 'Heismark', l: 'dp', db: 1, ton: 1.25, doux: 3500, appel: [[6.65, 1.21], [3.55, 1.53], [0.24, 1.53]] },
    { f: 'd/db/Purring_cat.oga', titre: 'Purring cat', qui: 'Mysid', l: 'dp', db: -5.5, ton: 1.1, doux: 2500, content: [[0.76, 1.46], [2.92, 1.34]] },
    { f: 'c/c0/GettingOutImpatient.ogg', titre: 'GettingOutImpatient', qui: 'Heismark', l: 'dp', db: 2, ton: 1.25, doux: 3500, triste: [[4.6, 1.01], [2.07, 1.49]] },
  ],
  chien: [
    { f: 'f/fd/Ladrido_perro.ogg', titre: 'Ladrido perro', qui: 'Edo.pt2', l: 'cc0', db: -3, ton: 1.3, appel: [[1.05, 0.4], [2.77, 0.44], [1.69, 0.39]], surpris: [[1.69, 0.39]] },
    { f: 'b/bc/Lisa_talking.ogg', titre: 'Lisa talking', qui: 'Jono0221', l: 'dp', db: -5.5, ton: 1.3, content: [[3.88, 1.95], [6.85, 2.1]], rire: [[0, 1.77]] },
    { f: 'c/c2/Jem_howls.ogg', titre: 'Jem howls', qui: 'amethysta', l: 'dp', db: -3, ton: 1.45, triste: [[0.01, 1.38], [1.27, 1.4]] },
  ],
  // un chihuahua qui hurle (le louveteau), puis une vraie meute au loin
  loup: [
    { f: 'c/c2/Jem_howls.ogg', titre: 'Jem howls', qui: 'amethysta', l: 'dp', db: -4.5, ton: 0.9, doux: 3500, appel: [[0, 1.39], [1.27, 1.4]] },
    { f: '8/87/Wolf_howls.ogg', titre: 'Wolf howls', qui: 'U.S. Fish and Wildlife Service', l: 'dp', db: 12, ton: 1.3, doux: 3000, content: [[3.32, 2.92]], triste: [[8.5, 2.54]] },
  ],
  lapin: { f: '4/49/Rabbit_oinks_and_squeaks.wav', titre: 'Rabbit oinks and squeaks', qui: 'kessir', l: 'cc0', db: 4, ton: 1.15, doux: 5000, appel: [[21.99, 0.97], [11.78, 0.35], [26.95, 0.8]], content: [[19.76, 1.34]], surpris: [[11.78, 0.35]] },
  ours: { f: '4/4e/Bear_growl.ogg', titre: 'Bear growl', qui: 'Shizhao', l: 'by3', db: -0.5, ton: 1.2, doux: 4000, appel: [[1.6, 0.74], [0.13, 0.85], [3.29, 0.7]], content: [[6.91, 0.75]], triste: [[8.7, 0.61]] },
  grenouille: [
    { f: '4/47/Laubfrosch_Balzruf.OGG', titre: 'Laubfrosch Balzruf', qui: 'Rabe19', l: 'dp', db: -5, doux: 4000, appel: [[7.49, 0.51]], content: [[8, 1.43]] },
    { f: '9/9f/PigFrog_EvergladesNP.ogg', titre: 'PigFrog EvergladesNP', qui: 'NPS Natural Sounds & Night Skies Division', l: 'dp', db: -3.5, ton: 1.3, doux: 3500, appel: [[0.48, 1.02]], triste: [[0.48, 1.02]] },
  ],
  // manchot du Cap et manchot pygmée
  pingouin: [
    { f: '2/29/Vocal-individuality-cues-in-the-African-penguin-%28Spheniscus-demersus%29-a-source-filter-theory-srep17255-s2.oga', titre: 'Vocal-individuality-cues-in-the-African-penguin-(Spheniscus-demersus)-a-source-filter-theory-srep17255-s2', qui: 'Favaro L et al.', l: 'by4', db: -2.5, ton: 1.25, appel: [[0.43, 0.67]] },
    { f: '2/2c/Little_Penguin_%28Eudyptula_minor%29.ogg', titre: 'Little Penguin (Eudyptula minor)', qui: 'Benchill', l: 'by3', db: -0.5, ton: 1.15, doux: 4000, appel: [[8.69, 0.94]], content: [[14.08, 1.26]], triste: [[11.96, 1.49]] },
  ],
  // une perruche ondulée et des perruches Catherine
  perroquet: [
    { f: '8/83/Budgerigar_chirping.ogg', titre: 'Budgerigar chirping', qui: 'mary905', l: 'dp', db: 4.5, ton: 0.8, doux: 5000, appel: [[0.53, 0.4], [1.41, 0.27], [2.94, 0.67]], surpris: [[1.41, 0.27]] },
    { f: 'c/c1/Aufgeregte_Katharinasittiche.ogg', titre: 'Aufgeregte Katharinasittiche', qui: 'Kathinetzwerk', l: 'by3', db: 8, ton: 0.9, doux: 5000, content: [[1.98, 0.7]], appel: [[0.09, 0.5]] },
  ],
  merle: { f: '6/6b/Common_blackbird_singing_denoised.flac', titre: 'Common blackbird singing denoised', qui: 'tinga', l: 'cc0', db: -3, appel: [[0, 0.9], [0.89, 1.55]] },
  colombe: { f: '0/05/Dove_cooing.ogg', titre: 'Dove cooing', qui: 'mary905', l: 'dp', db: 6.5, ton: 1.1, appel: [[1.37, 1.55], [3.62, 1.64]], surpris: [[1, 0.33]] },
  corbeau: { f: 'f/f3/American_Crow.ogg', titre: 'American Crow', qui: 'G McGrane', l: 'dp', db: -1.5, ton: 1.25, doux: 5000, appel: [[0.11, 0.36], [4.03, 0.3], [2.19, 0.85]], triste: [[7.17, 0.71]] },
  // un aigle royal
  aigle: { f: '4/46/Golden_eagle.ogg', titre: 'Golden eagle', qui: 'Bubulcus', l: 'by3', db: -3, doux: 5000, appel: [[1.01, 0.33], [1.77, 0.35], [2.42, 0.35]], content: [[1.01, 1.3]] },
  poule: { f: '4/44/Hen_announcing_shes_lain_an_egg.ogg', titre: 'Hen announcing shes lain an egg', qui: 'alys', l: 'dp', db: -4.5, ton: 1.2, doux: 5000, appel: [[0.77, 0.69], [1.99, 0.41], [3.73, 0.64]], content: [[4.37, 1.26]], surpris: [[1.99, 0.41]] },
  oie: { f: 'a/aa/Geese_Honking_%28loud%29.ogg', titre: 'Geese Honking (loud)', qui: 'U.S. Fish and Wildlife Service', l: 'dp', db: 8.5, ton: 1.2, appel: [[3.52, 0.9], [6.47, 0.76]] },
  cochon: { f: 'a/ac/Pig_grunt_-_Erdie.ogg', titre: 'Pig grunt - Erdie', qui: 'erdie', l: 'by3', db: 2.5, ton: 1.35, doux: 3500, appel: [[0, 0.66]] },
  // aucun capybara libre : c’est son cousin le cobaye
  capybara: [
    { f: 'e/e2/Guinea_Pig_Feeding_Wheek.ogg', titre: 'Guinea Pig Feeding Wheek', qui: 'The undertow', l: 'dp', db: -6, ton: 0.85, doux: 4000, appel: [[6.45, 0.63], [0.99, 0.29]], surpris: [[0.99, 0.29]] },
    { f: '6/61/Guinea_Pig_Defense_Sound.ogg', titre: 'Guinea Pig Defense Sound', qui: 'Guineapigmanual', l: 'by3', db: 6.5, doux: 3500, triste: [[0.48, 1.33]] },
  ],
  // des chants de souris (ultrasons ramenés à l’oreille)
  rat: { f: '5/5f/Ultrasonic-Songs-of-Male-Mice-pbio.0030386.sa001.ogg', titre: 'Ultrasonic-Songs-of-Male-Mice-pbio.0030386.sa001', qui: 'Holy T et al.', l: 'by3', db: -4.5, ton: 0.7, doux: 4500, appel: [[5.87, 0.8], [28.67, 0.96], [4.59, 0.58]], content: [[30.47, 1.17]] },
  ratonlaveur: [
    { f: 'f/f7/Baby_Raccoon_Chatter_1.flac', titre: 'Baby Raccoon Chatter 1', qui: 'jnargus', l: 'by3', db: 3, appel: [[0, 0.42], [0.41, 0.52]] },
    { f: '9/99/Baby_Raccoon_Chatter_2.flac', titre: 'Baby Raccoon Chatter 2', qui: 'jnargus', l: 'by3', db: 3, content: [[0, 0.87]] },
  ],
  chauvesouris: { f: 'e/e7/Bat_feeding_buzz.wav', titre: 'Bat feeding buzz', qui: 'Kaldari', l: 'cc0', db: 6, ton: 0.75, doux: 5000, appel: [[1.52, 0.77], [0.43, 0.81], [2.49, 0.68]] },
  cheval: [
    { f: 'd/db/Wiehern.ogg', titre: 'Wiehern', qui: 'Hü', l: 'dp', db: 10, ton: 1.3, doux: 3000, appel: [[0.01, 1.87]] },
    { f: '0/0c/Mares-Prefer-the-Voices-of-Highly-Fertile-Stallions-pone.0118468.s003.oga', titre: 'Mares-Prefer-the-Voices-of-Highly-Fertile-Stallions-pone.0118468.s003', qui: 'Lemasson A et al.', l: 'by4', db: -0.5, ton: 1.6, content: [[0.57, 2.19]], triste: [[2.7, 0.65]] },
  ],
  chevre: { f: 'b/bc/Herd_of_goats_bleating.ogg', titre: 'Herd of goats bleating', qui: 'stephan', l: 'dp', db: 1, ton: 1.25, doux: 3500, appel: [[13.47, 1.41], [23.22, 0.93]] },
  mouton: { f: '1/13/Sheep_bleating.ogg', titre: 'Sheep bleating', qui: 'earthcalling', l: 'dp', db: -6.5, ton: 1.4, doux: 3500, appel: [[0.44, 1.49], [5.53, 1.86]] },
  // un wapiti
  cerf: { f: '9/96/Elkbellow.ogg', titre: 'Elkbellow', qui: 'U.S. Fish and Wildlife Service', l: 'dp', db: 11, ton: 1.05, doux: 3500, appel: [[2.07, 1.21], [0.13, 1.54]], triste: [[0.88, 1.21]] },
  abeille: { f: 'c/ca/Bombus_buzz.ogg', titre: 'Bombus buzz', qui: 'Mysid', l: 'dp', db: -3, ton: 1.1, doux: 1800, appel: [[0.94, 1.2], [3.72, 0.74]], content: [[5.65, 1.35]] },
  // un tokay
  gecko: { f: '9/91/Mating_call_of_a_male_Tokay_gecko_%28Gekko_gecko%29.ogg', titre: 'Mating call of a male Tokay gecko (Gekko gecko)', qui: 'Richard Ling', l: 'dp', db: -3.5, ton: 1.3, doux: 3500, appel: [[14.04, 1], [11.08, 0.93], [17.01, 0.84]] },
  serpent: { f: '2/22/Rattlesnake.ogg', titre: 'Rattlesnake', qui: 'U.S. Fish and Wildlife Service', l: 'dp', db: 12, ton: 0.7, doux: 2000, appel: [[3.97, 0.73], [7.98, 0.41]] },
  dauphin: { f: '5/5a/161691_felixblume_dolphin-screaming-underwater-in-caribbean-sea-mexico.wav', titre: '161691 felixblume dolphin-screaming-underwater-in-caribbean-sea-mexico', qui: 'Felix Blume', l: 'cc0', db: -2.5, appel: [[35.55, 1.09], [36.64, 0.8], [31.84, 0.63]], content: [[37.39, 1.59]], surpris: [[27.27, 0.58]], triste: [[16.19, 1.26]] },
  orque: { f: 'e/eb/Killer_whale_residents_broadband.ogg', titre: 'Killer whale residents broadband', qui: 'National Park Service (États-Unis)', l: 'dp', db: -3.5, ton: 1.1, doux: 4500, appel: [[39.79, 1.41], [46.52, 1.41], [26.32, 1.54]], content: [[3.36, 1.59]], surpris: [[18.91, 0.81]] },
  baleine: { f: '1/13/Humpbackwhale2.ogg', titre: 'Humpbackwhale2', qui: 'Spyrogumas', l: 'cc0', db: -3, ton: 1.3, appel: [[24.8, 1.35], [34.43, 2.02], [28.31, 1.67]], triste: [[19.31, 0.99], [17.51, 0.67]] },
  // accéléré : un éléphanteau
  elephant: { f: '4/40/Elephant_voice_-_trumpeting.ogg', titre: 'Elephant voice - trumpeting', qui: 'தகவலுழவன்', l: 'cc0', db: 6.5, ton: 1.35, doux: 3000, appel: [[0.07, 1.38]] },
  // accéléré : un lionceau
  lion: { f: '7/7d/Lion_raring-sound1TamilNadu178.ogg', titre: 'Lion raring-sound1TamilNadu178', qui: 'த*உழவன்', l: 'dp', db: 1, ton: 1.8, doux: 2500, appel: [[4.85, 1.74], [7.56, 1.18]] },
  // un alligator accéléré
  crocodile: { f: 'b/bf/27alligator2bellow.ogg', titre: '27alligator2bellow', qui: 'U.S. Fish and Wildlife Service', l: 'dp', db: 6, ton: 1.8, doux: 2500, appel: [[0.83, 1.82], [13.03, 1.64]] },

  // Les bébés monstres : de vrais petits animaux, ralentis ou accélérés, jamais effrayants
  // un bébé raton laveur et un ourson
  dragon: [
    { f: '9/99/Baby_Raccoon_Chatter_2.flac', titre: 'Baby Raccoon Chatter 2', qui: 'jnargus', l: 'by3', db: 3, ton: 0.65, appel: [[0, 0.87]] },
    { f: '4/4e/Bear_growl.ogg', titre: 'Bear growl', qui: 'Shizhao', l: 'by3', db: -0.5, ton: 0.9, doux: 3000, appel: [[1.6, 0.74], [0.13, 0.85]], triste: [[8.7, 0.61]] },
  ],
  // des oies, une rainette et un éléphant
  dinosaure: [
    { f: 'a/aa/Geese_Honking_%28loud%29.ogg', titre: 'Geese Honking (loud)', qui: 'U.S. Fish and Wildlife Service', l: 'dp', db: 7.5, ton: 0.7, doux: 3000, appel: [[3.52, 0.9], [6.47, 0.57]] },
    { f: '4/40/Elephant_voice_-_trumpeting.ogg', titre: 'Elephant voice - trumpeting', qui: 'தகவலுழவன்', l: 'cc0', db: 8.5, ton: 1.6, doux: 2500, content: [[0.07, 1.38]] },
    { f: '4/47/Laubfrosch_Balzruf.OGG', titre: 'Laubfrosch Balzruf', qui: 'Rabe19', l: 'dp', db: -1, ton: 0.6, doux: 2500, appel: [[7.49, 0.51]] },
  ],
  // un cochon et un ourson ralentis
  monstre: [
    { f: 'a/ac/Pig_grunt_-_Erdie.ogg', titre: 'Pig grunt - Erdie', qui: 'erdie', l: 'by3', db: 0.5, ton: 0.75, doux: 2500, appel: [[0, 0.66]] },
    { f: '4/4e/Bear_growl.ogg', titre: 'Bear growl', qui: 'Shizhao', l: 'by3', db: 6, ton: 0.8, doux: 2500, appel: [[3.29, 0.7], [6.91, 0.75]] },
  ],
  // un chat et une colombe ralentis
  yeti: [
    { f: '6/6b/Meow_of_a_pleading_cat.oga', titre: 'Meow of a pleading cat', qui: 'Heismark', l: 'dp', db: 1, ton: 0.62, doux: 2500, appel: [[6.65, 1.15]] },
    { f: '0/05/Dove_cooing.ogg', titre: 'Dove cooing', qui: 'mary905', l: 'dp', db: 7.5, ton: 0.6, doux: 2000, appel: [[3.07, 0.55]], content: [[1.37, 1.09]], surpris: [[1, 0.33]] },
  ],
  // un mouton ralenti
  taureau: { f: '1/13/Sheep_bleating.ogg', titre: 'Sheep bleating', qui: 'earthcalling', l: 'dp', db: -5.5, ton: 0.62, doux: 2500, appel: [[0.44, 1.12]] },
  // on souffle dans une bouteille
  fantome: { f: 'a/ac/Sounds_of_blown_bottle.ogg', titre: 'Sounds of blown bottle', qui: 'mary905', l: 'dp', db: 2.5, ton: 1.15, appel: [[0.7, 1.67], [6.95, 1.65]], triste: [[3.01, 1.29]], surpris: [[4.95, 1.31]] },

  // Les voix humaines, pour les personnages-objets et les moods
  rire: [
    { f: '8/80/Four_Years_Old_child_laughing.ogg', titre: 'Four Years Old child laughing', qui: 'morgantj', l: 'by3', db: -5.5, ton: 1.05, doux: 5000, appel: [[3.1, 0.77], [0.28, 1.01], [7.95, 0.64]], surpris: [[1.45, 0.46]] },
    { f: 'f/f4/Short_clip_of_girl_laughing.wav', titre: 'Short clip of girl laughing', qui: 'lmbubec', l: 'cc0', db: -3.5, appel: [[0.37, 0.9]] },
    { f: 'c/c6/Giggle.ogg', titre: 'Giggle', qui: 'Lomond', l: 'by3', db: 0.5, appel: [[5, 0.77]] },
  ],
  bebe: [
    { f: '6/6b/Baby_Laugh.ogg', titre: 'Baby Laugh', qui: 'reinsamba', l: 'by3', db: 1.5, appel: [[0, 1.1]], rire: [[0, 1.1]] },
    { f: '2/2a/Gabbling_baby_2_months_old.ogg', titre: 'Gabbling baby 2 months old', qui: 'stephan', l: 'dp', db: 1, ton: 1.05, appel: [[9.68, 1.01], [8.21, 1.47], [0.93, 1.33]], content: [[13.87, 1.56]], triste: [[17.26, 1.01]] },
  ],
  baillement: [
    { f: '7/74/Baby_yawning_cute.ogg', titre: 'Baby yawning cute', qui: 'natalie', l: 'dp', db: 11.5, ton: 1.25, doux: 5000, appel: [[1.65, 2]] },
    { f: '0/05/Yawning_twice.ogg', titre: 'Yawning twice', qui: 'ezwa', l: 'dp', db: 8.5, ton: 1.3, appel: [[3.37, 1.63]] },
  ],
  eternuement: { f: 'f/f9/Baby_sneeze.ogg', titre: 'Baby sneeze', qui: 'stephan', l: 'dp', db: -2.5, doux: 4000, appel: [[0.07, 0.78], [1.91, 0.92], [3.71, 0.95]] },
  soupir: { f: '5/55/Three_sighs.ogg', titre: 'Three sighs', qui: 'ezwa', l: 'dp', db: 0.5, ton: 1.15, doux: 4500, appel: [[6.24, 1.02], [10.47, 1.03]] },
  etonnement: [
    { f: '0/0f/Ohhh_ahhh.ogg', titre: 'Ohhh ahhh', qui: 'starlite', l: 'dp', db: 12, ton: 1.2, appel: [[0.26, 1.74]], content: [[2.81, 1.46]] },
    { f: '2/2d/Ouh_ouh.ogg', titre: 'Ouh ouh', qui: 'ezwa', l: 'dp', db: 3, ton: 1.2, appel: [[1.04, 1]] },
  ],
  ronflement: { f: 'f/fe/Joseph_Sardin_-_Ronflements.oga', titre: 'Joseph Sardin - Ronflements', qui: 'Joseph Sardin', l: 'cc0', db: -2, ton: 1.35, doux: 2500, appel: [[16.77, 1.5], [36.29, 1.71], [28.95, 1.6]] },
  rot: { f: '5/54/Burp.ogg', titre: 'Burp', qui: 'ezwa', l: 'dp', db: -1.5, ton: 1.35, doux: 4000, appel: [[0.16, 0.69]] },
  applaudissements: { f: '5/5b/Applause_i.ogg', titre: 'Applause i', qui: 'thore', l: 'dp', db: -6.5, doux: 6000, appel: [[1.15, 2.39], [3.55, 2.16]] },
  foule_rit: [
    { f: '1/15/72842_lonemonk_approx-800-laugh-1.wav', titre: '72842 lonemonk approx-800-laugh-1', qui: 'lonemonk', l: 'by3', db: -2, doux: 6000, appel: [[0.11, 2.02]] },
    { f: 'e/eb/Small_group_laughter.ogg', titre: 'Small group laughter', qui: 'Ch0cchi', l: 'by3', db: 7.5, appel: [[0.71, 1.79], [2.37, 2.02]] },
  ],
  huees: { f: 'e/e5/Soundgoats_-_Audience_Booing.wav', titre: 'Soundgoats - Audience Booing', qui: 'Brendon', l: 'dp', db: 4.5, doux: 3000, appel: [[0, 1.76]] },

  // Les éléments et les objets
  bulles: { f: '9/94/Noisy_aquarium.ogg', titre: 'Noisy aquarium', qui: 'alys', l: 'dp', db: 7, doux: 4000, appel: [[0, 1.15], [2.01, 0.44], [1.62, 0.39]] },
  // un gros plouf
  requin: { f: 'c/cf/Jump_into_Water_%28Gravity_Sound%29.mp3', titre: 'Jump into Water (Gravity Sound)', qui: 'Gravity Sound', l: 'by4', db: -8, ton: 1.3, doux: 5000, appel: [[0.01, 1.78]] },
  eclaboussure: { f: '8/83/Bathtub_water_splashes.ogg', titre: 'Bathtub water splashes', qui: 'gradha', l: 'dp', db: 2, ton: 1.15, doux: 4000, appel: [[17, 1.09], [20.81, 1.32]] },
  tonnerre: { f: 'f/f9/Getting_set_to_record_thunder.ogg', titre: 'Getting set to record thunder', qui: 'ezwa', l: 'dp', db: 14, doux: 1200, appel: [[5.43, 2.24]] },
  vent: { f: 'b/be/Joseph_SARDIN_-_Vent.ogg', titre: 'Joseph SARDIN - Vent', qui: 'Joseph Sardin', l: 'cc0', db: 4.5, doux: 1500, appel: [[19.45, 2.56], [8.53, 2.44]] },
  feu: { f: '7/70/WWS_Bonfireburning.ogg', titre: 'WWS Bonfireburning', qui: 'Work With Sounds / Werstas', l: 'by4', db: 3.5, doux: 6000, appel: [[2.02, 1.41]] },
  clochette: { f: '3/31/Haus-des-Glockenspiels-2.ogg', titre: 'Haus-des-Glockenspiels-2', qui: 'Jürgen Howaldt', l: 'dp', db: 3, ton: 1.3, appel: [[17.06, 1.59], [33.87, 1.58], [44.82, 1.62]] },
  flash_photo: { f: 'e/ec/Holga_shuttersound.ogg', titre: 'Holga shuttersound', qui: 'Doitashimashite', l: 'dp', db: 0.5, doux: 6000, appel: [[0.23, 0.38]] },
  sifflet_fete: { f: 'e/e0/Luftr%C3%BCssel.ogg', titre: 'Luftrüssel', qui: 'Flo Sorg', l: 'dp', db: -3, ton: 1.1, doux: 4000, appel: [[0.59, 1.2]] },
  petard_confettis: { f: 'a/a1/Fireworks_simulation_so.ogg', titre: 'Fireworks simulation so', qui: 'mary905', l: 'dp', db: -2.5, ton: 1.2, doux: 4000, appel: [[0.79, 1.35]] },
  bouchon: { f: 'c/c1/Mouth_pop.ogg', titre: 'Mouth pop', qui: 'cori', l: 'dp', db: -3, appel: [[1.03, 0.25], [4.61, 0.26], [8.36, 0.3]] },

  // Les voix de toute la troupe : de vraies personnes, surtout des rires, des « euh » et des chansonnettes
  // une dame qui éclate de rire, « wyoh, yahay ! », « pah ! »
  voix_claire: [
    { f: '5/51/Bursting_out_laughing.ogg', titre: 'Bursting out laughing', qui: 'ezwa', l: 'dp', db: -7, ton: 1.05, doux: 5000, appel: [[2.39, 0.41], [4.35, 0.65]], rire: [[0.37, 2.02], [9.47, 1.47]] },
    { f: '5/5a/Wyoh_yahay.ogg', titre: 'Wyoh yahay', qui: 'ezwa', l: 'dp', db: 6.5, ton: 1.1, content: [[0.25, 2.63]] },
    { f: '1/15/Pah.ogg', titre: 'Pah', qui: 'ezwa', l: 'dp', db: 3, ton: 1.1, surpris: [[0.31, 0.33]] },
  ],
  // une dame au rire grave et chaleureux
  voix_rieuse: { f: '8/89/Lachen_Mix_MM.ogg', titre: 'Lachen Mix MM', qui: 'Thirunavukkarasye-Raveendran', l: 'by4', db: -2.5, doux: 5000, appel: [[0.01, 1.37], [2, 1.5]], rire: [[2, 1.5], [3.6, 1.99]] },
  // un petit rire tranquille
  voix_douce: { f: 'c/cb/Laughter%28s%29.ogg', titre: 'Laughter(s)', qui: 'sagetyrtle', l: 'cc0', db: -1, doux: 5000, appel: [[8.12, 0.75], [6.28, 1.05]], content: [[3.83, 1.37]], rire: [[0.59, 1.61], [31.79, 1.16]], surpris: [[9.89, 0.8]] },
  // un gros rire du ventre, ralenti
  voix_grave: [
    { f: '4/4d/Weird_cartoonish_laughs.ogg', titre: 'Weird cartoonish laughs', qui: 'stilgar', l: 'dp', db: -2.5, ton: 0.8, doux: 4000, appel: [[9.15, 0.33], [8.57, 0.48]], content: [[2.36, 1.34]], rire: [[2.36, 2.11], [4.98, 1.58]] },
    { f: '6/6c/Male_grunts_jumps.ogg', titre: 'Male grunts jumps', qui: 'stilgar', l: 'dp', db: -3.5, ton: 0.9, doux: 3000, triste: [[6.07, 0.66]], surpris: [[1.16, 0.68]] },
  ],
  // les rires de dessin animé d’un monsieur
  voix_farceuse: { f: '4/4d/Weird_cartoonish_laughs.ogg', titre: 'Weird cartoonish laughs', qui: 'stilgar', l: 'dp', db: -3, ton: 1.2, doux: 5000, appel: [[9.15, 0.33], [6.67, 0.8]], rire: [[10.21, 1.02], [0.7, 1.37]], surpris: [[9.58, 0.21]] },
  // il essaie de ne pas rire, il n’y arrive pas
  voix_moqueuse: { f: 'd/de/Short_male_snorts_and_giggles.ogg', titre: 'Short male snorts and giggles', qui: 'pfranzen', l: 'by3', db: -8, doux: 5000, appel: [[7.41, 0.39], [0.75, 0.56]], rire: [[10.15, 1.29], [12.48, 0.71]], surpris: [[4.79, 0.79]] },
  // un petit rire et un raclement de gorge, ralentis
  voix_ancienne: [
    { f: 'e/ef/Laughter_and_clearing_voice.ogg', titre: 'Laughter and clearing voice', qui: 'ezwa', l: 'dp', db: -4.5, ton: 0.82, doux: 3500, appel: [[6.17, 0.72], [3.01, 1.54]], rire: [[0.33, 2.32]] },
    { f: '5/55/Three_sighs.ogg', titre: 'Three sighs', qui: 'ezwa', l: 'dp', db: 4, ton: 0.85, doux: 3500, triste: [[10.42, 1.08]] },
  ],
  // « euh… », « hm hm hm »
  voix_savante: [
    { f: 'f/f4/Euh_hm_hm_hm_niania.ogg', titre: 'Euh hm hm hm niania', qui: 'ezwa', l: 'dp', db: 7, ton: 0.85, doux: 4000, appel: [[0.11, 1.64]] },
    { f: 'e/ea/Euh_1.ogg', titre: 'Euh 1', qui: 'ezwa', l: 'dp', db: 6.5, ton: 0.85, doux: 4000, appel: [[0.17, 0.78]], surpris: [[0.17, 0.78]] },
    { f: '3/31/Hm_and_sigh.ogg', titre: 'Hm and sigh', qui: 'ezwa', l: 'dp', db: 6.5, ton: 0.85, doux: 4000, triste: [[3.68, 1.68]] },
  ],
  // un « euh » tout petit, un soupir
  voix_timide: [
    { f: '5/58/Euh_2.ogg', titre: 'Euh 2', qui: 'ezwa', l: 'dp', db: 14, ton: 1.2, doux: 4000, appel: [[0.19, 0.61]] },
    { f: '9/95/Four_sighs.ogg', titre: 'Four sighs', qui: 'ezwa', l: 'dp', db: 4, ton: 1.15, doux: 4000, triste: [[13.29, 1.07]], content: [[1.19, 0.93]] },
  ],
  // une dame fredonne un air sans nom
  voix_chantante: { f: '5/5b/Woman_humming_a_nondescript_tune.wav', titre: 'Woman humming a nondescript tune', qui: 'PSsoundproject', l: 'cc0', db: 6.5, appel: [[6.85, 1.07], [7.98, 1.41]], content: [[1.92, 2.02]], triste: [[5.28, 1.55]] },
  // « lala la lala »
  voix_lala: [
    { f: '1/1d/Lala_la_lala_la_lala_la_lala.ogg', titre: 'Lala la lala la lala la lala', qui: 'ezwa', l: 'dp', db: 6, ton: 1.05, appel: [[0.59, 1.45], [6.41, 1.07]], content: [[6.41, 2.23]] },
    { f: '5/54/Poupalapoupouh.ogg', titre: 'Poupalapoupouh', qui: 'ezwa', l: 'dp', db: 10.5, ton: 1.1, appel: [[0.45, 0.97]], surpris: [[0.79, 0.33]] },
  ],
  // on sifflote
  voix_siffleuse: [
    { f: 'd/d2/Human_whistling.ogg', titre: 'Human whistling', qui: 'TwoWings', l: 'dp', db: 0.5, doux: 5000, appel: [[0.15, 1.3]] },
    { f: '8/86/Soft_whistle.ogg', titre: 'Soft whistle', qui: 'stilgar', l: 'dp', db: 13.5, doux: 5000, content: [[1.99, 1.23]], appel: [[3.63, 1.48]], surpris: [[0.19, 0.41]] },
  ],
  // « mnium mnium mnium », et la gorgée
  voix_gourmande: [
    { f: 'd/d9/Mnium_mnium_mnium.ogg', titre: 'Mnium mnium mnium', qui: 'ezwa', l: 'dp', db: 8, ton: 1.05, appel: [[0.57, 1.55], [2.63, 1.49]], content: [[0.57, 2.38]] },
    { f: 'd/d5/Swallowing_gulp.ogg', titre: 'Swallowing gulp', qui: 'gregoryweir', l: 'dp', db: 0.5, surpris: [[0.03, 0.33]] },
  ],
  // un petit garçon chatouillé
  voix_enfantine: { f: '1/17/Boy_giggle.ogg', titre: 'Boy giggle', qui: 'thatjeffcarter', l: 'by3', db: -4, doux: 5000, appel: [[0.42, 0.55], [4.99, 1.24]], content: [[1.07, 1.4]], rire: [[17.05, 1.24], [15.15, 0.91]], surpris: [[14.54, 0.59]] },
  // des rires de lutins
  voix_lutine: { f: '1/1c/Elf_laughter.ogg', titre: 'Elf laughter', qui: 'stephan', l: 'dp', db: -3.5, doux: 5000, appel: [[0.91, 0.38], [0.13, 0.75]], content: [[8.91, 0.92]], rire: [[3.21, 1.37], [5.53, 0.95]], surpris: [[7.89, 0.41]] },
  // des grognements bougons
  voix_ronchonne: [
    { f: '6/6c/Male_grunts_jumps.ogg', titre: 'Male grunts jumps', qui: 'stilgar', l: 'dp', db: -3.5, ton: 0.85, doux: 2500, appel: [[3.16, 0.66], [5.01, 0.43], [6.07, 0.66]] },
    { f: '4/4f/Frustration.ogg', titre: 'Frustration', qui: 'ezwa', l: 'dp', db: -5, ton: 0.8, doux: 2500, triste: [[1.13, 1.14]], surpris: [[3.66, 1.1]] },
  ],
  // « wah, tah, tah, taah ! »
  voix_heroique: [
    { f: 'd/d9/Wah_tah_tah_taah.ogg', titre: 'Wah tah tah taah', qui: 'ezwa', l: 'dp', db: 7.5, appel: [[0.07, 1.88]], surpris: [[0.77, 0.38]] },
    { f: '5/5a/Wyoh_yahay.ogg', titre: 'Wyoh yahay', qui: 'ezwa', l: 'dp', db: 6.5, ton: 0.95, doux: 4000, content: [[0.25, 2.63]] },
  ],
  // des percussions à la bouche
  voix_bouche: { f: '1/15/Mouth_percussion.ogg', titre: 'Mouth percussion', qui: 'stilgar', l: 'dp', db: -5, doux: 5000, appel: [[8.2, 1.21], [4.32, 0.87], [1.78, 0.43]] },
  // des bravos et des « wouhou »
  voix_supporter: { f: 'a/a8/Clapping_hurray.ogg', titre: 'Clapping hurray', qui: 'starlite', l: 'dp', db: -5.5, doux: 5000, appel: [[9.97, 1.38]], content: [[3.5, 1.93]] },
  // une petite toux et un coup d’air comprimé
  voix_enrhumee: [
    { f: '6/6a/Cough_1.ogg', titre: 'Cough 1', qui: 'ezwa', l: 'dp', db: -3, ton: 1.1, doux: 3000, appel: [[3.7, 0.8]], triste: [[15.82, 0.84]] },
    { f: '0/02/Can_of_compressed_air.ogg', titre: 'Can of compressed air', qui: 'stilgar', l: 'dp', db: -3, ton: 1.2, doux: 3000, content: [[1.29, 1.12]], surpris: [[0.15, 0.87]] },
  ],

  // Les objets, les gourmandises et les plantes
  // une cafetière en acier, la sonnette d’une machine à écrire, la porte d’un four
  ding: [
    { f: '4/4b/Ting.ogg', titre: 'Ting', qui: 'thore', l: 'dp', db: -0.5, ton: 1.1, doux: 6000, appel: [[0.27, 1.36]] },
    { f: '9/9f/406243_stubb_typewriter-ding-near-mono.wav', titre: '406243 stubb typewriter-ding-near-mono', qui: '_stubb', l: 'cc0', db: 8.5, doux: 6000, content: [[0, 0.79]] },
    { f: '7/7a/Metal_box_springs_open.ogg', titre: 'Metal box springs open', qui: 'stephan', l: 'dp', db: 0, ton: 1.3, doux: 5000, surpris: [[0.02, 1.22]] },
  ],
  // une petite chasse d’eau
  chasse_eau: { f: '5/56/Toilet_flush_%28Gravity_Sound%29.wav', titre: 'Toilet flush (Gravity Sound)', qui: 'Gravity Sound', l: 'by4', db: -6.5, ton: 1.35, doux: 2500, appel: [[1.03, 1.87]], surpris: [[0.28, 0.64]] },
  // du caoutchouc qui couine
  pouet: { f: '6/6e/Rubber_squeaking.ogg', titre: 'Rubber squeaking', qui: 'stephan', l: 'dp', db: 0, ton: 1.1, doux: 5000, appel: [[5.79, 1.16], [8, 1.34]], content: [[8, 1.72]], triste: [[3.61, 1.73]] },
  // un petit « doop »
  doop: { f: 'b/b3/Cute_doop.ogg', titre: 'Cute doop', qui: 'stephan', l: 'dp', db: 7, ton: 1.1, appel: [[0.45, 0.4]] },
  // un ressort de dessin animé
  rebond: { f: 'e/ee/Boing_raw.ogg', titre: 'Boing raw', qui: 'cfork', l: 'by4', db: -1, ton: 1.2, appel: [[0, 2.01]] },
  // de belles bouchées croquantes
  croque: [
    { f: '8/8f/Crunch_2_%28Gravity_Sound%29.wav', titre: 'Crunch 2 (Gravity Sound)', qui: 'Gravity Sound', l: 'by4', db: -5.5, doux: 5000, appel: [[0.1, 1.08]] },
    { f: 'e/e8/Big_bite_%28Gravity_Sound%29.wav', titre: 'Big bite (Gravity Sound)', qui: 'Gravity Sound', l: 'by4', db: -3.5, doux: 5000, appel: [[0.02, 0.4]], surpris: [[0.02, 0.4]] },
    { f: '7/79/Eating_something_crunchy_2_%28Gravity_Sound%29.wav', titre: 'Eating something crunchy 2 (Gravity Sound)', qui: 'Gravity Sound', l: 'by4', db: -1.5, doux: 5000, content: [[0.02, 1.71]] },
  ],
  // ça croustille
  croustille: [
    { f: '3/35/Eating_something_crunchy_%28Gravity_Sound%29.wav', titre: 'Eating something crunchy (Gravity Sound)', qui: 'Gravity Sound', l: 'by4', db: -6, ton: 1.05, doux: 5000, appel: [[0.31, 0.59], [1.63, 0.46]], content: [[0.31, 1.78]] },
    { f: '2/28/Crunch_3_%28Gravity_Sound%29.wav', titre: 'Crunch 3 (Gravity Sound)', qui: 'Gravity Sound', l: 'by4', db: -4, ton: 1.1, doux: 5000, appel: [[0.02, 1.02]] },
  ],
  // un chewing-gum bouche ouverte
  machouille: { f: '4/4d/Chewing_gum_mouth_open.ogg', titre: 'Chewing gum mouth open', qui: 'ezwa', l: 'dp', db: 12.5, doux: 5000, appel: [[0.09, 0.71], [3.35, 1.09]], content: [[6.26, 1.61]] },
  // on boit un grand verre
  gorgee: [
    { f: '4/44/Drinking_a_glass_of_wat.ogg', titre: 'Drinking a glass of wat', qui: 'ezwa', l: 'dp', db: 1.5, ton: 1.05, doux: 5000, appel: [[4.66, 0.46], [3.06, 0.94]], content: [[3.06, 2.06]] },
    { f: '4/46/Baby_swallow_up.ogg', titre: 'Baby swallow up', qui: 'natalie', l: 'dp', db: 14, ton: 1.1, doux: 5000, triste: [[2.87, 1.35]] },
  ],
  // des spaghettis qu’on casse
  spaghettis: { f: '8/85/Breaking_spaghetti.ogg', titre: 'Breaking spaghetti', qui: 'stilgar', l: 'dp', db: -3.5, doux: 5000, appel: [[0.86, 0.74], [1.82, 1.08]] },
  // une pluie de petits grains dans un hochet
  graines: { f: '8/8b/Rolling_toy_rattle_on_floor.ogg', titre: 'Rolling toy rattle on floor', qui: 'stephan', l: 'dp', db: -4.5, ton: 1.2, doux: 5000, appel: [[5.23, 0.64], [16, 1.32]], content: [[0.36, 1.69]] },
  // des noix qu’on ouvre
  noix: { f: '8/88/Cracking_peanuts.ogg', titre: 'Cracking peanuts', qui: 'stephan', l: 'dp', db: -0.5, ton: 0.85, doux: 5000, appel: [[0.16, 0.95], [2.85, 1.05]], surpris: [[5.13, 0.31]] },
  // une cassette qu’on glisse dans l’autoradio
  cassette: { f: 'f/f2/Car_stereo_tapedeck.ogg', titre: 'Car stereo tapedeck', qui: 'stephan', l: 'dp', db: -3, doux: 5000, appel: [[0.17, 0.61], [5.59, 0.78]], surpris: [[3.15, 0.33]] },
  // clic, clac, un stylo à ressort
  cliquetis: { f: '9/95/Retractable_pen_clickin.ogg', titre: 'Retractable pen clickin', qui: 'stilgar', l: 'dp', db: -3.5, doux: 5000, appel: [[2.81, 0.74], [3.89, 0.47]], content: [[13.68, 0.58]], surpris: [[10.05, 0.29]] },
  // un soufflet qui gonfle, une bouteille qui fait pschitt
  gonfleur: [
    { f: '8/8c/Blasebalg_luftpumpe.ogg', titre: 'Blasebalg luftpumpe', qui: 'bunnyton', l: 'dp', db: 0, ton: 1.1, doux: 4000, appel: [[0.07, 0.84], [1.05, 0.82]], triste: [[2.16, 1.32]] },
    { f: '9/9d/Zzrrrp_sizzle.ogg', titre: 'Zzrrrp sizzle', qui: 'stephan', l: 'dp', db: 0, doux: 5000, surpris: [[0.09, 0.77]], content: [[0.09, 1.75]] },
  ],
  // on souffle doucement
  souffle: { f: 'b/bc/Windy_breath.ogg', titre: 'Windy breath', qui: 'stilgar', l: 'dp', db: 4.5, ton: 1.1, doux: 2500, appel: [[5.93, 1.16], [7.3, 1.84]], content: [[12.27, 2.25]] },
  // des gouttes dans une jarre enterrée
  gouttes: { f: '5/54/Suikinkutsu-LS100128.ogg', titre: 'Suikinkutsu-LS100128', qui: 'Fg2', l: 'dp', db: -1.5, appel: [[7.84, 1.31], [15.3, 1.42]], content: [[13.35, 1.38]], surpris: [[11.75, 0.47]] },
  // des feuilles qu’on froisse
  feuillage: [
    { f: '9/92/Leaf_crunch_%28Gravity_Sound%29.wav', titre: 'Leaf crunch (Gravity Sound)', qui: 'Gravity Sound', l: 'by4', db: -6.5, doux: 5000, appel: [[0.27, 0.85]] },
    { f: '2/2e/Leaf_crunch_3_%28Gravity_Sound%29.wav', titre: 'Leaf crunch 3 (Gravity Sound)', qui: 'Gravity Sound', l: 'by4', db: -2, ton: 1.1, doux: 5000, appel: [[0.19, 0.72]] },
  ],
  // un coup de dents, puis le petit rot
  gloutonne: [
    { f: '8/8e/Hollow_crunch_%28Gravity_Sound%29.wav', titre: 'Hollow crunch (Gravity Sound)', qui: 'Gravity Sound', l: 'by4', db: 4.5, ton: 0.9, doux: 5000, appel: [[0.28, 0.26]] },
    { f: 'e/e8/Big_bite_%28Gravity_Sound%29.wav', titre: 'Big bite (Gravity Sound)', qui: 'Gravity Sound', l: 'by4', db: -3.5, ton: 0.9, doux: 5000, appel: [[0.02, 0.4]] },
    { f: '5/54/Burp.ogg', titre: 'Burp', qui: 'ezwa', l: 'dp', db: -2.5, ton: 1.2, doux: 4000, content: [[0.16, 0.69]] },
  ],
  // une page qui se tourne, un livre qui claque
  pages: [
    { f: '6/6b/Turning_a_page.ogg', titre: 'Turning a page', qui: 'planish', l: 'dp', db: 11, ton: 1.1, doux: 6000, appel: [[1.13, 1.54]] },
    { f: '5/55/Hardcover_books_dropped.ogg', titre: 'Hardcover books dropped', qui: 'stilgar', l: 'dp', db: -3.5, ton: 1.1, doux: 4000, surpris: [[0.01, 0.92]] },
  ],
  // des pas dans la neige
  pas_neige: { f: 'f/f8/Crunchy_Snow_Walking_Sound_Effect_-_Human_Sounds.opus', titre: 'Crunchy Snow Walking Sound Effect - Human Sounds', qui: 'Free Sounds Library', l: 'by3', db: -5.5, ton: 1.1, doux: 4000, appel: [[6.6, 0.44], [4.49, 0.93]], content: [[4.49, 2.11]] },
  // un gong poli
  metal: [
    { f: '2/2c/Gong55.ogg', titre: 'Gong55', qui: 'stephan', l: 'cc0', db: 1.5, ton: 1.6, doux: 3000, appel: [[0.02, 2.1]] },
    { f: '7/7a/Metal_box_springs_open.ogg', titre: 'Metal box springs open', qui: 'stephan', l: 'dp', db: 0, doux: 4000, surpris: [[0.02, 1.22]] },
  ],
  // une sonnette de vélo
  sonnette: [
    { f: 'b/b2/Bell-ring.flac', titre: 'Bell-ring', qui: 'qubodup', l: 'cc0', db: 4.5, doux: 7000, appel: [[0, 1.14]] },
    { f: '1/15/Bicycle-bell.wav', titre: 'Bicycle-bell', qui: 'Xampi8', l: 'by3', db: 5, doux: 7000, content: [[1.86, 0.92]] },
  ],
  // un coup de sifflet
  sifflet: { f: '7/7d/218318_splicesound_referee-whistle-blow-gymnasium.wav', titre: '218318 splicesound referee-whistle-blow-gymnasium', qui: 'SpliceSound', l: 'cc0', db: 0.5, ton: 0.9, doux: 4000, appel: [[0.05, 1.01]], surpris: [[0.05, 0.69]] },
  // des grelots de traîneau
  grelot: { f: 'c/ce/Sleigh_bells.wav', titre: 'Sleigh bells', qui: 'The Midnite Wolf', l: 'cc0', db: 14, doux: 7000, appel: [[0, 1.42], [2.92, 1.46]], content: [[2.92, 2.37]] },
  // une machine à écrire, et sa sonnette en bout de ligne
  machine_ecrire: [
    { f: '2/25/WWS_Typewriter.ogg', titre: 'WWS Typewriter', qui: 'Work With Sounds / Konrad Gutkowski', l: 'by4', db: 2.5, doux: 5000, content: [[1.07, 1.2]], appel: [[0.51, 0.57]] },
    { f: '9/9f/406243_stubb_typewriter-ding-near-mono.wav', titre: '406243 stubb typewriter-ding-near-mono', qui: '_stubb', l: 'cc0', db: 8.5, doux: 6000, surpris: [[0, 0.79]] },
  ],

  // D’autres bêtes, et quelques voix à deux temps
  // des claves, comme des pinces qui claquent
  pinces: { f: '7/76/Clave_pattern.ogg', titre: 'Clave pattern', qui: 'Freddythehat', l: 'dp', db: -2, ton: 1.2, appel: [[0, 0.96], [2.34, 0.88]], content: [[1.98, 1.98]], surpris: [[4.75, 0.32]] },
  // des ongles sur un carreau
  tapotis: { f: '1/14/Nails_on_tile_%28Gravity_Sound%29.wav', titre: 'Nails on tile (Gravity Sound)', qui: 'Gravity Sound', l: 'by4', db: 2, ton: 1.25, doux: 5000, appel: [[0.59, 0.36], [1.39, 0.43]], content: [[0.59, 1.26]] },
  // un cochon, plus grave
  sanglier: [
    { f: 'a/ac/Pig_grunt_-_Erdie.ogg', titre: 'Pig grunt - Erdie', qui: 'erdie', l: 'by3', db: 1, ton: 0.95, doux: 3000, appel: [[0, 0.66]] },
    { f: 'c/c0/Man_grunts_like_pig.ogg', titre: 'Man grunts like pig', qui: 'stilgar', l: 'dp', db: -3.5, ton: 0.95, doux: 2500, content: [[2.77, 0.79]], surpris: [[1.99, 0.38]] },
  ],
  // un wapiti, et ses grelots
  renne: [
    { f: '9/96/Elkbellow.ogg', titre: 'Elkbellow', qui: 'U.S. Fish and Wildlife Service', l: 'dp', db: 11, ton: 1.15, doux: 3500, appel: [[2.09, 1.48]], triste: [[0.88, 1.21]] },
    { f: 'c/ce/Sleigh_bells.wav', titre: 'Sleigh bells', qui: 'The Midnite Wolf', l: 'cc0', db: 14, doux: 7000, content: [[2.92, 1.74]] },
  ],
  // un meuglement tout doux, celui d’une baleine à bosse
  // un cheval au galop
  galop: [
    { f: '6/6c/Horse_chase_%28Gravity_Sound%29.wav', titre: 'Horse chase (Gravity Sound)', qui: 'Gravity Sound', l: 'by4', db: 3, doux: 4000, appel: [[0.72, 1.75], [5.43, 1.8]] },
    { f: 'd/d9/Wah_tah_tah_taah.ogg', titre: 'Wah tah tah taah', qui: 'ezwa', l: 'dp', db: 7.5, ton: 1.05, content: [[0.07, 1.88]] },
  ],
  // un tout petit cheval
  hippocampe: [
    { f: 'd/db/Wiehern.ogg', titre: 'Wiehern', qui: 'Hü', l: 'dp', db: 13.5, ton: 1.75, doux: 2500, appel: [[0.01, 2.17]] },
    { f: '9/94/Noisy_aquarium.ogg', titre: 'Noisy aquarium', qui: 'alys', l: 'dp', db: 7, ton: 1.2, doux: 4000, content: [[0, 1.08]] },
  ],
  // un gros rire, et le tonnerre derrière
  zeus: [
    { f: '4/4d/Weird_cartoonish_laughs.ogg', titre: 'Weird cartoonish laughs', qui: 'stilgar', l: 'dp', db: -1.5, ton: 0.75, doux: 3500, appel: [[8.57, 0.48]], rire: [[2.36, 2.11]] },
    { f: 'f/f9/Getting_set_to_record_thunder.ogg', titre: 'Getting set to record thunder', qui: 'ezwa', l: 'dp', db: 14, ton: 1.1, doux: 1200, content: [[5.43, 2.24]], triste: [[5.43, 2.24]] },
  ],
  // un gros rire, et une vague
  poseidon: [
    { f: '4/4d/Weird_cartoonish_laughs.ogg', titre: 'Weird cartoonish laughs', qui: 'stilgar', l: 'dp', db: -3, ton: 0.85, doux: 3500, appel: [[9.15, 0.33]], rire: [[4.98, 1.58]] },
    { f: '8/83/Bathtub_water_splashes.ogg', titre: 'Bathtub water splashes', qui: 'gradha', l: 'dp', db: 2.5, ton: 0.9, doux: 4000, content: [[20.8, 1.33]], surpris: [[16.95, 1.44]] },
  ],
  // « euh… », et une étincelle
  tesla: [
    { f: 'e/ea/Euh_1.ogg', titre: 'Euh 1', qui: 'ezwa', l: 'dp', db: 6.5, ton: 0.95, doux: 4000, appel: [[0.17, 0.78]] },
    { f: '9/9d/Zzrrrp_sizzle.ogg', titre: 'Zzrrrp sizzle', qui: 'stephan', l: 'dp', db: 2, ton: 1.25, doux: 6000, content: [[0.09, 0.77]], surpris: [[0.09, 0.77]] },
  ],
  // un petit garçon qui rit, et l’eau de la fontaine
  manneken: [
    { f: '1/17/Boy_giggle.ogg', titre: 'Boy giggle', qui: 'thatjeffcarter', l: 'by3', db: -4, ton: 1.05, doux: 5000, appel: [[4.99, 1.24]], rire: [[17.05, 1.24]] },
    { f: '8/83/Bathtub_water_splashes.ogg', titre: 'Bathtub water splashes', qui: 'gradha', l: 'dp', db: 1.5, ton: 1.4, doux: 4000, content: [[16.95, 1.44]] },
  ],
  // le cinéma muet : un piano, un projecteur Super 8, un petit klaxon, et jamais un mot
  // un grand souffle, des gouttes, une éclaboussure

  // Les bruits des lieux
  // une vieille porte qui grince
  grincement: [
    { f: 'f/f3/Open_squeaky_door_%28Gravity_Sound%29.wav', titre: 'Open squeaky door (Gravity Sound)', qui: 'Gravity Sound', l: 'by4', db: 3.5, doux: 4000, appel: [[0.75, 1.83]] },
    { f: '7/74/Door_handle_creaking.ogg', titre: 'Door handle creaking', qui: 'stephan', l: 'dp', db: 3.5, doux: 4000, appel: [[0.06, 1.61]] },
  ],
  // le klaxon d’une 2 CV
  klaxon: { f: '1/15/WWS_CITROEN2CV6Charlestonhorn.ogg', titre: 'WWS CITROEN2CV6Charlestonhorn', qui: 'Work With Sounds / Technical Museum of Slovenia', l: 'by4', db: -4.5, ton: 1.15, doux: 3500, appel: [[2.67, 0.7], [4.51, 1.12]] },
  // des pièces qu’on secoue
  pieces: { f: '4/46/Shaking_coins_in_palm.ogg', titre: 'Shaking coins in palm', qui: 'ezwa', l: 'dp', db: 2, doux: 6000, appel: [[0.38, 1.1], [1.57, 0.9]] },
  // un piano jouet
  piano_jouet: { f: '8/82/Pop_Goes_the_Weasel_on_Toy_Piano.mp3', titre: 'Pop Goes the Weasel on Toy Piano', qui: 'Kevin MacLeod', l: 'by3', db: 6.5, ton: 1.1, doux: 5000, appel: [[0.45, 2.3]] },
  // une fanfare qui passe
  fanfare: { f: 'c/ce/March_brass_band_playing_parading_by.ogg', titre: 'March brass band playing parading by', qui: 'stephan', l: 'dp', db: 3.5, doux: 5000, appel: [[0.02, 2.01]] },
  // les photographes en rafale
  appareils: { f: '0/00/Ausl%C3%B6seger%C3%A4usch_SLR_Serienaufnahme_bis_Puffer_voll.oga', titre: 'Auslösegeräusch SLR Serienaufnahme bis Puffer voll', qui: 'Smial', l: 'cc0', db: -5.5, doux: 5000, appel: [[0.23, 1.61]] },
  // de l’eau sur des pierres brûlantes
  vapeur: { f: 'b/b8/Water_vaporizing_on_hot_stones.ogg', titre: 'Water vaporizing on hot stones', qui: 'natalie', l: 'dp', db: 2.5, ton: 1.1, doux: 4000, appel: [[0.07, 1.66]] },
  // de la vaisselle qui tinte
  tasses: { f: 'c/c9/Chiming_pottery.ogg', titre: 'Chiming pottery', qui: 'stephan', l: 'dp', db: 3, doux: 6000, appel: [[0.21, 1.93], [19.23, 1.63]] },
  // un petit coq
  coq: { f: 'c/c5/Small_rooster_crowing.ogg', titre: 'Small rooster crowing', qui: 'alys', l: 'dp', db: -5, ton: 1.15, doux: 4000, appel: [[2.64, 1.76]] },
  // des canards qui amerrissent
  canards: { f: 'b/b4/Ducks_landing_in_water.ogg', titre: 'Ducks landing in water', qui: 'U.S. Fish and Wildlife Service', l: 'dp', db: 11.5, doux: 5000, appel: [[2.81, 1.84]] },
  // des livres qui tombent
  chute_livres: { f: '5/55/Hardcover_books_dropped.ogg', titre: 'Hardcover books dropped', qui: 'stilgar', l: 'dp', db: -3.5, doux: 4000, appel: [[0.01, 0.92]] },
  // quelque chose de lourd bascule sur le plancher
  chute_objets: { f: '4/4b/Softcover_books_dropped.ogg', titre: 'Softcover books dropped', qui: 'stilgar', l: 'dp', db: -5, ton: 0.9, doux: 3000, appel: [[0.05, 0.69], [3.86, 0.41]] },
};

// Quelle voix pour quel personnage du catalogue. Un astérisque en commentaire = pas de vrai cri libre pour cette espèce, on emprunte.
export const VOIX = {
  renard: 'renard', hibou: 'hibou', chat: 'chat', robot: 'robot', grenouille: 'grenouille', fantome: 'fantome', dragon: 'dragon', pieuvre: 'bulles', pingouin: 'pingouin', axolotl: 'bulles',
  monstre: 'monstre', ours: 'ours', lapin: 'lapin', licorne: 'cheval', requin: 'requin', abeille: 'abeille', yeti: 'yeti', cochon: 'cochon', moule: 'bulles', poisson: 'bulles',
  capibara: 'capybara', perroquet: 'perroquet', bichon: 'chien', gecko: 'gecko', cerf: 'cerf', loup: 'loup', orque: 'orque', dauphin: 'dauphin', baleine: 'baleine',
  trex: 'dinosaure', tricera: 'dinosaure', diplo: 'dinosaure', stego: 'dinosaure', ptero: 'corbeau',
  punk: 'rat', gothique: 'chauvesouris', grunge: 'ratonlaveur', diable: 'chevre', cyclope: 'monstre', minotaure: 'taureau', phenix: 'aigle', gorgone: 'serpent',
  paresseux: 'baillement' /* * */, tortue: 'soupir' /* * */, koala: 'ours' /* * */, chameau: 'taureau' /* * */,
  alien: 'dauphin', nuage: 'soupir', champignon: 'soupir', cactus: 'etonnement', frites: 'rire', gaufre: 'rire', praline: 'rire', chou: 'bebe',
  zombie: 'baillement', momie: 'etonnement', squelette: 'rire',
  // les packs, dans l’ordre du catalogue
  patineuse: 'voix_rieuse', laque: 'voix_claire', breakeur: 'voix_bouche', synthe: 'voix_lala', radiocassette: 'cassette',
  comte: 'voix_grave', cousue: 'voix_lala', poupee: 'rire', clownaffreux: 'voix_farceuse', epouvantail: 'corbeau', loupgarou: 'loup',
  perenoel: 'voix_grave', merenoel: 'voix_rieuse', saintnicolas: 'voix_ancienne', lutin: 'voix_lutine', renne: 'renne', neige: 'pas_neige', epice: 'croustille', cassenoix: 'noix',
  citrouille: 'voix_farceuse', sorciere: 'voix_moqueuse', chauvesouris: 'chauvesouris', araignee: 'tapotis', faucheuse: 'voix_ronchonne', chatnoir: 'chat', momiebonbon: 'fantome',
  grillepain: 'ding', chaussette: 'voix_lutine', patate: 'voix_ronchonne', trone: 'chasse_eau', pouletgomme: 'pouet', bananeheros: 'voix_heroique', pigeon: 'colombe', oeilpattes: 'doop',
  meduse: 'bulles', hippocampe: 'hippocampe' /* * */, crabe: 'pinces', fugu: 'gonfleur', narval: 'orque' /* * */, loutre: 'ratonlaveur' /* * */, etoilemer: 'applaudissements',
  cornet: 'croque', pasteque: 'croque', ananas: 'voix_farceuse', flamantgonflable: 'gonfleur', surfeuse: 'voix_claire', vacancier: 'ronflement', sauveteuse: 'sifflet',
  tournesol: 'voix_chantante', carnivore: 'gloutonne', monstera: 'feuillage', bonsai: 'voix_ancienne', succulente: 'gouttes', pissenlit: 'souffle',
  ourson: 'rebond', donut: 'voix_gourmande', cupcake: 'rire', cotonsucre: 'souffle', cuberdon: 'bouchon', reglisse: 'machouille', guimauve: 'machouille',
  zeus: 'zeus', athena: 'hibou', poseidon: 'poseidon', anubis: 'loup', valkyrie: 'galop', pegase: 'cheval', quetzal: 'perroquet',
  curie: 'voix_douce', vinci: 'voix_ancienne', lovelace: 'voix_rieuse', darwin: 'voix_savante', hypatie: 'voix_chantante', tesla: 'tesla', lemaitre: 'voix_moqueuse',
  gille: 'grelot', manneken: 'manneken', ketje: 'voix_enfantine', zinneke: 'chien', cycliste: 'sonnette', sanglier: 'sanglier', supporter: 'voix_supporter',
  ramen: 'gorgee', sushi: 'gorgee', spaghetti: 'spaghettis', pizza: 'voix_gourmande', taco: 'croustille', hamburger: 'croque', couscous: 'graines', croissant: 'croustille',
  alice: 'voix_enfantine', chapelier: 'voix_farceuse', lapinblanc: 'lapin', cheshire: 'chat', reine: 'voix_rieuse', carte: 'pages', chenille: 'voix_savante', loir: 'ronflement',
  lovecraft: 'voix_timide', zweig: 'voix_savante', kafka: 'voix_enrhumee', dickinson: 'voix_claire', bronte: 'voix_lala',
  balzac: 'voix_gourmande', flaubert: 'voix_supporter', camus: 'voix_siffleuse', tolstoi: 'voix_ancienne', dostoievski: 'voix_ronchonne', dickens: 'voix_heroique', proust: 'voix_enrhumee', doyle: 'voix_savante',
  shakespeare: 'voix_heroique', austen: 'voix_claire', shelley: 'voix_lala', hugo: 'voix_grave', colette: 'voix_chantante', yourcenar: 'voix_douce',
  humain: 'voix_douce',
  // les packs par discipline
  fr_virgule: 'voix_savante', fr_slimane: 'voix_bouche', fr_zoe: 'voix_enfantine', fr_moliere: 'voix_farceuse', fr_dico: 'pages',
  en_lovely: 'voix_claire', en_jordan: 'voix_supporter', en_wendy: 'voix_lala', en_johnson: 'voix_ronchonne', en_theiere: 'tasses', nl_fiets: 'sonnette', nl_fleur: 'voix_rieuse', nl_sander: 'voix_siffleuse', nl_conscience: 'voix_ancienne', nl_moulin: 'souffle',
  es_ramona: 'voix_chantante', es_diego: 'voix_farceuse', es_lola: 'voix_enfantine', es_cervantes: 'voix_heroique', es_churro: 'croustille', de_umlaut: 'voix_grave', de_greta: 'voix_claire', de_jonas: 'voix_gourmande', de_goethe: 'voix_savante', de_coucou: 'grincement',
  la_rosa: 'voix_douce', la_marius: 'voix_supporter', la_flavia: 'voix_enfantine', la_ciceron: 'voix_grave', la_colonne: 'voix_lutine',
  ma_racine: 'voix_savante', ma_theo: 'voix_timide', ma_addie: 'voix_rieuse', ma_germain: 'voix_claire', ma_de: 'rebond', ph_anna: 'voix_claire', ph_luc: 'voix_farceuse', ph_lou: 'voix_lala', ph_newton: 'voix_ronchonne', ph_ampoule: 'ding',
  ch_iode: 'voix_moqueuse', ch_nitro: 'voix_farceuse', ch_mina: 'voix_enfantine', ch_mendeleiev: 'voix_grave', ch_erlen: 'bulles', bi_helice: 'voix_chantante', bi_chloe: 'voix_douce', bi_oscar: 'voix_enrhumee', bi_mendel: 'voix_timide', bi_cellule: 'gouttes',
  ge_marco: 'voix_siffleuse', ge_capucine: 'voix_rieuse', ge_etna: 'voix_heroique', ge_mercator: 'voix_ancienne', ge_globe: 'voix_lutine', hi_date: 'voix_savante', hi_jeanne: 'voix_heroique', hi_kheops: 'voix_moqueuse', hi_charlemagne: 'voix_grave', hi_tour: 'grincement',
  ec_bilan: 'voix_claire', ec_enzo: 'voix_timide', ec_ines: 'voix_rieuse', ec_smith: 'voix_savante', ec_piece: 'pieces', hu_sylvie: 'voix_douce', hu_emile: 'voix_moqueuse', hu_lila: 'voix_lala', hu_freud: 'voix_grave', hu_cerveau: 'voix_lutine',
  pi_pourquoi: 'voix_ancienne', pi_paul: 'voix_ronchonne', pi_salma: 'voix_douce', pi_socrate: 'voix_farceuse', pi_bougie: 'souffle',
  mu_maestra: 'voix_chantante', mu_remi: 'voix_siffleuse', mu_tina: 'voix_enfantine', mu_mozart: 'rire', mu_metronome: 'cliquetis', ar_aqua: 'voix_lala', ar_paul: 'voix_bouche', ar_gloria: 'voix_rieuse', ar_vangogh: 'voix_timide', ar_tube: 'pouet',
  me_scoop: 'voix_claire', me_zack: 'voix_farceuse', me_paula: 'voix_chantante', me_melies: 'voix_heroique', me_clap: 'voix_supporter', nu_octet: 'machine_ecrire', nu_wil: 'voix_bouche', nu_vera: 'voix_lala', nu_jacquard: 'voix_ancienne', nu_ordi: 'cassette',
  sp_coach: 'sifflet', sp_kenza: 'voix_supporter', sp_gus: 'voix_gourmande', sp_dutrieu: 'voix_heroique', sp_chrono: 'sonnette',
  // contes
  chaperon: 'voix_enfantine', mechantloup: 'loup', meregrand: 'voix_ancienne', chatbotte: 'chat', cendrillon: 'voix_chantante', marrainefee: 'voix_rieuse', blancheneige: 'voix_douce', nainmineur: 'voix_siffleuse', boucledor: 'voix_enfantine', petitours: 'ours', cochonpaille: 'cochon', cochonbois: 'cochon', cochonbrique: 'cochon',
  hansel: 'voix_enfantine', gretel: 'voix_enfantine', sorciereepice: 'voix_moqueuse', raiponce: 'voix_lala', princegrenouille: 'grenouille', petitesirene: 'bulles', vilaincanard: 'canards', soldatplomb: 'voix_heroique', princessepois: 'baillement', pinocchio: 'voix_lutine', peterpan: 'voix_farceuse', petitpoucet: 'voix_enfantine', ogre: 'voix_grave', genielampe: 'voix_grave',
  // la mode et l'architecture
  bertin: 'voix_chantante', worth: 'voix_grave', poiret: 'voix_gourmande', lanvin: 'voix_douce', vionnet: 'voix_savante', chanel: 'voix_moqueuse', schiaparelli: 'voix_rieuse', balenciaga: 'voix_timide', dior: 'voix_douce', gres: 'voix_timide', ferragamo: 'voix_lala', versace: 'voix_heroique',
  s80_defunes: 'voix_ronchonne', s80_coluche: 'voix_rieuse',
  imhotep: 'voix_ancienne', vitruve: 'voix_savante', brunelleschi: 'voix_heroique', palladio: 'voix_claire', sinan: 'voix_ancienne', bernin: 'voix_lala', wren: 'voix_grave', mansart: 'voix_moqueuse', violletleduc: 'voix_savante', poelaert: 'voix_ronchonne', gaudi: 'voix_ancienne', horta: 'voix_savante', guimard: 'voix_siffleuse', wright: 'voix_grave', mackintosh: 'voix_timide', hoffmann: 'voix_claire', morgan: 'voix_claire', eileengray: 'voix_douce', gropius: 'voix_savante', mies: 'voix_grave', corbusier: 'voix_bouche', rietveld: 'voix_farceuse', vanalen: 'voix_heroique', fuller: 'voix_savante', aalto: 'voix_douce', barragan: 'voix_grave', saarinen: 'voix_siffleuse', bobardi: 'voix_chantante', fathy: 'voix_ancienne', hundertwasser: 'voix_rieuse', waterkeyn: 'voix_claire',
  // les visages de l'IA et les géants de l'informatique (les personnes d'aujourd'hui, les robots et les mèmes sont dans packs/prives.js)
  turing: 'voix_timide', ada: 'voix_claire', mcculloch: 'voix_ancienne', pitts: 'voix_timide', rosenblatt: 'voix_claire', shannon: 'voix_farceuse', newell: 'voix_rieuse', simon: 'voix_savante', masterman: 'voix_savante',
  babbage: 'voix_ronchonne', boole: 'voix_grave', pascal: 'voix_enrhumee', khwarizmi: 'voix_ancienne', hopper: 'voix_heroique', neumann: 'voix_rieuse', zuse: 'voix_grave', lamarr: 'voix_chantante', clarke: 'voix_timide', antonelli: 'voix_rieuse', holberton: 'voix_claire', dijkstra: 'voix_moqueuse', keller: 'voix_douce',
};
Object.assign(VOIX, (await import('./packs/prives.js').catch(() => ({}))).VOIX_PRIVEES); // ce fichier peut manquer

// Les bruitages du jeu, en vrais sons doux (mêmes noms que dans son.js quand ils existent). d = [début, durée] dans le fichier.
export const BRUITAGES = {
  pop: { f: 'c/c1/Mouth_pop.ogg', titre: 'Mouth pop', qui: 'cori', l: 'dp', db: -3, ton: 1.2, d: [1.03, 0.25] }, // un « pop » de bouche
  boing: { f: 'e/ee/Boing_raw.ogg', titre: 'Boing raw', qui: 'cfork', l: 'by4', db: -1, d: [0, 1.76] }, // un vrai ressort de dessin animé
  clic: { f: '5/56/Mechanical_tack.ogg', titre: 'Mechanical tack', qui: 'stephan', l: 'dp', db: -5, doux: 5000, d: [0.02, 0.26] }, // un petit « tac »
  choix: { f: 'd/d2/Hitting_wooden_pole.ogg', titre: 'Hitting wooden pole', qui: 'stephan', l: 'dp', db: 1.5, ton: 1.5, d: [1.21, 0.39] }, // un « toc » sur du bois
  repondu: { f: 'c/c8/Flick_a_glass_%28Gravity_Sound%29.wav', titre: 'Flick a glass (Gravity Sound)', qui: 'Gravity Sound', l: 'by4', db: -1.5, doux: 5000, d: [0.02, 0.62] }, // une chiquenaude sur un verre (varier ton de 0,9 à 1,5 selon le nombre de réponses)
  bonne: { f: 'b/bd/Xylophone_jingle.wav', titre: 'Xylophone jingle', qui: 'spazzo_1493', l: 'by3', db: 4.5, ton: 1.25, d: [0, 3.89] }, // un petit air de xylophone
  perdu: { f: '3/35/Sad_Trombone-Joe_Lamb-665429450.ogg', titre: 'Sad Trombone-Joe Lamb-665429450', qui: 'Joe Lamb', l: 'by3', db: -6.5, ton: 1.25, doux: 3000, d: [0.02, 3.92] }, // le trombone triste
  trappe: { f: '9/97/Comic_vanishing_magic_trick.ogg', titre: 'Comic vanishing magic trick', qui: 'stephan', l: 'dp', db: 1, ton: 1.1, d: [0.43, 1.4] }, // une glissade qui descend
  arrive: { f: '4/4e/Comic_spring_up_or_magic_trick.ogg', titre: 'Comic spring up or magic trick', qui: 'stephan', l: 'dp', db: 1, ton: 1.3, d: [0.15, 1.75] }, // une glissade qui monte
  part: { f: '9/97/Comic_vanishing_magic_trick.ogg', titre: 'Comic vanishing magic trick', qui: 'stephan', l: 'dp', db: 1, ton: 1.5, d: [0.43, 1.4] }, // la même descente, plus vive
  roulement: { f: 'c/c4/Drum_Roll_Intro.ogg', titre: 'Drum Roll Intro', qui: 'Iwan Sounds and DIY', l: 'cc0', db: -4.5, doux: 5000, d: [1.2, 2.76] }, // un roulement de tambour qui grandit
  cymbale: { f: '0/0c/Kevin_MacLeod_assorted_rimshots_-_Kdum-keesh.wav', titre: 'Kevin MacLeod assorted rimshots - Kdum-keesh', qui: 'Kevin MacLeod', l: 'by3', db: 0, doux: 6000, d: [0.02, 1.99] }, // petit coup de tambour et cymbale
  blague: { f: 'b/b4/Sting.ogg', titre: 'Sting', qui: 'Bart Nagel', l: 'dp', db: -0.5, doux: 7000, d: [0.07, 1.68] }, // « ba-dum-tss », pour le comedy club
  gong: { f: 'a/a8/Meditation_Gong.ogg', titre: 'Meditation Gong', qui: 'Marble Toast', l: 'cc0', db: -6, ton: 1.3, d: [0.02, 3.94] }, // un gong doux
  bravo: { f: '5/5b/Applause_i.ogg', titre: 'Applause i', qui: 'thore', l: 'dp', db: -6.5, doux: 6000, d: [1.15, 5.51] }, // des familles applaudissent à une fête d’école
  hourra: { f: 'e/e8/Hurray.ogg', titre: 'Hurray', qui: 'starlite', l: 'dp', db: 1.5, ton: 1.15, doux: 4500, d: [0.32, 2.92] }, // un petit groupe crie hourra
  ronron: { f: 'd/db/Purring_cat.oga', titre: 'Purring cat', qui: 'Mysid', l: 'dp', db: -4, ton: 1.1, doux: 2500, d: [0.76, 1.46] }, // un chat qui ronronne
  bisou: { f: '0/0a/Lip_smack.ogg', titre: 'Lip smack', qui: 'mastermesh', l: 'dp', db: -2, ton: 1.15, d: [0.96, 0.15] }, // un bisou
  plouf: { f: 'c/cf/Jump_into_Water_%28Gravity_Sound%29.mp3', titre: 'Jump into Water (Gravity Sound)', qui: 'Gravity Sound', l: 'by4', db: -8, ton: 1.4, doux: 5000, d: [0.01, 1.55] }, // un plouf
  glou: { f: '9/94/Noisy_aquarium.ogg', titre: 'Noisy aquarium', qui: 'alys', l: 'dp', db: 7, doux: 4000, d: [0, 1.15] }, // les bulles d’un aquarium
  deblocage: { f: '9/97/Bristol_Chimes.ogg', titre: 'Bristol Chimes', qui: 'BristolStories', l: 'by3', db: 9, ton: 1.15, doux: 7000, d: [0, 2.58] }, // un petit arbre à carillons, comme un cadeau qui s’ouvre
};
