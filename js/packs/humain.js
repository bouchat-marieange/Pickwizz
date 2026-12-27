// Pack « Humains sur mesure » : un seul personnage, dont chaque détail se choisit.
import { humanoide } from '../avatar/humain.js';
import { BAS, HAUTS, enfiler } from '../avatar/garderobe.js';
import { ACCESSOIRES } from '../avatar/accessoires.js';
import { TENUES } from './tenues.js';
import { TRAITS_HUMAIN, PROPRES_HUMAIN, PEAUX, CHEVEUX } from './reglages.js';

const { sin: S, cos: C, abs, max, min, floor, PI } = Math;
const doux = (k) => { const t = max(0, min(1, k)); return t * t * (3 - 2 * t); }, cloche = (k, a = 0.18, b = 0.8) => doux(k / a) * (1 - doux((k - b) / (1 - b)));
const va = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k), deux = (p, a) => { p.g = [...a]; p.d = [...a]; };
const PENDUS = { // les bas proposés dans l'éditeur
  jean: ['jean', { c: '#3F6FB0' }], noir: ['pantalon', { c: '#26262F', ceinture: '#17171D' }], beige: ['pantalon', { c: '#C9AE86', ceinture: '#7A4B2A' }], large: ['pantalon', { c: '#5E7A6B', large: 0.06 }], cargo: ['baggy', { c: '#6B7048' }], jogging: ['jogging', { c: '#8E94A3' }], legging: ['legging', { c: '#2A2838' }], cuir: ['legging', { c: '#1C1A22' }],
  short: ['short', { c: '#3F6FB0' }], bermuda: ['bermuda', { c: '#D8B98A' }], jupe: ['jupe', { c: '#2F3F6E' }], mini: ['jupe', { c: '#D8324F', long: 0.2, plis: 5, creux: 0.012 }], crayon: ['crayon', { c: '#33313E' }], longue: ['jupelongue', { c: '#B5542E' }], wax: ['pantalon', { c: '#E8842A', c2: '#1F4E9C', c3: '#FFE08A', motif: 'wax', large: 0.03 }], kilt: ['kilt', { c: '#B0202E', c2: '#1F4A35' }], ecossais: ['pantalon', { c: '#B0202E', c2: '#22262F', c3: '#F2D25E', motif: 'carreaux' }], bouffant: ['culotte', { c: '#6B2F4E' }],
};
const FARDS = { levres: { levres: '#D3203F' }, nude: { levres: '#D97F78' }, liner: { liner: true }, rose: { fard: 'rose', levres: '#E0608A' }, bleu: { fard: 'bleu' }, dore: { fard: 'dore', liner: true }, violet: { fard: 'violet', levres: '#8E3F8E' }, fume: { fard: 'fume', liner: true }, gothique: { fard: 'gothique', levres: '#2A1626', liner: true }, gala: { fard: 'dore', levres: '#B8142F', liner: true }, neon: { fard: 'neon', levres: '#FF3D9A', liner: true } };
const COMBINES = new Set(['astro', 'armure', 'heros', 'pyjama', 'os', 'bagnard', 'jean', 'pois', 'dentelle', 'tutu', 'peignoir',
  'troispieces', 'survetement', 'maillotbasket', 'robefleurie', 'robesoir', 'robenoire', 'robecinquante', 'boheme', 'flamenca', 'kimono', 'hanbok', 'boubou', 'sari', 'qipao', 'djellaba', 'disco', 'mecano', 'queuedepie', 'plage']); // tenues complètes : pas de pantalon par-dessous
const RENTRES = new Set(['chemisecravate', 'lavalliere', 'marcel', 'colroule', 'losanges', 'bustier']); // hauts portés rentrés : le bas s'enfile après, ceinture visible

const DEHORS = new Set(['jean', 'jogging', 'legging', 'cuir', 'short']); // le t-shirt blanc retombe par-dessus ; pour tous les autres bas, il est rentré et la ceinture se voit
// Le même bas, porté sous un vêtement qui le recouvre : plaqué au tronc, sans ceinture ni cordon, et la jupe ne part que de l'ourlet du haut. Rien ne ressort au travers.
BAS.couvert = ({ de, serre, ...o }) => { const h = BAS[de](o), e = h.ep; return { ...h, gonfle: 0.018, ep: (f, s, t, y) => 0.016 * t + (typeof e === 'function' ? e(f, s, t, y) : e) * (1 - t), plus: (p, q) => h.plus?.(p, Object.assign(Object.create(q), { anneau() {}, poser() {}, trait() {}, jupe: (y, l, ev, c, k) => (serre ? q.jupe(q.H * 0.1, min(0.2, max(0.1, l - (y - q.H * 0.1))), 0.004, c, { ...k, plis: 2, creux: 0.002 }) : q.jupe(q.H * 0.1, max(0.1, l - (y - q.H * 0.1)), ev, c, k)) })) }; };
BAS.maillot = (o) => ({ ...HAUTS.tshirt({ c: '#FFFFFF', c2: '#E4E6EE', bas: o.bas }), ep: o.ep });
const LONGS = new Set(['trench', 'manteau', 'toge']); // manteaux longs : la jupe se resserre dessous au lieu de les traverser
const couvert = (b, serre = false) => ['couvert', { de: PENDUS[b][0], serre, ...PENDUS[b][1] }];
const habiller = (f) => (COMBINES.has(f.habit) || RENTRES.has(f.habit) ? [] : f.habit ? [couvert(f.bas, LONGS.has(f.habit))] : DEHORS.has(f.bas) ? [couvert(f.bas), ['maillot', { bas: 0.02, ep: 0.03 }]] : [['maillot', { bas: 0.37, ep: 0.02 }], PENDUS[f.bas]]);

// La garde-robe et les objets de tenues.js rejoignent ceux de tout le monde, sous leurs propres noms
for (const [ou, l] of Object.entries(TENUES)) for (const [id, x] of Object.entries(l)) ACCESSOIRES[ou][id] = ou === 'habit' && RENTRES.has(id) ? { ...x, poser(p) { x.poser(p); if (PENDUS[p.f.bas]) enfiler(p, [PENDUS[p.f.bas]]); } } : x;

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
