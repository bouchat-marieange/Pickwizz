// Le panneau « Son et musique », commun au grand écran et au GSM.
import { h, feuillet, curseur, interrupteur, ico, pastille } from './ui.js';
import { son, regler, jouer, PISTES, lancerMusique, surReglage, pisteEnCours } from './son.js';

const pct = (v) => (v ? `${v} %` : 'Coupé');
export function panneauSon({ musique = true } = {}) {
  const lignes = [], ligne = (i, t, ...c) => lignes.push(h('div.ligne', {}, h('h3', {}, ico(i), t), c)); let fin = null;
  if (musique) {
    const liste = h('div.pistes', { role: 'radiogroup', 'aria-label': 'Musique de réflexion' }), ajout = (id, nom, style, ambiance) => liste.append(h('button.piste', { type: 'button', role: 'radio', 'data-p': id, onclick: () => { regler({ piste: id }); if (id !== 'aucune') lancerMusique(); maj(); } }, h('span.disque', {}, h('i')), h('span', {}, h('b', {}, nom), h('small', {}, style, ambiance && `, ${ambiance}`))));
    const maj = () => { const c = pisteEnCours(); [...liste.children].forEach((b) => { b.setAttribute('aria-checked', String(b.dataset.p === son.piste)); b.classList.toggle('joue', b.dataset.p === c); }); };
    ajout('melange', 'Une piste différente à chaque fois', 'Le jeu choisit', 'jamais deux fois la même à la suite'); for (const [id, p] of Object.entries(PISTES)) ajout(id, p.nom, p.style, p.ambiance); ajout('aucune', 'Pas de musique', 'Silence', 'les bruitages restent');
    maj(); fin = surReglage(maj); ligne('note', 'Musique de réflexion', curseur({ min: 0, max: 100, pas: 5, valeur: Math.round(son.musique * 100), nom: 'Volume de la musique', format: pct, change: (v) => regler({ musique: v / 100 }) }), liste);
  }
  ligne('son', 'Bruitages et voix', curseur({ min: 0, max: 100, pas: 5, valeur: Math.round(son.bruitages * 100), nom: 'Volume des bruitages', format: pct, change: (v) => regler({ bruitages: v / 100 }), fini: () => jouer('boing') }));
  lignes.push(interrupteur('Tout couper', son.muet, (v) => regler({ muet: v }), 'Raccourci : la touche M'));
  return feuillet('Son et musique', lignes, { classe: 'son', surFermer: () => fin?.() });
}
export function boutonSon(opts) { const b = pastille('son', 'Son et musique', () => panneauSon(opts)), maj = () => b.replaceChildren(ico(son.muet || (!son.musique && !son.bruitages) ? 'muet' : 'son')); surReglage(maj); maj(); return b; }
