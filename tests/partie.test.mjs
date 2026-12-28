import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Partie, verifierQuiz, points, juste, ordreAffiche, pseudo, bonusSerie, nouveauCode, youtube, choixPacks, packsDuLieu, DU_LIEU, PACKS_DEPART } from '../js/partie.js';
import { pack, TOUS, membres, detaillable, DE_BASE, famille } from '../js/packs/charger.js';
import { PACKS } from '../js/packs/liste.js';
import { sansAccent } from '../js/identite.js';
import { son, rajeunir, PISTE_DEPART, pisteChoisie, choisirPiste, imposer, musiqueImposee } from '../js/son.js';
import { AMBIANCES } from '../js/ambiances.js';
import { AIRS, STYLES, RYTHMES, SPECIAUX, morceauxDe, airsDe, musiqueValable, direMusique } from '../js/phonotheque.js';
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
test('au départ, une musique paisible et des personnages discrets ; les anciens réglages suivent, les vrais choix restent', () => {
  assert.equal(son.piste, 'serres'); assert.ok(PISTES[PISTE_DEPART].morceaux.length >= 4, 'assez de morceaux pour ne pas lasser'); assert.equal(son.joueurs, 0.2); assert.equal(son.decor, 0.2); assert.ok(son.musique <= 0.4 && son.jeu > 0.5);
  const vieux = rajeunir({ musique: 0.5, joueurs: 0.75, decor: 0.75, jeu: 0.75, piste: 'lieu', fond: true, muet: false }); assert.deepEqual({ ...son, ...vieux }, { ...son });
  assert.deepEqual(rajeunir({ musique: 0.3, joueurs: 0, decor: 0.1, piste: 'canal', muet: true }), { v: 3, musique: 0.3, joueurs: 0, decor: 0.1, muet: true }, 'une musique animée cède la place, un volume plus bas reste');
  for (const piste of ['liste:reflexion', 'aucune']) assert.equal(rajeunir({ v: 2, piste, decor: 0.6 }).piste, piste, 'une musique calme déjà choisie reste');
  const remis = { v: 3, joueurs: 0.8, piste: 'lieu' }; assert.equal(rajeunir(remis), remis, 'un choix fait depuis ne bouge plus');
});

test('chaque musique a son musicien, sa licence, une adresse sûre et un volume raisonnable', () => {
  const vus = new Set();
  for (const [id, P] of Object.entries(PISTES)) {
    assert.ok(P.nom && P.style && P.ambiance && P.qui, id); assert.ok(LICENCES[P.licence], `licence de ${id}`); assert.ok(P.morceaux.length, id);
    for (const m of P.morceaux) { assert.equal(m.length, 4); assert.ok(!vus.has(m[0]), `en double : ${m[1]}`); vus.add(m[0]); assert.ok(gainDe(m) > 0.1 && gainDe(m) < 4, m[1]); assert.ok(m[3] >= 0 && m[3] < 20, m[1]); if (m[0].startsWith('son/')) assert.ok(existsSync(new URL('../' + m[0], import.meta.url)) && fiche(m[0]) === null && P.licence === 'pw', m[1]); else assert.ok(fiche(m[0]).startsWith('https://commons.wikimedia.org/wiki/File:')); }
  }
  for (const f of [...vus, ...Object.values(BRUITS).map((b) => b.fichier)]) { if (f.startsWith('son/')) { assert.equal(adresses(f).length, 1); assert.ok(adresses(f)[0].endsWith('/' + f)); continue; } assert.match(f, /^([0-9a-f])\/\1[0-9a-f]\/[^/]+\.(ogg|mp3|flac)$/); for (const u of adresses(f)) assert.ok(u.startsWith('https://upload.wikimedia.org/wikipedia/commons/') && !/\s/.test(u), u); assert.match(adresses(f)[0], /\.mp3$/); }
  for (const b of Object.values(BRUITS)) assert.ok(b.qui && b.titre && LICENCES[b.licence]);
});
test('la bibliothèque musicale contient chaque morceau du jeu une seule fois, rangé par style et par rythme', () => {
  const tous = new Set([...Object.values(PISTES).flatMap((P) => P.morceaux), ...Object.values(AMBIANCES).flatMap((A) => A.musiques.morceaux)].map((m) => m[0])), ranges = AIRS.map((a) => a.f);
  assert.equal(new Set(ranges).size, ranges.length, 'un morceau rangé deux fois'); assert.deepEqual([...tous].filter((f) => !ranges.includes(f)), [], 'un morceau oublié'); assert.equal(ranges.length, tous.size); assert.equal(STYLES.reduce((n, s) => n + s.airs.length, 0), ranges.length, 'un titre qui ne correspond à rien');
  for (const a of AIRS) { assert.ok(RYTHMES[a.rythme] && a.titre && a.qui && a.phrase, a.f); assert.equal(a.m.length, 6, a.titre); assert.ok(LICENCES[a.m[5]], a.titre); }
  const listes = STYLES.flatMap((s) => s.listes || []); assert.deepEqual([...listes].sort(), Object.keys(PISTES).sort(), 'chaque ambiance est rangée dans un style');
});
test('les dix nappes et les dix pièces de réflexion sont là, et chaque choix de musique mène à des morceaux', () => {
  assert.equal(PISTES.etangs.morceaux.length, 10); for (const [f] of PISTES.etangs.morceaux) { const a = AIRS.find((x) => x.f === f); assert.equal(a.style, 'nappes'); assert.equal(a.rythme, 1); }
  assert.equal(PISTES.cambre.morceaux.length, 10); for (const [f] of PISTES.cambre.morceaux) { const a = AIRS.find((x) => x.f === f); assert.equal(a.style, 'reflexion'); assert.equal(a.rythme, 1); } assert.equal(airsDe('reflexion').length, 10); assert.equal(STYLES[0].id, 'reflexion', 'le premier rayon de la bibliothèque');
  assert.equal(morceauxDe('etangs').length, 10); assert.deepEqual(morceauxDe(`air:${AIRS[0].f}`), [AIRS[0].m]); assert.equal(morceauxDe('liste:tout:1').length, airsDe('tout', 1).length); assert.ok(morceauxDe('liste:nappes:0').length >= 15);
  for (const id of ['liste:rien:0', 'liste:nappes:3', 'air:rien.mp3', 'constructor', '', null, 'n’importe quoi']) { assert.equal(morceauxDe(id), null, String(id)); assert.equal(musiqueValable(id), false, String(id)); }
  for (const id of [...Object.keys(SPECIAUX), ...Object.keys(PISTES), 'liste:jazz:2', `air:${AIRS[20].f}`]) { assert.ok(musiqueValable(id), id); assert.ok(direMusique(id).nom && direMusique(id).phrase, id); }
});
test('un quiz peut emporter sa musique : elle passe devant le réglage de l’appareil, sans le changer', () => {
  const q = { titre: 'T', questions: [{ type: 'quiz', texte: 'Q ?', choix: ['a', 'b'], bonnes: [0], duree: 20 }] }; assert.equal(verifierQuiz({ ...q, musique: 'etangs' }).quiz.musique, 'etangs'); assert.ok(!('musique' in verifierQuiz(q).quiz)); for (const m of [3, 'a b', '<b>', 'x'.repeat(500)]) assert.ok(!('musique' in verifierQuiz({ ...q, musique: m }).quiz));
  const depart = pisteChoisie(); imposer('etangs'); assert.equal(pisteChoisie(), 'etangs'); choisirPiste('canal'); assert.equal(pisteChoisie(), 'canal'); assert.equal(son.piste, 'serres', 'le réglage de l’appareil n’a pas bougé'); imposer('inconnue'); assert.equal(musiqueImposee(), null); imposer(null); assert.equal(pisteChoisie(), depart);
});
test('un joueur retiré ne revient pas quand la piste est fermée, les autres gardent leur place', () => {
  const { p } = monter(); p.rejoindre(pid(1), 'Ada', {}); p.rejoindre(pid(2), 'Bob', {}); p.lancer(); p.exclure(pid(2)); p.reglages.verrou = true;
  assert.equal(p.rejoindre(pid(2), 'Bob', {}).erreur, 'exclu'); assert.equal(p.rejoindre(pid(3), 'Bobby', {}).erreur, 'verrou');
  p.presence(pid(1), false); assert.ok(p.rejoindre(pid(1), 'Ada', {}).j); assert.equal(p.joueurs.size, 1);
});
test('les questionnaires fournis sont complets et leurs images existent', () => {
  const liste = JSON.parse(readFileSync('quiz/index.json', 'utf8')); assert.equal(liste.length, readdirSync('quiz').filter((f) => f.endsWith('.json') && !['index.json', 'perso.json'].includes(f)).length);
  if (existsSync('quiz/perso.json')) liste.push(...JSON.parse(readFileSync('quiz/perso.json', 'utf8'))); // sur l'ordinateur seulement
  for (const f of liste) { const { erreurs, quiz } = verifierQuiz(JSON.parse(readFileSync(f.fichier || `quiz/${f.id}.json`, 'utf8'))); assert.deepEqual(erreurs, []); assert.equal(quiz.questions.length, f.n); for (const q of quiz.questions) if (q.image && !/^(data|https):/.test(q.image)) assert.ok(existsSync(`quiz/images/${q.image}`), q.image); }
});

test('moods : refusés avant de répondre, trop rapprochés, inconnus ou coupés', () => {
  let t = 1000; const p = new Partie({ quiz: verifierQuiz({ questions: [{ texte: 'Un ?', choix: ['a', 'b'], bonnes: [0] }] }).quiz, horloge: () => t, hasard: () => 0 }); p.rejoindre('aaaaaaaa', 'Ana'); p.rejoindre('bbbbbbbb', 'Bob');
  assert.equal(p.reglages.moods, 'hors'); p.reglages.moods = 'toujours'; // par défaut, les moods attendent la fin de la question
  assert.equal(p.mood('aaaaaaaa', 'joie'), true); assert.equal(p.mood('aaaaaaaa', 'rire'), false); assert.equal(p.mood('zzzzzzzz', 'joie'), false); t += 5000; assert.equal(p.mood('aaaaaaaa', 'rire'), false); t += 1000; assert.equal(p.mood('aaaaaaaa', 'constructor'), false); assert.equal(p.mood('aaaaaaaa', 'rire'), true);
  p.lancer(); t += 6000; assert.equal(p.mood('aaaaaaaa', 'joie'), false); p.ouvrir(); assert.equal(p.mood('aaaaaaaa', 'joie'), false); p.repondre('aaaaaaaa', [0]); assert.equal(p.mood('aaaaaaaa', 'joie'), true);
  t += 6000; p.reglages.moods = 'hors'; assert.equal(p.mood('aaaaaaaa', 'joie'), false); assert.equal(p.vue('aaaaaaaa').moods, false); p.resultat(); assert.equal(p.mood('aaaaaaaa', 'joie'), true); t += 6000; p.reglages.moods = 'jamais'; assert.equal(p.mood('aaaaaaaa', 'joie'), false);
});

test('moods favoris : cinq au plus, en tête de liste dans l’ordre choisi, gardés proprement', async () => {
  const { MOODS, MAX_FAVORIS, basculerFavori, enTete, lireFavoris } = await import('../js/moods.js'), ids = Object.keys(MOODS); let l = []; assert.equal(MAX_FAVORIS, 5);
  for (const id of [ids[8], ids[2], ids[20], ids[4], ids[11]]) l = basculerFavori(l, id); assert.equal(l.length, 5); assert.equal(basculerFavori(l, ids[0]), null, 'le sixième est refusé'); const T = enTete(ids, l); assert.deepEqual(T.slice(0, 5), l); assert.equal(T.length, ids.length); assert.equal(new Set(T).size, ids.length, 'aucun mood perdu ni en double');
  assert.deepEqual(T.slice(5), ids.filter((x) => !l.includes(x)), 'les autres gardent leur ordre'); l = basculerFavori(l, ids[2]); assert.deepEqual(l, [ids[8], ids[20], ids[4], ids[11]]); assert.deepEqual(enTete(ids, ['inconnu']), ids);
  assert.deepEqual(lireFavoris(null), []); assert.deepEqual(lireFavoris('joie'), []); assert.deepEqual(lireFavoris(['joie', 'joie', 'nimporte', 3, 'lotus', 'toString']), ['joie', 'lotus']); assert.equal(lireFavoris(ids).length, 5);
});
test('super moods : une scène et un défi pour chacun, un seul gain par question, le reste à la fin', async () => {
  const { MOODS, SUPERS } = await import('../js/moods.js'), { PERSONNAGES } = await import('../js/avatar/catalogue.js'), source = readFileSync('js/avatar/supermoods.js', 'utf8'), sons = readFileSync('js/son.js', 'utf8');
  for (const [id, s] of Object.entries(SUPERS)) { assert.ok(!(id in MOODS), id); assert.ok(s.nom && s.defi.t && typeof s.defi.si === 'function' && s.d > 3 && s.d < 6, id); assert.ok(PERSONNAGES[s.vu.p], id); assert.match(source, new RegExp(`^  ${id}: \\(k, p, x, s\\)`, 'm'), id); }
  for (const [, n] of source.matchAll(/bruit\('(\w+)'\)/g)) assert.ok(sons.includes(`mood_${n}:`), `bruit ${n}`);
  let t = 1000; const Q = { texte: 'Un ?', choix: ['a', 'b'], bonnes: [0] }, p = new Partie({ quiz: verifierQuiz({ questions: [Q, Q, Q] }).quiz, horloge: () => t, hasard: () => 0 }); const a = p.rejoindre('aaaaaaaa', 'Ana').j, b = p.rejoindre('bbbbbbbb', 'Bob', {}, ['mood:sabre']).j, juste = () => p.ordre.indexOf(0), supers = (j) => j.gagne.filter((x) => x.startsWith('mood:'));
  assert.equal(p.mood('aaaaaaaa', 'lotus'), false); assert.equal(p.mood('bbbbbbbb', 'sabre'), true); // gagné lors d'une autre partie
  p.lancer(); p.ouvrir(); t += 1000; p.repondre('aaaaaaaa', [juste()]); p.repondre('bbbbbbbb', [1 - juste()]); p.resultat();
  assert.deepEqual(supers(a), ['mood:lotus']); assert.ok(a.promis.length >= 2); assert.deepEqual(supers(b), ['mood:mini']); assert.equal(p.fort('aaaaaaaa'), true); assert.equal(p.fort('bbbbbbbb'), false); assert.equal(p.vue('aaaaaaaa').fort, true); assert.equal(p.mood('aaaaaaaa', 'lotus'), true); assert.equal(p.mood('aaaaaaaa', 'barbare'), false);
  while (p.phase !== 'podium') p.suite(); assert.equal(a.promis.length, 0); assert.ok(a.acquis.has('mood:barbare') && a.acquis.has('mood:micro') && a.acquis.has('mood:eclair')); assert.ok(!b.acquis.has('mood:barbare')); p.recommencer(); assert.ok(a.acquis.has('mood:lotus')); t += 9000; p.reglages.supers = false; assert.equal(p.mood('aaaaaaaa', 'lotus'), false);
});

test('une dalle laissée vide ne décale pas les bonnes réponses, et un questionnaire écrit ici garde ses clés', () => {
  const { quiz } = verifierQuiz({ id: 'qabc', mien: true, questions: [{ k: 'ab12cd34', type: 'multi', texte: 'Un ?', choix: ['a', ' ', 'c', 'd'], bonnes: [0, 3] }, { k: '<b>', texte: 'Deux ?', choix: ['', 'x', 'y', null], bonnes: [2] }] });
  assert.equal(quiz.mien, true); assert.deepEqual(quiz.questions[0].choix, ['a', 'c', 'd']); assert.deepEqual(quiz.questions[0].bonnes, [0, 2]); assert.equal(quiz.questions[0].k, 'ab12cd34'); assert.deepEqual(quiz.questions[1].bonnes, [1]); assert.ok(!('k' in quiz.questions[1]));
  assert.match(verifierQuiz({ questions: [{ texte: 'Un ?', choix: ['a', '', 'c'], bonnes: [1] }] }).erreurs[0], /aucune bonne réponse/);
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

test('lieux nobles : chacun ouvre sur le morceau composé pour lui, et le fichier est dans le projet', async () => {
  const { LIEUX, NOMS_DECORS } = await import('../js/decors-liste.js'), { AMBIANCES } = await import('../js/ambiances.js'), L = LIEUX.filter((id) => NOMS_DECORS[id].noble), premiers = L.map((id) => AMBIANCES[id].musiques.morceaux[0]);
  assert.deepEqual([...L].sort(), ['horlogerie', 'pavillon', 'resultats', 'reunion', 'soiree']); assert.equal(new Set(premiers.map((m) => m[0])).size, 5); for (const id of L) assert.ok(NOMS_DECORS[id].sobre, id);
  for (const m of premiers) { assert.ok(m[0].startsWith('son/') && m[5] === 'pw', m[1]); assert.ok(readFileSync(new URL('../' + m[0], import.meta.url)).length > 5e5, m[1]); assert.equal(fiche(m[0]), null); }
});
test('décors : cent quarante-sept lieux, chacun avec son fichier, sa vignette, son fond sonore et ses musiques', async () => {
  const { LIEUX, NOMS_DECORS, CATEGORIES } = await import('../js/decors-liste.js'), { AMBIANCES } = await import('../js/ambiances.js'); assert.equal(LIEUX.length, 147);
  const ranges = new Set(CATEGORIES.flatMap((c) => c.lieux)); assert.deepEqual(LIEUX.filter((id) => !ranges.has(id)), [], 'sans catégorie'); assert.deepEqual([...ranges].filter((id) => !LIEUX.includes(id)), [], 'catégorie sans lieu');
  for (const id of LIEUX) {
    assert.ok(NOMS_DECORS[id].nom && NOMS_DECORS[id].phrase, id); assert.ok(existsSync(new URL(`../js/decors/${id}.js`, import.meta.url)), `fichier ${id}`); assert.ok(existsSync(new URL(`../img/decors/${id}.webp`, import.meta.url)), `vignette ${id}`); const A = AMBIANCES[id]; assert.ok(A.musiques.morceaux.length >= 3, id);
    for (const f of [A.fond, A.fond2].filter(Boolean)) { assert.ok(f.fin - f.debut >= 4 && LICENCES[f.l] && f.qui && f.titre, `${id} ${f.titre}`); } for (const m of A.musiques.morceaux) assert.ok(m.length === 6 && LICENCES[m[5]] && m[4], `${id} ${m[1]}`);
  }
  assert.equal(verifierQuiz({ decor: 'noel', questions: [{ texte: 'Un ?', choix: ['a', 'b'], bonnes: [0] }] }).quiz.decor, 'noel');
});

test('cris : chaque personnage a une voix enregistrée, sauf le robot ; auteurs et licences connus', async () => {
  const { CRIS, VOIX, BRUITAGES } = await import('../js/cris.js'), connus = new Set(TOUS.flatMap((k) => pack(k).ids)), persos = readdirSync(new URL('../img/persos/', import.meta.url)).map((f) => f.replace('.webp', '')).filter((p) => connus.has(p) && !pack(famille(p)).pions); assert.ok(persos.length >= 175, `${persos.length} vignettes`); assert.equal(CRIS.robot, null);
  for (const k of ['contes', 'ia', 'informatique', 'robots', 'memes']) for (const p of pack(k)?.ids || []) assert.ok(persos.includes(p), `vignette ${p}`); // robots et memes peuvent manquer (voir js/packs/prives.js)
  for (const p of persos) { assert.ok(VOIX[p] in CRIS, p); if (p !== 'robot') assert.ok([CRIS[VOIX[p]]].flat().some((f) => f.appel?.length), p); }
  for (const f of [...Object.values(CRIS).flat(), ...Object.values(BRUITAGES)].filter(Boolean)) assert.ok(f.f && f.titre && f.qui && LICENCES[f.l], f.f);
});

test('packs à part : sans les vivants, les robots et les mèmes, il reste un jeu complet', async () => {
  const D = mkdtempSync(join(tmpdir(), 'pickwizz-')); // une copie des seules listes, sans packs/prives.js
  try {
    for (const f of ['style', 'decors-liste', 'packs/liste', 'packs/charger', 'cris', 'avatar/catalogue', 'avatar/robes', 'avatar/equipes', 'moods']) cpSync(new URL(`../js/${f}.js`, import.meta.url), join(D, 'js', `${f}.js`)); writeFileSync(join(D, 'package.json'), '{"type":"module"}');
    const m = await import(pathToFileURL(join(D, 'js/packs/charger.js'))), { VOIX, CRIS } = await import(pathToFileURL(join(D, 'js/cris.js')));
    assert.ok(!m.TOUS.includes('robots') && !m.TOUS.includes('memes')); for (const k of ['ia', 'informatique']) { const l = m.pack(k).ids; assert.ok(l.length >= 9 && l.length <= pack(k).ids.length, k); for (const p of l) assert.ok(VOIX[p] in CRIS, p); }
  } finally { rmSync(D, { recursive: true, force: true }); }
});

test('packs : un choix fautif revient au départ, et il reste toujours quelqu’un à jouer', () => {
  assert.deepEqual(choixPacks({}).packs, PACKS_DEPART); assert.deepEqual(choixPacks({ packs: ['nimporte', 'mer', 'mer', 3] }).packs, ['mer']); assert.deepEqual(choixPacks({ packs: ['mer'], verrous: ['orque', 'renard', 'tete:couronne', 'x:y', 4] }).verrous, ['orque', 'tete:couronne']);
  const tout = pack('mer').ids; assert.deepEqual(choixPacks({ packs: ['mer'], verrous: tout }).verrous, []); assert.equal(choixPacks({ deblocage: 'jamais' }).deblocage, 'deux');
  for (const k of TOUS) { const x = pack(k); assert.ok(x.nom && x.phrase && x.c && x.ids.length && x.decors.length, k); }
});
test('lieux humains : au cinéma et à la bibliothèque, ni animal ni cri d’animal', async () => {
  const { VOIX } = await import('../js/cris.js'), { LIEUX } = await import('../js/decors-liste.js'), BETE = /chat|chien|loup|corbeau|hibou|renard|merle|perroquet|poule|cochon|cheval|grenouille/;
  for (const [lieu, l] of Object.entries(DU_LIEU)) { assert.ok(LIEUX.includes(lieu)); const k = packsDuLieu(PACKS_DEPART, lieu); assert.deepEqual(k, [...l, 'humain']); for (const p of k.flatMap((x) => pack(x).ids)) assert.ok(!BETE.test(VOIX[p]), p); }
  assert.deepEqual(packsDuLieu(['mer', 'alice', 'genies'], 'bibliotheque'), ['ecrivains', 'lettres', 'genies', 'humain']); assert.deepEqual(packsDuLieu(['mer', 'plantes'], 'cinema'), ['humain']); assert.equal(packsDuLieu(PACKS_DEPART, 'jungle'), PACKS_DEPART); assert.equal(packsDuLieu(PACKS_DEPART, null), PACKS_DEPART);
  for (const id of ['cinema', 'livres']) { const q = JSON.parse(readFileSync(`quiz/${id}.json`, 'utf8')); assert.deepEqual([...packsDuLieu(q.packs, q.decor)].sort(), [...q.packs].sort(), id); }
});

test('verrous : un personnage fermé se gagne, puis se porte dès le classement suivant', () => {
  let t = 1e6; const { quiz } = verifierQuiz({ ...Q, packs: ['mer', 'dinos'], verrous: ['orque', 'dauphin', 'trex', 'tricera', 'tete:couronne'], deblocage: 'deux' }), p = new Partie({ quiz, horloge: () => t, hasard: () => 0.5 }), gains = []; p.surGain = (j, l) => gains.push([j.nom, l]);
  p.rejoindre(pid(1), 'Ada', { p: 'orque', tete: 'couronne' }); p.rejoindre(pid(2), 'Bob', { p: 'renard' }); p.rejoindre(pid(3), 'Cléo', { p: 'orque' }, ['orque', 12]); const [a, b, c] = [1, 2, 3].map((n) => p.joueurs.get(pid(n)));
  assert.notEqual(a.avatar.p, 'orque'); assert.notEqual(a.avatar.tete, 'couronne'); assert.ok(p.persos.includes(b.avatar.p)); assert.equal(c.avatar.p, 'orque');
  p.lancer(); p.ouvrir(); p.repondre(pid(1), vise(p, [2])); t += 4000; p.repondre(pid(2), vise(p, [2])); p.repondre(pid(3), vise(p, [0])); p.resultat(); assert.equal(gains.length, 1); assert.equal(gains[0][0], 'Ada'); const x = a.gagne[0]; assert.ok(quiz.verrous.includes(x)); assert.deepEqual(p.vue(pid(1)).gagne.filter((y) => !y.startsWith('mood:')), [x]); assert.ok(!p.vue(pid(2)).gagne?.some((y) => !y.startsWith('mood:')));
  a.acquis.add('trex'); const avant = a.avatar.p; p.tenue(pid(1), { p: 'trex' }); assert.equal(a.avatar.p, avant); assert.equal(p.vue(pid(1)).avatar.p, 'trex'); p.suite(); assert.equal(p.phase, 'classement'); assert.equal(a.avatar.p, 'trex'); p.tenue(pid(2), { p: 'trex' }); assert.notEqual(b.avatar.p, 'trex');
  while (p.phase !== 'podium') p.suite(); assert.ok(a.gagne.length >= 1); assert.ok(a.gagne.every((y) => a.acquis.has(y))); p.recommencer(); assert.deepEqual(a.gagne, []); assert.ok(a.acquis.has('trex'));
});

test('bruits : chaque bruit appelé par un lieu existe, et chaque enregistrement cité est connu', async () => {
  const { BRUITAGES, CRIS } = await import('../js/cris.js'), s = readFileSync('js/son.js', 'utf8'), i = s.indexOf('const LIEU = {'), b = s.slice(i + 13, s.indexOf('\n};', i) + 2);
  const LIEU = new Function(`return (${b})`)();
  for (const [nom, L] of Object.entries(LIEU)) for (const [cle] of L) assert.ok(cle[0] === '=' || (cle[0] === '#' ? cle.slice(1) in BRUITAGES : cle in CRIS), `${nom} : ${cle}`);
  for (const f of readdirSync('js/decors')) for (const m of readFileSync(`js/decors/${f}`, 'utf8').matchAll(/(?:parfois\(L, |gag\(L, |surBruit\?*\.?\()'([a-z_]+)'/g)) assert.ok(m[1] in LIEU, `${f} : ${m[1]}`);
});
test('style corporate : un lieu sobre habille le jeu, propose des pions et range les cabrioles', async () => {
  const { estSobre, habiller, enSobre, selon, sobrement, teinteDe, DECORS_SOBRES, PACKS_SOBRES } = await import('../js/style.js'), { FINITIONS, MATIERES_PION } = await import('../js/packs/finitions.js'); assert.equal(DECORS_SOBRES.length, 11);
  assert.ok(estSobre('conseil') && !estSobre('chapiteau') && !estSobre(null) && !estSobre('constructor')); const page = readFileSync('index.html', 'utf8'); for (const d of DECORS_SOBRES) assert.ok(page.includes(`'${d}'`), `index.html ne connaît pas ${d}`);
  assert.deepEqual(packsDuLieu(PACKS_DEPART, 'atrium'), PACKS_SOBRES); assert.deepEqual(packsDuLieu(['mer', 'echecs'], 'atrium'), ['echecs']); // un choix de pions déjà fait est gardé
  for (const k of PACKS_SOBRES) for (const p of pack(k).ids) { assert.ok(existsSync(new URL(`../img/persos/${p}.webp`, import.meta.url)), `portrait ${p}`); const x = PACKS[k].persos[p]; assert.ok(x.nom && x.espece && x.trait && x.mot, p); }
  assert.equal(new Set(FINITIONS.map((f) => f.id)).size, FINITIONS.length); for (const m of MATIERES_PION) assert.ok(FINITIONS.filter((f) => f.m === m.id).length >= 4, m.nom);
  assert.ok(habiller('horizon') && enSobre()); assert.equal(selon('a', 'b'), 'b'); assert.equal(sobrement('Bravo Zoé !'), 'Félicitations, Zoé'); assert.notEqual(teinteDe({ l: 'A', c: '#FFC400' }, 0).c, '#FFC400'); assert.ok(!habiller('chapiteau')); assert.equal(selon('a', 'b'), 'a'); assert.equal(sobrement('Pickwizz'), 'Pickwizz !'); assert.equal(teinteDe({ l: 'A', c: '#FFC400' }, 0).c, '#FFC400');
  const { p } = monter(); p.rejoindre(pid(1), 'Ada', {}, ['mood:lotus']); const j = p.joueurs.get(pid(1)); p.lieu = 'chapiteau'; assert.ok(p.aSuper(j, 'lotus')); assert.equal(p.vue(pid(1)).supers, true); p.lieu = 'conseil'; assert.ok(!p.aSuper(j, 'lotus')); assert.equal(p.vue(pid(1)).supers, false);
});
test('décors : la recherche ne craint ni les accents ni les majuscules', async () => {
  const { chercher } = await import('../js/decors-choix.js'), trouve = (t) => chercher(t);
  assert.equal(trouve('géographie')[0], 'geographie'); assert.deepEqual(trouve('GEOGRAPHIE'), trouve('géographie')); assert.ok(trouve('foot').includes('football')); assert.ok(trouve('mer').includes('plage')); assert.ok(trouve('château').includes('chateau')); assert.deepEqual(trouve('xylophonie'), []); assert.equal(trouve('  ').length, 136); assert.deepEqual(trouve('entreprise').filter((d) => ['conseil', 'atrium'].includes(d)), []);
  const { habiller } = await import('../js/style.js'); habiller('conseil'); try { assert.equal(trouve('  ').length, 11); assert.ok(trouve('entreprise').includes('conseil')); assert.equal(trouve('sobre').length, 11); assert.deepEqual(trouve('foot'), []); } finally { habiller('chapiteau'); }
});
test('Fun et Corporate : ni décor, ni avatar en commun ; à eux deux, tout le jeu', async () => {
  const { LIEUX_DE, DEPART, lieux, categories, packsDe, versionDe, decorDe, lieuDe } = await import('../js/version.js'), { habiller, PACKS_SOBRES } = await import('../js/style.js'), { LIEUX } = await import('../js/decors-liste.js'), { TOUS } = await import('../js/packs/charger.js');
  assert.deepEqual([...LIEUX_DE.gamification, ...LIEUX_DE.corporate].sort(), [...LIEUX].sort()); assert.equal(LIEUX_DE.corporate.length, 11); assert.ok(LIEUX_DE.gamification.every((d) => !LIEUX_DE.corporate.includes(d)));
  assert.deepEqual([...packsDe(TOUS, true)].sort(), [...PACKS_SOBRES].sort()); assert.deepEqual([...packsDe(TOUS, false), ...packsDe(TOUS, true)].sort(), [...TOUS].sort()); assert.ok(packsDe(TOUS, false).every((k) => !PACKS_SOBRES.includes(k)));
  for (const [v, d] of Object.entries(DEPART)) { habiller(d); try { assert.deepEqual(lieux(), LIEUX_DE[v]); assert.deepEqual([...new Set(categories().flatMap((c) => c.lieux))].sort(), [...LIEUX_DE[v]].sort()); } finally { habiller('chapiteau'); } }
  assert.ok(!packsDuLieu(['mer', 'echecs'], 'jungle').includes('echecs')); assert.deepEqual(packsDuLieu(['echecs'], 'chapiteau'), PACKS_DEPART); assert.deepEqual(packsDuLieu(['echecs'], null), PACKS_DEPART);
  // Les réglages d'avant l'écran de choix, puis ceux d'après
  assert.equal(versionDe({ decor: 'atrium' }), 'corporate'); assert.equal(versionDe({ decor: 'jungle' }), 'gamification'); assert.equal(versionDe({}), 'gamification'); assert.equal(versionDe({ version: 'gamification', decor: 'atrium' }), 'gamification'); assert.equal(versionDe({ version: 'constructor' }), 'gamification');
  assert.equal(decorDe({ sobre: 'atrium', festif: 'jungle' }, 'corporate'), 'atrium'); assert.equal(decorDe({ sobre: 'atrium', festif: 'jungle' }, 'gamification'), 'jungle'); assert.equal(decorDe({ festif: 'atrium', sobre: 'jungle' }, 'gamification'), ''); assert.equal(decorDe({ sobre: 'jungle' }, 'corporate'), 'conseil'); assert.equal(decorDe({ festif: 'surprise' }, 'gamification'), 'surprise');
  assert.equal(lieuDe('corporate', '', 'jungle'), 'conseil'); assert.equal(lieuDe('gamification', '', 'jungle'), 'jungle'); assert.equal(lieuDe('gamification', 'atrium', 'atrium'), 'chapiteau'); assert.equal(lieuDe('corporate', 'atrium', 'conseil'), 'atrium');
});
test('musiques : tout en Fun, rien que du calme en Corporate', async () => {
  const { morceauxDe, musiqueValable, airsDe, permis, STYLES } = await import('../js/phonotheque.js'), { AMBIANCES } = await import('../js/ambiances.js'), { DECORS_SOBRES } = await import('../js/style.js'), tous = airsDe('tout', 0, false), calmes = airsDe('tout', 0, true);
  assert.equal(tous.length, 189); assert.ok(calmes.length >= 40 && calmes.length < tous.length); assert.ok(calmes.every((a) => a.rythme === 1 && !['epopee', 'mystere', 'pixels', 'fete'].includes(a.style)));
  for (const id of DECORS_SOBRES) { const L = AMBIANCES[id].musiques.morceaux; assert.ok(L.length >= 3, id); for (const m of L) { assert.ok(permis(m[0], true), `${id} : ${m[1]}`); assert.ok(tous.some((a) => a.f === m[0]), `${m[1]} manque en Fun`); } }
  assert.ok(morceauxDe('serres', true) && morceauxDe('liste:nappes', true)); const vif = tous.find((a) => a.rythme === 3); assert.ok(musiqueValable(`air:${vif.f}`, false)); assert.ok(!musiqueValable(`air:${vif.f}`, true)); assert.ok(morceauxDe('liste:tout', true).every((m) => permis(m[0], true))); assert.equal(morceauxDe('liste:tout', false).length, 189);
  assert.ok(Object.keys(PISTES).filter((id) => morceauxDe(id, true)).length >= 4, 'de quoi varier'); assert.ok(STYLES.some((s) => airsDe(s.id, 0, true).length >= 10));
});
test('le nom du jeu : « Fun » et « Corporate » à l’écran, et le logo sur les enseignes', async () => {
  const lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), page = lire('index.html'); for (const f of ['index.html', 'js/ecran.js', 'README.md']) assert.ok(!lire(f).includes('Gamification'), f);
  assert.match(page, /voie-logo" src="img\/logo\.svg"[^>]*><span class="voie-b">Fun</); assert.match(page, /voie-logo" src="img\/logo-corporate\.webp"[^>]*><span class="voie-b">Corporate</);
  const vues = []; globalThis.Image = class { set src(s) { vues.push(s); assert.ok(existsSync(new URL(s)), s); queueMicrotask(() => this.onload()); } };
  try {
    const { logoPret, peindreEnseigne } = await import('../js/decors/logo.js'), essai = (sobre, titre) => { const dit = [], pose = [], c = { save() {}, restore() {}, drawImage: (i, x, y, l, h) => pose.push({ x, y, l, h }) }, P = { c, sens: -1, nomme(t, x, y, h, l) { if (t !== this.nom) return false; this.place = { x, y, l }; return true; } }; peindreEnseigne({ sobre, h: 2, peindre: (p, t) => p.nomme(t, 0, 1, 1, 6) || dit.push(t) }, P, titre); return { dit, pose }; };
    assert.deepEqual(essai(false, 'Pickwizz !').dit, ['Pickwizz !'], 'sans image, le nom reste écrit'); assert.equal(await logoPret(false), true); assert.equal(await logoPret(true), true); await logoPret(true); assert.equal(vues.length, 2, 'chaque logo ne se charge qu’une fois');
    for (const [s, t] of [[false, 'Pickwizz !'], [true, 'Pickwizz']]) { const { dit, pose: [m] } = essai(s, t); assert.deepEqual(dit, []); assert.ok(m.l > 3 && m.l <= 6 && m.y >= -2 && m.y + m.h <= 0, 'le logo tient dans l’enseigne'); assert.ok(Math.abs(m.x + m.l / 2) < 1e-9, 'centré'); }
    assert.deepEqual(essai(false, 'Sans-faute !').dit, ['Sans-faute !']); assert.equal(essai(true, 'AB12').pose.length, 0);
  } finally { delete globalThis.Image; }
});
test('chaque quiz se joue dans le décor de son affiche, et chaque version a son entrée', async () => {
  const { lieuAffiche } = await import('../js/affiche.js'), { LIEUX_DE } = await import('../js/version.js'), lire = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), L = JSON.parse(lire('quiz/index.json'));
  for (const q of L) { const { quiz } = verifierQuiz(JSON.parse(lire(`quiz/${q.id}.json`))); assert.equal(lieuAffiche(quiz, LIEUX_DE.gamification), q.decor, q.id); for (const l of Object.values(LIEUX_DE)) { assert.ok(l.includes(lieuAffiche(quiz, l)), q.id); assert.equal(lieuAffiche(quiz, l), lieuAffiche(q, l), `${q.id} : l'affiche et la partie`); } }
  assert.ok(new Set(L.map((q) => lieuAffiche(q, LIEUX_DE.corporate))).size >= 5, 'des lieux variés en Corporate');
  assert.equal(lieuAffiche({ id: 'x', theme: 'numerique' }, LIEUX_DE.gamification), 'ia'); assert.equal(lieuAffiche({ id: 'x', decor: 'atrium', theme: 'numerique' }, LIEUX_DE.gamification), 'ia'); assert.equal(lieuAffiche({ id: 'x', decor: 'atrium' }, LIEUX_DE.corporate), 'atrium'); assert.equal(lieuAffiche({ id: 'x' }, LIEUX_DE.gamification), 'chapiteau');
  const s = lire('js/ecran.js'); assert.match(s, /quiz && lieuAffiche\(quiz, L\)/); for (const f of ['ajouterGsm', 'rejoindre']) assert.ok(s.slice(s.indexOf(`function ${f}(`), s.indexOf(`function ${f}(`) + 420).includes('style()'), `${f} annonce la version au GSM`);
  assert.match(lire('c/index.html'), /joueur\.html\?lieu=conseil/); assert.ok(!lire('j/index.html').includes('lieu=')); for (const d of ['c', 'j']) assert.match(lire('.gitignore'), new RegExp('^!/' + d + '/?\\r?$', 'm'), 'publié : ' + d);
});
test('affiches : chaque version montre ses lieux et ses avatars, toujours les mêmes pour un quiz', async () => {
  const { lieuAffiche, vedetteAffiche } = await import('../js/affiche.js'), { habiller, PACKS_SOBRES } = await import('../js/style.js'), { LIEUX_DE } = await import('../js/version.js'), { famille } = await import('../js/packs/charger.js');
  const fete = { id: 'cinema', decor: 'cinema', theme: 'cinema', vedette: { p: 'renard', pose: { place: 'gauche' } } }, noble = { id: 'bilan', decor: 'atrium', vedette: { p: 'echec_roi' } };
  assert.equal(lieuAffiche(fete), 'cinema'); assert.equal(vedetteAffiche(fete), fete.vedette); assert.ok(LIEUX_DE.gamification.includes(lieuAffiche(noble))); assert.ok(!PACKS_SOBRES.includes(famille(vedetteAffiche(noble).p)));
  habiller('conseil'); try { assert.equal(lieuAffiche(noble), 'atrium'); assert.equal(vedetteAffiche(noble), noble.vedette); assert.ok(LIEUX_DE.corporate.includes(lieuAffiche(fete))); const f = vedetteAffiche(fete); assert.ok(PACKS_SOBRES.includes(famille(f.p))); assert.equal(f.pose.place, 'gauche'); assert.deepEqual(vedetteAffiche(fete), f); } finally { habiller('chapiteau'); }
});
test('extraits à écouter, anecdote et crédit : gardés et bornés', () => {
  const lire = (x) => verifierQuiz({ questions: [{ texte: 'Un ?', choix: ['a', 'b'], bonnes: [0], ...x }] }).quiz.questions[0];
  assert.deepEqual(lire({ video: { src: 'https://exemple.be/air.ogg', debut: 3, fin: 9 } }).video, { src: 'https://exemple.be/air.ogg', debut: 3, fin: 9, son: true });
  assert.equal(lire({ video: { src: 'https://exemple.be/film.ogg.480p.vp9.webm' } }).video.son, undefined); assert.equal(lire({ video: { src: 'https://exemple.be/cri.webm', son: true } }).video.son, true);
  const q = lire({ info: '  Une\n anecdote ', credit: 'x'.repeat(400) }); assert.equal(q.info, 'Une anecdote'); assert.equal(q.credit.length, 200); assert.equal(lire({ info: 4 }).info, '');
});
test('quiz publiés : dix questions variées, une anecdote partout, chaque illustration créditée', () => {
  for (const f of JSON.parse(readFileSync('quiz/index.json', 'utf8')).filter((x) => x.id !== 'chauffe')) {
    const { quiz } = verifierQuiz(JSON.parse(readFileSync(`quiz/${f.id}.json`, 'utf8'))); if (['solfege-1', 'biologie'].includes(f.id)) continue; const serie = /^(architecture|stylisme|cinema80)-\d$/.test(f.id), long = serie ? (f.id === 'architecture-8' ? 15 : 25) : { logos: 50, pubs: 50 }[f.id]; assert.equal(quiz.questions.length, long || 10, f.id); assert.equal(f.n, quiz.questions.length, f.id); if (!long || f.id.startsWith('cinema80')) assert.ok(new Set(quiz.questions.map((q) => q.type)).size >= 3, f.id); assert.equal(quiz.questions.reduce((s, q) => s + q.duree, 0), f.duree, f.id);
    for (const q of quiz.questions) { assert.ok(q.info.length > 20 && q.info.length < (long ? 200 : 170), q.texte); assert.ok(!(q.video || /^http/.test(q.image || '')) || q.credit, `crédit manquant : ${q.texte}`); assert.equal(new Set(q.choix).size, q.choix.length); }
  }
});

test('quiz de cours : vingt questions, une fiche courte partout, des images créditées, et de quoi remplir le PDF', async () => {
  const { dureeLecture, bibliographie, media } = await import('../js/fiches/modele.js'), { tempsFiches } = await import('../js/identite.js');
  for (const id of ['solfege-1', 'biologie']) {
    const f = JSON.parse(readFileSync('quiz/index.json', 'utf8')).find((x) => x.id === id), brut = JSON.parse(readFileSync(`quiz/${id}.json`, 'utf8')), { quiz } = verifierQuiz(brut), Q = quiz.questions; assert.equal(Q.length, 20); assert.equal(f.duree, Q.reduce((s, q) => s + q.duree, 0)); assert.equal(f.fiches, 20); assert.equal(f.lecture, tempsFiches(Q).lecture); assert.ok(new Set(Q.map((q) => q.type)).size >= 3);
    Q.forEach((q, i) => { assert.ok(q.fiche.courte.length >= 2 && dureeLecture(q.fiche.courte) < 40, q.texte); assert.equal(q.fiche.courte.length, brut.questions[i].fiche.courte.length, q.texte); assert.equal(q.fiche.longue.length, (brut.questions[i].fiche.longue || []).length, q.texte); assert.ok(!(q.image || q.video) || q.credit, q.texte); assert.equal(new Set(q.choix).size, q.choix.length); });
    const blocs = [...Q.flatMap((q) => [...q.fiche.courte, ...q.fiche.longue]), ...(quiz.fiches || []).flatMap((x) => x.longue)]; for (const b of blocs.filter(media)) { assert.ok(b.credit && b.alt, b.legende); const a = b.image || b.video.src; assert.ok(/^https:/.test(a) ? b.lien : existsSync(`quiz/images/${a}`), a); }
    if (id !== 'biologie') continue; assert.ok(Q.every((q) => q.fiche.longue.length >= 5 && q.fiche.sources.length)); assert.equal(new Set(blocs.map((b) => b.t)).size, 10, 'la démonstration montre toutes les sortes de blocs'); const B = bibliographie([...Q.map((q) => q.fiche), ...quiz.fiches]); assert.ok(B.textes.length > 20 && B.medias.length > 15); assert.ok(B.textes.every((x) => x.texte && x.lien));
  }
});

test('quiz en plusieurs parties : 25 questions au plus, dans l’ordre, chacun ouvre sur une image', () => {
  const lire = (id) => JSON.parse(readFileSync(`quiz/${id}.json`, 'utf8')), index = JSON.parse(readFileSync('quiz/index.json', 'utf8')).map((x) => x.id), donne = (q) => q.type === 'quiz' && sansAccent(q.texte).includes(sansAccent(q.choix[q.bonnes[0]]));
  for (const [serie, titre, decor, total, L] of [['architecture', 'Architecture', 'atelierarchi', 190, [25, 25, 25, 25, 25, 25, 25, 15]], ['stylisme', 'Stylisme', 'fashionweek', 150, Array(6).fill(25)], ['cinema80', 'Cinéma 80’s', 'videoclub', 150, Array(6).fill(25)]]) {
    const P = L.map((n, i) => lire(`${serie}-${i + 1}`)), Q = P.flatMap((x) => x.questions), rang = index.indexOf(`${serie}-1`); assert.deepEqual(index.slice(rang, rang + L.length), P.map((x) => x.id)); assert.equal(Q.length, total); assert.equal(new Set(Q.map((q) => q.texte + (q.video?.src || q.image || ''))).size, total, 'aucune question en double');
    P.forEach((x, i) => { assert.equal(x.titre, `${titre} - Partie ${i + 1}`); assert.equal(x.decor, decor); assert.equal(x.questions.length, L[i]); assert.ok(x.questions[0].video || x.questions[0].image, x.titre); assert.ok(x.questions.filter((q) => q.video || q.image).length >= Math.floor(L[i] / 2), x.titre); });
    for (const q of Q) { if (q.type === 'quiz') assert.ok(q.choix.length === 4 && q.bonnes.length === 1, q.texte); if (!q.video) continue; const { debut, fin, rideau, muet } = q.video; assert.ok(rideau && fin - debut >= 3 && fin - debut <= 15, q.texte); assert.ok(serie === 'cinema80' || muet, q.texte); assert.ok(!donne(q), `la question donne la réponse : ${q.texte}`); }
  }
});

test('avatars : rien à enlever au départ, le dé habille et met parfois quelque chose autour', async () => {
  const { simple, hasard, habillable, EMPLACEMENTS, PERSONNAGES } = await import('../js/avatar/catalogue.js'), porte = (f) => EMPLACEMENTS.filter((e) => f[e.id]).map((e) => e.id), base = Object.keys(PERSONNAGES).filter(habillable);
  for (const p of Object.keys(PERSONNAGES)) assert.deepEqual(porte(simple(p)), [], `${p} arrive sans accessoire`);
  let autour = 0; const N = 900; for (let i = 0; i < N; i++) { const l = porte(hasard(base[i % base.length])); assert.ok(l.filter((x) => x !== 'aura').length >= 2, 'le dé donne au moins deux accessoires'); if (l.includes('aura')) autour++; }
  assert.ok(autour > N * 0.2 && autour < N * 0.5, `autour : ${autour} sur ${N}`);
  for (let i = 0; i < 200; i++) { const f = hasard('renard', (x) => !x.startsWith('tete:') && x !== 'aura:etoiles'); assert.equal(f.tete, ''); assert.notEqual(f.aura, 'etoiles'); assert.ok(porte(f).length >= 2); }
  const { p } = monter(); for (let i = 0; i < 30; i++) { assert.deepEqual(porte(p.rejoindre(pid(i), `N${i}`, i % 2 ? undefined : { p: 'inconnu', tete: 'couronne' }).j.avatar), []); }
});

test('décor : tout le quiz reste dans le même lieu, même quand un personnage se gagne', () => {
  const s = readFileSync('js/ecran.js', 'utf8'); assert.equal(s.includes('demenag'), false);
  for (const nom of ['intro', 'question', 'resultat', 'classement', 'podium']) { const i = s.search(new RegExp(`(async )?function ${nom}\\(`)); assert.ok(i > 0, nom); const fin = s.indexOf('\n}', i); assert.doesNotMatch(s.slice(i, fin), /allerAu\(|\.decorer\(/, nom); }
});

test('pause : à tout moment, chaque horloge repart où elle en était', () => {
  const { p, avancer } = monter({ auto: true }), vus = []; p.rejoindre(pid(1), 'Ada', {}); p.rejoindre(pid(2), 'Bob', {}); p.surChange = (x) => vus.push(x);
  p.pauser(); assert.equal(p.gel, null, 'rien à arrêter au salon'); p.suite(); assert.equal(p.phase, 'intro');
  avancer(1); p.pauser(); assert.ok(p.vue(pid(1)).gel); avancer(500); assert.equal(p.phase, 'intro'); p.pauser(); assert.equal(p.vue(pid(1)).gel, false); avancer(1); assert.equal(p.phase, 'intro'); avancer(8); assert.equal(p.phase, 'question');
  const r = Math.round(p.reste()); p.pauser(); avancer(300); assert.equal(Math.round(p.reste()), r); assert.equal(p.repondre(pid(1), [0]), false); assert.equal(p.vue(pid(1)).pause, true); assert.equal(p.mood(pid(1), 'joie'), false); p.ajouter(10); assert.equal(Math.round(p.reste()), r + 10); p.pauser();
  assert.equal(p.repondre(pid(1), vise(p, [2])), true); assert.ok(p.joueurs.get(pid(1)).delai < 9000, 'la pause ne coûte pas de points'); assert.equal(p.repondre(pid(2), vise(p, [2])), true); p.pauser(); avancer(60); assert.equal(p.phase, 'question', 'tout le monde a répondu, mais le jeu attend'); p.pauser(); avancer(2); assert.equal(p.phase, 'resultat');
  avancer(3); p.pauser(); avancer(900); assert.equal(p.phase, 'resultat', 'pas de suite automatique'); p.pauser(); avancer(3); assert.equal(p.phase, 'resultat'); avancer(4); assert.equal(p.phase, 'classement'); avancer(7); assert.equal(p.phase, 'intro');
  p.pauser(); p.suite(); assert.equal(p.gel, null); assert.equal(p.phase, 'question'); assert.deepEqual(vus.filter((x) => ['gel', 'reprise'].includes(x)).length, 9);
});

test('info après la réponse : on a le temps de la lire, et la durée annoncée en tient compte', async () => {
  const { tempsVerdict, tempsInfos, tempsFiches, dureeDe } = await import('../js/identite.js'), jouer = (info) => {
    let t = 1e6; const { quiz } = verifierQuiz({ questions: [1, 2].map((n) => ({ texte: `Un ${n} ?`, choix: ['a', 'b'], bonnes: [0], duree: 20, ...(info && { info }) })) }), p = new Partie({ quiz, horloge: () => t, reglages: { auto: true } }); p.rejoindre(pid(1), 'Ada', {}); p.suite(); p.suite(); p.suite(); assert.equal(p.phase, 'resultat');
    const debut = t; while (p.phase === 'resultat' && t - debut < 60000) { t += 100; p.tic(); } assert.equal(p.phase, 'classement'); return (t - debut) / 1000;
  };
  const sans = jouer(''), moyenne = jouer('x'.repeat(105)), longue = jouer('x'.repeat(186)); assert.ok(sans > 8 && sans < 9, `sans info : ${sans}`); assert.ok(moyenne > 16 && moyenne < 18, `info moyenne : ${moyenne}`); assert.ok(longue > 24 && longue < 25, `info longue : ${longue}`);
  for (const f of JSON.parse(readFileSync('quiz/index.json', 'utf8'))) {
    const L = JSON.parse(readFileSync(`quiz/${f.id}.json`, 'utf8')).questions; assert.equal(f.infos || 0, tempsInfos(L), f.id); assert.deepEqual({ ...(f.fiches && { fiches: f.fiches, lecture: f.lecture }) }, tempsFiches(L), f.id); if (f.infos) assert.ok(dureeDe(f) > dureeDe({ ...f, infos: 0 }), f.id);
    for (const q of L.filter((x) => x.info)) assert.ok(q.info.length / (tempsVerdict(q) - 3.6) < 11, `${f.id} : ${q.texte}`); // jamais plus de 11 signes à la seconde
  }
});

test('info après la réponse : sur un ordinateur lent, le temps de lecture part de son affichage', () => {
  let t = 1e6; const { quiz } = verifierQuiz({ questions: [1, 2].map((n) => ({ texte: `Un ${n} ?`, choix: ['a', 'b'], bonnes: [0], duree: 20, info: 'x'.repeat(110) })) }), p = new Partie({ quiz, horloge: () => t, reglages: { auto: true } }), avancer = (s) => { for (let k = 0; k < s * 10; k++) { t += 100; p.tic(); } };
  const reponse = () => { p.suite(); p.suite(); p.suite(); assert.equal(p.phase, 'resultat'); p.attendreInfo(); }; p.rejoindre(pid(1), 'Ada', {}); reponse();
  avancer(12); p.infoLisible(); avancer(13.5); assert.equal(p.phase, 'resultat', 'affichée tard, l’info garde ses 14 secondes'); avancer(1); assert.equal(p.phase, 'classement');
  p.suite(); p.suite(); p.suite(); assert.equal(p.phase, 'resultat'); p.attendreInfo(); avancer(4); p.infoLisible(); avancer(5); p.pauser(); avancer(300); p.pauser(); avancer(8.5); assert.equal(p.phase, 'resultat', 'la pause ne mange pas la lecture'); avancer(1); assert.equal(p.phase, 'podium');
  p.recommencer(); reponse(); avancer(43); assert.equal(p.phase, 'resultat'); avancer(2); assert.equal(p.phase, 'classement', 'si l’écran ne dit rien, la partie avance quand même');
  const s = readFileSync('js/ecran.js', 'utf8'); assert.match(s, /if \(q\.info\) p\.attendreInfo\(\);/); assert.match(s, /classList\.remove\('attend'\); p\.infoLisible\(\);/);
});

test('pause : l’extrait et la lecture à voix haute gardent leur attente', () => {
  let t = 1e6; const { quiz } = verifierQuiz({ questions: [{ texte: 'Un ?', choix: ['a', 'b'], bonnes: [0], duree: 20, video: { src: 'https://exemple.be/a.mp4' } }] }), p = new Partie({ quiz, horloge: () => t }); p.rejoindre(pid(1), 'Ada', {}); p.suite(); p.suite(); assert.equal(p.extrait, true);
  t += 4000; p.pauser(); t += 60000; p.pauser(); assert.equal(p.extrait, true); assert.equal(p.reste(), 20); t += 3000; p.finExtrait(); assert.equal(p.reste(), 20);
  p.lire(true); t += 2000; p.pauser(); t += 5000; p.lire(false); t += 5000; p.pauser(); assert.equal(Math.round(p.reste()), 20); t += 5000; assert.equal(Math.round(p.reste()), 15);
});
test('Un pack à thème peut n’entrer qu’en partie ; une famille de base entre toujours entière', () => {
  const [a, b, c] = pack('belges').ids, q = { ...Q, packs: ['belges', DE_BASE[0]], parmi: { belges: [c, a, 'inconnu'], [DE_BASE[0]]: [pack(DE_BASE[0]).ids[0]], plats: ['ramen'] }, verrous: [c, b], deblocage: 'choix' }, { quiz } = verifierQuiz(q);
  assert.deepEqual(quiz.parmi, { belges: [a, c] }); assert.deepEqual(membres(quiz, 'belges'), [a, c]); assert.deepEqual(membres(quiz, DE_BASE[0]), pack(DE_BASE[0]).ids); assert.ok(!quiz.verrous.includes(b)); assert.ok(!detaillable(DE_BASE[0]));
  assert.deepEqual(new Partie({ quiz, reglages: {} }).offre().parmi, quiz.parmi); assert.deepEqual(verifierQuiz(JSON.parse(JSON.stringify(quiz))).quiz.parmi, quiz.parmi);
});
test('Un choix vide ou complet revient au pack entier', () => { for (const l of [[], ['inconnu'], pack('belges').ids]) assert.deepEqual(choixPacks({ packs: ['belges'], parmi: { belges: l } }).parmi, {}); });

test('une réponse envoyée se change tant que tout le monde n’a pas répondu', () => {
  const { p, avancer } = monter(), dits = []; p.rejoindre(pid(1), 'Ada', {}); p.rejoindre(pid(2), 'Bob', {}); p.suite(); p.suite(); avancer(1); p.surJoueur = (q) => dits.push(q);
  const a = p.joueurs.get(pid(1)); assert.equal(p.repondre(pid(1), vise(p, [0]), 1), true); const d = a.delai; assert.equal(p.vue(pid(1)).envoi, 1);
  avancer(3); assert.equal(p.repondre(pid(1), vise(p, [0]), 2), true); assert.equal(a.delai, d, 'la même réponse garde son temps'); assert.equal(p.repondre(pid(1), vise(p, [2]), 3), true); assert.deepEqual(a.rep, [2]); assert.ok(a.delai > d, 'la rapidité se mesure sur la dernière réponse');
  assert.equal(p.repondre(pid(1), vise(p, [0]), 1), false, 'un message en retard ne défait rien'); assert.deepEqual(a.rep, [2]); assert.equal(p.nRepondu, 1);
  p.repondre(pid(2), vise(p, [0]), 1); assert.equal(p.repondre(pid(1), vise(p, [0]), 4), false, 'tout le monde a répondu'); avancer(1); assert.equal(p.phase, 'resultat'); assert.equal(a.part, 1); assert.deepEqual(dits.filter((x) => ['repond', 'corrige'].includes(x)), ['repond', 'corrige', 'repond']);
});
test('caches, rideau et son coupé : gardés s’ils sont justes, jetés sinon', () => {
  const lire = (plus) => verifierQuiz({ titre: 'T', questions: [{ ...Q.questions[0], ...plus }] }).quiz.questions[0], tube = 'https://www.youtube.com/watch?v=No26JKQKZNE';
  assert.deepEqual(lire({ image: 'img/a.png', caches: [[10, 20, 30, 40], [0, 0, 0, 5], ['x', 1, 2, 3], 'non', [1, 2, 3]] }).caches, [[10, 20, 30, 40]]); assert.equal(lire({ image: 'img/a.png', caches: 'non' }).caches, undefined); assert.equal(lire({ caches: [[1, 1, 5, 5]] }).caches, undefined, 'pas de cache sans image');
  assert.equal(lire({ video: { src: tube, debut: 14, fin: 23.5, rideau: true } }).video.rideau, true); assert.equal(lire({ video: { src: tube, rideau: 'oui' } }).video.rideau, undefined);
  assert.equal(lire({ video: { src: tube, muet: true } }).video.muet, true); assert.equal(lire({ video: { src: tube, muet: 1 } }).video.muet, undefined);
});
test('quiz logos et pubs : 50 questions de 10 secondes, rien ne donne la réponse', () => {
  const lire = (n) => JSON.parse(readFileSync(new URL(`../quiz/${n}.json`, import.meta.url), 'utf8')), nu = (t) => t.normalize('NFD').replace(/[^a-z0-9]/gi, '').toLowerCase();
  for (const n of ['logos', 'pubs']) { const z = lire(n), v = verifierQuiz(z); assert.deepEqual(v.erreurs || [], [], n); assert.equal(v.quiz.questions.length, 50); assert.equal(new Set(z.questions.map((q) => q.choix[q.bonnes[0]])).size, 50, `${n} : une marque par question`);
    for (const q of z.questions) { const m = q.choix[q.bonnes[0]]; assert.equal(q.duree, 10); assert.equal(q.bonnes.length, 1); assert.equal(new Set(q.choix.map(nu)).size, 4, q.texte); assert.ok(!nu(q.texte).includes(nu(m)), `${m} est dans la question`); assert.ok(q.credit, m); } }
  for (const { video: v, choix, bonnes } of lire('pubs').questions) { assert.ok(youtube(v.src) && v.rideau, choix[bonnes[0]]); assert.ok(v.fin > v.debut && v.fin - v.debut <= 10, choix[bonnes[0]]); }
  // Les secondes où la marque est dite, chantée ou écrite dans la vidéo : l'extrait s'arrête une demi-seconde avant, ou se joue sans le son
  const pieges = { 'Kiss Cool': [[3.8, 4.6], [10.6, 12.6]], Dim: [[16.6, 17.2], [31, 33.6]], Milka: [[27.6, 29.8]], 'Ferrero Rocher': [[13.4, 14.1], [21.2, 25.3]], Ricoré: [[8.5, 10.7], [18.6, 19.6]], Pliz: [[8.9, 10.4], [18, 18.6]], 'Jex Four': [[8.3, 9]], 'Old Spice': [[9.8, 10.8]], Iglo: [[13, 13.6], [24.4, 25]], Lanvin: [[13, 14.2]], Duracell: [[4.9, 14]] };
  for (const { video: v, choix, bonnes } of lire('pubs').questions) for (const [a, b] of pieges[choix[bonnes[0]]] || []) assert.ok(v.muet || v.fin + 0.5 <= a || v.debut >= b, `${choix[bonnes[0]]} : la marque s’entend ou se voit entre ${a} et ${b} s`);
  // Les emballages qui arrivent juste après : le rideau met une seconde à se fermer, il doit être tiré avant
  const emballages = { Omo: 7.9, Perrier: 13.7, Pliz: 17.9, Iglo: 22.4, 'Old Spice': 9.9, Dim: 31 };
  for (const { video: v, choix, bonnes } of lire('pubs').questions) { const a = emballages[choix[bonnes[0]]]; assert.ok(!a || v.fin + 1.3 <= a, `${choix[bonnes[0]]} : l’emballage se voit à ${a} s`); }
});
test('enregistrer puis rouvrir un quiz garde le rideau, le son coupé, les caches et les bornes', async () => {
  globalThis.addEventListener ??= () => {}; globalThis.document ??= { addEventListener() {}, documentElement: { style: {} } }; globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} }); const { enFichier } = await import('../js/medias.js');
  const src = 'https://www.youtube.com/watch?v=No26JKQKZNE', v = verifierQuiz({ titre: 'T', questions: [{ ...Q.questions[0], video: { src, debut: 14, fin: 23.5, rideau: true, muet: true } }, { ...Q.questions[0], image: 'img/a.png', caches: [[10, 20, 30, 40]] }] }).quiz, z = verifierQuiz(JSON.parse(JSON.stringify(await enFichier(v)))).quiz.questions;
  assert.deepEqual(z[0].video, { src, debut: 14, fin: 23.5, rideau: true, muet: true }); assert.deepEqual(z[1].caches, [[10, 20, 30, 40]]);
});

test('gestes communs : chaque pack donne un nombre là où il faut une durée, un mot là où il faut un côté', () => {
  // Une lettre à la place d'une durée effaçait tout le corps du personnage (Yves Saint Laurent, décembre 2026)
  const lu = (f) => readFileSync(`js/packs/${f}`, 'utf8'), source = lu('vedettes.js') + '\n' + lu('atelier.js'), LISTES = {}; let appels = 0; const faux = [];
  for (const [, nom, corps] of source.matchAll(/export const (REPOS|JOIE|TIC|PENSE|ATTEND|PEINE|SALUT) = \{([\s\S]*?)\n\};/g)) LISTES[nom] = Object.fromEntries([...corps.matchAll(/^ {2}(\w+): \(([^)]*)\) =>/gm)].map(([, g, p]) => [g, p.split(',').map((x) => x.split('=')[1]?.trim()).map((x) => (x === undefined ? '' : /^'/.test(x) ? 'mot' : /^-?[\d.]+$/.test(x) ? 'nombre' : ''))]));
  assert.ok(Object.keys(LISTES).length === 7 && LISTES.TIC.coeur[0] === 'nombre' && LISTES.TIC.lunettes[0] === 'mot');
  for (const f of readdirSync('js/packs').filter((x) => x.endsWith('.js'))) for (const [tout, liste, geste, args] of lu(f).matchAll(/\b(REPOS|JOIE|TIC|PENSE|ATTEND|PEINE|SALUT)\.(\w+)\(([^()]*)\)/g)) { const attendu = LISTES[liste][geste]; if (!attendu) continue; appels++; args.split(',').map((x) => x.trim()).filter(Boolean).forEach((a, i) => { const t = /^'/.test(a) ? 'mot' : /^-?[\d.]+$/.test(a) ? 'nombre' : ''; if (t && attendu[i] && t !== attendu[i]) faux.push(`${f} : ${tout}`); }); }
  assert.ok(appels > 400, `${appels} appels`); assert.deepEqual(faux, []);
});
