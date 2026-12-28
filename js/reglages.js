// Le panneau « Son et musique », commun au grand écran et au GSM.
import { h, feuillet, curseur, interrupteur, ico, pastille } from './ui.js';
import { son, PISTE_DEPART, regler, choisirPiste, pisteChoisie, essayer, jouer, PISTES, lancerMusique, surReglage, pisteEnCours, morceauEnCours, morceauSuivant, musiqueEnPanne, musiqueImposee } from './son.js';
import { AIRS, SPECIAUX, direMusique } from './phonotheque.js';
import { BRUITS, LICENCES, fiche } from './musique.js';
import { AMBIANCES } from './ambiances.js';
import { CRIS, BRUITAGES } from './cris.js';
import { NOMS_DECORS } from './decors-liste.js';

const lien = (url, t) => !url ? t : h('a', { href: url, target: '_blank', rel: 'noopener' }, t), licence = (l) => (LICENCES[l].url ? lien(LICENCES[l].url, LICENCES[l].nom) : LICENCES[l].nom);
const credits = () => h('details.credits', {}, h('summary', {}, 'Musiciens et licences'), h('p', {}, 'De vrais enregistrements, lus depuis Wikimedia Commons, et vingt-cinq morceaux composés pour le jeu. Le jeu les enchaîne en fondu et les accélère un peu en fin de chrono.'),
  h('ul', {}, Object.values(PISTES).map((p) => h('li', {}, h('b', {}, p.nom), ' : ', p.qui, p.oeuvre && ` (${p.oeuvre})`, ', ', p.morceaux.flatMap((m, i) => [i ? ', ' : '', lien(fiche(m[0]), m[1])]), ', ', licence(p.licence), '.')),
    h('li', {}, h('b', {}, 'Tension'), ' : ', Object.values(BRUITS).flatMap((b, i) => [i ? ', ' : '', lien(fiche(b.fichier), b.titre), ` par ${b.qui}, `, licence(b.licence)]), '.')));
// Les décors, puis les cris et bruitages : chaque enregistrement une seule fois
const unique = (L) => [...new Map(L.map((x) => [x.f, x])).values()], liste = (L) => L.flatMap((x, i) => [i ? ', ' : '', lien(fiche(x.f), x.titre), ` par ${x.qui}, `, licence(x.l)]);
const autres = () => h('details.credits', {}, h('summary', {}, 'Lieux, cris et bruitages : qui les a enregistrés'), h('ul', {}, Object.entries(AMBIANCES).map(([id, a]) => h('li', {}, h('b', {}, NOMS_DECORS[id].nom), ' : ', liste(unique([a.fond, a.fond2, ...a.musiques.morceaux.map((m) => ({ f: m[0], titre: m[1], qui: m[4], l: m[5] }))].filter(Boolean))), '.')),
  h('li', {}, h('b', {}, 'Cris et bruitages'), ' : ', liste(unique([...Object.values(CRIS).flat(), ...Object.values(BRUITAGES)].filter(Boolean))), '.')));
const pct = (v) => (v ? `${v} %` : 'Coupé');
// Un volume par famille de sons ; en le relâchant, on entend un exemple
const NOTE = 'Pendant une question, seule la musique reste. Les bruitages reviennent avec la réponse.';
const VOLUMES = { musique: ['Musique', 'L’ambiance pendant et entre les questions'], joueurs: ['Joueurs', 'Moods, cris et gestes des personnages'], decor: ['Décor', 'Fond sonore du lieu et ses bruitages'], jeu: ['Jeu', 'Gong, roulement, boutons, réponses justes ou fausses'] };
const volume = (k, exemple) => { const [nom, quoi] = VOLUMES[k]; return h('div.volume', {}, h('p', {}, h('b', {}, nom), h('small', {}, quoi)), curseur({ min: 0, max: 100, pas: 5, valeur: Math.round(son[k] * 100), nom: `Volume : ${nom}`, format: pct, change: (v) => regler({ [k]: v / 100 }), fini: k === 'musique' ? null : () => essayer(k, exemple?.()) })); };
export function panneauSon({ musique = true, exemple } = {}) {
  const lignes = [], ligne = (i, t, ...c) => lignes.push(h('div.ligne', {}, h('h3', {}, ico(i), t), c)); let fin = null;
  ligne('son', 'Volumes', h('div.volumes', {}, (musique ? ['musique', 'joueurs', 'decor', 'jeu'] : ['joueurs', 'jeu']).map((k) => volume(k, exemple))), h('p.aide', {}, musique ? NOTE : 'Pendant une question, ton GSM reste silencieux.'));
  if (musique) {
    // Ici, le choix en cours et trois raccourcis ; tout le reste est dans la bibliothèque
    const pistes = h('div.pistes', { role: 'radiogroup', 'aria-label': 'Musique de réflexion' }), carte = (id) => { const d = direMusique(id); return h('button.piste', { type: 'button', role: 'radio', 'data-p': id, onclick: () => { choisirPiste(id); if (id !== 'aucune') lancerMusique(); maj(); } }, h('span.disque', {}, h('i')), h('span', {}, h('b', {}, d.nom), h('small', {}, d.phrase))); };
    const titre = h('span', { 'aria-live': 'polite' }), suivant = h('button.btn.discret', { type: 'button', onclick: () => { jouer('clic'); morceauSuivant(); } }, 'Morceau suivant'), cours = h('div.en-cours', {}, titre, suivant); let dernier = '';
    const maj = () => {
      const c = pisteEnCours(), v = pisteChoisie(); if (!Object.hasOwn(SPECIAUX, v)) dernier = v; else dernier ||= PISTE_DEPART; const L = [dernier, ...Object.keys(SPECIAUX)]; if (L.join() !== [...pistes.children].map((b) => b.dataset.p).join()) pistes.replaceChildren(...L.map(carte));
      [...pistes.children].forEach((b) => { b.setAttribute('aria-checked', String(b.dataset.p === v)); b.classList.toggle('joue', b.dataset.p === c); }); const m = morceauEnCours(); cours.hidden = !m && !musiqueEnPanne(); suivant.hidden = !m || !!c?.startsWith('air:'); titre.textContent = m ? `En ce moment : ${m.titre}, par ${m.qui}`.replace('par composé', 'composé') : 'Musique injoignable : vérifie la connexion, puis choisis une autre musique.';
    };
    const ouvrir = h('button.btn', { type: 'button', onclick: async () => { jouer('clic'); const { panneauMusique } = await import('./musique-choix.js'); f.fermer(); setTimeout(() => panneauMusique(), 170); } }, ico('note'), h('span', {}, `Choisir parmi ${AIRS.length} morceaux`));
    maj(); fin = surReglage(maj); ligne('note', 'Musique de réflexion', musiqueImposee() && h('p.aide', {}, 'Ce quiz a sa propre musique. Ce que tu choisis ici vaut pour cette partie.'), cours, pistes, h('div.rang', {}, ouvrir), interrupteur('Fond sonore du lieu', son.fond, (v) => regler({ fond: v }), 'Le feu qui crépite, les vagues, la rumeur du bar… tout bas'), credits(), autres());
  }
  lignes.push(interrupteur('Tout couper', son.muet, (v) => regler({ muet: v }), 'Raccourci : la touche M'));
  const f = feuillet('Son et musique', lignes, { classe: 'son', surFermer: () => fin?.() }); return f;
}
// L'icône ne se redessine que si elle change : la remplacer sous le curseur annulerait le clic en cours
export function boutonSon(opts) { const b = pastille('son', 'Son et musique', () => panneauSon(opts)), maj = () => { const n = son.muet || !(son.musique + son.joueurs + son.decor + son.jeu) ? 'muet' : 'son'; if (b.dataset.i !== n) { b.dataset.i = n; b.replaceChildren(ico(n)); } }; surReglage(maj); maj(); return b; }
