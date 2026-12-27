// Le pack « Les pieds dans le sable » : quatre objets de plage qui ont pris vie et trois humains qui n'ont pas mis assez de crème.
// En tête de fichier, ce que ete et belges partagent pour habiller leurs humains ; le reste de l'outillage vient de plats.js.
import { THREE, geo, maille, fuseau, relief, forme, etoile } from '../avatar/outils.js';
import { personne } from '../avatar/humain.js';
import { coiffe, coupole, ourlet, bord } from '../avatar/accessoires.js';
import { paire } from '../avatar/chaussures.js';
import { bec } from '../avatar/corps.js';
import { doux, cloche, bosse, va, bat, PEND, deux, vers, vise, suis, tour, nappe, tourne, galette, imprime, tenu, semer } from './plats.js';

const { sin: S, cos: C, abs, max, min, sign, hypot, atan2, PI } = Math, TAU = PI * 2, MARINE = '#171A42', BLANC = '#FFFFFF', V3 = (...a) => new THREE.Vector3(...a);

// ================= poses d'humains =================
export const ventre = (x) => x.c.tronc.A * x.c.tronc.D;
export const hanche = (x, b = x.brasD) => vise(x, x.c.tronc.A + 0.06, x.c.tronc.H * 0.34, 0.06, -2.2, b);
export const visage = (x, X, dy, Z, q = -1.1, b = x.brasD) => vise(x, X, x.c.pivot + x.yb + dy, Z, q, b); // un point compté depuis la bouche
export const buste = (x, X, k, Z = 0.12, q = -1.5, b = x.brasD) => vise(x, X, x.c.tronc.H * k, ventre(x) + Z, q, b);

// Un humain aux bras un peu plus longs : il peut se toucher le front, saluer, porter la main en visière
export const retouche = (f, base) => { const q = personne(base); return (c, robe) => { const h = q(c, robe); f(h, robe.v || {}); return h; }; };
export const allonge = (l, base) => retouche((h) => { h.bras.l = l; }, base);

// ================= fabrique d'humains =================
// Ruban plat le long d'une ligne ; l : demi-largeur ; vers : la direction que regarde le plat
export function ruban(p, g, pts, l, c, { mat = 'tissu', seg = 24, ep = 0.012, vers: N0 = [0, 0, 1] } = {}) {
  seg = max(6, Math.round(seg * p.fin)); const L = new THREE.CatmullRomCurve3(pts.map((q) => V3(...q))), pos = [], idx = [], N = V3(...N0), W = V3(), M = V3();
  for (let i = 0; i <= seg; i++) { const P = L.getPointAt(i / seg), T = L.getTangentAt(i / seg); W.crossVectors(T, N).normalize(); M.crossVectors(W, T).normalize(); for (const [a, b] of [[-1, 0], [-0.9, 1], [0.9, 1], [1, 0], [0.9, -1], [-0.9, -1]]) pos.push(P.x + W.x * a * l + M.x * b * ep, P.y + W.y * a * l + M.y * b * ep, P.z + W.z * a * l + M.z * b * ep); if (i < seg) for (let j = 0; j < 6; j++) { const q = i * 6 + j, r = i * 6 + ((j + 1) % 6); idx.push(q, r, q + 6, r, r + 6, q + 6); } }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); q.setIndex(idx); q.computeVertexNormals(); const m = p.piece(q, c, {}, mat); g.add(m); return m;
}
// Un point sur les vêtements : x vu de face, k = hauteur en part du tronc ; et un tour complet de ceinture ou de collier
export const surHabit = (p, x, k, off = 0.02) => { const y = p.c.tronc.H * k; return [x, y, p.C.z(x, y) + off]; };
export const ceint = (p, k, off, n = 25, penche = 0) => tour(n, (i) => { const a = (i * n) / (n - 1) * TAU, y = p.c.tronc.H * k, r = p.C.a(y) + off; return [S(a) * r, y + penche * S(a), C(a) * (p.C.a(y) * p.C.D + off)]; });
export const surBras = (p, i, f) => p.bras.forEach((b, n) => f(b.os[i], n ? 1 : -1, p.c.bras.r));
export const plaque = (pts, ep = 0.02, bi = 0.008) => relief(forme(pts), ep, bi);
// Semelle au contour du pied et dessus de chaussure : m vient de « paire » (mesures du pied)
export function semelle(p, m, c, t, { g = 0.03, y = 0, mat = 'vinyle' } = {}) { const L = (m.z1 - m.z0) / 2 + g, W = m.w + g, q = relief(forme(tour(28, (k) => { const a = k * TAU; return [sign(C(a)) * abs(C(a)) ** 0.8 * W * (0.95 + 0.05 * S(a)), sign(S(a)) * abs(S(a)) ** 0.85 * L]; })), max(0.01, t - 0.012), 0.006); q.rotateX(PI / 2); return p.piece(q, c, { p: [0, -m.h - t / 2 + 0.004 + y, (m.z1 + m.z0) / 2] }, mat); }
export function dessus(p, m, c, { g = 0.022, pointe = 0.35, bout = 0, haut = 0, mat = 'vinyle' } = {}) { const n = max(16, Math.round(30 * p.fin)), q = new THREE.SphereGeometry(1, n, Math.round(n * 0.6)), P = q.attributes.position, L = (m.z1 - m.z0) / 2 + g, W = m.w + g, H = m.h + m.a + haut; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = max(P.getY(i), -0.45), t = (y + 0.45) / 1.45, av = (z + 1) / 2; P.setXYZ(i, x * W * (0.88 + 0.12 * av), -m.h + t * H * (1 - pointe * av ** 1.5) + bout * max(0, z) ** 4, (m.z1 + m.z0) / 2 + z * L); } q.computeVertexNormals(); return p.piece(q, c, {}, mat); }
export function tige(p, m, c, h, { g = 0.03, evase = 1.06, mat = 'vinyle2', rangs = 4 } = {}) { const H = min(h, m.haut * 0.9 + 0.02), r = m.r + g, q = new THREE.CylinderGeometry(r * evase, r * 1.03, H, max(14, Math.round(28 * p.fin)), rangs, true); q.translate(0, H / 2 - 0.03, 0); const x = p.piece(q, c, {}, mat); x.haut = H - 0.03; x.r = r * evase; return x; }

// ================= les corps =================
// Vague de fond : elle ne se lève que lorsque le canal « ai » le demande
function vague(p, c) {
  const g = p.groupe(p.racine), P = new THREE.CatmullRomCurve3([[0, 0.02, 0.62], [0, 0.06, 0.1], [0, 0.34, -0.36], [0, 0.95, -0.6], [0, 1.55, -0.46], [0, 1.78, -0.12], [0, 1.62, 0.14], [0, 1.42, 0.16]].map((q) => V3(...q)));
  g.add(p.piece(nappe(p, 26, 22, (u, v) => { const x = u * 2 - 1, h = 0.52 + 0.48 * doux(u * 1.5), q = P.getPointAt(v); return [x * 0.84 + 0.1 * v * (1 - u), q.y * h * (1 + 0.03 * S(u * 17)), q.z * (0.8 + 0.2 * h) + 0.03 * S(u * 11 + v * 9)]; }), (x, y, z) => { const e = y > 1.32 || z > 0.06 + 0.4 * (y < 0.1); return e && S(x * 23 + z * 17) * S(z * 29 - x * 9) > -0.25 ? '#F2FCFF' : S(y * 16 + x * 5 + z * 6) > 0.78 ? c[2] : y > 0.8 ? c[1] : c[0]; }, {}, 'vinyle2'));
  for (let i = 0; i < 13; i++) { const u = (i + 0.5) / 13, h = 0.52 + 0.48 * doux(u * 1.5); g.add(p.piece(geo.boule(12), i % 3 ? '#FFFFFF' : '#DDF4FA', { p: [u * 1.68 - 0.84, 1.45 * h + 0.04 * S(i * 2.7), 0.12 + 0.05 * C(i * 3.1)], s: 0.075 + 0.03 * S(i * 1.9) })); }
  let k = 0; g.visible = false; p.anime((t, dt, q) => { k = suis(k, max(0, q.ai), dt, 5); g.visible = k > 0.03; g.scale.set(1, max(0.03, k), 0.7 + 0.3 * k); g.position.set(0.05 * S(t * 2), -p.racine.position.y, -0.1); g.rotation.set(0, -0.1 - p.racine.rotation.y, -p.racine.rotation.z); }); return g;
}
function planche(p, v) { // la même planche sert debout sous le bras et couchée sous les pieds
  const L = 1.62, W = 0.205, c = v.planche || ['#FFF6E2', '#FF7A4D', '#FFC94A', '#2AA9C0'], g = new THREE.Group(), l = (y) => W * max(0, 1 - abs(y) ** 2.4) ** 0.6 * (1 - 0.18 * y) + 0.002;
  const G = nappe(p, 22, 30, (u, k) => { const y = S((k - 0.5) * PI), a = u * TAU, e = 0.034 * (1 - abs(y) ** 6) + 0.002; return [C(a) * l(y), (y * L) / 2, -S(a) * e + 0.12 * max(0, y) ** 3]; }, true);
  g.add(maille(G, imprime(p, 'planche', c[0], (x, w, h, T) => { const Y = (y) => h * (1 - (Math.asin(max(-1, min(1, y))) / PI + 0.5)), B = (y0, y1, d, k) => { x.fillStyle = T(k); x.beginPath(); for (let i = 0; i <= 40; i++) { const q = i / 40, z = C(q * TAU) * d; i ? x.lineTo(q * w, Y(y1 + z)) : x.moveTo(0, Y(y1 + z)); } for (let i = 40; i >= 0; i--) { const q = i / 40; x.lineTo(q * w, Y(y0 + C(q * TAU) * d)); } x.fill(); }; B(0.42, 1, 0, c[1]); B(0.35, 0.39, 0, c[1]); B(-0.36, -0.22, 0.12, c[2]); B(-0.52, -0.4, 0.12, c[3]); B(-1, -0.56, 0.12, c[1]); x.fillStyle = T(c[3]); for (const u of [0.25, 0.75]) x.fillRect((u - 0.012) * w, 0, w * 0.024, h); }, { rug: 0.2 })));
  g.add(...tour(3, (_, i) => p.piece(plaque([[0, 0], [0.1, -0.02], [0.09, 0.1]], 0.008, 0.004), c[1], { p: [(i - 1) * 0.09, -0.62 + (i === 1 ? -0.06 : 0), -0.02], r: [0, PI / 2, PI / 2] }))); return g;
}
export const CORPS = {
  // ---------------------------------------------------------------- Deux-Boules : une tête en boule de glace, une deuxième en guise de coiffure
  cornet: {
    matiere: 'pate', fond: '#F7AFC4', tete: { A: 0.56, H: 0.88, D: 0.98, m: 2.05, n: 2 }, tronc: { A: 0.32, H: 0.74, D: 1, m: 7, n: 2, k: 0.66 }, pivot: 0.6, cou: 0.4, jambe: 0.16, haut: 0.92,
    peindreT(t) { for (let i = 0; i < 26; i++) t.ovale(((i * 0.618) % 1) * 2 - 1, 0.1 + ((i * 0.37) % 1) * 0.74, 0.02 + 0.012 * (i % 3), 0.02, i % 3 ? '#E8688E' : '#FFD9E3', { tour: true }); t.fondu(0, 0.3, '#F296B2'); }, peindreC(t) { t.bande(0, 1, '#E3A857'); },
    yeux: [[0.2, 0.52, 0.1, 0.145]], paupiere: '#E88FAA', bouche: { y: 0.33, l: 0.44, style: 'ravi' }, joues: { x: 0.36, y: 0.38, l: 0.16, c: '#F0567E' },
    bras: { y: 0.62, l: 0.56, r: 0.072, r1: 0.066, rentre: 0.03, k: 0.04, c: '#D9974A', main: '#FFF1D0', rm: 0.098 }, pattes: { r: 0.078, x: 0.105, c: '#D9974A', pied: '#8A5230', k: 0.03 },
    batir(p) {
      const V = p.C, F = '#F7AFC4';
      for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU, r = 0.1 + 0.025 * S(i * 2.3); p.chair.boule(p.tete, i % 2 ? F : '#F296B2', { p: [S(a) * 0.45, 0.115 + 0.02 * C(i * 1.7), C(a) * 0.45], s: [r * 1.25, r, r * 1.2], k: 0.07 }); } // la collerette de la boule
      const peau = maille(V.peau(0.01, 0.71, 0.016, { nu: Math.round(44 * p.fin), nv: 8 }), imprime(p, 'gaufre', '#E3A857', (c, W, H, T) => { const L = (d, k, l) => { c.strokeStyle = T(k); c.lineWidth = l; for (let i = -9; i < 22; i++) for (const s of [1, -1]) { c.beginPath(); c.moveTo((i * W) / 10 + d, 0); c.quadraticCurveTo((i * W) / 10 + d + s * W * 0.17, H * 0.6, (i * W) / 10 + d + s * W * 0.6, H); c.stroke(); } }; L(W * 0.007, '#A8682A', W * 0.016); L(0, '#F6CE88', W * 0.011); }, { rug: 0.6 })); p.corps.add(peau);
      p.corps.add(p.piece(tourne(p, [[0.46, 0.6], [0.5, 0.63], [0.52, 0.7], [0.505, 0.745], [0.47, 0.75], [0.45, 0.7]], 44), (x, y) => (y > 0.725 ? '#F6CE88' : '#D9974A'), {}, 'vinyle2'));
      // coulures : gouttes accrochées à la collerette, elles s'allongent avec « ai »
      [[-0.36, 0.17, 0.05], [-0.17, 0.26, 0.058], [0.06, 0.16, 0.046], [0.24, 0.3, 0.056], [0.42, 0.15, 0.044], [2.6, 0.24, 0.055], [3.4, 0.16, 0.05]].forEach(([a, l, r], i) => {
        const g = p.groupe(p.corps, S(a * (i < 5 ? 1.7 : 1)) * 0.52, 0.7, C(a * (i < 5 ? 1.7 : 1)) * 0.52), m = p.groupe(g); g.rotation.y = atan2(g.position.x, g.position.z); m.add(p.piece(fuseau([[0, 0.06, -0.02], [0, -l * 0.5, 0.0], [0, -l, -l * 0.28]], r, r * 0.8, { cotes: 8, seg: 8 }), F, {}, 'mouille')); const b = p.piece(geo.boule(12), F, { p: [0, -l, -l * 0.28], s: r * 1.12 }, 'mouille'); m.add(b);
        const d = p.piece(geo.boule(10), F, { s: 0.001 }, 'mouille'); d.userData.libre = true; g.add(d); let v = 1, f = i / 7; p.anime((t, dt, q) => { v = suis(v, 0.75 + 0.9 * max(0, q.ai) + 0.12 * S(t * 1.3 + i), dt, 5); m.scale.set(1, v, 1); const z = max(0, q.ai); f += dt * (0.25 + 0.9 * z); if (f > 1) f -= 1; const k = max(0, f - 0.55) / 0.45; d.position.set(0, -l * v - k * k * (0.62 - l * v), -l * 0.28 * v + 0.05 * k); d.scale.setScalar(z > 0.3 ? r * 0.8 * min(1, k * 6) + 0.001 : 0.001); });
      });
      // la deuxième boule roule autour du crâne : « or » positif, elle décolle ; négatif, elle glisse sur le côté
      const P = p.groupe(p.tete, 0, 0.42, -0.02), g = p.groupe(P, 0.02, 0.38, 0); p.boule = g;
      g.add(p.piece(geo.boule(28), (x, y, z) => (S(x * 31 + z * 17) * S(y * 37 - x * 11) > 0.86 ? '#7A5A2E' : S(x * 9 + y * 6) * S(z * 8 - y * 5) > 0.45 ? '#FFFBEA' : '#FFEDBE'), { p: [0, 0.27, 0], s: [0.37, 0.34, 0.36] }, 'pate'), ...tour(11, (k, i) => p.piece(geo.boule(16), i % 2 ? '#FFEDBE' : '#FFE6AC', { p: [S(k * TAU) * 0.29, 0.075 + 0.018 * S(i * 2.1), C(k * TAU) * 0.29], s: [0.125 + 0.02 * S(i * 3), 0.092 + 0.015 * S(i * 1.7), 0.12] }, 'pate')));
      g.add(p.piece(nappe(p, 40, 8, (u, v) => { const a = u * TAU, q = v * (0.98 + 0.26 * S(a * 5 + 0.6) + 0.12 * S(a * 3)); return [S(a) * S(q) * 0.395, 0.275 + C(q) * 0.365, C(a) * S(q) * 0.385]; }, true), '#6B3A20', {}, 'mouille'));
      for (let i = 0; i < 16; i++) { const a = i * 2.4, q = 0.25 + 0.045 * i * 0.9, m = p.piece(geo.cyl(1, 1, 6), ['#FF5D8F', '#FFD23F', '#4FC3F0', '#7BD66B', '#FFFFFF'][i % 5], { p: [S(a) * S(q) * 0.4, 0.28 + C(q) * 0.37, C(a) * S(q) * 0.39], r: [i, i * 2, i * 3], s: [0.012, 0.055, 0.012], ombre: false }); g.add(m); }
      const c = p.groupe(g, -0.02, 0.62, 0.02); c.add(p.piece(geo.boule(20), '#D8203F', { p: [0, 0.07, 0], s: [0.1, 0.092, 0.1] }, 'vernis'), p.piece(fuseau([[0, 0.14, 0], [0.02, 0.24, 0], [0.09, 0.32, 0.01]], 0.011, 0.014, { cotes: 6 }), '#5E8A3A')); p.ballant(c, { raideur: 90, amorti: 4, force: 0.5 });
      const e = p.groupe(g, 0.25, 0.42, -0.1); e.rotation.set(-0.1, -0.3, -0.42); p.gaufrette = e; e.add(p.piece(relief(forme([[0, -0.1], ...tour(11, (k) => { const a = -0.62 + k * 1.364; return [S(a) * (0.36 + 0.014 * (Math.round(k * 11) % 2)), C(a) * 0.36 - 0.1]; })]), 0.025, 0.008), (x, y) => (abs(S(atan2(x, y + 0.1) * 16)) < 0.24 || abs(S(hypot(x, y + 0.1) * 34)) < 0.2 ? '#C07F36' : '#F0BE72')));
      let o = 0, s = 0; p.anime((t, dt, q) => { o = suis(o, max(0, q.or), dt, 16); s = suis(s, max(0, -q.or), dt, 7); P.rotation.z = -1.5 * s + 0.05 * S(t * 1.9) + 0.25 * S(t * 9) * o; g.position.y = 0.38 + 0.62 * o; g.rotation.y = 5 * o; g.rotation.z = -0.35 * s; });
      const f = p.piece(galette(p, 1, 1, 0.09, 40), F, { s: 0.001, ombre: false }, 'mouille'); f.userData.libre = true; p.racine.add(f); let w = 0; p.anime((t, dt, q) => { w = suis(w, max(0, (q.ai - 0.7) / 0.3), dt, 2.2); f.visible = w > 0.02; f.scale.set(0.62 * w + 0.01, 0.045, 0.5 * w + 0.01); f.position.set(0, 0.02 - p.racine.position.y, 0.12); }); // la flaque
    },
  },
  // ---------------------------------------------------------------- Pépin : une demi-pastèque qui montre sa chair
  pasteque: {
    matiere: 'mouille', fond: '#2F8F4A', tete: { A: 0.78, H: 1.4, D: 0.56, m: 2.1, n: 2.1 }, cou: 0.2, jambe: 0.24, haut: 0.95,
    peindreT(t) {
      for (let i = 0; i < 12; i++) { const x = -1 + i / 6; t.trait(tour(12, (k) => [x + 0.028 * S(k * 34 + i * 2), 0.02 + 1.46 * k]), 0.05 + 0.02 * (i % 2), '#1C6236', { tour: true }); t.trait(tour(12, (k) => [x + 1 / 12 + 0.02 * S(k * 29 + i), 0.02 + 1.46 * k]), 0.018, '#6FBF5E', { tour: true }); }
      t.ovale(0, 0.7, 0.68, 0.62, '#A9D977').ovale(0, 0.7, 0.635, 0.578, '#F8F9DE').ovale(0, 0.7, 0.592, 0.538, '#FF9A9A').ovale(0, 0.7, 0.565, 0.512, '#F2546A').ovale(0, 0.72, 0.36, 0.3, '#FF6F80'); for (let i = 0; i < 20; i++) { const a = i * 2.4, r = 0.14 + 0.021 * i; t.ovale(C(a) * r, 0.7 + S(a) * r * 0.9, 0.012, 0.03, '#FF9AA6'); }
    },
    yeux: [[0.2, 0.575, 0.104, 0.15]], paupiere: '#D93E58', bouche: { y: 0.4, l: 0.62, style: 'large' }, joues: { x: 0.38, y: 0.45, l: 0.15, c: '#C9243F' },
    bras: { y: 0.42, l: 0.52, r: 0.085, r1: 0.078, rm: 0.105, c: (s) => (S(s * 16) > 0.2 ? '#2F8F4A' : '#1C6236'), main: '#A9D977' }, pattes: { r: 0.1, x: 0.25, c: '#2F8F4A', pied: '#1C6236' },
    batir(p) {
      const V = p.T, bordP = tour(41, (k) => { const a = (k * 41 / 40) * TAU, x = C(a) * 0.665, y = 0.7 + S(a) * 0.608; return [x, y, V.zNu(x, y) + 0.004]; });
      p.tete.add(p.piece(fuseau(bordP, 0.036, 0.036, { seg: 64, cotes: 8 }), '#4FA855', {}, 'mouille')); // l'arête de l'écorce
      const graine = (o) => p.piece(geo.boule(10), (x, y, z) => (z > 0.6 && y > 0.1 ? '#6A4650' : '#2A161E'), o, 'vernis');
      for (const [a, r] of [[0.25, 0.42], [0.75, 0.43], [1.2, 0.4], [1.57, 0.44], [1.95, 0.4], [2.4, 0.43], [2.9, 0.42], [3.5, 0.44], [3.95, 0.42], [4.35, 0.45], [4.71, 0.4], [5.1, 0.45], [5.5, 0.42], [5.95, 0.44], [1.57, 0.27]]) p.surFace(graine({ s: [0.026, 0.044, 0.016] }), C(a) * r * 1.08, 0.7 + S(a) * r * 0.98, 0.002).rotateZ(a - PI / 2);
      const q = p.groupe(p.tete, 0, 1.38, -0.02), k = p.groupe(q); k.add(p.piece(fuseau([[0, -0.04, 0], [0.01, 0.09, 0], [0.07, 0.17, 0.01], [0.17, 0.16, 0.03], [0.18, 0.08, 0.05], [0.11, 0.07, 0.05]], 0.036, 0.013, { seg: 22, cotes: 8 }), '#7FA650')); p.ballant(k, { raideur: 60, amorti: 3, force: 0.8 }); // la queue en tire-bouchon
      k.add(p.piece(nappe(p, 8, 10, (u, v) => { const w = (u - 0.5) * 0.26 * S(PI * min(1, v * 0.94 + 0.06)) ** 0.7 * (1 + 0.3 * S(v * 17)); return [-0.02 - v * 0.34, 0.07 + 0.09 * S(v * 2.6) - 0.1 * abs(u - 0.5), w]; }), (x, y, z) => (abs(z) < 0.012 ? '#A9D977' : '#4FA855'), {}, 'vinyle2'));
      // la rafale : tant que « ai » dure, sept pépins partent de la bouche en cloche
      const tirs = tour(7, () => { const m = graine({ s: 0.001 }); m.userData.libre = true; p.tete.add(m); return m; }), y0 = p.fy(0.4), z0 = V.z(0, y0); let v = 0, ph = 0;
      p.anime((t, dt, a) => { v = max(0, a.ai); ph += dt * 1.5; tirs.forEach((m, i) => { const k = (ph + i / 7) % 1; if (k < 0.06) m.userData.va = v > 0.05; const on = m.userData.va ? 1 : 0; m.position.set((((i * 3) % 7) - 3) * 0.13 * k, y0 + 0.75 * k - 1.35 * k * k, z0 + 0.05 + 1.25 * k); m.rotation.set(k * 9 + i, 0, i); m.scale.set(0.034 * on + 0.001, 0.055 * on + 0.001, 0.022 * on + 0.001); }); });
    },
  },
  // ---------------------------------------------------------------- Tropico : un crooner à la coiffure irréprochable
  ananas: {
    matiere: 'pate', fond: '#EFA92E', tete: { A: 0.5, H: 1.3, D: 0.98, m: 2.5, n: 2, k: -0.05 }, cou: 0.16, jambe: 0.24, haut: 0.98,
    peindreT(t) { for (let i = -6; i < 14; i++) for (const s of [1, -1]) t.trait([[-1 + i * 0.2, 0], [-1 + i * 0.2 + s * 0.8, 1.3]], 0.022, '#B9741A', { tour: true, rond: false }); t.fondu(0, 0.35, '#D98A22'); },
    yeux: [[0.18, 0.62, 0.1, 0.142]], paupiere: '#C98420', bouche: { y: 0.44, l: 0.4, style: 'sourire' }, joues: { x: 0.31, y: 0.49, l: 0.14, c: '#E8623A' },
    bras: { y: 0.42, l: 0.44, r: 0.075, r1: 0.07, rm: 0.098, c: '#C98420', main: '#FFE3A0' }, pattes: { r: 0.092, x: 0.19, c: '#C98420', pied: '#6B3A20' },
    batir(p) {
      const V = p.T, G = new THREE.LatheGeometry([[1, 0], [0.42, 0.72], [0.15, 0.95], [0.1, 1.35], [0, 1.4]].map(([x, y]) => new THREE.Vector2(x, y)), 4); // une écaille : petite pyramide à quatre pans, piquant compris
      semer(p, V, p.niveau === 2 ? 230 : 150, (i, u, y) => { const r = V.a(y) * 0.2 * (p.niveau === 2 ? 1.18 : 1) + 0.012; return p.piece(G.clone(), (x, Y) => (Y > 0.9 ? '#8A5418' : Y > 0.6 ? '#FFE08A' : '#F3B53A'), { s: [r * 0.8, 0.045, r * 0.98] }, 'pate'); }, { y0: 0.03, y1: 1.24, off: -0.006, saute: (u, y) => abs(u - 0.5) < 0.2 && y > 0.42 && y < 1.04 });
      // la couronne : trois rangs de feuilles, toutes à leur place ; « or » donne le coup de tête, « ai » les fait luire et se dresser
      const g = p.groupe(p.tete, 0, 1.25, -0.02), h = p.groupe(g); p.couronne = h; p.ballant(h, { raideur: 60, amorti: 3.4, force: 0.7 });
      const lame = (l, w, c) => p.piece(nappe(p, 6, 9, (u, v) => { const a = u * 2 - 1, e = w * (1 - v) ** 0.75 * (0.62 + 0.9 * v * (1 - v) * 1.6); return [a * e, l * (v - 0.12 * c * v * v * v), 0.05 * a * a * (1 - v) * -1 + c * l * v ** 2.4 * 0.75]; }), (x, y) => (abs(x) < 0.016 ? '#A6DB7A' : y > l * 0.72 ? '#7FC65E' : y < l * 0.2 ? '#2A7040' : '#3F9A4C'), {}, 'vinyle2'), F = [];
      for (const [n, a0, inc, l, w, c] of [[5, 0.3, 0.12, 0.74, 0.1, 0.12], [8, 0.0, 0.4, 0.66, 0.11, 0.42], [10, 0.31, 0.82, 0.52, 0.115, 0.72]]) for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU, o = p.groupe(h), k = p.groupe(o, 0, 0, 0.05 + inc * 0.14); o.rotation.y = a; k.rotation.x = inc; k.add(lame(l * (1 + 0.05 * C(a)), w, c)); F.push([k, inc, i]); }
      let v = 0; p.anime((t, dt, q) => { v = suis(v, q.ai, dt, 10); g.rotation.set(-0.5 * max(0, q.or), 0, 0.5 * (q.or < 0 ? q.or : 0)); F.forEach(([k, a, i]) => { k.rotation.x = a * (1 - 0.55 * max(0, v)) + 0.75 * max(0, -v) * (0.4 + a) + 0.03 * S(t * 1.8 + i); }); });
      const n = p.surFace(new THREE.Group(), 0, 0.4, 0.05, 0.4); n.add(...p.paire((s) => p.piece(nappe(p, 12, 6, (u, w) => { const a = u * TAU; return [s * (0.02 + 0.17 * w), C(a) * (0.03 + 0.065 * w), S(a) * (0.03 + 0.012 * S(w * PI)) + 0.015]; }, true), (x, y) => (abs(S(y * 40)) < 0.25 ? '#B81E3E' : '#E23450'), {}, 'vinyle2')), p.piece(geo.boule(14), '#B81E3E', { p: [0, 0, 0.02], s: [0.042, 0.045, 0.04] }, 'soyeux')); // le nœud papillon
      const m = tenu(p, -0.04); m.add(p.piece(geo.brique(0.3), '#F2559B', { p: [0, 0.16, 0], s: [0.055, 0.5, 0.035] }, 'vernis'), ...tour(10, (_, i) => p.piece(geo.brique(0.2), '#FF8FC0', { p: [-0.055, 0.0 + i * 0.043, 0], s: [0.085, 0.018, 0.02], ombre: false }, 'vernis'))); p.peigne = m;
    },
  },
  // ---------------------------------------------------------------- Pschitt : une bouée à long cou, une valve, et peu de pression
  flamantgonflable: {
    matiere: 'vernis', fond: '#FF7FB2', tete: { A: 0.31, H: 0.56, D: 1.04, m: 2.1, n: 2 }, tronc: { A: 0.34, H: 0.36, D: 1, m: 3, n: 2 }, pivot: 1.14, cou: 0.62, jambe: 0.26, fonte: 0.03,
    peindreT(t) { t.trait([[0, 0.05], [0, 0.6]], 0.012, '#E85C96', { tour: true }); }, yeux: [[0.165, 0.62, 0.086, 0.125]], paupiere: '#E85C96', joues: { x: 0.22, y: 0.4, l: 0.11, c: '#E83E86' },
    bras: { y: 0.95, l: 0.38, r: 0.15, r1: (s) => 0.165 - 0.08 * s * s, plat: 0.42, rentre: -0.27, z: -0.2, k: 0.05, c: (s) => ['#FFFFFF', '#FFC3DB', s], batirMain(p, g, s, br) { [-0.07, 0, 0.07].forEach((x, i) => p.chair.boule(g, i === 1 ? '#FFC3DB' : '#FF9EC6', { p: [x, -0.05 - (i === 1 ? 0.05 : 0), 0], s: [0.055, 0.12, 0.04], r: [0, 0, x * 3], br, k: 0.04 })); } },
    pattes: { r: 0.06, x: 0.19, c: '#FFB02E', k: 0.03, batir(p, g) { g.add(p.piece(nappe(p, 14, 5, (u, v) => { const a = (u - 0.5) * 1.5; return [S(a) * v * 0.24, 0.03 - 0.045 * v + 0.014 * abs(C(u * PI * 3)), -0.05 + C(a) * v * (0.25 + 0.03 * abs(C(u * PI * 3)))]; }), '#FF9A1F', {}, 'vinyle2'), p.piece(geo.boule(12), '#FFB02E', { p: [0, 0.0, 0], s: [0.075, 0.05, 0.09] })); } },
    batir(p) {
      const R = 0.5, r = 0.235, Z = -0.16, a = p.groupe(p.corps, 0, 0.16, Z); p.anneau = a; // l'anneau, ses plis de soudure et son liseré
      const T = new THREE.TorusGeometry(R, r, max(9, Math.round(18 * p.fin)), max(26, Math.round(64 * p.fin))), Q = T.attributes.position; for (let i = 0; i < Q.count; i++) { const t = atan2(Q.getY(i), Q.getX(i)), cx = C(t) * R, cy = S(t) * R, d = hypot(Q.getX(i), Q.getY(i)) - R, k = 1 + 0.028 * S(t * 22) * max(0, abs(d) / r - 0.35); Q.setXYZ(i, cx + (Q.getX(i) - cx) * k, cy + (Q.getY(i) - cy) * k, Q.getZ(i) * k); } T.computeVertexNormals(); T.rotateX(PI / 2);
      a.add(p.piece(T, (x, y, z) => { const t = (atan2(z, x) / TAU + 1.03) * 6; return abs((t % 1) - 0.5) < 0.045 ? '#FFFFFF' : '#FF7FB2'; }, {}, 'vernis'), p.piece(new THREE.TorusGeometry(R + r - 0.004, 0.012, 6, max(26, Math.round(56 * p.fin))), '#FFC3DB', { r: [PI / 2, 0, 0] }, 'vernis'));
      const cou = (x, y, z, s) => (abs(S(s * 25)) < 0.12 ? '#E85C96' : '#FF7FB2'); p.chair.tube(p.corps, [[0, 0.2, 0.28], [0, 0.45, 0.42], [0, 0.74, 0.34], [0, 0.98, 0.1], [0, 1.24, 0.0]], 0.2, 0.15, cou, { os: [p.corps, p.corps, p.tete], k: 0.03, seg: 10, milieu: 0.165 });
      bec(p, 0.37, 0.165, 0.3, 0.36, '#FFF3E6', '#FFD9C4'); p.nez.children.at(-1).add(p.piece(fuseau([[0, 0.02, 0.24], [0, -0.06, 0.34], [0, -0.17, 0.34], [0, -0.23, 0.29]], 0.095, 0.022, { milieu: 0.092, cotes: 12 }), '#2A2433', {}, 'vernis'));
      const h = p.groupe(p.tete, 0, 0.54, -0.04), k = p.groupe(h); k.add(...[-0.5, 0, 0.5].map((q) => p.piece(fuseau([[0, -0.03, 0], [q * 0.12, 0.09, -0.02], [q * 0.3, 0.17, -0.07]], 0.038, 0.012, { cotes: 7 }), '#FF9EC6'))); p.ballant(k, { raideur: 70, amorti: 3, force: 0.8 });
      const q = p.groupe(p.corps, 0, 0.32, Z - R - 0.12), w = p.groupe(q); w.add(...[-0.55, 0, 0.55].map((o) => p.piece(geo.boule(14), o ? '#FFC3DB' : '#FFFFFF', { p: [o * 0.2, 0.13, -0.06], r: [-0.5, 0, -o], s: [0.075, 0.2, 0.05] }))); p.ballant(w, { raideur: 60, amorti: 3, force: 0.9 }); // la queue
      // la valve et son bouchon tenu par une languette ; « or » le fait sauter
      const v = p.groupe(a, S(0.75) * (R + r * 0.72), r * 0.62, C(0.75) * (R + r * 0.72)), b = p.groupe(v, 0, 0.1, 0); v.rotation.set(0.45, 0.75, -0.3); v.add(p.piece(geo.cyl(0.8, 1, 16), '#FFFFFF', { p: [0, 0.03, 0], s: [0.06, 0.09, 0.06] }), p.piece(geo.tore(0.22), '#E9DDE6', { p: [0, 0.0, 0], r: [PI / 2, 0, 0], s: 0.075 }), p.piece(fuseau([[0.05, 0.02, 0], [0.12, 0.05, 0], [0.09, 0.1, 0]], 0.012, 0.012, { cotes: 6 }), '#FFFFFF')); b.add(p.piece(geo.cyl(1, 0.9, 16), '#FFD23F', { s: [0.062, 0.05, 0.062] }), p.piece(geo.boule(12), '#FFD23F', { p: [0, 0.035, 0], s: [0.03, 0.03, 0.03] })); p.valve = v;
      let o = 0, d = 0; p.anime((t, dt, x) => { o = suis(o, max(0, x.or), dt, 18); d = suis(d, max(0, min(1, x.ai)), dt, 6); b.position.set(0.1 * o, 0.1 + 0.1 * o, 0); b.rotation.z = -2.2 * o; a.scale.set(1 + 0.05 * d, 1 - 0.5 * d, 1 + 0.05 * d); a.position.y = 0.16 - 0.1 * d; a.rotation.z = 0.02 * S(t * 1.6) + 0.05 * d * S(t * 31); });
    },
  },
  // ---------------------------------------------------------------- Grosse Vague : combinaison, cheveux salés, planche ; sa vague ne vient que pour les grandes occasions
  surfeuse: allonge(0.48, (v) => ({
    peau: '#D99A66', corpulence: 'athletique', taille: 3.1, coupe: 'long', cheveux: v.cheveux || '#E9C27A', regard: 'amande', iris: 'bleu', cils: 'naturels', sourcils: 'naturels', sourcil: '#9A6A34', levres: '#C9685E', signe: 'rousseur', nez: 'petit', bouche: { l: 0.42 }, joues: '#E8745A', dessous: v.c || '#1F8FA8',
    vetements: [['legging', { c: v.c || '#1F8FA8' }], ['tshirt', { c: v.c || '#1F8FA8', c2: v.c2 || '#FF7A4D', manche: 0.92 }]],
    plus(p) {
      const H = p.c.tronc.H, c = v.c2 || '#FF7A4D', c3 = v.c3 || '#FFC94A'; p.corps.add(p.piece(p.C.peau(H * 0.56, H * 0.74, 0.031, { nu: Math.round(44 * p.fin), nv: 5 }), c, {}, 'vinyle2'), p.piece(p.C.peau(H * 0.46, H * 0.53, 0.031, { nu: Math.round(44 * p.fin), nv: 3 }), c3, {}, 'vinyle2')); // néoprène à bandes, coupé près du corps
      surBras(p, 3, (g, s, r) => g.add(p.piece(geo.tore(0.24), s > 0 ? c : c3, { r: [PI / 2, 0, 0], s: r * 1.24 }), p.piece(geo.tore(0.18), BLANC, { p: [0, 0.05, 0], r: [PI / 2, 0, 0], s: r * 1.24 })));
      p.surFace(p.piece(fuseau([[-0.1, 0.0, 0], [0, 0.02, 0.02], [0.1, 0.0, 0]], 0.02, 0.02, { cotes: 7 }), v.zinc || '#FFFFFF', { ombre: false }), 0, p.fy(0.375), 0.02); p.paire((s) => p.surFace(p.piece(geo.boule(12), v.zinc || '#FFFFFF', { s: [0.07, 0.016, 0.01], ombre: false }), s * 0.24, p.fy(0.31), 0.004)); // la crème solaire de compétition
      const d = p.groupe(p.corps, 0, H * 0.93, 0), P = tour(15, (k) => { const a = (k * 15 / 14 - 0.5) * 2.6, y = -0.13 * C(a) ** 2; return [S(a) * 0.17, y, 0.05 + C(a) * (p.C.z(0, H * 0.86) - 0.02)]; }); d.add(p.piece(fuseau(P, 0.009, 0.009, { cotes: 6 }), '#5A3A24'), p.piece(geo.cone(10), '#FFF8E6', { p: [0, -0.18, P[7][2] + 0.016], r: [PI, 0, 0.1], s: [0.034, 0.085, 0.022] }, 'os')); // une dent (trouvée) en pendentif
      const m = tenu(p, 0), b = planche(p, v), g = p.groupe(m, 0.06, 0.84 - p.corps.position.y - H * 0.5, -0.05); b.rotation.y = -0.25; g.add(b); p.planche = g;
      const s = p.groupe(p.racine, 0, -0.03, 0.04), z = planche(p, v); z.rotation.set(-PI / 2, 0, 0); s.add(z); s.rotation.y = 1.1; s.visible = false; vague(p, v.eau || ['#1B7FA6', '#35B4C9', '#9BE6E6']);
      p.anime((t, dt, q) => { const a = q.ai > 0.3; g.visible = !a; s.visible = a; s.rotation.z = 0.05 * S(t * 5); });
    },
  })),
  // ---------------------------------------------------------------- Claquettes : bob, chemise à fleurs, chaussettes hautes, et l'indice cinquante au poing
  vacancier: personne((v) => ({
    peau: '#F4B391', corpulence: 'tresronde', taille: 2.2, coupe: 'couronne', cheveux: '#B9A48C', pilosite: 'moustache', poil: '#A88F74', regard: 'ronds', iris: 'bleu', sourcils: 'broussailleux', nez: 'large', joues: '#E8553F', bouche: { l: 0.44 }, dessous: '#F4B391', chapeau: true,
    peindreT(t) { t.ovale(0, 0.62, 0.62, 0.17, '#EF8E70').ovale(0, 0.3, 0.24, 0.1, '#EF8E70'); for (const s of [-1, 1]) t.ovale(s * 0.215, 0.44, 0.165, 0.17, '#FBD3BC'); }, // les coups de soleil, et la marque des lunettes
    vetements: [['bermuda', { c: v.short || '#B8864E', c2: '#7A4A26' }], ['chemise', { c: v.c || '#2FA9A0', c2: v.fleur || '#FFF3D6', c3: v.coeur || '#FFC94A', motif: 'fleurs', maille: 1.7, manche: 0.46, bas: 0.17 }]],
    plus(p) {
      const H = p.c.tronc.H; p.corps.add(p.piece(geo.boule(10), '#C97F60', { p: surHabit(p, 0, 0.115, -0.004), s: [0.026, 0.018, 0.012], ombre: false })); // le nombril prend l'air
      const o = coiffe(p, { souple: 90 }), V = coupole(o, o.A * 0.66), c = v.bob || '#FFF3D6'; o.g.add(p.piece(V.dessus(), c, {}, 'tissu'), p.piece(ourlet(o, 0.03, 0.004, 1.5), v.c || '#2FA9A0', { p: [0, 0.03, 0] }), p.piece(bord(o, 0.2, { ep: 0.035, onde: (a, t) => -0.13 * t + 0.012 * S(a * 6) * t }), c, {}, 'tissu'));
      for (const [u, k] of [[0.38, 0.45], [0.62, 0.5], [0.12, 0.45], [0.88, 0.5]]) { const q = V.sommet(u, V.h * k, 0.01), f = (m) => { m.position.copy(q); m.rotation.set(-0.35, atan2(q.x, q.z), 0, 'YXZ'); o.g.add(m); }; f(p.piece(relief(forme(tour(20, (i) => { const n = 0.052 + 0.02 * C(i * TAU * 5); return [C(i * TAU) * n, S(i * TAU) * n]; })), 0.01, 0.005), v.fleur2 || '#FF7A4D')); f(p.piece(geo.boule(8), '#FFC94A', { s: [0.02, 0.02, 0.026], ombre: false })); }
      const y = p.fy(0.335); p.tete.add(p.piece(geo.boule(18), '#FFFFFF', { p: [0, y + 0.012, p.T.z(0, y) + 0.034], s: [0.082, 0.052, 0.04] }, 'mouille')); p.surFace(p.piece(geo.boule(12), '#FFFFFF', { s: [0.075, 0.03, 0.012], ombre: false }, 'mouille'), 0.3, p.fy(0.3), 0.002); // la crème mal étalée
      paire('Claquettes', 0.045, (q, g, m, s) => { const L = '#FFFFFF', R = v.raie || '#D8263A'; g.add(dessus(q, m, L, { mat: 'tricot', g: 0.014, pointe: 0.25 }), semelle(q, m, v.claq || '#23283E', 0.05, { g: 0.045 })); const t = tige(q, m, (x, Y) => ((Y > 0.13 && Y < 0.155) || (Y > 0.18 && Y < 0.205) ? R : L), 0.3, { g: 0.018, mat: 'tricot', rangs: 14 }); g.add(t, q.piece(geo.tore(0.13), L, { p: [0, t.haut, 0], r: [PI / 2, 0, 0], s: t.r }, 'tricot'));
        const z0 = m.z1 - 0.08, h = m.h + m.a, G = nappe(q, 14, 4, (u, w) => { const a = (u - 0.5) * PI * 1.12; return [S(a) * (m.w + 0.045), -m.h + max(0, C(a)) ** 0.7 * (h * (1.03 - 0.24 * w)) + 0.03, z0 - 0.13 + w * 0.15]; }); g.add(q.piece(G, (x, Y, z) => (abs(z - z0 + 0.055) < 0.018 ? '#FFFFFF' : v.claq || '#23283E'), {}, 'vinyle2')); }).poser(p);
      const m = tenu(p, 0.0); m.add(p.piece(geo.cyl(0.94, 1, 26), v.creme || '#FF9A2E', { p: [0, 0.13, 0], s: [0.105, 0.34, 0.08] }, 'vernis'), p.piece(geo.boule(20), v.creme || '#FF9A2E', { p: [0, 0.3, 0], s: [0.099, 0.07, 0.076] }, 'vernis'), p.piece(geo.cyl(0.9, 1, 16), '#FFFFFF', { p: [0, 0.39, 0], s: [0.05, 0.08, 0.05] }), p.piece(geo.cyl(1, 1, 24), '#FFE9A8', { p: [0, 0.14, 0], s: [0.106, 0.16, 0.0815] })); // le flacon familial
      m.add(p.piece(geo.boule(14), '#FFC21F', { p: [0, 0.15, 0.08], s: [0.04, 0.04, 0.012] }), ...tour(8, (k) => p.piece(geo.cyl(1, 1, 6), '#FFC21F', { p: [S(k * TAU) * 0.062, 0.15 + C(k * TAU) * 0.062, 0.084 - 0.14 * (S(k * TAU) * 0.062) ** 2 * 20], r: [0, 0, -k * TAU], s: [0.008, 0.026, 0.006], ombre: false })));
      // giclée de crème, tant que « ai » dure
      const j = tour(5, () => { const q = p.piece(geo.boule(10), '#FFFFFF', { s: 0.001 }, 'mouille'); q.userData.libre = true; m.add(q); return q; }); let f = 0; p.anime((t, dt, q) => { const a = max(0, q.ai); f += dt * 2.6; j.forEach((b, i) => { const k = (f + i / 5) % 1; b.position.set(-0.32 * k, 0.43 + 0.3 * k - 0.55 * k * k, 0.1 * S(i * 2) * k); b.scale.setScalar(a > 0.1 ? 0.045 * (1 - 0.5 * k) : 0.001); }); });
    },
  })),
  // ---------------------------------------------------------------- Coup de Sifflet : visière, bouée-torpille dans le dos, sifflet toujours prêt
  sauveteuse: allonge(0.5, (v) => ({
    peau: '#6E4630', corpulence: 'sablier', taille: 3.4, coupe: 'puffs', cheveux: '#1D1519', regard: 'felins', iris: 'brun', cils: 'longs', sourcils: 'arques', levres: '#A83E4A', nez: 'rond', bouche: { l: 0.4 }, joues: '#B4473E', dessous: v.c || '#E8382E',
    vetements: [['short', { c: v.c || '#E8382E', c2: v.c2 || '#FFD23F' }], ['debardeur', { c: v.c || '#E8382E', c2: v.c || '#E8382E' }]], chaussures: ['tongs', { '#FFD23F': v.c || '#E8382E', '#F2559B': v.c2 || '#FFD23F', '#2FA9C4': '#FFFFFF' }],
    plus(p) {
      const H = p.c.tronc.H, c = v.c || '#E8382E', j = v.c2 || '#FFD23F', V = p.T, yv = p.fy(0.74), A = V.a(yv) + 0.05, B = V.a(yv) * V.D + 0.05, h = p.groupe(p.tete, 0, yv, 0), o = { A, B }; h.rotation.x = -0.1; // la visière : un bandeau et un bec, les cheveux sortent par le haut
      h.add(p.piece(nappe(p, 44, 3, (u, w) => { const a = u * TAU; return [S(a) * (A + 0.02 * S(w * PI)), (w - 0.5) * 0.11, C(a) * (B + 0.02 * S(w * PI))]; }, true), c, {}, 'vinyle2'), p.piece(bord(o, 0.36, { ang: [-1.2, 1.2], avant: (a) => C(a * 1.24) ** 0.6 || 0.02, onde: (a, t) => -0.02 - 0.08 * t * t - 0.1 * a * a * t, ep: 0.04 }), j), p.piece(geo.boule(14), BLANC, { p: [0, 0.0, B + 0.016], s: [0.06, 0.045, 0.016] }), p.piece(geo.tore(0.3), c, { p: [0, 0, B + 0.03], s: [0.034, 0.03, 0.03], ombre: false }));
      p.corps.add(p.piece(geo.tore(0.34, TAU, 26), (x, y) => (abs(S(atan2(y, x) * 2)) > 0.72 ? '#FFFFFF' : c), { p: surHabit(p, p.C.A * 0.5, 0.72, 0.02), r: [0, 0.45, 0], s: 0.058 })); // l'écusson : une bouée couronne
      // la torpille de sauvetage, en travers du dos, et sa sangle
      const t = p.groupe(p.corps, 0, H * 0.56, -ventre(p) - 0.16); t.rotation.z = -0.72; p.torpille = t; t.add(p.piece(geo.capsule(0.13, 0.66, 8, 20), (x, y) => (abs(y) < 0.05 ? '#FFFFFF' : abs(y) > 0.34 ? j : c), { s: [1, 1, 0.8] }, 'vernis'), ...p.paire((s) => p.piece(geo.tore(0.2, PI, 16), '#23283E', { p: [0, s * 0.2, -0.09], r: [PI / 2, 0, PI / 2], s: [0.09, 0.06, 0.09] }))); p.ballant(t, { raideur: 120, amorti: 5, force: 0.3 });
      const a = p.C.A; ruban(p, p.corps, [[-a * 0.72, H * 0.96, -0.02], surHabit(p, -a * 0.55, 0.84, 0.034), surHabit(p, 0, 0.62, 0.034), surHabit(p, p.C.a(H * 0.42) * 0.7, 0.42, 0.036), surHabit(p, p.C.a(H * 0.37) * 0.93, 0.37, 0.02)], 0.027, j);
      // le sifflet : au bout de son cordon, il saute à la bouche avec « ai »
      const s = p.groupe(p.corps), cy = H * 0.7, z0 = p.C.z(0, cy) + 0.06, yb = p.c.pivot + p.yb, zb = p.T.z(0, p.yb) + 0.05; s.add(p.piece(geo.cyl(1, 1, 18), '#FFD23F', { r: [0, 0, PI / 2], s: [0.05, 0.055, 0.05] }, 'metal'), p.piece(geo.brique(0.2), '#FFD23F', { p: [0, 0.03, -0.055], s: [0.05, 0.036, 0.1] }, 'metal'), p.piece(geo.boule(8), MARINE, { p: [0, 0.05, 0.0], s: [0.016, 0.01, 0.02], ombre: false }), p.piece(geo.tore(0.3), '#D5DBE8', { p: [0, -0.02, 0.055], s: 0.02 }, 'metal'));
      const cordon = p.paire((q) => { const m = p.piece(geo.cyl(1, 1, 6), v.cordon || '#FFFFFF', {}); m.userData.libre = true; p.corps.add(m); return [m, V3(q * 0.17, H * 0.97, 0.05)]; }), D = V3(), Y = V3(0, 1, 0); let k = 0;
      p.anime((T, dt, q) => { k = suis(k, max(0, min(1, q.ai)), dt, 14); s.position.set(0.03 * (1 - k), cy + (yb - cy) * k + 0.22 * S(k * PI) * 0.3, z0 + (zb - z0) * k + 0.12 * S(k * PI)); s.rotation.set(0.5 * (1 - k), 0, 0.12 * S(T * 40) * (k > 0.9 ? 1 : 0)); for (const [m, P] of cordon) { D.copy(s.position); D.z += 0.03 * (1 - k); D.sub(P); const L = D.length(); m.position.copy(P).addScaledVector(D, 0.5); m.quaternion.setFromUnitVectors(Y, D.divideScalar(L)); m.scale.set(0.008, L, 0.008); } });
    },
  })),
};

// ================= les couleurs =================
const R = (id, nom, c, t = {}, o = {}) => ({ id, nom, c, t, ...o }), H_ = (id, nom, c, v = {}) => ({ id, nom, c, v });
const FIXE = (...l) => Object.fromEntries(l.map((c) => [c, c]));
const GAUFRE = FIXE('#E3A857', '#A8682A', '#F6CE88', '#D9974A', '#C07F36', '#F0BE72', '#8A5230'), VERMI = FIXE('#FFD23F', '#4FC3F0', '#7BD66B', '#FF5D8F');
export const ROBES = {
  cornet: [R('fraise', 'Fraise vanille', '#F7B7C8'), R('menthe', 'Menthe chocolat', '#8EDCC0', { '#F7AFC4': '#9BE3CB', '#F296B2': '#7CCFB4', '#E8688E': '#5A3420', '#FFD9E3': '#7A4A2E', '#E88FAA': '#62B79C', '#F0567E': '#F2838E', '#FFEDBE': '#8A5636', '#FFE6AC': '#7A4A2E', '#FFFBEA': '#9A6442', '#7A5A2E': '#F7E3C8', '#6B3A20': '#FFF6E6', ...GAUFRE, ...VERMI }), R('myrtille', 'Myrtille citron', '#A99BE8', { '#F7AFC4': '#B4A6F0', '#F296B2': '#9685DE', '#E8688E': '#5B45A8', '#FFD9E3': '#E6DFFF', '#E88FAA': '#8472CC', '#F0567E': '#E8609E', '#FFEDBE': '#FFE978', '#FFE6AC': '#FFDD55', '#FFFBEA': '#FFF6C0', '#7A5A2E': '#E0B422', '#6B3A20': '#C9286A', ...GAUFRE, ...VERMI })],
  pasteque: [R('rouge', 'Bien mûre', '#E5475A'), R('jaune', 'Chair jaune', '#FFC93C', { '#F2546A': '#FFC83A', '#FF6F80': '#FFD75E', '#FF9A9A': '#FFE08A', '#FF9AA6': '#FFE9A0', '#D93E58': '#E8A81E', '#C9243F': '#F2822E', ...FIXE('#F8F9DE', '#A9D977', '#2F8F4A', '#1C6236', '#6FBF5E', '#4FA855', '#7FA650') }), R('nuit', 'Écorce de nuit', '#24483F', { '#2F8F4A': '#2B4B45', '#1C6236': '#152C2A', '#6FBF5E': '#4E8577', '#4FA855': '#3A6A5E', '#A9D977': '#8CC9B0', '#F2546A': '#F0709A', '#FF6F80': '#FF92B4', '#FF9A9A': '#FFC0D2', '#D93E58': '#D24E80', '#C9243F': '#C02E68', ...FIXE('#F8F9DE') })],
  ananas: [R('dore', 'Mûr à point', '#F2B632'), R('rose', 'Ananas rose', '#F58BA8', { '#EFA92E': '#F48CAA', '#B9741A': '#C9527C', '#D98A22': '#DD6A90', '#F3B53A': '#F9A3BC', '#FFE08A': '#FFD3DF', '#8A5418': '#9A3560', '#C98420': '#D9668E', '#FFE3A0': '#FFE6D8', '#E8623A': '#E03E72', '#F2559B': '#2FA9A0', '#FF8FC0': '#7FDCD0', '#E23450': '#2F8F9C', '#B81E3E': '#1E6C7C', ...FIXE('#6B3A20', '#3F9A4C', '#2A7040', '#7FC65E', '#A6DB7A') }), R('platine', 'Teinture platine', '#EDE6CC', { '#3F9A4C': '#F1E6BE', '#2A7040': '#C9B684', '#7FC65E': '#FFF8DE', '#A6DB7A': '#FFFFFF', '#F2559B': '#4FA8F0', '#FF8FC0': '#A8D8FF', '#E23450': '#3A3F6E', '#B81E3E': '#23284E', ...FIXE('#EFA92E', '#F3B53A', '#FFE08A', '#B9741A', '#D98A22', '#C98420', '#8A5418', '#FFE3A0', '#6B3A20') })],
  flamantgonflable: [R('rose', 'Rose piscine', '#FF7FB2'), R('cygne', 'Version cygne', '#F4F6FC', { '#FF7FB2': '#F6F8FF', '#E85C96': '#B9C4DE', '#FF9EC6': '#DDE5F6', '#FFC3DB': '#C9D5EE', '#FFF3E6': '#FF9A2E', '#FFD9C4': '#E07C16', '#E83E86': '#F79AB4', ...FIXE('#FFB02E', '#FF9A1F', '#FFD23F') }), R('lagon', 'Lagon', '#3FC8D8', { '#FF7FB2': '#45CBDA', '#E85C96': '#1F98AC', '#FF9EC6': '#8BE6EC', '#FFC3DB': '#C2F5F4', '#E83E86': '#F0709A', ...FIXE('#FFB02E', '#FF9A1F', '#FFD23F', '#FFF3E6', '#FFD9C4') })],
  surfeuse: [H_('lagon', 'Lagon', '#2AA9C0'), H_('corail', 'Corail', '#F0644A', { c: '#E8583F', c2: '#FFE08A', c3: '#2B3A67', cheveux: '#7A4326', planche: ['#FFF6E2', '#2B3A67', '#FF9A6B', '#E8583F'], zinc: '#FFE27A' }), H_('nuit', 'Session de nuit', '#2B2E4E', { c: '#2B2E4E', c2: '#3FE0C8', c3: '#F06AC0', cheveux: '#F0A0C8', planche: ['#ECE9FF', '#6B4FD0', '#3FE0C8', '#F06AC0'], eau: ['#2A2F78', '#4B5CC8', '#7FE8E0'], zinc: '#6FE8D8' })],
  vacancier: [H_('hibiscus', 'Hibiscus', '#2FA9A0'), H_('coucher', 'Coucher de soleil', '#F2703A', { c: '#F0683A', fleur: '#FFE3A0', coeur: '#C9283E', short: '#4F8FB0', bob: '#FFE9B8', fleur2: '#C9283E', creme: '#3FA8E0', claq: '#7A3A24', raie: '#2F6FC4' }), H_('marin', 'Bleu carte postale', '#3E6FD0', { c: '#3563C4', fleur: '#FFFFFF', coeur: '#FFD23F', short: '#E2574A', bob: '#FFFFFF', fleur2: '#3FA8E0', creme: '#FFD23F', claq: '#E23B4E', raie: '#3563C4' })],
  sauveteuse: [H_('rouge', 'Rouge réglementaire', '#E8382E'), H_('jaune', 'Jaune et bleu', '#FFC928', { c: '#FFC21F', c2: '#2456C0', cordon: '#2456C0' }), H_('nuit', 'Équipe du soir', '#F2559B', { c: '#E03E86', c2: '#35D8C8', cordon: '#35D8C8' })],
};

// ================= les caractères =================
// Rappel : p.g et p.d = [écart, pli, avant, allonge] ; ai et or : les deux canaux propres à chaque personnage
const PLANCHE = (x) => vise(x, x.c.tronc.A + 0.3, x.c.tronc.H * 0.5, 0.14, -0.5);
const GUET = (x, k = 0) => visage(x, 0.3, 0.4, 0.56, -1.2 + 0.1 * k, x.brasG);
const SHAKA = (x, w) => { const a = vise(x, 0.74, x.c.pivot + 0.16, 0.42, 0.9, x.brasG); a[1] += w; return a; };
export const CARACTERES = {
  // Deux-Boules : elle prend tout à cœur, et elle fond
  cornet: {
    voix: { f: 340, w: 'triangle', v: 'ai', vit: 1.15, chute: 0.15 }, rythme: 5.6,
    repos(t, p) { p.e = 1 + 0.018 * S(t * 1.7); p.ai = 0.22 + 0.14 * S(t * 0.6); p.px = 0.03 * S(t * 0.85); const a = 0.05 * S(t * 1.7); p.g = [0.85 + a, -0.7, 0.2, 0.75]; p.d = [0.85 - a, -0.7, 0.2, 0.75]; p.tz = 0.05 * S(t * 0.85); },
    pense(t, p, x) { const s = min(1, t / 3); p.ai = 0.3 + 0.4 * s; p.e = 1 - 0.07 * s; p.bouche = t % 2 < 1.1 ? 'grimace' : 'oh'; p.gx = S(t * 2.2) * 0.8; p.gy = 0.4; const w = S(t * 17); p.d = vise(x, 0.62 + 0.05 * w, 1.1, 0.42, -0.8 + 0.35 * w); p.g = vise(x, 0.62 - 0.05 * w, 1.1, 0.42, -0.8 - 0.35 * w, x.brasG); p.px = 0.02 * S(t * 13); x.une('g' + floorT(t), t % 1.3 > 0.7, () => { x.emettre('goutte', 2, { y: x.hauteur * 0.85 }); x.dire('halete'); }); },
    repondu(t, p, x) { const f = 1 - doux((t - 0.75) / 0.25); p.ai = 0.05; p.px = 0.022 * S(t * 60) * f; p.yeux = t < 0.8 ? 'ferme' : 'joie'; p.bouche = t < 0.8 ? 'grimace' : 'rire'; p.g = vise(x, -0.02, 0.62, 0.62, -1.7, x.brasG); p.d = vise(x, -0.02, 0.48, 0.62, -1.7); p.e = 1.05; x.une('c', t > 0.05, () => { x.dire('castagnette'); x.emettre('fumee', 4, { y: x.hauteur * 0.6 }); }); x.une('o', t > 0.85, () => x.dire('soupir')); }, // un grand frisson, et la voilà refroidie
    joie(t, p, x) { // la deuxième boule jongle, elle se rattrape elle-même
      const d = 0.72, k = (t % d) / d; p.or = bosse(k, 0.04, 0.96) * 0.85; p.ai = 0; p.yeux = 'joie'; p.bouche = 'rire'; p.e = 1 + 0.1 * S(k * PI) - 0.12 * (k < 0.08 ? 1 : 0); const u = S(t * 8.7); p.g = [2.2 + 0.3 * u, 0.4, 0.25, 0.95]; p.d = [2.2 - 0.3 * u, 0.4, 0.25, 0.95]; p.ry = t > 1.44 && t < 2.16 ? doux((t - 1.44) / 0.72) * TAU : 0; p.gy = 1; p.gx = 0;
      for (let i = 0; i < 4; i++) x.une('s' + i, t > i * d + 0.02, () => { x.bondir(0.26 + 0.06 * i, 0.46); x.dire(i % 2 ? 'rire' : 'boing', 0.9); x.emettre('sucre', 10, { y: x.hauteur }); });
    },
    peine(t, p, x) { const a = doux(t / 1.1), g = doux((t - 0.35) / 0.8); p.ai = a; p.or = -g; p.e = 1 - 0.24 * a; p.yeux = 'triste'; p.bouche = t < 0.9 ? 'oh' : 'triste'; p.px = 0.12 * g + 0.02 * S(t * 2); p.d = va([0.85, -0.7, 0.2, 0.75], vise(x, 0.86, 0.8, 0.22, 0.8), g); p.g = va([0.85, -0.7, 0.2, 0.75], vise(x, 0.3, 0.95, 0.55, -1.4, x.brasG), g); p.tz = -0.12 * g; x.une('f', t > 0.1, () => x.dire('fond')); x.une('s', t > 0.95, () => { x.dire('splotch'); x.def.choc(0.5); }); x.une('l', t > 1.5, () => { x.emettre('larme', 3, { y: x.hauteur * 0.6, z: 0.6 }); x.dire('snif'); }); },
    gestes: {
      // une goutte lui échappe : elle se la lèche d'un air coupable
      tic: [2.3, (k, p, x) => { const a = cloche(k, 0.2, 0.8); p.ai = 0.5 * (1 - doux(k / 0.6)); p.d = va(p.d, vise(x, 0.1, 0.83, 0.68, -1.3), a); p.bouche = k > 0.24 && k < 0.7 ? 'langue' : k >= 0.7 ? 'rire' : 'oh'; p.yeux = k > 0.7 ? 'joie' : k > 0.3 ? 'mi' : 'ouvert'; p.tx = 0.16 * a; p.tz = 0.14 * S(k * 26) * a; p.gy = -0.8; p.gx = 0.2; x.une('l', k > 0.28, () => x.dire('lape')); x.une('m', k > 0.52, () => x.dire('lape')); x.une('r', k > 0.76, () => x.dire('content')); }],
      // elle vérifie, d'un doigt, que la deuxième boule tient toujours
      bis: [1.9, (k, p, x) => { const a = cloche(k, 0.2, 0.8); p.d = va(p.d, vise(x, 0.46, 1.36, 0.16, -0.5), a); p.gy = 1; p.gx = 0.3; p.or = -0.2 * bosse(k, 0.3, 0.46) + 0.12 * bosse(k, 0.46, 0.6) - 0.1 * bosse(k, 0.6, 0.72); p.bouche = k > 0.3 && k < 0.7 ? 'oh' : 'repos'; p.o = 1.2; p.tz = -0.08 * a; x.une('b', k > 0.3, () => x.dire('gloup')); x.une('s', k > 0.8, () => x.dire('soupir')); }],
      // elle soulève sa deuxième boule comme un chapeau
      salut: [1.8, (k, p, x) => { const a = cloche(k, 0.22, 0.76), h = doux((k - 0.2) / 0.16) * (1 - doux((k - 0.68) / 0.12)); p.d = va(p.d, vise(x, 0.44, 1.34 + 0.12 * h, 0.12, -0.5), a); p.or = 0.36 * h; p.yeux = 'joie'; p.bouche = 'rire'; p.pz = 0.14 * h; p.tz = -0.1 * a; x.une('p', k > 0.22, () => x.dire('pop', 1)); x.une('c', k > 0.36, () => x.dire('parle', 3)); x.une('q', k > 0.78, () => x.dire('splotch')); }],
    },
  },
  // Pépin : ne s'arrête de parler que pour cracher un pépin
  pasteque: {
    voix: { f: 210, w: 'sawtooth', v: 'ao', vit: 1.5, chute: -0.05 }, rythme: 5,
    repos(t, p) { const bla = S(t * 0.8) > -0.25; p.bouche = bla ? (S(t * 13) > 0 ? 'parle' : 'rire') : 'repos'; p.rz = 0.045 * S(t * 1.5); p.g = [0.85 + 0.3 * S(t * 2.7), -0.8 + 0.7 * S(t * 2.1), 0.75, 1]; p.d = [0.85 + 0.3 * S(t * 2.3 + 2), -0.8 + 0.7 * S(t * 2.9), 0.75, 1]; if (!bla) deux(p, [0.45, -0.3, 0.2, 1]); p.ty = 0.12 * S(t * 0.7); p.e = 1 + 0.012 * S(t * 6) * (bla ? 1 : 0); },
    pense(t, p, x) { // les deux mains sur la bouche : elle sait, elle ne dira rien, elle va exploser
      const g = min(1, t / 2.6); p.g = vise(x, 0.12, 0.57, 0.6, -1.3, x.brasG); p.d = vise(x, 0.1, 0.5, 0.64, -1.3); p.o = 1.05 + 0.25 * g; p.gx = 0.8 * S(t * 1.4); p.gy = 0.6; p.px = 0.03 * g * S(t * 28); p.bouche = 'grimace'; p.e = 1 + 0.05 * g; x.une('h' + floorT(t), t % 1.3 > 0.6, () => x.dire('grommelle')); },
    repondu(t, p, x) { const k = min(1, t / 0.55), r = doux((t - 0.75) / 0.2); p.d = va(vise(x, 0.3 - 0.6 * doux(k), 0.55, 0.66, -1.2), [1.5, 0.3, 0.9, 1.15], r); p.g = [0.5, -0.4, 0.3, 1]; p.bouche = t < 0.75 ? 'plat' : 'repos'; p.yeux = 'malin'; p.tz = 0.08; x.une('z', t > 0.05, () => x.dire('toupie')); x.une('p', t > 0.8, () => x.dire('pop', 1)); }, // elle se ferme la bouche à fermeture éclair et jette la clé
    joie(t, p, x) { // la roue, deux fois, en arrosant tout le monde
      const a = doux((t - 0.35) / 0.95), b = doux((t - 1.55) / 0.95); p.pivot = 0.46; p.rz = -TAU * a + TAU * b; p.dx = 0.42 * S(a * PI) * 0 + 0.34 * (a - b); p.ai = (t > 0.3 && t < 1.3) || (t > 1.5 && t < 2.5) ? 1 : 0; p.bouche = 'rire'; p.yeux = 'joie'; deux(p, [2.0, 0.1, 0.1, 1.2]); p.jg = [0.35, 0, 0, 1]; p.jd = [0.35, 0, 0, 1];
      x.une('a', t > 0.1, () => x.dire('wahou')); x.une('b', t > 0.4, () => x.dire('toupie')); x.une('c', t > 1.6, () => x.dire('toupie')); x.une('d', t > 2.5, () => { x.bondir(0.45, 0.5); x.dire('rire'); x.emettre('confetti', 12, { y: x.hauteur }); });
    },
    peine(t, p, x) { const a = doux(t / 0.6); p.yeux = 'triste'; p.bouche = S(t * 11) > 0 ? 'triste' : 'oh'; p.pivot = 0.02; p.rz = 0.2 * S(t * 2.6) * a; p.e = 1 - 0.08 * a; p.g = vise(x, 0.3, 0.98, 0.45, -1.5, x.brasG); p.d = vise(x, 0.3, 0.98, 0.45, -1.5); p.ai = t > 0.9 && t < 2.3 ? 0.5 : 0; x.une('s', t > 0.1, () => x.dire('oh')); x.une('p', t > 0.8, () => x.dire('parle', 7)); x.une('l', t > 1.1, () => x.emettre('larme', 4, { y: x.hauteur * 0.5, z: 0.5 })); x.une('n', t > 2.2, () => x.dire('snif')); },
    gestes: {
      // rafale de pépins, joues gonflées
      tic: [2.1, (k, p, x) => { const g = doux(k / 0.25), f = k > 0.3 && k < 0.8; p.e = 1 + 0.06 * g * (k < 0.3 ? 1 : 0); p.bouche = k < 0.3 ? 'plat' : f ? 'oh' : 'rire'; p.yeux = f ? 'ferme' : k > 0.8 ? 'joie' : 'malin'; p.ai = f ? 1 : 0; p.pz = f ? 0.06 + 0.04 * S(k * 90) : -0.08 * g; p.tx = f ? 0 : -0.1 * g; deux(p, va(p.g, [1.0, -1.6, 0.2, 1], g)); x.une('i', k > 0.04, () => x.dire('inspire')); for (let i = 0; i < 4; i++) x.une('t' + i, k > 0.31 + i * 0.12, () => x.dire('pop', i)); }],
      // toc toc toc : est-elle mûre ? Elle s'ausculte, elle est satisfaite
      bis: [2.2, (k, p, x) => { const a = cloche(k, 0.14, 0.82), c = k > 0.16 && k < 0.5 ? abs(S((k - 0.16) * 27.7)) : 0; p.d = va(p.d, vise(x, 0.6 + 0.1 * c, 0.98, 0.3, -1.1), a); p.g = va(p.g, [0.4, -0.3, 0.2, 1], a); p.tz = 0.12 * a; p.gx = 0.9; p.gy = 0.3; p.bouche = k < 0.55 ? 'plat' : 'rire'; p.yeux = k > 0.6 ? 'joie' : k > 0.5 ? 'mi' : 'ouvert'; for (let i = 0; i < 3; i++) x.une('t' + i, k > 0.2 + i * 0.112, () => { x.dire('tapote'); x.def.choc(0.15); }); x.une('o', k > 0.64, () => x.dire('content')); }],
      // un bonjour, trois anecdotes, un au revoir
      salut: [2.0, (k, p, x, s) => { p.bouche = S(s * 22) > 0 ? 'parle' : 'rire'; p.yeux = k > 0.6 ? 'joie' : 'ouvert'; p.d = [2.2, 0.5 + 0.5 * S(s * 15), 0.3, 1.15]; p.g = [1.1 + 0.4 * S(s * 9), -1 + 0.6 * S(s * 11), 0.8, 1.05]; p.rz = 0.09 * S(s * 7); x.une('a', k > 0.03, () => x.dire('parle', 8)); x.une('b', k > 0.5, () => x.dire('parle', 6)); }],
    },
  },
  // Tropico : crooner. Rien ne presse, sauf l'épi
  ananas: {
    voix: { f: 125, w: 'triangle', v: 'ou', vit: 0.85, chute: -0.2 }, rythme: 5.4,
    repos(t, p, x) { p.px = 0.035 * S(t * 1.5); p.to = 0.1 * S(t * 1.5); p.g = [1.35, -2.3, 0.05, 1.25]; p.d = [0.55 + 0.05 * S(t * 1.5), -0.5, 0.45, 1]; p.jd = [0.18, 0, 0.12 * max(0, S(t * 3)), 1]; p.yeux = S(t * 0.55) > 0.3 ? 'malin' : 'ouvert'; p.bouche = 'repos'; p.tz = 0.05 * S(t * 0.75); void x; },
    pense(t, p, x) { const k = (t % 1.5) / 1.5; p.yeux = 'mi'; p.gy = 0.9; p.gx = 0.4; p.d = vise(x, 0.42 + 0.04 * S(k * TAU), 1.2 + 0.22 * S(k * PI), 0.32, -0.7); p.g = [1.35, -2.3, 0.05, 1.25]; p.tz = -0.12; p.or = 0.1 * S(k * PI); p.bouche = 'plat'; x.une('p' + floorT(t, 1.5), k > 0.2, () => x.dire('froufrou')); },
    repondu(t, p, x) { const a = bosse(t, 0.05, 0.7); p.or = 1.1 * a; p.tx = -0.25 * a; p.ty = 0.35 * a; p.yeux = t > 0.55 ? 'malin' : 'ferme'; p.bouche = 'rire'; p.d = t > 0.55 ? [1.35, 1.3, 0.75, 1.1] : [0.55, -0.5, 0.45, 1]; p.g = [1.35, -2.3, 0.05, 1.25]; x.une('f', t > 0.08, () => x.dire('froufrou')); x.une('e', t > 0.6, () => { x.emettre('eclat', 5, { x: 0.3, y: x.hauteur, z: 0.4 }); x.dire('clic'); }); },
    joie(t, p, x) { // le peigne devient micro : couplet, déhanché, note finale à genou
      const f = doux((t - 2.1) / 0.3), w = S(t * 6.6); p.d = va(vise(x, 0.14, 0.52, 0.6, -1.5), vise(x, 0.1, 0.62, 0.66, -1.4), f); p.g = va([1.5 + 0.35 * w, 0.5, 0.5, 1.15], [2.7, 0.15, 0.2, 1.3], f); p.px = 0.12 * w * (1 - f); p.to = -0.35 * w * (1 - f); p.pz = -0.16 * f; p.ai = f; p.or = 0.3 * max(0, S(t * 6.6 + 1)) * (1 - f); p.yeux = f > 0.5 ? 'ferme' : 'joie'; p.bouche = f > 0.5 ? 'oh' : S(t * 13) > 0 ? 'rire' : 'parle'; p.b = 1 + 0.4 * f; p.jg = [0.3, 0, 0.35 * w * (1 - f), 1]; p.jd = [0.3, 0, -0.35 * w * (1 - f), 1];
      x.une('r', t > 0.05, () => x.dire('riff')); for (let i = 0; i < 4; i++) x.une('n' + i, t > 0.2 + i * 0.5, () => { x.emettre('note', 3, { y: x.hauteur }); x.dire('clac'); }); x.une('v', t > 2.15, () => { x.dire('wahou'); x.emettre('petale', 10, { y: x.hauteur + 0.4 }); x.def.choc(0.4); });
    },
    peine(t, p, x) { // la coiffure s'effondre ; c'est cela, le drame
      const a = doux((t - 0.15) / 0.35), b = doux((t - 1.1) / 0.4); p.ai = -a; p.yeux = b > 0.5 ? 'triste' : 'ouvert'; p.o = 1 + 0.45 * a * (1 - b); p.bouche = b > 0.5 ? 'triste' : 'oh'; p.g = va(vise(x, 0.36, 1.06, 0.3, -1.2, x.brasG), [0.2, 0.1, 0.1, 1], b); p.d = va(vise(x, 0.36, 1.06, 0.3, -1.2), vise(x, 0.3, 1.14 + 0.08 * S(t * 9), 0.42, -1), b); p.gy = 0.9; p.gx = 0; p.pz = 0.16 * b; p.e = 1 - 0.08 * b; x.une('c', t > 0.15, () => { x.dire('eclat'); x.emettre('petale', 5, { y: x.hauteur }); }); x.une('o', t > 0.45, () => x.dire('oh')); x.une('s', t > 1.4, () => x.dire('soupir')); x.une('t', t > 2.1, () => x.dire('froufrou')); },
    gestes: {
      // trois coups de peigne, un coup d'œil : parfait
      tic: [2.6, (k, p, x) => { const a = cloche(k, 0.14, 0.78), c = k > 0.14 && k < 0.7 ? ((k - 0.14) / 0.187) % 1 : 0; p.d = va(p.d, vise(x, 0.32 - 0.08 * c, 1.18 + 0.24 * c, 0.4 - 0.3 * c, -0.8), a); p.tx = 0.1 * a; p.tz = -0.14 * a; p.or = 0.35 * bosse(c, 0.3, 1) * a; p.gy = 0.9; p.gx = 0.2; p.yeux = k > 0.74 ? 'malin' : 'ferme'; p.bouche = k > 0.74 ? 'rire' : 'plat'; for (let i = 0; i < 3; i++) x.une('c' + i, k > 0.18 + i * 0.187, () => x.dire('froufrou')); x.une('e', k > 0.78, () => { x.emettre('eclat', 4, { y: x.hauteur, z: 0.4 }); x.dire('eclat'); }); }],
      // le grand mouvement de tête au ralenti
      bis: [2.0, (k, p, x) => { const e = doux(k / 0.7), r = 1 - doux((k - 0.72) / 0.28); p.tx = (0.35 * bosse(k, 0, 0.35) - 0.35 * bosse(k, 0.3, 0.8)); p.ty = (-0.8 + 1.5 * e) * r * min(1, k * 6); p.or = -0.8 * bosse(k, 0.05, 0.36) + 1.2 * bosse(k, 0.36, 0.85); p.yeux = k < 0.72 ? 'ferme' : 'malin'; p.bouche = k > 0.7 ? 'rire' : 'repos'; p.d = [0.7, -0.9, 0.4, 1]; x.une('f', k > 0.3, () => x.dire('froufrou')); x.une('w', k > 0.72, () => x.dire('ricane')); }],
      // révérence de fin de concert
      salut: [2.0, (k, p, x) => { const a = cloche(k, 0.25, 0.72); p.pz = 0.5 * a; p.g = va(p.g, [1.5, 0.3, -0.35, 1.2], a); p.d = va(p.d, vise(x, 0.04, 0.42, 0.6, -1.7), a); p.yeux = a > 0.5 ? 'ferme' : 'malin'; p.bouche = 'rire'; p.or = 0.3 * bosse(k, 0.72, 0.95); x.une('p', k > 0.08, () => x.dire('parle', 3)); x.une('f', k > 0.3, () => x.dire('froufrou')); }],
    },
  },
  // Pschitt : grand enthousiasme, faible pression
  flamantgonflable: {
    voix: { f: 460, w: 'square', v: 'ao', vit: 0.9, chute: -0.45 }, rythme: 6,
    repos(t, p) { p.rz = 0.05 * S(t * 1.3); p.pivot = 0.12; p.dy = 0.03 + 0.03 * S(t * 1.7); p.ty = 0.3 * S(t * 0.5); p.tz = 0.08 * S(t * 1.3 + 1); p.g = [2.15 + 0.1 * S(t * 1.7), 0.5, -0.1, 0.95]; p.d = [2.15 + 0.1 * S(t * 1.7), 0.5, -0.1, 0.95]; if (S(t * 0.45) > 0.1) p.jd = [0.35, -1.9, 0.5, 0.95]; p.ai = 0.05; }, // sur une patte, comme il se doit
    pense(t, p, x) { const c = t % 2.4, d = c < 1.9 ? doux(c / 1.9) : 1 - doux((c - 1.9) / 0.35); p.ai = 0.75 * d; p.e = 1 - 0.17 * d; p.tx = 0.42 * d; p.yeux = d > 0.5 ? 'mi' : 'ouvert'; p.tz = 0.2 * d; p.gy = -0.6 * d; p.gx = 0.3; deux(p, [2.15 - 1.0 * d, 0.5 - 0.4 * d, 0, 1]); p.bouche = c > 1.9 ? 'oh' : 'plat'; const n = Math.floor(t / 2.4); x.une('p' + n, c > 0.2, () => x.dire('pschit')); x.une('i' + n, c > 1.92, () => { x.dire('inspire'); x.dire('boing', 0.7); }); }, // l'effort le vide, il se regonfle d'un coup de tête
    repondu(t, p, x) { const k = min(1, t / 0.3); p.e = 0.82 + 0.3 * doux(k) - 0.08 * doux((t - 0.35) / 0.2); p.ai = 0; p.yeux = 'joie'; p.bouche = 'rire'; deux(p, [1.9 + 0.2 * S(t * 20), 0.3, 0, 1.1]); p.tx = -0.12; x.une('g', t > 0.02, () => x.dire('gloup')); x.une('p', t > 0.28, () => { x.dire('pop', 1); x.def.choc(0.5); }); },
    joie(t, p, x) { // le bouchon saute : il traverse la scène comme un ballon qu'on lâche, puis se regonfle, digne
      const v = t > 0.3 && t < 2.0, k = max(0, min(1, (t - 0.3) / 1.7)), f = S(k * PI); p.or = t > 0.2 && t < 2.35 ? 1 : 0; p.pivot = 0.4; if (v) { p.dx = 0.42 * S(k * 15) * f; p.dy = 0.75 * f + 0.14 * S(k * 23) * f; p.rz = 0.9 * S(k * 15 + 1) * f; p.ry = 1.1 * S(k * 11) * f; p.jg = [0.5, -0.6, 0.4 * S(t * 30), 1]; p.jd = [0.5, -0.6, -0.4 * S(t * 30), 1]; } else p.dy = 0; const g = doux((t - 2.0) / 0.12), r = doux((t - 2.35) / 0.45); p.ai = 0.55 * k + 0.45 * g - r; p.e = 1 - 0.3 * g + 0.34 * r; p.yeux = v ? 'croix' : r > 0.3 ? 'joie' : 'ouvert'; p.bouche = 'rire'; deux(p, v ? [2.0 + 0.5 * S(t * 34), 0.2, 0, 1.1] : [0.7 + 1.4 * r, 0.3, 0, 1]); p.tx = 0.25 * g - 0.35 * r;
      x.une('b', t > 0.2, () => x.dire('pop', 2)); for (let i = 0; i < 3; i++) x.une('z' + i, t > 0.32 + i * 0.5, () => { x.dire('pschit'); x.emettre('fumee', 4, { x: 0.2 * (i - 1), y: x.hauteur * 0.4 }); }); x.une('s', t > 2.0, () => { x.dire('splotch'); x.def.choc(0.8); }); x.une('g', t > 2.38, () => { x.dire('gloup'); x.emettre('confetti', 10, { y: x.hauteur }); }); x.une('c', t > 2.6, () => x.dire('couac'));
    },
    peine(t, p, x) { const a = doux((t - 0.15) / 1.8); p.or = t > 0.1 ? 1 : 0; p.ai = a; p.e = 1 - 0.4 * a; p.tx = 0.65 * a; p.tz = 0.4 * a; p.yeux = a > 0.4 ? 'triste' : 'ouvert'; p.bouche = a > 0.7 ? 'triste' : 'oh'; deux(p, [2.15 - 1.15 * a, 0.5 - 0.5 * a, 0, 1 + 0.05 * a]); p.px = 0.03 * S(t * 26) * (1 - a) + 0.12 * a; p.gy = -0.8 * a; p.gx = 0; x.une('b', t > 0.1, () => x.dire('pop', 0)); x.une('p', t > 0.2, () => { x.dire('pschit'); x.emettre('fumee', 3, { x: 0.4, y: 0.5 }); }); x.une('q', t > 1.1, () => x.dire('pschit')); x.une('s', t > 2.0, () => { x.dire('soupir'); x.emettre('goutte', 1, { y: x.hauteur * 0.7 }); }); },
    gestes: {
      // il ouvre la valve « juste pour voir », et la referme en catastrophe
      tic: [2.2, (k, p, x) => { const o = k > 0.26 && k < 0.6; p.or = o ? 1 : 0; const d = o ? (k - 0.26) / 0.34 : k >= 0.6 ? 1 - doux((k - 0.6) / 0.2) : 0; p.ai = 0.6 * d; p.e = 1 - 0.14 * d; p.d = va(p.d, [0.75, -1.4, 0.7, 1.15], cloche(k, 0.2, 0.8)); p.ty = 0.55 * cloche(k, 0.2, 0.8); p.tx = 0.3 * cloche(k, 0.2, 0.8); p.gy = -0.7; p.gx = 0.6; p.o = o ? 1.35 : 1; p.bouche = o ? 'oh' : 'repos'; p.px = o ? 0.05 * S(k * 160) : 0; p.jd = p.jg; x.une('p', k > 0.26, () => { x.dire('pop', 1); x.dire('pschit'); x.emettre('fumee', 4, { x: 0.5, y: 0.6, z: 0.4 }); }); x.une('c', k > 0.62, () => { x.dire('clic'); x.dire('couac'); }); x.une('s', k > 0.85, () => x.dire('soupir')); }],
      // pose de danseur : une patte, une aile, un long cou
      bis: [2.3, (k, p, x) => { const a = cloche(k, 0.25, 0.75), v = k > 0.6 ? 0.14 * S(k * 50) * a : 0; p.jd = [0.35 + 0.4 * a, -1.9 * a, 0.5, 1.05]; p.g = va(p.g, [2.7, 0.35, 0, 1.2], a); p.d = va(p.d, [1.5, 0.2, 0, 1.15], a); p.rz = -0.12 * a + v; p.pivot = 0.02; p.ty = -0.5 * a; p.tx = -0.2 * a; p.yeux = k < 0.6 ? 'ferme' : 'ouvert'; p.bouche = k > 0.6 ? 'oh' : 'repos'; p.e = 1 + 0.07 * a; x.une('n', k > 0.15, () => x.emettre('note', 3, { y: x.hauteur })); x.une('c', k > 0.62, () => x.dire('couic')); }],
      // couac de bienvenue, tout le cou y passe
      salut: [1.7, (k, p, x, s) => { p.d = [2.1, 0.4 + 0.45 * S(s * 17), 0, 1.15]; p.g = [1.2, 0.3, 0, 1]; p.tx = 0.25 * S(s * 9); p.tz = 0.2 * S(s * 4.5); p.bouche = S(s * 14) > -0.2 ? 'rire' : 'repos'; p.yeux = 'joie'; p.ai = 0.3 * k; x.une('c', k > 0.05, () => x.dire('couac')); x.une('d', k > 0.4, () => x.dire('couac')); x.une('p', k > 0.75, () => x.dire('pschit')); }],
    },
  },
  // Grosse Vague : la patience, l'horizon, et la bonne vague une fois l'an
  surfeuse: {
    voix: { f: 235, w: 'triangle', v: 'éa', vit: 0.8, chute: 0.1 }, rythme: 5.8,
    repos(t, p, x) { p.px = 0.03 * S(t * 0.9); p.d = PLANCHE(x); p.g = va([0.35, 0.1, 0.05, 1], hanche(x, x.brasG), 0.5 + 0.5 * sign(S(t * 0.35))); p.ty = 0.3 * S(t * 0.42); p.gx = 0.7 * S(t * 0.42); p.gy = 0.15; p.e = 1 + 0.01 * S(t * 1.5); p.jg = [0.08, 0, 0.05, 1]; },
    pense(t, p, x) { p.d = PLANCHE(x); p.g = GUET(x, S(t * 1.2)); p.ty = 0.45 * S(t * 0.8); p.gx = S(t * 0.8); p.gy = 0.3; p.pz = 0.09; p.e = 1 + 0.035 * max(0, S(t * 1.6)); p.yeux = 'mi'; p.bouche = 'plat'; x.une('a', t > 1.1, () => x.dire('parle', 2)); x.une('b', t > 2.6, () => { x.dire('parle', 2); x.emettre('hein', 1, { y: x.hauteur + 0.2 }); }); },
    repondu(t, p, x) { p.d = PLANCHE(x); p.g = SHAKA(x, 0.3 * S(t * 24) * max(0, 1 - t * 0.7)); p.to = 0.1 * S(t * 24) * max(0, 1 - t * 0.8); p.yeux = 'malin'; p.bouche = 'rire'; p.tz = -0.14; x.une('p', t > 0.05, () => x.dire('content')); },
    joie(t, p, x) { // elle arrive ! Elle la prend, elle la tient
      const a = doux((t - 0.45) / 0.3) * (1 - doux((t - 2.75) / 0.25)), w = S((t - 0.5) * 2.7); if (t < 0.5) { p.d = PLANCHE(x); p.g = [2.5, 0.2, 0.3, 1.2]; p.bouche = 'oh'; p.o = 1.3; p.e = 1 + 0.06 * doux(t / 0.2); } else { p.bouche = 'rire'; p.yeux = t > 1.2 ? 'joie' : 'ouvert'; }
      p.ai = a; p.dy = 0.26 * a + 0.12 * a * S(t * 3.4); p.ry = -0.55 * a + 0.25 * a * w; p.rz = 0.14 * a * w; p.pivot = 0.05; p.dx = 0.16 * a * w; if (a > 0.05) { p.g = va(p.g, [1.65 + 0.25 * w, 0.25, 0.35, 1.2], a); p.d = va(p.d, [1.6 - 0.25 * w, 0.25, 0.3, 1.2], a); p.jg = [0.42 * a, -0.55 * a, 0.25, 1]; p.jd = [0.42 * a, -0.55 * a, 0.1, 1]; p.e = 1 - 0.1 * a + 0.04 * S(t * 6.8) * a; p.pz = 0.14 * a; p.ty = 0.45 * a; }
      x.une('c', t > 0.08, () => x.dire('wahou')); x.une('v', t > 0.5, () => x.dire('plouf')); for (let i = 0; i < 4; i++) x.une('e' + i, t > 0.7 + i * 0.5, () => { x.emettre('goutte', 6, { x: i % 2 ? 0.6 : -0.6, y: 0.4, force: 1.3 }); if (i === 2) x.dire('rire'); }); x.une('f', t > 2.75, () => { x.dire('plouf'); x.emettre('bulle', 8, { y: 0.4 }); });
    },
    peine(t, p, x) { // la mer est un lac
      const a = doux((t - 1.0) / 0.5); p.d = PLANCHE(x); p.d[0] += 0.1 * a; p.g = va(GUET(x), [0.15, 0.05, 0.08, 1.05], a); p.yeux = a > 0.5 ? 'triste' : 'mi'; p.bouche = a > 0.5 ? 'triste' : 'plat'; p.pz = 0.16 * a; p.tx = 0.25 * a; p.e = 1 - 0.07 * a; p.gx = a > 0.5 ? 0 : S(t * 3); p.gy = a > 0.5 ? -0.7 : 0.3; p.tz = 0.12 * a; x.une('q', t > 0.4, () => x.emettre('hein', 1, { y: x.hauteur + 0.2 })); x.une('s', t > 1.15, () => x.dire('soupir')); x.une('g', t > 1.9, () => { x.emettre('goutte', 1, { y: x.hauteur, large: 0.05 }); x.dire('glou'); }); },
    gestes: {
      // « Elle arrive… elle arrive… » Fausse alerte
      tic: [2.8, (k, p, x) => { const a = cloche(k, 0.12, 0.8); p.d = PLANCHE(x); const o = doux((k - 0.34) / 0.1) * (1 - doux((k - 0.62) / 0.1)); p.g = va(p.g, va(GUET(x), [1.55, 0.05, 1.1, 1.3], o), a); p.ty = -0.45 * a; p.gx = -0.9; p.gy = 0.3; p.o = 1 + 0.35 * o; p.bouche = o > 0.4 ? 'rire' : k > 0.66 ? 'plat' : 'repos'; p.e = 1 + 0.07 * o; p.yeux = k > 0.68 ? 'mi' : 'ouvert'; x.une('e', k > 0.36, () => x.dire('parle', 3)); x.une('s', k > 0.7, () => x.dire('soupir')); }],
      // elle essore sa tignasse en la secouant
      bis: [1.8, (k, p, x, s) => { const a = cloche(k, 0.15, 0.75); p.d = PLANCHE(x); p.pz = 0.22 * a; p.ty = 0.75 * S(s * 21) * a; p.tz = 0.2 * S(s * 21 + 1) * a; p.yeux = a > 0.3 ? 'ferme' : 'joie'; p.bouche = 'grimace'; p.g = va(p.g, [0.9, -0.8, 0.6, 1], a); x.une('f', k > 0.12, () => x.dire('froufrou')); for (let i = 0; i < 3; i++) x.une('g' + i, k > 0.2 + i * 0.16, () => x.emettre('goutte', 5, { y: x.hauteur * 0.9, large: 0.5, force: 1.4 })); }],
      // le shaka : pouce et petit doigt
      salut: [1.6, (k, p, x, s) => { const a = cloche(k, 0.15, 0.8); p.d = PLANCHE(x); p.g = va(p.g, SHAKA(x, 0.34 * S(s * 20)), a); p.tz = -0.16 * a; p.bouche = 'rire'; p.yeux = 'joie'; p.px = -0.05 * a; x.une('p', k > 0.1, () => x.dire('parle', 3)); }],
    },
  },
  // Claquettes : tout est prévu, surtout la crème
  vacancier: {
    voix: { f: 105, w: 'sawtooth', v: 'oa', vit: 0.75, chute: -0.15 }, rythme: 5.6,
    repos(t, p, x) { p.e = 1 + 0.02 * S(t * 1.2); p.px = 0.025 * S(t * 0.6); p.d = vise(x, x.c.tronc.A + 0.16, x.c.tronc.H * 0.42, 0.34, -1.2); const c = t * 1.5; p.g = vise(x, 0.24 + 0.09 * C(c), x.c.tronc.H * 0.34 + 0.08 * S(c), ventre(x) + 0.1, -1.6, x.brasG); p.yeux = S(t * 0.5) > 0.2 ? 'mi' : 'ouvert'; p.bouche = 'repos'; p.tz = 0.05 * S(t * 0.6); }, // la main sur le ventre, satisfait
    pense(t, p, x) { const c = t * 5.2; p.d = vise(x, x.c.tronc.A + 0.12, x.c.tronc.H * 0.5, 0.4, -1.2); p.g = visage(x, 0.3 + 0.07 * C(c), 0.16 + 0.07 * S(c), 0.56, -1.3, x.brasG); p.tz = -0.12 + 0.03 * S(c); p.yeux = 'mi'; p.gy = 0.7; p.gx = 0.4; p.bouche = 'plat'; x.une('c' + floorT(t, 1.4), t % 1.4 > 0.4, () => x.dire('lape')); },
    repondu(t, p, x) { const a = doux(t / 0.25); p.d = va(vise(x, x.c.tronc.A + 0.16, x.c.tronc.H * 0.42, 0.34, -1.2), [2.05, 0.7, 0.45, 1.15], a); p.g = hanche(x, x.brasG); p.yeux = 'joie'; p.bouche = 'rire'; p.pz = -0.1 * a; p.e = 1 + 0.05 * bosse(t, 0.1, 0.5); x.une('p', t > 0.12, () => { x.dire('parle', 3); x.dire('tapote'); }); }, // à la vôtre, avec le flacon
    joie(t, p, x) { // des claquettes… en claquettes
      const d = 0.26, i = Math.floor(t / d), k = (t % d) / d, s = i % 2 ? 1 : -1, h = S(k * PI), f = t > 2.35; if (!f) { p.jg = s < 0 ? [0.25 + 0.35 * h, -0.5 * h, 0.7 * h, 1] : [0.12, 0, 0, 1]; p.jd = s > 0 ? [0.25 + 0.35 * h, -0.5 * h, 0.7 * h, 1] : [0.12, 0, 0, 1]; p.rz = -0.07 * s * h; p.dy = 0.05 * h; p.px = 0.06 * s * h; p.g = [1.5 + 0.35 * S(t * 12), -0.9, 0.5, 1.05]; p.d = [1.5 - 0.35 * S(t * 12), -0.9, 0.5, 1.05]; } else { p.g = [2.2, 0.3, 0.3, 1.2]; p.d = [2.2, 0.3, 0.3, 1.2]; p.jd = [0.6, 0, 0.4, 1]; p.ai = 1; p.rz = -0.1; }
      p.yeux = 'joie'; p.bouche = 'rire'; p.ry = t > 1.3 && t < 2.08 ? doux((t - 1.3) / 0.78) * TAU : 0; for (let n = 0; n < 9; n++) x.une('c' + n, t > n * d + 0.2, () => x.dire(n % 3 === 2 ? 'castagnette' : 'clac')); x.une('w', t > 2.36, () => { x.dire('wahou'); x.dire('pschit'); x.emettre('confetti', 12, { y: x.hauteur }); x.def.choc(0.5); }); x.une('r', t > 0.9, () => x.dire('rire'));
    },
    peine(t, p, x) { // le coup de soleil du siècle : même la main fait mal
      const o = bosse(t, 0.45, 1.0) + bosse(t, 1.5, 2.0), c = t < 1.25 ? x.brasG : x.brasG; p.yeux = o > 0.1 ? 'croix' : 'triste'; p.bouche = o > 0.1 ? 'grimace' : 'triste'; p.g = va(vise(x, 0.2, x.c.tronc.H * 0.86, 0.42, -1.5, c), [1.6, 0.6, 0.4, 1.2], o); p.d = [0.75, -0.3, 0.2, 1.05]; p.px = 0.03 * S(t * 30) * o; p.pz = 0.1; p.tx = 0.16; p.e = 1 - 0.06 + 0.1 * o; p.o = 1 + 0.2 * o; x.une('a', t > 0.45, () => { x.dire('friture'); x.dire('oh'); x.bondir(0.16, 0.3); x.emettre('fumee', 3, { y: x.hauteur * 0.7 }); }); x.une('b', t > 1.5, () => { x.dire('friture'); x.dire('couic'); x.bondir(0.16, 0.3); x.emettre('fumee', 4, { y: x.hauteur * 0.9 }); }); x.une('s', t > 2.3, () => x.dire('soupir')); },
    gestes: {
      // une noisette de crème. Une grosse noisette
      tic: [2.8, (k, p, x) => { const a = cloche(k, 0.12, 0.84), e = k > 0.2 && k < 0.42, c = k * 36; p.ai = e ? 1 : 0; p.d = va(p.d, vise(x, 0.42, x.c.tronc.H * 0.62, 0.72, -1), cloche(k, 0.12, 0.44)); p.g = va(p.g, k < 0.46 ? vise(x, 0.0, x.c.tronc.H * 0.62, 0.86, -1.2, x.brasG) : vise(x, 0.1 + 0.2 * C(c), x.c.tronc.H * 0.44 + 0.14 * S(c), ventre(x) + 0.12, -1.5, x.brasG), a); p.gy = -0.8; p.gx = 0; p.bouche = e ? 'oh' : k > 0.46 ? 'rire' : 'plat'; p.yeux = k > 0.5 ? 'joie' : 'ouvert'; p.to = k > 0.46 ? 0.1 * S(c) * a : 0; x.une('p', k > 0.2, () => { x.dire('pschit'); x.dire('splotch'); }); x.une('l', k > 0.5, () => x.dire('lape')); x.une('m', k > 0.68, () => x.dire('content')); }],
      // il rentre le ventre… trois secondes… et le relâche
      bis: [2.6, (k, p, x) => { const a = k < 0.68 ? doux(k / 0.2) : 0, r = k > 0.68 ? 1 - doux((k - 0.68) / 0.32) : 0; p.e = 1 + 0.13 * a - 0.12 * r * C((k - 0.68) * 60); p.pz = -0.1 * a; p.g = va(p.g, hanche(x, x.brasG), a); p.d = va(p.d, [0.9, -1.4, 0.2, 1.1], a); p.px = a > 0.9 ? 0.012 * S(k * 170) : 0; p.yeux = a > 0.5 ? (k > 0.45 ? 'croix' : 'malin') : 'ouvert'; p.bouche = a > 0.5 ? 'plat' : 'oh'; x.une('i', k > 0.02, () => x.dire('inspire')); x.une('p', k > 0.68, () => { x.dire('pouf'); x.def.choc(0.7); }); x.une('r', k > 0.82, () => x.dire('rire')); }],
      // « On est bien, là, hein ? »
      salut: [1.9, (k, p, x, s) => { const a = cloche(k, 0.15, 0.8); p.d = va(p.d, [2.1, 0.5 + 0.4 * S(s * 12), 0.35, 1.12], a); p.yeux = 'joie'; p.bouche = S(s * 15) > 0 ? 'rire' : 'parle'; p.tz = 0.13 * S(s * 5); p.pz = -0.08 * a; x.une('p', k > 0.06, () => x.dire('parle', 5)); }],
    },
  },
  // Coup de Sifflet : l'œil partout, la règle pour tous
  sauveteuse: {
    voix: { f: 265, w: 'square', v: 'ié', vit: 1.2, chute: -0.25 }, rythme: 4.8,
    repos(t, p, x) { const r = 0.55 * S(t * 0.7); p.ty = r; p.gx = S(t * 0.7); p.gy = 0; p.g = buste(x, -0.1, 0.52, 0.16, -1.7, x.brasG); p.d = buste(x, -0.06, 0.6, 0.12, -1.7); p.e = 1 + 0.01 * S(t * 1.4); p.jd = [0.1, 0, 0.1 * max(0, S(t * 5)), 1]; p.yeux = abs(r) > 0.45 ? 'mi' : 'ouvert'; }, // bras croisés, balayage de gauche à droite
    pense(t, p, x) { p.ai = 1; p.g = hanche(x, x.brasG); p.d = visage(x, 0.16, 0.0, 0.62, -1.2); p.yeux = t % 1.6 < 0.8 ? 'mi' : 'ouvert'; p.ty = 0.25 * S(t * 1.6); p.gx = S(t * 1.6); p.jd = [0.1, 0, 0.22 * max(0, S(t * 9)), 1]; p.bouche = 'plat'; x.une('t' + floorT(t, 1), t % 1 > 0.3, () => x.dire('tapote')); },
    repondu(t, p, x) { const a = doux(t / 0.14); p.ai = 1; p.d = va([0.4, 0, 0, 1], [1.57, 0, 0.12, 1.25], a); p.g = va([0.4, 0, 0, 1], t < 0.45 ? [1.57, 0, 0.12, 1.25] : [1.5, 2.2, 0.4, 1.1], a); p.bouche = 'plat'; p.yeux = 'fache'; p.e = 1.05; p.ty = 0.3 * a; x.une('a', t > 0.06, () => { x.dire('couic'); x.emettre('note', 1, { y: x.hauteur }); }); x.une('b', t > 0.45, () => x.dire('couic')); }, // circulez : réponse suivante
    joie(t, p, x) { // la course au ralenti, face au soleil couchant ; puis le salut
      const f = doux((t - 2.3) / 0.25), w = t * 6.2, s = S(w), c = 1 - f; p.jg = [0.05, -0.5 * max(0, -s) * c, 0.85 * s * c, 1]; p.jd = [0.05, -0.5 * max(0, s) * c, -0.85 * s * c, 1]; p.dy = 0.1 * abs(C(w)) * c; p.pz = 0.12 * c; p.g = va([0.35, -1.5 + 0.0 * s, 0.3 - 0.95 * s, 1], hanche(x, x.brasG), f); p.d = va([0.35, -1.5, 0.3 + 0.95 * s, 1], visage(x, 0.34, 0.48, 0.46, -1.5), f); p.ty = 0.12 * s * c; p.tz = 0.1 * C(w * 0.5) * c; p.yeux = f > 0.5 ? 'malin' : 'joie'; p.bouche = 'rire'; p.to = 0.18 * s * c; p.e = 1 + 0.03 * C(w * 2) * c;
      x.une('a', t > 0.05, () => x.dire('wahou')); for (let i = 0; i < 4; i++) x.une('p' + i, t > 0.25 + i * 0.5, () => { x.dire('galop'); x.emettre('sable', 5, { y: 0.1, z: -0.2 }); }); x.une('s', t > 2.35, () => { x.dire('fanfare'); x.emettre('etoile', 8, { y: x.hauteur }); });
    },
    peine(t, p, x) { const a = doux((t - 0.9) / 0.4), n = bosse(t, 0.1, 0.8); p.ai = 1 - a; p.yeux = a > 0.4 ? 'triste' : 'fache'; p.bouche = a > 0.4 ? 'triste' : 'plat'; p.g = va(hanche(x, x.brasG), [0.12, 0.05, 0.05, 1.03], a); p.d = va([1.6, 1.5, 0.5, 1.1], visage(x, 0.12, 0.44, 0.52, -1.7), a); p.tx = 0.24 * a; p.ty = 0.3 * S(t * 9) * n + 0.22 * S(t * 3.4) * a; p.pz = 0.1 * a; p.e = 1 - 0.05 * a; x.une('w', t > 0.12, () => x.dire('couic')); x.une('v', t > 0.5, () => x.dire('panne')); x.une('s', t > 1.5, () => { x.dire('soupir'); x.emettre('goutte', 1, { y: x.hauteur }); }); }, // carton rouge pour elle-même
    gestes: {
      // un coup de sifflet, un doigt accusateur : « On ne court pas au bord ! »
      tic: [2.0, (k, p, x, s) => { const a = cloche(k, 0.1, 0.84), o = doux((k - 0.36) / 0.08) * (1 - doux((k - 0.82) / 0.14)); p.ai = k < 0.62 ? 1 : 0; p.d = va(p.d, [1.45, 0.05, 1.25, 1.3], o); p.g = va(p.g, hanche(x, x.brasG), a); p.d[0] += 0.1 * S(s * 22) * o; p.yeux = 'fache'; p.bouche = k > 0.64 ? (S(s * 24) > 0 ? 'parle' : 'grimace') : 'plat'; p.pz = 0.13 * o; p.e = 1 + 0.06 * bosse(k, 0.1, 0.4); p.ty = 0.2 * o; x.une('i', k > 0.04, () => x.dire('inspire')); x.une('s', k > 0.2, () => { x.dire('couic'); x.emettre('hop', 1, { y: x.hauteur + 0.2 }); x.def.choc(0.3); }); x.une('q', k > 0.64, () => x.dire('parle', 5)); }],
      // deux doigts vers ses yeux, puis vers vous
      bis: [2.1, (k, p, x) => { const a = cloche(k, 0.14, 0.84), o = doux((k - 0.44) / 0.1); p.d = va(p.d, va(visage(x, 0.2, 0.3, 0.62, -1.3), [1.35, 0.05, 1.35, 1.3], o), a); p.g = va(p.g, hanche(x, x.brasG), a); p.yeux = k > 0.4 ? 'mi' : 'ouvert'; p.gx = 0; p.gy = 0; p.o = k < 0.4 ? 1.2 : 1; p.pz = 0.12 * o * a; p.bouche = 'plat'; p.tz = 0.08 * a; x.une('a', k > 0.16, () => x.dire('clic')); x.une('b', k > 0.46, () => { x.dire('clic'); x.dire('grommelle'); }); }],
      // salut réglementaire, sourire non réglementaire
      salut: [1.6, (k, p, x) => { const a = doux(k / 0.12) * (1 - doux((k - 0.72) / 0.14)); p.d = va(p.d, visage(x, 0.36, 0.48, 0.44, -1.5), a); p.g = va(p.g, [0.12, 0.05, 0, 1.03], a); p.e = 1 + 0.05 * a; p.bouche = k > 0.35 ? 'rire' : 'plat'; p.yeux = k > 0.55 ? 'joie' : 'ouvert'; x.une('t', k > 0.08, () => { x.dire('clac'); x.def.choc(0.2); }); x.une('p', k > 0.35, () => x.dire('parle', 3)); }],
    },
  },
};
function floorT(t, d = 1.3) { return Math.floor(t / d); } // numéro du cycle, pour rejouer un son à chaque tour
