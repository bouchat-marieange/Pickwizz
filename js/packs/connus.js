// Chercher un personnage par son nom : seulement celles et ceux que l'on connaît déjà (génies, plumes, contes, mythes, informatique…).
// Les noms inventés pour le jeu (Galet, Tartinator…) n'y sont pas : personne ne penserait à les taper.
import { PACKS, packDe } from './liste.js';

const ENTIERS = ['genies', 'ecrivains', 'lettres', 'mythologie', 'alice', 'contes', 'ia', 'informatique', 'robots'];
const SEULS = ['perenoel', 'merenoel', 'saintnicolas', 'gille', 'manneken'];
// Dans un pack par matière, la figure d'autrefois se reconnaît aux dates de sa fiche (« physicien, 1643-1727 ») ; les profs, les élèves et la mascotte sont inventés
const datee = (p) => { const k = packDe(p); return k.startsWith('d_') && /\d{2,}/.test(PACKS[k].persos[p].espece); };
export const connu = (p) => ENTIERS.includes(packDe(p)) || SEULS.includes(p) || datee(p);

const simple = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/gi, 'oe').replace(/æ/gi, 'ae').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const INDEX = new Map();
// nom : ses mots, plus le nom d'un seul tenant (« hplovecraft », « blancheneige ») ; reste : métier et pack
const motsDe = (p) => { if (!INDEX.has(p)) { const k = PACKS[packDe(p)], x = k?.persos[p], n = simple(x?.nom || p); INDEX.set(p, { nom: [...n.split(' '), n.replaceAll(' ', '')], reste: simple(`${x?.espece || ''} ${k?.nom || ''}`).split(' ') }); } return INDEX.get(p); };
// Nombre de lettres à changer, ajouter ou retirer pour passer de a à b
const ecart = (a, b) => { let l = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const m = [i]; for (let j = 1; j <= b.length; j++) m[j] = Math.min(m[j - 1] + 1, l[j] + 1, l[j - 1] + (a[i - 1] !== b[j - 1])); l = m; } return l[b.length]; };
// Un nom propre s'écrit vite de travers : une lettre d'écart passe dès cinq lettres, deux dès huit. On compare au début du mot, car on tape encore.
const presque = (m, mot) => m.length > 4 && [-1, 0, 1].some((d) => ecart(m, mot.slice(0, m.length + d)) <= (m.length > 7 ? 2 : 1));

// Chaque mot tapé doit trouver sa place ; le nom passe avant le métier. Les fautes ne comptent que si rien ne correspond.
export function trouver(texte, ids) {
  const M = simple(texte).split(' ').filter(Boolean), l = ids.filter(connu); if (!M.length) return l;
  const debut = (L, m) => L.some((x) => x.startsWith(m)), exact = l.map((p) => { const { nom, reste } = motsDe(p); let r = 0; for (const m of M) { if (debut(nom, m)) continue; if (!debut(reste, m)) return null; r++; } return [p, r]; }).filter(Boolean);
  return exact.length ? exact.sort((a, b) => a[1] - b[1]).map(([p]) => p) : l.filter((p) => M.every((m) => debut(motsDe(p).nom, m) || motsDe(p).nom.some((x) => presque(m, x))));
}
