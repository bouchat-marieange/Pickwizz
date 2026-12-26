import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { Partie, verifierQuiz, points, juste, ordreAffiche, pseudo, bonusSerie, nouveauCode } from '../js/partie.js';
import { fenetre, tension, TEMPO } from '../js/musique.js';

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
