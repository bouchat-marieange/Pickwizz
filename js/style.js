// Le style du jeu suit le décor. Un lieu du rayon « Corporate » habille tout le reste : écran, téléphones, sons, gestes et mots.
import { NOMS_DECORS } from './decors-liste.js';
export const estSobre = (id) => Object.hasOwn(NOMS_DECORS, id ?? '') && NOMS_DECORS[id].sobre === true;
export const DECORS_SOBRES = Object.keys(NOMS_DECORS).filter(estSobre), PACKS_SOBRES = ['pions', 'echecs', 'formes', 'silhouettes', 'emblemes'];
let sobre = false; const abonnes = new Set(); export const surStyle = (f) => { abonnes.add(f); f(sobre); return () => abonnes.delete(f); };
export const enSobre = () => sobre;
export function habiller(id) {
  const oui = estSobre(id), change = oui !== sobre; sobre = oui; if (globalThis.document?.documentElement?.classList) { document.documentElement.classList.toggle('sobre', oui); document.documentElement.classList.toggle('decor-clair', oui && NOMS_DECORS[id].clair === true); document.documentElement.classList.toggle('decor-noble', oui && NOMS_DECORS[id].noble === true); const m = document.querySelector?.('meta[name=theme-color]'); if (m) m.content = oui ? '#10181D' : '#141B4D'; }
  if (change) abonnes.forEach((f) => f(oui)); return oui;
}
// Les mots du jeu : ceux de la piste, ou ceux d'une salle de réunion
export const selon = (festif, corporate) => (sobre ? corporate : festif);
// Quatre teintes profondes, de force égale : on les distingue aussi sans bien voir les couleurs, et la lettre reste le vrai repère
export const TEINTES = [{ c: '#1F5B70', o: '#123A49' }, { c: '#8A5A22', o: '#5C3A12' }, { c: '#4C6A4F', o: '#2F4532' }, { c: '#743349', o: '#4A1E2E' }];
export const VERDICTS = { bon: '#3E7A5A', moitie: '#8A5A22', faux: '#5A626A' };
export const teinteDe = (r, i) => (sobre ? { ...r, ...TEINTES[i] } : r);
// Ce que dit le panneau du décor, sans point d'exclamation
const PANNEAU = { 'Pickwizz !': 'Pickwizz', 'Verdict…': 'Résultat', 'Sans-faute !': 'Toutes justes', 'Aïe !': 'À revoir', 'Et sur le podium…': 'Classement final' }, INVERSE = { Pickwizz: 'Pickwizz !' };
export const sobrement = (t) => (sobre ? PANNEAU[t] ?? t.replace(/^Bravo (.+) !$/, 'Félicitations, $1') : INVERSE[t] ?? t);
