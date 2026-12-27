// Le vestiaire, en données pures (pas de 3D) : les couleurs d'équipe, les motifs et la liste des tenues de sport.
// Une seule coupe par tenue ; les couleurs, le motif et le numéro se choisissent. Aucun club, aucune marque : que des couleurs.
// a : couleur principale ; b : couleur du motif, du col, du short ; c : numéro, liseré, petits détails
export const EQUIPES = {
  rouge: { nom: 'Rouge et blanc', a: '#D8243B', b: '#FFFFFF', c: '#23233A' }, bordeaux: { nom: 'Bordeaux et crème', a: '#7A1730', b: '#F6E3C2', c: '#FFB43A' }, corail: { nom: 'Corail et pétrole', a: '#FF7A66', b: '#146C7A', c: '#FFF1DC' }, orange: { nom: 'Orange et marine', a: '#F2762E', b: '#22223B', c: '#FFFFFF' },
  jaune: { nom: 'Jaune et bleu', a: '#FFC91F', b: '#1F3FA6', c: '#FFFFFF' }, citron: { nom: 'Jaune fluo et noir', a: '#D9F03A', b: '#22223B', c: '#FF3D9A' }, vert: { nom: 'Vert et blanc', a: '#1E9E5A', b: '#FFFFFF', c: '#FFC233' }, sapin: { nom: 'Sapin et crème', a: '#14523A', b: '#F4E8CF', c: '#E8384F' },
  menthe: { nom: 'Menthe et pétrole', a: '#57D6B0', b: '#22466B', c: '#FFFFFF' }, turquoise: { nom: 'Turquoise et jaune', a: '#12A8BF', b: '#FFE36B', c: '#FFFFFF' }, ciel: { nom: 'Ciel et blanc', a: '#6FB9F0', b: '#FFFFFF', c: '#22223B' }, bleu: { nom: 'Bleu roi et blanc', a: '#2446B8', b: '#FFFFFF', c: '#FFC233' },
  nuit: { nom: 'Bleu nuit et rouge', a: '#1B2350', b: '#E8384F', c: '#FFFFFF' }, violet: { nom: 'Violet et or', a: '#6C3FC5', b: '#FFC233', c: '#FFFFFF' }, lilas: { nom: 'Lilas et violet', a: '#B59BEA', b: '#5B3AA8', c: '#FFFFFF' }, rose: { nom: 'Rose et blanc', a: '#F06AB5', b: '#FFFFFF', c: '#6C3FC5' },
  fuchsia: { nom: 'Fuchsia et turquoise', a: '#E0218A', b: '#3FF0D8', c: '#22223B' }, brun: { nom: 'Brun et sable', a: '#7A4B2A', b: '#F0D3A0', c: '#FFFFFF' }, sable: { nom: 'Sable et brun', a: '#D9BE8C', b: '#5E3A22', c: '#FFFFFF' }, gris: { nom: 'Gris et marine', a: '#8E97AC', b: '#22223B', c: '#FFFFFF' },
  noir: { nom: 'Noir et blanc', a: '#20202B', b: '#FFFFFF', c: '#FFC233' }, braise: { nom: 'Noir et rouge', a: '#20202B', b: '#E8384F', c: '#C9D0DE' }, blanc: { nom: 'Blanc et bleu', a: '#F7F6F2', b: '#2446B8', c: '#E8384F' }, ivoire: { nom: 'Blanc et vert', a: '#F7F6F2', b: '#1E9E5A', c: '#F2762E' },
};
export const MOTIFS_SPORT = { uni: 'Uni', bandes: 'Bandes', cerceaux: 'Cerceaux', raies: 'Fines raies', moitie: 'Moitié-moitié', quartiers: 'Quartiers', echarpe: 'Écharpe', chevrons: 'Chevrons', eclair: 'Éclair', damier: 'Damier', degrade: 'Dégradé', vagues: 'Vagues', flammes: 'Flammes', pois: 'Pois', etoiles: 'Étoiles', camouflage: 'Camouflage' };
// Tout ce qui prend les couleurs de l'équipe
export const SPORT = {
  habit: ['foot', 'gardien', 'volley', 'maillotbasket', 'rugby', 'hockeyeur', 'athlete', 'survetement', 'arbitre', 'nageur', 'maillotbain', 'gymnaste', 'academique', 'patinage', 'patineur', 'tennisjupe', 'tennisshort', 'pongiste', 'golfeur', 'judogi', 'judogibleu', 'escrimeur', 'boxeur', 'cavalier', 'archer',
    'rameur', 'equipier', 'giletvoile', 'neoprene', 'shorty', 'cyclisme', 'grimpeur', 'skieur', 'skateur', 'pilote', 'bowling', 'billard', 'flechettes', 'petanque'],
  pieds: ['crampons', 'pointes', 'course', 'salle', 'gym', 'boxe', 'bottescheval', 'escalade', 'chaussuresski', 'skis', 'patins', 'patinshockey', 'bowling', 'golf'],
  tete: ['casquettesport', 'visiere', 'bandeausport', 'bobsport', 'bonnetski', 'bonnetbain', 'casquevelo', 'casqueskate', 'casqueescalade', 'casqueski', 'casquehockey', 'casquerugby', 'casqueauto', 'casqueboxe', 'bombe', 'masqueescrime'],
  yeux: ['natation', 'masqueski', 'velo'],
  visage: ['couleurs', 'protegedents'],
  cou: ['sifflet', 'echarpesport', 'serviette', 'corde', 'chrono'],
  main: ['ballonfoot', 'ballonvolley', 'ballonbasket', 'ballonrugby', 'raquette', 'pingpong', 'club', 'crosse', 'gantsgardien', 'gantsboxe', 'fleuret', 'arc', 'flechette', 'javelot', 'relais', 'ruban', 'pompons', 'planche', 'rame', 'voile', 'kite', 'batonsski', 'boulebowling', 'boules', 'queue', 'skateboard', 'volant', 'cravache', 'gourde', 'haltere'],
  aura: [],
};
// Le cartable : les accessoires des matières (cours.js), portables par tout le monde
export const COURS = {
  habit: ['peintre', 'drape', 'explorateur', 'atelier', 'reporter'],
  pieds: [],
  tete: ['laurier', 'heaume', 'perruque', 'aventure', 'casquestudio'],
  yeux: ['protection'],
  visage: [],
  cou: ['atome', 'metre', 'presse'],
  main: ['fiole', 'eprouvettes', 'microscope', 'adn', 'squelettemini', 'aimant', 'pendule', 'equerre', 'compas', 'calculatrice', 'theanglais', 'tulipe', 'velomini', 'eventailrouge', 'castagnettes', 'chope', 'bretzel', 'masques', 'plumeencrier', 'parchemin', 'globe', 'boussole', 'longuevue', 'sablier', 'tirelire', 'divan', 'bougie', 'balance', 'taches', 'petitviolon', 'triangle', 'metronome', 'palettepeintre', 'cameraepaule', 'perche', 'portable', 'robotpoche', 'crayongeant', 'ardoise'],
  aura: [],
};
export const deSport = (ou, id) => !!SPORT[ou]?.includes(id);
// Hors du sport, ce qui prend aussi les couleurs d'équipe quand on en choisit une
export const TEINTABLES = {
  bas: ['noir', 'beige', 'pinces', 'velours', 'large', 'carreaux', 'ecossais', 'wax', 'cargo', 'jogging', 'legging', 'bermuda', 'bermudafleurs', 'bouffant', 'jupe', 'mini', 'volants', 'crayon', 'longue', 'tutu', 'kilt'],
  pieds: ['richelieu', 'derby', 'mocassins', 'talons', 'talonsnoirs', 'sandalestalon', 'bottesjaunes', 'chelsea', 'cavalieres', 'babies', 'ballerines', 'espadrilles', 'sandales', 'claquettes', 'sabotscuir', 'charentaises', 'tongs', 'escarpins'],
};
export const colorable = (ou, id) => deSport(ou, id) || !!TEINTABLES[ou]?.includes(id);
// Tenues complètes : elles couvrent déjà les jambes, pas de pantalon par-dessous
export const COMPLETS = new Set(['astro', 'armure', 'heros', 'pyjama', 'os', 'bagnard', 'jean', 'pois', 'dentelle', 'tutu', 'peignoir', 'troispieces', 'survetement', 'maillotbasket', 'robefleurie', 'robesoir', 'robenoire', 'robecinquante', 'boheme', 'flamenca', 'kimono', 'hanbok', 'boubou', 'sari', 'qipao', 'djellaba', 'disco', 'mecano', 'queuedepie', 'plage', 'drape', ...SPORT.habit]);
