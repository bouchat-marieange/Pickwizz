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
};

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
};
