// La fiche d'identité d'un quiz : son thème, sa difficulté, son public. C'est elle qui permet de le retrouver, de le classer et de le proposer aux autres.
// Rien ici ne touche à l'écran : le jeu, la bibliothèque, la création et les tests s'en servent.
import { dureeLecture, plein } from './fiches/modele.js';
export const sansAccent = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[’'-]/g, ' ').toLowerCase();

// decor : le lieu dont l'image habille l'affiche quand le quiz n'en a pas choisi. mots : ce qu'on pourrait taper dans la recherche.
export const THEMES = [
  { id: 'culture', nom: 'Culture générale', c: '#C2410C', i: 'ampoule', decor: 'plateau', mots: 'belgique divers général un peu de tout' },
  { id: 'sciences', nom: 'Sciences et maths', c: '#1D5BD8', i: 'fiole', decor: 'labo', mots: 'physique chimie biologie espace mathématiques calcul technique inventions' },
  { id: 'nature', nom: 'Nature et animaux', c: '#17783F', i: 'feuille', decor: 'jungle', mots: 'océan mer plantes écologie environnement climat bêtes' },
  { id: 'histoire', nom: 'Histoire et géographie', c: '#8A5A14', i: 'globe', decor: 'histoire', mots: 'pays villes capitales passé dates cartes voyage monde' },
  { id: 'livres', nom: 'Langues et littérature', c: '#0F766E', i: 'livre', decor: 'bibliotheque', mots: 'français anglais néerlandais lecture romans contes orthographe grammaire écrivains poésie' },
  { id: 'arts', nom: 'Arts et musique', c: '#6D3BD1', i: 'note', decor: 'museeart', mots: 'peinture dessin chanson instruments théâtre danse photo architecture bâtiments mode couture défilés' },
  { id: 'cinema', nom: 'Cinéma et séries', c: '#C81E3A', i: 'film', decor: 'cinema', mots: 'films acteurs actrices télé télévision animation' },
  { id: 'societe', nom: 'Société et citoyenneté', c: '#2446B8', i: 'personnes', decor: 'sociologie', mots: 'droit politique économie philosophie morale religion actualité médias communication' },
  { id: 'sante', nom: 'Santé et social', c: '#A3247B', i: 'coeur', decor: 'psychologie', mots: 'corps psychologie aide travail social soins bien-être cpas' },
  { id: 'numerique', nom: 'Numérique et IA', c: '#0E7490', i: 'puce', decor: 'ia', mots: 'informatique internet intelligence artificielle données rgpd ordinateur réseaux robots' },
  { id: 'sport', nom: 'Sport et loisirs', c: '#B4460B', i: 'ballon', decor: 'football', mots: 'foot tennis jeux olympiques vélo équipe' },
  { id: 'detente', nom: 'Fêtes et gourmandises', c: '#B83280', i: 'cadeau', decor: 'anniversaire', mots: 'cuisine bonbons noël halloween anniversaire détente recettes' },
  // Les deux derniers accueillent ce qui n'entre nulle part ailleurs
  { id: 'fun', nom: 'Pour le fun', c: '#8A6100', i: 'sourire', decor: 'absurdie', mots: 'drôle humour blagues absurde insolite délire jeu', repli: true },
  { id: 'inclassable', nom: 'Inclassable', c: '#4D6B12', i: 'puzzle', decor: 'merveilles', mots: 'autre divers mélange spécial bizarre surprise', repli: true },
];
export const theme = (id) => THEMES.find((t) => t.id === id) || null;

// Cinq étoiles. La dernière s'appelle comme au cirque.
export const NIVEAUX = [null, { nom: 'Facile', aide: 'Presque tout le monde trouve.' }, { nom: 'Abordable', aide: 'Un peu de mémoire suffit.' }, { nom: 'Corsé', aide: 'Il faut réfléchir, ou bien connaître le sujet.' }, { nom: 'Difficile', aide: 'Pour qui a vraiment étudié la question.' }, { nom: 'Sans filet', aide: 'Un numéro de haute voltige : même les spécialistes tremblent.' }];

// Le public : une ou plusieurs tranches d'âge
export const AGES = [{ v: 6, fin: 8, t: '6 à 8 ans' }, { v: 9, fin: 11, t: '9 à 11 ans' }, { v: 12, fin: 14, t: '12 à 14 ans' }, { v: 15, fin: 17, t: '15 à 17 ans' }, { v: 18, fin: 99, t: 'Adultes' }];
export function publicDe(ages) {
  const a = AGES.filter((x) => ages?.includes(x.v)); if (!a.length) return ''; if (a.length === AGES.length) return 'Tout public'; if (a.length === 1) return a[0].t;
  const suite = a.every((x, i) => !i || AGES.indexOf(x) === AGES.indexOf(a[i - 1]) + 1); if (!suite) return a.map((x) => x.t).join(', '); return a.at(-1).v === 18 ? `${a[0].v} ans et plus` : `${a[0].v} à ${a.at(-1).fin} ans`;
}

// Ce qu'on garde d'une fiche lue dans un fichier : rien d'inconnu, rien d'inventé
export function identite(q) {
  const n = Math.round(+q?.niveau), ages = Array.isArray(q?.ages) ? AGES.map((a) => a.v).filter((v) => q.ages.includes(v)) : [], auteur = typeof q?.auteur === 'string' ? q.auteur.replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 40) : '';
  return { ...(theme(q?.theme) && { theme: q.theme }), ...(n >= 1 && n <= 5 && { niveau: n }), ...(ages.length && { ages }), ...(auteur && { auteur }) };
}
export const manqueIdentite = (q) => { const i = identite(q); return [!i.theme && 'le thème', !i.niveau && 'la difficulté', !i.ages && 'le public'].filter(Boolean); };
export const enPhrase = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} et ${l.at(-1)}`);

// ---------- retrouver ----------
const texteDe = (q) => { const t = theme(q.theme); return sansAccent([q.titre, q.sujet, q.auteur, t?.nom, t?.mots, NIVEAUX[q.niveau]?.nom, publicDe(q.ages)].filter(Boolean).join(' ')); };
// Chaque mot tapé doit commencer un mot de la fiche ; un quiz dont le titre correspond passe devant
export function trouver(liste, { texte = '', theme: th = '', niveau = 0, age = 0 } = {}) {
  const M = sansAccent(texte).split(/\s+/).filter(Boolean), dans = (t, m) => ` ${t}`.includes(` ${m}`) || (m.length > 4 && t.includes(m));
  const L = liste.filter((q) => (!th || q.theme === th) && (!niveau || q.niveau === niveau) && (!age || q.ages?.includes(age)) && (!M.length || M.every((m) => dans(texteDe(q), m))));
  return M.length ? L.map((q, i) => [q, M.every((m) => dans(sansAccent(q.titre), m)) ? i : 1e4 + i]).sort((a, b) => a[1] - b[1]).map(([q]) => q) : L;
}
// Rangés par rayons : [{ cle, nom, quiz }]. Ce qui n'est pas renseigné vient à la fin.
export const CLASSER = { theme: 'Thème', niveau: 'Difficulté', age: 'Âge' };
export function ranger(liste, par) {
  const R = par === 'theme' ? THEMES.map((t) => [t.id, t.nom, (q) => q.theme === t.id]) : par === 'niveau' ? NIVEAUX.slice(1).map((n, i) => [i + 1, n.nom, (q) => q.niveau === i + 1]) : par === 'age' ? AGES.map((a) => [a.v, a.v === 18 ? 'Pour adultes' : `Dès ${a.v} ans`, (q) => q.ages?.length && Math.min(...q.ages) === a.v]) : [];
  const pris = new Set(), g = R.map(([cle, nom, f]) => { const quiz = liste.filter(f); quiz.forEach((q) => pris.add(q)); return { cle, nom, quiz }; }), reste = liste.filter((q) => !pris.has(q));
  if (reste.length) g.push({ cle: '', nom: R.length ? 'À préciser' : '', quiz: reste }); return g.filter((x) => x.quiz.length);
}
// Avec la question suivante automatique, la réponse reste à l'écran 8,5 s. Si une info l'accompagne, elle n'arrive qu'avec le verdict (3,6 s) : on laisse ensuite de quoi souffler et la lire tranquillement.
const VERDICT = 8.5, ROULEMENT = 3.6; export const lectureInfo = (q) => Math.max(VERDICT - ROULEMENT, 4 + q.info.length / 11), tempsVerdict = (q) => (q.info ? ROULEMENT + lectureInfo(q) : VERDICT);
export const tempsInfos = (questions) => Math.round(questions.reduce((s, q) => s + tempsVerdict(q) - VERDICT, 0)); // ce que les infos ajoutent à un quiz, en secondes
// Les fiches courtes d'un quiz : combien, et de quoi les lire, en secondes
export const tempsFiches = (questions) => { const L = questions.map((q) => q.fiche?.courte).filter((c) => plein(c).length); return L.length ? { fiches: L.length, lecture: Math.round(L.reduce((s, c) => s + dureeLecture(c), 0)) } : {}; };
export const dureeDe = (q) => Math.max(1, Math.round((q.duree + q.n * 17 + (q.infos || 0) + (q.lecture || 0)) / 60)); // en minutes : verdicts, infos, fiches et classements compris
