// Un document devient un quiz : les façons courantes d'écrire un questionnaire
import test from 'node:test';
import assert from 'node:assert/strict';
import { questionsDuTexte, questionsDuTableau, questionsDunAutreJeu, csv, rangs } from '../js/convertir.js';

const lire = (t) => questionsDuTexte(t.split('\n')), bref = (q) => [q.texte, q.choix.join('|'), q.bonnes.join('')];

test('questions numérotées, réponses en lettres, étoile ou coche sur la bonne', () => {
  const r = lire(`Les capitales\n\n1. Quelle est la capitale de la Belgique ?\nA) Anvers\nB) Bruxelles *\nC) Liège\nD) Gand\n\n2) Quelle est la capitale de l'Italie ?\na. Milan\nb. ✓ Rome\nc. Naples`);
  assert.equal(r.titre, 'Les capitales'); assert.deepEqual(r.questions.map(bref), [['Quelle est la capitale de la Belgique ?', 'Anvers|Bruxelles|Liège|Gand', '1'], ["Quelle est la capitale de l'Italie ?", 'Milan|Rome|Naples', '1']]);
});
test('une ligne « Réponse : », une explication et un temps', () => {
  const [q, p] = lire(`Question 1 : Combien font 6 x 7 ?\n- 36\n- 42\n- 48\nRéponse : 42\nExplication : six fois sept.\nTemps : 45 s\nQuestion 2\nQuels nombres sont pairs ?\nA. 2\nB. 3\nC. 4\nBonnes réponses : A et C`).questions;
  assert.deepEqual(bref(q), ['Combien font 6 x 7 ?', '36|42|48', '1']); assert.equal(q.info, 'six fois sept.'); assert.equal(q.duree, 45); assert.deepEqual([...bref(p), p.type], ['Quels nombres sont pairs ?', '2|3|4', '02', 'multi']);
});
test('le corrigé à la fin du document', () => {
  const r = lire(`1. Première question ?\nA) un\nB) deux\n2. Deuxième question ?\nA) trois\nB) quatre\nC) cinq\n\nCorrigé\n1. B   2. C`);
  assert.deepEqual(r.questions.map((q) => q.bonnes), [[1], [2]]); assert.equal(r.questions.length, 2);
  assert.deepEqual(lire(`1. Une ?\nA) x\nB) y\n2. Deux ?\nA) x\nB) y\nRéponses :\n1) A\n2) B`).questions.map((q) => q.bonnes), [[0], [1]]);
});
test('vrai ou faux', () => {
  const r = lire(`1. La Lune est une étoile. Vrai ou faux ?\nRéponse : faux\n\n2. L’eau bout à 100 degrés au niveau de la mer (V/F)\nRéponse : V\n\n3. Le chat est un mammifère ?\n- Faux\n- Vrai *`);
  assert.deepEqual(r.questions.map(bref), [['La Lune est une étoile.', 'Vrai|Faux', '1'], ['L’eau bout à 100 degrés au niveau de la mer', 'Vrai|Faux', '0'], ['Le chat est un mammifère ?', 'Vrai|Faux', '0']]);
});
test('réponses sur une seule ligne, et question sur deux lignes', () => {
  const r = lire(`1. Quel est le plus long fleuve\nqui traverse Namur ?\nA) La Meuse B) La Senne C) L'Escaut\nRéponse : A`);
  assert.deepEqual(r.questions.map(bref), [['Quel est le plus long fleuve qui traverse Namur ?', "La Meuse|La Senne|L'Escaut", '0']]);
});
test('sans aucun numéro, une ligne par réponse', () => {
  const r = questionsDuTexte([{ t: 'Qui a peint la Joconde ?' }, { t: 'Léonard de Vinci', fort: true }, { t: 'Raphaël' }, { t: 'Botticelli' }, { t: '' }, { t: 'Qui a écrit Le Cid ?' }, { t: 'Molière' }, { t: 'Corneille', fort: true }]);
  assert.deepEqual(r.questions.map(bref), [['Qui a peint la Joconde ?', 'Léonard de Vinci|Raphaël|Botticelli', '0'], ['Qui a écrit Le Cid ?', 'Molière|Corneille', '1']]);
});
test('une question ouverte garde sa réponse, une question sans réponse reste à compléter', () => {
  const r = lire(`1. Quelle est la formule de l'eau ?\nRéponse : H2O\n2. Que penses-tu du cours ?`).questions; assert.deepEqual(bref(r[0]), ["Quelle est la formule de l'eau ?", 'H2O', '0']); assert.deepEqual([r[1].choix, r[1].bonnes], [[], []]);
});
test('plus de quatre réponses : les bonnes sont gardées', () => {
  const [q] = lire(`1. Laquelle ?\nA) a1\nB) b1\nC) c1\nD) d1\nE) e1 *\nF) f1`).questions; assert.deepEqual(q.choix, ['a1', 'b1', 'c1', 'e1']); assert.deepEqual(q.bonnes, [3]); assert.equal(q.coupee, true);
});
test('un tableau avec en-têtes, au format des modèles de quiz', () => {
  const r = questionsDuTableau([['Quiz template'], [], ['', 'Question - max 120 characters', 'Answer 1 - max 75 characters', 'Answer 2 - max 75 characters', 'Answer 3 - max 75 characters', 'Answer 4 - max 75 characters', 'Time limit (sec)', 'Correct answer(s) - choose at least one'], ['1', 'Deux et deux ?', '3', '4', '5', '', '30', '2'], ['2', 'Lesquels sont rouges ?', 'cerise', 'banane', 'tomate', '', '20', '1,3'], ['3', '', '', '', '', '', '', '']]).questions;
  assert.deepEqual(r.map((q) => [...bref(q), q.duree]), [['Deux et deux ?', '3|4|5', '1', 30], ['Lesquels sont rouges ?', 'cerise|banane|tomate', '02', 20]]);
  assert.deepEqual(questionsDuTableau([['Question', 'Bonne réponse', 'Mauvaise 1', 'Mauvaise 2'], ['Capitale du Japon ?', 'Tokyo', 'Kyoto', 'Osaka']]).questions.map(bref), [['Capitale du Japon ?', 'Kyoto|Osaka|Tokyo', '2']]);
  assert.deepEqual(questionsDuTableau([['Deux et deux ?', '3', '4', '5', 'B'], ['Trois et trois ?', '6', '7', '8', 'A']]).questions.map((q) => q.bonnes), [[1], [0]]);
});
test('un CSV avec points-virgules et guillemets', () => {
  assert.deepEqual(csv('\ufeffQuestion;A;B\n"Un ""grand"" mot ; vraiment ?";oui;non\r\n'), [['Question', 'A', 'B'], ['Un "grand" mot ; vraiment ?', 'oui', 'non']]);
});
test('la sauvegarde d’un autre jeu', () => {
  const r = questionsDunAutreJeu({ title: 'Mon quiz', questions: [{ type: 'quiz', question: '<b>Deux</b> et deux&nbsp;?', time: 30000, choices: [{ answer: '4', correct: true }, { answer: '5', correct: false }] }, { type: 'jumble', question: 'Dans l’ordre', time: 60000, choices: [{ answer: 'un', correct: true }, { answer: 'deux', correct: true }] }] });
  assert.equal(r.titre, 'Mon quiz'); assert.deepEqual(r.questions.map((q) => [q.type, q.texte, q.duree]), [['quiz', 'Deux et deux ?', 30], ['ordre', 'Dans l’ordre', 60]]); assert.equal(questionsDunAutreJeu({ questions: [{ texte: 'x', choix: ['a'] }] }), null);
});
test('un cours sans question ne donne rien', () => { assert.deepEqual(lire(`Chapitre 1\nLe travail social est né au dix-neuvième siècle.\nIl a beaucoup changé depuis.`).questions, []); });
test('le rang des bonnes réponses', () => { const c = ['Paris', 'Rome', 'Berne', 'A']; assert.deepEqual(rangs('b', c), [1]); assert.deepEqual(rangs('B) Rome', c), [1]); assert.deepEqual(rangs('1, 3', c), [0, 2]); assert.deepEqual(rangs('berne', c), [2]); assert.deepEqual(rangs('A', c), [3]); assert.deepEqual(rangs('Paris, Rome', c), [0, 1]); assert.deepEqual(rangs('Madrid', c), []); });
