// L'écran « Convertir » : on dépose un document ou on colle un texte, on voit les questions trouvées, puis on continue dans l'atelier.
import { h, ico, bouton, feuillet, pluriel, typo } from './ui.js';
import { jouer } from './son.js';
import { convertir, questionsDuTexte, FORMATS } from './convertir.js';

const EXEMPLE = `1. Quelle est la capitale de la Belgique ?
A) Anvers
B) Bruxelles *
C) Liège
D) Gand

2. La Meuse traverse Namur. Vrai ou faux ?
Réponse : vrai
Explication : elle y rencontre la Sambre.`;
const modele = () => h('details.cv-modele', {}, h('summary', {}, 'Comment présenter les questions ?'), h('p', {}, 'Une étoile, une coche, du gras ou une ligne « Réponse : » suffit pour indiquer la bonne réponse. Un corrigé à la fin du document marche aussi.'), h('pre', {}, EXEMPLE), h('p', {}, 'Dans un tableau Excel : une ligne par question, puis une colonne par réponse et une colonne « Bonne réponse ».'));

// suite(r) : { titre, questions } à compléter ; pickwizz(o) : le fichier était déjà un quiz du jeu ; f : un document déjà choisi
export function panneauConvertir({ suite, pickwizz, f = null }) {
  const corps = h('div.cv'), d = feuillet('Convertir un document en quiz', [corps], { classe: 'cv-fen' }), fermerPuis = (g) => { d.fermer(); setTimeout(g, 180); };
  const fichier = h('input', { type: 'file', accept: FORMATS, hidden: true, onchange: () => { const x = fichier.files[0]; fichier.value = ''; if (x) lire(x); } });
  async function lire(x) {
    corps.replaceChildren(h('div.cv-attente', { role: 'status' }, h('i.cv-roue', { 'aria-hidden': 'true' }), h('p', {}, `Lecture de « ${x.name} »…`)));
    let r; try { r = await convertir(x); } catch (e) { return d.isConnected && debut(e.message); } if (!d.isConnected) return; if (r.pickwizz) return fermerPuis(() => pickwizz(r.pickwizz)); montrer(r);
  }
  function debut(souci = '', texte = '') {
    const zone = h('div.cv-depot', { ondragover: (e) => { e.preventDefault(); zone.classList.add('survol'); }, ondragleave: () => zone.classList.remove('survol'), ondrop: (e) => { e.preventDefault(); zone.classList.remove('survol'); const x = e.dataTransfer.files[0]; if (x) lire(x); } }, ico('dossier'), h('div', {}, h('b', {}, 'Dépose ton document ici'), h('span', {}, 'Word, Excel, PDF, CSV ou texte')), bouton('Choisir un fichier', () => fichier.click(), { classe: 'grand' }));
    const champ = h('textarea.champ', { rows: 5, placeholder: 'Colle ici tes questions et leurs réponses', 'aria-label': 'Texte à convertir', oninput: () => { va.disabled = !champ.value.trim(); } }), va = bouton('Convertir ce texte', () => montrer({ titre: '', ...questionsDuTexte(champ.value.split(/\r?\n/)) }, champ.value), { classe: 'papier', disabled: !texte }); champ.value = texte;
    corps.replaceChildren(souci ? h('p.cv-souci', { role: 'alert' }, souci) : '', zone, h('div.cv-coller', {}, h('h3', {}, 'Ou colle un texte'), champ, va), modele(), h('p.cv-note', {}, 'Le document est lu dans ce navigateur : il ne part pas en ligne.'), fichier); corps.querySelector('.cv-depot .btn').focus({ preventScroll: true });
  }
  function montrer(r, texte = '') {
    const n = r.questions.length; if (!n) return debut('Je n’ai trouvé aucune question dans ce document. Regarde l’exemple plus bas, puis réessaie.', texte), void (corps.querySelector('.cv-modele').open = true);
    jouer('pop'); const pretes = r.questions.filter((q) => q.choix.length > 1 && (q.bonnes.length || q.type === 'sondage')).length, coupees = r.questions.filter((q) => q.coupee).length, reste = n - pretes;
    const manque = (q) => (q.choix.length < 2 ? 'Il faut d’autres réponses' : !q.bonnes.length && q.type !== 'sondage' ? 'Bonne réponse à indiquer' : '');
    corps.replaceChildren(h('p.cv-bilan', { role: 'status' }, h('b', {}, pluriel(n, 'question trouvée', 'questions trouvées')), reste ? h('span', {}, reste === n ? 'Il reste à les compléter dans l’atelier.' : `${pluriel(pretes, 'est prête', 'sont prêtes')}, ${reste} à compléter dans l’atelier.`) : h('span', {}, 'Tout est prêt : il ne reste que la fiche du quiz à remplir.')),
      coupees ? h('p.cv-souci', {}, `${pluriel(coupees, 'question avait', 'questions avaient')} plus de quatre réponses : j’ai gardé les bonnes et les premières des autres.`) : '',
      h('ol.cv-liste', { tabindex: 0, 'aria-label': 'Questions trouvées' }, r.questions.map((q) => h('li', {}, h('b', {}, typo(q.texte)), h('ul', {}, q.choix.map((c, k) => h('li', { class: q.bonnes.includes(k) ? 'bonne' : '' }, q.bonnes.includes(k) ? ico('coche') : h('i', { 'aria-hidden': 'true' }), h('span', {}, typo(c), q.bonnes.includes(k) && h('span.lu', {}, ' (bonne réponse)'))))), manque(q) && h('small', {}, manque(q))))),
      h('div.cv-fin', {}, bouton('Autre document', () => debut('', texte), { classe: 'papier' }), bouton('Continuer', () => fermerPuis(() => suite(r)), { classe: 'grand' }))); corps.querySelector('.cv-fin .grand').focus({ preventScroll: true });
  }
  if (f) lire(f); else debut(); return d;
}
