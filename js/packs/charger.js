// Va chercher un pack seulement quand un quiz s'en sert : corps, couleurs et gestuelle arrivent ensemble, une seule fois.
import { PACKS, NOMS_PACKS, packDe } from './liste.js';
import { PERSONNAGES, FAMILLES, ROBES, TRAITS, PROPRES, DEPARTS } from '../avatar/catalogue.js';

const prets = new Map();
const SUITES = ['ia', 'informatique', 'mode', 'architectes', 'stars80']; // les personnes d'aujourd'hui y sont dans un second fichier (<id>-vivants.js), qui peut manquer
export const DE_BASE = FAMILLES.map((f) => f.id);
const LIEUX_DE_BASE = { poils: ['campagne'], plumes: ['jungle'], mer: ['recif'], dinos: ['jungle'], rebelles: ['halloween'], legendes: ['espace'], choses: ['friterie'] };
export const TOUS = [...DE_BASE, ...NOMS_PACKS];
const PHRASES = { poils: 'Doudous à quatre pattes, ou presque', plumes: 'Tout ce qui pond, rampe ou butine', mer: 'Ils respirent mieux que toi sous l’eau', dinos: 'Éteints, mais motivés', rebelles: 'Mauvais genre et bon cœur', legendes: 'Personne ne les a vus, sauf ici', choses: 'Des frites, un chou, un nuage' };
// Fiche commune aux familles de base et aux packs : { id, nom, phrase, c, ids, decors }
export const pack = (id) => { const f = FAMILLES.find((x) => x.id === id); if (f) return { ...f, phrase: PHRASES[id], decors: LIEUX_DE_BASE[id] }; const k = PACKS[id]; return k ? { id, nom: k.nom, phrase: k.phrase, c: k.c, decors: k.decors, mesure: k.mesure, pions: k.pions, groupe: k.groupe, ids: Object.keys(k.persos) } : null; };
// Un pack à thème, aux personnages déjà habillés, peut n'entrer qu'en partie dans un quiz : « parmi » donne alors les personnages gardés
export const detaillable = (id) => Object.hasOwn(PACKS, id) && !PACKS[id].mesure;
export const membres = (q, id) => { const l = pack(id)?.ids || [], c = detaillable(id) && q?.parmi && Object.hasOwn(q.parmi, id) && q.parmi[id]; return Array.isArray(c) ? l.filter((p) => c.includes(p)) : l; };
export const famille = (p) => FAMILLES.find((f) => f.ids.includes(p))?.id || packDe(p);
export const nomDe = (p) => PERSONNAGES[p]?.nom || PACKS[packDe(p)]?.persos[p]?.nom || p;
export const charge = (id) => DE_BASE.includes(id) || prets.get(id)?.fini === true;

export function chargerPack(id) {
  if (DE_BASE.includes(id)) return Promise.resolve(true); if (!Object.hasOwn(PACKS, id)) return Promise.resolve(false);
  if (!prets.has(id)) {
    const travail = Promise.all([import(`./${id}.js`), import('../avatar/perso.js'), import('../avatar/caractere.js'), SUITES.includes(id) ? import(`./${id}-vivants.js`).catch(() => null) : null]).then(([m, { CORPS }, { CARACTERES }, suite]) => {
      if (suite) m = { CORPS: { ...m.CORPS, ...suite.CORPS }, ROBES: { ...m.ROBES, ...suite.ROBES }, CARACTERES: { ...m.CARACTERES, ...suite.CARACTERES } };
      const persos = PACKS[id].persos; for (const p of Object.keys(persos)) if (!m.CORPS[p] || !m.CARACTERES[p]) { console.warn(`Pack ${id} : ${p} n’est pas prêt`); delete persos[p]; }
      Object.assign(CORPS, m.CORPS); Object.assign(CARACTERES, m.CARACTERES); Object.assign(ROBES, m.ROBES); Object.assign(TRAITS, m.TRAITS || {}); Object.assign(PROPRES, m.PROPRES || {}); Object.assign(DEPARTS, m.DEPARTS || {});
      for (const [p, x] of Object.entries(persos)) PERSONNAGES[p] = { ...x, fini: !PACKS[id].mesure && !x.libre, ...(PACKS[id].pions && { pion: true }) }; travail.fini = true; return true; // libre : déjà costumé, mais tout se change
    }).catch((e) => { prets.delete(id); console.warn(`Pack ${id} indisponible`, e); return false; });
    prets.set(id, travail);
  }
  return prets.get(id);
}
export const chargerPacks = (l) => Promise.all(l.map(chargerPack));
