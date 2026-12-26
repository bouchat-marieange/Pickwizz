// L’ambiance sonore de chaque décor : un fond qui tourne en boucle, et des musiques qui vont avec le lieu.
// Tout vient de Wikimedia Commons, sous licence libre ; f se lit avec adresses(f) et fiche(f) de musique.js, l est une clé de LICENCES.
// fond : à lire en boucle entre debut et fin (secondes), avec un fondu enchaîné d’environ 2 s pour ne pas entendre la couture.
// fond2 (facultatif) : une petite touche à relancer de temps en temps (toutes les 30 à 60 s), avec des fondus, pas en boucle serrée.
// db : amène le fond vers -34 dB RMS et fond2 vers -38 ; un peu moins quand des crépitements ou des vagues ressortent.
// Un morceau : [fichier, titre, réglage en dB, début en secondes, qui, licence], même volume que les PISTES de musique.js.
export const AMBIANCES = {
  // le public qui s’installe sous la toile
  chapiteau: {
    fond: { f: '1/15/Festival_concert_people_crowd.ogg', titre: 'Festival concert people crowd', qui: 'stephan', l: 'dp', db: -18, debut: 2, fin: 58 },
    musiques: { morceaux: [
      ['3/3f/Circus_Waltz_%28ISRC_USUAN1100291%29.mp3', 'Circus Waltz', 6, 0.7, 'Kevin MacLeod', 'by3'],
      ['f/fb/Merry_Go_%28ISRC_USUAN1100731%29.mp3', 'Merry Go', -2.8, 0.1, 'Kevin MacLeod', 'by3'],
      ['5/5b/Orgue_de_barbarie.ogg', 'La Paloma, à l’orgue de Barbarie', -3.1, 0.3, 'aldor', 'dp'],
      ['5/5b/John_Bartmann_-_06_-_Balkan_Gypsy_Party.ogg', 'Balkan Gypsy Party', -8.2, 0, 'John Bartmann', 'cc0'],
    ] },
  },
  // un feu qui crépite, des grelots au loin
  noel: {
    fond: { f: '7/70/WWS_Bonfireburning.ogg', titre: 'WWS Bonfireburning', qui: 'Work With Sounds / Werstas', l: 'by4', db: -7.5, debut: 1, fin: 51 },
    fond2: { f: 'c/ce/Sleigh_bells.wav', titre: 'Sleigh bells', qui: 'The Midnite Wolf', l: 'cc0', db: 9.5, debut: 0, fin: 7 },
    musiques: { morceaux: [
      ['4/4f/Jingle_Bells_%28Calm%29_%28Kevin_MacLeod%29_%28ISRC_USUAN1100188%29.oga', 'Jingle Bells (version calme)', 12.4, 0.7, 'Kevin MacLeod', 'by3'],
      ['a/a6/We_Wish_you_a_Merry_Christmas_%28ISRC_USUAN1100369%29.mp3', 'We Wish You a Merry Christmas', -2.8, 0.1, 'Kevin MacLeod', 'by4'],
      ['b/b9/Oh%2C_Little_Town_of_Bethlehem_%28Kevin_MacLeod%29_%28ISRC_USUAN1100307%29.oga', 'O Little Town of Bethlehem', -3, 1.4, 'Kevin MacLeod', 'by3'],
      ['d/d6/Nouvelle_Noel_%28ISRC_USUAN1700072%29.mp3', 'Nouvelle Noel', -6.2, 0.1, 'Kevin MacLeod', 'by3'],
    ] },
  },
  // les cloches et les oiseaux, un merle tout près
  paques: {
    fond: { f: '3/37/Sound_of_church_bells_and_birds.oga', titre: 'Sound of church bells and birds', qui: 'lezer', l: 'dp', db: -4.5, debut: 2, fin: 54 },
    fond2: { f: '6/6b/Common_blackbird_singing_denoised.flac', titre: 'Common blackbird singing denoised', qui: 'tinga', l: 'cc0', db: -14.5, debut: 0, fin: 4.1 },
    musiques: { morceaux: [
      ['e/e0/Paul_De_Bra_-_Vivaldi%27s_Spring%2C_RV_269_-_I._Allegro_%28Accordion_Orchestra%29.ogg', 'Vivaldi, Le Printemps, à l’accordéon', -2.9, 1.3, 'Paul De Bra', 'by4'],
      ['f/fd/ROSA_Pianist_-_Mendelssohn%27s_Songs_Without_Words%2C_Book_5%2C_Op_62%2C_No._6%2C_Allegretto_grazioso_%28Spring_Song%29%2C_MWV_U_161.ogg', 'Mendelssohn, Chant du printemps', -2.7, 0, 'ROSA Pianist', 'by3'],
      ['2/24/Scott_Buckley_-_Felicity.oga', 'Felicity', -4.2, 0.7, 'Scott Buckley', 'by4'],
      ['7/7d/Cheery_Monday_by_Kevin_MacLeod.ogg', 'Cheery Monday', -8.2, 0.1, 'Kevin MacLeod', 'by4'],
    ] },
  },
  // le vent, et la chouette de temps en temps
  halloween: {
    fond: { f: 'b/be/Joseph_SARDIN_-_Vent.ogg', titre: 'Joseph SARDIN - Vent', qui: 'Joseph Sardin', l: 'cc0', db: -7.5, debut: 1, fin: 88 },
    fond2: { f: 'd/d8/Joseph_SARDIN_-_Chouette_hulotte_2.ogg', titre: 'Joseph SARDIN - Chouette hulotte 2', qui: 'Joseph Sardin', l: 'cc0', db: -19, debut: 0, fin: 7.8 },
    musiques: { morceaux: [
      ['3/3d/Sneaky_Snitch_by_Kevin_MacLeod.ogg', 'Sneaky Snitch', -2.9, 0, 'Kevin MacLeod', 'by4'],
      ['e/e0/Scheming_Weasel_%28slower_version%29_%28Kevin_MacLeod%29_%28ISRC_USUAN1100084%29.oga', 'Scheming Weasel (version lente)', 1.8, 0.5, 'Kevin MacLeod', 'by3us'],
      ['a/a2/Loyalty_Freak_Music_-_02_-_A_ghost_Waltz.ogg', 'A Ghost Waltz', -8.9, 0, 'Loyalty Freak Music', 'cc0'],
      ['1/1e/Loyalty_Freak_Music_-_11_-_The_Old_Witch_Place.ogg', 'The Old Witch Place', -8.8, 0, 'Loyalty Freak Music', 'cc0'],
    ] },
  },
  // une salle pleine et joyeuse, un petit rire
  anniversaire: {
    fond: { f: 'd/df/High_school_cafeteria.ogg', titre: 'High school cafeteria', qui: 'aradlaw', l: 'dp', db: -18.5, debut: 1, fin: 78 },
    fond2: { f: '8/80/Four_Years_Old_child_laughing.ogg', titre: 'Four Years Old child laughing', qui: 'morgantj', l: 'by3', db: -15, debut: 0.2, fin: 11.2 },
    musiques: { morceaux: [
      ['0/02/Happy_Birthday_to_You.ogg', 'Happy Birthday to You', -5.3, 3.3, 'Pracchia-78', 'dp'],
      ['1/14/Happy_Happy_Game_Show_%28ISRC_USUAN1600006%29.mp3', 'Happy Happy Game Show', -10.1, 0, 'Kevin MacLeod', 'by3'],
      ['5/57/Happy_Boy_Theme_%28ISRC_USUAN1100647%29.mp3', 'Happy Boy Theme', -10.4, 1.5, 'Kevin MacLeod', 'by3'],
      ['c/c3/Kevin_MacLeod_-_Fluffing_a_Duck.ogg', 'Fluffing a Duck', -3, 0, 'Kevin MacLeod', 'by3'],
    ] },
  },
  // la salle qui bavarde, un éclat de rire
  comedy: {
    fond: { f: '5/5f/211146_unfa_another-crowd.flac', titre: '211146 unfa another-crowd', qui: 'unfa', l: 'cc0', db: 9.5, debut: 1, fin: 54.5 },
    fond2: { f: '5/55/72843_lonemonk_approx-800-laughter-only-1.wav', titre: '72843 lonemonk approx-800-laughter-only-1', qui: 'lonemonk', l: 'by3', db: -14.5, debut: 0.4, fin: 13.6 },
    musiques: { morceaux: [
      ['c/c4/Kevin_MacLeod_-_Radio_Martini.ogg', 'Radio Martini', -0.5, 1, 'Kevin MacLeod', 'by3'],
      ['2/23/Kevin_MacLeod_-_Dances_and_Dames.ogg', 'Dances and Dames', -5, 0.6, 'Kevin MacLeod', 'by3'],
      ['2/26/Kevin_MacLeod_-_AcidJazz.ogg', 'AcidJazz', -2.9, 0, 'Kevin MacLeod', 'by3'],
      ['3/3e/Frogs_Legs_Rag_by_Kevin_MacLeod.ogg', 'Frog Legs Rag', -3.1, 0.2, 'Kevin MacLeod', 'by4'],
    ] },
  },
  // le projecteur 35 mm qui tourne
  cinema: {
    fond: { f: '2/26/WWS_CinemeccanicaprojectorVictoria9running.ogg', titre: 'WWS CinemeccanicaprojectorVictoria9running', qui: 'Work With Sounds / La Fonderie', l: 'by4', db: -15, debut: 6, fin: 38 },
    musiques: { morceaux: [
      ['5/5e/Merry_Go_Slower_%28ISRC_USUAN1100732%29.mp3', 'Merry Go (version lente)', -2.9, 0.1, 'Kevin MacLeod', 'by3'],
      ['6/67/Amazing_Plan_%28ISRC_USUAN1100737%29.mp3', 'Amazing Plan', -2.9, 0, 'Kevin MacLeod', 'by3'],
      ['c/cb/Mister_Exposition_%28ISRC_USUAN1100156%29.mp3', 'Mister Exposition', -2.1, 0.2, 'Kevin MacLeod', 'by3'],
      ['1/18/Maple_Leaf_Rag_by_Kevin_MacLeod.ogg', 'Maple Leaf Rag', -3.9, 0.3, 'Kevin MacLeod', 'by4'],
    ] },
  },
  // le public avant le lever de rideau, l’orchestre qui s’accorde
  theatre: {
    fond: { f: 'a/a9/360703_eguobyte_large-crowd-medium-distance-stereo.wav', titre: '360703 eguobyte large-crowd-medium-distance-stereo', qui: 'eguobyte', l: 'cc0', db: -3.5, debut: 1, fin: 56.5 },
    fond2: { f: '6/65/47383_gelo-papas_orchestra-tuning3.wav', titre: '47383 gelo-papas orchestra-tuning3', qui: 'gelo_papas', l: 'by3', db: -16.5, debut: 1, fin: 22 },
    musiques: { morceaux: [
      ['5/59/Kevin_MacLeod_-_Canon_in_D_Major.ogg', 'Pachelbel, Canon', 1.7, 0.2, 'Kevin MacLeod', 'by3'],
      ['9/9f/Sarabande%2C_from_Harpsichord_Suite_HWV_437%2C_G.F._Handel_-_Accordion_arrangement_by_Paul_De_Bra.opus', 'Haendel, Sarabande, à l’accordéon', -3.2, 1.5, 'Paul De Bra', 'by3'],
      ['b/bd/Kevin_MacLeod_-_Sinfonia_3.ogg', 'Sinfonia 3', -3.3, 0, 'Kevin MacLeod', 'by3'],
    ] },
  },
  // il drache dehors, le chat ronronne
  salon: {
    fond: { f: '4/41/Rain_against_the_window.ogg', titre: 'Rain against the window', qui: 'cori', l: 'dp', db: 1, debut: 28, fin: 80 },
    fond2: { f: 'd/db/Purring_cat.oga', titre: 'Purring cat', qui: 'Mysid', l: 'dp', db: -14, debut: 0.3, fin: 9.4 },
    musiques: { morceaux: [
      ['f/f8/Scott_Buckley_-_Sleep.oga', 'Sleep', -4.4, 0.9, 'Scott Buckley', 'by4'],
      ['e/e6/Kevin_MacLeod_-_Bathed_in_the_Light.ogg', 'Bathed in the Light', -2.7, 0.1, 'Kevin MacLeod', 'by3'],
      ['6/6c/Scott_Buckley_-_She_Moved_Mountains.oga', 'She Moved Mountains', -2.1, 1.8, 'Scott Buckley', 'by4'],
    ] },
  },
  // une salle de restaurant bien remplie
  bar: {
    fond: { f: 'b/b5/Restaurant_ambience.ogg', titre: 'Restaurant ambience', qui: 'stephan', l: 'dp', db: -12.5, debut: 1, fin: 75 },
    musiques: { morceaux: [
      ['0/02/Kevin_MacLeod_-_I_Knew_a_Guy.ogg', 'I Knew a Guy', -1.9, 0, 'Kevin MacLeod', 'by3'],
      ['b/b9/Kevin_MacLeod_-_As_I_Figure.ogg', 'As I Figure', -2.6, 0.3, 'Kevin MacLeod', 'by3'],
      ['7/7c/Kevin_MacLeod_-_Vibe_Ace.ogg', 'Vibe Ace', -2.8, 0, 'Kevin MacLeod', 'by3'],
      ['9/9e/The_Sirens_Waltz_%28op._154%29_%281878%29.ogg', 'Waldteufel, Les Sirènes, à l’accordéon (vers 1910)', -3, 4.8, 'Pietro Deiro', 'dp'],
    ] },
  },
  // une borne de jeu dans le coin
  videoclub: {
    fond: { f: 'a/af/WWS_PokerMacine.ogg', titre: 'WWS PokerMacine', qui: 'Work With Sounds / Werstas', l: 'by4', db: 4.5, debut: 32, fin: 88 },
    musiques: { morceaux: [
      ['c/c3/Komiku_-_16_-_Disco_Cat.ogg', 'Disco Cat', 0.2, 0, 'Komiku', 'cc0'],
      ['0/0d/Driving_to_the_Night_by_Frank_Schroeter.ogg', 'Driving to the Night', -6.4, 0, 'Frank Schroeter', 'by4'],
      ['1/17/Komiku_-_27_-_Tetros_Arcade_Cabinet.ogg', 'Tetros Arcade Cabinet', -1.4, 0, 'Komiku', 'cc0'],
      ['3/37/Voltaic_%28ISRC_USUAN1600056%29.mp3', 'Voltaic', -3.9, 0, 'Kevin MacLeod', 'by3'],
    ] },
  },
  // des vaguelettes, des mouettes au loin
  plage: {
    fond: { f: 'a/ad/WWS_Smallwaves.ogg', titre: 'WWS Smallwaves', qui: 'Work With Sounds / Torsten Nilsson', l: 'by4', db: 3.5, debut: 24, fin: 64 },
    fond2: { f: '4/4e/Gulls_above_the_street_at_dawn.ogg', titre: 'Gulls above the street at dawn', qui: 'earthcalling', l: 'dp', db: -3, debut: 1, fin: 56 },
    musiques: { morceaux: [
      ['4/4e/Squire_Tuck_-_Ukulele_Rising.ogg', 'Ukulele Rising', -3.6, 0.1, 'Squire Tuck', 'by4'],
      ['c/c9/Audionautix-com-ccby-rhastafarian.mp3', 'Rhastafarian', -7.2, 0.5, 'Jason Shaw (music by audionautix.com)', 'by3'],
      ['c/c3/Surf_Shimmy_%28ISRC_USUAN1700018%29.mp3', 'Surf Shimmy', -4.6, 1, 'Kevin MacLeod', 'by3'],
      ['7/72/Beach_Party_%28ISRC_USUAN1100613%29.mp3', 'Beach Party', -7.4, 0, 'Kevin MacLeod', 'by3'],
    ] },
  },
  // les oiseaux de la forêt tropicale en Guadeloupe
  jungle: {
    fond: { f: 'b/b4/Walk_in_the_rainforest.ogg', titre: 'Walk in the rainforest', qui: 'ezwa', l: 'dp', db: -13, debut: 1, fin: 30 },
    musiques: { morceaux: [
      ['4/47/Secret_of_Tiki_Island_%28ISRC_USUAN1600037%29.mp3', 'Secret of Tiki Island', -6.1, 0, 'Kevin MacLeod', 'by3'],
      ['f/fe/Kevin_MacLeod_-_Ujangong_Mix.ogg', 'Ujangong Mix', -4.8, 0.4, 'Kevin MacLeod', 'by3'],
      ['6/65/Night_Cave_%28ISRC_USUAN1100446%29.mp3', 'Night Cave', -2.8, 0.6, 'Kevin MacLeod', 'by3'],
      ['4/4e/Komiku_-_01_-_Introduction_to_your_adventure.ogg', 'Introduction to Your Adventure', -5.8, 0.1, 'Komiku', 'cc0'],
    ] },
  },
  // les ondes captées par la sonde Cassini près de Jupiter, rendues audibles
  espace: {
    fond: { f: '9/93/Cassini_RPWS_Jupiter_010104.ogg', titre: 'Cassini RPWS Jupiter 010104', qui: 'NASA (sonde Cassini)', l: 'dp', db: -5, debut: 1, fin: 86 },
    musiques: { morceaux: [
      ['e/e0/Spacial_Winds_%28ISRC_USUAN1100203%29.mp3', 'Spacial Winds', 3.7, 0.1, 'Kevin MacLeod', 'by3'],
      ['e/e2/Zero-project_-_10_-_Moon_flight.ogg', 'Moon Flight', -4, 6, 'zero-project', 'by3'],
      ['f/f1/Komiku_-_33_-_Space_MTV.ogg', 'Space MTV', -0.1, 0, 'Komiku', 'cc0'],
      ['5/51/Purrple_Cat_-_Crescent_Moon.ogg', 'Crescent Moon', -6.1, 0.5, 'Purrple Cat', 'by4'],
    ] },
  },
};
