// L’ambiance sonore de chaque décor : un fond qui tourne en boucle, et des musiques qui vont avec le lieu.
// Tout vient de Wikimedia Commons, sous licence libre ; f se lit avec adresses(f) et fiche(f) de musique.js, l est une clé de LICENCES.
// fond : à lire en boucle entre debut et fin (secondes), avec un fondu enchaîné d’environ 2 s pour ne pas entendre la couture.
// fond2 (facultatif) : une petite touche à relancer de temps en temps (toutes les 30 à 60 s), avec des fondus, pas en boucle serrée.
// db : amène le fond vers -34 dB RMS et fond2 vers -38 ; un peu moins quand des crépitements ou des vagues ressortent.
// Un morceau : [fichier, titre, réglage en dB, début en secondes, qui, licence], même volume que les PISTES de musique.js.
// Les classes, les studios et les terrains de sport piochent dans une réserve commune de fonds et de morceaux
const FONDS = {
  ecole: { f: 'd/df/High_school_cafeteria.ogg', titre: 'High school cafeteria', qui: 'aradlaw', l: 'dp', db: -18.5, debut: 1, fin: 78 },
  craie: { f: '2/20/WWS_Chalk.ogg', titre: 'WWS Chalk', qui: 'Work With Sounds / La Fonderie', l: 'by4', db: -7, debut: 2, fin: 20 },
  pluie: { f: '4/41/Rain_against_the_window.ogg', titre: 'Rain against the window', qui: 'cori', l: 'dp', db: 1, debut: 28, fin: 80 },
  oiseaux: { f: '2/2f/Birds_chirping_in_a_garden.ogg', titre: 'Birds chirping in a garden', qui: 'Akum20', l: 'cc0', db: 9, debut: 41, fin: 101 },
  ville: { f: '4/4a/Sunday_in_the_center_of_Mexico_City_%28close_to_Alameda_Park%29%2C_Schoeps_MS_Setup.flac', titre: 'Sunday in the center of Mexico City (close to Alameda Park), Schoeps MS Setup', qui: 'Felix Blume', l: 'cc0', db: -7, debut: 143, fin: 203 },
  jardin: { f: '3/33/R%C3%A9veil_des_oiseaux.ogg', titre: 'Réveil des oiseaux', qui: 'Joseph Sardin', l: 'cc0', db: -10.5, debut: 56, fin: 116 },
  cloches: { f: '3/37/Sound_of_church_bells_and_birds.oga', titre: 'Sound of church bells and birds', qui: 'lezer', l: 'dp', db: -4.5, debut: 2, fin: 54 },
  chants: { f: '2/28/Windchime.ogg', titre: 'Windchime', qui: 'stephan', l: 'dp', db: -15.5, debut: 2, fin: 20 },
  etude: { f: 'f/fb/20121112_TU_Delft_Library%2C_quiet_study_room_-_general_ambience_-_SoundCloud_-_el_mar.ogg', titre: '20121112 TU Delft Library, quiet study room - general ambience - SoundCloud - el mar', qui: 'el_mar', l: 'by3', db: 4, debut: 173, fin: 233 },
  pages: { f: '7/79/Book_paper_pages_assorted.ogg', titre: 'Book paper pages assorted', qui: 'stephan', l: 'dp', db: -2.5, debut: 50, fin: 74 },
  espace: { f: '9/93/Cassini_RPWS_Jupiter_010104.ogg', titre: 'Cassini RPWS Jupiter 010104', qui: 'NASA (sonde Cassini)', l: 'dp', db: -5, debut: 1, fin: 86 },
  bulles: { f: '4/4b/Water_bubbles_chortling.ogg', titre: 'Water bubbles chortling', qui: 'stephan', l: 'dp', db: -13, debut: 1, fin: 50 },
  vent: { f: 'b/be/Joseph_SARDIN_-_Vent.ogg', titre: 'Joseph SARDIN - Vent', qui: 'Joseph Sardin', l: 'cc0', db: -7.5, debut: 1, fin: 88 },
  marche: { f: 'f/f3/Le_marche_daligre.ogg', titre: 'Le marche daligre', qui: 'aldor', l: 'dp', db: -13, debut: 36, fin: 96 },
  projecteur: { f: '2/26/WWS_CinemeccanicaprojectorVictoria9running.ogg', titre: 'WWS CinemeccanicaprojectorVictoria9running', qui: 'Work With Sounds / La Fonderie', l: 'by4', db: -15, debut: 6, fin: 38 },
  feu: { f: '7/70/WWS_Bonfireburning.ogg', titre: 'WWS Bonfireburning', qui: 'Work With Sounds / Werstas', l: 'by4', db: -7.5, debut: 1, fin: 51 },
  eau: { f: '4/4f/Water_flowing_pouring_trickling.ogg', titre: 'Water flowing pouring trickling', qui: 'stephan', l: 'dp', db: -8, debut: 22, fin: 82 },
  mouettes: { f: '4/4e/Gulls_above_the_street_at_dawn.ogg', titre: 'Gulls above the street at dawn', qui: 'earthcalling', l: 'dp', db: -3, debut: 1, fin: 56 },
  pieces: { f: '2/2d/Coins_dropped_in_metallic_moneybox.ogg', titre: 'Coins dropped in metallic moneybox', qui: 'ezwa', l: 'dp', db: -2.5, debut: 0, fin: 7 },
  foule: { f: '1/15/Festival_concert_people_crowd.ogg', titre: 'Festival concert people crowd', qui: 'stephan', l: 'dp', db: -18, debut: 2, fin: 58 },
  vagues: { f: 'a/ad/WWS_Smallwaves.ogg', titre: 'WWS Smallwaves', qui: 'Work With Sounds / Torsten Nilsson', l: 'by4', db: 3.5, debut: 24, fin: 64 },
  accord: { f: '6/65/47383_gelo-papas_orchestra-tuning3.wav', titre: '47383 gelo-papas orchestra-tuning3', qui: 'gelo_papas', l: 'by3', db: -16.5, debut: 1, fin: 22 },
  galerie: { f: 'f/fd/1_minute_at_the_alexa_mall_in_berlin.ogg', titre: '1 minute at the alexa mall in berlin', qui: 'thore', l: 'dp', db: -11, debut: 1, fin: 59 },
  bornes: { f: 'a/af/WWS_PokerMacine.ogg', titre: 'WWS PokerMacine', qui: 'Work With Sounds / Werstas', l: 'by4', db: 4.5, debut: 32, fin: 88 },
  pas: { f: 'd/d5/Church_people_walking_steps_with_reverb.ogg', titre: 'Church people walking steps with reverb', qui: 'stephan', l: 'dp', db: -11, debut: 2, fin: 30 },
};
const AIRS = {
  carefree: ['f/f5/Carefree_%28ISRC_USUAN1400037%29.mp3', 'Carefree', 0.4, 0, 'Kevin MacLeod', 'by3'],
  studyAndRelax: ['9/9c/Study_And_Relax_by_Kevin_MacLeod.ogg', 'Study and Relax', -0.4, 0, 'Kevin MacLeod', 'by4'],
  n12Mornings: ['4/47/Jason_Shaw_-_12_MORNINGS.ogg', '12 Mornings', -8.4, 0, 'Jason Shaw', 'by3us'],
  ukuleleRising: ['4/4e/Squire_Tuck_-_Ukulele_Rising.ogg', 'Ukulele Rising', -3.6, 0.1, 'Squire Tuck', 'by4'],
  oneFineDay: ['2/2c/Jason_Shaw_-_ONE_FINE_DAY.ogg', 'One Fine Day', -6.8, 0, 'Jason Shaw', 'by3us'],
  greenLeaves: ['e/ec/Jason_Shaw_-_GREEN_LEAVES.ogg', 'Green Leaves', -3.7, 0, 'Jason Shaw', 'by3us'],
  mellsParade: ['b/bc/Broke_For_Free_-_05_-_Mells_Parade.ogg', 'Mell’s Parade', -8.6, 0, 'Broke For Free', 'by3'],
  vibeAce: ['7/7c/Kevin_MacLeod_-_Vibe_Ace.ogg', 'Vibe Ace', -2.8, 0, 'Kevin MacLeod', 'by3'],
  farmer: ['b/b5/Infraction_-_The_Farmer_%28Acoustic_Folk_Instrumental%29.opus', 'The Farmer', -6.2, 0.6, 'Infraction - No Copyright Music', 'by3'],
  vivaldiPrintempsLaccordeon: ['e/e0/Paul_De_Bra_-_Vivaldi%27s_Spring%2C_RV_269_-_I._Allegro_%28Accordion_Orchestra%29.ogg', 'Vivaldi, Le Printemps, à l’accordéon', -2.9, 1.3, 'Paul De Bra', 'by4'],
  gymnopedie1: ['a/a6/Satie_Gymnopedie_No_1_performed_by_Michael_Laucke.flac', 'Satie, Gymnopédie n° 1, à la guitare', 0.8, 0, 'Michael Laucke', 'dp'],
  casaBossaNova: ['7/70/Casa_Bossa_Nova_%28ISRC_USUAN1600012%29.mp3', 'Casa Bossa Nova', -5.6, 2, 'Kevin MacLeod', 'by3'],
  gymnopedie2: ['3/3d/Satie_Gymnopedie_No_2_performed_by_Michael_Laucke.flac', 'Satie, Gymnopédie n° 2, à la guitare', 0.7, 0, 'Michael Laucke', 'dp'],
  gymnopedie3: ['d/db/Satie_Gymnopedie_No_3_performed_by_Michael_Laucke.flac', 'Satie, Gymnopédie n° 3, à la guitare', 0.8, 0, 'Michael Laucke', 'dp'],
  pachelbelCanon: ['5/59/Kevin_MacLeod_-_Canon_in_D_Major.ogg', 'Pachelbel, Canon', 1.7, 0.2, 'Kevin MacLeod', 'by3'],
  schumannGensPays: ['c/ce/Robert_Schumann_-_scenes_from_childhood%2C_op._15_-_i._of_foreign_lands_and_peoples.ogg', 'Schumann, Gens et pays étrangers', 5.8, 0.5, 'Musopen', 'dp'],
  bachInvention8: ['0/02/J.S._Bach%27s_Invention_8_%28BWV_779%29_on_harpsichord.ogg', 'Bach, Invention n° 8, au clavecin', -6.2, 0, 'Michael Bednarek', 'cc0'],
  aria: ['e/e6/Kimiko_Ishizaka_-_01_-_Aria.ogg', 'Bach, Variations Goldberg, Aria', 7.6, 1.6, 'Kimiko Ishizaka', 'cc0'],
  arcadia: ['9/91/Arcadia_%28ISRC_USUAN1100326%29.mp3', 'Arcadia', 0, 0.2, 'Kevin MacLeod', 'by3'],
  debussyDanseSacree: ['b/b2/Danse_Sacr%C3%A9e.ogg', 'Debussy, Danse sacrée, à la harpe', 6.8, 0.7, 'US Marine Chamber Orchestra, Karen Grimsey à la harpe', 'dp'],
  acousticMeditation: ['c/cb/Jason_Shaw_-_ACOUSTIC_MEDITATION.ogg', 'Acoustic Meditation', -9.8, 0, 'Jason Shaw', 'by3us'],
  riverMeditation: ['2/27/Jason_Shaw_-_RIVER_MEDITATION.ogg', 'River Meditation', -7.8, 0, 'Jason Shaw', 'by3us'],
  debussyClairLune: ['b/be/Clair_de_lune_%28Claude_Debussy%29_Suite_bergamasque.ogg', 'Debussy, Clair de lune', -2.1, 2.5, 'Laurens Goedhart', 'by3'],
  september: ['f/fa/Kai_Engel_-_02_-_September.ogg', 'September', 0.4, 0, 'Kai Engel', 'by4'],
  gnossienne1: ['9/91/Satie_-_Gnossienne_1.ogg', 'Satie, Gnossienne n° 1', 9.9, 1.2, 'La Pianista', 'dp'],
  schumannReverie: ['0/06/Robert_Schumann_-_scenes_from_childhood%2C_op._15_-_vii._dreaming.ogg', 'Schumann, Rêverie', 9.8, 0.5, 'Musopen', 'dp'],
  variation13: ['4/49/Kimiko_Ishizaka_-_14_-_Variatio_13_a_2_Clav.ogg', 'Bach, Variations Goldberg, Variation 13', 5.5, 0, 'Kimiko Ishizaka', 'cc0'],
  backedVibes: ['4/4d/Kevin_MacLeod_-_Backed_Vibes_Clean.ogg', 'Backed Vibes', -7.3, 0, 'Kevin MacLeod', 'by3'],
  dayBird: ['7/73/Broke_For_Free_-_03_-_Day_Bird.ogg', 'Day Bird', -10.3, 0, 'Broke For Free', 'by3'],
  nightOwl: ['6/68/Broke_For_Free_-_01_-_Night_Owl.ogg', 'Night Owl', -9.6, 0, 'Broke For Free', 'by3'],
  spacialWinds: ['e/e0/Spacial_Winds_%28ISRC_USUAN1100203%29.mp3', 'Spacial Winds', 3.7, 0.1, 'Kevin MacLeod', 'by3'],
  crescentMoon: ['5/51/Purrple_Cat_-_Crescent_Moon.ogg', 'Crescent Moon', -6.1, 0.5, 'Purrple Cat', 'by4'],
  spyGlass: ['7/7c/Spy_Glass_%28ISRC_USUAN1500058%29.mp3', 'Spy Glass', -2.1, 0.4, 'Kevin MacLeod', 'by3'],
  investigations: ['8/83/Investigations_%28ISRC_USUAN1100646%29.mp3', 'Investigations', -2.6, 0, 'Kevin MacLeod', 'by3'],
  funBottle: ['6/69/Fun_in_a_Bottle_%28ISRC_USUAN1300047%29.mp3', 'Fun in a Bottle', -3, 0, 'Kevin MacLeod', 'by3'],
  whimsyGroove: ['b/bf/Whimsy_Groove_%28ISRC_USUAN1100011%29.mp3', 'Whimsy Groove', -2.7, 0.4, 'Kevin MacLeod', 'by3'],
  runningWaters: ['5/5c/Jason_Shaw_-_RUNNING_WATERS.ogg', 'Running Waters', -9.5, 0, 'Jason Shaw', 'by3us'],
  april: ['f/f5/Kai_Engel_-_05_-_April.ogg', 'April', -2.9, 0.5, 'Kai Engel', 'by4'],
  newWorld: ['b/b5/TRG_Banks_-_06_-_New_world.ogg', 'New World', -7.9, 0, 'TRG Banks', 'cc0'],
  ujangongMix: ['f/fe/Kevin_MacLeod_-_Ujangong_Mix.ogg', 'Ujangong Mix', -4.8, 0.4, 'Kevin MacLeod', 'by3'],
  cheeZeeJungle: ['2/2d/Chee_Zee_Jungle_%28ISRC_USUAN1100684%29.mp3', 'Chee Zee Jungle', -7.8, 0, 'Kevin MacLeod', 'by3'],
  haendelSarabandeLaccordeon: ['9/9f/Sarabande%2C_from_Harpsichord_Suite_HWV_437%2C_G.F._Handel_-_Accordion_arrangement_by_Paul_De_Bra.opus', 'Haendel, Sarabande, à l’accordéon', -3.2, 1.5, 'Paul De Bra', 'by3'],
  pippinHunchback: ['8/82/Kevin_MacLeod_-_Pippin_the_Hunchback.ogg', 'Pippin the Hunchback', -1.8, 0, 'Kevin MacLeod', 'by3'],
  variation2: ['9/9e/Kimiko_Ishizaka_-_03_-_Variatio_2_a_1_Clav.ogg', 'Bach, Variations Goldberg, Variation 2', 4.2, 0, 'Kimiko Ishizaka', 'cc0'],
  heroicAge: ['4/44/Heroic_Age_%28ISRC_USUAN1100848%29.mp3', 'Heroic Age', -4.7, 0.9, 'Kevin MacLeod', 'by3'],
  bossaAntigua: ['6/60/Bossa_Antigua_%28ISRC_USUAN1700069%29.mp3', 'Bossa Antigua', 1.3, 0.3, 'Kevin MacLeod', 'by3'],
  lobbyTime: ['e/e9/Lobby_Time_%28ISRC_USUAN1600054%29.mp3', 'Lobby Time', -4.1, 1.2, 'Kevin MacLeod', 'by3'],
  acidjazz: ['2/26/Kevin_MacLeod_-_AcidJazz.ogg', 'AcidJazz', -2.9, 0, 'Kevin MacLeod', 'by3'],
  cafeMusette: ['9/96/%E3%80%90%E7%84%A1%E6%96%99%E3%83%95%E3%83%AA%E3%83%BCBGM%E3%80%91%E3%81%8A%E3%81%97%E3%82%83%E3%82%8C%E3%81%AA%E3%82%AB%E3%83%95%E3%82%A7BGM%E3%80%8CCafe_Musette%E3%80%8D.opus', 'Cafe Musette', -10, 0.6, 'PeriTune', 'by3'],
  forkAndSpoon: ['b/b1/Fork_and_Spoon_%28ISRC_USUAN1100226%29.mp3', 'Fork and Spoon', -2.4, 0, 'Kevin MacLeod', 'by3'],
  noFrillsCumbia: ['3/35/No_Frills_Cumbia_%28ISRC_USUAN1100275%29.mp3', 'No Frills Cumbia', -3, 0.3, 'Kevin MacLeod', 'by3'],
  behindYourWindow: ['0/02/Kai_Engel_-_04_-_Behind_Your_Window.ogg', 'Behind Your Window', 0.4, 0, 'Kai Engel', 'by4'],
  daysGoneBy: ['1/10/Scott_Holmes_-_03_-_Days_Gone_by.ogg', 'Days Gone By', -2.9, 4.4, 'Scott Holmes', 'by4'],
  serenity: ['2/2d/Jason_Shaw_-_SERENITY.ogg', 'Serenity', -6.4, 0, 'Jason Shaw', 'by3us'],
  bathedLight: ['e/e6/Kevin_MacLeod_-_Bathed_in_the_Light.ogg', 'Bathed in the Light', -2.7, 0.1, 'Kevin MacLeod', 'by3'],
  sunset: ['a/af/Kai_Engel_-_09_-_Sunset.ogg', 'Sunset', 2.3, 0, 'Kai Engel', 'by4'],
  scarlattiSonateK: ['1/16/Domenico_Scarlatti_-_Sonate_en_r%C3%A9_majeur_Kk._430_%28Wanda_Landowska%2C_1934%29.flac', 'Scarlatti, Sonate K. 430, au clavecin (1934)', 5, 0.2, 'Wanda Landowska', 'dp'],
  mapleLeafRag: ['1/18/Maple_Leaf_Rag_by_Kevin_MacLeod.ogg', 'Maple Leaf Rag', -3.9, 0.3, 'Kevin MacLeod', 'by4'],
  frogLegsRag: ['3/3e/Frogs_Legs_Rag_by_Kevin_MacLeod.ogg', 'Frog Legs Rag', -3.1, 0.2, 'Kevin MacLeod', 'by4'],
  radioMartini: ['c/c4/Kevin_MacLeod_-_Radio_Martini.ogg', 'Radio Martini', -0.5, 1, 'Kevin MacLeod', 'by3'],
  pinballSpring: ['f/f6/Pinball_Spring_%28ISRC_USUAN1100741%29.mp3', 'Pinball Spring', -8.8, 0, 'Kevin MacLeod', 'by3'],
  tetrosArcadeCabinet: ['1/17/Komiku_-_27_-_Tetros_Arcade_Cabinet.ogg', 'Tetros Arcade Cabinet', -1.4, 0, 'Komiku', 'cc0'],
  moonFlight: ['e/e2/Zero-project_-_10_-_Moon_flight.ogg', 'Moon Flight', -4, 6, 'zero-project', 'by3'],
  amazingPlan: ['6/67/Amazing_Plan_%28ISRC_USUAN1100737%29.mp3', 'Amazing Plan', -2.9, 0, 'Kevin MacLeod', 'by3'],
  funkorama: ['7/7c/Funkorama_%28MacLeod%2C_Kevin%29_%28ISRC_USUAN1100474%29.oga', 'Funkorama', -4.5, 0, 'Kevin MacLeod', 'by3us'],
  discoLounge: ['b/be/Disco_Lounge_%28ISRC_USUAN1100602%29.mp3', 'Disco Lounge', -6.2, 0, 'Kevin MacLeod', 'by3'],
  musicBoxPleasant: ['c/c5/%E3%80%90%E7%84%A1%E6%96%99%E3%83%95%E3%83%AA%E3%83%BCBGM%E3%80%91%E6%A5%BD%E3%81%97%E3%81%84%E3%82%AA%E3%83%AB%E3%82%B4%E3%83%BC%E3%83%AB%E3%80%8CMusic-box_Pleasant%E3%80%8D.opus', 'Music-box Pleasant', -2.4, 0.8, 'PeriTune', 'by3'],
  teddyBearWaltz: ['e/e5/Teddy_Bear_Waltz_%28ISRC_USUAN1700064%29.mp3', 'Teddy Bear Waltz', -2.5, 0.1, 'Kevin MacLeod', 'by3'],
  happyBoyTheme: ['5/57/Happy_Boy_Theme_%28ISRC_USUAN1100647%29.mp3', 'Happy Boy Theme', -10.4, 1.5, 'Kevin MacLeod', 'by3'],
  feelGoodRock: ['b/b3/Audionautix-com-ccby-feelgoodrock.mp3', 'Feel Good Rock', -11.6, 0.5, 'Jason Shaw (music by audionautix.com)', 'by3'],
  bushwickTarentella: ['2/2d/Kevin_MacLeod_-_Bushwick_Tarentella.ogg', 'Bushwick Tarentella', -6.1, 1.5, 'Kevin MacLeod', 'by3'],
  surfShimmy: ['c/c3/Surf_Shimmy_%28ISRC_USUAN1700018%29.mp3', 'Surf Shimmy', -4.6, 1, 'Kevin MacLeod', 'by3'],
  merryGo: ['f/fb/Merry_Go_%28ISRC_USUAN1100731%29.mp3', 'Merry Go', -2.8, 0.1, 'Kevin MacLeod', 'by3'],
  wagonWheel: ['4/4b/Wagon_Wheel_%28ISRC_USUAN1500051%29.mp3', 'Wagon Wheel', -2.8, 0, 'Kevin MacLeod', 'by3'],
  n1984: ['2/20/1984_by_Frank_Schroeter.ogg', '1984', -5.9, 0, 'Frank Schroeter', 'by4'],
  mendelssohnChantPrintemps: ['f/fd/ROSA_Pianist_-_Mendelssohn%27s_Songs_Without_Words%2C_Book_5%2C_Op_62%2C_No._6%2C_Allegretto_grazioso_%28Spring_Song%29%2C_MWV_U_161.ogg', 'Mendelssohn, Chant du printemps', -2.7, 0, 'ROSA Pianist', 'by3'],
  palomaLorgueBarbarie: ['5/5b/Orgue_de_barbarie.ogg', 'La Paloma, à l’orgue de Barbarie', -3.1, 0.3, 'aldor', 'dp'],
  variation19: ['1/1e/Kimiko_Ishizaka_-_20_-_Variatio_19_a_1_Clav.ogg', 'Bach, Variations Goldberg, Variation 19', 4.2, 0, 'Kimiko Ishizaka', 'cc0'],
  swimmingWithFish: ['3/38/Komiku_-_39_-_Swimming_with_the_fish.ogg', 'Swimming with the Fish', 9.9, 0, 'Komiku', 'cc0'],
  waterDropletsOn: ['a/a1/Water_Droplets_on_the_River_%28ISRC_USUAN1100427%29.mp3', 'Water Droplets on the River', -2.9, 0.1, 'Kevin MacLeod', 'by3'],
  strawberry: ['6/65/Komiku_-_60_-_The_Strawberry.ogg', 'The Strawberry', 4.7, 0, 'Komiku', 'cc0'],
  warmSunset: ['4/45/Warm_Sunset_by_MusicLFiles.ogg', 'Warm Sunset', -6.3, 0.6, 'MusicLFiles', 'by4'],
  bumbaCrossing: ['5/55/Bumba_Crossing_%28ISRC_USUAN1500031%29.mp3', 'Bumba Crossing', -5.2, 0, 'Kevin MacLeod', 'by3'],
  wind: ['1/19/Komiku_-_13_-_The_Wind.ogg', 'The Wind', 1.2, 0, 'Komiku', 'cc0'],
  gaslampFunworks: ['3/32/Gaslamp_Funworks_%28ISRC_USUAN1100826%29.mp3', 'Gaslamp Funworks', -5.4, 0, 'Kevin MacLeod', 'by3'],
  misterExposition: ['c/cb/Mister_Exposition_%28ISRC_USUAN1100156%29.mp3', 'Mister Exposition', -2.1, 0.2, 'Kevin MacLeod', 'by3'],
  monkeysSpinningMonkeys: ['e/e9/Monkeys_Spinning_Monkeys_%28ISRC_USUAN1400011%29.mp3', 'Monkeys Spinning Monkeys', -2, 0, 'Kevin MacLeod', 'by3'],
  nightOnDocks: ['2/2d/Kevin_MacLeod_-_Night_on_the_Docks_-_Sax.ogg', 'Night on the Docks', 2.4, 11.8, 'Kevin MacLeod', 'by3'],
  gnossienne3: ['1/10/Gnossienne_3_%28Satie%29.ogg', 'Satie, Gnossienne n° 3', 11, 2, 'La Pianista', 'dp'],
  sheMovedMountains: ['6/6c/Scott_Buckley_-_She_Moved_Mountains.oga', 'She Moved Mountains', -2.1, 1.8, 'Scott Buckley', 'by4'],
  iKnewGuy: ['0/02/Kevin_MacLeod_-_I_Knew_a_Guy.ogg', 'I Knew a Guy', -1.9, 0, 'Kevin MacLeod', 'by3'],
  gnossienne4: ['e/e9/Gnossienne_4_%28Satie%29.ogg', 'Satie, Gnossienne n° 4', 8.5, 1.2, 'La Pianista', 'dp'],
  voltaic: ['3/37/Voltaic_%28ISRC_USUAN1600056%29.mp3', 'Voltaic', -3.9, 0, 'Kevin MacLeod', 'by3'],
  drivingNight: ['0/0d/Driving_to_the_Night_by_Frank_Schroeter.ogg', 'Driving to the Night', -6.4, 0, 'Frank Schroeter', 'by4'],
  ittyBitty8: ['5/54/Itty_Bitty_8_Bit_%28ISRC_USUAN1100764%29.mp3', 'Itty Bitty 8 Bit', -6.4, 0, 'Kevin MacLeod', 'by3'],
  spaceMtv: ['f/f1/Komiku_-_33_-_Space_MTV.ogg', 'Space MTV', -0.1, 0, 'Komiku', 'cc0'],
  introductionYourAdventure: ['4/4e/Komiku_-_01_-_Introduction_to_your_adventure.ogg', 'Introduction to Your Adventure', -5.8, 0.1, 'Komiku', 'cc0'],
  professorUmlaut: ['3/3f/Professor_Umlaut_%28ISRC_USUAN1600020%29.mp3', 'Professor Umlaut', -3, 0, 'Kevin MacLeod', 'by3'],
  sneakySnitch: ['3/3d/Sneaky_Snitch_by_Kevin_MacLeod.ogg', 'Sneaky Snitch', -2.9, 0, 'Kevin MacLeod', 'by4'],
  cheeryMonday: ['7/7d/Cheery_Monday_by_Kevin_MacLeod.ogg', 'Cheery Monday', -8.2, 0.1, 'Kevin MacLeod', 'by4'],
  dancesAndDames: ['2/23/Kevin_MacLeod_-_Dances_and_Dames.ogg', 'Dances and Dames', -5, 0.6, 'Kevin MacLeod', 'by3'],
  montego: ['f/f0/Montego_%28ISRC_USUAN1100808%29.mp3', 'Montego', -7.3, 0, 'Kevin MacLeod', 'by3'],
};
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
  // une vraie fête foraine, à Toulouse
  lunapark: {
    fond: { f: '9/9c/La_fete_foraine.ogg', titre: 'La fete foraine', qui: 'aldor', l: 'dp', db: -15.5, debut: 59, fin: 119 },
    musiques: { morceaux: [
      ['3/37/Carousel_Waltz.ogg', 'Carousel Waltz', -4.2, 0, 'CHallSmith (Craig)', 'cc0'],
      ['8/82/Journey_To_The_80s_by_Frank_Schroeter.ogg', 'Journey to the 80s', -5.8, 0.5, 'Frank Schroeter', 'by4'],
      ['0/04/Eighties_Action_%28ISRC_USUAN1100243%29.mp3', 'Eighties Action', -3.8, 0, 'Kevin MacLeod', 'by3'],
      ['9/98/Disco_con_Tutti_%28ISRC_USUAN1200091%29.mp3', 'Disco con Tutti', -6.2, 0, 'Kevin MacLeod', 'by3'],
    ] },
  },
  // une machine à sous d’autrefois, des pièces qui tombent
  arcade: {
    fond: { f: 'a/af/WWS_PokerMacine.ogg', titre: 'WWS PokerMacine', qui: 'Work With Sounds / Werstas', l: 'by4', db: -0.5, debut: 2, fin: 31 },
    fond2: { f: '2/2d/Coins_dropped_in_metallic_moneybox.ogg', titre: 'Coins dropped in metallic moneybox', qui: 'ezwa', l: 'dp', db: -2.5, debut: 0, fin: 7 },
    musiques: { morceaux: [
      ['5/54/Itty_Bitty_8_Bit_%28ISRC_USUAN1100764%29.mp3', 'Itty Bitty 8 Bit', -6.4, 0, 'Kevin MacLeod', 'by3'],
      ['f/f6/Pinball_Spring_%28ISRC_USUAN1100741%29.mp3', 'Pinball Spring', -8.8, 0, 'Kevin MacLeod', 'by3'],
      ['e/e5/Eric_Skiff_-_09_-_Come_and_Find_Me_-_B_mix.ogg', 'Come and Find Me', -2.9, 0, 'Eric Skiff', 'by3'],
      ['2/20/1984_by_Frank_Schroeter.ogg', '1984', -5.9, 0, 'Frank Schroeter', 'by4'],
    ] },
  },
  // une grande ville un dimanche matin, des musiciens au loin, une partie de ping-pong
  skatepark: {
    fond: { f: '4/4a/Sunday_in_the_center_of_Mexico_City_%28close_to_Alameda_Park%29%2C_Schoeps_MS_Setup.flac', titre: 'Sunday in the center of Mexico City (close to Alameda Park), Schoeps MS Setup', qui: 'Felix Blume', l: 'cc0', db: -7, debut: 143, fin: 203 },
    fond2: { f: '7/72/Ping_pong.ogg', titre: 'Ping pong', qui: 'aldor', l: 'dp', db: -13.5, debut: 2, fin: 14 },
    musiques: { morceaux: [
      ['1/12/Loyalty_Freak_Music_-_13_-_Ghost_Surf_Rock.ogg', 'Ghost Surf Rock', -7.7, 0, 'Loyalty Freak Music', 'cc0'],
      ['7/7c/Funkorama_%28MacLeod%2C_Kevin%29_%28ISRC_USUAN1100474%29.oga', 'Funkorama', -4.5, 0, 'Kevin MacLeod', 'by3us'],
      ['d/dd/Komiku_-_CHIEN_SNOWBOARD_96%27_Demo_Edition_Official_Soundtrack_-_09_The_Baddy.ogg', 'The Baddy', -3.9, 0, 'Komiku', 'cc0'],
      ['b/b3/Audionautix-com-ccby-feelgoodrock.mp3', 'Feel Good Rock', -11.6, 0.5, 'Jason Shaw (music by audionautix.com)', 'by3'],
    ] },
  },
  // l’écho du bassin couvert, une petite éclaboussure
  piscine: {
    fond: { f: '5/5b/Indoor_swimming_pool_hall.ogg', titre: 'Indoor swimming pool hall', qui: 'stephan', l: 'dp', db: -9, debut: 4, fin: 64 },
    fond2: { f: '8/83/Bathtub_water_splashes.ogg', titre: 'Bathtub water splashes', qui: 'gradha', l: 'dp', db: -2, debut: 16, fin: 24 },
    musiques: { morceaux: [
      ['d/d2/Komiku_-_05_-_Surfing.ogg', 'Surfing', -4.5, 0, 'Komiku', 'cc0'],
      ['f/f0/Montego_%28ISRC_USUAN1100808%29.mp3', 'Montego', -7.3, 0, 'Kevin MacLeod', 'by3'],
      ['5/5a/Komiku_-_09_-_Glouglou.ogg', 'Glouglou', -5, 0, 'Komiku', 'cc0'],
      ['1/10/Happy_Bee_-_Surf_%28ISRC_USUAN1300015%29.mp3', 'Happy Bee (surf)', -8, 0, 'Kevin MacLeod', 'by3'],
    ] },
  },
  // des enfants dans l’eau, une vague qui se retire
  aquaparc: {
    fond: { f: '2/26/Indoor_swimming_pool_children.ogg', titre: 'Indoor swimming pool children', qui: 'stephan', l: 'dp', db: -1, debut: 2, fin: 52 },
    fond2: { f: '6/60/Water_over_rocks_as_tide_recedes.ogg', titre: 'Water over rocks as tide recedes', qui: 'earthcalling', l: 'dp', db: -13, debut: 1, fin: 15 },
    musiques: { morceaux: [
      ['f/f1/Maccary_Bay_%28ISRC_USUAN1500019%29.mp3', 'Maccary Bay', -5.4, 1.4, 'Kevin MacLeod', 'by3'],
      ['a/a4/Tiki_Bar_Mixer_by_Kevin_MacLeod.ogg', 'Tiki Bar Mixer', -4, 0, 'Kevin MacLeod', 'by4'],
      ['d/da/Chee_Zee_Beach_%28ISRC_USUAN1100686%29.mp3', 'Chee Zee Beach', -8.2, 0, 'Kevin MacLeod', 'by3'],
      ['8/83/Audionautix-com-ccby-sidewayssamba.mp3', 'Sideways Samba', -6.9, 0.5, 'Jason Shaw (music by audionautix.com)', 'by3'],
    ] },
  },
  // les vaches à l’étable, le coq de temps en temps
  campagne: {
    fond: { f: 'c/ca/WWS_Cattleshed.ogg', titre: 'WWS Cattleshed', qui: 'Work With Sounds / Museum of Municipal Engineering', l: 'by4', db: 6.5, debut: 5, fin: 65 },
    fond2: { f: '0/0d/Medium_rooster_crowing.ogg', titre: 'Medium rooster crowing', qui: 'alys', l: 'dp', db: -23, debut: 0, fin: 7.5 },
    musiques: { morceaux: [
      ['4/4b/Wagon_Wheel_%28ISRC_USUAN1500051%29.mp3', 'Wagon Wheel', -2.8, 0, 'Kevin MacLeod', 'by3'],
      ['2/2b/Jason_Shaw_-_HOEDOWN.ogg', 'Hoedown', -3, 0.4, 'Jason Shaw', 'by3us'],
      ['2/27/Jason_Shaw_-_IN_THE_FIELD.ogg', 'In the Field', -8.5, 0.1, 'Jason Shaw', 'by3us'],
      ['0/0e/Paul_De_Bra_-_Vivaldi%27s_Autumn%2C_RV_293_-_I._Allegro_%28Accordion_Orchestra%29.ogg', 'Vivaldi, L’Automne, à l’accordéon', -3, 2, 'Paul De Bra', 'by4'],
    ] },
  },
  // des conversations tranquilles, la machine à expresso
  coffeeshop: {
    fond: { f: '5/54/Cafe_ambiance.ogg', titre: 'Cafe ambiance', qui: 'Marble Toast', l: 'cc0', db: -13, debut: 2, fin: 60 },
    fond2: { f: 'd/d7/Espresso_machine.ogg', titre: 'Espresso machine', qui: 'hugh', l: 'dp', db: 0.5, debut: 1, fin: 20 },
    musiques: { morceaux: [
      ['4/45/Warm_Sunset_by_MusicLFiles.ogg', 'Warm Sunset', -6.3, 0.6, 'MusicLFiles', 'by4'],
      ['b/b5/Infraction_-_The_Farmer_%28Acoustic_Folk_Instrumental%29.opus', 'The Farmer', -6.2, 0.6, 'Infraction - No Copyright Music', 'by3'],
      ['1/1e/Audionautix-com-ccby-redwoodtrail.mp3', 'Redwood Trail', -7.4, 0.7, 'Jason Shaw', 'by3'],
      ['f/f5/Carefree_%28ISRC_USUAN1400037%29.mp3', 'Carefree', 0.4, 0, 'Kevin MacLeod', 'by3'],
    ] },
  },
  // la rue sous les fenêtres, une craie qui court au tableau
  // une nuit en forêt, une chouette au loin, une porte qui grince
  cabane: {
    fond: { f: 'e/ef/Tawny_owl_calling_at_night_in_Tuntorp%2C_Brastad%2C_Sweden.ogg', titre: 'Tawny owl calling at night in Tuntorp, Brastad, Sweden', qui: 'W.carter', l: 'by4', db: 3.5, debut: 235, fin: 295 },
    fond2: { f: '1/15/Squeaky_door.ogg', titre: 'Squeaky door', qui: 'leonmire', l: 'dp', db: -6.5, debut: 0, fin: 8 },
    musiques: { morceaux: [
      ['b/b1/Fork_and_Spoon_%28ISRC_USUAN1100226%29.mp3', 'Fork and Spoon', -2.4, 0, 'Kevin MacLeod', 'by3'],
      ['8/8e/Batty_McFaddin_%28ISRC_USUAN1200003%29.mp3', 'Batty McFaddin', -2.9, 0, 'Kevin MacLeod', 'by3'],
      ['1/1b/Loyalty_Freak_Music_-_01_-_Monster_Parade.ogg', 'Monster Parade', -6.6, 0, 'Loyalty Freak Music', 'cc0'],
      ['8/83/Investigations_%28ISRC_USUAN1100646%29.mp3', 'Investigations', -2.6, 0, 'Kevin MacLeod', 'by3'],
    ] },
  },
  // une mare qui bavarde, des canards qui amerrissent
  absurdie: {
    fond: { f: 'f/fe/Nature_sounds_ambience_in_a_Dordogne_pond.ogg', titre: 'Nature sounds ambience in a Dordogne pond', qui: 'Glaneur de sons', l: 'by3', db: -5.5, debut: 1, fin: 56 },
    fond2: { f: 'b/b4/Ducks_landing_in_water.ogg', titre: 'Ducks landing in water', qui: 'U.S. Fish and Wildlife Service', l: 'dp', db: -1.5, debut: 0, fin: 9 },
    musiques: { morceaux: [
      ['e/e9/Monkeys_Spinning_Monkeys_%28ISRC_USUAN1400011%29.mp3', 'Monkeys Spinning Monkeys', -2, 0, 'Kevin MacLeod', 'by3'],
      ['d/d2/Scheming_Weasel_%28faster_version%29_%28ISRC_USUAN1100085%29.mp3', 'Scheming Weasel (version rapide)', 1.6, 0.4, 'Kevin MacLeod', 'by3'],
      ['a/a4/Royal_Banana_%28ISRC_USUAN1100091%29.mp3', 'Royal Banana', -0.1, 0, 'Kevin MacLeod', 'by3'],
      ['c/c3/Kevin_MacLeod_-_Fluffing_a_Duck.ogg', 'Fluffing a Duck', -3, 0, 'Kevin MacLeod', 'by3'],
    ] },
  },
  // sous l’eau, une baleine très loin
  recif: {
    fond: { f: '2/24/Underwater_sound_of_a_river.mp3', titre: 'Underwater sound of a river', qui: 'Thomas Bresson', l: 'by4', db: -8, debut: 1, fin: 32 },
    fond2: { f: '1/13/Humpbackwhale2.ogg', titre: 'Humpbackwhale2', qui: 'Spyrogumas', l: 'cc0', db: -19.5, debut: 17, fin: 37 },
    musiques: { morceaux: [
      ['3/38/Komiku_-_39_-_Swimming_with_the_fish.ogg', 'Swimming with the Fish', 9.9, 0, 'Komiku', 'cc0'],
      ['6/69/Komiku_-_46_-_Merfolk_Music_Box.ogg', 'Merfolk Music Box', -0.6, 0, 'Komiku', 'cc0'],
      ['a/a1/Water_Droplets_on_the_River_%28ISRC_USUAN1100427%29.mp3', 'Water Droplets on the River', -2.9, 0.1, 'Kevin MacLeod', 'by3'],
      ['c/c9/Audionautix-com-ccby-oceanfloor.mp3', 'Ocean Floor', -9.2, 0.2, 'Jason Shaw (music by audionautix.com)', 'by3'],
    ] },
  },
  // des pas qui résonnent sous les voûtes, un carillon enchanté
  // les oiseaux ont repris la ville, un carillon oublié dans le vent
  ruines: {
    fond: { f: '3/33/R%C3%A9veil_des_oiseaux.ogg', titre: 'Réveil des oiseaux', qui: 'Joseph Sardin', l: 'cc0', db: -10.5, debut: 56, fin: 116 },
    fond2: { f: '2/28/Windchime.ogg', titre: 'Windchime', qui: 'stephan', l: 'dp', db: -15.5, debut: 2, fin: 20 },
    musiques: { morceaux: [
      ['b/b5/TRG_Banks_-_06_-_New_world.ogg', 'New World', -7.9, 0, 'TRG Banks', 'cc0'],
      ['1/10/Scott_Holmes_-_03_-_Days_Gone_by.ogg', 'Days Gone By', -2.9, 4.4, 'Scott Holmes', 'by4'],
      ['6/6b/Jason_Shaw_-_PIONEERS.ogg', 'Pioneers', -10.7, 0.4, 'Jason Shaw', 'by3us'],
      ['1/19/Komiku_-_13_-_The_Wind.ogg', 'The Wind', 1.2, 0, 'Komiku', 'cc0'],
    ] },
  },
  // des toucans sous la verrière, des gouttes qui tombent
  serre: {
    fond: { f: '8/87/404114_felix-blume_toucans-singing-in-the-amazonian-rainforest-brazil.ogg', titre: '404114 felix-blume toucans-singing-in-the-amazonian-rainforest-brazil', qui: 'Felix Blume', l: 'cc0', db: -11.5, debut: 174, fin: 234 },
    fond2: { f: '5/54/Suikinkutsu-LS100128.ogg', titre: 'Suikinkutsu-LS100128', qui: 'Fg2', l: 'dp', db: -12, debut: 3, fin: 20 },
    musiques: { morceaux: [
      ['2/2d/Chee_Zee_Jungle_%28ISRC_USUAN1100684%29.mp3', 'Chee Zee Jungle', -7.8, 0, 'Kevin MacLeod', 'by3'],
      ['b/bf/Whimsy_Groove_%28ISRC_USUAN1100011%29.mp3', 'Whimsy Groove', -2.7, 0.4, 'Kevin MacLeod', 'by3'],
      ['5/55/Bumba_Crossing_%28ISRC_USUAN1500031%29.mp3', 'Bumba Crossing', -5.2, 0, 'Kevin MacLeod', 'by3'],
      ['7/74/Purrple_Cat_-_Forget-Me-Not.ogg', 'Forget-Me-Not', -7.4, 0.5, 'Purrple Cat', 'by4'],
    ] },
  },
  // la rivière de chocolat, des papillotes qu’on froisse
  bonbons: {
    fond: { f: '4/4f/Water_flowing_pouring_trickling.ogg', titre: 'Water flowing pouring trickling', qui: 'stephan', l: 'dp', db: -8, debut: 22, fin: 82 },
    fond2: { f: 'f/f0/Food_wrapper_crumpling.ogg', titre: 'Food wrapper crumpling', qui: 'stilgar', l: 'dp', db: -5, debut: 2, fin: 22 },
    musiques: { morceaux: [
      ['7/7b/Komiku_-_51_-_Chocolate_Valley.ogg', 'Chocolate Valley', 5.5, 0, 'Komiku', 'cc0'],
      ['6/65/Komiku_-_60_-_The_Strawberry.ogg', 'The Strawberry', 4.7, 0, 'Komiku', 'cc0'],
      ['c/c5/%E3%80%90%E7%84%A1%E6%96%99%E3%83%95%E3%83%AA%E3%83%BCBGM%E3%80%91%E6%A5%BD%E3%81%97%E3%81%84%E3%82%AA%E3%83%AB%E3%82%B4%E3%83%BC%E3%83%AB%E3%80%8CMusic-box_Pleasant%E3%80%8D.opus', 'Music-box Pleasant', -2.4, 0.8, 'PeriTune', 'by3'],
      ['e/e5/Teddy_Bear_Waltz_%28ISRC_USUAN1700064%29.mp3', 'Teddy Bear Waltz', -2.5, 0.1, 'Kevin MacLeod', 'by3'],
    ] },
  },
  // l’orage de Zeus, très loin, une harpe qui sonne les heures
  olympe: {
    fond: { f: '3/30/Distant_storm_in_the_city_%285%29.flac', titre: 'Distant storm in the city (5)', qui: 'Matucha', l: 'by3', db: 3.5, debut: 51, fin: 111 },
    fond2: { f: 'b/bc/Kevin_MacLeod_-_Camille_Saint-Sans_Danse_Macabre_-_Isolated_Harp.ogg', titre: 'Kevin MacLeod - Camille Saint-Sans Danse Macabre - Isolated Harp', qui: 'Kevin MacLeod', l: 'by3', db: -7.5, debut: 0, fin: 20 },
    musiques: { morceaux: [
      ['b/b2/Danse_Sacr%C3%A9e.ogg', 'Debussy, Danse sacrée, à la harpe', 6.8, 0.7, 'US Marine Chamber Orchestra, Karen Grimsey à la harpe', 'dp'],
      ['8/8c/17929B-Fantasia.ogg', 'Fantaisie sur Norma, à la harpe (1915)', -2.7, 0.1, 'Francis J. Lapitino', 'dp'],
      ['9/91/Arcadia_%28ISRC_USUAN1100326%29.mp3', 'Arcadia', 0, 0.2, 'Kevin MacLeod', 'by3'],
      ['4/44/Heroic_Age_%28ISRC_USUAN1100848%29.mp3', 'Heroic Age', -4.7, 0.9, 'Kevin MacLeod', 'by3'],
    ] },
  },
  // des fioles qui bouillonnent, une mécanique qu’on remonte
  labo: {
    fond: { f: '4/4b/Water_bubbles_chortling.ogg', titre: 'Water bubbles chortling', qui: 'stephan', l: 'dp', db: -13, debut: 1, fin: 50 },
    fond2: { f: 'a/ab/Winding_a_music_box.ogg', titre: 'Winding a music box', qui: 'ezwa', l: 'dp', db: 6, debut: 0.2, fin: 8.8 },
    musiques: { morceaux: [
      ['3/3f/Professor_Umlaut_%28ISRC_USUAN1600020%29.mp3', 'Professor Umlaut', -3, 0, 'Kevin MacLeod', 'by3'],
      ['6/69/Fun_in_a_Bottle_%28ISRC_USUAN1300047%29.mp3', 'Fun in a Bottle', -3, 0, 'Kevin MacLeod', 'by3'],
      ['8/83/Investigations_%28ISRC_USUAN1100646%29.mp3', 'Investigations', -2.6, 0, 'Kevin MacLeod', 'by3'],
      ['7/7c/Spy_Glass_%28ISRC_USUAN1500058%29.mp3', 'Spy Glass', -2.1, 0.4, 'Kevin MacLeod', 'by3'],
    ] },
  },
  // une vraie friterie bruxelloise, au pied de l’Atomium, et un carillon
  friterie: {
    fond: { f: 'f/fb/WWS_8220Fritkot8221.ogg', titre: 'WWS 8220Fritkot8221', qui: 'Work With Sounds / La Fonderie', l: 'by4', db: -15, debut: 19, fin: 79 },
    fond2: { f: '2/2b/Glockenspiel_Kieler_Rathausturm.flac', titre: 'Glockenspiel Kieler Rathausturm', qui: 'Michael Brandtner', l: 'by4', db: -17, debut: 0.5, fin: 18.5 },
    musiques: { morceaux: [
      ['8/81/Street_parade_with_march_band.ogg', 'Fanfare de carnaval', 3.4, 0, 'stephan', 'dp'],
      ['3/36/When_the_Saints_Go_Marching_In_-_Gateway_Brass_-_United_States_Air_Force_Band_of_the_West.mp3', 'When the Saints Go Marching In', -2.6, 0.4, 'United States Air Force Band of the West', 'dp'],
      ['9/96/%E3%80%90%E7%84%A1%E6%96%99%E3%83%95%E3%83%AA%E3%83%BCBGM%E3%80%91%E3%81%8A%E3%81%97%E3%82%83%E3%82%8C%E3%81%AA%E3%82%AB%E3%83%95%E3%82%A7BGM%E3%80%8CCafe_Musette%E3%80%8D.opus', 'Cafe Musette', -10, 0.6, 'PeriTune', 'by3'],
      ['3/37/Carousel_Waltz.ogg', 'Carousel Waltz', -4.2, 0, 'CHallSmith (Craig)', 'cc0'],
    ] },
  },
  // le marché d’Aligre, une poêle qui chante
  marche: {
    fond: { f: 'f/f3/Le_marche_daligre.ogg', titre: 'Le marche daligre', qui: 'aldor', l: 'dp', db: -13, debut: 36, fin: 96 },
    fond2: { f: '2/2c/Sauteing_leeks.ogg', titre: 'Sauteing leeks', qui: 'hugh', l: 'dp', db: 4.5, debut: 1, fin: 22 },
    musiques: { morceaux: [
      ['5/52/Kevin_MacLeod_-_Off_to_Osaka.ogg', 'Off to Osaka', -3, 0.1, 'Kevin MacLeod', 'by3'],
      ['2/2d/Kevin_MacLeod_-_Bushwick_Tarentella.ogg', 'Bushwick Tarentella', -6.1, 1.5, 'Kevin MacLeod', 'by3'],
      ['0/06/Tabuk_%28ISRC_USUAN1100818%29.mp3', 'Tabuk', -2.8, 0, 'Kevin MacLeod', 'by3'],
      ['3/35/No_Frills_Cumbia_%28ISRC_USUAN1100275%29.mp3', 'No Frills Cumbia', -3, 0.3, 'Kevin MacLeod', 'by3'],
    ] },
  },
  // un jardin plein d’oiseaux, des tasses qui tintent
  merveilles: {
    fond: { f: '2/2f/Birds_chirping_in_a_garden.ogg', titre: 'Birds chirping in a garden', qui: 'Akum20', l: 'cc0', db: 9, debut: 41, fin: 101 },
    fond2: { f: 'c/c9/Chiming_pottery.ogg', titre: 'Chiming pottery', qui: 'stephan', l: 'dp', db: -1.5, debut: 1, fin: 26 },
    musiques: { morceaux: [
      ['0/02/J.S._Bach%27s_Invention_8_%28BWV_779%29_on_harpsichord.ogg', 'Bach, Invention n° 8, au clavecin', -6.2, 0, 'Michael Bednarek', 'cc0'],
      ['1/16/Domenico_Scarlatti_-_Sonate_en_r%C3%A9_majeur_Kk._430_%28Wanda_Landowska%2C_1934%29.flac', 'Scarlatti, Sonate K. 430, au clavecin (1934)', 5, 0.2, 'Wanda Landowska', 'dp'],
      ['3/32/Gaslamp_Funworks_%28ISRC_USUAN1100826%29.mp3', 'Gaslamp Funworks', -5.4, 0, 'Kevin MacLeod', 'by3'],
      ['8/82/Kevin_MacLeod_-_Pippin_the_Hunchback.ogg', 'Pippin the Hunchback', -1.8, 0, 'Kevin MacLeod', 'by3'],
    ] },
  },
  // une salle d’étude presque silencieuse, des pages qu’on tourne
  bibliotheque: {
    fond: { f: 'f/fb/20121112_TU_Delft_Library%2C_quiet_study_room_-_general_ambience_-_SoundCloud_-_el_mar.ogg', titre: '20121112 TU Delft Library, quiet study room - general ambience - SoundCloud - el mar', qui: 'el_mar', l: 'by3', db: 4, debut: 173, fin: 233 },
    fond2: { f: '7/79/Book_paper_pages_assorted.ogg', titre: 'Book paper pages assorted', qui: 'stephan', l: 'dp', db: -2.5, debut: 50, fin: 74 },
    musiques: { morceaux: [
      ['b/be/Clair_de_lune_%28Claude_Debussy%29_Suite_bergamasque.ogg', 'Debussy, Clair de lune', -2.1, 2.5, 'Laurens Goedhart', 'by3'],
      ['c/ce/Robert_Schumann_-_scenes_from_childhood%2C_op._15_-_i._of_foreign_lands_and_peoples.ogg', 'Schumann, Gens et pays étrangers', 5.8, 0.5, 'Musopen', 'dp'],
      ['0/06/Robert_Schumann_-_scenes_from_childhood%2C_op._15_-_vii._dreaming.ogg', 'Schumann, Rêverie', 9.8, 0.5, 'Musopen', 'dp'],
      ['9/9c/Study_And_Relax_by_Kevin_MacLeod.ogg', 'Study and Relax', -0.4, 0, 'Kevin MacLeod', 'by4'],
    ] },
  },
  // le murmure de la foule, les photographes
  gala: {
    fond: { f: 'f/fd/1_minute_at_the_alexa_mall_in_berlin.ogg', titre: '1 minute at the alexa mall in berlin', qui: 'thore', l: 'dp', db: -11, debut: 1, fin: 59 },
    fond2: { f: '0/00/Ausl%C3%B6seger%C3%A4usch_SLR_Serienaufnahme_bis_Puffer_voll.oga', titre: 'Auslösegeräusch SLR Serienaufnahme bis Puffer voll', qui: 'Smial', l: 'cc0', db: -10.5, debut: 2, fin: 10 },
    musiques: { morceaux: [
      ['6/63/Winner_Winner%21_%28ISRC_USUAN1400036%29.mp3', 'Winner Winner!', -3, 0, 'Kevin MacLeod', 'by3'],
      ['b/be/Disco_Lounge_%28ISRC_USUAN1100602%29.mp3', 'Disco Lounge', -6.2, 0, 'Kevin MacLeod', 'by3'],
      ['6/60/Poppers_and_Prosecco_%28ISRC_USUAN1700014%29.mp3', 'Poppers and Prosecco', -2.5, 0, 'Kevin MacLeod', 'by3'],
      ['2/22/Enter_the_Party_%28ISRC_USUAN1100240%29.mp3', 'Enter the Party', -1.9, 0, 'Kevin MacLeod', 'by3'],
    ] },
  },
  // la foule avant le rappel, et des morceaux qui réveillent la fosse
  concert: {
    fond: { f: '1/15/Festival_concert_people_crowd.ogg', titre: 'Festival concert people crowd', qui: 'stephan', l: 'dp', db: -17, debut: 2, fin: 58 },
    musiques: { morceaux: [
      ['b/b3/Audionautix-com-ccby-feelgoodrock.mp3', 'Feel Good Rock', -11.6, 0.5, 'Jason Shaw (music by audionautix.com)', 'by3'],
      ['0/04/Eighties_Action_%28ISRC_USUAN1100243%29.mp3', 'Eighties Action', -3.8, 0, 'Kevin MacLeod', 'by3'],
      ['7/7c/Funkorama_%28MacLeod%2C_Kevin%29_%28ISRC_USUAN1100474%29.oga', 'Funkorama', -4.5, 0, 'Kevin MacLeod', 'by3us'],
      ['9/98/Disco_con_Tutti_%28ISRC_USUAN1200091%29.mp3', 'Disco con Tutti', -6.2, 0, 'Kevin MacLeod', 'by3'],
    ] },
  },
  classe: { fond: FONDS.ecole, fond2: FONDS.craie, musiques: { morceaux: [AIRS.carefree, AIRS.studyAndRelax, AIRS.n12Mornings, AIRS.ukuleleRising] } },
  anglais: { fond: FONDS.pluie, musiques: { morceaux: [AIRS.oneFineDay, AIRS.greenLeaves, AIRS.mellsParade, AIRS.vibeAce] } },
  neerlandais: { fond: FONDS.oiseaux, musiques: { morceaux: [AIRS.n12Mornings, AIRS.farmer, AIRS.oneFineDay, AIRS.vivaldiPrintempsLaccordeon] } },
  espagnol: { fond: FONDS.ville, musiques: { morceaux: [AIRS.gymnopedie1, AIRS.casaBossaNova, AIRS.gymnopedie2, AIRS.gymnopedie3] } },
  allemand: { fond: FONDS.jardin, fond2: FONDS.cloches, musiques: { morceaux: [AIRS.pachelbelCanon, AIRS.schumannGensPays, AIRS.bachInvention8, AIRS.aria] } },
  latin: { fond: FONDS.oiseaux, fond2: FONDS.chants, musiques: { morceaux: [AIRS.arcadia, AIRS.debussyDanseSacree, AIRS.acousticMeditation, AIRS.riverMeditation] } },
  francais: { fond: FONDS.etude, fond2: FONDS.pages, musiques: { morceaux: [AIRS.debussyClairLune, AIRS.september, AIRS.gnossienne1, AIRS.schumannReverie] } },
  maths: { fond: FONDS.etude, fond2: FONDS.craie, musiques: { morceaux: [AIRS.bachInvention8, AIRS.variation13, AIRS.backedVibes, AIRS.dayBird] } },
  physique: { fond: FONDS.espace, musiques: { morceaux: [AIRS.studyAndRelax, AIRS.nightOwl, AIRS.spacialWinds, AIRS.crescentMoon] } },
  chimie: { fond: FONDS.bulles, musiques: { morceaux: [AIRS.spyGlass, AIRS.investigations, AIRS.funBottle, AIRS.vibeAce] } },
  biologie: { fond: FONDS.jardin, musiques: { morceaux: [AIRS.greenLeaves, AIRS.whimsyGroove, AIRS.runningWaters, AIRS.april] } },
  geographie: { fond: FONDS.vent, musiques: { morceaux: [AIRS.newWorld, AIRS.ujangongMix, AIRS.cheeZeeJungle, AIRS.whimsyGroove] } },
  histoire: { fond: FONDS.pages, musiques: { morceaux: [AIRS.haendelSarabandeLaccordeon, AIRS.pippinHunchback, AIRS.variation2, AIRS.heroicAge] } },
  scienceseco: { fond: FONDS.ville, musiques: { morceaux: [AIRS.bossaAntigua, AIRS.lobbyTime, AIRS.acidjazz, AIRS.casaBossaNova] } },
  economie: { fond: FONDS.marche, musiques: { morceaux: [AIRS.cafeMusette, AIRS.carefree, AIRS.forkAndSpoon, AIRS.noFrillsCumbia] } },
  sociologie: { fond: FONDS.ville, musiques: { morceaux: [AIRS.backedVibes, AIRS.behindYourWindow, AIRS.daysGoneBy, AIRS.casaBossaNova] } },
  psychologie: { fond: FONDS.pluie, musiques: { morceaux: [AIRS.gymnopedie2, AIRS.nightOwl, AIRS.riverMeditation, AIRS.serenity] } },
  philosophie: { fond: FONDS.vent, musiques: { morceaux: [AIRS.gnossienne1, AIRS.gymnopedie1, AIRS.bathedLight, AIRS.schumannReverie] } },
  morale: { fond: FONDS.oiseaux, musiques: { morceaux: [AIRS.sunset, AIRS.daysGoneBy, AIRS.carefree, AIRS.dayBird] } },
  religion: { fond: FONDS.jardin, musiques: { morceaux: [AIRS.aria, AIRS.pachelbelCanon, AIRS.schumannReverie, AIRS.bathedLight] } },
  musique: { fond: FONDS.etude, musiques: { morceaux: [AIRS.bachInvention8, AIRS.scarlattiSonateK, AIRS.debussyClairLune, AIRS.mapleLeafRag] } },
  arts: { fond: FONDS.jardin, musiques: { morceaux: [AIRS.frogLegsRag, AIRS.gymnopedie3, AIRS.whimsyGroove, AIRS.ukuleleRising] } },
  medias: { fond: FONDS.ville, musiques: { morceaux: [AIRS.acidjazz, AIRS.backedVibes, AIRS.radioMartini, AIRS.lobbyTime] } },
  informatique: { fond: FONDS.ecole, musiques: { morceaux: [AIRS.pinballSpring, AIRS.tetrosArcadeCabinet, AIRS.studyAndRelax, AIRS.nightOwl] } },
  ia: { fond: FONDS.espace, musiques: { morceaux: [AIRS.moonFlight, AIRS.crescentMoon, AIRS.studyAndRelax, AIRS.spacialWinds] } },
  video: { fond: FONDS.projecteur, musiques: { morceaux: [AIRS.amazingPlan, AIRS.spyGlass, AIRS.radioMartini, AIRS.backedVibes] } },
  audio: { fond: FONDS.ecole, musiques: { morceaux: [AIRS.funkorama, AIRS.vibeAce, AIRS.backedVibes, AIRS.discoLounge] } },
  ecriture: { fond: FONDS.ecole, fond2: FONDS.pages, musiques: { morceaux: [AIRS.musicBoxPleasant, AIRS.teddyBearWaltz, AIRS.carefree, AIRS.happyBoyTheme] } },
  secondaire: { fond: FONDS.ecole, fond2: FONDS.etude, musiques: { morceaux: [AIRS.backedVibes, AIRS.feelGoodRock, AIRS.carefree, AIRS.bushwickTarentella] } },
  sec_francais: { fond: FONDS.pages, fond2: FONDS.etude, musiques: { morceaux: [AIRS.gymnopedie1, AIRS.schumannReverie, AIRS.april, AIRS.whimsyGroove] } },
  sec_anglais: { fond: FONDS.pluie, fond2: FONDS.etude, musiques: { morceaux: [AIRS.surfShimmy, AIRS.lobbyTime, AIRS.n12Mornings, AIRS.frogLegsRag] } },
  sec_neerlandais: { fond: FONDS.vent, fond2: FONDS.etude, musiques: { morceaux: [AIRS.merryGo, AIRS.wagonWheel, AIRS.greenLeaves, AIRS.carefree] } },
  sec_allemand: { fond: FONDS.etude, musiques: { morceaux: [AIRS.bachInvention8, AIRS.schumannGensPays, AIRS.n1984, AIRS.mendelssohnChantPrintemps] } },
  sec_espagnol: { fond: FONDS.oiseaux, fond2: FONDS.etude, musiques: { morceaux: [AIRS.noFrillsCumbia, AIRS.palomaLorgueBarbarie, AIRS.casaBossaNova, AIRS.bossaAntigua] } },
  sec_latin: { fond: FONDS.cloches, fond2: FONDS.etude, musiques: { morceaux: [AIRS.gnossienne1, AIRS.haendelSarabandeLaccordeon, AIRS.variation2, AIRS.heroicAge] } },
  sec_maths: { fond: FONDS.craie, fond2: FONDS.etude, musiques: { morceaux: [AIRS.variation13, AIRS.variation19, AIRS.vibeAce, AIRS.bachInvention8] } },
  sec_sciences: { fond: FONDS.bulles, fond2: FONDS.etude, musiques: { morceaux: [AIRS.arcadia, AIRS.spyGlass, AIRS.investigations, AIRS.dayBird] } },
  sec_physique: { fond: FONDS.etude, musiques: { morceaux: [AIRS.moonFlight, AIRS.spyGlass, AIRS.vibeAce, AIRS.amazingPlan] } },
  sec_chimie: { fond: FONDS.bulles, fond2: FONDS.feu, musiques: { morceaux: [AIRS.swimmingWithFish, AIRS.arcadia, AIRS.waterDropletsOn, AIRS.investigations] } },
  sec_biologie: { fond: FONDS.oiseaux, fond2: FONDS.eau, musiques: { morceaux: [AIRS.dayBird, AIRS.greenLeaves, AIRS.strawberry, AIRS.warmSunset] } },
  sec_geographie: { fond: FONDS.vent, fond2: FONDS.mouettes, musiques: { morceaux: [AIRS.newWorld, AIRS.bumbaCrossing, AIRS.sunset, AIRS.wind] } },
  sec_histoire: { fond: FONDS.pages, fond2: FONDS.feu, musiques: { morceaux: [AIRS.pippinHunchback, AIRS.haendelSarabandeLaccordeon, AIRS.daysGoneBy, AIRS.variation2] } },
  sec_scienceseco: { fond: FONDS.pieces, fond2: FONDS.etude, musiques: { morceaux: [AIRS.gaslampFunworks, AIRS.lobbyTime, AIRS.backedVibes, AIRS.misterExposition] } },
  sec_economie: { fond: FONDS.ville, fond2: FONDS.pieces, musiques: { morceaux: [AIRS.gaslampFunworks, AIRS.monkeysSpinningMonkeys, AIRS.lobbyTime, AIRS.carefree] } },
  sec_sociologie: { fond: FONDS.foule, fond2: FONDS.etude, musiques: { morceaux: [AIRS.bushwickTarentella, AIRS.acidjazz, AIRS.nightOnDocks, AIRS.oneFineDay] } },
  sec_psychologie: { fond: FONDS.etude, musiques: { morceaux: [AIRS.gnossienne3, AIRS.whimsyGroove, AIRS.sheMovedMountains, AIRS.iKnewGuy] } },
  sec_philosophie: { fond: FONDS.vagues, fond2: FONDS.etude, musiques: { morceaux: [AIRS.gnossienne4, AIRS.gymnopedie2, AIRS.april, AIRS.debussyClairLune] } },
  sec_morale: { fond: FONDS.foule, fond2: FONDS.etude, musiques: { morceaux: [AIRS.oneFineDay, AIRS.carefree, AIRS.ukuleleRising, AIRS.greenLeaves] } },
  sec_religion: { fond: FONDS.cloches, fond2: FONDS.feu, musiques: { morceaux: [AIRS.pachelbelCanon, AIRS.aria, AIRS.bathedLight, AIRS.serenity] } },
  sec_musique: { fond: FONDS.accord, fond2: FONDS.etude, musiques: { morceaux: [AIRS.acidjazz, AIRS.funkorama, AIRS.backedVibes, AIRS.vibeAce] } },
  sec_arts: { fond: FONDS.galerie, fond2: FONDS.etude, musiques: { morceaux: [AIRS.debussyDanseSacree, AIRS.whimsyGroove, AIRS.april, AIRS.gymnopedie3] } },
  sec_medias: { fond: FONDS.projecteur, fond2: FONDS.foule, musiques: { morceaux: [AIRS.nightOnDocks, AIRS.discoLounge, AIRS.acidjazz, AIRS.lobbyTime] } },
  sec_informatique: { fond: FONDS.bornes, fond2: FONDS.etude, musiques: { morceaux: [AIRS.voltaic, AIRS.tetrosArcadeCabinet, AIRS.drivingNight, AIRS.ittyBitty8] } },
  sec_ia: { fond: FONDS.bornes, fond2: FONDS.espace, musiques: { morceaux: [AIRS.spaceMtv, AIRS.arcadia, AIRS.introductionYourAdventure, AIRS.moonFlight] } },
  sec_technologie: { fond: FONDS.etude, fond2: FONDS.ville, musiques: { morceaux: [AIRS.amazingPlan, AIRS.monkeysSpinningMonkeys, AIRS.gaslampFunworks, AIRS.professorUmlaut] } },
  sec_video: { fond: FONDS.projecteur, fond2: FONDS.etude, musiques: { morceaux: [AIRS.sneakySnitch, AIRS.misterExposition, AIRS.cheeryMonday, AIRS.radioMartini] } },
  sec_audio: { fond: FONDS.accord, fond2: FONDS.projecteur, musiques: { morceaux: [AIRS.backedVibes, AIRS.nightOnDocks, AIRS.vibeAce, AIRS.dancesAndDames] } },
  amphi: { fond: FONDS.foule, fond2: FONDS.pages, musiques: { morceaux: [AIRS.studyAndRelax, AIRS.gymnopedie1, AIRS.variation2, AIRS.lobbyTime] } },
  radio: { fond: FONDS.etude, musiques: { morceaux: [AIRS.lobbyTime, AIRS.acidjazz, AIRS.dancesAndDames, AIRS.backedVibes] } },
  plateau: { fond: FONDS.projecteur, musiques: { morceaux: [AIRS.feelGoodRock, AIRS.discoLounge, AIRS.radioMartini, AIRS.montego] } },
  montage: { fond: FONDS.ville, musiques: { morceaux: [AIRS.drivingNight, AIRS.studyAndRelax, AIRS.backedVibes, AIRS.nightOnDocks] } },
  labophoto: { fond: FONDS.eau, musiques: { morceaux: [AIRS.gymnopedie1, AIRS.bathedLight, AIRS.nightOnDocks, AIRS.gnossienne1] } },
  galerie: { fond: FONDS.galerie, musiques: { morceaux: [AIRS.bossaAntigua, AIRS.misterExposition, AIRS.casaBossaNova, AIRS.gymnopedie3] } },
  museeart: { fond: FONDS.pas, musiques: { morceaux: [AIRS.debussyClairLune, AIRS.haendelSarabandeLaccordeon, AIRS.schumannReverie, AIRS.aria] } },
  museenature: { fond: FONDS.oiseaux, musiques: { morceaux: [AIRS.spyGlass, AIRS.amazingPlan, AIRS.pachelbelCanon, AIRS.crescentMoon] } },
  architecture: { fond: FONDS.etude, fond2: FONDS.craie, musiques: { morceaux: [AIRS.studyAndRelax, AIRS.n12Mornings, AIRS.casaBossaNova, AIRS.greenLeaves] } },
};
