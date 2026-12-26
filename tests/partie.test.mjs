import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { Partie, verifierQuiz, points, juste, ordreAffiche, pseudo, bonusSerie, nouveauCode, youtube } from '../js/partie.js';
import { fenetre, tension, TEMPO, PISTES, BRUITS, LICENCES, adresses, fiche, gainDe } from '../js/musique.js';

const Q = { titre: 'T', questions: [
  { type: 'quiz', texte: 'Un ?', duree: 20, choix: ['a', 'b', 'c', 'd'], bonnes: [2] },
  { type: 'multi', texte: 'Deux ?', duree: 20, choix: ['a', 'b', 'c', 'd'], bonnes: [0, 1] },
  { type: 'ordre', texte: 'Trois ?', duree: 20, choix: ['a', 'b', 'c', 'd'] },
  { type: 'sondage', texte: 'Quatre ?', duree: 20, choix: ['a', 'b'] },
] };
const monter = (r = {}) => { let t = 1e6; const { quiz } = verifierQuiz(Q), p = new Partie({ quiz, reglages: r, horloge: () => t }); return { p, avancer: (s) => { t += s * 1000; p.tic(); } }; };
const pid = (n) => `joueur${String(n).padStart(4, '0')}`;
const vise = (p, l) => l.map((k) => p.ordre.indexOf(k)); // position affichée d'une réponse d'origine

test('points : la vitesse compte pour moitié', () => {
  const q = verifierQuiz(Q).quiz.questions[0];
  assert.equal(points(q, [2], 0), 1000); assert.equal(points(q, [2], 20000), 500); assert.equal(points(q, [2], 10000), 750); assert.equal(points(q, [1], 0), 0); assert.equal(points({ ...q, x: 2 }, [2], 0), 2000); assert.equal(points({ ...q, x: 0 }, [2], 0), 0);
});
test('choix multiples : cocher au hasard ne paie pas', () => {
  const q = verifierQuiz(Q).quiz.questions[1];
  assert.equal(juste(q, [0, 1]), 1); assert.equal(juste(q, [0]), 0.5); assert.equal(juste(q, [0, 1, 2]), 0.5); assert.equal(juste(q, [0, 1, 2, 3]), 0); assert.equal(juste(q, [2]), 0);
});
test('ordre : parfait = tout, sinon la moitié des points au plus', () => {
  const q = verifierQuiz(Q).quiz.questions[2];
  assert.equal(juste(q, [0, 1, 2, 3]), 1); assert.equal(juste(q, [0, 1, 3, 2]), 0.25); assert.equal(juste(q, [3, 2, 1, 0]), 0);
  for (let i = 0; i < 200; i++) assert.notDeepEqual(ordreAffiche(q), [0, 1, 2, 3]);
});
test('vrai ou faux garde son ordre, le reste est mélangé', () => {
  assert.deepEqual(ordreAffiche({ type: 'quiz', choix: ['Vrai', 'Faux'] }), [0, 1]);
  const vus = new Set(); for (let i = 0; i < 300; i++) vus.add(ordreAffiche({ type: 'quiz', choix: ['a', 'b', 'c', 'd'] }).join()); assert.equal(vus.size, 24);
});
test('une partie complète, de l’accueil au podium', () => {
  const { p, avancer } = monter(); assert.equal(p.lancer(), false);
  p.rejoindre(pid(1), 'Ada', {}); p.rejoindre(pid(2), 'ada', {}); assert.equal(p.joueurs.get(pid(2)).nom, 'ada 2'); assert.equal(p.suite(), true); assert.equal(p.phase, 'intro');
  assert.ok(!('choix' in p.vue(pid(1)))); avancer(8); assert.equal(p.phase, 'question'); assert.ok(!('bonnes' in p.vue(pid(1))));
  assert.equal(p.repondre(pid(1), vise(p, [2])), true); assert.equal(p.repondre(pid(1), vise(p, [0])), false); avancer(10); p.repondre(pid(2), vise(p, [0])); avancer(1); assert.equal(p.phase, 'resultat');
  const [a, b] = [p.joueurs.get(pid(1)), p.joueurs.get(pid(2))]; assert.equal(a.score, 1000); assert.equal(b.score, 0); assert.equal(a.rang, 1); assert.equal(p.vue(pid(2)).devant.ecart, 1000);
  p.suite(); assert.equal(p.phase, 'classement'); p.suite(); avancer(8); p.repondre(pid(1), vise(p, [0, 1])); assert.equal(a.rep.length, 2); avancer(30); assert.equal(p.phase, 'resultat'); assert.equal(a.gain, 1000 + bonusSerie(2)); assert.equal(b.rep, null);
  p.suite(); p.suite(); avancer(8); assert.equal(p.repondre(pid(1), [0, 1]), false); p.repondre(pid(1), vise(p, [0, 1, 2, 3])); p.resultat(); assert.equal(a.serie, 3); p.suite(); p.suite(); avancer(8);
  p.repondre(pid(2), [1]); const avant = b.score; p.resultat(); assert.equal(b.score, avant); assert.equal(a.serie, 3, 'un sondage ne casse pas la série'); p.suite(); assert.equal(p.phase, 'podium'); assert.equal(p.vue(pid(1)).rang, 1); assert.equal(p.vue(pid(1)).notees, 3);
  assert.match(p.csv(), /"Ada"/); p.recommencer(); assert.equal(p.phase, 'salon'); assert.equal(a.score, 0);
});
test('pause, temps ajouté et réponses hors délai', () => {
  const { p, avancer } = monter(); p.rejoindre(pid(1), 'Ada', {}); p.rejoindre(pid(2), 'Bob', {}); p.suite(); p.suite(); avancer(5); assert.equal(Math.round(p.reste()), 15); p.pauser(); avancer(100); assert.equal(Math.round(p.reste()), 15); assert.equal(p.repondre(pid(1), [0]), false); p.pauser(); p.ajouter(10); assert.equal(Math.round(p.reste()), 25); avancer(26); assert.equal(p.phase, 'resultat'); assert.equal(p.repondre(pid(1), [0]), false);
});
test('un GSM déconnecté ne bloque pas les autres et retrouve ses points', () => {
  const { p, avancer } = monter(); p.rejoindre(pid(1), 'Ada', {}); p.rejoindre(pid(2), 'Bob', {}); p.suite(); p.suite(); p.presence(pid(2), false); p.repondre(pid(1), vise(p, [2])); avancer(1.2); assert.equal(p.phase, 'resultat'); const s = p.joueurs.get(pid(1)).score; p.presence(pid(1), false); p.presence(pid(1), true); assert.equal(p.joueurs.get(pid(1)).score, s);
});
test('salon : retirer, verrouiller, pseudos nettoyés', () => {
  const { p } = monter(); p.rejoindre(pid(1), '  <b>Zoé\u0000   la  très longue  ', {}); assert.ok(p.joueurs.get(pid(1)).nom.length <= 15); assert.ok(!/[<>]/.test(p.joueurs.get(pid(1)).nom)); p.exclure(pid(1)); assert.equal(p.rejoindre(pid(1), 'x', {}).erreur, 'exclu'); p.reglages.verrou = true; assert.equal(p.rejoindre(pid(2), 'x', {}).erreur, 'verrou'); assert.equal(pseudo(null), ''); assert.match(nouveauCode(), /^[BCDFGHJKLMNPQRSTVWXZ]{5}$/);
});
test('le CSV ne laisse passer aucune formule', () => { const { p } = monter(); p.rejoindre(pid(1), '=1+1', {}); assert.match(p.csv(), /"'=1\+1"/); });
test('la tension : cinq dernières minutes d’un long chrono, dernier tiers d’une question', () => {
  assert.equal(fenetre(3600), 300); assert.equal(fenetre(20), 7); assert.equal(fenetre(60), 21); assert.equal(tension(301, 3600), 0); assert.ok(tension(299, 3600) > 0); assert.ok(tension(10, 3600) > tension(200, 3600)); assert.ok(TEMPO(1) <= 1.25);
});
test('chaque musique a son musicien, sa licence, une adresse sûre et un volume raisonnable', () => {
  const vus = new Set();
  for (const [id, P] of Object.entries(PISTES)) {
    assert.ok(P.nom && P.style && P.ambiance && P.qui, id); assert.ok(LICENCES[P.licence], `licence de ${id}`); assert.ok(P.morceaux.length, id);
    for (const m of P.morceaux) { assert.equal(m.length, 4); assert.ok(!vus.has(m[0]), `en double : ${m[1]}`); vus.add(m[0]); assert.ok(gainDe(m) > 0.1 && gainDe(m) < 4, m[1]); assert.ok(m[3] >= 0 && m[3] < 20, m[1]); assert.ok(fiche(m[0]).startsWith('https://commons.wikimedia.org/wiki/File:')); }
  }
  for (const f of [...vus, ...Object.values(BRUITS).map((b) => b.fichier)]) { assert.match(f, /^([0-9a-f])\/\1[0-9a-f]\/[^/]+\.(ogg|mp3|flac)$/); for (const u of adresses(f)) assert.ok(u.startsWith('https://upload.wikimedia.org/wikipedia/commons/') && !/\s/.test(u), u); assert.match(adresses(f)[0], /\.mp3$/); }
  for (const b of Object.values(BRUITS)) assert.ok(b.qui && b.titre && LICENCES[b.licence]);
});
test('un joueur retiré ne revient pas quand la piste est fermée, les autres gardent leur place', () => {
  const { p } = monter(); p.rejoindre(pid(1), 'Ada', {}); p.rejoindre(pid(2), 'Bob', {}); p.lancer(); p.exclure(pid(2)); p.reglages.verrou = true;
  assert.equal(p.rejoindre(pid(2), 'Bob', {}).erreur, 'exclu'); assert.equal(p.rejoindre(pid(3), 'Bobby', {}).erreur, 'verrou');
  p.presence(pid(1), false); assert.ok(p.rejoindre(pid(1), 'Ada', {}).j); assert.equal(p.joueurs.size, 1);
});
test('les questionnaires fournis sont complets et leurs images existent', () => {
  const liste = JSON.parse(readFileSync('quiz/index.json', 'utf8')); assert.equal(liste.length, readdirSync('quiz').filter((f) => f.endsWith('.json') && !['index.json', 'perso.json'].includes(f)).length);
  if (existsSync('quiz/perso.json')) liste.push(...JSON.parse(readFileSync('quiz/perso.json', 'utf8'))); // sur l'ordinateur seulement
  for (const f of liste) { const { erreurs, quiz } = verifierQuiz(JSON.parse(readFileSync(f.fichier || `quiz/${f.id}.json`, 'utf8'))); assert.deepEqual(erreurs, []); assert.equal(quiz.questions.length, f.n); for (const q of quiz.questions) if (q.image && !q.image.startsWith('data:')) assert.ok(existsSync(`quiz/images/${q.image}`), q.image); }
});

test('moods : refusés avant de répondre, trop rapprochés, inconnus ou coupés', () => {
  let t = 1000; const p = new Partie({ quiz: verifierQuiz({ questions: [{ texte: 'Un ?', choix: ['a', 'b'], bonnes: [0] }] }).quiz, horloge: () => t, hasard: () => 0 }); p.rejoindre('aaaaaaaa', 'Ana'); p.rejoindre('bbbbbbbb', 'Bob');
  assert.equal(p.mood('aaaaaaaa', 'joie'), true); assert.equal(p.mood('aaaaaaaa', 'rire'), false); assert.equal(p.mood('zzzzzzzz', 'joie'), false); t += 3000; assert.equal(p.mood('aaaaaaaa', 'constructor'), false); assert.equal(p.mood('aaaaaaaa', 'rire'), true);
  p.lancer(); t += 3000; assert.equal(p.mood('aaaaaaaa', 'joie'), false); p.ouvrir(); assert.equal(p.mood('aaaaaaaa', 'joie'), false); p.repondre('aaaaaaaa', [0]); assert.equal(p.mood('aaaaaaaa', 'joie'), true);
  t += 3000; p.reglages.moods = 'hors'; assert.equal(p.mood('aaaaaaaa', 'joie'), false); assert.equal(p.vue('aaaaaaaa').moods, false); p.resultat(); assert.equal(p.mood('aaaaaaaa', 'joie'), true); t += 3000; p.reglages.moods = 'jamais'; assert.equal(p.mood('aaaaaaaa', 'joie'), false);
});

test('extrait vidéo : le chrono attend, puis chacun garde tout son temps', () => {
  let t = 1000; const { quiz } = verifierQuiz({ questions: [{ texte: 'Un ?', choix: ['a', 'b'], bonnes: [0], duree: 20, video: { src: 'film.mp4', debut: '1:05', fin: 80 } }] }); assert.deepEqual(quiz.questions[0].video, { src: 'film.mp4', debut: 65, fin: 80 }); assert.equal(quiz.questions[0].image, null);
  const p = new Partie({ quiz, horloge: () => t, hasard: () => 0 }); p.rejoindre('aaaaaaaa', 'Ana'); p.rejoindre('bbbbbbbb', 'Bob'); p.lancer(); p.ouvrir(); assert.equal(p.extrait, true); assert.equal(p.vue('aaaaaaaa').extrait, true); t += 15000; p.tic(); assert.equal(p.reste(), 20); assert.equal(p.repondre('aaaaaaaa', [0]), false);
  p.pauser(); assert.ok(p.pause); p.suite(); assert.equal(p.phase, 'question'); assert.equal(p.extrait, false); assert.equal(p.reste(), 20); t += 2000; assert.equal(p.repondre('aaaaaaaa', [0]), true); assert.equal(p.joueurs.get('aaaaaaaa').delai, 2000);
  p.revoir(); t += 9000; assert.equal(p.reste(), 18); p.finExtrait(); assert.equal(p.reste(), 18); p.suite(); assert.equal(p.phase, 'resultat');
});

test('illustrations : images, fichiers vidéo et liens YouTube reconnus', () => {
  const q = (x) => verifierQuiz({ questions: [{ texte: 'Un ?', choix: ['a', 'b'], bonnes: [0], ...x }] }).quiz.questions[0];
  assert.deepEqual(q({}).video, null); assert.equal(q({ image: 'chat.jpg' }).image, 'chat.jpg'); assert.equal(q({ image: 'chat.MP4' }).video.src, 'chat.MP4'); assert.equal(q({ image: 'data:video/mp4;base64,AAAA' }).image, null); assert.equal(q({ video: 'a.webm' }).video.fin, 0); assert.equal(q({ video: { src: 'a.webm', debut: 9, fin: 4 } }).video.fin, 0); assert.equal(q({ video: 12 }).video, null);
  for (const u of ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'https://youtu.be/dQw4w9WgXcQ?t=3', 'https://www.youtube.com/watch?list=x&v=dQw4w9WgXcQ', 'youtube.com/shorts/dQw4w9WgXcQ']) assert.equal(youtube(u), 'dQw4w9WgXcQ', u); assert.equal(youtube('https://exemple.be/watch?v=dQw4w9WgXcQ'), null); assert.equal(youtube('https://exemple.be/?u=youtube.com/embed/dQw4w9WgXcQ'), null);
});

test('décors : quatorze lieux, chacun avec sa vignette, son fond sonore et ses musiques', async () => {
  const { LIEUX, NOMS_DECORS } = await import('../js/decors-liste.js'), { AMBIANCES } = await import('../js/ambiances.js'); assert.equal(LIEUX.length, 14);
  for (const id of LIEUX) {
    assert.ok(NOMS_DECORS[id].nom && NOMS_DECORS[id].phrase, id); assert.ok(existsSync(new URL(`../img/decors/${id}.webp`, import.meta.url)), `vignette ${id}`); const A = AMBIANCES[id]; assert.ok(A.musiques.morceaux.length >= 3, id);
    for (const f of [A.fond, A.fond2].filter(Boolean)) { assert.ok(f.fin - f.debut >= 4 && LICENCES[f.l] && f.qui && f.titre, `${id} ${f.titre}`); } for (const m of A.musiques.morceaux) assert.ok(m.length === 6 && LICENCES[m[5]] && m[4], `${id} ${m[1]}`);
  }
  assert.equal(verifierQuiz({ decor: 'noel', questions: [{ texte: 'Un ?', choix: ['a', 'b'], bonnes: [0] }] }).quiz.decor, 'noel');
});

test('cris : chaque personnage a une voix enregistrée, sauf le robot ; auteurs et licences connus', async () => {
  const { CRIS, VOIX, BRUITAGES } = await import('../js/cris.js'), persos = readdirSync(new URL('../img/persos/', import.meta.url)).map((f) => f.replace('.webp', '')); assert.equal(persos.length, 57); assert.equal(CRIS.robot, null);
  for (const p of persos) { assert.ok(VOIX[p] in CRIS, p); if (p !== 'robot') assert.ok([CRIS[VOIX[p]]].flat().some((f) => f.appel?.length), p); }
  for (const f of [...Object.values(CRIS).flat(), ...Object.values(BRUITAGES)].filter(Boolean)) assert.ok(f.f && f.titre && f.qui && LICENCES[f.l], f.f);
});
