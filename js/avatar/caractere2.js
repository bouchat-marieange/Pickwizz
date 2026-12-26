// Les caractères de la grande fournée. Même format que caractere.js : repos, pense, repondu, joie, peine, puis trois gestes à soi.
// x.dire('cri', humeur) : la vraie voix de l'espèce (appel, content, rire, triste, surpris) ; voir cris.js.
const { sin: S, cos: C, abs, max, min, floor, PI } = Math, TAU = PI * 2;
const doux = (k) => { const t = max(0, min(1, k)); return t * t * (3 - 2 * t); };
const cloche = (k, a = 0.18, b = 0.8) => doux(k / a) * (1 - doux((k - b) / (1 - b)));
const va = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k);
const HANCHE = [1.55, -2.6, 0.05, 1.45], PEND = [0.2, 0.15, 0, 1], CROISE = [0.35, -1.75, 0.75, 1.05], MENTON = [0.15, -0.75, 1.75, 1.3];
const deux = (p, a) => { p.g = [...a]; p.d = [...a]; }, bat = (t) => abs(S(t));

export const CARACTERES2 = {
  // ---------------------------------------------------------------- Zénon : rien ne l'atteint
  capibara: {
    voix: { f: 210, w: 'sine', v: 'ouou', vit: 0.7, chute: -0.05 }, rythme: 8,
    repos(t, p) { p.yeux = 'mi'; p.e = 1 + 0.018 * S(t * 1.1); deux(p, [0.25, -0.5, 0.35, 1]); p.tz = 0.02 * S(t * 0.5); p.or = t % 6 > 5.7 ? [0.3, 0] : 0; },
    pense(t, p) { p.yeux = 'ferme'; p.g = [0.95, -1.5, 0.5, 1.1]; p.d = [0.95, -1.5, 0.5, 1.1]; p.e = 1 + 0.035 * S(t * 1.2); p.dy = 0.05 + 0.04 * S(t * 1.2); },
    repondu(t, p, x) { p.yeux = 'mi'; p.e = 0.94 + 0.02 * S(t); deux(p, [0.3, -0.9, 0.5, 1]); x.une('b' + floor(t / 1.6), t > 0.4, () => x.emettre('bulle', 2, { y: 0.3, large: 0.5 })); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.px = 0.16 * S(t * 1.6); p.tz = 0.1 * S(t * 1.6); p.g = [0.5 + 1.7 * doux(t / 1.5), 0.3, 0.2, 1]; p.d = [0.35, -0.5, 0.4, 1]; p.dy = 0.05 * bat(t * 1.6); x.une('c', t > 0.4, () => x.dire('cri', 'content')); x.une('b' + floor(t / 1.1), true, () => x.emettre('bulle', 3, { y: 0.4, large: 0.6 })); },
    peine(t, p, x) { p.yeux = 'mi'; p.bouche = 'plat'; const h = 0.25 * bat(t * 0.9); deux(p, [0.6 + h, 0.9, 0.3, 1]); p.e = 1 - 0.05 * doux(t); p.tz = 0.12; x.une('s', t > 0.6, () => x.dire('soupir')); },
    gestes: {
      tic: [3.4, (k, p, x) => { const e = cloche(k, 0.25, 0.75); p.e = 1 - 0.24 * e; p.yeux = 'ferme'; p.bouche = 'repos'; deux(p, va(p.g, [0.9, 0.3, 0.1, 1.1], e)); [0.2, 0.4, 0.6].forEach((s) => x.une('b' + s, k > s, () => x.emettre('bulle', 5, { y: 0.25, large: 0.7 }))); x.une('g', k > 0.25, () => x.dire('glou')); }],
      bis: [2.6, (k, p, x, s) => { const e = cloche(k); p.bouche = S(s * 9) > 0 ? 'oh' : 'repos'; p.tx = 0.08 * S(s * 9) * e; p.d = va(p.d, [0.1, -0.7, 1.7, 1.2], e); x.une('c', k > 0.15, () => x.dire('croque')); }],
      salut: [2.4, (k, p, x, s) => { const e = cloche(k, 0.3, 0.7); p.g = va(p.g, [1.9, 0.5 + 0.12 * S(s * 4), 0.2, 1], e); p.yeux = 'mi'; x.une('c', k > 0.25, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- Coco : répète, imite, s'écoute parler
  perroquet: {
    voix: { f: 420, w: 'sawtooth', v: 'oaia', vit: 1.35, nez: true, chute: 0.1 }, rythme: 4.5,
    repos(t, p) { const q = floor(t * 1.1); p.tz = [0, 0.35, 0.35, -0.25, 0, -0.4][q % 6]; p.ty = [0.2, 0, -0.5, 0.4, 0][q % 5]; deux(p, [0.3, -0.35, -0.4, 1]); p.qu = 0.3 * S(t * 2); p.e = 1 + 0.02 * S(t * 3); p.dy = 0.03 * bat(t * 3.4); },
    pense(t, p, x) { p.tz = 0.5 * Math.sign(S(t * 1.5)); p.tx = 0.12 * S(t * 6); p.g = [...MENTON]; p.gy = 0.5; p.jd = [0.1, -0.5, 0.6, 1]; x.une('p' + floor(t / 4), t > 1.5, () => x.dire('parle', 2)); },
    repondu(t, p) { p.yeux = 'joie'; p.tx = 0.22 * S(t * 7); deux(p, [0.5 + 0.15 * S(t * 7), -0.4, -0.3, 1]); p.qu = S(t * 7); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const f = S(t * 15); deux(p, [1.6 + 0.8 * f, 0.2, 0, 1.2]); p.dy = 0.3 + 0.16 * S(t * 4); p.ry = 0.8 * S(t * 2.2); p.tx = 0.2 * S(t * 8); p.qu = S(t * 9); x.une('c' + floor(t / 1.6), t > 0.1, () => x.dire('cri', 'rire')); x.une('p' + floor(t / 1), true, () => x.emettre('confetti', 3)); },
    peine(t, p, x) { p.yeux = 'triste'; p.tx = 0.4; deux(p, [0.05, -0.5, 0.9, 1.1]); p.e = 0.9; p.tz = 0.2 * S(t * 1.2); x.une('c', t > 0.4, () => x.dire('cri', 'triste')); },
    gestes: {
      tic: [2.8, (k, p, x) => { const m = k < 0.45, e = cloche(m ? k / 0.45 : (k - 0.5) / 0.5); p.ty = (m ? 0.7 : -0.7) * e; p.tz = (m ? 0.35 : -0.35) * e; p.bouche = 'parle'; if (m) p.g = va(p.g, [2.1, 0.4, 0.2, 1], e); else p.d = va(p.d, [2.1, 0.4, 0.2, 1], e); x.une('a', k > 0.1, () => x.dire('parle', 3)); x.une('b', k > 0.56, () => x.dire('parle', 3)); }], // il dit, puis il se répète
      bis: [2.4, (k, p, x, s) => { const e = cloche(k); p.ty = 1.25 * e; p.tx = (0.35 + 0.08 * S(s * 22)) * e; p.g = va(p.g, [1.0, 0.5, 0, 1.1], e); p.yeux = 'ferme'; x.une('f', k > 0.25, () => { x.dire('froufrou'); x.emettre('confetti', 3, { y: 0.7 }); }); }],
      salut: [1.7, (k, p, x, s) => { const e = cloche(k); deux(p, va(p.g, [1.9 + 0.5 * S(s * 18), 0.3, 0, 1.15], e)); p.dy = 0.14 * e; p.bouche = 'rire'; x.une('c', k > 0.1, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- Bosco : mâche, toise, crache
  chameau: {
    voix: { f: 135, w: 'sawtooth', v: 'eouo', vit: 0.75, grave: true, chute: -0.2 }, rythme: 6.5,
    repos(t, p) { p.yeux = 'mi'; p.tx = -0.16; p.tz = 0.05 * S(t * 3.2); p.ty = 0.3 * S(t * 0.45); p.bouche = S(t * 6.4) > 0.5 ? 'oh' : 'repos'; p.g = [...PEND]; p.d = [...HANCHE]; p.qu = 0.4 * S(t * 1.1); p.px = 0.08; },
    pense(t, p) { p.yeux = 'mi'; p.tx = -0.2; p.tz = 0.1 * S(t * 4); p.bouche = S(t * 8) > 0 ? 'oh' : 'repos'; deux(p, CROISE); p.gx = 0.9 * S(t * 0.7); p.jd = [0.05, 0.25 * bat(t * 4), 0.1, 1]; },
    repondu(t, p) { p.yeux = 'ferme'; p.tx = -0.3; p.ty = 0.5; deux(p, CROISE); p.qu = 0.3 * S(t * 1.5); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.px = 0.25 * S(t * 3); p.dy = 0.1 * bat(t * 3); p.g = [0.8, 0.5 * S(t * 3), 0.5 * S(t * 3), 1]; p.d = [0.8, 0.5 * S(t * 3), -0.5 * S(t * 3), 1]; p.jg = [0, 0, 0.5 * S(t * 3), 1]; p.jd = [0, 0, -0.5 * S(t * 3), 1]; p.tx = -0.15 + 0.1 * S(t * 6); x.une('c', t > 0.2, () => x.dire('cri', 'content')); },
    peine(t, p, x) { p.yeux = 'fache'; p.bouche = 'plat'; p.ry = 1.9 * doux((t - 0.7) / 0.8); p.tx = -0.3; p.ty = -0.5 * doux((t - 1.6) / 0.5); deux(p, CROISE); x.une('c', t > 0.2, () => x.dire('cri', 'triste')); },
    gestes: {
      tic: [2, (k, p, x, s) => { const c = k < 0.5; p.tx = c ? -0.35 * doux(k / 0.4) : 0.3 * cloche((k - 0.5) / 0.5, 0.1, 0.4); p.bouche = c ? (S(s * 16) > 0 ? 'repos' : 'oh') : 'oh'; p.pz = c ? -0.1 : 0.12; x.une('r', k > 0.1, () => x.dire('renifle')); x.une('p', k > 0.5, () => { x.emettre('goutte', 7, { y: x.hauteur * 0.62, z: 0.7, large: 0.08, dir: 1, force: 1.4 }); x.dire('splotch'); }); if (k > 0.75) p.yeux = 'joie'; }],
      bis: [2.6, (k, p, x, s) => { const e = cloche(k); p.bouche = S(s * 8) > 0 ? 'oh' : 'repos'; p.to = 0.12 * S(s * 8) * e; p.tx = -0.25 * e; p.yeux = 'mi'; x.une('m', k > 0.2, () => x.dire('croque')); }],
      salut: [2, (k, p, x) => { const e = cloche(k); p.tx = (-0.35 + 0.5 * bat(k * 6)) * e; p.d = va(p.d, [0.4, -1.2, 0.9, 1], e); p.yeux = 'mi'; x.une('c', k > 0.2, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- Biscotte : tout est une fête, surtout toi
  bichon: {
    voix: { f: 520, w: 'square', v: 'aeae', vit: 1.7, chute: 0.15 }, rythme: 3.6,
    repos(t, p) { p.qu = 1.1 * S(t * 11); p.rz = 0.03 * S(t * 11); p.bouche = 'langue'; p.e = 1 + 0.045 * S(t * 7); p.tz = 0.22 * S(t * 0.9); p.gx = 0.8 * S(t * 1.7); deux(p, [0.3, -0.7, 0.8, 1]); p.dy = 0.04 * bat(t * 5); },
    pense(t, p) { p.tz = 0.45 * Math.sign(S(t * 1.6)); p.or = 0.3 * max(0, S(t * 3)); p.qu = 0.6 * S(t * 7); deux(p, [0.2, -0.8, 1.1, 1]); p.o = 1.15; },
    repondu(t, p) { p.yeux = 'joie'; p.qu = 1.3 * S(t * 15); p.dy = 0.12 * bat(t * 7); deux(p, [0.3, -0.9, 1.2, 1]); p.bouche = 'langue'; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'langue'; const k = (t / 0.5) % 1; p.dy = 0.55 * 4 * k * (1 - k); p.ry = t * 5; p.qu = 1.4 * S(t * 18); deux(p, [1.7, 0.4 * S(t * 12), 0.6, 1.1]); p.or = 0.7 * S(t * 12); x.une('w' + floor(t / 1.2), true, () => x.dire('cri', 'content')); x.une('h' + floor(t / 1.6), true, () => x.emettre('coeur', 2)); },
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'triste'; p.e = 0.8; p.tx = 0.3; p.or = -0.4; p.g = [0.1, -0.6, 2.0, 1.3]; p.d = [0.1, -0.6, 2.0, 1.3]; p.qu = 0.1 * S(t * 2); x.une('c' + floor(t / 2.6), t > 0.3, () => x.dire('cri', 'triste')); x.une('l' + floor(t / 1.5), t > 0.6, () => x.emettre('larme', 2)); },
    gestes: {
      tic: [2.2, (k, p, x, s) => { p.ry = TAU * 2 * doux(k); p.ty = 0.8 * cloche(k); p.qu = 1.2; p.dy = 0.08 * bat(s * 14); p.bouche = 'rire'; x.une('w', k > 0.1, () => x.dire('cri', 'content')); x.une('e', k > 0.93, () => { p.yeux = 'croix'; x.emettre('etoile', 4, { y: x.hauteur }); }); }], // la queue, un jour, il l'attrapera
      bis: [1.8, (k, p, x, s) => { const e = cloche(k); p.tz = 0.5 * e; p.jd = va([0, 0, 0, 1], [1.4, 0.5 + 0.3 * S(s * 34), 0.2, 1.25], e); p.rz = 0.14 * e; p.yeux = 'ferme'; x.une('g', k > 0.2, () => x.dire('tapote')); }],
      salut: [1.4, (k, p, x, s) => { p.bouche = 'langue'; p.qu = 1.3 * S(s * 16); deux(p, [2.1, 0.5 * S(s * 18), 0.5, 1.1]); x.une('b', k > 0.03, () => { x.bondir(0.6, 0.45); x.dire('cri'); }); x.une('b2', k > 0.5, () => { x.bondir(0.4, 0.4); x.dire('cri'); }); }],
    },
  },
  // ---------------------------------------------------------------- Zigzag : par à-coups, colle à tout, se lèche l'œil
  gecko: {
    voix: { f: 480, w: 'square', v: 'ieie', vit: 1.5, chute: 0.2 }, rythme: 4.2,
    repos(t, p) { const q = floor(t * 1.7), a = [0, 0.5, 0.5, -0.6, -0.6, 0][q % 6]; p.ty = a; p.tz = -a * 0.4; p.gx = [0.9, -0.9, 0, 0.6][q % 4]; p.gy = [0, 0.6, -0.4][q % 3]; deux(p, [1.0, 0.7, 0.1, 1]); p.qu = 0.7 * S(t * 1.3); p.e = 1 + 0.02 * S(t * 4); },
    pense(t, p) { const q = floor(t * 2.2); p.g = [2.2, 0.5 + 0.2 * (q % 2), 0.6, 1.1]; p.d = [2.2, 0.7 - 0.2 * (q % 2), 0.6, 1.1]; p.px = 0.1 * (q % 2 ? 1 : -1); p.tx = -0.25; p.gy = 0.9; p.qu = 0.5 * S(t * 3); },
    repondu(t, p) { p.yeux = 'malin'; deux(p, [0.6, -1.0, 0.6, 1]); p.tz = 0.2 * S(t * 2.4); p.qu = 0.9 * S(t * 4); },
    joie(t, p, x) { const q = floor(t * 5); p.yeux = 'joie'; p.bouche = 'rire'; p.g = [q % 2 ? 2.5 : 1.0, 0.4, 0.2, 1.15]; p.d = [q % 2 ? 1.0 : 2.5, 0.4, 0.2, 1.15]; p.jg = [q % 2 ? 0.5 : 0.1, 0, 0, 1]; p.jd = [q % 2 ? 0.1 : 0.5, 0, 0, 1]; p.dy = 0.1 * bat(t * 7.8); p.qu = S(t * 9); x.une('c' + floor(t / 1.5), true, () => x.dire('cri', 'rire')); },
    peine(t, p, x) { p.yeux = 'croix'; p.bouche = 'grimace'; p.rx = -1.35 * doux((t - 0.3) / 0.3); p.pivot = 0.08; deux(p, [1.6, 0.4, 0, 1.15]); p.jg = [0.7, 0, 0, 1]; p.jd = [0.7, 0, 0, 1]; x.une('p', t > 0.55, () => x.dire('splotch')); x.une('c', t > 1, () => x.dire('cri', 'triste')); },
    gestes: {
      tic: [1.8, (k, p, x) => { const e = cloche(k, 0.2, 0.75); p.tz = 0.3 * e; p.bouche = e > 0.4 ? 'langue' : 'repos'; p.gy = 1.0 * e; p.yeux = k > 0.45 && k < 0.7 ? 'ferme' : 'ouvert'; x.une('l', k > 0.25, () => x.dire('lape')); }],
      bis: [2.2, (k, p, x, s) => { const e = cloche(k), q = floor(s * 3.6); p.g = va(p.g, [1.9 + 0.5 * (q % 2), 0.4, 0.9, 1.2], e); p.d = va(p.d, [2.4 - 0.5 * (q % 2), 0.4, 0.9, 1.2], e); p.dy = 0.35 * k * (k < 0.85 ? 1 : 0); x.une('q' + q, k < 0.8, () => x.dire('pop')); x.une('t', k > 0.86, () => x.dire('badaboum')); }],
      salut: [1.4, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [2.2, 0.3 + 0.5 * S(s * 16), 0.4, 1.1], e); p.bouche = 'rire'; x.une('c', k > 0.1, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- Sylvain : noble, vigilant, prêt à détaler
  cerf: {
    voix: { f: 170, w: 'triangle', v: 'oaeo', vit: 0.85, chute: -0.08 }, rythme: 7,
    repos(t, p) { p.tx = -0.1; p.e = 1.03 + 0.015 * S(t * 1.5); const q = floor(t / 2.2); p.ty = [0, 0.45, 0, -0.5][q % 4]; p.or = [0.35 * max(0, S(t * 5)) * (q % 2), 0.35 * max(0, S(t * 4 + 1)) * ((q + 1) % 2)]; p.g = [0.25, -0.2, 0, 1]; p.d = [0.4, -1.3, 0.7, 1]; },
    pense(t, p, x) { p.tx = 0.1 * S(t * 0.9); p.g = [...MENTON]; p.jd = [0, -0.5 * bat(t * 2.2), 0.3 * bat(t * 2.2), 1]; p.or = [0.4 * S(t * 3), -0.4 * S(t * 3)]; x.une('r' + floor(t / 5), t > 2, () => x.dire('renifle')); },
    repondu(t, p) { p.tx = -0.22; p.yeux = 'ferme'; p.e = 1.06; p.d = [0.4, -1.3, 0.7, 1]; p.g = [0.3, -0.2, -0.2, 1]; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const k = (t / 0.7) % 1; p.dy = 0.7 * 4 * k * (1 - k); p.rx = 0.25 * C(k * PI); p.jg = [0.1, -1.0 * S(k * PI), 0.6 * S(k * PI), 1]; p.jd = [0.1, -1.0 * S(k * PI), -0.4 * S(k * PI), 1]; deux(p, [0.6, -1.2, 0.9 + 0.3 * S(k * PI), 1.05]); x.une('g' + floor(t / 0.7), true, () => x.dire('galop')); x.une('c', t > 0.2, () => x.dire('cri', 'content')); },
    peine(t, p, x) { p.yeux = 'triste'; p.tx = 0.45 * doux(t); p.or = -0.5; deux(p, PEND); p.jd = [0, 0.2 * S(t * 2.4), 0.25, 1]; x.une('c', t > 0.6, () => x.dire('cri', 'triste')); },
    gestes: {
      tic: [2.4, (k, p, x) => { const f = k > 0.12 && k < 0.72; if (f) { p.ty = 0.6; p.tx = -0.25; p.o = 1.3; p.e = 1.08; p.or = 0.5; p.g = [0.3, 0, 0, 1]; p.d = [0.3, 0, 0, 1]; p.gx = 1; } x.une('h', f, () => x.emettre('hop', 1, { y: x.hauteur + 0.3 })); if (k > 0.72) p.yeux = 'mi'; x.une('s', k > 0.75, () => x.dire('soupir')); }], // une brindille a craqué
      bis: [2, (k, p, x, s) => { const e = cloche(k); p.jd = va([0, 0, 0, 1], [0, -0.7 * bat(s * 7), 0.6 * S(s * 7), 1], e); p.tx = 0.35 * e; p.yeux = 'fache'; x.une('r', k > 0.2, () => x.dire('renifle')); x.une('f', k > 0.35, () => x.emettre('fumee', 3, { y: 0.1 })); }],
      salut: [2.2, (k, p, x) => { const e = cloche(k, 0.28, 0.72); p.pz = 0.55 * e; p.tx = 0.2 * e; p.g = va(p.g, [1.3, 0.3, -0.4, 1.1], e); p.d = va(p.d, [0.3, -1.5, 0.8, 1], e); p.jg = [0.05, 0, 0.5 * e, 1]; x.une('c', k > 0.3, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- Hurlu : renifle, trotte, chante faux à la lune
  loup: {
    voix: { f: 150, w: 'sawtooth', v: 'aouo', vit: 0.9, grave: true, chute: 0.1 }, rythme: 5.5,
    repos(t, p) { p.pz = 0.08; p.ty = 0.5 * S(t * 0.6); p.tx = 0.08; p.or = [0.2 * S(t * 2.3), 0.2 * S(t * 2.9)]; deux(p, [0.4, -0.35, 0.1, 1]); p.qu = 0.5 * S(t * 1.9); p.e = 1 + 0.025 * S(t * 2.2); p.px = 0.08 * S(t * 0.8); },
    pense(t, p, x) { p.tx = 0.2 + 0.05 * S(t * 14); p.ty = 0.6 * S(t * 1.1); p.pz = 0.22; p.yeux = 'fache'; p.d = [...MENTON]; p.g = [0.4, -0.4, 0, 1]; p.qu = 0.4 * S(t * 3); x.une('r' + floor(t / 3.2), t > 0.8, () => x.dire('renifle')); },
    repondu(t, p) { p.yeux = 'malin'; deux(p, CROISE); p.tx = -0.1; p.qu = 0.7 * S(t * 5); },
    joie(t, p, x) { p.yeux = t < 1.6 ? 'ferme' : 'joie'; p.bouche = t < 1.6 ? 'oh' : 'rire'; const h = cloche(t / 1.7, 0.2, 0.85); p.tx = -0.75 * h; p.pz = -0.15 * h; deux(p, va([1.8 + 0.6 * S(t * 7), 0.4, 0.2, 1.1], [0.7, -0.3, -0.5, 1], h)); if (t > 1.7) { p.dy = 0.16 * bat(t * 7); p.ry = 0.5 * S(t * 3.5); } p.qu = S(t * 8); x.une('h', t > 0.1, () => x.dire('cri', 'content')); },
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'triste'; p.or = -0.6; p.tx = 0.35; deux(p, [0.15, -0.3, 0.6, 1.1]); p.qu = -0.2; p.e = 0.93; x.une('c', t > 0.4, () => x.dire('cri', 'triste')); },
    gestes: {
      tic: [3.2, (k, p, x) => { const e = cloche(k, 0.2, 0.82); p.tx = -0.8 * e; p.bouche = e > 0.5 ? 'oh' : 'repos'; p.yeux = 'ferme'; p.pz = -0.2 * e; p.or = -0.4 * e; deux(p, va(p.g, [0.7, -0.4, -0.6, 1], e)); x.une('h', k > 0.12, () => x.dire('cri')); x.une('n', k > 0.4, () => x.emettre('note', 3, { y: x.hauteur })); }],
      bis: [2.1, (k, p, x, s) => { const e = cloche(k); p.pz = 0.5 * e; p.tx = (0.3 + 0.07 * S(s * 26)) * e; p.ty = 0.6 * S(s * 3) * e; x.une('r', k > 0.15, () => x.dire('renifle')); x.une('r2', k > 0.55, () => x.dire('renifle')); }],
      salut: [1.8, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [2.0, 0.4 + 0.3 * S(s * 11), 0.3, 1.05], e); p.yeux = 'malin'; p.qu = S(s * 9); x.une('c', k > 0.15, () => x.dire('cri', 'content')); }],
    },
  },
  // ---------------------------------------------------------------- Tempête : large, lente, puis d'un coup énorme
  orque: {
    voix: { f: 110, w: 'triangle', v: 'ouao', vit: 0.7, grave: true, chute: 0.15 }, rythme: 6.5,
    repos(t, p) { p.e = 1.04 + 0.025 * S(t * 1.3); p.rz = 0.05 * S(t * 0.9); deux(p, [0.6 + 0.12 * S(t * 1.3), 0.2, 0, 1]); p.qu = 0.5 * S(t * 1.2); p.ty = 0.25 * S(t * 0.5); },
    pense(t, p) { p.rz = 0.1 * S(t * 1.2); p.dx = 0.12 * S(t * 1.2); p.g = [...HANCHE]; p.d = [...MENTON]; p.yeux = 'malin'; p.qu = 0.7 * S(t * 1.8); },
    repondu(t, p) { p.yeux = 'malin'; deux(p, CROISE); p.e = 1.08 + 0.02 * S(t * 2); p.tx = -0.1; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const T = t % 1.5, k = min(1, T / 0.95); p.dy = 1.1 * 4 * k * (1 - k); p.rx = -0.6 * S(k * TAU); p.e = T > 0.95 ? 1 - 0.3 * cloche((T - 0.95) / 0.5, 0.15, 0.5) : 1.1; deux(p, [1.6, 0.4, -0.2, 1.2]); x.une('s' + floor(t / 1.5), T > 0.95, () => { x.emettre('goutte', 10, { y: 0.15, large: 0.6, force: 1.6 }); x.dire('plouf'); }); x.une('c', t > 0.1, () => x.dire('cri', 'content')); },
    peine(t, p, x) { p.yeux = 'fache'; p.bouche = 'plat'; p.e = 0.82; p.ry = 0.5 * S(t * 0.8); deux(p, [0.9, 0.8, 0, 1]); x.une('c', t > 0.4, () => x.dire('cri', 'triste')); x.une('b', t > 0.9, () => x.emettre('bulle', 4)); },
    gestes: {
      tic: [2, (k, p, x) => { p.ry = TAU * doux(k); p.dy = 0.7 * 4 * k * (1 - k); p.rz = 0.3 * S(k * TAU); deux(p, [1.5, 0.3, 0, 1.15]); x.une('c', k > 0.05, () => x.dire('cri')); x.une('s', k > 0.93, () => { x.emettre('goutte', 9, { y: 0.15, large: 0.5, force: 1.4 }); x.dire('plouf'); }); }],
      bis: [1.8, (k, p, x, s) => { const e = cloche(k), f = S(s * 13); p.g = va(p.g, [0.4, -0.7, 1.5 + 0.25 * f, 1.1], e); p.d = va(p.d, [0.4, -0.7, 1.5 - 0.25 * f, 1.1], e); p.yeux = 'joie'; [0.2, 0.4, 0.6].forEach((q) => x.une('t' + q, k > q, () => x.dire('clac'))); }],
      salut: [1.8, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [2.2, 0.3 + 0.25 * S(s * 8), 0.1, 1.15], e); p.rz = -0.1 * e; x.une('c', k > 0.15, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- Écume : saltos, clins d'œil, ricanements
  dauphin: {
    voix: { f: 700, w: 'sine', v: 'ieie', vit: 1.9, chute: 0.3 }, rythme: 4.2,
    repos(t, p) { p.dy = 0.1 + 0.07 * S(t * 2.4); p.rz = 0.1 * S(t * 1.6); p.tx = 0.08 * S(t * 2.4 + 1); deux(p, [0.8 + 0.25 * S(t * 2.4), 0.2, 0.1, 1]); p.qu = 0.8 * S(t * 2.8); p.ty = 0.3 * S(t * 0.9); },
    pense(t, p, x) { p.tz = 0.3 * S(t * 1.8); p.dy = 0.08 + 0.05 * S(t * 3); p.g = [...MENTON]; p.gy = 0.6; p.qu = S(t * 4); x.une('k' + floor(t / 2.8), t > 0.8, () => x.dire('clic')); },
    repondu(t, p) { p.yeux = 'joie'; p.dy = 0.14 * bat(t * 6); deux(p, [0.4, -0.7, 1.4 + 0.25 * S(t * 12), 1.1]); p.qu = S(t * 8); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const q = floor(t / 0.85), k = (t / 0.85) % 1; p.dy = 1.15 * 4 * k * (1 - k); p.rx = (q % 2 ? 1 : -1) * TAU * doux(k); p.pivot = 0.5; deux(p, [1.7, 0.3, 0, 1.2]); x.une('s' + q, true, () => { x.emettre('goutte', 7, { y: 0.15, large: 0.4, force: 1.3 }); x.dire('plouf'); }); x.une('c', t > 0.1, () => x.dire('cri', 'rire')); },
    peine(t, p, x) { p.yeux = 'triste'; p.dy = 0.02; p.rz = 0.35 * doux(t); p.tx = 0.2; deux(p, [0.3, 0.3, 0.2, 1]); p.qu = 0.2 * S(t * 2); x.une('c', t > 0.3, () => x.dire('cri', 'triste')); x.une('b' + floor(t / 1.4), true, () => x.emettre('bulle', 2)); },
    gestes: {
      tic: [1.3, (k, p, x) => { p.dy = 1.0 * 4 * k * (1 - k); p.rx = -TAU * doux(k); p.pivot = 0.5; p.bouche = 'rire'; deux(p, [1.5, 0.3, 0, 1.1]); x.une('c', k > 0.05, () => x.dire('cri', 'rire')); x.une('s', k > 0.9, () => { x.emettre('goutte', 7, { y: 0.15, large: 0.4 }); x.dire('plouf'); }); }],
      bis: [1.7, (k, p, x, s) => { const e = cloche(k); p.tx = (-0.2 + 0.14 * S(s * 18)) * e; p.bouche = S(s * 18) > 0 ? 'rire' : 'oh'; p.yeux = 'malin'; x.une('c', k > 0.1, () => x.dire('cri')); }],
      salut: [1.7, (k, p, x, s) => { const e = cloche(k); p.dy = 0.35 * e; p.ry = 0.5 * S(s * 7) * e; p.g = va(p.g, [2.1, 0.5 * S(s * 14), 0.1, 1.1], e); p.d = va(p.d, [0.9, 0.2, 0, 1], e); p.yeux = 'joie'; x.une('c', k > 0.1, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- Berthe : immense, tendre, fredonne
  baleine: {
    voix: { f: 85, w: 'sine', v: 'ouoo', vit: 0.5, grave: true, vib: 0.03, chute: 0.25 }, rythme: 8,
    repos(t, p) { p.dy = 0.05 + 0.05 * S(t * 0.9); p.e = 1 + 0.03 * S(t * 0.9); p.rz = 0.04 * S(t * 0.6); deux(p, [0.9 + 0.2 * S(t * 0.9), 0.2, 0, 1]); p.qu = 0.6 * S(t * 0.9); p.yeux = t % 7 > 5 ? 'mi' : 'ouvert'; p.ai = 0.2; },
    pense(t, p, x) { p.yeux = 'mi'; p.gy = 0.8; p.rz = 0.07 * S(t * 0.8); p.e = 1.03 + 0.04 * S(t * 1.1); p.g = [0.7, 0.2 * S(t), 0.2, 1]; p.d = [...MENTON]; x.une('n' + floor(t / 5), t > 1.5, () => x.emettre('note', 2, { y: x.hauteur })); },
    repondu(t, p, x) { p.yeux = 'ferme'; p.dy = 0.06 * S(t); p.e = 1.04 + 0.03 * S(t); deux(p, [0.8, 0.1, 0.2, 1]); x.une('b' + floor(t / 2), true, () => x.emettre('bulle', 2)); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.ai = 1; p.dy = 0.25 * bat(t * 2.6); p.e = 1 + 0.09 * S(t * 5.2); p.rz = 0.14 * S(t * 2.6); deux(p, [1.7 + 0.6 * S(t * 2.6), 0.3, 0, 1.15]); x.une('c', t > 0.1, () => x.dire('cri', 'content')); x.une('g' + floor(t / 1), true, () => x.emettre('goutte', 6, { y: x.hauteur + 0.3, large: 0.2, force: 1.6 })); },
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'triste'; p.ai = -0.5; p.e = 0.86 - 0.02 * S(t * 2); deux(p, [0.4, 0.2, 0.3, 1]); x.une('c', t > 0.3, () => x.dire('cri', 'triste')); x.une('l' + floor(t / 1.2), t > 0.4, () => x.emettre('larme', 3)); },
    gestes: {
      tic: [2.4, (k, p, x) => { const c = k < 0.4, e = doux(k / 0.4); p.e = c ? 1 + 0.16 * e : 1 - 0.1 * cloche((k - 0.4) / 0.6, 0.1, 0.5); p.ai = c ? -0.6 : 1.6 * cloche((k - 0.4) / 0.6, 0.08, 0.6); p.b = c ? 1.3 : 1; p.yeux = c ? 'ferme' : 'joie'; x.une('i', k > 0.05, () => x.dire('inspire')); x.une('p', k > 0.42, () => { x.dire('pschit'); x.emettre('goutte', 14, { y: x.hauteur + 0.2, large: 0.15, force: 2.4 }); }); }],
      bis: [3.4, (k, p, x) => { const e = cloche(k); p.yeux = 'ferme'; p.bouche = e > 0.5 ? 'oh' : 'repos'; p.rz = 0.12 * S(k * 9) * e; p.d = va(p.d, [0.5, -1.2, 0.9, 1], e); x.une('c', k > 0.1, () => x.dire('cri')); [0.2, 0.5].forEach((q) => x.une('n' + q, k > q, () => x.emettre('note', 3, { y: x.hauteur }))); }],
      salut: [2.4, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [2.1, 0.3 * S(s * 5), 0.1, 1.1], e); p.yeux = 'joie'; p.rz = -0.08 * e; x.une('c', k > 0.15, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- Bubulle : découvre tout, oublie tout
  poisson: {
    voix: { f: 600, w: 'sine', v: 'ooio', vit: 1.2, chute: 0.25 }, rythme: 3.8,
    repos(t, p, x) { p.dy = 0.12 + 0.05 * S(t * 2); p.ry = 0.5 * S(t * 0.7); p.o = 1.12; p.bouche = S(t * 4) > 0 ? 'oh' : 'repos'; deux(p, [1.0 + 0.35 * S(t * 9), 0.2, 0, 1]); p.qu = S(t * 5); p.gx = S(t * 1.1); x.une('b' + floor(t / 3), t > 1, () => x.emettre('bulle', 1)); },
    pense(t, p, x) { const q = floor(t / 3); p.dy = 0.12 + 0.04 * S(t * 3); p.gy = 0.7; p.g = [...MENTON]; p.d = [0.8 + 0.2 * S(t * 9), 0.2, 0, 1]; if (t % 3 > 2.3) { p.o = 1.35; p.tz = 0.3; p.bouche = 'oh'; } p.qu = S(t * 5); x.une('h' + q, t % 3 > 2.3, () => x.emettre('hein', 1, { y: x.hauteur + 0.2 })); },
    repondu(t, p) { p.ry = 0.7 * S(t * 1.3); p.dy = 0.14; deux(p, [1 + 0.3 * S(t * 10), 0.2, 0, 1]); p.qu = S(t * 6); p.gy = -0.3; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.dy = 0.4 + 0.22 * S(t * 4); p.ry = t * 4; p.rz = 0.25 * S(t * 4); deux(p, [1.6 + 0.6 * S(t * 18), 0.2, 0, 1.2]); p.qu = 1.2 * S(t * 12); x.une('b' + floor(t / 0.8), true, () => { x.emettre('bulle', 4); x.dire('glou'); }); x.une('c', t > 0.1, () => x.dire('cri', 'content')); },
    peine(t, p, x) { const o = t > 2; p.yeux = o ? 'ouvert' : 'triste'; p.bouche = o ? 'repos' : 'triste'; p.dy = o ? 0.12 : 0.04; p.rz = o ? 0 : 0.5 * doux(t); deux(p, [0.7, 0.2 * S(t * 4), 0, 1]); p.qu = 0.4 * S(t * 3); x.une('c', t > 0.3, () => x.dire('cri', 'triste')); x.une('h', o, () => x.emettre('hein', 1, { y: x.hauteur + 0.2 })); }, // triste deux secondes, puis il a oublié pourquoi
    gestes: {
      tic: [2.6, (k, p, x) => { if (k < 0.4) { p.pz = 0.15; p.d = va(p.d, [0.3, -0.4, 1.7, 1.1], cloche(k / 0.4)); p.bouche = 'parle'; } else if (k < 0.78) { p.o = 1.35; p.bouche = 'oh'; p.tz = 0.35; p.ty = 0.2; } else p.ry = 0.6 * S((k - 0.78) * 20); x.une('p', k > 0.08, () => x.dire('parle', 3)); x.une('h', k > 0.42, () => { x.emettre('hein', 1, { y: x.hauteur + 0.2 }); x.dire('oh'); }); }],
      bis: [1.8, (k, p, x, s) => { const e = cloche(k); p.b = 1 + 0.4 * e; p.bouche = 'oh'; p.e = 1 + 0.08 * S(s * 9) * e; [0.15, 0.35, 0.55].forEach((q) => x.une('b' + q, k > q, () => { x.emettre('bulle', 3, { y: x.hauteur * 0.5, z: 0.6 }); x.dire('pop'); })); }],
      salut: [2.2, (k, p, x, s) => { const e = cloche((k * 2) % 1); p.g = va(p.g, [2.0, 0.5 * S(s * 16), 0.1, 1.1], e); p.yeux = 'joie'; x.une('a', k > 0.08, () => x.dire('cri')); x.une('b', k > 0.56, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- Rex : terreur du crétacé, bras de poupée
  trex: {
    voix: { f: 80, w: 'sawtooth', v: 'aoae', vit: 0.8, grave: true, chute: -0.2 }, rythme: 5.5,
    repos(t, p) { p.pz = 0.14; p.tx = -0.12; p.e = 1.02 + 0.03 * S(t * 1.8); deux(p, [0.3, -0.5, 1.1 + 0.15 * S(t * 3), 1]); p.qu = 0.6 * S(t * 1.2); p.ty = 0.4 * S(t * 0.7); p.jg = [0, -0.12 * bat(t * 0.9), 0.1 * bat(t * 0.9), 1]; },
    pense(t, p) { p.d = [0.0, -0.8, 1.9, 1.35]; p.tx = 0.22 + 0.05 * S(t * 3); p.g = [0.3, -0.5, 1.2, 1]; p.yeux = 'fache'; p.gy = -0.6; p.qu = 0.6 * S(t * 2); }, // il cherche son menton, trop loin
    repondu(t, p) { p.yeux = 'malin'; deux(p, [0.2, -0.9, 1.2, 1]); p.tx = -0.2; p.qu = 0.7 * S(t * 2.6); p.e = 1.05; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const k = (t / 0.55) % 1; p.dy = 0.22 * 4 * k * (1 - k); p.rz = 0.14 * S(t * 5.7); p.g = [0.4, -0.5, 1.4 + 0.6 * S(t * 22), 1.1]; p.d = [0.4, -0.5, 1.4 - 0.6 * S(t * 22), 1.1]; p.qu = S(t * 5.7); p.tx = -0.25; x.une('r', t > 0.05, () => x.dire('cri', 'content')); x.une('b' + floor(t / 0.55), true, () => { x.dire('boum'); x.emettre('fumee', 2, { y: 0.1, large: 0.5 }); }); },
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'triste'; p.tx = 0.3; p.pz = 0.3; deux(p, [0.1, -0.9, 1.9, 1.35]); p.dx = 0.015 * S(t * 16); p.qu = 0.1 * S(t); x.une('c', t > 0.3, () => x.dire('cri', 'triste')); x.une('l' + floor(t / 1.2), true, () => x.emettre('larme', 3)); }, // les mains n'arrivent pas jusqu'aux yeux
    gestes: {
      tic: [2.6, (k, p, x, s) => { const e = cloche(k); const f = S(s * 12); p.g = va(p.g, [-0.1, -0.8, 1.5, 1.1 + 0.25 * f], e); p.d = va(p.d, [-0.1, -0.8, 1.5, 1.1 + 0.25 * f], e); p.pz = 0.25 * e; p.yeux = k < 0.7 ? 'fache' : 'triste'; p.bouche = k < 0.7 ? 'grimace' : 'plat'; p.gy = -0.8; x.une('g', k > 0.2, () => x.dire('grommelle')); x.une('s', k > 0.72, () => x.dire('soupir')); }], // applaudir : presque
      bis: [2.3, (k, p, x, s) => { const e = cloche(k, 0.15, 0.75); p.tx = -0.45 * e; p.pz = 0.3 * e; p.bouche = 'rire'; p.yeux = 'fache'; p.dx = 0.02 * S(s * 50) * e; p.e = 1 + 0.12 * e; deux(p, va(p.g, [0.9, -0.3, 0.9, 1.2], e)); x.une('r', k > 0.1, () => x.dire('cri')); }],
      salut: [1.8, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [1.4, 0.6 + 0.6 * S(s * 18), 0.6, 1.2], e); p.rz = 0.1 * e; p.yeux = 'joie'; x.une('c', k > 0.15, () => x.dire('cri', 'content')); }],
    },
  },
  // ---------------------------------------------------------------- Trixie : fonce, s'excuse, refonce
  tricera: {
    voix: { f: 125, w: 'sawtooth', v: 'eaoe', vit: 1.0, grave: true, chute: -0.1 }, rythme: 5,
    repos(t, p) { p.tx = 0.14 + 0.03 * S(t * 2); p.pz = 0.08; deux(p, [0.45, -0.5, 0.2, 1]); p.jd = [0, -0.3 * max(0, S(t * 2.4)), 0.35 * max(0, S(t * 2.4)), 1]; p.qu = 0.5 * S(t * 1.8); p.e = 1 + 0.03 * S(t * 2.4); },
    pense(t, p, x) { p.tx = 0.35; p.pz = 0.2; p.jd = [0, -0.5 * bat(t * 4), 0.6 * S(t * 4), 1]; deux(p, [0.5, -0.8, 0.4, 1]); p.yeux = 'fache'; p.qu = 0.8 * S(t * 4); x.une('f' + floor(t / 2.6), t > 0.6, () => { x.emettre('fumee', 2, { y: 0.1 }); }); },
    repondu(t, p) { p.yeux = 'joie'; p.dy = 0.05 * bat(t * 6); deux(p, HANCHE); p.qu = S(t * 5); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.tx = 0.4 * S(t * 8); p.px = 0.18 * S(t * 4); p.dy = 0.14 * bat(t * 8); deux(p, [1.9, 0.4 * S(t * 8), 0.2, 1.1]); p.qu = S(t * 8); x.une('c', t > 0.1, () => x.dire('cri', 'content')); x.une('e' + floor(t / 1.3), true, () => x.emettre('etoile', 3)); },
    peine(t, p, x) { p.yeux = t < 0.8 ? 'croix' : 'triste'; p.bouche = 'grimace'; p.tz = 0.2 * S(t * 10) * (1 - doux(t / 1.5)); p.d = [0.2, -1.9, 1.3, 1.2]; p.g = [...PEND]; p.e = 0.88; x.une('b', t > 0.02, () => { x.dire('badaboum'); x.emettre('etoile', 5, { y: x.hauteur }); }); x.une('c', t > 0.9, () => x.dire('cri', 'triste')); },
    gestes: {
      tic: [2.2, (k, p, x, s) => { const a = k < 0.4, e = doux(k / 0.35); if (a) { p.pz = 0.3 * e; p.tx = 0.4 * e; p.jd = [0, -0.6 * bat(s * 9), 0.7 * S(s * 9), 1]; p.yeux = 'fache'; } else { const c = cloche((k - 0.4) / 0.6, 0.12, 0.55); p.pz = 0.45 * c; p.tx = 0.2 * c; p.e = 1 - 0.15 * c; p.jg = [0, 0, 0.7 * S(s * 22) * c, 1]; p.jd = [0, 0, -0.7 * S(s * 22) * c, 1]; p.dy = 0.05 * bat(s * 22) * c; } x.une('r', k > 0.05, () => x.dire('renifle')); x.une('g', k > 0.42, () => { x.dire('galop'); x.dire('cri'); x.emettre('fumee', 5, { y: 0.1 }); }); }],
      bis: [1.7, (k, p, x, s) => { const e = cloche(k); p.to = 0.5 * S(s * 18) * e; p.tz = 0.25 * S(s * 18) * e; p.yeux = 'ferme'; x.une('t', k > 0.15, () => x.dire('grogne')); }],
      salut: [1.6, (k, p, x) => { const e = cloche(k, 0.25, 0.6); p.tx = 0.55 * e; p.pz = 0.25 * e; p.d = va(p.d, [2.0, 0.5, 0.2, 1.05], e); p.yeux = 'joie'; x.une('c', k > 0.12, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- Gratte-Ciel : là-haut, l'air est calme
  diplo: {
    voix: { f: 95, w: 'triangle', v: 'ooau', vit: 0.6, grave: true, vib: 0.02, chute: 0.1 }, rythme: 8,
    repos(t, p) { p.tz = 0.2 * S(t * 0.7); p.ty = 0.5 * S(t * 0.4); p.tx = 0.05 * S(t * 0.9); p.pz = 0.02; p.px = -0.06 * S(t * 0.7); deux(p, [0.45, 0.15, 0, 1]); p.qu = 0.8 * S(t * 0.8); p.gy = 0.4; },
    pense(t, p) { p.tz = 0.3 * S(t * 0.6); p.tx = -0.2; p.gy = 0.9; p.g = [0.3, -1.2, 0.8, 1.1]; p.qu = 0.7 * S(t); p.dy = 0.02 * bat(t); p.yeux = t % 6 > 4.8 ? 'mi' : 'ouvert'; },
    repondu(t, p) { p.yeux = 'mi'; p.tz = 0.25 * S(t * 0.8); deux(p, [0.3, -0.8, 0.5, 1]); p.tx = -0.1; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.tz = 0.5 * S(t * 3); p.px = -0.2 * S(t * 3); p.to = 0.3 * S(t * 3); p.dy = 0.08 * bat(t * 3); deux(p, [1.5 + 0.4 * S(t * 3), 0.4, 0, 1.1]); p.qu = 1.2 * S(t * 3); x.une('c', t > 0.2, () => x.dire('cri', 'content')); x.une('n' + floor(t / 1.3), true, () => x.emettre('note', 3, { y: x.hauteur })); },
    peine(t, p, x) { p.yeux = 'triste'; p.tx = 0.6 * doux(t / 1.4); p.pz = 0.35 * doux(t / 1.4); p.tz = 0.1 * S(t * 1.2); deux(p, PEND); p.qu = 0.1 * S(t); x.une('c', t > 0.5, () => x.dire('cri', 'triste')); },
    gestes: {
      tic: [3, (k, p, x) => { const e = cloche(k, 0.25, 0.75); p.e = 1 + 0.18 * e; p.ty = 0.9 * S(k * 7) * e; p.d = va(p.d, [2.0, -2.1, 0.5, 1.1], e); p.tx = -0.1 * e; p.gx = S(k * 7); x.une('w', k > 0.3, () => x.dire('oh')); }],
      bis: [2.6, (k, p, x, s) => { const e = cloche(k); p.tx = -0.4 * e; p.gy = 1; p.bouche = S(s * 9) > 0 ? 'oh' : 'repos'; x.une('n', k > 0.15, () => x.emettre('fumee', 3, { y: x.hauteur, z: 0.3 })); x.une('c', k > 0.3, () => x.dire('croque')); }], // un petit nuage, pour la faim
      salut: [2.4, (k, p, x) => { const e = cloche(k, 0.3, 0.7); p.pz = 0.5 * e; p.tx = 0.25 * e; p.tz = 0.2 * S(k * 12) * e; p.g = va(p.g, [1.6, 0.4, 0, 1], e); p.yeux = 'joie'; x.une('c', k > 0.25, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- Plaquette : comprend tout, avec un temps de retard
  stego: {
    voix: { f: 140, w: 'triangle', v: 'eoeo', vit: 0.6, chute: -0.05 }, rythme: 8,
    repos(t, p) { p.e = 1 + 0.02 * S(t * 1.2); p.tx = 0.1; p.ty = 0.25 * S(t * 0.4); deux(p, [0.4, -0.3, 0.2, 1]); p.qu = 0.6 * S(t * 0.9); p.yeux = t % 5 > 4.4 ? 'ferme' : 'ouvert'; p.gx = 0.5 * S(t * 0.4 - 1); },
    pense(t, p, x) { p.g = [0.2, -0.8, 1.7 + 0.05 * S(t * 2), 1.25]; p.tz = 0.18; p.gy = 0.6; p.yeux = t % 4 > 3.3 ? 'ferme' : 'ouvert'; p.qu = 0.3 * S(t); x.une('h' + floor(t / 6), t > 2.5, () => x.emettre('hein', 1, { y: x.hauteur + 0.1 })); },
    repondu(t, p) { if (t < 1.4) { p.tz = 0.18; p.gy = 0.6; } else { p.yeux = 'joie'; p.dy = 0.05 * bat(t * 4); } deux(p, [0.5, -0.7, 0.6, 1]); p.qu = t < 1.4 ? 0 : S(t * 4); },
    joie(t, p, x) { const r = t > 1; p.yeux = r ? 'joie' : 'ouvert'; p.bouche = r ? 'rire' : 'repos'; if (r) { p.dy = 0.16 * bat(t * 5); p.px = 0.18 * S(t * 5); deux(p, [2.1, 0.4 * S(t * 5), 0.1, 1.1]); p.qu = S(t * 5); } else { p.tz = 0.25; p.g = [...MENTON]; } x.une('h', t > 0.1, () => x.emettre('hein', 1, { y: x.hauteur + 0.1 })); x.une('c', r, () => { x.emettre('hop', 1, { y: x.hauteur + 0.1 }); x.dire('cri', 'content'); }); }, // une seconde, elle arrive
    peine(t, p, x) { const r = t > 1.1; p.yeux = r ? 'triste' : 'joie'; p.bouche = r ? 'triste' : 'rire'; deux(p, r ? [0.3, 0.2, 0.2, 1.05] : [1.8, 0.4, 0, 1]); p.tx = r ? 0.3 : 0; p.e = r ? 0.9 : 1; x.une('c', r, () => x.dire('cri', 'triste')); },
    gestes: {
      tic: [3, (k, p, x) => { if (k < 0.55) { p.tz = 0.2 * doux(k * 4); p.gy = 0.5; } else { const e = cloche((k - 0.55) / 0.45, 0.12, 0.7); p.o = 1 + 0.3 * e; p.bouche = 'oh'; p.dy = 0.12 * e; p.g = va(p.g, [2.3, 0.2, 0.3, 1.1], e); } x.une('a', k > 0.56, () => { x.emettre('hop', 1, { y: x.hauteur + 0.1 }); x.dire('oh'); }); x.une('b', k > 0.75, () => x.dire('parle', 3)); }],
      bis: [1.9, (k, p, x, s) => { const e = cloche(k); p.to = 0.5 * S(s * 20) * e; p.yeux = 'ferme'; p.qu = 1.2 * S(s * 20) * e; x.une('m', k > 0.15, () => x.dire('maracas')); }],
      salut: [2.6, (k, p, x, s) => { const e = cloche((k - 0.35) / 0.65); p.d = va(p.d, [2.0, 0.4 * S(s * 8), 0.2, 1.05], e); if (e > 0.3) p.yeux = 'joie'; x.une('c', k > 0.42, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- Rase-Mottes : décolle d'abord, réfléchit après
  ptero: {
    voix: { f: 380, w: 'sawtooth', v: 'aiai', vit: 1.4, chute: -0.3 }, rythme: 4.2,
    repos(t, p) { p.dy = 0.22 + 0.09 * S(t * 3); p.ai = 0.35 + 0.25 * S(t * 3); p.rz = 0.12 * S(t * 1.3); deux(p, [0.6, -0.3, -0.3, 1]); p.jg = [0.1, 0.4, -0.3, 1]; p.jd = [0.1, 0.4, -0.3, 1]; p.ty = 0.4 * S(t * 1.1); },
    pense(t, p) { p.dy = 0.3 + 0.07 * S(t * 4); p.ai = 0.6; p.dx = 0.18 * S(t * 1.6); p.rz = -0.2 * C(t * 1.6); p.g = [...MENTON]; p.yeux = 'malin'; p.jg = [0.1, 0.4, -0.3, 1]; p.jd = [0.1, 0.6, -0.3, 1]; },
    repondu(t, p) { p.dy = 0.05; p.yeux = 'malin'; deux(p, HANCHE); p.ai = 0.15; p.tx = -0.15; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const k = (t / 1.3) % 1; p.ai = 1; p.dy = 0.5 + 0.35 * S(k * TAU); p.dx = 0.4 * S(k * TAU); p.rz = -TAU * doux(k); p.pivot = 0.5; deux(p, [1.6, 0.2, 0, 1.1]); x.une('c' + floor(t / 2.4), true, () => x.dire('cri', 'content')); },
    peine(t, p, x) { const c = t < 0.6; p.yeux = 'croix'; p.bouche = 'grimace'; p.dy = c ? 0.6 * (1 - (t / 0.6) ** 2) : 0; p.pz = c ? 0.4 : 0.9; p.pivot = 0.1; p.e = c ? 1 : 0.8; deux(p, [1.7, 0.3, 0, 1.1]); p.ai = c ? 1 : 0.05; x.une('c', true, () => x.dire('cri', 'surpris')); x.une('b', !c, () => { x.dire('badaboum'); x.emettre('etoile', 6, { y: 0.6 }); }); },
    gestes: {
      tic: [2, (k, p, x) => { p.ai = 1; p.dy = 0.9 * 4 * k * (1 - k); p.rx = -TAU * doux((k - 0.1) / 0.8); p.pivot = 0.5; p.o = 1.2; p.bouche = 'oh'; deux(p, [1.7, 0.2, 0, 1.1]); x.une('c', k > 0.04, () => x.dire('cri')); x.une('s', k > 0.92, () => x.emettre('fumee', 4, { y: 0.1 })); }],
      bis: [1.5, (k, p, x, s) => { const e = cloche(k); p.tx = -0.25 * e; p.to = 0.25 * S(s * 20) * e; p.bouche = S(s * 20) > 0 ? 'rire' : 'repos'; [0.2, 0.38, 0.56].forEach((q) => x.une('t' + q, k > q, () => x.dire('clac'))); }],
      salut: [1.8, (k, p, x, s) => { p.dy = 0.8 * (1 - doux(k / 0.35)); p.ai = k < 0.4 ? 1 : 0.2; const e = cloche((k - 0.35) / 0.65); p.g = va(p.g, [2.1, 0.5 * S(s * 14), 0.2, 1.05], e); p.yeux = 'malin'; x.une('c', k > 0.05, () => x.dire('cri')); x.une('f', k > 0.34, () => x.emettre('fumee', 4, { y: 0.1 })); }],
    },
  },
  // ---------------------------------------------------------------- Rata : pogo, doigts en cornes, cœur tendre
  punk: {
    voix: { f: 300, w: 'square', v: 'eaoa', vit: 1.5, nez: true, chute: -0.2 }, rythme: 4,
    repos(t, p) { p.tx = 0.1 * bat(t * 4.4); p.px = 0.12; p.jd = [0.18, 0.1 * bat(t * 4.4), 0.15, 1]; p.g = [...HANCHE]; p.d = [0.3, -0.2, -0.3, 1]; p.yeux = 'malin'; p.qu = 0.6 * S(t * 2.2); p.tz = -0.1; },
    pense(t, p) { deux(p, CROISE); p.tx = 0.14 * bat(t * 5); p.yeux = 'fache'; p.gx = 0.9 * S(t * 0.9); p.jd = [0.15, 0.3 * bat(t * 5), 0.2, 1]; p.qu = 0.8 * S(t * 3); },
    repondu(t, p) { p.yeux = 'malin'; p.bouche = 'langue'; p.g = [2.2, 0.2, 0.3, 1]; p.d = [...HANCHE]; p.tz = 0.15 * S(t * 3); },
    joie(t, p, x) { p.yeux = 'fache'; p.bouche = 'rire'; const k = (t / 0.36) % 1; p.dy = 0.5 * 4 * k * (1 - k); p.rz = 0.14 * S(t * 8.7); p.tx = 0.5 * bat(t * 8.7) - 0.2; p.g = [2.6, 0.15, 0.2, 1.15]; p.d = [2.6, 0.15, 0.2, 1.15]; p.qu = S(t * 9); x.une('c' + floor(t / 1.6), true, () => x.dire('cri', 'content')); x.une('e' + floor(t / 0.8), true, () => x.emettre('eclair', 3)); },
    peine(t, p, x) { p.yeux = 'fache'; p.bouche = 'plat'; const k = cloche((t % 1.6) / 0.6, 0.3, 0.5); p.jd = [0.1, 0, 1.1 * k, 1.15]; deux(p, [0.3, -0.2, -0.2, 1]); p.tx = 0.25; x.une('g', t > 0.1, () => x.dire('grommelle')); x.une('b' + floor(t / 1.6), t > 0.3, () => x.dire('tapote')); },
    gestes: {
      tic: [2, (k, p, x, s) => { const e = cloche(k, 0.1, 0.85), q = bat(s * 9); p.dy = 0.35 * q * e; p.tx = (0.45 - 0.7 * q) * e; p.yeux = 'ferme'; p.bouche = 'langue'; deux(p, va(p.g, [2.5, 0.2, 0.2, 1.1], e)); x.une('c', k > 0.05, () => x.dire('cri', 'rire')); }],
      bis: [2.4, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [1.35, -0.5, 0.7, 1.2], e); p.d = va(p.d, [0.5, -1.2 + 0.35 * S(s * 24), 0.8, 1.05], e); p.pz = -0.2 * e; p.yeux = 'ferme'; p.bouche = 'grimace'; p.tx = 0.2 * S(s * 12) * e; [0.15, 0.4, 0.65].forEach((q) => x.une('n' + q, k > q, () => { x.emettre('note', 3); x.dire('riff'); })); }],
      salut: [1.6, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [2.4, 0.15 * S(s * 10), 0.3, 1.1], e); p.bouche = 'langue'; p.yeux = 'malin'; p.tz = 0.15 * e; x.une('c', k > 0.12, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- Nocturne : soupirs, cape d'ailes, théâtre
  gothique: {
    voix: { f: 200, w: 'triangle', v: 'ouea', vit: 0.7, vib: 0.03, chute: -0.25 }, rythme: 7.5,
    repos(t, p) { p.yeux = 'mi'; p.tz = 0.1 * S(t * 0.6); p.tx = 0.06; p.g = [0.3, -1.5, 0.7, 1]; p.d = [0.25, 0.1, -0.2, 1]; p.ai = 0.12 + 0.08 * S(t); p.e = 1.02 + 0.015 * S(t * 1.1); p.gx = -0.5 * S(t * 0.5); },
    pense(t, p, x) { p.yeux = 'mi'; p.gy = 0.9; p.d = [0.3, -1.95, 1.0, 1.15]; p.g = [0.5, 0.3, 0.2, 1]; p.tz = -0.2; p.tx = -0.12; x.une('s' + floor(t / 5), t > 1.2, () => x.dire('soupir')); },
    repondu(t, p) { p.yeux = 'ferme'; deux(p, [0.15, -1.6, 1.0, 1.05]); p.tx = 0.12; p.ai = 0.05; },
    joie(t, p, x) { p.yeux = 'mi'; p.bouche = 'rire'; p.dy = 0.3 + 0.1 * S(t * 2); p.ai = 0.7; p.ry = t * 1.8; p.rz = 0.1 * S(t * 2); deux(p, [1.6, 0.5, 0.2, 1.15]); x.une('c', t > 0.1, () => x.dire('cri', 'rire')); x.une('p' + floor(t / 1.1), true, () => x.emettre('petale', 4, { y: x.hauteur, large: 0.6 })); },
    peine(t, p, x) { p.yeux = 'ferme'; p.bouche = 'triste'; p.px = 0.2; p.tz = -0.4 * doux(t); p.tx = -0.25; p.d = [0.6, -2.3, 0.9, 1.25]; p.g = [0.9, 0.4, 0, 1.1]; x.une('s', t > 0.2, () => x.dire('soupir')); x.une('n', t > 0.8, () => x.dire('cri', 'triste')); },
    gestes: {
      tic: [2.6, (k, p, x) => { const c = cloche(k, 0.2, 0.6); p.g = va(p.g, [0.1, -1.7, 1.4, 1.25], c); p.d = va(p.d, [0.1, -1.7, 1.4, 1.25], c); p.tx = 0.25 * c; p.yeux = k < 0.55 ? 'malin' : 'ouvert'; if (k > 0.6) { const e = cloche((k - 0.6) / 0.4, 0.15, 0.6); deux(p, va(p.g, [2.2, 0.3, 0, 1.2], e)); p.ai = 1 * e; p.bouche = 'rire'; } x.une('f', k > 0.6, () => { x.dire('cri'); x.emettre('fumee', 6, { y: 0.4 }); }); }],
      bis: [2.6, (k, p, x) => { const e = cloche(k); p.d = va(p.d, [0.6, -2.2, 0.9, 1.25], e); p.tx = -0.3 * e; p.px = 0.18 * e; p.yeux = 'ferme'; p.bouche = 'oh'; x.une('s', k > 0.2, () => x.dire('soupir')); x.une('p', k > 0.4, () => x.emettre('petale', 3, { y: x.hauteur })); }],
      salut: [2.2, (k, p, x) => { const e = cloche(k, 0.28, 0.72); p.pz = 0.65 * e; p.g = va(p.g, [1.6, 0.4, -0.4, 1.2], e); p.d = va(p.d, [0.3, -1.6, 0.8, 1], e); p.ai = 0.5 * e; p.yeux = 'mi'; x.une('v', k > 0.2, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- Larsen : mèche dans l'œil, ampli à fond
  grunge: {
    voix: { f: 160, w: 'sawtooth', v: 'eoea', vit: 0.7, nez: true, chute: -0.3 }, rythme: 7,
    repos(t, p) { p.yeux = 'mi'; p.e = 0.96 + 0.01 * S(t * 1.2); p.tx = 0.2; p.tz = 0.08 * S(t * 0.7); p.g = [0.35, -0.9, 0.3, 0.9]; p.d = [0.35, -0.9, 0.3, 0.9]; p.px = 0.1 * S(t * 0.5); p.qu = 0.25 * S(t); },
    pense(t, p, x) { p.yeux = 'mi'; p.d = [1.9, -2.2 + 0.12 * S(t * 9), 0.3, 1.15]; p.g = [0.35, -0.9, 0.3, 0.9]; p.tx = 0.15; p.gx = 0.6 * S(t * 0.6); x.une('m' + floor(t / 5), t > 1.8, () => x.dire('grommelle')); },
    repondu(t, p) { p.yeux = 'ferme'; p.tx = 0.25 + 0.08 * bat(t * 2.4); deux(p, [0.35, -0.9, 0.3, 0.9]); p.qu = 0.3 * S(t * 2.4); },
    joie(t, p, x) { p.yeux = 'ferme'; p.bouche = 'grimace'; const q = S(t * 7.5); p.tx = 0.15 + 0.6 * q; p.pz = 0.12 + 0.12 * q; p.g = [1.35, -0.5, 0.7, 1.2]; p.d = [0.5, -1.2 + 0.35 * S(t * 22), 0.8, 1.05]; p.jg = [0.35, 0, 0, 1]; p.jd = [0.35, 0, 0, 1]; x.une('r' + floor(t / 1.7), true, () => { x.dire('riff'); x.emettre('note', 4); }); x.une('c', t > 0.5, () => x.dire('cri', 'content')); },
    peine(t, p, x) { p.yeux = 'mi'; p.bouche = 'plat'; p.tx = 0.35; deux(p, [0.6 + 0.2 * cloche((t % 2.4) / 1.2), 0.9, 0.2, 1]); p.e = 0.92; x.une('s', t > 0.3, () => x.dire('soupir')); },
    gestes: {
      tic: [1.9, (k, p, x, s) => { const e = cloche(k); p.tx = 0.55 * S(s * 13) * e; p.pz = 0.2 * e; p.yeux = 'ferme'; deux(p, va(p.g, [0.7, -0.7, 0.4, 1], e)); x.une('r', k > 0.08, () => x.dire('riff')); x.une('n', k > 0.3, () => x.emettre('note', 3)); }],
      bis: [2.2, (k, p, x) => { const e = cloche(k); deux(p, va(p.g, [0.8, 1.0, 0.3, 1.05], e)); p.tz = 0.2 * e; p.bouche = 'plat'; p.yeux = 'mi'; x.une('s', k > 0.2, () => x.dire('grommelle')); }],
      salut: [1.6, (k, p, x) => { const e = cloche(k); p.tx = -0.28 * e; p.yeux = 'mi'; p.d = va(p.d, [1.3, -0.9, 0.5, 1], e); x.une('c', k > 0.2, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- Gérard : raide, affamé, poli malgré tout
  zombie: {
    voix: { f: 105, w: 'sawtooth', v: 'eueo', vit: 0.5, grave: true, vib: 0.04, chute: -0.1 }, rythme: 6.5,
    repos(t, p) { p.rz = 0.09 * S(t * 1.3); p.px = 0.1 * S(t * 1.3 + 0.5); p.tz = 0.3 + 0.06 * S(t * 0.9); p.yeux = 'mi'; p.g = [0.2, 0.1, 1.25 + 0.08 * S(t * 1.7), 1.05]; p.d = [0.15, 0.1, 0.2 + 0.1 * S(t * 1.3), 1]; p.bouche = t % 5 > 4 ? 'oh' : 'repos'; },
    pense(t, p, x) { p.tz = -0.35; p.d = [1.9, -2.2 + 0.1 * S(t * 7), 0.4, 1.2]; p.g = [0.15, 0.2, 0.2, 1]; p.yeux = 'mi'; p.rz = 0.06 * S(t); x.une('g' + floor(t / 4), t > 1, () => x.dire('cri')); },
    repondu(t, p) { p.tz = 0.35; p.yeux = 'ferme'; p.rz = 0.1 * S(t * 0.9); deux(p, [0.1, 0, 0.1, 1.1]); p.e = 0.96; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const q = floor(t * 3.4), s = q % 2 ? 1 : -1; p.g = [0.2, 0.1 * s, 1.6, 1.1]; p.d = [0.2, 0.1 * s, 1.6, 1.1]; p.ty = 0.5 * s; p.px = 0.18 * s; p.tz = 0.25 * s; p.jg = [0, 0, s > 0 ? 0.4 : 0, 1]; p.jd = [0, 0, s < 0 ? 0.4 : 0, 1]; p.dy = 0.08 * bat(t * 3.4 * PI); x.une('c', t > 0.1, () => x.dire('cri', 'content')); },
    peine(t, p, x) { p.yeux = 'croix'; p.bouche = 'triste'; p.tz = 1.1 * doux((t - 0.4) / 0.3); p.d = [0.2, 0.1, 0.1, 1.1 + 0.25 * doux((t - 0.9) / 0.3)]; p.g = [...PEND]; p.rz = 0.1 * S(t); x.une('c', t > 0.4, () => { x.dire('couac'); }); x.une('g', t > 1, () => x.dire('cri', 'triste')); },
    gestes: {
      tic: [2.8, (k, p, x, s) => { const e = cloche(k); deux(p, va(p.g, [0.15, 0, 1.6 + 0.08 * S(s * 5), 1.2], e)); p.pz = 0.12 * e; p.rz = 0.12 * S(s * 5) * e; p.jg = [0, 0, 0.4 * S(s * 5) * e, 1]; p.jd = [0, 0, -0.4 * S(s * 5) * e, 1]; p.bouche = 'oh'; p.yeux = 'mi'; x.une('g', k > 0.1, () => x.dire('cri')); }],
      bis: [2.2, (k, p, x) => { const e = cloche(k, 0.25, 0.6); p.tz = k < 0.55 ? 0.95 * e : 0.05; deux(p, va(p.g, [1.5, -1.8, 0.7, 1.25], k > 0.35 ? cloche((k - 0.35) / 0.65, 0.2, 0.6) : 0)); p.yeux = k < 0.55 ? 'croix' : 'ouvert'; x.une('c', k > 0.18, () => x.dire('couic')); x.une('k', k > 0.56, () => x.dire('clac')); }], // la tête, on la remet
      salut: [2, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [2.0, 1.1 + 0.4 * S(s * 7), 0.2, 1.15], e); p.tz = 0.35; x.une('g', k > 0.15, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- Bandelette : décalée de trente siècles
  momie: {
    voix: { f: 190, w: 'sine', v: 'ouao', vit: 0.6, vib: 0.05, chute: 0.15 }, rythme: 7,
    repos(t, p) { p.g = [0.2, -0.05, 1.2 + 0.06 * S(t * 1.4), 1.02]; p.d = [0.2, -0.05, 1.2 - 0.06 * S(t * 1.4), 1.02]; p.rz = 0.05 * S(t * 1.1); p.ty = 0.35 * S(t * 0.6); p.yeux = t % 6 > 5 ? 'mi' : 'ouvert'; p.e = 1 + 0.012 * S(t * 1.4); },
    pense(t, p, x) { p.g = [2.2, -1.9 + 0.08 * S(t * 7), 0.3, 1.2]; p.d = [...HANCHE]; p.tz = 0.25; p.o = 1.1; p.gx = S(t * 0.8); x.une('h' + floor(t / 5), t > 1.8, () => x.emettre('hein', 1, { y: x.hauteur + 0.1 })); },
    repondu(t, p) { p.yeux = 'ferme'; deux(p, [0.15, -1.75, 0.95, 1.1]); p.tx = -0.08; p.e = 1.02; }, // position du sarcophage
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const q = floor(t * 3), s = q % 2 ? 1 : -1; p.g = [1.5, 1.4 * s, 0, 1.1]; p.d = [1.5, -1.4 * s, 0, 1.1]; p.ty = 0.6 * s; p.px = 0.14 * s; p.dy = 0.06 * bat(t * 3 * PI); x.une('c', t > 0.1, () => x.dire('cri', 'content')); x.une('f' + floor(t / 1.2), true, () => x.emettre('sable', 5, { y: 0.6 })); }, // marche comme sur les fresques
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'oh'; p.ry = t * 3.2 * (t < 1.9 ? 1 : 0); p.e = 1 - 0.18 * doux(t / 1.9); deux(p, [1.0, 0.4, 0, 1.05]); x.une('c', t > 0.1, () => x.dire('cri', 'triste')); x.une('f' + floor(t / 0.8), t < 2, () => x.emettre('sable', 5, { y: 0.8 })); },
    gestes: {
      tic: [2.8, (k, p, x) => { const e = cloche(k, 0.3, 0.7); deux(p, va(p.g, [2.7, 0.2, 0.1, 1.25], e)); p.e = 1 + 0.14 * e; p.pz = -0.2 * e; p.yeux = 'ferme'; p.bouche = 'oh'; x.une('b', k > 0.15, () => x.dire('baille')); x.une('s', k > 0.4, () => { x.emettre('sable', 8, { y: x.hauteur * 0.7 }); x.dire('couic'); }); }],
      bis: [2, (k, p, x) => { p.ry = TAU * doux(k); deux(p, [0.9, 0.3, 0, 1]); p.yeux = 'croix'; x.une('t', k > 0.05, () => x.dire('toupie')); x.une('s', k > 0.5, () => x.emettre('sable', 6, { y: 0.7 })); }],
      salut: [2, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [2.0, 0.3 * S(s * 7), 0.2, 1.1], e); p.g = va(p.g, [0.2, 0, 1.4, 1.05], e); x.une('c', k > 0.15, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- Osso : claquettes, castagnettes, éclats de rire
  squelette: {
    voix: { f: 260, w: 'square', v: 'eaea', vit: 1.6, chute: 0.05 }, rythme: 4,
    repos(t, p) { p.px = 0.12 * S(t * 3.2); p.tz = -0.18 * S(t * 3.2); p.g = [0.6, 0.6 + 0.3 * S(t * 3.2), 0, 1]; p.d = [0.6, 0.6 - 0.3 * S(t * 3.2), 0, 1]; p.dy = 0.03 * bat(t * 3.2); p.jd = [0.1, 0.15 * bat(t * 3.2), 0, 1]; },
    pense(t, p, x) { p.d = [0.1, -0.7, 1.8, 1.3]; p.g = [0.6, 0.8, 0.2, 1]; p.ty = 0.5 * S(t * 1.2); p.bouche = S(t * 16) > 0 ? 'grimace' : 'repos'; x.une('k' + floor(t / 2.8), t > 0.8, () => x.dire('castagnette')); },
    repondu(t, p) { p.yeux = 'joie'; p.g = [...HANCHE]; p.d = [...HANCHE]; p.tz = 0.2 * S(t * 4); p.dy = 0.04 * bat(t * 4); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const q = S(t * 6.5); p.px = 0.25 * q; p.g = [1.6, 1.3 * q, 0.1, 1.1]; p.d = [1.6, -1.3 * q, 0.1, 1.1]; p.jg = [0.4 * max(0, q), -0.5 * max(0, q), 0.2, 1]; p.jd = [0.4 * max(0, -q), -0.5 * max(0, -q), 0.2, 1]; p.dy = 0.16 * bat(t * 6.5); p.ty = t * 4; x.une('m' + floor(t / 1), true, () => x.dire('maracas')); x.une('c', t > 0.1, () => x.dire('cri', 'rire')); },
    peine(t, p, x) { const c = doux((t - 0.25) / 0.35); p.yeux = 'croix'; p.bouche = 'grimace'; p.e = 1 - 0.5 * c; p.tx = 0.3 * c; p.ty = 0.6 * c; deux(p, va(PEND, [1.7, 0.5, 0, 1.3], c)); p.jg = [0.9 * c, 0, 0, 1]; p.jd = [0.9 * c, 0, 0, 1]; x.une('b', t > 0.3, () => { x.dire('badaboum'); x.dire('castagnette'); }); x.une('c', t > 1, () => x.dire('cri', 'triste')); }, // en tas
    gestes: {
      tic: [2.2, (k, p, x, s) => { const e = cloche(k), q = floor(s * 9); p.g = va(p.g, [0.5, -1.1, 1.0 + 0.3 * (q % 2), 1.05], e); p.d = va(p.d, [0.5, -1.1, 1.3 - 0.3 * (q % 2), 1.05], e); p.tx = 0.2 * e; p.yeux = 'joie'; x.une('x' + floor(q / 2), k > 0.12 && k < 0.8, () => x.dire('rang', [0, 2, 4, 7, 5, 3, 6, 1][floor(q / 2) % 8])); }], // le xylophone, c'est lui
      bis: [1.7, (k, p, x) => { p.ty = TAU * doux(k); p.o = 1.1; p.g = va(p.g, [1.6, -1.8, 0.5, 1.15], cloche(k)); x.une('t', k > 0.05, () => x.dire('castagnette')); }],
      salut: [1.6, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [2.2, 0.6 * S(s * 16), 0.2, 1.1], e); p.e = 1 + 0.06 * e; p.yeux = 'joie'; x.une('c', k > 0.1, () => x.dire('cri', 'rire')); }],
    },
  },
  // ---------------------------------------------------------------- Pimentin : chuchote de mauvais conseils
  diable: {
    voix: { f: 280, w: 'sawtooth', v: 'eiea', vit: 1.3, chute: -0.15 }, rythme: 5,
    repos(t, p) { p.yeux = 'malin'; p.px = 0.1 * S(t * 1.5); p.g = [0.3, -0.95, 0.95 + 0.08 * S(t * 6), 1.05]; p.d = [0.3, -0.95, 0.95 - 0.08 * S(t * 6), 1.05]; p.qu = S(t * 2.4); p.ai = 0.15; p.tz = 0.12 * S(t * 0.9); p.pz = 0.08; },
    pense(t, p, x) { p.yeux = 'malin'; p.g = [...MENTON]; p.d = [...HANCHE]; p.qu = 1.1 * S(t * 3.4); p.gx = 0.9 * S(t * 1.2); p.tz = 0.15; x.une('f' + floor(t / 2.6), t > 0.6, () => x.emettre('flamme', 2, { y: x.hauteur + 0.05, large: 0.2, z: 0 })); },
    repondu(t, p) { p.yeux = 'ferme'; p.g = [0.35, -0.6, -0.8, 1]; p.d = [0.35, -0.6, -0.8, 1]; p.tx = -0.2; p.qu = 0.8 * S(t * 4); p.gy = 1; },
    joie(t, p, x) { p.yeux = 'malin'; p.bouche = 'rire'; p.dy = 0.25 + 0.12 * S(t * 6); p.ai = 1; p.g = [2.4, 0.3 * S(t * 9), 0.2, 1.1]; p.d = [2.4, -0.3 * S(t * 9), 0.2, 1.1]; p.ry = 0.6 * S(t * 3); p.qu = 1.2 * S(t * 7); x.une('c', t > 0.05, () => x.dire('cri', 'rire')); x.une('f' + floor(t / 0.8), true, () => { x.emettre('flamme', 5, { y: 0.2, large: 0.5 }); x.dire('flamme'); }); },
    peine(t, p, x) { p.yeux = 'fache'; p.bouche = 'grimace'; p.dy = 0.05 * bat(t * 9); p.g = [0.3, 0, 0.2 * S(t * 9), 1.1]; p.d = [0.3, 0, -0.2 * S(t * 9), 1.1]; p.jg = [0, -0.4 * max(0, S(t * 9)), 0.2, 1]; p.jd = [0, -0.4 * max(0, -S(t * 9)), 0.2, 1]; p.qu = S(t * 9); x.une('g', t > 0.1, () => x.dire('cri', 'triste')); x.une('f' + floor(t / 1.1), true, () => x.emettre('fumee', 3, { y: x.hauteur })); }, // trépigne
    gestes: {
      tic: [2.6, (k, p, x, s) => { const e = cloche(k); p.pz = 0.3 * e; p.ty = 0.6 * e; p.d = va(p.d, [0.5, -1.5, 1.4, 1.15], e); p.yeux = 'malin'; p.bouche = S(s * 14) > 0 ? 'parle' : 'repos'; x.une('c', k > 0.12, () => x.dire('chuchote')); x.une('r', k > 0.7, () => x.dire('cri', 'rire')); }],
      bis: [2, (k, p, x) => { const e = cloche(k); p.d = va(p.d, [2.0, 0.3, 0.4, 1.1], e); p.yeux = 'malin'; p.gx = 0.6; x.une('f', k > 0.25, () => { x.emettre('flamme', 7, { y: x.hauteur * 0.9, z: 0.4, large: 0.15 }); x.dire('flamme'); }); }],
      salut: [1.8, (k, p, x) => { const e = cloche(k, 0.25, 0.7); p.pz = 0.55 * e; p.g = va(p.g, [1.5, 0.4, -0.3, 1.1], e); p.d = va(p.d, [0.3, -1.5, 0.8, 1], e); p.yeux = 'malin'; x.une('p', k > 0.02, () => { x.emettre('fumee', 6, { y: 0.4 }); x.dire('pouf'); }); x.une('c', k > 0.25, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- Monocle : gros bras, une seule larme
  cyclope: {
    voix: { f: 88, w: 'sawtooth', v: 'oaou', vit: 0.7, grave: true, chute: -0.2 }, rythme: 5,
    repos(t, p) { p.e = 1.03 + 0.03 * S(t * 1.7); p.g = [0.6, -0.5, 0.1, 1]; p.d = [0.6, -0.5, 0.1, 1]; p.gx = S(t * 0.9); p.gy = 0.5 * S(t * 0.7); p.ty = 0.2 * S(t * 0.9); p.px = 0.07 * S(t * 0.8); },
    pense(t, p) { p.d = [1.9, -2.2 + 0.1 * S(t * 8), 0.4, 1.15]; p.g = [...HANCHE]; p.o = 1 + 0.12 * S(t * 2); p.gx = 0.9 * S(t * 1.4); p.gy = 0.5; p.tz = 0.2 * S(t * 0.8); },
    repondu(t, p) { p.yeux = 'mi'; deux(p, CROISE); p.e = 1.07 + 0.015 * S(t * 2); p.tx = -0.12; },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const q = floor(t * 1.8) % 2; p.g = q ? [1.6, 1.7, 0.1, 1.05] : [1.0, -1.6, 0.6, 1.1]; p.d = q ? [1.6, 1.7, 0.1, 1.05] : [1.0, -1.6, 0.6, 1.1]; p.e = 1.08 + 0.05 * S(t * 11); p.dy = 0.1 * bat(t * 5.6); x.une('c', t > 0.05, () => x.dire('cri', 'content')); x.une('b' + floor(t * 1.8), true, () => x.dire('boum')); },
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'triste'; p.g = [0.1, -0.6, 2.1, 1.3]; p.d = [0.3, 0.1, 0.1, 1]; p.tx = 0.2; p.e = 0.88; x.une('c', t > 0.2, () => x.dire('cri', 'triste')); x.une('l' + floor(t / 1), t > 0.4, () => x.emettre('larme', 4, { y: x.hauteur * 0.6, large: 0.06 })); },
    gestes: {
      tic: [2.2, (k, p, x, s) => { const e = cloche(k, 0.2, 0.65); p.g = va(p.g, [0.0, -0.75, 2.0 + 0.1 * S(s * 14), 1.35], e); p.yeux = k < 0.65 ? 'ferme' : 'ouvert'; p.o = k > 0.68 ? 1.25 : 1; p.tx = 0.1 * e; x.une('f', k > 0.2, () => x.dire('couic')); x.une('p', k > 0.68, () => x.dire('pop')); }],
      bis: [2.2, (k, p, x, s) => { const e = cloche(k); deux(p, va(p.g, [1.6, 1.75, 0.1, 1.05], e)); p.e = 1 + (0.08 + 0.03 * S(s * 22)) * e; p.gx = k < 0.5 ? 1 : -1; p.ty = (k < 0.5 ? 0.6 : -0.6) * e; x.une('c', k > 0.15, () => x.dire('cri')); }],
      salut: [1.7, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [2.2, 0.4 * S(s * 9), 0.2, 1.15], e); p.yeux = 'joie'; x.une('c', k > 0.1, () => x.dire('cri')); x.une('b', k > 0.75, () => { x.dire('boum'); x.def.choc?.(0.6); }); }],
    },
  },
  // ---------------------------------------------------------------- Dédale : muscles en acier, zéro sens de l'orientation
  minotaure: {
    voix: { f: 92, w: 'sawtooth', v: 'oeoa', vit: 0.75, grave: true, nez: true, chute: -0.15 }, rythme: 5.5,
    repos(t, p, x) { p.tx = 0.12; p.pz = 0.08; p.e = 1.04 + 0.03 * S(t * 1.6); deux(p, [0.65, -0.55, 0.2, 1]); p.qu = 0.6 * S(t * 1.6); p.ty = 0.35 * S(t * 0.7); x.une('n' + floor(t / 6), t > 2, () => x.emettre('fumee', 2, { y: x.hauteur * 0.45, z: 0.7, large: 0.08 })); },
    pense(t, p) { const q = floor(t / 1.1); p.ty = [0.8, -0.8, 0.4, -0.5][q % 4]; p.d = [2.0, -2.1, 0.3, 1.1]; p.g = [0.6, 0.8, 0.3, 1]; p.yeux = 'ouvert'; p.gx = [1, -1, 0.5, -0.5][q % 4]; p.jd = [0, 0.1 * bat(t * 3), 0.1, 1]; },
    repondu(t, p) { p.yeux = 'fache'; deux(p, CROISE); p.tx = -0.05; p.e = 1.06; p.qu = 0.5 * S(t * 2); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.dy = 0.16 * bat(t * 5); p.g = [2.5, 0.3, 0.1, 1.1 + 0.08 * S(t * 10)]; p.d = [2.5, 0.3, 0.1, 1.1 - 0.08 * S(t * 10)]; p.tx = 0.25 * S(t * 5); p.qu = S(t * 6); x.une('c', t > 0.05, () => x.dire('cri', 'content')); x.une('b' + floor(t / 0.63), true, () => { x.dire('boum'); x.emettre('fumee', 2, { y: 0.1, large: 0.4 }); }); },
    peine(t, p, x) { p.yeux = 'fache'; p.bouche = 'plat'; p.tx = 0.4; p.pz = 0.15; deux(p, [0.3, -0.2, 0.2, 1.05]); p.jd = [0, -0.4 * bat(t * 3), 0.5 * S(t * 3), 1]; x.une('c', t > 0.2, () => x.dire('cri', 'triste')); x.une('n' + floor(t / 1.4), true, () => x.emettre('fumee', 3, { y: x.hauteur * 0.45, z: 0.7, large: 0.1 })); },
    gestes: {
      tic: [2.8, (k, p, x) => { const e = cloche(k), q = floor(k * 5); p.ry = [0, 0.9, -0.9, 2.6, 0][q % 5] * e; p.d = va(p.d, [2.0, -2.1, 0.4, 1.1], e); p.o = 1.15; p.bouche = 'oh'; x.une('h', k > 0.35, () => x.emettre('hein', 1, { y: x.hauteur + 0.2 })); x.une('p', k > 0.4, () => x.dire('oh')); }], // par ici ? non. Par là ? non plus.
      bis: [2.1, (k, p, x, s) => { const e = cloche(k); p.jd = [0, -0.6 * bat(s * 7) * e, 0.7 * S(s * 7) * e, 1]; p.pz = 0.3 * e; p.tx = 0.35 * e; p.yeux = 'fache'; x.une('r', k > 0.1, () => x.dire('renifle')); [0.25, 0.55].forEach((q) => x.une('f' + q, k > q, () => x.emettre('fumee', 4, { y: x.hauteur * 0.45, z: 0.7, large: 0.1, dir: 1 }))); }],
      salut: [1.8, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [2.2, 0.35 * S(s * 9), 0.2, 1.1], e); p.g = va(p.g, HANCHE, e); p.tx = 0.15 * S(s * 6) * e; x.une('c', k > 0.12, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- Flambard : tombe en cendres, revient plus beau
  phenix: {
    voix: { f: 440, w: 'sawtooth', v: 'iaea', vit: 1.1, chute: 0.25 }, rythme: 5,
    repos(t, p, x) { p.tx = -0.14; p.e = 1.03 + 0.02 * S(t * 2); deux(p, [0.4, -0.3, -0.4, 1]); p.qu = 0.5 * S(t * 1.4); p.ty = 0.4 * S(t * 0.6); x.une('f' + floor(t / 2.4), t > 0.6, () => x.emettre('flamme', 2, { y: x.hauteur, z: -0.1, large: 0.2 })); },
    pense(t, p) { p.g = [...MENTON]; p.d = [0.4, -0.3, -0.4, 1]; p.tz = 0.25 * S(t * 0.9); p.gy = 0.6; p.qu = 0.8 * S(t * 2.2); p.yeux = 'malin'; },
    repondu(t, p) { p.yeux = 'ferme'; p.tx = -0.25; deux(p, [1.1, 0.2, -0.2, 1.05]); p.e = 1.06; p.qu = 0.6 * S(t * 2); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const f = S(t * 10); deux(p, [1.8 + 0.7 * f, 0.15, 0, 1.25]); p.dy = 0.55 + 0.18 * S(t * 3.2); p.ry = t * 2.4; p.qu = S(t * 5); x.une('c', t > 0.05, () => x.dire('cri', 'content')); x.une('f' + floor(t / 0.6), true, () => x.emettre('flamme', 5, { y: 0.3, large: 0.5 })); },
    peine(t, p, x) { const m = t < 1.4, c = doux(t / 0.9); p.yeux = m ? 'ferme' : 'ouvert'; p.bouche = m ? 'triste' : 'rire'; p.e = m ? 1 - 0.55 * c : 1 + 0.12 * cloche((t - 1.4) / 0.8, 0.2, 0.5); p.tx = m ? 0.4 * c : -0.2; deux(p, m ? [0.1, -0.5, 0.6, 1] : [1.9, 0.2, 0, 1.2]); x.une('c', t > 0.1, () => x.dire('cri', 'triste')); x.une('a', t > 0.6, () => { x.emettre('sable', 8, { y: 0.5 }); x.emettre('fumee', 4, { y: 0.5 }); }); x.une('r', !m, () => { x.emettre('flamme', 10, { y: 0.4, large: 0.5 }); x.dire('flamme'); }); }, // raté ? il renaît
    gestes: {
      tic: [2.8, (k, p, x) => { const b = k < 0.5; if (b) { const c = doux(k / 0.4); p.e = 1 - 0.5 * c; p.yeux = 'ferme'; deux(p, [0.1, -0.7, 0.8, 1]); p.tx = 0.3 * c; } else { const e = cloche((k - 0.5) / 0.5, 0.15, 0.7); p.e = 1 + 0.12 * e; p.dy = 0.45 * e; deux(p, va(p.g, [2.2, 0.15, 0, 1.25], e)); p.yeux = 'joie'; p.bouche = 'rire'; } x.une('f', k > 0.2, () => x.emettre('fumee', 5, { y: 0.4 })); x.une('r', k > 0.51, () => { x.emettre('flamme', 12, { y: 0.3, large: 0.5 }); x.dire('flamme'); x.dire('cri'); }); }],
      bis: [2.2, (k, p, x, s) => { const e = cloche(k); p.ty = -1.1 * e; p.tx = (0.25 + 0.07 * S(s * 16)) * e; p.d = va(p.d, [1.1, 0.4, 0, 1.15], e); p.yeux = 'ferme'; x.une('f', k > 0.3, () => { x.dire('froufrou'); x.emettre('eclat', 3, { y: 0.7 }); }); }],
      salut: [2, (k, p, x) => { const e = cloche(k, 0.25, 0.7); deux(p, va(p.g, [2.0, 0.15, -0.1, 1.25], e)); p.pz = 0.25 * e; p.tx = 0.15 * e; x.une('c', k > 0.15, () => x.dire('cri')); x.une('f', k > 0.3, () => x.emettre('flamme', 5, { y: x.hauteur, large: 0.3 })); }],
    },
  },
  // ---------------------------------------------------------------- Sérénisse : grâce antique, coiffure indocile
  gorgone: {
    voix: { f: 340, w: 'triangle', v: 'eaie', vit: 0.85, chute: -0.1 }, rythme: 6,
    repos(t, p) { p.px = 0.12; p.tz = -0.12 + 0.05 * S(t); p.g = [...HANCHE]; p.d = [0.5, 0.7 + 0.2 * S(t * 1.3), 0.2, 1]; p.qu = 0.3 * S(t * 1.5); p.gx = 0.7 * S(t * 0.6); p.e = 1 + 0.012 * S(t * 1.8); },
    pense(t, p) { p.g = [...MENTON]; p.d = [0.4, -1.4, 0.6, 1]; p.gy = 0.6; p.tz = 0.18; p.qu = 0.7 * S(t * 2); p.yeux = 'mi'; },
    repondu(t, p) { p.yeux = 'mi'; p.d = [1.0, 1.4, 0.4, 1.05]; p.g = [...HANCHE]; p.tx = -0.12; p.gy = 0; p.qu = 0.4 * S(t * 2); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.qu = 1.2 * S(t * 5); p.ry = t * 2.2; p.px = 0.16 * S(t * 4); p.g = [2.3, -0.7, 0.2, 1.15]; p.d = [1.4, 0.7, 0.1, 1.1]; p.dy = 0.08 * bat(t * 4); x.une('c', t > 0.1, () => x.dire('cri', 'content')); x.une('e' + floor(t / 1.1), true, () => x.emettre('eclat', 5, { y: x.hauteur })); },
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'triste'; p.qu = -0.8; p.tx = 0.3; p.g = [1.6, -2.0, 0.6, 1.2]; p.d = [1.6, -2.0, 0.6, 1.2]; p.dx = 0.01 * S(t * 20); x.une('c', t > 0.2, () => x.dire('cri', 'triste')); },
    gestes: {
      tic: [2.6, (k, p, x) => { const e = cloche(k, 0.15, 0.6); p.o = 1 + 0.4 * e; p.gy = 0; p.gx = 0; p.pz = 0.25 * e; p.yeux = e > 0.4 ? 'fache' : 'mi'; deux(p, va(p.g, [1.0, 0.8, 0.8, 1.1], e)); p.qu = 1.4 * e; x.une('s', k > 0.12, () => x.dire('cri', 'surpris')); x.une('e', k > 0.25, () => x.emettre('eclair', 5, { y: x.hauteur * 0.6, z: 0.6 })); if (k > 0.7) { p.yeux = 'joie'; p.bouche = 'rire'; } x.une('r', k > 0.72, () => x.dire('rire')); }],
      bis: [2.4, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [2.2, -1.7 + 0.2 * S(s * 8), 0.2, 1.2], e); p.tz = 0.25 * e; p.yeux = 'mi'; p.qu = 0.9 * S(s * 8) * e; x.une('c', k > 0.2, () => x.dire('cri')); }],
      salut: [1.8, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [2.0, 0.5 + 0.3 * S(s * 8), 0.2, 1.05], e); p.yeux = 'joie'; p.tz = -0.18 * e; x.une('c', k > 0.12, () => x.dire('cri')); }],
    },
  },
};
