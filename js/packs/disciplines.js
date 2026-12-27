// L'atelier des packs par discipline : des humains déjà costumés (que l'on peut encore changer), une figure d'autrefois, une mascotte-objet.
// Chaque pack d_*.js n'a plus qu'à décrire ses cinq personnages.
import { THREE, geo, fuseau, relief, forme, eclat, doux, cloche, va, bat, saut, tour, vise, registre, jeu, palettes, image, droit, mainG, cotes, poli } from './vedettes.js';
import { CORPS as HUMAIN } from './humain.js';
import { TRAITS_HUMAIN, PROPRES_HUMAIN, PEAUX } from './reglages.js';
import { minois } from '../avatar/accessoires.js';
export * from './vedettes.js';
export { chapeau, feutre, melon, beret, canne, plume, livreOuvert, plastron, chat } from './atelier.js';
export { minois };

const { sin: S, cos: C, PI, abs, max, min, floor } = Math, TAU = PI * 2;

// ================= un pack =================
export function discipline() {
  const r = registre(), DEPARTS = {}, TRAITS = {}, PROPRES = {};
  return {
    ...r, DEPARTS, TRAITS, PROPRES,
    fiche(id, ...a) { r.fiche(id, ...a); poli({ a: r.CARACTERES[id] }); }, // une figure d'autrefois, sur mesure
    // Un humain sur mesure, déjà en tenue : « coupe=afro habit=labo main=fiole… ». Tout le reste vient de l'éditeur d'humains.
    gens(id, fiche, x) { DEPARTS[id] = Object.fromEntries(fiche.trim().split(/\s+/).map((m) => m.split('='))); r.CORPS[id] = HUMAIN.humain; r.ROBES[id] = PEAUX; TRAITS[id] = TRAITS_HUMAIN; PROPRES[id] = PROPRES_HUMAIN; r.CARACTERES[id] = jeu(x); poli({ a: r.CARACTERES[id] }); },
    // Une mascotte : un objet qui a des yeux, des bras et des jambes
    chose(id, corps, teintes, x) { r.CORPS[id] = (f, robe) => { const v = robe.v || {}, o = corps(v); return { matiere: 'vernis', fonte: 0.03, fond: v.c, cou: 0.32, jambe: 0.26, chapeau: { r: 0.8 }, ...o, yeux: o.yeux || [[0.23, 0.52, 0.1, 0.142]], bouche: { y: 0.33, l: 0.42, style: 'sourire', ...o.bouche }, joues: { x: 0.38, y: 0.36, l: 0.16, c: '#FF9A86', ...o.joues }, bras: { y: 0.36, l: 0.36, r: 0.072, r1: 0.07, rm: 0.108, k: 0.04, ...o.bras }, pattes: { r: 0.085, x: 0.23, k: 0.04, ...o.pattes } }; }; r.ROBES[id] = palettes(teintes); r.CARACTERES[id] = vie(x); },
  };
}

// Le jabot de dentelle : trois étages de plis, blanc par-dessus tout le reste
export const dentelle = (p, c = '#FFFFFF', k = 1) => { const y = p.C.H * 0.9, g = p.groupe(p.gC, 0, y, p.C.z(0, y - 0.04) + 0.05), b = (x, Y, sx, sy, z = 0, r = 0) => g.add(p.piece(geo.boule(12), c, { p: [x * k, Y, z], r: [0, 0, r], s: [sx * k, sy, 0.034] }, 'soyeux')); p.ballant(g, { raideur: 60, amorti: 4, force: 0.3 }); b(0, 0, 0.08, 0.055, 0.01); for (const s of [-1, 1]) b(s * 0.085, 0.005, 0.08, 0.05, 0, s * 0.35); for (let i = 0; i < 3; i++) for (const s of [-1, 0, 1]) b(s * (0.05 + i * 0.012), -0.075 - i * 0.055 - (s ? 0 : 0.012), 0.044, 0.044, s ? -0.004 : 0.008); };
// ================= la gestuelle des mascottes (elles n'ont pas de tronc : les bras se posent à la main) =================
export const PEND = [0.32, 0.2, 0.05, 1], HANCHES = [1.55, -2.5, 0.05, 1.4], HAUT = [2.35, 0.3, 0.1, 1.15], SOMMET = [2.2, -1.9, 0.35, 1.2], DEVANT = [0.4, -0.7, 1.1, 1.05];
export const deux = (p, a, b = a) => { p.g = [...a]; p.d = [...b]; };
// La main sur le devant de l'objet : X vers l'extérieur, k la hauteur (0 en bas, 1 en haut), dz le jeu devant
export const surSoi = (x, X, k, dz = 0.1, q = -1.3) => vise(x, X, x.T.H * k, x.T.z(min(abs(X), x.T.A * 0.8), x.T.H * k) + dz, q), croiser2 = (p, x) => { p.g = surSoi(x, -0.05, 0.2, 0.14, -1.7); p.d = surSoi(x, -0.05, 0.14, 0.1, -1.7); };
export const jailli = (x, em, n = 5, o = {}) => x.emettre(em, n, { y: x.hauteur, large: 0.6, ...o });
export const chaqueT = (x, t, d, f, de = 0) => { const n = floor((t - de) / d); x.une(`m${d}_${n}`, t > de, () => f(n)); };
export const MR = { // au repos
  balance: (v = 1.2, k = 1) => (t, p) => { const s = S(t * v); p.px = 0.07 * s * k; p.dx = 0.03 * s * k; deux(p, [0.5 + 0.12 * s, -0.4, 0.2, 1], [0.5 - 0.12 * s, -0.4, 0.2, 1]); p.gx = 0.6 * S(t * 0.6); p.ty = 0.2 * S(t * 0.6); },
  poings: (v = 1.6) => (t, p) => { deux(p, HANCHES); p.e = 1.01 + 0.02 * S(t * v); p.rz = 0.03 * S(t * v * 0.5); p.gx = floor(t / 1.8) % 3 - 1; p.gy = 0.2; },
  trottine: (v = 5) => (t, p) => { const s = S(t * v); p.dy = 0.035 * abs(s); p.jg = [0.05, 0, 0.3 * max(0, s), 1]; p.jd = [0.05, 0, 0.3 * max(0, -s), 1]; p.px = 0.05 * s; deux(p, [0.6, -0.8, 0.5 + 0.2 * s, 1], [0.6, -0.8, 0.5 - 0.2 * s, 1]); p.gx = S(t * 1.1); },
  respire: (v = 1.4, k = 0.03) => (t, p) => { p.e = 1 + k * S(t * v); deux(p, [0.35 + 0.08 * S(t * v), 0.2, 0.05, 1]); p.tz = 0.05 * S(t * 0.7); p.gx = 0.5 * S(t * 0.5); p.gy = 0.3 * S(t * 0.8); },
  digne: () => (t, p) => { p.e = 1.03 + 0.01 * S(t * 1.2); deux(p, [0.3, -0.4, -0.7, 1]); p.ty = 0.3 * S(t * 0.45); p.gx = 0.7 * S(t * 0.45); p.yeux = t % 5 > 4.2 ? 'mi' : 'ouvert'; },
};
export const MP = { // pendant la question
  menton: (k = 1) => (t, p, x) => { p.d = surSoi(x, 0.12, 0.23, 0.1, -1); p.g = surSoi(x, 0.06, 0.08, 0.1, -1.6); p.tz = 0.13 * k; p.pz = 0.06; p.gx = 0.8 * S(t * 0.8); p.gy = 0.7; p.ai = 0.3 + 0.3 * S(t * 2); chaqueT(x, t, 4.5, () => x.dire('hum'), 1.5); },
  gratte: (v = 9) => (t, p, x) => { p.d = [2.2, -1.9 + 0.12 * S(t * v), 0.35, 1.2]; p.g = [...PEND]; p.rz = 0.06 * S(t * 0.9); p.gx = -0.8; p.gy = 0.8; p.yeux = t % 3 > 2.4 ? 'mi' : 'ouvert'; p.ai = 0.4 * bat(t * 1.5); chaqueT(x, t, 3, () => x.dire('tapote'), 0.4); },
  marche: (v = 1.1) => (t, p, x) => { const s = S(t * v), w = S(t * 6); p.dx = 0.28 * s; p.ry = 0.9 * max(-1, min(1, C(t * v) * 2.4)); p.jg = [0.05, 0, 0.45 * max(0, w), 1]; p.jd = [0.05, 0, 0.45 * max(0, -w), 1]; p.dy = 0.04 * abs(w); deux(p, [0.2, -0.5, -0.6, 1]); p.gy = -0.4; p.ai = 0.3; chaqueT(x, t, 4, () => x.dire('soupir'), 2); },
  tremble: () => (t, p, x) => { p.dx = 0.012 * S(t * 34); p.o = 1.25; deux(p, surSoi(x, 0.14, 0.2, 0.1, -1)); p.gx = S(t * 2.4); p.ai = 0.5 + 0.4 * S(t * 7); p.e = 0.98; chaqueT(x, t, 2.6, () => x.emettre('goutte', 1, { y: x.hauteur * 0.9 }), 0.8); },
};
export const MA = { // une fois la réponse envoyée
  croise: () => (t, p, x) => { croiser2(p, x); p.yeux = t % 4 > 3 ? 'mi' : 'malin'; p.tz = 0.08 * S(t * 0.9); p.jd = [0.1, 0, 0.16 * bat(t * 3.2), 1]; p.ai = 0.2; },
  sifflote: () => (t, p, x) => { deux(p, [0.2, -0.5, -0.6, 1]); p.bouche = 'oh'; p.b = 0.6; p.yeux = 'mi'; p.rz = 0.05 * S(t * 2.6); p.gy = 0.7; p.ai = 0.3 + 0.2 * S(t * 2.6); chaqueT(x, t, 3, () => { x.dire('sifflote'); x.emettre('note', 2, { y: x.hauteur }); }, 0.4); },
  danse: (v = 5) => (t, p) => { const s = S(t * v); p.dx = 0.07 * s; p.px = -0.1 * s; p.dy = 0.05 * bat(t * v); deux(p, [0.9 + 0.35 * s, 0.4, 0.3, 1], [0.9 - 0.35 * s, 0.4, 0.3, 1]); p.yeux = 'joie'; p.ai = 0.4 + 0.3 * s; },
};
export const MJ = { // juste !
  bondit: (son = 'boing', em = 'confetti', d = 0.55) => (t, p, x) => { const q = floor(t / d), k = (t / d) % 1; p.dy = 1.8 * k * (1 - k); p.e = 0.84 + 0.34 * S(k * PI); p.rz = 0.14 * (q % 2 ? 1 : -1) * S(k * PI); deux(p, [2.3 + 0.25 * S(t * 22), 0.4, 0.1, 1.18]); p.yeux = 'joie'; p.bouche = 'rire'; p.ai = 1.2 * S(k * PI); x.une('b' + q, true, () => { x.dire(son); if (q % 2) jailli(x, em); }); x.une('c', t > 0.15, () => x.dire('cri', 'content')); },
  toupie: (son = 'toupie', em = 'etoile') => (t, p, x) => { const T = t % 2.6, k = doux(T / 1.5); p.ry = TAU * 2 * k; p.dy = 0.18 * saut(T / 1.5); deux(p, T < 1.5 ? [1.6, 0.2, 0, 1.15] : HAUT); p.e = T > 1.5 ? 1.08 : 1; p.yeux = T > 1.5 ? 'etoile' : 'joie'; p.bouche = 'rire'; p.ai = T > 1.5 ? 1.2 : 0.6; const n = floor(t / 2.6); x.une('s' + n, true, () => x.dire(son)); x.une('e' + n, T > 1.5, () => { x.dire('cri', 'content'); jailli(x, em, 8); }); },
  danse: (em = 'note', v = 5.4) => (t, p, x) => { const s = S(t * v), n = s > 0; p.dx = 0.14 * s; p.px = -0.18 * s; p.dy = 0.12 * bat(t * v); p.g = n ? [2.4, 0.3, 0.2, 1.12] : [0.9, -1.2, 0.5, 1]; p.d = n ? [0.9, -1.2, 0.5, 1] : [2.4, 0.3, 0.2, 1.12]; p.yeux = 'joie'; p.bouche = 'rire'; p.ai = 0.7 + 0.5 * s; x.une('c', t > 0.1, () => x.dire('cri', 'content')); chaqueT(x, t, 0.8, () => jailli(x, em, 2)); },
  applaudit: (em = 'coeur') => (t, p, x) => { const k = bat(t * 8); deux(p, surSoi(x, 0.02 + 0.2 * k, 0.24, 0.24, -1)); p.dy = 0.09 * bat(t * 4); p.yeux = 'joie'; p.bouche = 'rire'; p.ai = 0.6 + 0.6 * k; x.une('b', t > 0.05, () => { x.dire('bravo'); x.dire('cri', 'content'); }); chaqueT(x, t, 0.8, () => jailli(x, em, 3)); },
};
export const MT = { // raté
  fond: () => (t, p, x) => { const k = doux(t / 1.2); p.e = 1 - 0.22 * k; p.pz = 0.3 * k; deux(p, [0.12, 0.05, 0.2 * k, 1.08]); p.yeux = 'triste'; p.bouche = 'triste'; p.ai = -0.8 * k; p.tz = 0.05 * S(t * 1.6); x.une('c', t > 0.3, () => x.dire('cri', 'triste')); chaqueT(x, t, 1, () => x.emettre('larme', 2, { y: x.hauteur * 0.6 }), 0.7); },
  boude: () => (t, p, x) => { const k = doux((t - 0.3) / 0.5); p.ry = 2.5 * k; croiser2(p, x); p.yeux = 'fache'; p.bouche = 'triste'; p.e = 1 - 0.06 * k; p.ai = -0.5 * k; p.tx = 0.1 * k; x.une('g', t > 0.1, () => x.dire('grommelle')); x.une('s', t > 1.4, () => x.dire('soupir')); if (t > 2.4) p.ry = 2.5 - 1.6 * doux((t - 2.4) / 0.5); },
  tombe: (son = 'badaboum') => (t, p, x) => { const k = doux(t / 0.35), r = doux((t - 1.7) / 0.5); p.rz = 1.35 * k * (1 - r); p.dy = 0.12 * k * (1 - r); p.yeux = t < 1.7 ? 'croix' : 'triste'; p.bouche = 'grimace'; p.ai = -0.6 * (1 - r); deux(p, k > 0.8 ? [0.8, 0.4, 0.2, 1] : [1.8, 0.4 * S(t * 30), 0, 1.1]); x.une('b', t > 0.3, () => { x.dire(son); x.emettre('etoile', 5, { y: 0.6 }); }); x.une('c', t > 1.9, () => x.dire('cri', 'triste')); },
};
export const MS = { // bonjour
  main: (d = 1.8) => [d, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [2.3, 0.45 + 0.4 * S(s * 13), 0.2, 1.15], e); p.tz = -0.14 * e; p.yeux = 'joie'; p.bouche = 'rire'; p.ai = 0.6 * e; x.une('c', k > 0.12, () => x.dire('cri', 'appel')); }],
  courbette: (d = 2.2) => [d, (k, p, x) => { const e = cloche(k, 0.25, 0.7); p.pz = 0.5 * e; p.g = va(p.g, surSoi(x, 0, 0.18, 0.1, -1.4), e); p.d = va(p.d, [1.5, 0.3, -0.2, 1.1], e); p.yeux = e > 0.5 ? 'ferme' : 'joie'; p.ai = 0.5 * e; x.une('f', k > 0.15, () => x.dire('froufrou')); x.une('c', k > 0.6, () => x.dire('cri', 'appel')); }],
  saut: (son = 'pop', d = 1.5) => [d, (k, p, x, s) => { deux(p, [2.3, 0.5 * S(s * 20), 0.2, 1.15]); p.bouche = 'rire'; p.ai = bat(s * 6); x.une('b', k > 0.05, () => { x.bondir(0.45, 0.42); x.dire(son); }); x.une('c', k > 0.3, () => x.dire('cri', 'appel')); }],
};
export function vie({ f = 240, w = 'triangle', v = 'eiao', vit = 1, vib = 0, chute = 0, rythme = 4.6, repos = MR.balance(), pense = MP.menton(), repondu = MA.croise(), joie = MJ.bondit(), peine = MT.fond(), tic, bis, salut = MS.main() }) {
  return { voix: { f, w, v, vit, vib, chute }, rythme, repos, pense, repondu, joie, peine, gestes: { tic, bis, salut } };
}
// Un geste de mascotte : durée, puis f(e, p, x, k, s) où e monte, tient et redescend
export const manie = (d, f, a = 0.18, b = 0.8) => [d, (k, p, x, s) => f(cloche(k, a, b), p, x, k, s)];

// ================= petites pièces =================
// Un canal qui suit la pose avec un peu d'inertie : faire(valeur, t, dt)
export const suivre = (p, canal, faire, v = 12, min0 = -2) => { let k = 0; p.anime((t, dt, q) => { k += (max(min0, q[canal] || 0) - k) * min(1, dt * v); faire(k, t, dt); }); };
export const libre = (m) => { m.userData.libre = true; m.castShadow = false; return m; };
// Un mot écrit droit sur le visage de l'objet (x, y : absolus)
export const mot = (p, s, x, y, l, h, c, { police = 'Gabarito, system-ui, sans-serif', gras = 800, off = 0.012 } = {}) => p.decal(x, y, l, h, (q, W, Q) => { q.fillStyle = p.teinte(c); q.textAlign = 'center'; q.textBaseline = 'middle'; let t = Q * 0.92; q.font = `${gras} ${t}px ${police}`; while (q.measureText(s).width > W * 0.96) q.font = `${gras} ${--t}px ${police}`; q.fillText(s, W / 2, Q * 0.54); }, 256, off);
// De petites bouffées qui montent et s'effacent ; force(k, t) règle leur débit
export function vapeur(p, g, c, { n = 5, r = 0.07, h = 0.5, x = 0, y = 0, z = 0, v = 0.42, mat = 'halo', large = 0.06 } = {}) { const l = tour(n, () => { const m = libre(p.piece(geo.boule(12), c, { ombre: false }, mat)); g.add(m); return m; }); let a = 0.35; p.anime((t, dt, q) => { a += (max(0.0, 0.35 + (q.ai || 0)) - a) * min(1, dt * 5); l.forEach((m, i) => { const k = (t * v + i / n) % 1; m.position.set(x + large * S(k * 7 + i * 2), y + k * h, z + large * 0.5 * C(k * 5 + i)); m.scale.setScalar(max(0.001, r * S(k * PI) ** 0.6 * (0.6 + 0.7 * k) * min(1.6, a * 1.6))); }); }); }
// La main gauche de l'humain, objet droit
export const aGauche = (p, x = 0, y = 0, z = 0.04) => droit(p, mainG(p, x, y, z));
// Un petit rouleau de couleurs pour les objets
export const TON = { rouge: '#E8384F', bleu: '#2446B8', jaune: '#FFC233', creme: '#FFF4E0', prune: '#6C3FC5', rose: '#F06AB5', menthe: '#2EBD6B', nuit: '#22223B', or: '#E8B23A', acier: '#C9D0DE', bois: '#B97F45' };
void THREE; void fuseau; void relief; void forme; void eclat; void image; void cotes;
