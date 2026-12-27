// Pack « Humains sur mesure » : un seul personnage, dont chaque détail se choisit.
import { humanoide } from '../avatar/humain.js';
import { BAS, HAUTS, enfiler } from '../avatar/garderobe.js';
import { ACCESSOIRES } from '../avatar/accessoires.js';
import { TENUES } from './tenues.js';
import { COMPLETS } from '../avatar/equipes.js';
import { coupeDe } from '../avatar/bas.js';
import { TRAITS_HUMAIN, PROPRES_HUMAIN, PEAUX, CHEVEUX } from './reglages.js';

const { sin: S, cos: C, abs, max, min, floor, PI } = Math;
const doux = (k) => { const t = max(0, min(1, k)); return t * t * (3 - 2 * t); }, cloche = (k, a = 0.18, b = 0.8) => doux(k / a) * (1 - doux((k - b) / (1 - b)));
const va = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k), deux = (p, a) => { p.g = [...a]; p.d = [...a]; };
const FARDS = { levres: { levres: '#D3203F' }, nude: { levres: '#D97F78' }, liner: { liner: true }, rose: { fard: 'rose', levres: '#E0608A' }, bleu: { fard: 'bleu' }, dore: { fard: 'dore', liner: true }, violet: { fard: 'violet', levres: '#8E3F8E' }, fume: { fard: 'fume', liner: true }, gothique: { fard: 'gothique', levres: '#2A1626', liner: true }, gala: { fard: 'dore', levres: '#B8142F', liner: true }, neon: { fard: 'neon', levres: '#FF3D9A', liner: true } };
const RENTRES = new Set(['chemisecravate', 'lavalliere', 'marcel', 'colroule', 'losanges', 'bustier']); // hauts portés rentrés : le bas s'enfile après, ceinture visible

const DEHORS = new Set(['jean', 'retrousse', 'jogging', 'legging', 'cuir', 'short']); // le t-shirt blanc retombe par-dessus ; pour tous les autres bas, il est rentré et la ceinture se voit
BAS.maillot = (o) => ({ ...HAUTS.tshirt({ c: '#FFFFFF', c2: '#E4E6EE', bas: o.bas }), ep: o.ep });
const bas = (f) => (f.bas === 'salocourte' ? [['maillot', { bas: 0.02, ep: 0.02 }], coupeDe(f.bas, f)] : DEHORS.has(f.bas) ? [coupeDe(f.bas, f, true), ['maillot', { bas: 0.02, ep: 0.03 }]] : [['maillot', { bas: 0.37, ep: 0.02 }], coupeDe(f.bas, f)]);
const habiller = (f) => (COMPLETS.has(f.habit) || RENTRES.has(f.habit) ? [] : f.habit ? [coupeDe(f.bas, f, true)] : bas(f));

// La garde-robe et les objets de tenues.js rejoignent ceux de tout le monde, sous leurs propres noms
for (const [ou, l] of Object.entries(TENUES)) for (const [id, x] of Object.entries(l)) ACCESSOIRES[ou][id] = ou === 'habit' && RENTRES.has(id) ? { ...x, poser(p) { x.poser(p); enfiler(p, [coupeDe(p.f.bas === 'salocourte' ? 'short' : p.f.bas, p.f)]); } } : x;

export const CORPS = {
  humain: (f, robe) => humanoide({
    cle: `humain.${f.corpulence}.${f.taille}.${f.signe === 'vitiligo' ? 'v' : ''}`, peau: robe.c, corpulence: f.corpulence, taille: +f.taille[1], coupe: f.coupe, cheveux: CHEVEUX[f.cheveux], regard: f.regard, iris: f.iris, cils: f.cils, sourcils: f.sourcils, pilosite: f.pilosite, signe: f.signe, ...FARDS[f.fard], chapeau: undefined,
    vetements: habiller(f), chaussures: ['baskets', { '#E23B4E': '#FFFFFF', '#2B4C9E': '#3A3A48' }],
  }),
};
export const ROBES = { humain: PEAUX };
export const TRAITS = { humain: TRAITS_HUMAIN };
export const PROPRES = { humain: PROPRES_HUMAIN };
export const CARACTERES = {
  humain: {
    voix: { f: 240, w: 'triangle', v: 'aoeai', vit: 1, vib: 0.02 }, rythme: 5.5,
    repos(t, p) { const s = S(t * 1.5); p.rz = 0.035 * S(t * 0.75); p.dx = 0.03 * S(t * 0.75); p.tz = 0.06 * S(t * 0.75 + 0.6); p.ty = 0.16 * S(t * 0.4); p.e = 1 + 0.008 * s; p.g = [0.34 + 0.05 * s, 0.25, 0.05, 1]; p.d = [0.34 - 0.05 * s, 0.25, 0.05, 1]; },
    pense(t, p, x) { p.d = [0.2, -1.05, 1.62, 1.14]; p.g = [0.3, -1.5, 0.75, 1.02]; p.tz = 0.13 + 0.03 * S(t * 1.6); p.tx = -0.06; p.gx = 0.8 * S(t * 0.7); p.gy = 0.7; x.une('h' + floor(t / 5), t > 1.6, () => x.dire('hum')); },
    repondu(t, p) { deux(p, [0.34, -1.7, 0.82, 1.05]); p.tx = -0.05; p.tz = 0.06 * S(t * 1.2); p.yeux = t % 5 > 4.2 ? 'malin' : 'ouvert'; p.bouche = 'repos'; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const q = floor(t * 3.2), s = q % 2 ? 1 : -1; p.g = [2.5 + 0.25 * s, 0.35, 0.1, 1.15]; p.d = [2.5 - 0.25 * s, 0.35, 0.1, 1.15]; p.dy = 0.2 * abs(S(t * 5)); p.rz = 0.09 * s; p.dx = 0.07 * s; p.tz = -0.12 * s; p.jg = [0, 0, s > 0 ? 0.35 : 0, 1]; p.jd = [0, 0, s < 0 ? 0.35 : 0, 1]; x.une('c', t > 0.1, () => x.dire('cri', 'content')); x.une('e', t > 0.3, () => x.emettre('etoile', 5)); },
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'triste'; p.tx = 0.3 * doux(t / 0.5); p.e = 1 - 0.06 * doux(t / 0.6); deux(p, [0.12, 0.1, 0.25, 1.04]); p.tz = 0.05 * S(t * 1.4); x.une('c', t > 0.4, () => x.dire('cri', 'triste')); },
    gestes: {
      tic: [2.4, (k, p, x) => { const e = cloche(k); p.g = va(p.g, [2.2, -2.0, 0.35, 1.2], e); p.d = va(p.d, [2.2, -2.0, 0.35, 1.2], e); p.tx = -0.12 * e; p.yeux = 'ferme'; p.bouche = 'oh'; p.e = 1 + 0.05 * e; x.une('b', k > 0.15, () => x.dire('baille')); }], // s'étire, mains derrière la tête
      bis: [2.2, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [1.2, -1.1, 0.9, 1.1], e); p.tz = 0.14 * S(s * 8) * e; p.dy = 0.03 * abs(S(s * 8)) * e; p.rz = 0.05 * S(s * 8) * e; p.yeux = 'joie'; x.une('f', k > 0.1, () => x.dire('sifflote')); }],
      salut: [1.8, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [2.35, 0.55 + 0.4 * S(s * 13), 0.15, 1.15], e); p.tz = 0.16 * e; p.yeux = 'joie'; p.bouche = 'rire'; x.une('c', k > 0.12, () => x.dire('cri', 'appel')); }],
    },
  },
};
void C; void PI;
