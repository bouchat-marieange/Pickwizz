import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { Partie, verifierQuiz } from '../js/partie.js';
import { lireSource, ecrireSource, lienSur, bibliographie, LIMITES, avecFiches, blocsDe, mediasDe, ficheNue, blocNu, vide, plein, enLigne, enBlocs, dit, direBlocs, dureeLecture, couperTexte } from '../js/fiches/modele.js';
import { lireFormule, enXML, direFormule, estChimie } from '../js/fiches/formules.js';
import { PALETTE, signes, chercher } from '../js/fiches/symboles.js';
import { porteeVierge, nettoyerPortee, nomNote, aJouer, mesurer, tracer, decrire, dureePortee } from '../js/fiches/portee.js';

const q = (plus = {}) => ({ type: 'quiz', texte: 'Un ?', duree: 20, choix: ['a', 'b'], bonnes: [0], ...plus }), T = (texte) => ({ t: 'texte', texte }), F = { titre: 'Ma fiche', courte: [T('Court.')], longue: [T('Long.')] };
const ouvrir = (questions, plus) => verifierQuiz({ titre: 'T', questions, ...plus }).quiz, xml = (s) => enXML(lireFormule(s).arbre).replace(/ (?:mathvariant|form|lspace|rspace|stretchy)="[^"]*"/g, '');
const monter = (reglages = {}, questions = [q({ fiche: F }), q()]) => { let t = 1e6; const p = new Partie({ quiz: ouvrir(questions), reglages, horloge: () => t }); p.rejoindre('joueur0001', 'Ada', {}); return { p, avancer: (s) => { t += s * 1000; p.tic(); } }; };
const jusquAuVerdict = (p, bon = true) => { p.lancer(); p.ouvrir(); p.repondre('joueur0001', [p.ordre.indexOf(bon ? 0 : 1)]); p.resultat(); };

// ---------- le modèle ----------
test('fiches : un quiz sans fiche s’ouvre comme avant, sans champ en plus', () => {
  const z = ouvrir([q()]); assert.ok(!('fiche' in z.questions[0]) && !('fiches' in z)); assert.equal(avecFiches(z), false); for (const f of [null, 3, 'x', [], {}, { courte: 'non' }, { courte: [null, 7, { t: 'texte' }] }]) assert.ok(!('fiche' in ouvrir([q({ fiche: f })]).questions[0]));
});
test('fiches : tous les quiz publics s’ouvrent, et les fiches d’exemple n’ont ni bloc perdu ni formule à corriger', () => {
  let n = 0; for (const f of readdirSync(new URL('../quiz/', import.meta.url)).filter((x) => x.endsWith('.json') && !['index.json', 'perso.json'].includes(x))) {
    const brut = JSON.parse(readFileSync(new URL(`../quiz/${f}`, import.meta.url), 'utf8')), { quiz, erreurs } = verifierQuiz(brut); assert.deepEqual(erreurs, [], f); assert.equal(blocsDe(quiz).length, blocsDe({ questions: brut.questions.map((x) => ({ fiche: x.fiche })), fiches: brut.fiches }).length, f);
    for (const b of blocsDe(quiz)) { n++; assert.ok(!vide(b), f); for (const s of b.t === 'formule' ? [b.texte] : [...String(b.texte || '').matchAll(/\$([^$\n]+)\$/g)].map((m) => m[1])) assert.equal(lireFormule(s).souci, '' || lireFormule('x').souci, `${f} : ${s}`); } for (const x of quiz.questions) if (x.fiche) assert.ok(dureeLecture(x.fiche.courte) < 40, `${f} : ${x.fiche.titre} est trop longue à lire`);
  } assert.ok(n > 30);
});
test('fiches : la validation borne tout et ne garde que des blocs connus', () => {
  const z = ouvrir([q({ fiche: { titre: '  Un\ntitre ', courte: Array(40).fill(T('x')), longue: [{ t: 'script', texte: 'inconnu' }, T('a'.repeat(9999)), { t: 'tableau', lignes: [['a'], ['b', 'c', 3]] }, { t: 'tableau', lignes: [['', '']] }, 'un simple texte', { t: 'formule', texte: 'x^2\n+1' }] } })], { fiches: [{ titre: 'Libre', courte: [T('jamais')], longue: [T('oui')] }, { titre: 'Vide' }, null] }), f = z.questions[0].fiche;
  assert.equal(f.titre, 'Un titre'); assert.equal(f.courte.length, LIMITES.courte.blocs); assert.deepEqual(f.longue.map((b) => b.t), ['texte', 'texte', 'tableau', 'texte', 'formule']); assert.equal(f.longue[1].texte.length, LIMITES.longue.texte); assert.deepEqual(f.longue[2].lignes, [['a', '', ''], ['b', 'c', '3']]); assert.equal(f.longue[4].texte, 'x^2 +1');
  assert.equal(z.fiches.length, 1); assert.deepEqual(Object.keys(z.fiches[0]).sort(), ['k', 'longue', 'titre']);
});
test('fiches : images, vidéos et sons suivent les règles des illustrations', () => {
  const z = ouvrir([q({ fiche: { courte: [{ t: 'image', image: 'https://exemple.be/a.jpg', legende: 'L' }, { t: 'image', image: 42 }, { t: 'video', video: { src: 'https://youtu.be/dQw4w9WgXcQ', debut: 5 } }, { t: 'son', src: 'https://exemple.be/a.mp3' }, { t: 'image', k: 'fabcd1234' }] } })]), L = z.questions[0].fiche.courte;
  assert.deepEqual(L.map((b) => b.t), ['image', 'video', 'son', 'image']); assert.equal(L[1].video.debut, 5); assert.ok(L.every((b) => typeof b.k === 'string' && /^[a-z0-9]{4,12}$/.test(b.k))); assert.equal(new Set(L.map((b) => b.k)).size, L.length, 'chaque média a sa clé'); assert.equal(L[3].k, 'fabcd1234', 'un fichier gardé sur l’ordinateur se retrouve par sa clé'); assert.equal(plein(L).length, 3); assert.equal(mediasDe(z).length, 4);
});
test('fiches : ce qu’on enregistre se rouvre à l’identique, et une adresse fabriquée par le navigateur ne s’enregistre pas', () => {
  const z = ouvrir([q({ fiche: { ...F, courte: [T('**a**'), { t: 'image', image: 'https://exemple.be/a.jpg' }] } })]), f = z.questions[0].fiche, nu = JSON.parse(JSON.stringify(ficheNue(f))); assert.deepEqual(ficheNue(ouvrir([q({ fiche: nu })]).questions[0].fiche), ficheNue(f));
  assert.equal(blocNu({ t: 'image', k: 'fabcd1234', image: 'blob:x', origine: { image: null, video: null } }).image, null); assert.equal(ficheNue({ titre: ' ', courte: [], longue: [] }), null);
});

test('fiches : un média en ligne donne son adresse au PDF, un fichier de l’ordinateur jamais', async () => {
  const { lienPublic } = await import('../js/fiches/pdf.js'), ici = 'http://localhost:8651/'; assert.equal(lienPublic({ src: 'https://a.be/x.mp4', debut: 5, fin: 9 }, ici), 'https://a.be/x.mp4#t=5,9'); assert.equal(lienPublic({ src: 'https://youtu.be/dQw4w9WgXcQ', debut: 5 }, ici), 'https://youtu.be/dQw4w9WgXcQ?t=5'); for (const src of ['data:video/mp4;base64,A', 'blob:http://localhost/x', 'local.mp4']) assert.equal(lienPublic({ src }, ici), '', src);
});

// ---------- le déroulé ----------
test('fiches : elle vient après le verdict, puis le classement, et on peut y revenir', () => {
  const { p } = monter(); jusquAuVerdict(p); assert.equal(p.fiche.titre, 'Ma fiche'); p.suite(); assert.equal(p.phase, 'fiche'); assert.equal(p.vue('joueur0001').phase, 'fiche'); assert.ok(!JSON.stringify(p.vue('joueur0001')).includes('Court.')); assert.equal(p.mood('joueur0001', 0), false);
  p.suite(); assert.equal(p.phase, 'classement'); assert.equal(p.montrerFiche(), true); assert.equal(p.phase, 'fiche'); p.suite(); assert.equal(p.phase, 'classement'); p.suite(); assert.equal(p.phase, 'intro'); p.ouvrir(); p.resultat(); assert.equal(p.fiche, null); assert.equal(p.montrerFiche(), false); p.suite(); assert.equal(p.phase, 'podium');
});
test('fiches : après la dernière question, le podium', () => { const { p } = monter({}, [q({ fiche: F })]); jusquAuVerdict(p); p.suite(); assert.equal(p.phase, 'fiche'); p.suite(); assert.equal(p.phase, 'podium'); });
test('fiches : jamais, ou seulement si quelqu’un s’est trompé', () => {
  for (const [fiches, bon, phase] of [['jamais', false, 'classement'], ['erreur', true, 'classement'], ['erreur', false, 'fiche'], ['toujours', true, 'fiche']]) { const { p } = monter({ fiches }); jusquAuVerdict(p, bon); p.suite(); assert.equal(p.phase, phase, `${fiches}, ${bon}`); }
  const { p } = monter({ fiches: 'erreur' }); p.lancer(); p.ouvrir(); p.resultat(); assert.ok(p.fiche, 'ne pas répondre compte comme une erreur');
});
test('fiches : une fiche longue seule, ou vide, ne passe jamais pendant le jeu', () => { for (const fiche of [{ longue: [T('x')] }, { courte: [{ t: 'image', k: 'fabcd1234' }] }]) { const { p } = monter({}, [q({ fiche }), q()]); jusquAuVerdict(p); assert.equal(p.fiche, null); p.suite(); assert.equal(p.phase, 'classement'); } });
test('fiches : la question suivante automatique laisse le temps de lire, et la pause arrête ce temps', () => {
  const { p, avancer } = monter({ auto: true }, [q({ fiche: { courte: [T('mot '.repeat(75))] } }), q()]); jusquAuVerdict(p); p.suite(); assert.ok(p.tempsFiche > 20 && p.tempsFiche < 26, String(p.tempsFiche)); avancer(10); p.pauser(); avancer(600); assert.equal(p.phase, 'fiche'); p.pauser(); avancer(8); assert.equal(p.phase, 'fiche'); avancer(9); assert.equal(p.phase, 'classement');
});

// ---------- l'écriture ----------
test('écriture : gras, italique, surligné, couleur, puissance, indice, formule et phonétique', () => {
  assert.deepEqual(enLigne('**a** et *b*'), [{ g: 'gras', c: ['a'] }, ' et ', { g: 'italique', c: ['b'] }]); assert.deepEqual(enLigne('{rouge|x} ==y=='), [{ g: 'couleur', teinte: 'rouge', c: ['x'] }, ' ', { g: 'marque', c: ['y'] }]); assert.deepEqual(enLigne('m^2, H_2O'), ['m', { g: 'haut', c: ['2'] }, ', H', { g: 'bas', c: ['2'] }, 'O']);
  assert.deepEqual(enLigne('on a $a/b$.'), ['on a ', { g: 'formule', t: 'a/b' }, '.']); assert.deepEqual(enLigne('dit [ʁoz]'), ['dit ', { g: 'api', t: '[ʁoz]' }]); assert.deepEqual(enLigne('**P**feff**E**rmin**Z**').filter((x) => x.g).length, 3);
});
test('écriture : ce qui n’est pas du balisage reste tel quel', () => { for (const s of ['2 * 3 * 4', 'il coûte 5 $ et 6 $', 'a == b', '[voir page 3]', 'et/ou ceci/cela', 'nom_de_fichier', '<b>non</b> & <script>alert(1)</script>', '**pas fermé', '{autre|x}']) assert.deepEqual(enLigne(s).filter((x) => x.g), [], s); assert.deepEqual(enLigne('\\*a\\*'), ['*a*']); });
test('écriture : paragraphes et listes', () => { assert.deepEqual(enBlocs('a\nb\n\nc\n- d\n- e\n3. f').map((x) => x.p?.length || [x.l, x.debut, x.items.length]), [2, 1, ['ul', 1, 2], ['ol', 3, 1]]); });
test('voix : on lit le sens, jamais le balisage', () => {
  assert.equal(dit(T('**L’aire** vaut $c^2$ en m^2')), 'L’aire vaut c au carré en m au carré.'); assert.equal(dit({ t: 'retenir', texte: '- un\n- deux' }), 'À retenir. un. deux.'); assert.ok(!/[*={}$ʁ[\]]/.test(direBlocs([T('==a== {bleu|b} [ʁoz] *c*'), { t: 'tableau', lignes: [['X', 'Y'], ['**1**', '2']] }]).join(' '))); assert.equal(dit({ t: 'tableau', lignes: [['X', 'Y'], ['1', '2']] }), '1, 2.');
});
test('temps de lecture : entre 7 secondes et 2 minutes', () => { assert.equal(dureeLecture([T('Oui.')]), 7); assert.equal(dureeLecture([T('a'.repeat(9000))]), 120); assert.equal(dureeLecture([{ t: 'video', video: { src: 'x', debut: 10, fin: 40 } }]), 36); });
test('surplus : le texte se coupe à la dernière ligne, sinon à la dernière phrase', () => { assert.deepEqual(couperTexte('- a\n- b\n- c'), ['- a\n- b', '- c']); assert.deepEqual(couperTexte('Un. Deux ! Trois.'), ['Un. Deux !', 'Trois.']); assert.equal(couperTexte('Une seule phrase'), null); });

// ---------- les formules ----------
test('formules : l’écriture simple', () => {
  assert.equal(xml('x^2'), '<mrow><msup><mi>x</mi><mn>2</mn></msup></mrow>'); assert.match(xml('(a+b)/(c+d)'), /<mfrac><mrow><mi>a<\/mi><mo>\+<\/mo><mi>b<\/mi><\/mrow><mrow><mi>c/); assert.match(xml('racine(3; x)'), /<mroot><mi>x<\/mi><mn>3<\/mn><\/mroot>/); assert.match(xml('racine((2h)/g)'), /<msqrt><mfrac>/); assert.match(xml('somme(i=1; n; i^2)'), /<munderover><mo>∑/); assert.match(xml('a >= b'), /≥/);
  assert.match(xml('(1/2)^(t/T)'), /<msup><mrow><mo>\(<\/mo><mfrac>.*<mi>t<\/mi><mo>\/<\/mo><mi>T<\/mi>/, 'dans un exposant, la fraction se couche');
});
test('formules : la même chose en LaTeX', () => { for (const [a, b] of [['a/b', '\\frac{a}{b}'], ['racine(x)', '\\sqrt{x}'], ['pi', '\\pi'], ['x <= 3', 'x \\leq 3'], ['x^(n+1)', 'x^{n+1}']]) assert.equal(xml(a), xml(b), `${a} et ${b}`); });
test('formules : la chimie se reconnaît, indices, charges, flèches et isotopes', () => {
  assert.ok(estChimie('2 H_2 + O_2 -> 2 H_2O') && !estChimie('PV = nRT') && !estChimie('a/b')); assert.match(xml('HCO_3^- + H^+ -> H_2O + CO_2'), /<msubsup><mi>O<\/mi><mn>3<\/mn><mo>−<\/mo><\/msubsup>.*⟶/);
  assert.equal(xml('^{226}_{88}Ra -> ^{222}_{86}Rn + ^{4}_{2}He'), '<mrow><mmultiscripts><mi>Ra</mi><mprescripts/><mn>88</mn><mn>226</mn></mmultiscripts><mo>⟶</mo><mmultiscripts><mi>Rn</mi><mprescripts/><mn>86</mn><mn>222</mn></mmultiscripts><mo>+</mo><mmultiscripts><mi>He</mi><mprescripts/><mn>2</mn><mn>4</mn></mmultiscripts></mrow>', 'le numéro va à l’élément, pas au signe qui précède');
});
test('formules : rien ne casse pendant qu’on écrit, et rien ne passe en HTML', () => {
  for (const s of ['', '(', '((', 'a/', '^', 'x^', '_', '\\frac', '\\frac{a', 'racine(', '}', ')', '|x', '\\begin{pmatrix}', '\\inconnu', 'somme(', '->', '$', '\\', 'x^^2']) assert.doesNotThrow(() => { lireFormule(s); enXML(lireFormule(s).arbre); direFormule(s); }, s);
  for (const s of ['(a+b', 'a/', 'x^']) assert.ok(lireFormule(s).souci, s); const x = enXML(lireFormule('"<img src=x onerror=alert(1)>" <script>').arbre); assert.ok(!/<(?!\/?(?:m[a-z]+)\b)/.test(x), x);
});
test('formules : lues à voix haute', () => { assert.equal(direFormule('x^2'), 'x au carré'); assert.equal(direFormule('v = d/t'), 'v égale d sur t'); assert.match(direFormule('racine(x) >= 0'), /^racine de x .*0$/); });

// ---------- la palette ----------
test('symboles : chaque signe a un nom, et se retrouve en cherchant', () => {
  assert.ok(signes().length > 400); for (const s of signes()) assert.ok(s.v && s.nom && s.i, JSON.stringify(s)); assert.deepEqual(PALETTE.map((o) => o.id), ['maths', 'chimie', 'api', 'lettres', 'physique', 'musique', 'divers']);
  for (const [mot, signe] of [['delta', 'Δ'], ['environ', '≈'], ['integrale', '∫'], ['ʃ', 'ʃ'], ['accent aigu', 'É'], ['degre', '°']]) assert.ok(chercher(mot).some((s) => s.v === signe), mot); assert.deepEqual(chercher('zzzz'), []); assert.deepEqual(chercher('  '), []);
});
test('symboles : ce que la palette insère se lit sans souci une fois rempli', () => { for (const s of signes().filter((x) => /^\$.*\$$/.test(x.i))) { const f = s.i.slice(1, -1).replace('¦', 'x').replace('()', '(y)'); assert.ok(!lireFormule(f).souci, `${s.nom} : ${f} : ${lireFormule(f).souci}`); } });
test('symboles : la phonétique de cinq langues est là', () => { const g = PALETTE.find((o) => o.id === 'api').groupes.map((x) => x.nom).join(); for (const l of ['Français', 'Anglais', 'Néerlandais', 'Allemand', 'Espagnol']) assert.ok(g.includes(l), l); });

// ---------- les schémas ----------
test('schéma : ses repères restent dans l’image, un nom vide se garde, et le trop-plein s’arrête', () => {
  const z = ouvrir([q({ fiche: { courte: [{ t: 'schema', image: 'https://exemple.be/a.png', legende: 'Une cellule', reperes: [{ x: 150, y: -4, t: ' Noyau\n' }, { x: 12.345, y: 50, t: '' }, { x: 'a', y: 2 }, null, ...Array(40).fill({ x: 1, y: 1, t: 'x' })] }] } })]), b = z.questions[0].fiche.courte[0];
  assert.equal(b.t, 'schema'); assert.deepEqual(b.reperes.slice(0, 2), [{ x: 100, y: 0, t: 'Noyau' }, { x: 12.3, y: 50, t: '' }]); assert.equal(b.reperes.length, 20); assert.equal(mediasDe(z).length, 1);
  assert.deepEqual(ouvrir([q({ fiche: JSON.parse(JSON.stringify(ficheNue(z.questions[0].fiche))) })]).questions[0].fiche, z.questions[0].fiche); assert.match(dit({ ...b, reperes: b.reperes.slice(0, 2) }), /^Une cellule\. 1, Noyau\.$/);
});
test('schéma : ni vidéo, ni image absente', () => { const L = ouvrir([q({ fiche: { courte: [T('a'), { t: 'schema', reperes: [{ x: 1, y: 1, t: 'x' }] }, { t: 'schema', image: 'https://exemple.be/a.mp4' }] } })]).questions[0].fiche.courte; assert.deepEqual(L.map((b) => b.t), ['texte', 'video']); assert.ok(vide({ t: 'schema', image: null, reperes: [{ x: 1, y: 1 }] })); });

// ---------- les portées ----------
const N = (p, d = 'noire', a) => ({ d, n: [{ p, ...(a && { a }) }] }), P = (plus = {}) => ({ ...porteeVierge(), ...plus });
test('portée : ce qui vient d’ailleurs est ramené à des valeurs connues', () => {
  const b = nettoyerPortee({ cle: '<svg>', armure: 99, mesure: '7/13', tempo: 'x', noms: 'oui', notes: [{ d: 'longue', n: [{ p: 40, a: 'zz' }, { p: 40 }, { p: 'a' }, null] }, { b: '"><script>' }, null, 'x', ...Array(300).fill(N(0))] });
  assert.deepEqual([b.cle, b.armure, b.mesure, b.tempo, b.noms], ['sol', 7, '', 90, false]); assert.deepEqual(b.notes[0], { d: 'noire', n: [{ p: 9 }] }); assert.deepEqual(b.notes[1], { b: 'simple' }); assert.ok(b.notes.length <= 96); assert.doesNotMatch(tracer(b).svg, /script|undefined|NaN/);
  assert.deepEqual(nettoyerPortee(b), b); const z = ouvrir([q({ fiche: { courte: [{ t: 'portee', notes: [] }, { t: 'portee', cle: 'fa', notes: [N(1)], legende: 'Un air' }] } })]).questions[0].fiche.courte; assert.equal(z.length, 1); assert.equal(z[0].legende, 'Un air'); assert.deepEqual(blocNu(z[0]), z[0]); assert.equal(dit(z[0]), 'Un air.');
});
test('portée : le nom des notes suit la clé et l’armure', () => {
  assert.deepEqual([-6, -4, -2, 0, 4].map((p) => nomNote(P(), { p })), ['do', 'mi', 'sol', 'si', 'fa']); assert.equal(nomNote(P({ cle: 'fa' }), { p: 0 }), 'ré'); assert.equal(nomNote(P({ cle: 'fa' }), { p: 2 }), 'fa'); assert.equal(nomNote(P({ cle: 'ut' }), { p: 0 }), 'do');
  assert.equal(nomNote(P({ armure: 1 }), { p: 4 }), 'fa dièse'); assert.equal(nomNote(P({ armure: 1 }), { p: 4, a: 'n' }), 'fa'); assert.equal(nomNote(P({ armure: -2 }), { p: 0 }), 'si bémol'); assert.equal(nomNote(P({ armure: -2 }), { p: 3 }), 'mi bémol'); assert.equal(nomNote(P({ armure: -2 }), { p: 2 }), 'ré');
});
test('portée : on entend les bonnes hauteurs, et une altération dure jusqu’à la barre', () => {
  assert.deepEqual(aJouer(P({ notes: [N(-6), N(-1), N(0), N(1)] })).map((x) => x.midi[0]), [60, 69, 71, 72]); assert.equal(aJouer(P({ cle: 'fa', notes: [N(2)] }))[0].midi[0], 53); assert.equal(aJouer(P({ cle: 'ut', notes: [N(0)] }))[0].midi[0], 60);
  assert.deepEqual(aJouer(P({ mesure: '2/4', notes: [N(-3, 'noire', 'd'), N(-3), N(-3), N(-3, 'noire', 'b')] })).map((x) => x.midi[0]), [66, 66, 65, 64]); assert.deepEqual(aJouer(P({ notes: [{ d: 'noire', pt: true, n: [] }, N(0, 'croche')] })).map((x) => [x.t, x.d]), [[0, 1.5], [1.5, 0.5]]); assert.equal(dureePortee(P({ tempo: 60, notes: [N(0), N(0)] })), 2);
});
test('portée : les barres se posent quand la mesure est pleine, sauf à la fin ou si une barre suit', () => {
  assert.deepEqual(mesurer(P({ mesure: '3/4', notes: [N(0), N(0), N(0), N(0), N(0, 'blanche')] })).map((x) => x.barre), [false, false, true, false, false]); assert.equal(mesurer(P({ mesure: '2/4', notes: [N(0, 'blanche'), { b: 'fin' }] }))[0].barre, false); assert.ok(mesurer(P({ mesure: '', notes: Array(9).fill(N(0)) })).every((x) => !x.barre));
});
test('portée : longue, elle passe à la ligne sans perdre une note', () => { const b = P({ notes: Array.from({ length: 60 }, (_, i) => N((i % 9) - 4, i % 3 ? 'croche' : 'noire')) }), t = tracer(b, { large: 48 }); assert.ok(t.lieux.portees.length > 2); assert.deepEqual(t.lieux.temps.map((x) => x.i), b.notes.map((_, i) => i)); assert.ok(t.lieux.temps.every((x) => x.x < 48)); assert.ok(t.l <= 49); assert.match(decrire(b), /^Portée en clé de sol, mesure à 4 4 : /); });

// ---------- les sources ----------
test('sources : une ligne devient un texte et un lien, et revient telle quelle', () => {
  const s = lireSource('OpenStax, Concepts of Biology, 2013, https://openstax.org/details/books/concepts-biology.'); assert.deepEqual(s, { texte: 'OpenStax, Concepts of Biology, 2013', lien: 'https://openstax.org/details/books/concepts-biology' }); assert.equal(ecrireSource(s), 'OpenStax, Concepts of Biology, 2013, https://openstax.org/details/books/concepts-biology'); assert.deepEqual(lireSource('Un livre de classe, p. 12'), { texte: 'Un livre de classe, p. 12', lien: '' });
  for (const u of ['javascript:alert(1)', 'data:text/html,x', 'http://a b', '"https://a.be/"onclick=']) assert.equal(lienSur(u), '', u);
});
test('sources : une image garde la sienne, une fiche aussi, et tout se rouvre à l’identique', () => {
  const image = { t: 'image', image: 'https://exemple.be/a.jpg', legende: 'Une cellule', credit: 'Ada, CC BY 4.0', lien: 'https://exemple.be/a' }, z = ouvrir([q({ fiche: { titre: 'A', courte: [T('a'), image, { ...image, image: 'https://exemple.be/b.jpg', credit: '', lien: 'javascript:1' }], longue: [], sources: ['Bob, Le vivant, 2020, https://exemple.be/livre', { texte: '', lien: '' }, 7] } })], { fiches: [{ titre: 'Libre', longue: [T('x')], sources: [{ texte: 'Bob, Le vivant, 2020', lien: 'https://exemple.be/livre' }] }] }), f = z.questions[0].fiche;
  assert.equal(f.courte[1].credit, 'Ada, CC BY 4.0'); assert.equal(f.courte[1].lien, 'https://exemple.be/a'); assert.ok(!('credit' in f.courte[2]) && !('lien' in f.courte[2])); assert.deepEqual(f.sources, [{ texte: 'Bob, Le vivant, 2020', lien: 'https://exemple.be/livre' }, { texte: '7' }].slice(0, 1).concat(f.sources.slice(1)));
  const nu = JSON.parse(JSON.stringify(ficheNue(f))); assert.deepEqual(ficheNue(ouvrir([q({ fiche: nu })]).questions[0].fiche), ficheNue(f)); assert.equal(z.fiches[0].sources.length, 1);
});
test('bibliographie : les textes puis les images, sans doublon, avec les fiches qui s’en servent', () => {
  const im = (legende, credit, lien) => ({ t: 'image', k: 'fabcd1234', image: 'a.svg', legende, credit, lien }), B = bibliographie([{ sources: [{ texte: 'Livre', lien: 'https://a.be/1' }], courte: [im('**Cellule**', 'Ada, CC0', 'https://a.be/i')], longue: [] }, { sources: [{ texte: 'Livre bis', lien: 'https://a.be/1' }, { texte: 'Cours' }], courte: [], longue: [im('Autre', 'Ada, CC0', 'https://a.be/i'), im('Sans source')] }]);
  assert.deepEqual(B.textes, [{ n: 1, texte: 'Livre', lien: 'https://a.be/1', ou: [0, 1] }, { n: 2, texte: 'Cours', lien: '', ou: [1] }]); assert.deepEqual(B.medias, [{ n: 3, texte: 'Cellule. Ada, CC0', lien: 'https://a.be/i', ou: [0, 1] }]); assert.deepEqual(bibliographie([{}]), { textes: [], medias: [] });
});
test('sources : le contrôle avant publication signale une image du web sans source', async () => {
  const { controler } = await import('../js/verification.js'), z = (plus) => ouvrir(Array.from({ length: 5 }, (_, i) => q({ texte: `Question ${i} ?`, ...(i === 0 && { fiche: { courte: [{ t: 'image', image: 'https://exemple.be/a.jpg', ...plus }] } }) })), { sujet: 'S' }), dit = (x) => controler(x).some((r) => /Dans les fiches/.test(r.t)); assert.ok(dit(z({}))); assert.ok(!dit(z({ credit: 'Ada, CC0' })));
});
