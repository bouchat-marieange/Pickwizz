// Le panneau « Son et musique », commun au grand écran et au GSM.
import { h, feuillet, curseur, interrupteur, ico, pastille } from './ui.js';
import { son, regler, jouer, PISTES, lancerMusique, surReglage, pisteEnCours, morceauEnCours, morceauSuivant, musiqueEnPanne } from './son.js';
import { BRUITS, LICENCES, fiche } from './musique.js';
import { AMBIANCES } from './ambiances.js';
import { CRIS, BRUITAGES } from './cris.js';
import { NOMS_DECORS } from './decors-liste.js';

const lien = (url, t) => h('a', { href: url, target: '_blank', rel: 'noopener' }, t), licence = (l) => (LICENCES[l].url ? lien(LICENCES[l].url, LICENCES[l].nom) : LICENCES[l].nom);
const credits = () => h('details.credits', {}, h('summary', {}, 'Musiciens et licences'), h('p', {}, 'De vrais enregistrements, lus depuis Wikimedia Commons. Le jeu les enchaîne en fondu et les accélère un peu en fin de chrono.'),
  h('ul', {}, Object.values(PISTES).map((p) => h('li', {}, h('b', {}, p.nom), ' : ', p.qui, p.oeuvre && ` (${p.oeuvre})`, ', ', p.morceaux.flatMap((m, i) => [i ? ', ' : '', lien(fiche(m[0]), m[1])]), ', ', licence(p.licence), '.')),
    h('li', {}, h('b', {}, 'Tension'), ' : ', Object.values(BRUITS).flatMap((b, i) => [i ? ', ' : '', lien(fiche(b.fichier), b.titre), ` par ${b.qui}, `, licence(b.licence)]), '.')));
// Les décors, puis les cris et bruitages : chaque enregistrement une seule fois
const unique = (L) => [...new Map(L.map((x) => [x.f, x])).values()], liste = (L) => L.flatMap((x, i) => [i ? ', ' : '', lien(fiche(x.f), x.titre), ` par ${x.qui}, `, licence(x.l)]);
const autres = () => h('details.credits', {}, h('summary', {}, 'Lieux, cris et bruitages : qui les a enregistrés'), h('ul', {}, Object.entries(AMBIANCES).map(([id, a]) => h('li', {}, h('b', {}, NOMS_DECORS[id].nom), ' : ', liste(unique([a.fond, a.fond2, ...a.musiques.morceaux.map((m) => ({ f: m[0], titre: m[1], qui: m[4], l: m[5] }))].filter(Boolean))), '.')),
  h('li', {}, h('b', {}, 'Cris et bruitages'), ' : ', liste(unique([...Object.values(CRIS).flat(), ...Object.values(BRUITAGES)].filter(Boolean))), '.')));
const pct = (v) => (v ? `${v} %` : 'Coupé');
export function panneauSon({ musique = true } = {}) {
  const lignes = [], ligne = (i, t, ...c) => lignes.push(h('div.ligne', {}, h('h3', {}, ico(i), t), c)); let fin = null;
  if (musique) {
    const pistes = h('div.pistes', { role: 'radiogroup', 'aria-label': 'Musique de réflexion' }), ajout = (id, nom, style, ambiance) => pistes.append(h('button.piste', { type: 'button', role: 'radio', 'data-p': id, onclick: () => { regler({ piste: id }); if (id !== 'aucune') lancerMusique(); maj(); } }, h('span.disque', {}, h('i')), h('span', {}, h('b', {}, nom), h('small', {}, style, ambiance && `, ${ambiance}`))));
    const titre = h('span', { 'aria-live': 'polite' }), suivant = h('button.btn.discret', { type: 'button', onclick: () => { jouer('clic'); morceauSuivant(); } }, 'Morceau suivant'), cours = h('div.en-cours', {}, titre, suivant);
    const maj = () => { const c = pisteEnCours(); [...pistes.children].forEach((b) => { b.setAttribute('aria-checked', String(b.dataset.p === son.piste)); b.classList.toggle('joue', b.dataset.p === c); }); const m = morceauEnCours(); cours.hidden = !m && !musiqueEnPanne(); suivant.hidden = !m; titre.textContent = m ? `En ce moment : ${m.titre}, ${m.oeuvre ? `${m.oeuvre.split(',')[0]}, joué par ` : 'par '}${m.qui}` : 'Musique injoignable : vérifie la connexion, puis choisis une ambiance.'; };
    ajout('lieu', 'Les musiques du décor', 'Selon le lieu', 'Noël, plage, vidéo-club…'); ajout('melange', 'Une ambiance différente à chaque fois', 'Le jeu choisit', 'jamais deux fois la même à la suite'); for (const [id, p] of Object.entries(PISTES)) ajout(id, p.nom, p.style, p.ambiance); ajout('aucune', 'Pas de musique', 'Silence', 'les bruitages restent');
    maj(); fin = surReglage(maj); ligne('note', 'Musique de réflexion', curseur({ min: 0, max: 100, pas: 5, valeur: Math.round(son.musique * 100), nom: 'Volume de la musique', format: pct, change: (v) => regler({ musique: v / 100 }) }), cours, pistes, interrupteur('Fond sonore du lieu', son.fond, (v) => regler({ fond: v }), 'Le feu qui crépite, les vagues, la rumeur du bar… tout bas'), credits(), autres());
  }
  ligne('son', 'Bruitages et voix', curseur({ min: 0, max: 100, pas: 5, valeur: Math.round(son.bruitages * 100), nom: 'Volume des bruitages', format: pct, change: (v) => regler({ bruitages: v / 100 }), fini: () => jouer('boing') }));
  lignes.push(interrupteur('Tout couper', son.muet, (v) => regler({ muet: v }), 'Raccourci : la touche M'));
  return feuillet('Son et musique', lignes, { classe: 'son', surFermer: () => fin?.() });
}
// L'icône ne se redessine que si elle change : la remplacer sous le curseur annulerait le clic en cours
export function boutonSon(opts) { const b = pastille('son', 'Son et musique', () => panneauSon(opts)), maj = () => { const n = son.muet || (!son.musique && !son.bruitages) ? 'muet' : 'son'; if (b.dataset.i !== n) { b.dataset.i = n; b.replaceChildren(ico(n)); } }; surReglage(maj); maj(); return b; }
