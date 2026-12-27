import test from 'node:test';
import assert from 'node:assert/strict';
import { MICROSOFT, GEMINI, propre, lireWav, ecrireWav, soigner, decouper, cleDe } from '../js/studio.js';

const HZ = 24000, voix = (s) => Int16Array.from({ length: s * HZ }, (_, i) => 6000 * Math.sin(i / 9)), silence = (s) => Int16Array.from({ length: s * HZ }, (_, i) => (i % 7) - 3), coller = (...l) => Int16Array.from(l.flatMap((x) => [...x])), secondes = (s) => s.length / HZ;
const TEXTES = ['Quelle est la capitale de la Belgique ?', 'Bruxelles.', 'Namur.'];

test('Les voix : autant de prénoms que promis, sans doublon', () => {
  assert.equal(MICROSOFT.length, 15); assert.equal(GEMINI.length, 30); for (const l of [MICROSOFT, GEMINI]) { assert.equal(new Set(l.map((x) => x.id)).size, l.length); assert.ok(l.every((x) => ['f', 'h'].includes(x.genre) && x.note)); }
});
test('Ce qui se lit : sans émojis ni chevrons, sauf s’il ne reste rien', () => {
  assert.equal(propre('Quel film ? 🚢 🧊 💔'), 'Quel film ?'); assert.equal(propre('Un <long pause> piège'), 'Un long pause piège'); assert.equal(propre('💔 🚢'), '💔 🚢'); assert.equal(propre('1 + 1 = 2'), '1 + 1 = 2');
});
test('Un son écrit puis relu est le même, avec ou sans en-tête', () => {
  const s = voix(0.2), w = new Uint8Array(ecrireWav(s)); assert.deepEqual(lireWav(w), s); assert.deepEqual(lireWav(new Uint8Array(s.buffer)), s);
});
test('Une lecture d’une traite se découpe aux longs silences, et là seulement', () => {
  const s = coller(silence(0.3), voix(1.4), silence(0.25), voix(1.2), silence(1), voix(0.8), silence(1.1), voix(0.7), silence(0.4)), l = decouper(s, TEXTES);
  assert.equal(l.length, 3); assert.ok(Math.abs(secondes(l[0]) - 2.85 - 0.17) < 0.1, `question : ${secondes(l[0])}`); assert.ok(secondes(l[1]) < 1.1 && secondes(l[2]) < 1);
});
test('Au moindre doute, la découpe renonce', () => {
  assert.equal(decouper(coller(voix(1), silence(0.1), voix(0.5), silence(0.1), voix(0.5)), TEXTES), null); // silences trop courts
  assert.equal(decouper(coller(voix(2.5), silence(1), voix(0.8)), TEXTES), null); // une réponse a disparu
  assert.equal(decouper(coller(voix(0.4), silence(1), voix(4), silence(1), voix(0.7)), TEXTES), null); // les longueurs ne collent pas aux textes
  assert.equal(decouper(silence(3), TEXTES), null);
});
test('Un extrait soigné perd ses silences et garde un volume stable', () => {
  const fort = soigner(coller(silence(1), voix(1), silence(1))), doux = soigner(coller(silence(1), voix(1).map((x) => x / 5), silence(1))), pic = (s) => s.reduce((a, x) => Math.max(a, Math.abs(x)), 0); assert.ok(secondes(fort) < 1.3); assert.ok(Math.abs(pic(fort) - pic(doux)) < 400);
});
test('Changer de voix, de modèle ou de ton refait l’enregistrement', () => {
  const r = { source: 'gemini', modele: 'm', voix: 'Kore', ton: 'jeu', consigne: '' }, c = cleDe(r, 'x'); for (const m of [{ voix: 'Puck' }, { modele: 'n' }, { ton: 'conte' }, { consigne: 'tout bas' }]) assert.notEqual(cleDe({ ...r, ...m }, 'x'), c); assert.ok(!cleDe({ ...r, cle: 'secret' }, 'x').includes('secret'));
});
