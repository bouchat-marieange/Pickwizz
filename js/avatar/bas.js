// Les pantalons et les jupes, pour tout le monde : animaux, monstres et humain sur mesure.
// Une coupe de la garde-robe et ses couleurs ; les teintes unies prennent aussi les couleurs d'équipe (equipes.js).
// Le bas se pose avant le haut. Si le haut couvre déjà les jambes (COMPLETS), il reste au placard.
import { THREE, geo, fuseau, etoile, relief } from './outils.js';
import { vetir, FICHES } from './vetements.js';
import { BAS, ton, ceinture, MOTIFS } from './garderobe.js';
import { ACCESSOIRES } from './accessoires.js';
import { EQUIPES, TEINTABLES, COMPLETS } from './equipes.js';

const { sin: S, cos: C, PI, abs, max, min } = Math, TAU = PI * 2, JEAN = '#3F6FB0', ACIER = '#C9D0DE';
const bas = (h) => ({ manche: 0, ceinture: 0.4, ep: 0.02, ...h });
// Un anneau de tissu autour de chaque jambe, à la hauteur k (0 : la hanche, 1 : la cheville)
const surJambes = (p, k, l, c, mat, gros = 0.03) => p.jambes?.forEach((b) => { const r = (p.c.pattes?.r ?? 0.155) * (1 - 0.06 * k) + gros, g = new THREE.LatheGeometry([[-0.016, -l / 2 + 0.008], [0, -l / 2], [0.006, 0], [0, l / 2], [-0.016, l / 2 - 0.008]].map(([x, y]) => new THREE.Vector2(r + x, y)), 30), q = p.piece(g, c, { p: [0, b.long * (1 - k), 0] }, mat); q.userData.revers = true; b.bout.add(q); }); // un revers n'est pas un pied : les chaussures ne le mesurent pas et ne l'enlèvent pas
const jambe = (o) => o.jambe ?? 0.94;

Object.assign(BAS, {
  // retroussé : l'envers du jean, plus clair, en deux tours autour de la cheville
  retrousse: (o) => bas({ c: o.c || JEAN, m: 'toile', jambe: 0.78, couture: '#E8A24A', point: 0.036, plus(p, q) { q.anneau(q.col - 0.02, 0.02, ton(o.c || JEAN, 0.8), { haut: 1.4, mat: 'toile' }); surJambes(p, 0.76, 0.075, '#B9D2EC', 'toile'); surJambes(p, 0.7, 0.012, '#E8A24A', 'toile', 0.032); } }),
  // pattes d’éléphant : l’évasement reste mesuré, pour garder un jour entre les deux jambes
  pattes: (o) => bas({ c: o.c, m: 'toile', jambe: 0.96, ep: (f, s, t) => 0.018 + 0.05 * (1 - t) * max(0, (s - 0.4) / 0.56) ** 1.4, gonfle: 0.02, ourlet: o.c2 || ton(o.c, 1.35), large: 0.03, couture: '#E8A24A', point: 0.036, plus(p, q) { ceinture(p, q, q.col - 0.02, '#7A4B2A'); } }),
  // à pinces : deux plis devant, un pli marqué le long de la jambe
  pinces: (o) => bas({ c: o.c, m: 'toile', jambe: jambe(o), ep: (f, s, t) => 0.024 + 0.014 * (1 - t) * (1 - s), gonfle: 0.026, ourlet: ton(o.c, 0.84), large: 0.03, plus(p, q) {
    ceinture(p, q, q.col - 0.02, o.c2 || '#3A2A22', ACIER); p.paire((s) => { for (const x of [0.1, 0.16]) q.trait([[s * x, q.col - 0.05], [s * (x + 0.012), q.col - 0.15]], 0.007, ton(o.c, 0.78), 'toile', 0.002); });
    p.jambes?.forEach((b) => { const r = (p.c.pattes?.r ?? 0.155) * 0.97 + 0.026, pli = p.piece(fuseau([[0, b.long * 0.62, r + 0.004], [0, b.long * 0.35, r], [0, b.long * 0.09, r - 0.004]], 0.007, 0.006, { seg: 12, cotes: 6 }), ton(o.c, 1.22), {}, 'toile'); pli.userData.revers = true; b.bout.add(pli); });
  } }),
  velours: (o) => bas({ c: o.c, m: 'velours', jambe: jambe(o), ep: 0.024, ourlet: ton(o.c, 0.8), large: 0.02, imprime: MOTIFS.raiesfines(o.c, ton(o.c, 0.74)), maille: 2.6, plus(p, q) { ceinture(p, q, q.col - 0.02, o.c2 || '#5B3420'); } }),
  salocourte: (o) => ({ ...FICHES.jean, jambe: o.jambe ?? 0.4, ep: (f, s, t) => 0.028 + 0.012 * (1 - t), gonfle: 0.028 }),
  shortjean: (o) => bas({ c: o.c, m: 'toile', jambe: 0.36, ep: (f, s, t) => 0.022 + 0.014 * (1 - t), gonfle: 0.026, ourlet: o.c2 || ton(o.c, 1.4), large: 0.03, couture: '#E8A24A', point: 0.034, plus(p, q) { ceinture(p, q, q.col - 0.02, '#7A4B2A'); } }),
  jupejean: (o) => bas({ c: o.c, jambe: 0.14, ep: 0.016, plus(p, q) {
    const y0 = q.col - 0.03, L = 0.27, G = q.jupe(y0, L, 0.09, (x, y) => (y < -L * 0.86 ? ton(o.c, 1.3) : abs(x) < 0.02 ? ton(o.c, 0.78) : o.c), { plis: 2, creux: 0.003, mat: 'toile' }), z0 = q.tour(0.5, y0, 0.004)[2]; q.anneau(q.col - 0.02, 0.022, ton(o.c, 0.8), { mat: 'toile' });
    for (let i = 0; i < 4; i++) { const t = 0.12 + i * 0.2; G.add(p.piece(geo.boule(10), ACIER, { p: [0, -L * t, z0 + 0.09 * t ** 0.8 + 0.006], s: [0.014, 0.014, 0.008] }, 'metal')); }
  } }),
  volants: (o) => bas({ c: o.c, jambe: 0.14, ep: 0.016, plus(p, q) { const y = q.col - 0.03, l = o.long ?? 0.42; for (const [k, c] of [[1, o.c3 || ton(o.c, 0.8)], [0.68, o.c2 || '#FFFFFF'], [0.37, o.c]]) q.jupe(y + (1 - k) * 0.012, l * k, 0.2, c, { plis: 13, creux: 0.034, dents: 0.014 }); q.anneau(q.col - 0.02, 0.022, ton(o.c, 0.75), { mat: 'soyeux' }); } }),
  tutu: (o) => bas({ c: o.c, m: 'soyeux', jambe: 0.12, ep: 0.014, plus(p, q) { const y = q.col - 0.03; q.jupe(y, 0.12, 0.27, ton(o.c, 1.12), { plis: 22, creux: 0.035, relever: 0.03 }); q.jupe(y - 0.015, 0.17, 0.24, o.c, { plis: 19, creux: 0.04 }); q.jupe(y + 0.012, 0.08, 0.24, o.c2 || '#FFE9F2', { plis: 25, creux: 0.03, relever: 0.05 }); q.anneau(q.col - 0.016, 0.026, ton(o.c, 0.78), { mat: 'vernis' }); } }),
  // kilt : carreaux inventés, un rabat et son épingle
  kiltpickwizz: (o) => bas({ c: o.c, jambe: 0.14, ep: 0.016, plus(p, q) {
    const y0 = q.col - 0.03, L = 0.32, z = (x, y, k) => { const a = Math.atan2(x, k) * 8, b = y * 36; return S(a) > 0.86 || S(b + 1) > 0.88 ? o.c3 : S(a * 0.5) * S(b * 0.5) > 0 ? o.c : o.c2; }, G = q.jupe(y0, L, 0.12, z, { plis: 16, creux: 0.018 }), r = q.tour(0.5, y0, 0.004)[2]; q.anneau(q.col - 0.02, 0.024, '#5B3420', { haut: 1.5, mat: 'blouson' }); q.poser(p.piece(geo.boite(0.25), ACIER, { s: [0.075, 0.06, 0.03] }, 'metal'), 0, q.col - 0.02, 0.026);
    G.add(p.piece(geo.capsule(0.008, 0.07), '#FFC233', { p: [0.1, -L * 0.66, r + 0.11], r: [0, 0, 0.2] }, 'metal'), p.piece(relief(etoile(5, 0.026, 0.012), 0.01, 0.004), '#FFC233', { p: [0.107, -L * 0.54, r + 0.105] }, 'metal'));
  } }),
  // Le même bas, porté sous un haut qui le recouvre : plaqué au tronc, sans ceinture ni cordon, et la jupe ne part que de l'ourlet du haut. Rien ne ressort au travers.
  couvert: ({ de, serre, ...o }) => { const h = BAS[de](o), e = h.ep; return { ...h, gonfle: 0.018, ep: (f, s, t, y) => 0.016 * t + (typeof e === 'function' ? e(f, s, t, y) : e) * (1 - t), plus: (p, q) => h.plus?.(p, Object.assign(Object.create(q), { anneau() {}, poser() {}, trait() {}, jupe: (y, l, ev, c, k) => (serre ? q.jupe(q.H * 0.1, min(0.2, max(0.1, l - (y - q.H * 0.1))), 0.004, c, { ...k, plis: 2, creux: 0.002 }) : q.jupe(q.H * 0.1, max(0.1, l - (y - q.H * 0.1)), ev, c, k)) })) }; },
});

// nom, coupe, couleurs. « dessous » : ce qu'on en voit quand un haut le recouvre
export const PANTALONS = {
  jean: ['Jean droit', 'jean', { c: JEAN }], retrousse: ['Jean retroussé', 'retrousse', { c: JEAN }], pattes: ['Pattes d’éléphant', 'pattes', { c: '#33558C' }],
  noir: ['Pantalon noir', 'pantalon', { c: '#26262F', ceinture: '#17171D' }], beige: ['Pantalon beige', 'pantalon', { c: '#C9AE86', ceinture: '#7A4B2A' }], pinces: ['Pantalon à pinces', 'pinces', { c: '#7E8596', c2: '#3A2A22' }],
  velours: ['Pantalon de velours', 'velours', { c: '#8A4B2C', c2: '#3F2416' }], large: ['Pantalon large', 'pantalon', { c: '#5E7A6B', large: 0.036 }], carreaux: ['Pantalon à carreaux', 'pantalon', { c: '#E6D9BC', c2: '#7A8296', c3: '#C0563C', motif: 'carreaux', ceinture: '#7A4B2A' }],
  ecossais: ['Pantalon écossais', 'pantalon', { c: '#B0202E', c2: '#22262F', c3: '#F2D25E', motif: 'carreaux' }], wax: ['Pantalon wax', 'pantalon', { c: '#E8842A', c2: '#1F4E9C', c3: '#FFE08A', motif: 'wax', large: 0.03 }], cargo: ['Baggy', 'baggy', { c: '#6B7048' }],
  jogging: ['Jogging', 'jogging', { c: '#8E94A3' }], legging: ['Legging', 'legging', { c: '#2A2838' }], cuir: ['Pantalon de cuir', 'legging', { c: '#1C1A22' }],
  short: ['Short en jean', 'shortjean', { c: JEAN }], salocourte: ['Salopette courte', 'salocourte', { c: '#4275BC' }, 'short'], bermuda: ['Bermuda', 'bermuda', { c: '#D8B98A' }], bermudafleurs: ['Bermuda à fleurs', 'bermuda', { c: '#17A7B5', c2: '#FF7A5C', c3: '#FFE27A', motif: 'fleurs' }], bouffant: ['Culotte bouffante', 'culotte', { c: '#6B2F4E' }],
  jupe: ['Jupe plissée', 'jupe', { c: '#2F3F6E' }], mini: ['Minijupe', 'jupe', { c: '#D8324F', long: 0.2, plis: 5, creux: 0.012 }], jupejean: ['Jupe en jean', 'jupejean', { c: '#4A7BBE' }], volants: ['Jupe à volants', 'volants', { c: '#F06AB5', c2: '#FFE3EF', c3: '#C9357F' }],
  crayon: ['Jupe crayon', 'crayon', { c: '#33313E' }], longue: ['Jupe longue', 'jupelongue', { c: '#B5542E' }], tutu: ['Tutu', 'tutu', { c: '#F9B4D0', c2: '#FFE9F2' }], kilt: ['Kilt', 'kiltpickwizz', { c: '#6C3FC5', c2: '#22223B', c3: '#FFC233' }],
};
const LONGS = new Set(['trench', 'manteau', 'toge', 'labo']); // longs manteaux : la jupe se resserre dessous au lieu de les traverser
// La coupe et les couleurs d'un bas, pour une fiche donnée ; caché : sous un haut
export function coupeDe(id, f = {}, cache = false) {
  const x = PANTALONS[id] || PANTALONS.jean, [, de, o] = cache && x[3] ? PANTALONS[x[3]] : x, e = TEINTABLES.bas.includes(id) && EQUIPES[f.equipe], c = e ? { ...o, c: e.a, ...(o.c2 || o.motif || de === 'volants' ? { c2: e.b, c3: e.c } : {}), ...(o.ceinture ? { ceinture: ton(e.b, 0.6) } : {}) } : o;
  return cache ? ['couvert', { de, serre: LONGS.has(f.habit), ...c }] : [de, c];
}
// L'humain sur mesure s'habille lui-même (js/packs/humain.js) : on ne lui enfile rien deux fois
ACCESSOIRES.bas = Object.fromEntries(Object.entries(PANTALONS).map(([id, [nom]]) => [id, { nom, poser(p) {
  if (p.c.humain || COMPLETS.has(p.f.habit)) return; const [de, o] = coupeDe(id, p.f, !!p.f.habit), h = BAS[de](o); h.droit = !!h.ceinture; if (h.ceinture && !p.c.tronc) h.ceinture = 0.2; if (p.matiere === 'nuage' && !p.f.habit) { const e = h.ep; h.ep = (...a) => 0.055 + (typeof e === 'function' ? e(...a) : e); h.gonfle = 0.07; } vetir(p, `b.${de}.${JSON.stringify(o)}`, h);
} }]));
void C; void TAU;
