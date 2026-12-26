// Trente caractères, trente manières de bouger. (Les suivants sont dans caractere2.js.)
// repos     : posture et respiration, en continu
// pense     : pendant la question
// repondu   : une fois la réponse envoyée
// joie/peine: au verdict ; « joie » sert aussi de danse de victoire
// gestes    : tic et bis (manies), salut (à l'arrivée au salon, au toucher)
//
// Un bras = [angle, pli, avant, étirement]. Angle 0 : il pend ; positif : vers l'extérieur ;
// avant 1.5 : à l'horizontale devant soi. x.une(clé, condition, action) : une seule fois.
import { CARACTERES2 } from './caractere2.js';
const { sin: S, cos: C, abs, max, min, floor, PI } = Math, TAU = PI * 2;
const doux = (k) => { const t = max(0, min(1, k)); return t * t * (3 - 2 * t); };
const cloche = (k, a = 0.18, b = 0.8) => doux(k / a) * (1 - doux((k - b) / (1 - b)));   // monte, tient, redescend
const va = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k);
const rebond = (t) => abs(S(t));
const HANCHE = [1.55, -2.6, 0.05, 1.45], HAUT = [2.55, 0.35, 0, 1.1], PEND = [0.2, 0.15, 0, 1], CROISE = [0.35, -1.75, 0.75, 1.05];
const MENTON = [0.15, -0.75, 1.75, 1.3];           // la main qui rejoint le menton
const deux = (p, a) => { p.g = [...a]; p.d = [...a]; };
const battre = (t, v = 1) => v * rebond(t);

const F = {
  // ---------------------------------------------------------------- Goupil : malin, coulant, sûr de lui
  renard: {
    voix: { f: 250, w: 'sawtooth', v: 'eaie', vit: 1.15, chute: -0.1 }, rythme: 6,
    repos(t, p) { p.qu = 0.55 * S(t * 1.7); p.px = 0.1 * S(t * 1.1); p.tz = -0.08 * S(t * 1.1 - 0.6); p.e = 1 + 0.015 * S(t * 2.4); p.g = [0.6, 0.3, 0, 1]; p.d = [...HANCHE]; p.or = 0.06 * S(t * 0.9); },
    pense(t, p) { p.yeux = 'malin'; p.g = [0.35, -0.95, 0.95 + 0.12 * S(t * 7), 1.1]; p.d = [0.35, -0.95, 0.95 - 0.12 * S(t * 7), 1.1]; p.gx = S(t * 0.9) > 0 ? 0.9 : -0.9; p.tz = 0.1 * S(t * 0.9); p.pz = 0.12; p.qu = 0.8 * S(t * 2.6); },
    repondu(t, p) { p.yeux = 'malin'; deux(p, CROISE); p.px = -0.12; p.tz = 0.12; p.qu = 0.5 * S(t * 3); p.bouche = 'repos'; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.px = 0.3 * S(t * 4); p.ry = 0.5 * S(t * 2); p.g = [1.7 + 0.8 * S(t * 4), 0.6, 0, 1.1]; p.d = [1.7 - 0.8 * S(t * 4), 0.6, 0, 1.1]; p.dy = 0.12 * battre(t * 8); p.qu = S(t * 8); x.une('r', t > 0.1, () => x.dire('rire')); },
    peine(t, p, x) { p.yeux = t % 3 < 2 ? 'mi' : 'malin'; p.bouche = 'plat'; p.or = 0.55; p.tx = 0.22; p.ty = 0.5; p.g = [0.5, 0.4, 0, 1]; p.d = [0.7, 1.5 + 0.1 * S(t * 3), 0.1, 1]; p.qu = 0.15 * S(t); x.une('s', t > 0.3, () => x.dire('soupir')); },
    gestes: {
      tic: [2.6, (k, p, x, s) => { const e = cloche(k); p.yeux = 'malin'; p.pz = 0.2 * e; p.g = va(p.g, [0.3, -1.0, 1.0 + 0.16 * S(s * 13), 1.15], e); p.d = va(p.d, [0.3, -1.0, 1.0 - 0.16 * S(s * 13), 1.15], e); p.gx = 0.9 * S(s * 2.2); x.une('h', k > 0.3, () => x.dire('ricane')); }],
      bis: [2.4, (k, p, x, s) => { const e = cloche(k); p.qu = 1.3 * S(s * 7) * e; p.ry = 0.7 * e; p.ty = -0.8 * e; p.gx = -1; p.yeux = 'malin'; p.g = va(p.g, [2.2, -1.9, 0.1, 1.1], e); }],
      salut: [1.7, (k, p, x, s) => { const e = cloche(k); p.yeux = 'malin'; p.g = va(p.g, [2.0, 0.5 + 0.35 * S(s * 14), 0.2, 1.1], e); p.tz = -0.2 * e; p.rz = 0.06 * e; x.une('v', k > 0.15, () => x.dire('parle', 3)); }],
    },
  },
  // ---------------------------------------------------------------- Professeur Hou : savant, distrait, tête pivotante
  hibou: {
    voix: { f: 165, w: 'triangle', v: 'ouou', vit: 0.8, chute: 0.12 }, rythme: 7,
    repos(t, p) { p.g = [0.35, -0.5, -0.5, 1]; p.d = [0.35, -0.5, -0.5, 1]; p.e = 1.02 + 0.02 * S(t * 1.6); p.pz = -0.05; const q = floor(t / 2.6); p.ty = [0, 0.5, -0.4, 0.15][q % 4]; p.tz = [0, 0.16, -0.1, 0.22][(q + 1) % 4]; },
    pense(t, p, x) { p.tz = 0.42 * Math.sign(S(t * 0.8)); p.g = [...MENTON]; p.d = [0.4, -1.5, 0.5, 1]; p.gy = 0.9; p.gx = 0.3 * S(t); p.yeux = t % 5 > 4 ? 'mi' : 'ouvert'; x.une('h' + floor(t / 5), t > 1.2, () => x.dire('hou')); },
    repondu(t, p) { p.yeux = 'ferme'; p.tx = -0.14; p.d = [2.3, 0.3, 0.6, 1.1]; p.g = [0.35, -0.5, -0.5, 1]; p.e = 1.06; p.tz = 0.05 * S(t * 2); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const f = S(t * 13); p.g = [1.5 + 0.7 * f, 0.25, 0, 1.2]; p.d = [1.5 + 0.7 * f, 0.25, 0, 1.2]; p.dy = 0.35 + 0.14 * S(t * 5); p.ty = 0.5 * S(t * 3); x.une('p' + floor(t / 0.9), true, () => x.emettre('plume', 4)); x.une('h', true, () => x.dire('hou')); },
    peine(t, p) { p.yeux = 'triste'; p.tz = PI * 0.42 * doux(t / 0.7); p.tx = 0.15; p.o = 1.2; deux(p, [0.3, 0.2, 0, 1]); p.bouche = 'plat'; },
    gestes: {
      tic: [2.6, (k, p, x) => { p.ty = k < 0.75 ? TAU * doux(k / 0.7) * 0.5 * (k < 0.35 ? 1 : 1) : PI * (1 - doux((k - 0.75) / 0.2)); p.o = 1.15; x.une('h', k > 0.35, () => x.dire('hou')); }],
      bis: [1.7, (k, p, x, s) => { const e = cloche(k); p.e = 1 - 0.12 * e; p.to = 0.5 * S(s * 38) * e; p.b = 1.1; p.yeux = 'ferme'; p.g = va(p.g, [0.9 + 0.2 * S(s * 38), 0.3, 0, 1], e); p.d = va(p.d, [0.9 - 0.2 * S(s * 38), 0.3, 0, 1], e); x.une('p', k > 0.3, () => { x.emettre('plume', 6); x.dire('froufrou'); }); }],
      salut: [2, (k, p, x) => { const e = cloche(k); p.pz = 0.75 * e; p.tx = 0.25 * e; p.d = va(p.d, [0.3, -1.7, 0.5, 1], e); p.yeux = e > 0.6 ? 'ferme' : 'ouvert'; x.une('v', k > 0.2, () => x.dire('hou')); }],
    },
  },
  // ---------------------------------------------------------------- Mirza : blasée, féline, au ralenti
  chat: {
    voix: { f: 330, w: 'sawtooth', v: 'iaou', vit: 0.75, chute: -0.25 }, rythme: 6.5,
    repos(t, p) { p.yeux = 'mi'; p.px = 0.14; p.tz = -0.12 + 0.03 * S(t); p.g = [0.35, 0.2, 0, 1]; p.d = [...HANCHE]; p.qu = 0.4 * S(t * 0.9) + 0.25 * max(0, S(t * 0.35)) * S(t * 9); p.jg = [0.05, 0, 0, 1]; p.jd = [0.22, -0.3, 0.1, 1]; p.or = t % 4 > 3.8 ? [0.35, 0] : 0; },
    pense(t, p) { p.yeux = 'mi'; p.g = [0.1, -0.7, 1.9, 1.3]; p.tz = 0.16; p.tx = 0.1; p.gx = 0.8 * S(t * 0.5); p.qu = 0.5 * S(t * 1.3); p.or = [0, 0.3 * max(0, S(t * 2.4)) ]; },
    repondu(t, p, x) { p.yeux = 'ferme'; p.tx = 0.12; p.e = 0.95 + 0.03 * S(t * 1.5); deux(p, CROISE); p.qu = 0.2 * S(t); x.une('r' + floor(t / 4), t > 0.6, () => x.dire('ronron')); },
    joie(t, p, x) { p.yeux = 'mi'; p.bouche = 'rire'; p.px = 0.34 * S(t * 2.6); p.tz = -0.3 * S(t * 2.6); p.g = [2.4, 0.4 * S(t * 2.6), 0.2, 1.15]; p.d = [2.4, -0.4 * S(t * 2.6), 0.2, 1.15]; p.qu = S(t * 2.6 + 1); x.une('m', t > 0.2, () => x.dire('miaou')); },
    peine(t, p, x) { p.yeux = 'mi'; p.bouche = 'plat'; p.ry = PI * 0.8 * doux((t - 0.5) / 0.7); p.ty = -0.4 * doux((t - 1.6) / 0.6); p.qu = 0.8 * S(t * 5); deux(p, PEND); x.une('s', t > 0.4, () => x.dire('miaou', -1)); },
    gestes: {
      tic: [3, (k, p, x, s) => { const e = cloche(k, 0.15, 0.85); p.g = va(p.g, [0.0, -0.75, 1.95 + 0.14 * S(s * 7), 1.35], e); p.tx = (0.2 + 0.08 * S(s * 7)) * e; p.bouche = S(s * 7) > 0 ? 'langue' : 'repos'; p.yeux = 'ferme'; x.une('l', k > 0.2, () => x.dire('lape')); }],
      bis: [2.8, (k, p, x) => { const e = cloche(k, 0.3, 0.7); p.e = 1 + 0.32 * e; p.pz = -0.35 * e; p.g = va(p.g, [2.8, 0.15, 0, 1.35], e); p.d = va(p.d, [2.8, 0.15, 0, 1.35], e); p.yeux = 'ferme'; p.bouche = e > 0.5 ? 'oh' : 'repos'; p.b = 1.5; x.une('b', k > 0.2, () => x.dire('baille')); }],
      salut: [1.7, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [2.3, 0.3 + 0.18 * S(s * 5), 0.3, 1.05], e); p.yeux = 'mi'; x.une('m', k > 0.2, () => x.dire('miaou')); }],
    },
  },
  // ---------------------------------------------------------------- Boulon : saccadé, logique, buggé
  robot: {
    voix: { f: 220, w: 'square', v: 'eieo', vit: 1.3, robot: true, chute: 0 }, rythme: 5.5,
    repos(t, p) { const q = floor(t * 1.4); p.ty = [0, 0.35, 0.35, 0, -0.35, 0][q % 6]; p.g = [0.5, -0.4, [0, 0.5, 0.5, 0][q % 4], 1]; p.d = [0.5, -0.4, [0.5, 0, 0, 0.5][q % 4], 1]; p.e = 1 + 0.02 * ((q % 2) * 2 - 1); p.ai = 0.4 + 0.4 * (q % 2); },
    pense(t, p, x) { p.ai = S(t * 26) > 0 ? 1 : 0; p.dx = 0.012 * S(t * 60); p.ty = 0.5 * (S(t * 2.4) > 0 ? 1 : -1); p.g = [0.3, -0.9, 1.3 + 0.2 * (S(t * 18) > 0 ? 1 : 0), 1]; p.d = [0.3, -0.9, 1.3 + 0.2 * (S(t * 18) < 0 ? 1 : 0), 1]; p.bouche = 'grimace'; x.une('b' + floor(t / 1.7), true, () => x.dire('bip')); },
    repondu(t, p, x) { p.ai = 1; p.g = [2.5, 0, 0, 1]; p.d = [...PEND]; p.ty = 0; p.yeux = floor(t * 2) % 4 === 3 ? 'ferme' : 'ouvert'; x.une('k', true, () => x.dire('bip', 2)); },
    joie(t, p, x) { const q = floor(t * 4); p.yeux = 'joie'; p.bouche = 'rire'; p.ai = q % 2; p.ry = (q % 8) * (PI / 4); p.g = [[1.6, 0.6, 2.6, 1.6][q % 4], [0, 1.4, 0, -1.4][q % 4], 0, 1]; p.d = [[2.6, 1.6, 1.6, 0.6][q % 4], [0, -1.4, 0, 1.4][q % 4], 0, 1]; p.dy = q % 2 ? 0.14 : 0; x.une('e' + floor(t / 1.5), true, () => { x.emettre('eclair', 3); x.dire('bip', 3); }); },
    peine(t, p, x) { p.yeux = 'croix'; p.bouche = 'grimace'; p.pz = 0.55 * doux(t / 0.8); p.tx = 0.3; p.tz = 0.12 * S(t * 40) * (t % 1.6 < 0.25 ? 1 : 0); deux(p, [0.05, 0, 0.7, 1.15]); p.ai = t % 1.6 < 0.2 ? 1 : 0; x.une('f' + floor(t / 1.6), true, () => { x.emettre('fumee', 2); x.dire('panne'); }); },
    gestes: {
      tic: [1.8, (k, p, x, s) => { const b = k > 0.2 && k < 0.75; if (b) { p.dx = 0.03 * S(s * 90); p.to = 0.5 * Math.sign(S(s * 26)); p.ty = 0.8 * Math.sign(S(s * 17)); p.yeux = 'croix'; p.ai = S(s * 50) > 0 ? 1 : 0; } x.une('z', b, () => { x.emettre('eclair', 5); x.dire('panne'); }); x.une('ok', k > 0.78, () => x.dire('bip', 1)); }],
      bis: [2.2, (k, p, x) => { const n = floor(k * 8); p.ty = min(1, n / 6) * TAU * (k < 0.95 ? 1 : 0); p.ai = n % 2; x.une('b' + n, n < 6, () => x.dire('clic')); }],
      salut: [1.6, (k, p, x, s) => { p.g = [2.2, floor(s * 6) % 2 ? 0.5 : -0.3, 0, 1]; p.ai = floor(s * 6) % 2; x.une('v', k > 0.1, () => x.dire('bip', 2)); }],
    },
  },
  // ---------------------------------------------------------------- Croâ : impatiente, ressort permanent
  grenouille: {
    voix: { f: 290, w: 'square', v: 'oaoa', vit: 1.6, chute: 0.1 }, rythme: 4,
    repos(t, p) { p.e = 1 + 0.07 * S(t * 6); p.dy = max(0, S(t * 6)) * 0.03; p.g = [0.75, -0.6 + 0.12 * S(t * 6), 0.2, 1]; p.d = [0.75, -0.6 + 0.12 * S(t * 6), 0.2, 1]; p.jg = [0.35, -0.5, 0.1, 1]; p.jd = [0.35, -0.5, 0.1, 1]; p.ai = max(0, S(t * 1.8)) * 0.5; p.gx = 0.8 * S(t * 2.3); },
    pense(t, p, x) { p.e = 1 + 0.12 * S(t * 11); p.dy = 0.09 * battre(t * 5.5); deux(p, [0.6, -0.9, 0.9 + 0.2 * S(t * 11), 1]); p.gx = S(t * 5); p.jg = [0.3, -0.4, 0, 1]; p.jd = [0.3, -0.4, 0, 1]; x.une('c' + floor(t / 3.5), t > 1, () => x.dire('croa')); },
    repondu(t, p) { p.yeux = 'joie'; p.dy = 0.16 * battre(t * 7); deux(p, [2.3, 0.4 + 0.2 * S(t * 14), 0, 1]); p.ai = 0.4; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const q = floor(t / 0.62), k = (t / 0.62) % 1; p.dy = 0.9 * 4 * k * (1 - k); p.e = 0.8 + 0.45 * S(k * PI); if (q % 3 === 2) { p.rx = -TAU * doux(k); p.pivot = 0.5; } deux(p, [2.6, 0.3, 0, 1.2]); p.jg = [0.7, -0.8, 0, 1.2]; p.jd = [0.7, -0.8, 0, 1.2]; x.une('b' + q, true, () => { x.dire('boing'); if (q % 3 === 0) x.dire('croa'); }); },
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'triste'; p.e = 0.62 + 0.03 * S(t * 2); deux(p, [1.1, 0.4, 0, 1.1]); p.jg = [0.9, -0.3, 0, 1]; p.jd = [0.9, -0.3, 0, 1]; p.ai = 0.3 * max(0, S(t * 1.5)); x.une('c', t > 0.4, () => x.dire('croa', -1)); },
    gestes: {
      tic: [1.5, (k, p, x) => { const h = k < 0.35 ? k / 0.35 : 0; if (k < 0.3) { p.e = 1 - 0.3 * h; p.gy = 1; } x.une('m', k > 0.02, () => x.emettre('mouche', 1, { y: x.hauteur + 0.6, z: 0.5, large: 0.1 })); x.une('s', k > 0.3, () => { x.bondir(0.7, 0.55); x.dire('boing'); }); p.bouche = k > 0.4 && k < 0.62 ? 'langue' : k > 0.7 ? 'rire' : 'repos'; if (k > 0.72) p.yeux = 'joie'; x.une('g', k > 0.72, () => x.dire('gloup')); }],
      bis: [1.6, (k, p, x) => { const e = cloche(k, 0.3, 0.75); p.ai = 1.05 * e; p.yeux = e > 0.6 ? 'ferme' : 'ouvert'; p.e = 1 + 0.06 * e; x.une('c', k > 0.3, () => x.dire('croa')); }],
      salut: [1.3, (k, p, x, s) => { deux(p, [2.3, 0.4 + 0.4 * S(s * 20), 0, 1.1]); p.bouche = 'rire'; x.une('s', k > 0.05, () => { x.bondir(0.55, 0.45); x.dire('croa'); }); x.une('s2', k > 0.55, () => x.bondir(0.35, 0.4)); }],
    },
  },
  // ---------------------------------------------------------------- Bouh : flotte, surgit, se fait peur
  fantome: {
    voix: { f: 380, w: 'sine', v: 'ouoo', vit: 0.9, vib: 0.05, chute: 0.2 }, rythme: 6,
    repos(t, p) { p.dy = 0.2 + 0.09 * S(t * 1.7); p.px = 0.16 * S(t * 1.2); p.rz = 0.07 * S(t * 0.9); deux(p, [0.9 + 0.2 * S(t * 1.7), 0.5, 0.1, 1]); p.e = 1 + 0.03 * S(t * 3.4); p.gx = 0.7 * S(t * 0.8); },
    pense(t, p) { p.dy = 0.25 + 0.08 * S(t * 2); p.g = [...MENTON]; p.tz = 0.2 * S(t * 0.8); p.gy = 0.8; p.pz = 0.1; p.to = 0.25 * S(t * 1.1); },
    repondu(t, p) { p.dy = 0.3 + 0.06 * S(t * 3); p.yeux = 'joie'; p.g = [0.1, -0.6, 2.0, 1.3]; p.d = [0.1, -0.6, 2.0, 1.3]; p.px = 0.12 * S(t * 3); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.dy = 0.55 + 0.3 * S(t * 3); p.dx = 0.25 * S(t * 2.2); p.rz = -0.4 * C(t * 2.2); p.ry = t * 3; deux(p, [2.3, 0.5, 0, 1.2]); x.une('w', true, () => x.dire('ouhou')); },
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'oh'; p.dy = 0.05; p.dx = 0.014 * S(t * 40); p.e = 0.86; p.g = [0.1, -0.6, 2.1, 1.4]; p.d = [0.1, -0.6, 2.1, 1.4]; x.une('l' + floor(t / 1.3), true, () => x.emettre('larme', 3)); },
    gestes: {
      tic: [2.6, (k, p, x, s) => { if (k < 0.22) { p.z = 1 - 0.94 * doux(k / 0.2); } else if (k < 0.42) p.z = 0.05; else if (k < 0.68) { p.z = 1.18; p.bouche = 'rire'; p.o = 1.4; deux(p, [2.4, 0.5, 0.5, 1.3]); p.e = 1.18; } else { const e = cloche((k - 0.68) / 0.32, 0.1, 0.7); p.dx = 0.02 * S(s * 60) * e; p.bouche = 'oh'; p.yeux = 'triste'; deux(p, [0.1, -0.6, 2.1, 1.35]); p.e = 0.9; } x.une('f', k > 0.02, () => { x.emettre('fumee', 5); x.dire('pouf'); }); x.une('b', k > 0.43, () => { x.dire('bouh'); x.emettre('hop', 1, { y: x.hauteur + 0.5 }); }); x.une('p', k > 0.7, () => x.dire('oh')); }],
      bis: [2.2, (k, p, x) => { p.rz = TAU * doux(k); p.pivot = 0.5; p.dy = 0.35; p.yeux = 'joie'; deux(p, [1.4, 0.4, 0, 1.1]); x.une('w', k > 0.1, () => x.dire('ouhou')); }],
      salut: [1.6, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [2.1, 0.5 + 0.5 * S(s * 12), 0.2, 1.2], e); p.g = va(p.g, [0.1, -0.6, 2, 1.3], e); p.yeux = 'joie'; x.une('v', k > 0.1, () => x.dire('ouhou')); }],
    },
  },
  // ---------------------------------------------------------------- Braise : fanfaron, muscles et flammèches
  dragon: {
    voix: { f: 125, w: 'sawtooth', v: 'aoaa', vit: 0.95, grave: true, chute: -0.15 }, rythme: 6,
    repos(t, p) { p.pz = -0.16; p.e = 1.04 + 0.025 * S(t * 2); deux(p, HANCHE); p.tx = -0.1; p.ai = 0.15; p.qu = 0.4 * S(t * 1.4); p.ty = 0.2 * S(t * 0.6); },
    pense(t, p, x) { p.yeux = 'fache'; p.g = [...MENTON]; p.d = [...HANCHE]; p.pz = 0.1; p.tx = 0.08; p.qu = 0.8 * S(t * 3); x.une('f' + floor(t / 2.4), t > 0.8, () => x.emettre('fumee', 2, { y: x.hauteur * 0.6, z: 0.75, large: 0.08 })); },
    repondu(t, p) { p.yeux = 'malin'; deux(p, CROISE); p.pz = -0.2; p.tx = -0.18; p.ai = 0.1; p.qu = 0.4 * S(t * 2.4); },
    joie(t, p, x) { p.bouche = 'rire'; p.yeux = 'joie'; p.ai = 1; p.dy = 0.45 + 0.18 * S(t * 6); const m = floor(t / 0.9) % 2; p.g = m ? [1.7, 1.5, 0, 1.1] : [2.5, 0.3, 0, 1.1]; p.d = m ? [2.5, 0.3, 0, 1.1] : [1.7, 1.5, 0, 1.1]; p.pz = -0.2; x.une('f' + floor(t / 1.3), true, () => { x.emettre('flamme', 10, { y: x.hauteur * 0.62, z: 0.7, large: 0.12, dir: 1 }); x.dire('flamme'); }); },
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'triste'; p.pz = 0.35; p.tx = 0.25; p.e = 0.9; deux(p, [0.15, 0.1, 0.2, 1.15]); p.qu = 0.1 * S(t * 2); x.une('f', t > 0.4, () => { x.emettre('fumee', 5, { y: x.hauteur * 0.6, z: 0.7 }); x.dire('pschit'); }); },
    gestes: {
      tic: [2.4, (k, p, x, s) => { if (k < 0.45) { const e = doux(k / 0.4); p.pz = -0.4 * e; p.e = 1 + 0.16 * e; p.yeux = 'ferme'; deux(p, [1.2, -1.2, -0.3, 1]); } else if (k < 0.62) { p.pz = 0.4; p.bouche = 'oh'; p.b = 1.6; } else { const e = cloche((k - 0.62) / 0.38, 0.1, 0.6); p.yeux = 'mi'; p.bouche = 'plat'; p.tz = 0.25 * e; p.gx = 0.8; p.g = va(p.g, [2.2, -1.9, 0.2, 1.1], e); } x.une('a', k > 0.05, () => x.dire('inspire')); x.une('f', k > 0.47, () => { x.emettre('flamme', 2, { y: x.hauteur * 0.6, z: 0.75, large: 0.04, dir: 1 }); x.emettre('fumee', 5, { y: x.hauteur * 0.62, z: 0.8, large: 0.12 }); x.dire('pschit'); }); }],
      bis: [2.4, (k, p, x) => { const e = cloche(k), m = k > 0.5; p.g = va(p.g, m ? [1.5, 1.6, 0, 1.1] : [1.1, -2.2, 0, 1], e); p.d = va(p.d, m ? [1.1, -2.2, 0, 1] : [1.5, 1.6, 0, 1.1], e); p.ty = (m ? -0.6 : 0.6) * e; p.pz = -0.25 * e; p.yeux = 'malin'; p.e = 1.08; x.une('g', k > 0.2, () => x.dire('grogne')); }],
      salut: [1.8, (k, p, x) => { const e = cloche(k); p.ai = e; p.pz = -0.35 * e; deux(p, va(HANCHE, [2.4, 0.5, 0, 1.15], e)); p.bouche = 'rire'; x.une('g', k > 0.12, () => x.dire('grogne')); }],
    },
  },
  // ---------------------------------------------------------------- Octavie : huit choses à la fois
  pieuvre: {
    voix: { f: 300, w: 'triangle', v: 'ouao', vit: 1.7, chute: 0.05 }, rythme: 5,
    repos(t, p) { p.qu = 0.25; p.e = 1 + 0.05 * S(t * 2.6); p.dy = 0.03 + 0.03 * S(t * 2.6 + 1); p.g = [1.1 + 0.4 * S(t * 2.1), 0.8 * S(t * 3), 0.2, 1.1]; p.d = [1.1 + 0.4 * S(t * 2.7 + 2), 0.8 * S(t * 2.3 + 1), 0.2, 1.1]; p.tz = 0.08 * S(t * 1.3); },
    pense(t, p) { p.qu = 0.7; p.g = [0.1, -0.7, 1.9, 1.3]; p.d = [2.2, 0.9 * S(t * 5), 0.1, 1.1]; p.gx = S(t * 3.1); p.gy = S(t * 2.3); p.to = 0.2 * S(t * 2); },
    repondu(t, p) { p.yeux = 'joie'; p.qu = 0.6; deux(p, [2, 0.8 * S(t * 5), 0, 1.1]); p.e = 1 + 0.05 * S(t * 5); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.qu = 1.3; p.ry = t * 4.5; p.dy = 0.25 + 0.2 * S(t * 6); deux(p, [2.2, 1.1 * S(t * 9), 0, 1.3]); x.une('b' + floor(t / 1.1), true, () => { x.emettre('bulle', 6); x.dire('glou'); }); },
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'oh'; p.e = 0.76; deux(p, [0.2, -0.5, 1.9, 1.35]); p.qu = 0.08; x.une('e', t > 0.15, () => { x.emettre('encre', 12, { y: x.hauteur * 0.4, large: 0.4 }); x.dire('splotch'); }); },
    gestes: {
      tic: [2.6, (k, p, x, s) => { const e = cloche(k); p.qu = 1.1 * e; p.g = va(p.g, [1.9 + 0.7 * S(s * 9), 0.8, 0.4, 1.25], e); p.d = va(p.d, [1.9 + 0.7 * S(s * 9 + PI), 0.8, 0.4, 1.25], e); p.gx = S(s * 9); p.gy = 0.8; p.bouche = 'parle'; [0, 1, 2].forEach((i) => x.une('n' + i, k > 0.2 + i * 0.2, () => { x.emettre('bulle', 2, { y: x.hauteur + 0.2 }); x.dire('pop', i); })); }],
      bis: [1.6, (k, p, x, s) => { const e = cloche(k, 0.1, 0.6); p.o = 1.5; p.bouche = 'oh'; p.e = 1 + 0.2 * S(k * PI); x.une('e', k > 0.25, () => { x.emettre('encre', 6, { y: x.hauteur * 0.35 }); x.dire('splotch'); }); if (k > 0.5) { p.yeux = 'joie'; p.bouche = 'langue'; p.g = va(p.g, [2.2, -1.9 + 0.2 * S(s * 14), 0.1, 1.2], e); } }],
      salut: [1.6, (k, p, x, s) => { p.qu = 1.2; deux(p, [2.2, 0.9 * S(s * 12), 0.1, 1.2]); p.yeux = 'joie'; p.bouche = 'rire'; x.une('v', k > 0.1, () => x.dire('parle', 5)); }],
    },
  },
  // ---------------------------------------------------------------- Amédée : cérémonieux, se dandine, tombe
  pingouin: {
    voix: { f: 210, w: 'square', v: 'aeoe', vit: 1, chute: -0.1, nez: true }, rythme: 6,
    repos(t, p) { p.rz = 0.08 * S(t * 2.6); p.dy = 0.02 * battre(t * 2.6); deux(p, [0.55, 0.55, -0.15, 1]); p.e = 1.02; p.tz = -0.06 * S(t * 2.6); p.jg = [0.05, 0, 0.18 * S(t * 2.6), 1]; p.jd = [0.05, 0, -0.18 * S(t * 2.6), 1]; },
    pense(t, p) { p.dx = 0.12 * S(t * 1.3); p.ry = 0.5 * C(t * 1.3); p.rz = 0.1 * S(t * 6); p.g = [0.3, -0.5, -0.8, 1]; p.d = [0.3, -0.5, -0.8, 1]; p.tx = 0.1; p.jg = [0, 0, 0.3 * S(t * 6), 1]; p.jd = [0, 0, -0.3 * S(t * 6), 1]; },
    repondu(t, p) { p.yeux = 'ferme'; p.tx = -0.16; p.g = [0.3, -0.5, -0.8, 1]; p.d = [0.2, -1.1, 0.7, 1]; p.e = 1.06; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const f = S(t * 18); deux(p, [1.3 + 0.7 * f, 0.2, 0, 1.15]); p.dy = 0.3 * battre(t * 6); p.rz = 0.22 * S(t * 6); x.une('c' + floor(t / 0.9), true, () => x.dire('couac')); },
    peine(t, p, x) { p.yeux = 'croix'; p.bouche = 'oh'; const k = min(1, t / 0.5); p.rx = 1.35 * k * k; p.dy = 0.4 * k * k; p.e = 1 - (t > 0.5 && t < 0.7 ? 0.25 : 0); deux(p, [1.5, 0.1, 0, 1.1]); x.une('b', t > 0.48, () => { x.dire('badaboum'); x.emettre('etoile', 6, { y: 0.4, z: 0.9 }); x.def.choc(1); }); },
    gestes: {
      tic: [2.4, (k, p, x, s) => { if (k < 0.5) { p.rz = 0.45 * S(s * 9) * doux(k / 0.4); deux(p, [1.7 + 0.8 * S(s * 22), 0.2, 0, 1.2]); p.bouche = 'oh'; p.o = 1.3; } else if (k < 0.62) { p.rx = -1.1 * doux((k - 0.5) / 0.1); p.dy = 0.34 * doux((k - 0.5) / 0.1); p.bouche = 'oh'; } else { const r = 1 - doux((k - 0.72) / 0.2); p.rx = -1.1 * r; p.dy = 0.34 * r; p.yeux = k > 0.9 ? 'ferme' : 'ouvert'; p.g = [0.3, -0.5, -0.8, 1]; p.d = k > 0.88 ? [0.2, -1.1, 0.7 + 0.2 * S(s * 20), 1] : [0.8, 0, 0, 1]; } x.une('o', k > 0.1, () => x.dire('oh')); x.une('b', k > 0.6, () => { x.dire('badaboum'); x.def.choc(1); }); }],
      bis: [2, (k, p) => { const e = cloche(k); p.d = va(p.d, [0.15, -1.2, 0.75, 1.05], e); p.g = va(p.g, [0.3, -0.5, -0.8, 1], e); p.yeux = 'ferme'; p.tx = -0.15 * e; p.e = 1 + 0.06 * e; }],
      salut: [2, (k, p, x) => { const e = cloche(k, 0.25, 0.7); p.pz = 0.95 * e; p.d = va(p.d, [0.2, -1.4, 0.8, 1], e); p.g = va(p.g, [1.2, 0.3, -0.4, 1.1], e); p.yeux = e > 0.5 ? 'ferme' : 'ouvert'; x.une('v', k > 0.2, () => x.dire('couac')); }],
    },
  },
  // ---------------------------------------------------------------- Lotl : tout l'émerveille
  axolotl: {
    voix: { f: 470, w: 'sine', v: 'oaio', vit: 1.3, chute: 0.35 }, rythme: 5,
    repos(t, p) { p.or = 0.15 + 0.1 * S(t * 2); p.e = 1 + 0.03 * S(t * 2.6); p.o = 1.08; p.px = 0.08 * S(t * 1.4); p.tz = 0.1 * S(t * 1.4); deux(p, [0.5, -0.9, 0.8, 1]); p.gy = 0.5; p.gx = 0.8 * S(t * 0.9); },
    pense(t, p) { p.or = 0.5; p.o = 1.25; p.bouche = 'oh'; p.b = 0.8; p.tz = 0.22 * S(t * 1.6); p.gy = 0.9; p.g = [0.2, -0.7, 1.7, 1.25]; p.d = [0.2, -0.7, 1.7, 1.25]; p.dy = 0.04 * battre(t * 5); },
    repondu(t, p) { p.yeux = 'joie'; p.or = 0.7; deux(p, [0.3, -1, 1.1 + 0.15 * S(t * 16), 1.1]); p.dy = 0.06 * battre(t * 8); },
    joie(t, p, x) { p.yeux = 'etoile'; p.bouche = 'rire'; p.or = 1.2; p.dy = 0.35 * battre(t * 5); p.tz = 0.3 * S(t * 5); deux(p, [2.4, 0.4 + 0.3 * S(t * 15), 0.1, 1.2]); x.une('e' + floor(t / 0.8), true, () => { x.emettre('eclat', 6); x.dire('eclat'); }); x.une('o', true, () => x.dire('wahou')); },
    peine(t, p) { p.yeux = 'triste'; p.bouche = t < 0.8 ? 'oh' : 'repos'; p.or = -0.4; p.tx = 0.25 * (1 - doux((t - 2) / 1)); p.g = [0.2, -0.8, 1.2, 1.1]; p.d = [0.2, -0.8, 1.2, 1.1]; p.px = 0.12 * S(t * 2); },
    gestes: {
      tic: [2.2, (k, p, x, s) => { const e = cloche(k); p.or = 1.3 * e; p.o = 1.35; p.bouche = 'oh'; p.gx = -0.9 + 1.8 * doux(k * 1.3); p.gy = 0.9; p.ty = p.gx * 0.6; p.e = 1 + 0.12 * e; deux(p, va([0.5, -0.9, 0.8, 1], [0.2, -0.75, 1.85 + 0.08 * S(s * 18), 1.3], e)); x.une('w', k > 0.15, () => { x.dire('wahou'); x.emettre('eclat', 5, { y: x.hauteur + 0.2 }); }); }],
      bis: [1.6, (k, p, x, s) => { const e = cloche(k); p.to = 0.5 * S(s * 24) * e; p.or = 1.2 * e; p.yeux = 'joie'; p.bouche = 'langue'; x.une('r', k > 0.1, () => x.dire('rire')); }],
      salut: [1.6, (k, p, x, s) => { p.or = 1; deux(p, [2.2, 0.4 + 0.5 * S(s * 16), 0.2, 1.2]); p.yeux = 'joie'; p.bouche = 'rire'; p.dy = 0.15 * battre(s * 8); x.une('v', k > 0.05, () => x.dire('wahou')); }],
    },
  },
  // ---------------------------------------------------------------- Broum : énorme rire, énormes câlins
  monstre: {
    voix: { f: 88, w: 'sawtooth', v: 'aoua', vit: 0.85, grave: true, chute: -0.05 }, rythme: 6,
    repos(t, p) { p.e = 1 + 0.045 * S(t * 1.8); p.rz = 0.06 * S(t * 0.9); p.dx = 0.03 * S(t * 0.9); deux(p, [0.75 + 0.1 * S(t * 1.8), 0.3, 0.15, 1]); },
    pense(t, p, x) { p.g = [2.1, -1.8 + 0.15 * S(t * 12), 0.3, 1.35]; p.d = [...PEND]; p.tz = 0.14 * S(t * 1.2); p.gy = 0.8; p.bouche = 'plat'; x.une('g' + floor(t / 4), t > 1, () => x.dire('grogne')); },
    repondu(t, p) { p.yeux = 'joie'; p.bouche = 'rire'; p.e = 1 + 0.06 * S(t * 7); deux(p, [0.4, -1.3, 0.9 + 0.2 * S(t * 7), 1.1]); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.b = 1.25; const q = floor(t / 0.75), k = (t / 0.75) % 1; p.dy = 0.42 * 4 * k * (1 - k); p.e = 0.82 + 0.3 * S(k * PI); deux(p, [2.4, 0.5, 0.2, 1.25]); p.rz = 0.1 * (q % 2 ? 1 : -1); x.une('b' + q, true, () => { x.dire('boum'); if (q % 2 === 0) x.dire('ricane', 1); }); },
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'triste'; p.e = 0.72 + 0.03 * S(t * 3); deux(p, [0.25, -0.4, 1.9, 1.35]); p.dx = 0.012 * S(t * 26); x.une('p' + floor(t / 1.4), true, () => { x.emettre('larme', 5, { force: 1.4 }); x.dire('snif'); }); },
    gestes: {
      tic: [2.4, (k, p, x, s) => { const e = cloche(k, 0.1, 0.85); p.yeux = 'joie'; p.bouche = 'rire'; p.b = 1.2; p.e = 1 + 0.12 * S(s * 17) * e; p.pz = -0.2 * e; deux(p, va(PEND, [0.5, -1.5, 0.75, 1.15], e)); x.une('r', k > 0.05, () => x.dire('ricane', 1)); }],
      bis: [2.4, (k, p, x) => { const e = cloche(k, 0.3, 0.75); if (k < 0.55) deux(p, va(PEND, [1.7, 0.2, 0.7, 1.35], e)); else deux(p, [0.6, -1.7, 1.05, 1.3]); p.yeux = k > 0.55 ? 'joie' : 'ouvert'; p.e = k > 0.55 ? 0.9 : 1.08; p.rz = k > 0.55 ? 0.12 * S(k * 40) : 0; x.une('c', k > 0.58, () => { x.emettre('coeur', 5); x.dire('content'); }); }],
      salut: [1.7, (k, p, x, s) => { deux(p, [2.3, 0.4 + 0.3 * S(s * 10), 0.2, 1.3]); p.bouche = 'rire'; p.dy = 0.1 * battre(s * 6); x.une('v', k > 0.05, () => x.dire('grogne')); }],
    },
  },
  // ---------------------------------------------------------------- Marcel : placide, gourmand, se gratte
  ours: {
    voix: { f: 105, w: 'triangle', v: 'oaou', vit: 0.7, grave: true, chute: -0.12 }, rythme: 7,
    repos(t, p) { p.e = 1 + 0.03 * S(t * 1.1); p.pz = 0.05 * S(t * 0.55); p.rz = 0.045 * S(t * 0.7); p.tz = -0.06 * S(t * 0.7); p.g = [0.35, 0.3, 0.05, 1]; p.d = [0.4, -1.35, 0.55, 1]; p.yeux = t % 9 > 6.5 ? 'mi' : 'ouvert'; },
    pense(t, p) { p.g = [2.2, -2.05 + 0.18 * S(t * 9), 0.05, 1.2]; p.d = [0.4, -1.35, 0.55 + 0.08 * S(t * 3), 1]; p.tz = 0.15; p.gy = 0.9; p.gx = 0.4 * S(t * 0.7); p.yeux = t % 6 > 4 ? 'mi' : 'ouvert'; },
    repondu(t, p) { p.yeux = 'joie'; deux(p, [0.35, -1.3, 0.6 + 0.09 * S(t * 3), 1.05]); p.e = 1 + 0.03 * S(t * 3); p.pz = -0.06; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.px = 0.28 * S(t * 4.4); p.ry = 0.35 * S(t * 2.2); p.g = [1.5, 1.2 * S(t * 4.4), 0, 1.1]; p.d = [1.5, -1.2 * S(t * 4.4), 0, 1.1]; p.dy = 0.09 * battre(t * 8.8); p.jg = [0.1, 0, 0.4 * S(t * 4.4), 1]; p.jd = [0.1, 0, -0.4 * S(t * 4.4), 1]; x.une('c', true, () => x.dire('content')); },
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'plat'; p.tx = 0.25; p.e = 0.92; p.g = [0.25, 0.15, 0.1, 1.1]; p.d = [0.35, -1.3, 0.6 + 0.12 * S(t * 4), 1.05]; x.une('g', t > 0.8, () => x.dire('gargouille')); },
    gestes: {
      tic: [2.8, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [0.4, -1.4, 0.62 + 0.2 * S(s * 10), 1.1], e); p.yeux = 'joie'; p.pz = -0.18 * e; p.e = 1 + 0.06 * e; p.bouche = 'langue'; x.une('g', k > 0.2, () => x.dire('gargouille')); }],
      bis: [3, (k, p, x) => { const e = cloche(k, 0.35, 0.72); p.bouche = e > 0.4 ? 'oh' : 'repos'; p.b = 1 + 0.9 * e; p.yeux = e > 0.3 ? 'ferme' : 'mi'; p.tx = -0.3 * e; p.e = 1 + 0.1 * e; p.g = va(p.g, [2.7, 0.2, 0, 1.2], e); x.une('b', k > 0.15, () => x.dire('baille')); }],
      salut: [1.9, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [2.1, 0.35 + 0.25 * S(s * 6), 0.2, 1.05], e); p.yeux = 'joie'; x.une('v', k > 0.15, () => x.dire('parle', 2)); }],
    },
  },
  // ---------------------------------------------------------------- Zébulon : nerveux, oreilles radar
  lapin: {
    voix: { f: 420, w: 'triangle', v: 'ieia', vit: 2, chute: 0.15 }, rythme: 3.6,
    repos(t, p) { const q = floor(t * 1.7); p.or = [[0.1, 0.1], [0.55, 0], [0, 0.55], [0.1, 0.1], [0.5, 0.5]][q % 5]; p.ty = [0, 0.4, -0.45, 0.1, 0][q % 5]; p.dx = 0.006 * S(t * 38); p.e = 1 + 0.02 * S(t * 9); deux(p, [0.35, -1, 0.85 + 0.04 * S(t * 24), 1]); p.jd = [0.08, 0, 0.35 * max(0, S(t * 15)), 1]; },
    pense(t, p, x) { p.jd = [0.08, 0, 0.6 * max(0, S(t * 26)), 1]; p.or = [0.4 * S(t * 7), -0.4 * S(t * 7)]; p.gx = S(t * 6); p.o = 1.2; p.dx = 0.01 * S(t * 45); deux(p, [0.15, -0.75, 1.75 + 0.06 * S(t * 30), 1.25]); x.une('t' + floor(t / 1.1), true, () => x.dire('tapote')); },
    repondu(t, p) { p.yeux = 'ouvert'; p.o = 1.15; p.or = 0.2 * S(t * 12); p.dy = 0.07 * battre(t * 12); deux(p, [0.3, -1, 1.1 + 0.1 * S(t * 24), 1.1]); p.bouche = 'grimace'; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const q = floor(t / 0.4), k = (t / 0.4) % 1; p.dy = 0.55 * 4 * k * (1 - k); p.dx = 0.22 * (q % 2 ? 1 - 2 * k : 2 * k - 1); p.e = 0.84 + 0.36 * S(k * PI); p.or = 0.8 * S(t * 16); deux(p, [2.4, 0.4, 0, 1.15]); x.une('b' + q, q % 2 === 0, () => x.dire('boing', 0.4)); },
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'grimace'; p.or = 1.5; p.dx = 0.015 * S(t * 50); p.e = 0.84; p.g = [0.05, -0.55, 2.2, 1.45]; p.d = [0.05, -0.55, 2.2, 1.45]; x.une('i', true, () => x.dire('couic')); },
    gestes: {
      tic: [1.3, (k, p, x) => { p.or = 0; p.o = 1.45; p.bouche = 'oh'; p.e = k < 0.25 ? 1.22 : 1.05; p.ty = k < 0.45 ? 0.9 : k < 0.8 ? -0.9 : 0; deux(p, [0.3, -1, 1.2, 1.1]); x.une('h', k > 0.02, () => { x.emettre('hop', 1, { y: x.hauteur + 0.5 }); x.dire('couic'); x.bondir(0.28, 0.28); }); }],
      bis: [1.8, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [2.4, -0.2, 0.2, 1.2], e); p.d = va(p.d, [2.4, -0.2, 0.2, 1.2], e); p.or = [0.6 * S(s * 14) * e, -0.6 * S(s * 14) * e]; p.yeux = 'ferme'; p.tx = 0.2 * e; x.une('f', k > 0.2, () => x.dire('froufrou')); }],
      salut: [1.2, (k, p, x, s) => { p.g = [2.2, 0.4 + 0.5 * S(s * 26), 0.2, 1.1]; p.or = 0.5 * S(s * 18); p.bouche = 'rire'; x.une('b', k > 0.05, () => { x.bondir(0.4, 0.35); x.dire('parle', 5); }); x.une('b2', k > 0.5, () => x.bondir(0.3, 0.3)); }],
    },
  },
  // ---------------------------------------------------------------- Paillette : diva, prend la pose
  licorne: {
    voix: { f: 360, w: 'triangle', v: 'aiea', vit: 0.95, vib: 0.04, chute: 0.25 }, rythme: 5.5,
    repos(t, p) { p.px = 0.16; p.tz = -0.16; p.ry = 0.28; p.ty = -0.35 + 0.08 * S(t * 0.8); p.d = [...HANCHE]; p.g = [0.5 + 0.08 * S(t * 1.4), 0.7, 0, 1]; p.qu = 0.4 * S(t * 1.4); p.jd = [0.25, -0.35, 0.15, 1]; p.e = 1.03 + 0.02 * S(t * 1.4); p.yeux = t % 7 > 6 ? 'mi' : 'ouvert'; },
    pense(t, p) { p.g = [0.05, -0.7, 1.85, 1.3]; p.d = [...HANCHE]; p.tz = 0.18; p.ty = 0.3 * S(t * 0.7); p.gy = 0.9; p.yeux = t % 4 > 3 ? 'ferme' : 'ouvert'; p.qu = 0.5 * S(t * 2); },
    repondu(t, p) { p.yeux = 'ferme'; p.d = [...HANCHE]; p.g = [2.3, -1.6, 0.1, 1.1]; p.tx = -0.18; p.px = 0.18; p.qu = 0.5 * S(t * 2); },
    joie(t, p, x) { const q = floor(t / 1.1) % 3; p.yeux = q === 1 ? 'etoile' : 'joie'; p.bouche = 'rire'; p.ry = q === 2 ? doux((t / 1.1) % 1) * TAU : [0.5, -0.5][q]; p.px = [0.3, -0.3, 0][q]; p.g = [[2.6, 0.2, 0, 1.2], [...HANCHE], [...HAUT]][q]; p.d = [[...HANCHE], [2.6, 0.2, 0, 1.2], [...HAUT]][q]; p.qu = S(t * 4); x.une('p' + floor(t / 1.1), true, () => { x.emettre('eclat', 9); x.dire('eclat'); }); },
    peine(t, p, x) { p.yeux = 'ferme'; p.bouche = 'oh'; p.g = [2.2, -2.1, 0.25, 1.2]; p.pz = -0.45 * doux(t / 0.7); p.px = 0.25; p.d = [1.4, 0.6, 0, 1.1]; p.tz = 0.2; x.une('d', t > 0.2, () => x.dire('soupir')); },
    gestes: {
      tic: [2, (k, p, x) => { const w = S(k * PI); p.ty = -0.9 + 2.0 * doux((k - 0.15) / 0.35) * (1 - doux((k - 0.75) / 0.25)) ; p.tx = -0.25 * w; p.tz = 0.4 * S(k * TAU); p.to = 0.6 * S(k * TAU); p.yeux = 'ferme'; p.g = va(p.g, [2.3, -1.5, 0.1, 1.15], w); p.qu = 1.2 * S(k * 14); x.une('e', k > 0.3, () => { x.emettre('eclat', 8, { y: x.hauteur }); x.dire('eclat'); }); }],
      bis: [2, (k, p, x) => { const e = cloche(k, 0.12, 0.85); p.g = va(p.g, [0.4, -0.6, 1.8, 1.35], e); p.yeux = k > 0.45 ? 'coeur' : 'ferme'; p.pz = 0.2 * e; if (k > 0.45) p.g = [1.0, 0.2, 1.4, 1.3]; x.une('b', k > 0.42, () => { x.emettre('coeur', 3, { z: 0.8 }); x.dire('bisou'); }); }],
      salut: [2, (k, p, x) => { const e = cloche(k, 0.25, 0.7); p.jg = [0.6, -0.5, -0.5, 1]; p.e = 1 - 0.18 * e; deux(p, va(p.g, [1.4, 0.7, 0, 1.15], e)); p.tx = 0.3 * e; p.yeux = e > 0.4 ? 'ferme' : 'ouvert'; x.une('v', k > 0.15, () => { x.dire('parle', 3); x.emettre('eclat', 4); }); }],
    },
  },
  // ---------------------------------------------------------------- Blip : étudie les humains, à l'envers si besoin
  alien: {
    voix: { f: 340, w: 'sine', v: 'ioui', vit: 1.2, robot: true, vib: 0.1, chute: 0.3 }, rythme: 5,
    repos(t, p) { p.tz = 0.22 * S(t * 0.8); p.ty = 0.25 * S(t * 0.5); p.px = -0.1 * S(t * 0.8); p.or = 0.3 * S(t * 2.2); p.e = 1 + 0.03 * S(t * 2); deux(p, [0.45, -0.95, 0.6 + 0.08 * S(t * 3), 1]); p.gx = 0.9 * S(t * 0.6); },
    pense(t, p, x) { p.tz = 0.5 * S(t * 0.9); p.g = [0.05, -0.7, 1.85, 1.3]; p.d = [2.1, -1.8 + 0.1 * S(t * 9), 0.1, 1.2]; p.or = 0.7 * S(t * 4); p.bouche = 'plat'; p.gx = S(t * 1.7); p.gy = C(t * 1.7); x.une('q' + floor(t / 3), t > 0.7, () => { x.emettre('hein', 1, { y: x.hauteur + 0.5 }); x.dire('teleporte', 0.5); }); },
    repondu(t, p) { p.or = 0.8 * S(t * 6); p.d = [2.4, 0.1, 0.2, 1.1]; p.g = [...PEND]; p.tz = 0.1 * S(t * 3); p.yeux = 'joie'; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.dy = 0.4 + 0.18 * S(t * 4); p.ry = -t * 3.4; p.or = S(t * 12); p.g = [1.6, 1.3 * S(t * 7), 0, 1.25]; p.d = [1.6, -1.3 * S(t * 7), 0, 1.25]; x.une('t' + floor(t / 1.4), true, () => { x.dire('teleporte'); x.emettre('eclat', 5); }); },
    peine(t, p, x) { p.yeux = 'mi'; p.bouche = 'plat'; p.rz = PI * doux(t / 0.8); p.pivot = 0.5; p.dy = 0.12 + 0.06 * S(t * 2); deux(p, [0.8 + 0.1 * S(t * 3), 0.5, 0, 1]); p.or = 0.4; x.une('t', true, () => x.dire('teleporte', 0.6)); },
    gestes: {
      tic: [2.6, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [0.1, -0.5, 1.45, 1.35], e); p.tx = 0.22 * e; p.gy = -0.8; p.tz = 0.35 * S(s * 2.5) * e; p.bouche = 'oh'; p.b = 0.7; p.or = 0.8 * S(s * 10) * e; x.une('q', k > 0.4, () => { x.emettre('hein', 1, { y: x.hauteur + 0.5 }); x.dire('teleporte', 0.5); }); }],
      bis: [1.8, (k, p, x) => { p.z = k < 0.2 ? 1 - doux(k / 0.2) * 0.95 : k < 0.45 ? 0.05 : 1; p.e = k > 0.45 ? 1 + 0.3 * (1 - k) * S(k * 30) : 1.3; p.dx = k < 0.45 ? 0 : 0; x.une('a', k > 0.02, () => { x.dire('teleporte'); x.emettre('eclat', 8); }); x.une('b', k > 0.46, () => x.emettre('eclat', 8)); }],
      salut: [1.8, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [2.2, 0.1, 0.4, 1.15], e); p.or = S(s * 9); p.tz = -0.25 * e; x.une('v', k > 0.1, () => x.dire('parle', 4)); }],
    },
  },
  // ---------------------------------------------------------------- Fritje : zwanze bruxelloise, frites qui sautent
  frites: {
    voix: { f: 185, w: 'square', v: 'aeou', vit: 1.35, chute: -0.2 }, rythme: 5,
    repos(t, p) { p.px = 0.12 * S(t * 2); p.tz = -0.07 * S(t * 2); p.g = [0.5, 0.35, 0, 1]; p.d = [...HANCHE]; p.e = 1 + 0.03 * S(t * 4); p.jg = [0.08, 0, 0.2 * max(0, S(t * 4)), 1]; p.yeux = t % 6 > 5 ? 'malin' : 'ouvert'; },
    pense(t, p) { p.yeux = 'malin'; p.g = [...MENTON]; p.g[2] += 0.1 * S(t * 4); p.d = [...HANCHE]; p.px = 0.18 * S(t * 1.3); p.bouche = 'plat'; p.gx = S(t * 1.3); },
    repondu(t, p) { p.yeux = 'malin'; p.bouche = 'langue'; p.g = [0.8, 1.5, 0.2, 1]; p.d = [0.8, 1.5, 0.2, 1]; p.tz = 0.18 * S(t * 2); p.e = 1.04; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.dy = 0.2 * battre(t * 7); p.px = 0.3 * S(t * 7); p.g = [2.2 + 0.4 * S(t * 7), 0.4, 0, 1.15]; p.d = [2.2 - 0.4 * S(t * 7), 0.4, 0, 1.15]; p.jg = [0.2, 0, 0.7 * S(t * 7), 1]; p.jd = [0.2, 0, -0.7 * S(t * 7), 1]; x.une('f' + floor(t / 1), true, () => { x.emettre('frite', 7, { y: x.hauteur + 0.1 }); x.dire('friture'); }); x.une('r', true, () => x.dire('rire')); },
    peine(t, p, x) { p.yeux = 'mi'; p.bouche = 'grimace'; p.tz = 0.2; p.g = [0.8, 1.6, 0.2, 1]; p.d = [0.8, 1.6, 0.2, 1]; p.e = 0.95 + 0.02 * S(t * 2); p.ty = 0.3 * S(t * 1.2); x.une('p', t > 0.3, () => x.dire('parle', 5)); },
    gestes: { // « Non, peut-être ! » : il secoue la tête… puis hausse les épaules avec un clin d'œil
      tic: [2.4, (k, p, x, s) => { if (k < 0.45) { p.ty = 0.6 * S(s * 13); p.yeux = 'fache'; p.d = [0.6, 0.2, 1.4, 1.1]; p.d[0] += 0.3 * S(s * 13); } else { const e = cloche((k - 0.45) / 0.55, 0.15, 0.8); deux(p, va(PEND, [0.9, 1.6, 0.3, 1.1], e)); p.yeux = 'malin'; p.bouche = 'rire'; p.tz = 0.28 * e; p.e = 1 + 0.08 * e; } x.une('n', k > 0.03, () => x.dire('parle', 1)); x.une('p', k > 0.47, () => { x.dire('ricane'); }); }],
      bis: [1.5, (k, p, x) => { if (k < 0.3) p.e = 1 - 0.3 * doux(k / 0.3); else p.gy = 1; p.bouche = k > 0.3 ? 'rire' : 'plat'; x.une('f', k > 0.3, () => { x.emettre('frite', 8, { y: x.hauteur + 0.1 }); x.bondir(0.35, 0.4); x.dire('friture'); }); if (k > 0.3) deux(p, [2.3, 0.4, 0, 1.1]); }],
      salut: [1.6, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [2.0, 0.6 + 0.4 * S(s * 13), 0.2, 1.1], e); p.yeux = 'malin'; p.bouche = 'rire'; p.px = 0.2 * e; x.une('v', k > 0.1, () => { x.dire('parle', 4); x.emettre('frite', 2, { y: x.hauteur }); }); }],
    },
  },
  // ---------------------------------------------------------------- Drache : poète, pleut quand il soupire
  nuage: {
    voix: { f: 240, w: 'sine', v: 'ouao', vit: 0.65, vib: 0.03, chute: -0.3 }, rythme: 6.5,
    repos(t, p) { p.dy = 0.14 + 0.07 * S(t * 1.1); p.dx = 0.07 * S(t * 0.6); p.e = 1 + 0.04 * S(t * 1.1 + 1); p.yeux = t % 8 > 5.5 ? 'triste' : 'ouvert'; deux(p, [0.6, 0.4, 0, 1]); p.tz = 0.06 * S(t * 0.6); p.gy = 0.4 * S(t * 0.4); },
    pense(t, p) { p.dy = 0.16 + 0.05 * S(t * 1.4); p.g = [0.05, -0.65, 1.9, 1.35]; p.tz = 0.14; p.gy = 1; p.gx = 0.5 * S(t * 0.5); p.e = 1 + 0.05 * S(t * 1.4); },
    repondu(t, p) { p.yeux = 'ferme'; p.dy = 0.2 + 0.05 * S(t * 2); deux(p, [0.3, -1.2, 0.8, 1.1]); p.e = 1.05; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.dy = 0.5 + 0.2 * S(t * 4); p.dx = 0.2 * S(t * 2); p.rz = 0.2 * S(t * 2); p.e = 1.08 + 0.08 * S(t * 8); deux(p, [2.1, 0.5, 0, 1.15]); x.une('e' + floor(t / 1.2), true, () => { x.emettre('eclat', 5); x.emettre('eclair', 2); x.dire('content'); }); },
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'triste'; p.dy = 0.06; p.e = 0.84; p.tx = 0.15; deux(p, [0.2, 0.1, 0.2, 1.1]); x.une('p' + floor(t / 0.22), true, () => x.emettre('pluie', 3, { y: 0.3, z: 0.25, large: 0.6 })); x.une('t', t > 0.2, () => x.dire('tonnerre')); },
    gestes: {
      tic: [3, (k, p, x) => { const e = cloche(k, 0.25, 0.8); p.yeux = 'triste'; p.e = k < 0.3 ? 1 + 0.18 * doux(k / 0.28) : 1.12 - 0.28 * doux((k - 0.3) / 0.3) * e; p.bouche = k > 0.3 ? 'oh' : 'plat'; p.g = va(p.g, [2.1, -2.0, 0.2, 1.2], e); x.une('s', k > 0.3, () => x.dire('soupir')); if (k > 0.35 && k < 0.85) x.une('p' + floor(k * 30), true, () => x.emettre('pluie', 2, { y: 0.3, z: 0.2, large: 0.55 })); }],
      bis: [1.8, (k, p, x) => { p.e = k < 0.4 ? 1 + 0.3 * doux(k / 0.4) : 1; p.yeux = k < 0.4 ? 'fache' : 'joie'; p.bouche = k < 0.4 ? 'grimace' : 'repos'; x.une('t', k > 0.4, () => { x.def.choc(1); x.emettre('eclair', 5); x.dire('tonnerre'); }); }],
      salut: [1.9, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [2.0, 0.4 + 0.25 * S(s * 5), 0.1, 1.15], e); p.tz = 0.14 * e; x.une('v', k > 0.15, () => x.dire('parle', 2)); }],
    },
  },
  // ---------------------------------------------------------------- Croc : joue les durs, sursaute pour rien
  requin: {
    voix: { f: 135, w: 'sawtooth', v: 'aoea', vit: 1.05, grave: true, chute: -0.1 }, rythme: 5.5,
    repos(t, p) { p.pz = 0.1; p.yeux = t % 5 > 3 ? 'fache' : 'ouvert'; p.rz = 0.06 * S(t * 1.6); p.dx = 0.05 * S(t * 1.6); deux(p, [0.9, -0.5, 0.15, 1]); p.qu = 0.6 * S(t * 3.2); p.e = 1.02 + 0.02 * S(t * 2); },
    pense(t, p) { p.yeux = 'fache'; deux(p, CROISE); p.pz = 0.14; p.dx = 0.12 * S(t * 1.5); p.ry = 0.4 * C(t * 1.5); p.qu = 0.9 * S(t * 4); p.bouche = 'plat'; },
    repondu(t, p) { p.yeux = 'mi'; deux(p, CROISE); p.pz = -0.12; p.tx = -0.1; p.qu = 0.4 * S(t * 2); p.jd = [0.1, 0, 0.3 * max(0, S(t * 7)), 1]; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.dx = 0.3 * S(t * 3); p.rz = -0.35 * C(t * 3); p.dy = 0.25 * battre(t * 3 + 0.8); p.qu = 1.4 * S(t * 10); p.g = [1.7, 0.6 * S(t * 6), 0.2, 1.2]; p.d = [1.7, -0.6 * S(t * 6), 0.2, 1.2]; x.une('p' + floor(t / 1), true, () => { x.emettre('goutte', 7); x.dire('plouf'); }); },
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'triste'; p.dx = 0.012 * S(t * 32); p.e = 0.86; p.g = [0.05, -0.6, 2.1, 1.4]; p.d = [0.3, -1.4, 0.7, 1.1]; x.une('l' + floor(t / 1), true, () => x.emettre('larme', 3)); x.une('s', t > 0.2, () => x.dire('snif')); },
    gestes: {
      tic: [2.6, (k, p, x, s) => { if (k < 0.5) { const e = doux(k / 0.15); p.yeux = 'fache'; p.pz = 0.32 * e; p.bouche = S(s * 20) > 0 ? 'rire' : 'grimace'; deux(p, va(PEND, [2.2, 0.8, 0.6, 1.2], e)); [0, 1, 2].forEach((i) => x.une('c' + i, k > 0.12 + i * 0.11, () => x.dire('clac'))); } else { const e = cloche((k - 0.5) / 0.5, 0.08, 0.7); p.o = 1.4; p.yeux = 'ouvert'; p.bouche = 'oh'; p.pz = -0.3 * e; p.dx = 0.02 * S(s * 55) * e; deux(p, [0.05, -0.6, 2.1, 1.35]); } x.une('h', k > 0.5, () => { x.emettre('hop', 1, { y: x.hauteur + 0.5 }); x.dire('couic'); x.bondir(0.3, 0.3); }); }],
      bis: [2, (k, p, x, s) => { const e = cloche(k); p.yeux = 'joie'; p.g = va(p.g, [0.3, -1.3, 0.8, 1.1], e); p.d = va(p.d, [0.3, -1.3, 0.8, 1.1], e); p.px = 0.2 * S(s * 4) * e; p.qu = S(s * 8); x.une('c', k > 0.3, () => { x.emettre('coeur', 2); x.dire('content'); }); }],
      salut: [1.7, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [2.1, 0.4 + 0.2 * S(s * 8), 0.2, 1.1], e); p.yeux = k < 0.5 ? 'fache' : 'joie'; p.bouche = 'rire'; x.une('v', k > 0.1, () => x.dire('grogne')); }],
    },
  },
  // ---------------------------------------------------------------- Tantôt : tout au ralenti, s'endort debout
  paresseux: {
    voix: { f: 150, w: 'sine', v: 'oauo', vit: 0.4, chute: -0.2 }, rythme: 8,
    repos(t, p) { p.yeux = 'mi'; p.pz = 0.12 + 0.03 * S(t * 0.6); p.tz = 0.18 * S(t * 0.3); p.tx = 0.08; p.g = [0.2, 0.15, 0.1, 1.25]; p.d = [0.2, 0.15, 0.1, 1.25]; p.e = 0.98 + 0.03 * S(t * 0.7); p.rz = 0.05 * S(t * 0.3); },
    pense(t, p, x) { const c = (t % 9) / 9; p.yeux = c > 0.55 && c < 0.85 ? 'ferme' : 'mi'; p.tx = c > 0.55 && c < 0.85 ? 0.45 * doux((c - 0.55) / 0.2) : 0; p.g = va([0.2, 0.15, 0.1, 1.2], [0.05, -0.7, 1.85, 1.35], doux(t / 3)); p.tz = 0.12; x.une('z' + floor(t / 9), c > 0.65, () => { x.emettre('zzz', 3, { y: x.hauteur, x: 0.3 }); x.dire('ronfle'); }); x.une('r' + floor(t / 9), c > 0.86, () => x.def.choc(0.6)); },
    repondu(t, p, x) { p.yeux = 'ferme'; p.tx = 0.35 + 0.05 * S(t); p.pz = 0.2; p.e = 0.95 + 0.04 * S(t); deux(p, [0.15, 0.05, 0.3, 1.2]); x.une('z' + floor(t / 2.6), t > 0.6, () => { x.emettre('zzz', 2, { y: x.hauteur, x: 0.3 }); }); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const e = doux(t / 1.6); p.g = va([0.2, 0.15, 0, 1.2], [2.7, 0.2, 0, 1.35], e); p.d = va([0.2, 0.15, 0, 1.2], [2.7, 0.2, 0, 1.35], doux((t - 0.5) / 1.6)); p.px = 0.2 * S(t * 1.2); p.dy = 0.05 * battre(t * 1.2); x.une('o', t > 0.4, () => x.dire('parle', 2)); },
    peine(t, p, x) { p.yeux = t < 1.5 ? 'mi' : 'ferme'; p.bouche = t < 1.5 ? 'plat' : 'repos'; p.rz = 1.35 * doux((t - 1) / 1.5); p.dy = 0.4 * doux((t - 1) / 1.5); deux(p, [0.3, 0.1, 0, 1.2]); x.une('z', t > 2.4, () => { x.emettre('zzz', 3, { y: 0.8 }); x.dire('ronfle'); }); },
    gestes: {
      tic: [5, (k, p, x) => { const e = cloche(k, 0.45, 0.75); p.g = va(p.g, [2.2, -2.1 + 0.12 * S(k * 40), 0.05, 1.35], e); p.tz = -0.2 * e; p.yeux = k > 0.45 ? 'ferme' : 'mi'; x.une('s', k > 0.5, () => x.dire('soupir')); }],
      bis: [4.5, (k, p, x) => { const e = k < 0.7 ? doux(k / 0.6) : 1 - doux((k - 0.7) / 0.08); p.yeux = k < 0.7 ? 'ferme' : 'ouvert'; p.tx = 0.5 * e; p.pz = 0.45 * e; p.o = k > 0.7 ? 1.25 : 1; x.une('z', k > 0.3, () => { x.emettre('zzz', 3, { y: x.hauteur, x: 0.25 }); x.dire('ronfle'); }); x.une('h', k > 0.7, () => { x.emettre('hop', 1, { y: x.hauteur + 0.45 }); x.dire('oh'); }); }],
      salut: [3.4, (k, p, x) => { const e = cloche(k, 0.4, 0.75); p.g = va(p.g, [2.2, 0.4 + 0.3 * S(k * 14), 0.1, 1.3], e); p.yeux = 'mi'; x.une('v', k > 0.3, () => x.dire('parle', 1)); }],
    },
  },
  // ---------------------------------------------------------------- Pleurote : zen, moelleux, respire du chapeau
  champignon: {
    voix: { f: 270, w: 'sine', v: 'omoo', vit: 0.7, chute: -0.05 }, rythme: 6.5,
    repos(t, p) { const r = S(t * 1.2); p.ai = 0.35 * r; p.e = 1 + 0.045 * r; p.yeux = t % 8 > 4.5 ? 'ferme' : 'ouvert'; deux(p, [0.5, -0.9, 0.55, 1]); p.px = 0.05 * S(t * 0.6); },
    pense(t, p) { p.yeux = 'ferme'; const r = S(t * 1.4); p.ai = 0.5 * r; p.dy = 0.14 + 0.05 * r; p.jg = [0.8, -1.9, 0.2, 0.8]; p.jd = [0.8, -1.9, 0.2, 0.8]; deux(p, [1.0, 1.1, 0.35, 1.05]); p.e = 1 + 0.05 * r; },
    repondu(t, p) { p.yeux = 'joie'; deux(p, [0.35, -1.05, 0.85, 1.05]); p.pz = 0.14 + 0.05 * S(t * 1.5); p.ai = 0.4 * S(t * 1.5); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const q = floor(t / 0.7), k = (t / 0.7) % 1; p.dy = 0.45 * 4 * k * (1 - k); p.e = 0.72 + 0.5 * S(k * PI); p.ai = 1 - 2 * k; deux(p, [1.8, 0.5, 0, 1.1]); x.une('b' + q, true, () => { x.dire('boing', 0.7); x.emettre('spore', 6, { y: x.hauteur }); }); },
    peine(t, p, x) { p.yeux = 'ferme'; p.bouche = 'plat'; p.ai = -0.9; p.e = 0.82 + 0.03 * S(t * 1.2); deux(p, [0.5, -0.9, 0.55, 1]); x.une('s', t > 0.4, () => x.dire('soupir')); },
    gestes: {
      tic: [3, (k, p, x) => { const e = k < 0.45 ? doux(k / 0.45) : 0; p.ai = k < 0.45 ? 1.2 * e : -0.7 * cloche((k - 0.45) / 0.55, 0.1, 0.5); p.e = k < 0.45 ? 1 + 0.14 * e : 0.93; p.yeux = 'ferme'; deux(p, k < 0.45 ? va([0.5, -0.9, 0.55, 1], [1.2, 0.7, 0.3, 1.1], e) : [0.5, -0.9, 0.55, 1]); p.bouche = k > 0.45 && k < 0.75 ? 'oh' : 'repos'; p.b = 0.7; x.une('i', k > 0.05, () => x.dire('inspire')); x.une('p', k > 0.46, () => { x.emettre('spore', 14, { y: x.hauteur, large: 0.5 }); x.dire('pouf'); }); }],
      bis: [2, (k, p, x, s) => { p.e = 1 + 0.35 * S(s * 14) * (1 - k) ** 1.5; p.ai = -0.8 * S(s * 14) * (1 - k); p.yeux = 'joie'; x.une('b', true, () => x.dire('boing', 0.8)); }],
      salut: [2.2, (k, p, x) => { const e = cloche(k, 0.25, 0.75); deux(p, va([0.5, -0.9, 0.55, 1], [0.3, -1.1, 0.95, 1.1], e)); p.pz = 0.5 * e; p.yeux = 'ferme'; x.une('v', k > 0.2, () => { x.dire('parle', 1); x.emettre('spore', 5, { y: x.hauteur }); }); }],
    },
  },
  // ---------------------------------------------------------------- Bzzette : débordée, vole en huit
  abeille: {
    voix: { f: 390, w: 'sawtooth', v: 'zizi', vit: 2.2, vib: 0.06, chute: 0.1 }, rythme: 4,
    repos(t, p) { p.ai = 0.4; p.dy = 0.32 + 0.07 * S(t * 3.1); p.dx = 0.09 * S(t * 2.1); p.rz = -0.12 * C(t * 2.1); deux(p, [0.6, -0.7, 0.4 + 0.08 * S(t * 14), 1]); p.gx = S(t * 2.7); p.e = 1 + 0.015 * S(t * 30); },
    pense(t, p, x) { p.ai = 1; p.dx = 0.32 * S(t * 2.6); p.dy = 0.4 + 0.16 * S(t * 5.2); p.ry = 0.7 * C(t * 2.6); p.rz = -0.2 * C(t * 2.6); p.g = [0.1, -0.7, 1.8, 1.25]; p.yeux = t % 4 > 3.3 ? 'fache' : 'ouvert'; x.une('b' + floor(t / 2.4), true, () => x.dire('bzz')); },
    repondu(t, p) { p.ai = 0.5; p.yeux = 'joie'; p.dy = 0.34 + 0.05 * S(t * 6); p.d = [2.1, -1.9 + 0.15 * S(t * 14), 0.2, 1.15]; p.g = [...PEND]; p.bouche = 'langue'; },
    joie(t, p, x) { p.ai = 1; p.yeux = 'joie'; p.bouche = 'rire'; const a = t * 5; p.dx = 0.42 * S(a); p.dy = 0.7 + 0.28 * S(a * 2); p.ry = a % TAU; deux(p, [2.3, 0.4, 0, 1.15]); x.une('b' + floor(t / 1.2), true, () => { x.dire('bzz', 1); x.emettre('eclat', 4); }); },
    peine(t, p, x) { p.ai = t < 0.5 ? 1 : 0; const k = doux((t - 0.35) / 0.35); p.dy = 0.45 * (1 - k * k); p.e = t > 0.7 && t < 0.95 ? 0.6 : 0.92; p.yeux = t > 0.7 ? 'croix' : 'ouvert'; p.bouche = 'oh'; deux(p, [1.3, 0.3, 0, 1.1]); p.rz = 0.3 * k; x.une('c', t > 0.7, () => { x.dire('badaboum'); x.def.choc(1); }); },
    gestes: {
      tic: [1.9, (k, p, x) => { const a = k * TAU; p.ai = 1; p.dx = 0.36 * S(a); p.dy = 0.42 + 0.22 * S(a * 2); p.ry = 0.9 * C(a); p.rz = -0.35 * C(a); p.o = 1.2; x.une('b', true, () => x.dire('bzz')); }],
      bis: [1.7, (k, p, x, s) => { const e = cloche(k, 0.12, 0.85); p.ai = 0.9; p.g = va(p.g, [0.7, -0.9, 0.9, 1.1], e); p.d = va(p.d, [0.3, -0.7, 1.3 + 0.25 * S(s * 26), 1.15], e); p.tx = 0.28 * e; p.gy = -0.8; p.yeux = 'fache'; p.bouche = 'parle'; x.une('t', k > 0.1, () => x.dire('tapote')); }],
      salut: [1.3, (k, p, x, s) => { p.ai = 1; p.dy = 0.45; deux(p, [2.2, 0.5 * S(s * 26), 0.2, 1.1]); p.bouche = 'rire'; x.une('v', k > 0.05, () => { x.dire('bzz', 1); x.dire('parle', 5); }); }],
    },
  },
  // ---------------------------------------------------------------- Kouglof : géant timide, se cache derrière ses mains
  yeti: {
    voix: { f: 115, w: 'sine', v: 'ouou', vit: 0.75, grave: true, chute: 0.15 }, rythme: 6,
    repos(t, p) { p.tx = 0.14; p.tz = 0.12 * S(t * 0.7); p.px = 0.08 * S(t * 0.7); p.e = 0.98 + 0.03 * S(t * 1.5); deux(p, [0.25, -1.05, 0.72 + 0.06 * S(t * 4), 1.05]); p.jg = [-0.05, 0, 0, 1]; p.jd = [0.0, 0.35, 0.14 * S(t * 1.6), 1]; p.gx = 0.7 * S(t * 0.6); p.gy = -0.5; },
    pense(t, p) { const c = S(t * 0.8) > 0; p.g = c ? [0.0, -0.55, 2.15, 1.45] : [0.25, -0.8, 1.6, 1.3]; p.d = [0.25, -0.8, 1.6, 1.3]; p.gx = c ? 0.9 : -0.6; p.tz = c ? 0.2 : -0.1; p.e = 0.95; },
    repondu(t, p) { deux(p, [0.02, -0.55, 2.2, 1.5]); p.tx = 0.16; p.yeux = t % 3 > 2.2 ? 'ouvert' : 'ferme'; p.to = 0.16 * S(t * 2); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const f = doux((t - 0.4) / 0.5); if (t < 0.6) { deux(p, [0.02, -0.55, 2.2, 1.5]); p.e = 0.85; } else { deux(p, [2.3, 0.4 + 0.2 * S(t * 8), 0, 1.3 * f]); p.dy = 0.18 * battre(t * 5); p.px = 0.22 * S(t * 5); } x.une('b', t > 0.6, () => { x.dire('content'); x.emettre('coeur', 6); }); x.une('b' + floor(t / 1.2), t > 0.8, () => x.dire('boum')); },
    peine(t, p, x) { deux(p, [0.02, -0.55, 2.2, 1.5]); p.yeux = 'ferme'; p.bouche = 'triste'; p.e = 0.74; p.ry = 0.9 * doux(t / 0.8); p.tx = 0.28; p.dx = 0.008 * S(t * 24); x.une('s', t > 0.4, () => x.dire('snif')); x.une('l' + floor(t / 1.5), t > 0.6, () => x.emettre('larme', 2)); },
    gestes: {
      tic: [3, (k, p, x) => { const cache = k < 0.45 || (k > 0.68 && k < 0.88); deux(p, cache ? [0.02, -0.55, 2.2, 1.5] : [0.4, -0.7, 1.5, 1.35]); p.yeux = cache ? 'ferme' : 'ouvert'; p.tx = cache ? 0.22 : 0; p.gx = cache ? 0 : 0.5; p.e = cache ? 0.88 : 1.02; x.une('o', k > 0.46, () => x.dire('oh')); x.une('h', k > 0.69, () => { x.dire('couic', -1); x.emettre('goutte', 3); }); }],
      bis: [2.4, (k, p, x, s) => { const e = cloche(k); p.to = 0.4 * S(s * 5) * e; p.jd = [0.05, 0.4, 0.4 * S(s * 5) * e, 1]; p.yeux = 'joie'; p.tx = 0.2 * e; x.une('c', k > 0.3, () => { x.dire('content'); x.emettre('coeur', 1); }); }],
      salut: [2.2, (k, p, x, s) => { const e = cloche(k, 0.3, 0.75); p.g = va(p.g, [0.9, 1.1 + 0.3 * S(s * 11), 0.3, 1], e); p.d = [0.05, -0.6, 2.1, 1.4]; p.tz = 0.2 * e; p.gx = 0.8; x.une('v', k > 0.25, () => x.dire('parle', 2)); }],
    },
  },
  // ---------------------------------------------------------------- Piquette : ronchonne… puis fleurit
  cactus: {
    voix: { f: 170, w: 'sawtooth', v: 'eueu', vit: 1, nez: true, chute: -0.25 }, rythme: 6,
    repos(t, p) { p.yeux = t % 9 > 2.5 ? 'fache' : 'mi'; p.bouche = 'plat'; p.g = [1.3, 1.75, 0, 1]; p.d = [1.3, 1.75, 0, 1]; p.e = 1 + 0.015 * S(t * 2); p.px = 0.03 * S(t * 0.8); p.tz = 0.03 * S(t * 0.8); p.ai = 0.05; },
    pense(t, p, x) { p.yeux = 'fache'; p.bouche = 'plat'; p.g = [1.3, 1.75, 0, 1]; p.d = [0.4, -1.5, 0.75, 1.1]; p.jd = [0.05, 0, 0.3 * max(0, S(t * 9)), 1]; p.gx = 0.8 * S(t * 0.9); x.une('g' + floor(t / 4), t > 1, () => x.dire('grommelle')); },
    repondu(t, p) { p.yeux = 'mi'; p.bouche = 'plat'; deux(p, CROISE); p.ty = 0.4; p.ai = 0.25; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.ai = 1.2; p.px = 0.35 * S(t * 4.5); p.g = [1.3 + 0.5 * S(t * 9), 1.6, 0, 1.1]; p.d = [1.3 - 0.5 * S(t * 9), 1.6, 0, 1.1]; p.dy = 0.14 * battre(t * 9); p.ry = 0.5 * S(t * 2.2); x.une('f', true, () => { x.emettre('coeur', 5); x.dire('content'); }); x.une('m' + floor(t / 0.7), true, () => x.dire('maracas')); },
    peine(t, p, x) { p.yeux = 'fache'; p.bouche = 'triste'; p.g = [1.0, -2.0, 0, 1]; p.d = [1.0, -2.0, 0, 1]; p.jd = [0.1, 0, 0.6 * max(0, S(t * 12)) * (t < 2 ? 1 : 0), 1]; p.e = 0.96; p.ty = -0.5; p.ai = 0; x.une('g', t > 0.1, () => x.dire('grommelle')); },
    gestes: {
      tic: [2.8, (k, p, x) => { const e = cloche(k, 0.3, 0.75); p.ai = 1.3 * e; p.yeux = e > 0.5 ? 'joie' : 'mi'; p.bouche = e > 0.5 ? 'repos' : 'plat'; p.tz = 0.16 * e; p.e = 1 + 0.05 * e; x.une('f', k > 0.3, () => { x.dire('eclat'); x.emettre('coeur', 1, { x: 0.35, y: x.hauteur }); }); if (k > 0.78) { p.yeux = 'fache'; p.gx = -0.9; } x.une('h', k > 0.8, () => x.dire('grommelle')); }],
      bis: [1.6, (k, p, x, s) => { p.to = 0.4 * S(s * 34) * (1 - k); p.yeux = 'fache'; p.bouche = 'grimace'; p.e = 1 - 0.1 * (1 - k); x.une('g', true, () => { x.dire('grommelle'); x.emettre('fumee', 3, { y: x.hauteur }); }); }],
      salut: [1.8, (k, p, x, s) => { const e = cloche(k); p.d = va([1.3, 1.75, 0, 1], [1.5, 1.3 + 0.35 * S(s * 9), 0, 1.05], e); p.yeux = 'mi'; p.ai = 0.6 * e; x.une('v', k > 0.15, () => x.dire('grommelle')); }],
    },
  },
  // ---------------------------------------------------------------- Lîdje : optimiste, danse tout le temps
  gaufre: {
    voix: { f: 310, w: 'triangle', v: 'aoia', vit: 1.3, chute: 0.25 }, rythme: 5,
    repos(t, p) { const b = S(t * 3.2); p.px = 0.12 * b; p.tz = -0.1 * b; p.dy = 0.05 * battre(t * 3.2); p.e = 1 + 0.035 * S(t * 6.4); p.g = [0.9 + 0.3 * b, 0.6, 0, 1]; p.d = [0.9 - 0.3 * b, 0.6, 0, 1]; p.bouche = t % 6 > 4 ? 'rire' : 'repos'; },
    pense(t, p) { const b = S(t * 4); p.px = 0.16 * b; p.g = [0.1, -0.65, 1.8, 1.3]; p.d = [0.9, 0.6 * b, 0, 1]; p.gy = 0.8; p.tz = 0.1; p.dy = 0.03 * battre(t * 4); },
    repondu(t, p) { p.yeux = 'joie'; p.dy = 0.09 * battre(t * 6); p.ry = 0.3 * S(t * 3); deux(p, [2.1, 0.5 * S(t * 6), 0, 1.05]); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const m = floor(t / 0.55); p.ry = doux((t / 0.55) % 1) * PI + m * PI; p.dy = 0.28 * battre((t / 0.55) * PI); deux(p, [2.3, 0.5, 0, 1.2]); p.jg = [0.3, 0, 0.6 * S(t * 11), 1]; p.jd = [0.3, 0, -0.6 * S(t * 11), 1]; x.une('s' + m, true, () => { x.emettre('sucre', 5); x.dire('croustille'); }); },
    peine(t, p, x) { p.yeux = t < 1.6 ? 'triste' : 'joie'; p.bouche = t < 1.6 ? 'triste' : 'repos'; p.e = t < 1.6 ? 0.88 : 1.02; p.tz = 0.12; p.g = t < 1.6 ? [...PEND] : [2.1, 0.4, 0.2, 1.1]; p.d = [...PEND]; x.une('m', t > 0.2, () => { x.emettre('sucre', 3, { force: 0.5 }); }); x.une('y', t > 1.7, () => x.dire('content')); },
    gestes: {
      tic: [1.9, (k, p, x) => { p.ry = TAU * doux(k / 0.7); p.e = 1 + 0.1 * S(k * PI); deux(p, [1.7, 0.4, 0, 1.15]); p.yeux = 'joie'; p.bouche = 'rire'; x.une('s', k > 0.35, () => { x.emettre('sucre', 8); x.dire('croustille'); }); }],
      bis: [1.8, (k, p, x, s) => { const e = cloche(k); p.to = 0.35 * S(s * 16) * e; p.g = va(p.g, [0.4, -1.3, 0.7, 1.1], e); p.d = va(p.d, [0.4, -1.3, 0.7, 1.1], e); p.yeux = 'joie'; x.une('s', k > 0.2, () => { x.emettre('sucre', 5); x.dire('rire'); }); }],
      salut: [1.5, (k, p, x, s) => { deux(p, [2.2, 0.5 * S(s * 13), 0.1, 1.15]); p.dy = 0.18 * battre(s * 7); p.yeux = 'joie'; p.bouche = 'rire'; x.une('v', k > 0.05, () => { x.dire('parle', 4); x.emettre('sucre', 4); }); }],
    },
  },
  // ---------------------------------------------------------------- Turbo : se croit rapide, rentre dans sa carapace
  tortue: {
    voix: { f: 230, w: 'square', v: 'oeao', vit: 1.5, chute: 0.1 }, rythme: 5.5,
    repos(t, p) { p.pz = 0.2; p.g = [0.35, -0.6, 0.6 * S(t * 1.5), 1]; p.d = [0.35, -0.6, -0.6 * S(t * 1.5), 1]; p.jg = [0.05, 0, 0.12 * S(t * 1.5), 1]; p.jd = [0.05, 0, -0.12 * S(t * 1.5), 1]; p.yeux = t % 6 > 3 ? 'fache' : 'ouvert'; p.e = 1 + 0.02 * S(t * 3); p.tx = -0.12; },
    pense(t, p) { p.pz = 0.32; p.yeux = 'fache'; p.g = [0.35, -0.7, S(t * 14), 1]; p.d = [0.35, -0.7, -S(t * 14), 1]; p.jg = [0.05, 0, 0.75 * S(t * 14), 1]; p.jd = [0.05, 0, -0.75 * S(t * 14), 1]; p.dy = 0.03 * battre(t * 14); p.tx = -0.2; p.bouche = 'grimace'; },
    repondu(t, p) { p.yeux = 'malin'; p.g = [...HANCHE]; p.d = [2.2, -1.85 + 0.12 * S(t * 9), 0.15, 1.1]; p.e = 0.98 + 0.04 * S(t * 7); p.bouche = 'langue'; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; if (t % 3 < 1.1) { p.ai = 1; p.ry = t * 18; p.dy = 0.12; } else { p.ai = 0; deux(p, [2.4, 0.3 + 0.2 * S(t * 12), 0, 1.2]); p.dy = 0.2 * battre(t * 7); } x.une('v' + floor(t / 3), true, () => { x.dire('toupie'); x.emettre('fumee', 5, { y: 0.2 }); }); },
    peine(t, p, x) { p.ai = t < 0.25 ? 0 : t > 2.4 && t % 2.4 < 0.7 ? 0.55 : 1; p.yeux = 'triste'; p.bouche = 'plat'; p.dy = 0; p.e = 0.92; deux(p, [0.15, 0.05, 0, 0.5]); p.dx = 0.01 * S(t * 30) * (t < 1.4 ? 1 : 0); x.une('c', t > 0.24, () => { x.dire('clac'); x.def.choc(0.7); }); },
    gestes: {
      tic: [2.6, (k, p, x, s) => { if (k < 0.55) { p.pz = 0.4; p.g = [0.35, -0.7, 1.2 * S(s * 26), 1]; p.d = [0.35, -0.7, -1.2 * S(s * 26), 1]; p.jg = [0.05, 0, S(s * 26), 1]; p.jd = [0.05, 0, -S(s * 26), 1]; p.yeux = 'fache'; p.dx = 0.06 * doux(k * 2); p.dy = 0.04 * battre(s * 26); } else { p.pz = 0.45; p.bouche = 'oh'; p.yeux = 'mi'; p.e = 0.95 + 0.08 * S(s * 13); deux(p, [0.2, 0.1, 0.6, 1]); } x.une('t', true, () => { x.dire('galop'); x.emettre('fumee', 5, { y: 0.15, z: -0.4 }); }); x.une('h', k > 0.56, () => { x.dire('halete'); x.emettre('goutte', 4); }); }],
      bis: [2.2, (k, p, x) => { p.ai = k > 0.12 && k < 0.62 ? 1 : 0; p.o = k > 0.62 && k < 0.8 ? 1.3 : 1; deux(p, k < 0.62 ? [0.15, 0.05, 0, 0.55] : [0.5, 0.2, 0, 1]); x.une('c', k > 0.12, () => { x.dire('clac'); x.def.choc(0.6); }); x.une('o', k > 0.62, () => { x.dire('pop'); x.def.elan(0.8); }); }],
      salut: [1.4, (k, p, x, s) => { p.g = [2.2, -1.2 + 0.7 * S(s * 14), 0.2, 1.1]; p.yeux = 'malin'; p.pz = 0.2; x.une('v', k > 0.05, () => x.dire('parle', 5)); }],
    },
  },
  // ---------------------------------------------------------------- Kali : pot de colle, câline tout ce qui passe
  koala: {
    voix: { f: 260, w: 'triangle', v: 'aaoa', vit: 0.8, chute: 0.1 }, rythme: 6,
    repos(t, p) { p.px = 0.1 * S(t * 0.9); p.tz = 0.14 * S(t * 0.9); deux(p, [0.45, -1.35, 0.85, 1.05]); p.or = 0.06 * S(t * 2); p.e = 0.99 + 0.03 * S(t * 1.3); p.yeux = t % 7 > 5 ? 'joie' : 'ouvert'; },
    pense(t, p) { deux(p, [0.5, -1.5, 1.0, 1.15]); p.rz = 0.09 * S(t * 1.4); p.tz = 0.2; p.gy = 0.8; p.gx = 0.5 * S(t * 0.9); p.or = [0.2 * max(0, S(t * 2)), 0]; },
    repondu(t, p) { p.yeux = 'ferme'; deux(p, [0.5, -1.55, 1.0, 1.15]); p.tz = 0.24; p.e = 0.96 + 0.03 * S(t * 1.6); },
    joie(t, p, x) { p.yeux = 'coeur'; p.bouche = 'rire'; const o = S(t * 3.4) > 0; deux(p, o ? [1.8, 0.3, 0.6, 1.35] : [0.5, -1.7, 1.0, 1.25]); p.dy = 0.13 * battre(t * 6.8); p.rz = 0.1 * S(t * 3.4); p.or = 0.4 * S(t * 8); x.une('c' + floor(t / 0.92), true, () => { x.emettre('coeur', 4); x.dire('bisou'); }); },
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'triste'; deux(p, [1.35, 0.25, 0.9 + 0.1 * S(t * 3), 1.3]); p.or = 0.35; p.pz = 0.1; p.tz = 0.18 * S(t * 1.5); x.une('s', t > 0.3, () => x.dire('snif')); },
    gestes: {
      tic: [2.8, (k, p, x) => { const e = cloche(k); if (k < 0.4) deux(p, va([0.45, -1.35, 0.85, 1.05], [1.6, 0.3, 0.9, 1.4], doux(k / 0.3))); else { deux(p, [0.5, -1.75, 1.05, 1.25]); p.yeux = 'ferme'; p.e = 0.9; p.rz = 0.1 * S(k * 30) * e; p.tz = 0.22; } x.une('c', k > 0.42, () => { x.emettre('coeur', 4); x.dire('content'); }); }],
      bis: [2.6, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [0.1, -0.7, 1.75, 1.3], e); p.bouche = S(s * 14) > 0 ? 'parle' : 'plat'; p.yeux = 'mi'; p.or = 0.1; x.une('m', k > 0.15, () => x.dire('croque')); }],
      salut: [1.8, (k, p, x, s) => { const e = cloche(k); deux(p, va([0.45, -1.35, 0.85, 1.05], [1.7, 0.2 + 0.2 * S(s * 10), 0.8, 1.35], e)); p.yeux = 'joie'; p.bouche = 'rire'; x.une('v', k > 0.1, () => { x.dire('parle', 3); x.emettre('coeur', 2); }); }],
    },
  },
  // ---------------------------------------------------------------- Truffe : pouffe, renifle, rit trop fort
  cochon: {
    voix: { f: 280, w: 'square', v: 'oioi', vit: 1.4, nez: true, chute: 0.1 }, rythme: 4.5,
    repos(t, p) { p.e = 1 + 0.03 * S(t * 2.8) + 0.02 * max(0, S(t * 0.7)) * S(t * 30); p.g = [0.45, -1.2, 0.6, 1]; p.d = [0.6, 0.4, 0, 1]; p.or = 0.2 * max(0, S(t * 1.6)); p.qu = 0.4; p.px = 0.06 * S(t * 1.4); p.bouche = t % 5 > 4 ? 'rire' : 'repos'; },
    pense(t, p, x) { p.ty = 0.55 * S(t * 1.4); p.tx = 0.12 + 0.06 * S(t * 17); p.pz = 0.16; p.g = [...HANCHE]; p.d = [0.1, -0.65, 1.7, 1.25]; p.gx = 0.8 * S(t * 1.4); x.une('r' + floor(t / 2.2), t > 0.4, () => x.dire('renifle')); },
    repondu(t, p) { deux(p, [0.05, -0.6, 1.75, 1.3]); p.yeux = 'joie'; p.e = 1 + 0.03 * S(t * 26); p.tx = 0.1; p.qu = 0.8; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.b = 1.25; p.pz = -0.45 * S(t * 2.2) ** 2; p.e = 1 + 0.08 * S(t * 19); deux(p, [0.45, -1.4, 0.7, 1.15]); p.qu = 1; p.or = 0.4 * S(t * 19); p.jg = [0.2, 0, 0.7 * max(0, S(t * 9)), 1]; x.une('g' + floor(t / 1.1), true, () => { x.dire('groin'); if (floor(t / 1.1) % 2 === 0) x.dire('rire'); }); },
    peine(t, p, x) { p.yeux = t < 1.4 ? 'triste' : 'joie'; p.bouche = t < 1.4 ? 'triste' : 'rire'; p.e = t < 1.4 ? 0.85 : 1 + 0.05 * S(t * 19); deux(p, t < 1.4 ? PEND : [0.05, -0.6, 1.75, 1.3]); p.or = t < 1.4 ? 0.6 : 0.2; x.une('s', t > 0.2, () => x.dire('snif')); x.une('g', t > 1.45, () => x.dire('groin')); },
    gestes: {
      tic: [2, (k, p, x, s) => { const a = k < 0.4; p.yeux = 'joie'; if (a) { deux(p, [0.05, -0.6, 1.75, 1.3]); p.e = 1 + 0.03 * S(s * 32); } else { p.bouche = 'rire'; p.b = 1.3; p.pz = -0.4 * cloche((k - 0.4) / 0.6); p.e = 1 + 0.09 * S(s * 20); deux(p, [0.45, -1.4, 0.7, 1.15]); } p.qu = 1; x.une('p', k > 0.03, () => x.dire('ricane')); x.une('g', k > 0.42, () => { x.dire('groin'); x.dire('rire'); }); }],
      bis: [2, (k, p, x, s) => { const e = cloche(k); p.pz = 0.5 * e; p.tx = (0.2 + 0.1 * S(s * 22)) * e; p.ty = 0.5 * S(s * 3.4) * e; p.gy = -1; x.une('r', k > 0.15, () => x.dire('renifle')); x.une('g', k > 0.7, () => x.dire('groin')); }],
      salut: [1.4, (k, p, x, s) => { p.g = [2.1, 0.5 + 0.45 * S(s * 15), 0.2, 1.1]; p.yeux = 'joie'; p.bouche = 'rire'; p.dy = 0.12 * battre(s * 8); p.qu = 1; x.une('v', k > 0.05, () => x.dire('groin')); }],
    },
  },
  // ---------------------------------------------------------------- Choupette : minuscule, cambrée, très fière
  chou: {
    voix: { f: 480, w: 'square', v: 'aiea', vit: 1.4, chute: -0.15 }, rythme: 5,
    repos(t, p) { p.pz = -0.22; p.e = 1.06 + 0.025 * S(t * 2.2); deux(p, HANCHE); p.tx = -0.14; p.ty = 0.25 * S(t * 0.7); p.ai = 0.12 + 0.05 * S(t * 2.2); p.gy = 0.4; },
    pense(t, p) { p.yeux = 'fache'; p.g = [...HANCHE]; p.d = [0.1, -0.6, 1.65, 1.2]; p.e = 1.1 + 0.03 * S(t * 3); p.dy = 0.05 * max(0, S(t * 3)); p.jg = [0, 0, 0, 1.3]; p.jd = [0, 0, 0, 1.3]; p.ai = 0.2; },
    repondu(t, p) { p.yeux = 'ferme'; deux(p, CROISE); p.pz = -0.25; p.tx = -0.2; p.e = 1.08; p.ai = 0.15; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.ai = 1.2; p.z = 1.18 + 0.06 * S(t * 6); p.dy = 0.16 * battre(t * 6); p.g = [2.6, 0.1, 0, 1.25]; p.d = [...HANCHE]; p.ry = 0.5 * S(t * 3); x.une('f', true, () => { x.dire('fanfare'); x.emettre('confetti', 10, { y: x.hauteur }); }); },
    peine(t, p, x) { p.yeux = 'fache'; p.bouche = 'triste'; p.ai = -0.05; p.dy = 0.09 * battre(t * 11) * (t < 1.8 ? 1 : 0); p.e = 0.94; deux(p, [0.5, -0.2, 0.3 * S(t * 11), 1.05]); x.une('g', true, () => x.dire('grommelle')); x.une('t', t > 0.1, () => x.dire('tapote')); },
    gestes: {
      tic: [2.2, (k, p, x) => { const e = cloche(k, 0.25, 0.75); p.e = 1.06 + 0.24 * e; p.jg = [0, 0, 0, 1.6]; p.jd = [0, 0, 0, 1.6]; p.dy = 0.1 * e; p.ai = 0.7 * e; p.g = va(p.g, [2.7, 0.05, 0, 1.3], e); p.gy = 1; p.yeux = 'ferme'; x.une('h', k > 0.25, () => x.dire('parle', 2)); }],
      bis: [1.7, (k, p, x) => { const o = cloche(k, 0.2, 0.6); p.ai = 1.3 * o; p.o = 1.2; p.to = 0.3 * S(k * 26) * (1 - k); x.une('o', k > 0.15, () => x.dire('froufrou')); x.une('c', k > 0.7, () => x.dire('pop')); }],
      salut: [1.6, (k, p, x) => { const e = cloche(k); p.d = va(p.d, [2.2, -2.1, 0.35, 1.15], e); p.pz = -0.3; p.e = 1.12; p.ai = 0.5 * e; x.une('v', k > 0.1, () => x.dire('fanfare', 0.5)); }],
    },
  },
  // ---------------------------------------------------------------- Moulette : commère, claque des valves
  moule: {
    voix: { f: 235, w: 'sawtooth', v: 'aeia', vit: 1.9, nez: true, chute: 0.05 }, rythme: 4.5,
    repos(t, p) { p.gx = 0.9 * Math.sign(S(t * 0.9)); p.rz = 0.05 * S(t * 1.5); p.g = [0.7, 0.4, 0, 1]; p.d = [...HANCHE]; p.bouche = t % 4 > 2.6 ? 'parle' : 'repos'; p.e = 1 + 0.02 * S(t * 3); },
    pense(t, p) { p.bouche = S(t * 2) > 0 ? 'parle' : 'repos'; p.g = [0.25, -0.75, 1.7, 1.35]; p.gx = S(t * 1.3); p.ry = 0.3 * S(t * 0.8); p.pz = 0.08; },
    repondu(t, p) { p.yeux = 'malin'; p.bouche = 'plat'; p.g = [0.05, -0.6, 1.6, 1.4]; p.d = [...HANCHE]; p.gx = 0.8 * S(t * 2); p.rz = 0.06 * S(t * 2); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.ai = 1; p.dy = 0.2 * battre(t * 6.5); p.rz = 0.16 * S(t * 6.5); deux(p, [1.9, 0.9 * S(t * 13), 0, 1.15]); x.une('c' + floor(t / 0.48), true, () => x.dire('castagnette')); },
    peine(t, p, x) { p.yeux = t < 0.3 ? 'ouvert' : 'mi'; p.bouche = 'grimace'; p.e = 0.94; p.g = [0.9, -2.0, 0, 1]; p.d = [0.9, -2.0, 0, 1]; p.ry = 0.7 * doux((t - 0.4) / 0.5); x.une('c', t > 0.25, () => { x.dire('clac'); x.def.choc(0.7); }); x.une('b', t > 1, () => x.emettre('bulle', 3, { y: 0.6 })); },
    gestes: {
      tic: [2.8, (k, p, x, s) => { const e = cloche(k); p.rz = -0.24 * e; p.ry = 0.5 * e; p.g = va(p.g, [0.7, -0.4, 1.7, 1.5], e); p.gx = 1; p.bouche = S(s * 17) > 0 ? 'parle' : 'plat'; p.yeux = 'malin'; x.une('p', k > 0.12, () => x.dire('chuchote')); x.une('r', k > 0.72, () => x.dire('ricane')); }],
      bis: [1.6, (k, p, x, s) => { const e = cloche(k); p.ai = 1.3 * e; p.bouche = 'parle'; p.e = 1 + 0.06 * S(s * 13); p.yeux = 'joie'; [0, 1, 2, 3].forEach((i) => x.une('c' + i, k > 0.12 + i * 0.17, () => x.dire('castagnette'))); }],
      salut: [1.6, (k, p, x, s) => { p.g = [2.0, 0.5 + 0.5 * S(s * 16), 0.2, 1.1]; p.bouche = 'parle'; p.yeux = 'joie'; x.une('v', k > 0.05, () => x.dire('parle', 6)); }],
    },
  },
  // ---------------------------------------------------------------- Baron Praliné : courbettes, fond de plaisir
  praline: {
    voix: { f: 145, w: 'triangle', v: 'eoau', vit: 0.8, vib: 0.03, chute: -0.08 }, rythme: 6.5,
    repos(t, p) { p.e = 1.02 + 0.02 * S(t * 1.6); p.g = [0.35, -0.6, -0.8, 1]; p.d = [0.95, 0.9 + 0.1 * S(t * 1.6), 0.1, 1]; p.tx = -0.08; p.tz = 0.05 * S(t * 0.8); p.yeux = t % 8 > 6 ? 'mi' : 'ouvert'; p.rz = 0.025 * S(t * 0.8); },
    pense(t, p) { p.g = [0.08, -0.65, 1.7, 1.25]; p.d = [0.35, -0.6, -0.8, 1]; p.yeux = 'mi'; p.tz = 0.14; p.dx = 0.08 * S(t * 0.9); p.ry = 0.3 * C(t * 0.9); p.gy = 0.6; },
    repondu(t, p) { p.yeux = 'ferme'; p.d = [0.9, 1.4, 0.2, 1]; p.g = [0.35, -0.6, -0.8, 1]; p.tx = -0.14; p.e = 1.03 + 0.02 * S(t * 2); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const a = t * 2.6; p.ry = a; p.dx = 0.22 * S(a); p.px = 0.16 * S(a * 1.5); p.g = [1.5, 0.5, 0.3, 1.1]; p.d = [2.0, -0.9, 0.3, 1.1]; p.dy = 0.09 * battre(a * 1.5); x.une('c' + floor(t / 1.2), true, () => { x.emettre('eclat', 4); }); x.une('v', true, () => x.dire('content')); },
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'oh'; p.e = 1 - 0.42 * doux(t / 1.6); p.g = [2.1, -2.0, 0.2, 1.15]; p.d = [1.0, 0.2, 0, 1.2]; p.px = 0.1 * S(t * 2); x.une('f', t > 0.3, () => x.dire('fond')); },
    gestes: {
      tic: [2.8, (k, p, x) => { const e = cloche(k, 0.4, 0.62); p.e = 1.02 - 0.4 * e; p.yeux = 'coeur'; p.bouche = 'repos'; p.g = va(p.g, [0.4, -1.3, 0.8, 1.1], e); p.d = va(p.d, [0.4, -1.3, 0.8, 1.1], e); p.px = 0.12 * S(k * 12); x.une('f', k > 0.1, () => x.dire('fond')); x.une('p', k > 0.66, () => { x.def.elan(1); x.dire('pop'); }); }],
      bis: [2, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [0.0, -0.6, 1.6 + 0.08 * S(s * 12), 1.25], e); p.yeux = 'mi'; p.tx = -0.1 * e; x.une('m', k > 0.25, () => x.dire('parle', 1)); }],
      salut: [2.2, (k, p, x) => { const e = cloche(k, 0.25, 0.72); p.pz = 0.8 * e; p.d = va(p.d, [0.3, -1.5, 0.8, 1.05], e); p.g = va(p.g, [1.5, 0.4, -0.3, 1.2], e); p.jg = [0.2, 0, -0.5 * e, 1]; p.yeux = e > 0.5 ? 'ferme' : 'ouvert'; x.une('v', k > 0.2, () => x.dire('parle', 3)); }],
    },
  },
};
// Volume de chaque voix, mesuré pour que personne ne couvre les autres (les timides restent plus discrets)
const VOLUME = { renard: 1.86, hibou: 1.70, chat: 1.74, robot: 3.35, grenouille: 3.13, fantome: 0.16, dragon: 1.12, pieuvre: 1.12, pingouin: 1.78, axolotl: 0.38, monstre: 1.06, ours: 0.56, lapin: 1.58, licorne: 1.00, alien: 0.43, frites: 3.16, nuage: 0.25, requin: 1.22, paresseux: 0.24, champignon: 0.21, abeille: 4.42, yeti: 0.18, cactus: 2.07, gaufre: 1.06, tortue: 2.51, koala: 1.11, cochon: 1.01, chou: 1.82, moule: 2.75, praline: 2.82 };
Object.assign(F, CARACTERES2);
for (const id in F) Object.assign(F[id].voix, { g: VOLUME[id] ?? 1, id });
export const CARACTERES = F;
