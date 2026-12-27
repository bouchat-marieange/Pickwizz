// Jouer de loin : l'invitation, et ce que le grand écran accepte de montrer aux écrans lointains.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Partie, verifierQuiz } from '../js/partie.js';
globalThis.location ??= { href: 'https://exemple.be/Pickwizz/index.html', origin: 'https://exemple.be', search: '', hostname: 'exemple.be' };
const { message, envois, repondre } = await import('../js/invitation.js'), { sure } = await import('../js/loin.js');

const quiz = () => verifierQuiz({ titre: 'Essai', questions: [
  { texte: 'Une image ?', choix: ['Oui', 'Non'], bonnes: [0], image: 'https://upload.wikimedia.org/a.jpg', fiche: { titre: 'La fiche', courte: [{ t: 'texte', texte: 'Bonjour' }] } },
  { texte: 'Un film ?', choix: ['Oui', 'Non'], bonnes: [0], video: { src: 'https://upload.wikimedia.org/a.webm', debut: 3, fin: 9 } },
  { texte: 'Rien ?', choix: ['Oui', 'Non'], bonnes: [0] }] }).quiz;
const partie = (n = 7) => { const p = new Partie({ quiz: quiz(), code: 'ABCDE', reglages: { vitesse: false } }); for (let i = 0; i < n; i++) p.rejoindre(`joueur${i}`, `Nom${i}`, { p: 'renard' }); return p; };

test('L’invitation porte le lien, le code et l’adresse courte', () => {
  const l = 'https://exemple.be/Pickwizz/joueur.html?loin#ABCDEaaaaaaaaaaaaaaaa', m = message(l, 'ABCDE', 'exemple.be/Pickwizz/j'), e = envois(l, 'ABCDE', 'exemple.be/Pickwizz/j');
  for (const x of [l, 'ABCDE', 'exemple.be/Pickwizz/j']) assert.ok(m.includes(x), x); for (const u of Object.values(e)) assert.ok(u.includes(encodeURIComponent(l)), u);
});
test('Le GSM sait qu’une illustration existe, sans recevoir la bonne réponse', () => {
  const p = partie(1); p.question(0); const v = p.vue('joueur0'); assert.equal(v.ill, 'image'); assert.equal(v.bonnes, undefined); p.question(1); assert.equal(p.vue('joueur0').ill, 'video'); p.question(2); assert.equal(p.vue('joueur0').ill, '');
});
test('Le classement envoyé : les premiers, puis soi-même', () => {
  const p = partie(); [...p.joueurs.values()].forEach((j, i) => { j.score = 700 - i * 100; }); const j = p.joueurs.get('joueur6'); p.classement().forEach((x, i) => { x.rang = i + 1; }); const t = p.table(j, 5);
  assert.equal(t.length, 6); assert.deepEqual(t.at(-1), { rang: 7, nom: 'Nom6', score: 100, moi: true }); assert.equal(p.table(p.joueurs.get('joueur1'), 5).length, 5); assert.equal(p.table(p.joueurs.get('joueur1'), 5)[1].moi, true);
});
test('Le grand écran ne montre que ce qui est déjà affiché', async () => {
  const p = partie(1), dem = (i, quoi) => repondre(p, { i, quoi }); assert.equal(await dem(0, 'ill'), null, 'au salon'); p.question(0);
  assert.equal((await dem(0, 'ill')).src, 'https://upload.wikimedia.org/a.jpg'); assert.equal(await dem(1, 'ill'), null, 'une question à venir'); assert.equal(await dem(0, 'fiche'), null, 'la fiche avant la réponse'); assert.equal(await dem(0, 'autre'), null);
  p.question(1); assert.deepEqual(await dem(1, 'ill'), { t: 'montre', i: 1, quoi: 'ill', src: 'https://upload.wikimedia.org/a.webm', debut: 3, fin: 9 });
  p.question(0); p.ouvrir(); p.resultat(); p.montrerFiche(); const f = await dem(0, 'fiche'); assert.equal(f.titre, 'La fiche'); assert.equal(f.blocs[0].texte, 'Bonjour');
});
test('Un GSM n’ouvre que des adresses sûres', () => {
  assert.equal(sure('javascript:alert(1)'), ''); assert.equal(sure('http://ailleurs.be/a.png'), ''); assert.equal(sure('data:text/html;base64,AAAA'), ''); assert.equal(sure('data:image/svg+xml;base64,AAAA'), ''); assert.equal(sure(null), '');
  assert.equal(sure('data:image/webp;base64,AAAA'), 'data:image/webp;base64,AAAA'); assert.equal(sure('data:image/webp;base64,AAAA', { film: true }), ''); assert.equal(sure('https://upload.wikimedia.org/a.jpg'), 'https://upload.wikimedia.org/a.jpg');
});
