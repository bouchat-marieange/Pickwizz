import test from 'node:test';
import assert from 'node:assert/strict';
import { connu, trouver } from '../js/packs/connus.js';
import { TOUS, pack } from '../js/packs/charger.js';

const TOUT = TOUS.flatMap((k) => pack(k).ids);
test('recherche : seulement les personnages au nom connu', () => {
  for (const p of ['curie', 'hugo', 'kafka', 'zeus', 'cendrillon', 'perenoel', 'ph_newton']) assert.ok(connu(p), p);
  for (const p of ['renard', 'grillepain', 'loutre', 'humain', 'ma_theo', 'fr_dico']) assert.ok(!connu(p), p);
  assert.ok(trouver('', TOUT).length > 50); assert.ok(trouver('', TOUT).every(connu)); assert.deepEqual(trouver('renard', TOUT), []);
});
test('recherche : accents, majuscules, prénom ou nom, petites fautes', () => {
  for (const [t, p] of [['Curie', 'curie'], ['marie cur', 'curie'], ['VICTOR', 'hugo'], ['dostoievski', 'dostoievski'], ['Dostoyevsky', 'dostoievski'], ['shakespear', 'shakespeare'], ['shakspeare', 'shakespeare'], ['tolstoï', 'tolstoi'], ['hp lovecraft', 'lovecraft'], ['blanche neige', 'blancheneige'], ['bronte', 'bronte'], ['kafca', 'kafka']]) assert.equal(trouver(t, TOUT)[0], p, t);
  assert.deepEqual(trouver('zzzzzz', TOUT), []);
});
test('recherche : un métier trouve aussi, le nom passe devant, et on ne sort pas des packs proposés', () => {
  assert.ok(trouver('romanci', TOUT).includes('austen')); assert.ok(trouver('mathematicienne', TOUT).includes('lovelace'));
  assert.deepEqual(trouver('hugo', pack('genies').ids), []); assert.deepEqual(trouver('hugo', pack('ecrivains').ids), ['hugo']);
});
