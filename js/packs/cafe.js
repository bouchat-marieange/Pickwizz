// Pack « La bande du café » : six ami·es, un canapé, trop de café.
// En tête de fichier, l'établi commun à cafe, colocs, annees80 et genies : poses calculées, pans de tissu, rubans, coupes sur mesure.
import { THREE, geo, fuseau, relief, forme, etoile, toileTexture, maille } from '../avatar/outils.js';
import { personne, porter } from '../avatar/humain.js';
import { COUPES, PILOSITES } from '../avatar/cheveux.js';
import { enMain, coiffe, ourlet } from '../avatar/accessoires.js';

export const { sin: S, cos: C, PI, abs, max, min, floor, sqrt, atan2, hypot } = Math, TAU = PI * 2;
export const doux = (k) => { const t = max(0, min(1, k)); return t * t * (3 - 2 * t); }, cloche = (k, a = 0.18, b = 0.8) => doux(k / a) * (1 - doux((k - b) / (1 - b)));
export const va = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k), deux = (p, a) => { p.g = [...a]; p.d = [...a]; }, bat = (t) => abs(S(t));
export const tour = (n, f) => Array.from({ length: n }, (_, i) => f(i / n, i));

// ================= les poses =================
// Où poser la main ? On donne le point visé (X vers l'extérieur, Y au-dessus des hanches, Z devant) et la courbure du bras ; l'angle, l'avancée et l'allonge s'en déduisent.
export function vise(x, X, Y, Z, q = -0.9) {
  const b = x.brasD, o = b.groupe.parent.position, dx = X - abs(o.x), dy = Y - o.y, dz = Z - o.z, R = 1 / q, u = R * (1 - C(q)), v = -R * S(q), w = -hypot(dy, dz);
  let a = atan2(w, dx) - atan2(v, u); if (a < -PI) a += TAU; return [a, q, atan2(dz, -dy), min(1.75, max(0.5, hypot(dx, dy, dz) / (b.long * hypot(u, v))))];
}
const ventre = (x) => x.c.tronc.A * (x.c.tronc.D ?? 0.86);
export const hanche = (x) => vise(x, x.c.tronc.A + 0.05, x.c.tronc.H * 0.34, 0.06, -2.2);
export const menton = (x) => vise(x, 0.13, x.c.pivot + 0.03, 0.5, -1.1);
export const joue = (x) => vise(x, x.w * 0.72, x.c.pivot + x.yb + 0.02, 0.42, -1.2);
export const bouche = (x, dy = -0.1, dz = 0.62, X = 0.08) => vise(x, X, x.c.pivot + x.yb + dy, dz, -1);
export const coeurMain = (x) => vise(x, -0.02, x.c.tronc.H * 0.62, ventre(x) + 0.12, -1.5);
export const croise = (x, d = 0) => vise(x, -0.1, x.c.tronc.H * (0.5 + d), ventre(x) + 0.13, -1.7);
export const devantSoi = (x, X = 0.2, Y = 0.55, Z = 0.55, q = -0.5) => vise(x, X, x.c.tronc.H * Y, ventre(x) + Z * 0.6, q);
export const LEVE = [2.5, 0.35, 0.1, 1.15], PEND = [0.22, 0.15, 0.02, 1];

// ================= la fabrique =================
// Finesse selon le niveau de détail : n parts de près, moins dans la foule, jamais sous m
export const parts = (p, n, m = 4) => max(m, Math.round(n * p.fin));
// Un boudin autour du corps ou de la tête, allégé de loin
export const boudin = (p, V, y, r, off, o = {}) => V.anneau(y, r, off, { cotes: parts(p, 10, 4), ...o });
export const courbe = (f) => { const s = new THREE.Shape(); f(s); return s; };
export const plaque = (pts, ep = 0.02, bi = 0.008) => relief(forme(pts), ep, bi);
// Petite image dessinée sur un rectangle (étiquette, partition, écran si « plat »)
export const image = (p, g, w, h, dessiner, o = {}, { res = 256, plat = false } = {}) => { const m = maille(new THREE.PlaneGeometry(w, h), p.matMap('image' + p.mats.size, toileTexture(res, Math.round((res * h) / w), dessiner), { rug: 0.6, plat }), { ombre: false, ...o }); g.add(m); return m; };
export const luit = (p, g, geom, c, o = {}) => { const m = p.piece(geom, c, { ombre: false, ...o }, 'lueur'); m.userData.libre = true; g.add(m); return m; };
export const verre = (p, g, geom, c, o = {}, mat = 'verre') => { const m = p.piece(geom, c, { ombre: false, ...o }, mat); m.renderOrder = 5; g.add(m); return m; };
// Un pan de tissu qui descend de la taille : tablier, basque, traîne… a0 à a1 : l'angle couvert (0 devant), jeu : distance au corps
export function pan(p, { y0, long, evase = 0.12, a0 = -1, a1 = 1, c, jeu = 0.03, plis = 0, creux = 0.012, mat = 'tissu', dents = 0, ballant = true, parent = p.corps, haut = null }) {
  const V = p.C, nu = parts(p, 40, 12 + plis * 2), nv = parts(p, 9), pos = [], uv = [], idx = [], rx = haut ?? V.a(y0) + jeu, rz = haut ? haut * V.D : V.a(y0) * V.D + jeu, sol = -p.corps.position.y + 0.04, L = min(long, y0 - sol);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const t = j / nv, k = i / nu, a = a0 + (a1 - a0) * k, e = evase * t ** 0.8 + creux * t * S(k * TAU * plis); pos.push(S(a) * (rx + e), -L * t - dents * t * abs(S(k * PI * plis)), C(a) * (rz + e)); uv.push(k, t); if (i < nu && j < nv) { const q = j * (nu + 1) + i; idx.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const G = p.groupe(parent, 0, y0, 0); G.add(p.piece(g, c, {}, mat)); if (ballant) p.ballant(G, { raideur: 60, amorti: 4, force: 0.35 }); return G;
}
// Un ruban plat le long d'une ligne : mètre de couturière, étole, revers, écharpe. l : demi-largeur, ou fonction de l'avancée
export function ruban(p, g, pts, l, c, { mat = 'tissu', seg = 26, ep = 0.012, vers = [0, 0, 1] } = {}) {
  seg = parts(p, seg, 7); const L = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), pos = [], idx = [], uv = [], N = new THREE.Vector3(...vers), W = new THREE.Vector3(), M = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) { const t = i / seg, P = L.getPointAt(t), T = L.getTangentAt(t); W.crossVectors(T, N).normalize(); M.crossVectors(W, T).normalize(); const w = typeof l === 'function' ? l(t) : l; for (const [a, b] of [[-1, 0], [-0.9, 1], [0.9, 1], [1, 0], [0.9, -1], [-0.9, -1]]) { pos.push(P.x + W.x * a * w + M.x * b * ep, P.y + W.y * a * w + M.y * b * ep, P.z + W.z * a * w + M.z * b * ep); uv.push(a, t); } if (i < seg) for (let j = 0; j < 6; j++) { const q = i * 6 + j, r = i * 6 + ((j + 1) % 6); idx.push(q, r, q + 6, r, r + 6, q + 6); } }
  for (const b of [0, seg * 6]) for (let j = 1; j < 5; j++) idx.push(b, b + (b ? j + 1 : j), b + (b ? j : j + 1));
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(idx); const plat = q.toNonIndexed(); plat.computeVertexNormals(); const m = p.piece(plat, c, {}, mat === 'tissu' ? 'tissu' : mat); g.add(m); return m;
}
// Un point sur les vêtements : x vu de face, k = hauteur en part du tronc
export const surHabit = (p, x, k, off = 0.02) => { const y = p.c.tronc.H * k; return [x, y, p.C.z(x, y) + off]; };
export const boutonne = (p, x, k, r, c, mat = 'vernis') => p.corps.add(p.piece(geo.boule(12), c, { p: surHabit(p, x, k, 0.004), s: [r, r, r * 0.6] }, mat));
// Coudières, bracelets : posés sur l'os du milieu ou du bout du bras, ils suivent le mouvement
export const surBras = (p, i, f) => p.bras.forEach((b, n) => f(b.os[i], n ? 1 : -1, p.c.bras.r));
// Une coupe (ou une barbe) à soi, sans l'ajouter aux choix de l'éditeur d'humains
export const coupe = (id, faire, matiere) => { if (!COUPES[id]) Object.defineProperty(COUPES, id, { value: { nom: id, faire, matiere }, enumerable: false }); return id; };
export const barbe = (id, faire) => { if (!PILOSITES[id]) Object.defineProperty(PILOSITES, id, { value: { nom: id, faire }, enumerable: false }); return id; };
export { THREE, geo, fuseau, relief, forme, etoile, personne, enMain, COUPES, PILOSITES };

// ================= les objets du café =================
function plateau(p, v) { // un plateau, un cappuccino, un croissant ; il penche avec le canal « ai »
  const g = p.groupe(enMain(p), 0, 0.02, 0.04), b = p.groupe(g), q = p.groupe(b, 0.1, 0.03, 0.04);
  b.add(p.piece(geo.cyl(1, 0.94, 36), v.plateau || '#C9D0DE', { s: [0.27, 0.025, 0.27] }, 'metal'), p.piece(geo.tore(0.05), '#EEF2F8', { p: [0, 0.018, 0], r: [PI / 2, 0, 0], s: 0.265 }, 'metal'));
  q.add(p.piece(geo.cyl(1, 1, 24), '#FFF8EC', { p: [0, 0.0, 0], s: [0.125, 0.014, 0.125] }), p.piece(geo.cyl(1, 0.7, 26), v.tasse || '#E0503A', { p: [0, 0.085, 0], s: [0.095, 0.14, 0.095] }), p.piece(geo.tore(0.24), v.tasse || '#E0503A', { p: [-0.105, 0.085, 0], s: [0.045, 0.05, 0.05] }), p.piece(geo.boule(20), '#FFF6E6', { p: [0, 0.155, 0], s: [0.088, 0.045, 0.088] }), p.piece(relief(etoile(5, 1, 0.55), 0.2, 0.1), '#8A5230', { p: [0, 0.2, 0], r: [-PI / 2, 0, 0], s: 0.034 }));
  b.add(p.piece(fuseau([[-0.03, 0.05, 0.16], [-0.12, 0.075, 0.13], [-0.17, 0.07, 0.03], [-0.13, 0.05, -0.07]], 0.02, 0.02, { milieu: 0.062, seg: 20 }), (x, y, z) => (S((z - x) * 70) > 0.35 ? '#B8702A' : '#E0A04E')));
  const f = p.paire((s) => luit(p, q, fuseau([[0, 0, 0], [0.03, 0.06, 0], [-0.03, 0.12, 0], [0.015, 0.18, 0]], 0.013, 0.004, { cotes: 6 }), '#FFFFFF', { p: [s * 0.035, 0.22, 0] }));
  p.anime((t, dt, k) => { f.forEach((m, i) => { m.scale.set(1 + 0.6 * S(t * 3 + i * 2), 0.8 + 0.3 * S(t * 2 + i), 1); }); b.rotation.z += (-0.55 * max(0, k.ai) - b.rotation.z) * min(1, dt * 9); q.position.x += (0.1 + 0.07 * max(0, k.ai) - q.position.x) * min(1, dt * 7); });
}
function vaporisateur(p, c) {
  const g = p.groupe(enMain(p), 0, 0.04, 0); g.add(p.piece(geo.cyl(0.72, 1, 26), c, { p: [0, 0.1, 0], s: [0.105, 0.24, 0.105] }, 'vernis'), p.piece(geo.boule(20), c, { p: [0, 0.21, 0], s: [0.078, 0.06, 0.078] }, 'vernis'), p.piece(geo.cyl(1, 1, 18), '#FFFFFF', { p: [0, 0.27, 0], s: [0.042, 0.07, 0.042] }), p.piece(geo.boite(0.2), '#FFFFFF', { p: [0, 0.33, 0.035], s: [0.075, 0.07, 0.19] }), p.piece(geo.cyl(1, 1, 12), '#E8384F', { p: [0, 0.335, 0.145], r: [PI / 2, 0, 0], s: [0.022, 0.05, 0.022] }), p.piece(fuseau([[0, 0.31, 0.08], [0, 0.25, 0.1], [0, 0.2, 0.085]], 0.014, 0.012), '#E8384F'), p.piece(geo.cyl(1, 1, 24), '#FFFFFF', { p: [0, 0.09, 0], s: [0.099, 0.09, 0.099] }), p.piece(relief(etoile(4, 1, 0.3), 0.2, 0.06), c, { p: [0, 0.09, 0.1], s: 0.034 }));
}
// Caisse d'une guitare sèche : deux galets et une taille
const caisse = (() => { const d = [], r = (x) => max(sqrt(max(0, 0.2 ** 2 - (x + 0.13) ** 2)), sqrt(max(0, 0.155 ** 2 - (x - 0.13) ** 2)), x > -0.13 && x < 0.13 ? 0.122 + 0.6 * (x - 0.02) ** 2 : 0); for (let i = 0; i <= 40; i++) { const x = -0.022 - 0.308 * C((i / 40) * PI); d.push([x, r(x)]); } return [...d, ...d.slice(1, -1).reverse().map(([x, y]) => [x, -y])]; })();
// Couronne de fleurs des champs : celle du catalogue de près, une version à pétales plats dans la foule
function couronneDeFleurs(p) {
  if (p.f.tete) return; if (p.fin > 0.5) return porter(p, 'tete', 'fleurs'); const o = coiffe(p, { tondre: false }), F = relief(etoile(5, 1, 0.62), 0.3, 0.12); o.g.add(p.piece(ourlet(o, 0.03, 0.005).clone(), '#4E9E57'));
  for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU, r = i % 3 ? 0.075 : 0.1, g = p.groupe(o.g, S(a) * (o.A + 0.035), 0.02 + 0.02 * (i % 2), C(a) * (o.B + 0.035)); g.rotation.set(-0.35, a, 0, 'YXZ'); g.add(p.piece(F.clone(), ['#FF8FB1', '#FFD25E', '#C9A4F5', '#FFFFFF', '#FF9F6B'][i % 5], { r: [0, 0, i], s: r }), p.piece(geo.boule(8), i % 5 === 1 ? '#D9582B' : '#FFC233', { p: [0, 0, r * 0.3], s: r * 0.3 })); }
}
function guitareSeche(p, v) { // le manche part vers la main de droite (de l'image), la caisse repose sur le ventre
  const H = p.c.tronc.H, g = p.groupe(p.corps, -0.04, H * 0.36, p.C.z(0, H * 0.36) + 0.1); g.rotation.set(-0.06, 0.05, 0.42); const c = v.bois || '#D98E3E', b = p.groupe(g);
  b.add(p.piece(relief(forme(caisse), 0.1, 0.018), c, {}, 'vernis'), p.piece(relief(forme(caisse.map(([x, y]) => [x * 0.93, y * 0.92])), 0.012, 0.004), '#F2C987', { p: [-0.002, 0, 0.066] }, 'vernis'), p.piece(geo.cyl(1, 1, 26), '#3A2114', { p: [0.075, 0, 0.074], r: [PI / 2, 0, 0], s: [0.064, 0.012, 0.064] }), p.piece(geo.tore(0.12), v.rosace || '#E0503A', { p: [0.075, 0, 0.078], s: 0.072 }), p.piece(geo.boite(0.2), '#5A3216', { p: [-0.17, 0, 0.08], s: [0.035, 0.17, 0.02] }));
  b.add(p.piece(geo.boite(0.2), '#6B3D1E', { p: [0.43, 0, 0.07], s: [0.56, 0.058, 0.04] }), p.piece(plaque([[0.7, -0.032], [0.7, 0.032], [0.86, 0.05], [0.875, 0], [0.86, -0.05]], 0.025, 0.008), c, { p: [0, 0, 0.066] }, 'vernis')); for (let i = 0; i < 7; i++) b.add(p.piece(geo.boite(0.1), '#E9DEC4', { p: [0.24 + i * 0.066, 0, 0.092], s: [0.007, 0.056, 0.006], ombre: false }));
  for (const y of [-0.017, -0.006, 0.006, 0.017]) b.add(p.piece(geo.boite(0.1), '#F6F2E8', { p: [0.27, y, 0.097], s: [0.88, 0.003, 0.003], ombre: false })); p.paire((s) => { for (let i = 0; i < 3; i++) b.add(p.piece(geo.boule(8), '#F2ECDD', { p: [0.74 + i * 0.045, s * 0.056, 0.066], s: [0.012, 0.02, 0.014] })); });
  p.guitare = b; p.anime((t, dt, q) => { b.rotation.z = 0.05 * S(t * 2.1); b.position.y = 0.012 * S(t * 4.2) + 0.03 * q.ai; });
  const A = p.C.A, s = (x, k) => surHabit(p, x, k, 0.018); ruban(p, p.corps, [s(-A * 0.75, 0.5), s(-A * 0.35, 0.68), s(A * 0.2, 0.84), [A * 0.52, H * 0.96, 0.04]], 0.028, v.sangle || '#7A3F8C');
}
const gratte = (x, k = 0) => vise(x, 0.1, x.c.tronc.H * (0.36 + 0.1 * k), ventre(x) + 0.3, -1.3), accorde = (x, k = 0) => vise(x, 0.34 + 0.1 * k, x.c.tronc.H * 0.6 + 0.045 * k, ventre(x) + 0.26, -1.1);
function os_(p) { // un fémur grand comme le bras, tenu comme une craie
  const g = p.groupe(enMain(p), 0, 0.2, 0), c = '#F2E6CC'; g.add(p.piece(fuseau([[0, -0.3, 0], [0.012, 0, 0.01], [0, 0.32, 0]], 0.075, 0.08, { milieu: 0.046, seg: 22, cotes: 14 }), c, {}, 'os')); for (const [x, y, r] of [[-0.062, 0.37, 0.08], [0.06, 0.35, 0.07], [-0.05, -0.33, 0.066], [0.055, -0.33, 0.066]]) g.add(p.piece(geo.boule(18), y > 0 ? '#F8EFDA' : c, { p: [x, y, 0], s: [r, r * 0.95, r * 0.9] }, 'os'));
  g.add(p.piece(plaque([[-0.05, 0.026], [0.05, 0.026], [0.065, 0], [0.05, -0.026], [-0.05, -0.026]], 0.008, 0.004), '#C8923E', { p: [0.06, -0.05, 0.05], r: [0, 0.2, -0.4] }), p.piece(fuseau([[0.0, 0.0, 0.045], [0.03, -0.02, 0.055]], 0.006, 0.006), '#8E3A2A')); return g;
}
function mitraillette(p) { // la spécialité locale : une demi-baguette, de la viande, des frites et de la sauce
  const g = p.groupe(enMain(p), 0.0, 0.12, 0.05); g.rotation.set(-0.35, -0.15, 0.32); const pain = (x, y, z) => (abs(((x * 7 + z * 2 + 20) % 1) - 0.5) < 0.1 && y > 0.3 ? '#F3D29A' : '#D0893A');
  const demi = (y, r, c) => { const q = p.piece(geo.boule(26), c, { p: [0, y, 0], s: [0.36, 0.085, 0.115], r: [r, 0, 0] }, 'pate'); g.add(q); }; demi(-0.05, 0.12, '#D0893A'); demi(0.06, -0.35, pain);
  g.add(p.piece(geo.boule(20), '#F6DCA8', { p: [0, 0.0, 0.03], s: [0.33, 0.05, 0.095] })); for (let i = 0; i < 6; i++) g.add(p.piece(geo.boule(10), i % 2 ? '#7BC950' : '#5DAE3E', { p: [-0.26 + i * 0.1, -0.005, 0.105], s: [0.06, 0.018, 0.04], r: [0.3 * S(i * 2), 0, 0.3 * S(i * 3)] })); for (let i = 0; i < 4; i++) g.add(p.piece(geo.cyl(1, 1, 16), '#E23B4E', { p: [-0.19 + i * 0.125, 0.012, 0.1], r: [0.3, 0, 0.12], s: [0.05, 0.016, 0.05] }));
  p.frites = tour(9, (k, i) => { const f = p.piece(geo.brique(0.1), i % 2 ? '#FFC542' : '#F9B82F', { p: [-0.24 + i * 0.06, 0.05 + 0.02 * S(i * 2.3), 0.1], r: [0.75 + 0.2 * S(i * 1.7), 0.2 * S(i * 3), 0.35 * S(i * 2.6)], s: [0.032, 0.17, 0.032] }, 'pate'); g.add(f); return f; });
  g.add(p.piece(fuseau(tour(9, (k, i) => [-0.24 + i * 0.06, 0.065 + 0.018 * (i % 2 ? 1 : -1), 0.14]), 0.013, 0.013, { seg: 30, cotes: 6 }), '#FFF3C9'));
}

// ================= les six =================
export const CORPS = {
  // Brushing : volume de cheveux, mini-kilt, mètre de couturière autour du cou, plateau au bout des doigts
  styliste: personne((v) => ({
    peau: '#F6CBA8', corpulence: 'sablier', taille: 2.7, coupe: 'volume', cheveux: v.cheveux || '#DDA253', regard: 'grands', iris: 'noisette', cils: 'longs', sourcils: 'arques', levres: '#D8566E', nez: 'petit', jambes: v.collants || '#3A2620',
    vetements: [['kilt', { c: v.jupe || '#B5622E', c2: v.jupe2 || '#5E2E18', c3: '#F6E3BE', long: 0.27, evase: 0.13 }], ['tshirt', { c: v.haut || '#FFF1DC', c2: v.jupe || '#B5622E', manche: 0.3 }]], chaussures: ['escarpins', { '#D3203F': v.souliers || '#8E2F3A' }],
    plus(p) {
      const H = p.c.tronc.H, y = H * 0.4, g = pan(p, { y0: y, long: 0.24, evase: 0.15, a0: -0.82, a1: 0.82, c: v.tablier || '#4B7F6B', jeu: 0.035 }), z = p.C.a(y) * p.C.D;
      g.add(p.piece(fuseau(tour(13, (k) => { const a = (k * (13 / 12) - 0.5) * 2.5; return [S(a) * (p.C.a(y) + 0.035), 0, C(a) * (z + 0.035)]; }), 0.022, 0.022), v.tablier || '#4B7F6B')); g.add(p.piece(plaque([[-0.075, 0.04], [0.075, 0.04], [0.065, -0.055], [-0.065, -0.055]], 0.008, 0.005), v.poche || '#FFF1DC', { p: [0.09, -0.11, z + 0.135], r: [-0.28, 0.12, 0] }), p.piece(geo.cyl(1, 1, 8), '#FFC233', { p: [0.1, -0.05, z + 0.135], r: [0, 0, -0.2], s: [0.011, 0.12, 0.011] }));
      const jaune = (x, Y) => (abs(((Y * 17 + 50) % 1) - 0.5) < 0.09 ? '#23222B' : '#FFD54A'); p.paire((s) => { const m = p.groupe(p.corps, s * 0.12, H * 0.94, 0.1), l = s > 0 ? 0.52 : 0.4, zz = (k) => p.C.z(s * 0.14, H * k) + 0.02 - 0.1; ruban(p, m, [[0, 0.02, -0.02], [s * 0.02, -0.06, zz(0.84)], [s * 0.03, -H * l * 0.6, zz(0.66)], [s * 0.035, -H * l, zz(0.5) + 0.01]], 0.03, jaune, { ep: 0.006 }); m.add(p.piece(geo.boite(0.1), '#C9D0DE', { p: [s * 0.035, -H * l - 0.01, zz(0.5) + 0.01], s: [0.066, 0.025, 0.02] }, 'metal')); });
      p.tete.add(p.piece(geo.cyl(1, 1, 8), '#E8384F', { p: [-0.56, p.fy(0.68), 0.26], r: [1.25, 0, 0.25], s: [0.017, 0.34, 0.017] }), p.piece(geo.cone(8), '#F6D9A8', { p: [-0.603, p.fy(0.68) + 0.057, 0.433], r: [1.25, 0, 0.25], s: [0.017, 0.045, 0.017] })); // un crayon de couturière sur l'oreille
      plateau(p, v);
    },
  })),
  // Nickel : petite, droite comme un i, toque impeccable, boutons alignés, vaporisateur
  cuisiniere: personne((v) => ({
    peau: '#EFC39A', corpulence: 'menue', taille: 1.7, coupe: 'chignon', cheveux: v.cheveux || '#1F1A24', regard: 'amande', iris: 'brun', cils: 'naturels', sourcils: 'fins', levres: '#B8434E', nez: 'pointu', bouche: { l: 0.28 },
    vetements: [['pantalon', { motif: 'damier', c: '#F6F3EC', c2: v.c || '#2C3E66', maille: 3.2 }], ['chemise', { c: '#FDFDFB', c2: v.c || '#2C3E66', c3: '#FDFDFB', bas: 0.05 }]], chaussures: ['sabots', { '#E6B477': '#FFFFFF', '#D49B5A': '#EDEFF5', '#C98A48': v.c || '#2C3E66', '#F3CC96': '#FFFFFF', '#E23B4E': v.c || '#2C3E66' }], chapeau: true,
    plus(p) {
      const H = p.c.tronc.H, c = v.c || '#2C3E66', y = H * 0.42, z = p.C.a(y) * p.C.D; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) boutonne(p, s * 0.085, 0.58 + i * 0.12, 0.023, c); p.corps.add(p.piece(fuseau([surHabit(p, 0.15, 0.95, 0.008), surHabit(p, 0.135, 0.7, 0.008), surHabit(p, 0.13, 0.46, 0.008)], 0.007, 0.007), c));
      const g = pan(p, { y0: y, long: 0.36, evase: 0.03, a0: -2.1, a1: 2.1, c, jeu: 0.032, mat: 'toile' }); g.add(p.piece(fuseau(tour(13, (k) => { const a = k * (13 / 12) * TAU; return [S(a) * (p.C.a(y) + 0.032), 0, C(a) * (z + 0.032)]; }), 0.02, 0.02, { seg: 40 }), '#FDFDFB'));
      const t = p.groupe(g, 0.2, 0, z * 0.86); t.rotation.y = 0.6; t.add(p.piece(geo.boite(0.1), (x, Y) => (abs(((Y * 6 + 9) % 1) - 0.5) < 0.16 ? '#E8384F' : '#FFFFFF'), { p: [0, -0.1, 0.03], s: [0.13, 0.22, 0.03] }, 'tissu')); // torchon plié au millimètre
      const V = p.T, yt = V.H * 0.8, A = V.a(yt) + 0.075, B = V.a(yt) * V.D + 0.075, h = p.groupe(p.tete, 0, yt, -0.02), n = 14; h.rotation.x = -0.09; // la toque : plis comptés, repassés, alignés
      h.add(p.piece(new THREE.CylinderGeometry(1.02, 1, 0.16, 44, 1, true), '#FFFFFF', { p: [0, 0.06, 0], s: [A, 1, B] }, 'tissu'), p.piece(geo.tore(0.04), c, { p: [0, 0.0, 0], r: [PI / 2, 0, 0], s: [A * 1.0, B * 1.0, 0.7] })); const G = new THREE.CylinderGeometry(1.16, 1, 0.46, 112, 1, true), P = G.attributes.position; for (let i = 0; i < P.count; i++) { const a = atan2(P.getX(i), P.getZ(i)), k = 1 + 0.045 * S(a * n) * (P.getY(i) > 0 ? 1 : 0.4); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } G.computeVertexNormals();
      h.add(p.piece(G, (x, Y, Z) => (S(atan2(x, Z) * n) < -0.55 ? '#E4E7F0' : '#FFFFFF'), { p: [0, 0.36, 0], s: [A * 0.98, 1, B * 0.98] }, 'tissu'), p.piece(geo.boule(34), '#FFFFFF', { p: [0, 0.575, 0], s: [A * 1.14, 0.1, B * 1.14] }, 'mat')); p.ballant(h, { raideur: 170, amorti: 9, force: 0.12 });
      vaporisateur(p, v.spray || '#3FA8F0');
    },
  })),
  // Fausse Note : longs cheveux ondulés, couronne de fleurs, jupe jusqu'aux chevilles, guitare qui ne la quitte pas
  guitariste: personne((v) => ({
    peau: '#FBDDC4', corpulence: 'moyenne', taille: 2.4, coupe: 'boucleslongues', cheveux: v.cheveux || '#E8C46A', regard: 'endormis', iris: 'vert', cils: 'bas', sourcils: 'naturels', sourcil: v.sourcil || '#B98A3A', levres: '#E08A80', signe: 'rousseur', nez: 'rond', bouche: { l: 0.4 },
    vetements: [['jupelongue', { c: v.jupe || '#8E4A7A', c2: '#F2C46A', long: 0.62, evase: 0.2, plis: 8, dessin: (x, y) => (abs(((y * 4.2 + 9) % 1) - 0.5) < 0.09 ? v.galon || '#F2C46A' : v.jupe || '#8E4A7A') }], ['blouse', { c: v.haut || '#FFF6E2', c2: v.galon || '#F2C46A', manche: 0.82 }]], chaussures: ['santiags', { '#A2582C': v.bottes || '#A2582C' }], 
    plus(p) { couronneDeFleurs(p); surBras(p, 4, (g, s, r) => { for (let i = 0; i < 3; i++) g.add(p.piece(geo.tore(0.2), ['#E8384F', '#FFC233', '#2FA9C4'][i], { p: [0, 0.035 + i * 0.035, 0], r: [PI / 2, 0, 0], s: r * 1.12 })); }); guitareSeche(p, v); },
  })),
  // Fémur : très grand, velours côtelé, coudières, cravate de travers, lunettes rondes et un os en guise de baguette
  fossiles: personne((v) => ({
    peau: '#F1C9A6', corpulence: 'moyenne', taille: 3.5, coupe: 'raie', cheveux: v.cheveux || '#5A3A24', pilosite: 'courte', poil: v.poil || '#7A5032', regard: 'ronds', iris: 'brun', sourcils: 'epais', nez: 'long', bouche: { l: 0.32 },
    vetements: [['pantalon', { c: v.pantalon || '#B99A6B' }], ['chemise', { c: '#F6EFD9', cravate: v.cravate || '#4F7A4A' }], ['veste', { c: v.c || '#7A5A3E', c2: v.c2 || '#5C4029', c3: '#E0B878', motif: 'raiesfines', maille: 2.6, bas: -0.06 }]].map(([a, o]) => [a, o.motif ? { ...o, c2: v.c2 || '#6B4C32' } : o]), chaussures: ['chantier', { '#AE7A12': '#8A5A34', '#9C6A0E': '#6E4426', '#C6952F': '#C9A878' }], porte: { yeux: ['rondes', { '#2A3563': '#4A2E1C', '#D9D6FF': '#EAF4F2' }] },
    plus(p) {
      surBras(p, 2, (g, s, r) => g.add(p.piece(geo.boule(18), v.coude || '#D9A35A', { p: [r + 0.022, 0, -0.01], s: [0.03, 0.075, 0.062] }, 'tissu')));
      const q = p.groupe(p.corps, ...surHabit(p, p.C.A * 0.56, 0.62, 0.012)); q.rotation.y = 0.4; q.add(p.piece(plaque([[-0.075, 0.035], [0.075, 0.035], [0.07, -0.05], [-0.07, -0.05]], 0.01, 0.005), v.c2 || '#5C4029')); const t = p.groupe(q, 0.0, 0.05, 0.012); // un petit long-cou dépasse de la poche
      t.add(p.piece(fuseau([[0.02, -0.03, 0], [0.025, 0.08, 0], [-0.01, 0.17, 0.01], [-0.07, 0.18, 0.03]], 0.034, 0.024), '#6DBE6A'), p.piece(geo.boule(14), '#6DBE6A', { p: [-0.085, 0.18, 0.035], s: [0.05, 0.034, 0.034] }), p.piece(geo.boule(8), '#171A42', { p: [-0.085, 0.192, 0.066], s: 0.01, ombre: false })); p.ballant(t, { raideur: 50, amorti: 2.6, force: 0.8 });
      os_(p);
    },
  })),
  // Pirouette : petit gabarit élastique, gilet à losanges, manches retroussées, poulet en plastique
  vanneur: personne((v) => ({
    peau: '#FAD6B8', corpulence: 'menue', taille: 2.0, coupe: 'court', cheveux: v.cheveux || '#3E2618', regard: 'ronds', iris: 'bleu', sourcils: 'arques', nez: 'large', joues: '#F0787E', bouche: { l: 0.46, style: 'large' },
    vetements: [['pantalon', { c: v.short || '#C9A66B' }], ['chemise', { c: v.chemise || '#F6D9A0', manche: 0.6, bas: 0.12, noeud: v.noeud || '#E8384F' }], ['gilet', { motif: 'losanges', c: v.c || '#4B7F6B', c2: v.c2 || '#2C5548', c3: '#F6D9A0', maille: 2.1 }]], chaussures: ['chaussettes', { '#F2559B': '#E8384F', '#FFE27A': '#FFF3E0', '#2FA9C4': v.c || '#4B7F6B' }], porte: { main: 'poulet' },
    plus(p) { const g = p.groupe(p.corps, ...surHabit(p, -p.C.A * 0.5, 0.56, 0.012)); g.rotation.y = -0.45; for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; g.add(p.piece(geo.boule(10), '#FFF6E2', { p: [C(a) * 0.042, S(a) * 0.042, 0.008], s: [0.028, 0.028, 0.012] })); } g.add(p.piece(geo.boule(10), '#FFC233', { p: [0, 0, 0.018], s: [0.024, 0.024, 0.014] })); }, // la fleur qui arrose
  })),
  // Casse-Croûte : large, banane gominée, velours de théâtre, serviette au cou et mitraillette en main
  comedien: personne((v) => ({
    peau: '#D9A074', corpulence: 'ronde', taille: 3.0, coupe: 'banane', cheveux: v.cheveux || '#17131C', regard: 'tombants', iris: 'brun', sourcils: 'epais', nez: 'large', bouche: { l: 0.46 },
    vetements: [['pantalon', { c: v.pantalon || '#2B2A36', large: 0.02 }], ['tshirt', { c: '#FBF6EA' }], ['blouson', { c: v.c || '#8E2F3A', c2: v.c2 || '#5E1A26', m: 'velours' }]], chaussures: ['baskets', { '#E23B4E': '#2B2A36', '#2B4C9E': v.c || '#8E2F3A' }],
    plus(p) {
      const H = p.c.tronc.H, z = (k) => p.C.z(0, H * k) + 0.03, g = p.groupe(p.corps, 0, H * 0.9, 0), map = (x, y) => (S(x * 62) * S(y * 62) > 0 ? '#E8384F' : '#FFFFFF'); // serviette de table à carreaux, nouée d'avance
      const N = parts(p, 26, 8), M = parts(p, 22, 8), pos = [], idx = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const t = j / M, l = 0.23 * (1 - t * 0.98) + 0.02, x = (i / N - 0.5) * 2 * l, y = H * 0.9 - t * H * 0.5; pos.push(x, y - H * 0.9, p.C.z(x, y) + 0.03 + 0.012 * S(x * 24) * t); if (i < N && j < M) { const q = j * (N + 1) + i; idx.push(q, q + N + 1, q + 1, q + 1, q + N + 1, q + N + 2); } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); q.setIndex(idx); q.computeVertexNormals(); g.add(p.piece(q, map, {}, 'tissu')); void z;
      mitraillette(p);
    },
  })),
};

export const ROBES = {
  styliste: [
    { id: 'caramel', nom: 'Caramel macchiato', c: '#D9A05B', v: {} },
    { id: 'menthe', nom: 'Menthe à l’eau', c: '#5FBFA6', v: { cheveux: '#A8502A', jupe: '#3E9C86', jupe2: '#1F5A50', haut: '#FFE3EC', tablier: '#F2A0B6', collants: '#2C2A3A', souliers: '#2C2A3A', tasse: '#F2C230', plateau: '#E0B04A' } },
    { id: 'cerise', nom: 'Cerise sur le latte', c: '#C2273B', v: { cheveux: '#5A3020', jupe: '#C2273B', jupe2: '#23222B', haut: '#23222B', tablier: '#FFF1DC', poche: '#C2273B', collants: '#23222B', souliers: '#C2273B', tasse: '#3FA8F0' } },
  ],
  cuisiniere: [
    { id: 'marine', nom: 'Marine au cordeau', c: '#2C3E66', v: {} },
    { id: 'bordeaux', nom: 'Fond de veau', c: '#7E2236', v: { c: '#7E2236', cheveux: '#6B3A22', spray: '#F2A0B6' } },
    { id: 'basilic', nom: 'Basilic ciselé', c: '#3E7A4A', v: { c: '#3E7A4A', cheveux: '#C9CED8', spray: '#F2C230' } },
  ],
  guitariste: [
    { id: 'miel', nom: 'Miel de lavande', c: '#E8C46A', v: {} },
    { id: 'prairie', nom: 'Prairie mouillée', c: '#5E9C6A', v: { cheveux: '#B5532A', sourcil: '#8A3E1E', jupe: '#4F8A5C', galon: '#FFE9A8', haut: '#FBE6D2', bottes: '#6B4A2E', bois: '#B5622E', rosace: '#FFE9A8', sangle: '#B5532A' } },
    { id: 'disque', nom: 'Disque rayé', c: '#3F6FB0', v: { cheveux: '#F6E6C0', sourcil: '#C9A86A', jupe: '#34568E', galon: '#F2A0B6', haut: '#FFFFFF', bottes: '#2C2A3A', bois: '#8E2F3A', rosace: '#F2A0B6', sangle: '#F2A0B6' } },
  ],
  fossiles: [
    { id: 'sediment', nom: 'Sédiment', c: '#7A5A3E', v: {} },
    { id: 'fougere', nom: 'Fougère géante', c: '#5A6E44', v: { c: '#5F7348', c2: '#43542F', pantalon: '#8A7250', cravate: '#B5532A', cheveux: '#A8A49C', poil: '#C4C0B8', coude: '#8A5A34' } },
    { id: 'ambre', nom: 'Moustique dans l’ambre', c: '#C97A2A', v: { c: '#B86A28', c2: '#8E4A18', pantalon: '#4A3A44', cravate: '#2C5F6E', cheveux: '#26202A', poil: '#3A3038', coude: '#4A2A18' } },
  ],
  vanneur: [
    { id: 'pistache', nom: 'Pistache salée', c: '#4B7F6B', v: {} },
    { id: 'violette', nom: 'Humour violet', c: '#7A5BC0', v: { c: '#7A5BC0', c2: '#4E3690', chemise: '#FFE3EC', noeud: '#F2A81D', short: '#4A4660', cheveux: '#B5622E' } },
    { id: 'moutarde', nom: 'Moutarde au nez', c: '#D9A21E', v: { c: '#D9A21E', c2: '#A3601A', chemise: '#DCEBF7', noeud: '#2C6E9E', short: '#5E4A3A', cheveux: '#1E1A22' } },
  ],
  comedien: [
    { id: 'rideau', nom: 'Rideau rouge', c: '#8E2F3A', v: {} },
    { id: 'coulisses', nom: 'Noir coulisses', c: '#33313E', v: { c: '#33313E', c2: '#1B1A22', pantalon: '#3F6FB0', cheveux: '#5A3420' } },
    { id: 'premiere', nom: 'Soir de première', c: '#2F6E62', v: { c: '#2F6E62', c2: '#C8923E', pantalon: '#3A2A22', cheveux: '#26202A' } },
  ],
};

export const CARACTERES = {
  // ---------------------------------------------------------------- Brushing : gracieuse, rêveuse, sert toujours la mauvaise table
  styliste: {
    voix: { f: 290, w: 'triangle', v: 'aeia', vit: 1.15, chute: 0.12 }, rythme: 6,
    repos(t, p, x) { const s = S(t * 0.9); p.rz = 0.045 * s; p.dx = 0.03 * s; p.px = -0.06 * s; p.tz = 0.1 * S(t * 0.9 + 0.7); p.ty = 0.22 * S(t * 0.4); p.gx = 0.7 * S(t * 0.5); p.gy = 0.75; p.g = hanche(x); p.e = 1 + 0.01 * S(t * 2); p.jd = [0.02, 0, 0.12 * max(0, s), 1]; },
    pense(t, p, x) { p.g = menton(x); p.d = [1.5 + 0.06 * S(t * 2), 0.5, 0.35, 1.2]; p.tz = 0.16 + 0.04 * S(t); p.tx = -0.12; p.gx = 0.8 * S(t * 0.6); p.gy = 1; p.yeux = t % 5 > 4.3 ? 'mi' : 'ouvert'; x.une('e' + floor(t / 3), t > 1.4, () => x.emettre('eclat', 2, { y: x.hauteur + 0.1, large: 0.4 })); },
    repondu(t, p, x) { p.yeux = t % 4 > 3.2 ? 'joie' : 'ouvert'; p.g = hanche(x); p.d = [1.9 + 0.08 * S(t * 3), 0.5, 0.2, 1.25]; p.rz = 0.08 * S(t * 1.7); p.px = -0.12 * S(t * 1.7); p.tz = 0.14 * S(t * 1.7 + 0.5); },
    joie(t, p, x) { // défilé : trois pas chaloupés, un demi-tour, la pose
      p.yeux = 'joie'; p.bouche = 'rire'; const T = t % 3.4, q = S(T * 5.2), tourne = doux((T - 1.5) / 0.8); p.ry = T < 1.5 ? 0.35 * q : 0.35 * q * (1 - tourne) + TAU * tourne; p.px = 0.2 * q * (T < 1.5 ? 1 : 0.2); p.dx = 0.12 * S(T * 2.6); p.dy = 0.08 * bat(T * 5.2); p.g = T < 2.3 ? hanche(x) : va(hanche(x), [2.6, -1.7, 0.1, 1.2], doux((T - 2.3) / 0.25)); p.d = [2.45, 0.35, 0.1, 1.25]; p.jg = [0, 0, max(0, q) * 0.6, 1]; p.jd = [0, 0, max(0, -q) * 0.6, 1]; p.tz = T > 2.3 ? -0.22 : 0.1 * q;
      if (T > 2.3) { p.yeux = 'malin'; p.rz = 0.1; p.bouche = 'repos'; } x.une('c' + floor(t / 3.4), t > 0.1, () => x.dire('cri', 'content')); x.une('f' + floor(t / 3.4), T > 2.3, () => { x.emettre('eclat', 8, { y: x.hauteur, large: 0.6 }); x.dire('eclat'); });
    },
    peine(t, p, x) { const k = doux((t - 0.2) / 0.5); p.ai = k; p.d = va([1.4, 0.45, 0.6, 1.3], [1.15, 0.5, 0.7, 1.25], k); p.yeux = t < 0.8 ? 'ouvert' : 'triste'; p.o = t < 0.8 ? 1.3 : 1; p.bouche = t < 1 ? 'oh' : 'triste'; p.g = joue(x); p.tz = 0.16 * k; p.tx = 0.14 * k; p.px = 0.12 * k; p.e = 1 - 0.05 * k; x.une('p', t > 0.5, () => { x.dire('splotch'); x.emettre('goutte', 5, { x: 0.8, y: x.hauteur * 0.5, z: 0.3, large: 0.1 }); }); x.une('s', t > 1.3, () => x.dire('soupir')); },
    gestes: {
      tic: [3, (k, p, x, s) => { const e = cloche(k, 0.12, 0.86), q = floor(k * 4); p.ty = [0, 0.65, -0.65, 0][q] * e; p.gx = [0, 1, -1, 0][q]; p.gy = 0; p.d = va(p.d, vise(x, 0.3, x.c.tronc.H * 0.8, 0.62, -0.6), e); p.g = va(p.g, [0.75, 0.9, 0.35, 1.05], e); p.bouche = q && S(s * 13) > 0 ? 'parle' : 'repos'; p.tz = 0.12 * S(s * 4) * e; x.une('h', k > 0.3, () => x.emettre('hein', 1, { y: x.hauteur + 0.25 })); x.une('v', k > 0.2, () => x.dire('parle', 3)); }], // c'était qui, le cappuccino ?
      bis: [2.2, (k, p, x) => { const e = cloche(k), j = doux((k - 0.25) / 0.3); p.g = va(p.g, [2.5, -1.9 + 1.5 * j, 0.25, 1.15], e); p.tz = (-0.3 + 0.5 * j) * e; p.tx = -0.15 * e; p.ty = 0.35 * e; p.yeux = 'ferme'; x.une('f', k > 0.35, () => { x.dire('froufrou'); x.emettre('eclat', 4, { x: -0.5, y: x.hauteur * 0.9 }); }); }], // elle rejette ses cheveux
      salut: [2, (k, p, x) => { const e = cloche(k, 0.25, 0.7); p.dy = -0.02 * e; p.e = 1 - 0.09 * e; p.pz = 0.14 * e; p.tz = 0.2 * e; p.g = va(p.g, [0.95, 0.4, -0.15, 1.05], e); p.jg = [0.1, 0, -0.35 * e, 1]; p.yeux = 'joie'; p.d = va(p.d, [1.75, 0.45, 0.3, 1.25], e); x.une('c', k > 0.15, () => x.dire('cri', 'appel')); }],
    },
  },
  // ---------------------------------------------------------------- Nickel : géométrique, saccadée, tout au millimètre
  cuisiniere: {
    voix: { f: 330, w: 'square', v: 'ieie', vit: 1.35, chute: -0.05 }, rythme: 5,
    repos(t, p, x) { const q = floor(t / 1.6) % 5; p.ty = [0, 0.5, 0.5, -0.5, 0][q]; p.tx = [0, 0.12, 0.12, 0.12, 0][q]; p.gx = [0, 0.8, 0.8, -0.8, 0][q]; p.g = [0.12, 0.02, 0, 1]; p.e = 1.02 + 0.006 * S(t * 2.4); p.yeux = q === 2 ? 'malin' : 'ouvert'; void x; },
    pense(t, p, x) { const q = floor(t * 1.8), u = q % 4; p.g = vise(x, [0.05, 0.22, 0.22, 0.05][u], x.c.tronc.H * [0.75, 0.75, 0.5, 0.5][u], 0.5, -0.6); p.d = [1.0, 0.4, 0.5, 1.15]; p.gx = [0, -0.7, -0.7, 0][u]; p.gy = [-0.2, -0.2, -0.8, -0.8][u]; p.tx = 0.12; p.tz = u % 2 ? 0.05 : -0.05; p.yeux = 'mi'; x.une('c' + q, t > 0.4 && q % 2 === 0, () => x.dire('clic')); }, // range des cases invisibles
    repondu(t, p, x) { p.yeux = 'ferme'; p.g = hanche(x); p.d = [1.25, 0.35, 0.4, 1.2]; p.tx = -0.12 + 0.08 * (floor(t * 1.5) % 2); p.e = 1.05; p.bouche = 'repos'; },
    joie(t, p, x) { // quart de tour, coup de spray ; quart de tour, coup de spray
      const T = t % 3.2, q = min(4, floor(T / 0.6)), k = (T / 0.6) % 1; p.yeux = q % 2 ? 'joie' : 'malin'; p.bouche = 'rire'; p.ry = q < 4 ? (PI / 2) * (q + doux(k / 0.4)) : 0; p.dy = q < 4 ? 0.28 * 4 * min(1, k / 0.4) * (1 - min(1, k / 0.4)) : 0.1 * bat(t * 9); p.d = q < 4 ? vise(x, 0.25, x.c.tronc.H * 1.05, 0.75, -0.3) : [2.4, 0.2, 0.1, 1.2]; p.g = q < 4 ? hanche(x) : [2.4, 0.2, 0.1, 1.2]; p.e = 1.04;
      x.une('q' + floor(t / 3.2) + q, q < 4 && k > 0.42, () => { x.dire('pschit'); x.emettre('bulle', 3, { x: 0.3 * S(p.ry), z: 0.4, y: x.hauteur * 0.62 }); }); x.une('e' + floor(t / 3.2), q === 4, () => { x.emettre('eclat', 8, { y: x.hauteur, large: 0.6 }); x.dire('eclat'); });
    },
    peine(t, p, x) { const k = doux(t / 1.2); p.rz = 0.14 * k + 0.008 * S(t * 46) * k; p.tz = 0.18 * k; p.yeux = t < 1 ? 'ouvert' : 'triste'; p.o = 1.25; p.bouche = t % 0.9 < 0.45 ? 'grimace' : 'triste'; p.g = joue(x); p.d = va([1.4, 0.45, 0.6, 1.2], [1.6 + 0.05 * S(t * 40), 0.3, 0.3, 1.2], k); p.gx = 0.7; p.gy = -0.8; x.une('o', t > 0.2, () => x.dire('oh')); x.une('g', t > 0.9, () => x.emettre('goutte', 5, { y: x.hauteur, large: 0.4 })); }, // quelque chose penche. C'est elle.
    gestes: {
      tic: [3, (k, p, x, s) => { const e = cloche(k, 0.15, 0.82), q = floor(s * 3.2); p.pz = 0.4 * e; p.tx = 0.2 * e; p.g = va(p.g, vise(x, 0.02 + 0.035 * ((q * 2) % 3 - 1), x.c.tronc.H * 0.42, 0.62, -0.4), e); p.yeux = e > 0.6 ? 'malin' : 'ouvert'; p.gy = -1; p.tz = 0.16 * (q % 2 ? 1 : -1) * e; [0.25, 0.45, 0.62].forEach((c) => x.une('c' + c, k > c, () => x.dire('clic'))); if (k > 0.8) { p.yeux = 'joie'; p.tx = -0.1; } }], // un sous-verre, au millimètre
      bis: [2.6, (k, p, x, s) => { const a = k < 0.45, e = cloche(a ? k / 0.45 : (k - 0.45) / 0.55); if (a) { p.d = va(p.d, vise(x, 0.16, x.c.tronc.H * 0.95, 0.7, -0.4), e); p.yeux = 'mi'; } else { p.g = va(p.g, vise(x, 0.1 + 0.14 * S(s * 13), x.c.tronc.H * (0.9 + 0.16 * C(s * 13)), 0.68, -0.4), e); p.tz = 0.05 * S(s * 13); } [0.12, 0.24, 0.36].forEach((c) => x.une('p' + c, k > c, () => { x.dire('pschit'); x.emettre('goutte', 3, { x: 0.15, y: x.hauteur * 0.62, z: 0.95, large: 0.06, dir: 1 }); })); x.une('e', k > 0.85, () => x.emettre('eclat', 4, { z: 0.8, y: x.hauteur * 0.62 })); }],
      salut: [1.8, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [2.3, 0.25 + 0.3 * (floor(s * 5) % 2 ? 1 : -1), 0.1, 1.1], e); p.e = 1.05; p.yeux = 'joie'; x.une('c', k > 0.12, () => x.dire('cri', 'appel')); }],
    },
  },
  // ---------------------------------------------------------------- Fausse Note : plane, improvise, chante sans prévenir
  guitariste: {
    voix: { f: 260, w: 'triangle', v: 'oaou', vit: 0.85, vib: 0.05 }, rythme: 5.5,
    repos(t, p, x) { const s = S(t * 4.2); p.g = gratte(x, 0.8 * s); p.d = accorde(x, S(t * 0.7)); p.rz = 0.05 * S(t * 1.05); p.dx = 0.04 * S(t * 1.05); p.tz = 0.14 * S(t * 1.05 + 0.8); p.tx = -0.04; p.gx = 0.6 * S(t * 0.4); p.gy = 0.6; p.jd = [0, 0, 0.14 * max(0, S(t * 4.2)), 1]; },
    pense(t, p, x) { p.g = gratte(x, t % 2.4 < 0.5 ? S(t * 13) : 0); p.d = accorde(x, floor(t / 1.2) % 3 - 1); p.yeux = t % 4 > 2.6 ? 'ferme' : 'ouvert'; p.gy = 1; p.gx = 0.5; p.tz = 0.2; p.tx = -0.14; p.bouche = t % 2.4 > 1.6 ? 'oh' : 'repos'; x.une('n' + floor(t / 2.4), t % 2.4 > 1.6, () => x.emettre('note', 2, { y: x.hauteur, large: 0.4 })); },
    repondu(t, p, x) { const s = S(t * 6); p.g = gratte(x, s); p.d = accorde(x, S(t * 1.5)); p.yeux = 'ferme'; p.bouche = t % 1.6 < 0.9 ? 'parle' : 'oh'; p.rz = 0.09 * S(t * 1.5); p.tz = 0.18 * S(t * 1.5 + 0.6); p.tx = -0.1; x.une('n' + floor(t / 1.6), true, () => x.emettre('note', 2, { y: x.hauteur * 0.9, large: 0.5 })); },
    joie(t, p, x) { // moulinet, saut, accord final
      const T = t % 3.2; p.yeux = 'joie'; p.bouche = 'rire'; p.d = accorde(x, S(t * 3)); p.ai = 1; if (T < 1.6) { const a = T * 9; p.g = [1.7 + 1.0 * S(a), 0.2, 0.7 + 0.7 * C(a), 1.15]; p.dy = 0.16 * bat(T * 6); p.tx = 0.18 * S(T * 12); p.rz = 0.08 * S(T * 6); } else { const k = min(1, (T - 1.6) / 0.6); p.dy = 0.55 * 4 * k * (1 - k); p.g = k < 0.8 ? [2.6, 0.2, 0.2, 1.2] : gratte(x, -1); p.jg = [0.6 * S(k * PI), -0.6 * S(k * PI), 0, 1]; p.jd = [0.6 * S(k * PI), -0.6 * S(k * PI), 0, 1]; p.tx = -0.2; if (k >= 1) { p.tx = -0.3; p.bouche = 'oh'; p.g = gratte(x, S(t * 30) * 0.4); } }
      x.une('r' + floor(t / 3.2), t > 0.1, () => x.dire('riff')); x.une('n' + floor(t / 0.7), true, () => x.emettre('note', 4, { y: x.hauteur * 0.7, large: 0.6 })); x.une('b' + floor(t / 3.2), T > 2.2, () => x.dire('cymbale'));
    },
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = t < 0.6 ? 'oh' : 'triste'; const k = doux((t - 0.4) / 0.7); p.tx = 0.34 * k; p.tz = 0.14 * S(t * 0.9) * k; p.pz = 0.12 * k; p.g = t < 0.4 ? gratte(x, S(t * 20)) : va(gratte(x, 0), PEND, k); p.d = accorde(x, 0); p.e = 1 - 0.05 * k; x.une('b', t > 0.35, () => { x.dire('boing', 0.6); x.emettre('hop', 1, { y: x.hauteur * 0.6 }); }); x.une('s', t > 1.3, () => x.dire('snif')); x.une('l', t > 1.5, () => x.emettre('larme', 3)); }, // une corde a sauté
    gestes: {
      tic: [3, (k, p, x, s) => { const e = cloche(k, 0.2, 0.85); p.tx = -0.42 * e; p.bouche = e > 0.5 ? 'oh' : 'repos'; p.yeux = 'ferme'; p.b = 1.35; p.e = 1 + 0.07 * e; p.g = gratte(x, S(s * 11)); p.to = 0.06 * S(s * 30) * e; x.une('v', k > 0.15, () => { x.dire('riff'); x.dire('cri', 'appel'); }); [0.25, 0.45, 0.65].forEach((c) => x.une('n' + c, k > c, () => x.emettre('note', 3, { y: x.hauteur, large: 0.5 }))); }], // la note. L'autre note.
      bis: [2.6, (k, p, x, s) => { const e = cloche(k); p.tz = -0.42 * e; p.ty = -0.25 * e; p.d = va(p.d, vise(x, 0.56, x.c.tronc.H * 0.78 + 0.02 * S(s * 9), 0.42, -0.7), e); p.g = gratte(x, k > 0.3 && S(s * 5) > 0.7 ? 1 : 0); p.yeux = 'malin'; p.bouche = 'plat'; [0.3, 0.5, 0.7].forEach((c, i) => x.une('t' + c, k > c, () => x.dire('pop', i))); }], // elle s'accorde. Plus ou moins.
      salut: [2, (k, p, x, s) => { const e = cloche(k, 0.25, 0.7); p.pz = 0.35 * e; p.tx = -0.12 * e; p.g = va(gratte(x, 0), [1.9, 0.5 + 0.3 * S(s * 10), 0.3, 1.1], e); p.yeux = 'joie'; p.bouche = 'rire'; x.une('c', k > 0.12, () => x.dire('cri', 'appel')); }],
    },
  },
  // ---------------------------------------------------------------- Fémur : professoral, penché vers toi, « techniquement »
  fossiles: {
    voix: { f: 150, w: 'sawtooth', v: 'eieo', vit: 1.1, chute: -0.1 }, rythme: 6,
    repos(t, p, x) { p.e = 1 + 0.01 * S(t * 1.4); p.pz = 0.06 + 0.05 * S(t * 0.8); p.g = [0.15, -0.6, -0.55, 1]; p.tz = 0.06 * S(t * 0.6); p.ty = 0.3 * S(t * 0.45); p.tx = 0.06; p.jg = [0.05, 0, 0.05 * S(t * 0.8), 1]; void x; },
    pense(t, p, x) { const k = max(0, S(t * 4)); p.g = vise(x, 0.02, x.c.tronc.H * 0.6, 0.42, -0.8); p.d = va(vise(x, 0.6, x.c.tronc.H * 0.6, 0.46, -0.6), vise(x, 0.42, x.c.tronc.H * 0.34, 0.5, -0.8), k); p.tz = -0.12; p.gx = 0.8 * S(t * 0.6); p.gy = 0.7; p.yeux = t % 5 > 4 ? 'mi' : 'ouvert'; p.pz = 0.05; x.une('t' + floor(t / 1.571), t > 0.6, () => x.dire('tapote')); },
    repondu(t, p) { p.yeux = 'ferme'; p.g = [2.5, -0.35, 0.5, 1.1]; p.tx = -0.14; p.ty = 0.2 * S(t * 1.8); p.e = 1.04; p.bouche = t % 3 < 1.2 ? 'parle' : 'repos'; },
    joie(t, p, x) { // la danse du T. rex : petits bras, gros pas
      const q = floor(t * 3), s = q % 2 ? 1 : -1, k = (t * 3) % 1; p.yeux = 'joie'; p.bouche = t % 1.33 < 0.66 ? 'rire' : 'oh'; p.pz = 0.3; p.tx = -0.25 + 0.12 * S(t * 9.4); p.rz = 0.16 * s * S(k * PI); p.dx = 0.12 * s * S(k * PI); p.dy = 0.14 * S(k * PI); p.g = vise(x, 0.16, x.c.tronc.H * 0.74, 0.46 + 0.05 * S(t * 19), -1.6); p.d = vise(x, 0.5, x.c.tronc.H * 0.56, 0.46 - 0.05 * S(t * 19), -1.2); p.jg = [0.12, 0, s > 0 ? 0.6 * S(k * PI) : 0, 1]; p.jd = [0.12, 0, s < 0 ? 0.6 * S(k * PI) : 0, 1]; p.ty = 0.3 * S(t * 4.7);
      x.une('b' + q, q % 2 === 0, () => { x.dire('boum'); x.emettre('sable', 5, { y: 0.1, large: 0.5 }); }); x.une('c', t > 0.1, () => x.dire('cri', 'content'));
    },
    peine(t, p, x) { const k = doux(t / 0.8); p.yeux = 'triste'; p.bouche = t < 0.7 ? 'oh' : 'plat'; p.pz = 0.3 * k; p.tx = 0.24 * k; p.g = coeurMain(x); p.d = va([1.4, 0.45, 0.6, 1.3], vise(x, 0.48, x.c.tronc.H * 0.3, 0.46, -1), k); p.tz = -0.12 + 0.08 * S(t * 1.2); p.ty = -0.25 * S(t * 2.6) * k; x.une('s', t > 0.8, () => x.dire('soupir')); x.une('p', t > 1.2, () => x.emettre('sable', 6, { y: x.hauteur * 0.5 })); }, // il serre son os et retombe en poussière
    gestes: {
      tic: [2.8, (k, p, x, s) => { const e = cloche(k, 0.15, 0.85); p.g = va(p.g, [2.45, -0.4 + 0.18 * S(s * 14), 0.55, 1.15], e); p.ty = 0.32 * S(s * 7) * e; p.tx = -0.16 * e; p.yeux = 'ferme'; p.bouche = S(s * 12) > -0.2 ? 'parle' : 'repos'; p.pz = 0.16 * e; x.une('v', k > 0.18, () => x.dire('parle', 5)); }], // techniquement…
      bis: [2.8, (k, p, x) => { const e = cloche(k, 0.2, 0.84); p.d = va(p.d, vise(x, 0.56, x.c.tronc.H * 0.56, 0.6, -0.7), e); p.tx = 0.1 * e; p.ty = 0.3 * e; p.tz = -0.12 * e; p.yeux = k > 0.55 && k < 0.8 ? 'mi' : 'malin'; p.gx = 0.4 * e; p.bouche = k > 0.55 && k < 0.75 ? 'oh' : 'plat'; x.une('f', k > 0.56, () => { x.dire('pschit'); x.emettre('sable', 9, { x: 0.25, y: x.hauteur * 0.72, z: 0.9, large: 0.12, dir: 1 }); }); }], // il souffle sur la poussière
      salut: [2, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [2.0 + 0.3 * S(s * 9), 0.3, 0.2, 1.2], e); p.g = va(p.g, hanche(x), e); p.pz = 0.14 * e; p.yeux = 'joie'; p.bouche = 'rire'; x.une('c', k > 0.12, () => x.dire('cri', 'appel')); }],
    },
  },
  // ---------------------------------------------------------------- Pirouette : bondit d'une blague à l'autre, transpire entre les deux
  vanneur: {
    voix: { f: 235, w: 'square', v: 'aoea', vit: 1.6, chute: 0.15 }, rythme: 4,
    repos(t, p) { const q = floor(t / 1.4) % 4, h = q === 1 ? cloche((t / 1.4) % 1, 0.3, 0.7) : 0; p.dx = 0.05 * S(t * 2.2); p.rz = 0.05 * S(t * 2.2); p.dy = 0.03 * bat(t * 4.4); p.g = va([0.4, 0.3, 0.1, 1], [1.15, 1.2, 0.3, 1.05], h); p.tz = 0.18 * [0, 1, -1, 0.4][q]; p.gx = [0, 0.8, -0.9, 0.3][q]; p.yeux = q === 2 ? 'malin' : 'ouvert'; p.jg = [0.06, 0, 0.1 * S(t * 4.4), 1]; },
    pense(t, p, x) { p.g = vise(x, 0.03, x.c.tronc.H * 0.86, 0.42, -1.3); p.g[2] += 0.06 * S(t * 16); p.d = [1.2 + 0.1 * S(t * 7), 0.4, 0.5, 1.15]; p.tz = 0.1 * S(t * 6); p.dx = 0.012 * S(t * 34); p.bouche = t % 3 < 1.4 ? 'grimace' : 'plat'; p.gx = S(t * 2.4) > 0 ? 0.9 : -0.9; p.o = 1.12; x.une('g' + floor(t / 1.8), t > 0.8, () => x.emettre('goutte', 3, { y: x.hauteur, large: 0.45 })); }, // le col gratte, d'un coup
    repondu(t, p, x) { const e = 0.5 + 0.5 * S(t * 5); p.yeux = 'malin'; p.g = vise(x, 0.22, x.c.tronc.H * 0.8, 0.6 + 0.06 * e, -0.3); p.d = [1.35, 0.4, 0.5, 1.2]; p.rz = -0.1; p.tz = 0.14; p.dy = 0.03 * e; p.bouche = t % 3 > 2 ? 'langue' : 'repos'; },
    joie(t, p, x) { // la pirouette, évidemment
      const T = t % 2.6; p.yeux = 'joie'; p.bouche = 'rire'; if (T < 1.5) { p.ry = TAU * 3 * doux(T / 1.5); p.dy = 0.14 + 0.05 * S(T * 12); p.g = vise(x, 0, x.c.tronc.H * 0.6, 0.36, -1.7); p.d = [2.6, 0.1, 0, 1.2]; p.jg = [0.9, -1.6, 0, 1]; p.e = 1.08; } else { const k = doux((T - 1.5) / 0.2); p.g = va([0.5, 0, 0, 1], [1.75, 0.35, 0.2, 1.2], k); p.d = [1.75, 0.35, 0.2, 1.25]; p.jg = [0.35 * k, 0, 0, 1]; p.rz = 0.06 * S(T * 14); p.e = 1 - 0.14 * cloche((T - 1.5) / 0.5, 0.2, 0.4); p.tz = -0.15; }
      x.une('t' + floor(t / 2.6), true, () => x.dire('toupie')); x.une('b' + floor(t / 2.6), T > 1.5, () => { x.dire('blague'); x.emettre('confetti', 9, { y: x.hauteur }); });
    },
    peine(t, p, x) { // rire nerveux, puis plus du tout
      const k = doux((t - 1.1) / 0.5); p.yeux = k < 0.5 ? 'joie' : 'triste'; p.bouche = k < 0.5 ? 'grimace' : 'triste'; p.dy = 0.03 * bat(t * 13) * (1 - k); p.g = va([1.1, 1.2, 0.3, 1.05], joue(x), k); p.d = va([1.3, 0.45, 0.5, 1.2], [0.8, 0.5, 0.3, 1.1], k); p.e = 1 - 0.16 * k; p.tx = 0.22 * k; p.tz = 0.1 * S(t * 10) * (1 - k); x.une('g' + floor(t / 0.7), t < 1.6, () => x.emettre('goutte', 3, { y: x.hauteur, large: 0.45 })); x.une('r', t > 0.1, () => x.dire('cri', 'rire')); x.une('s', t > 1.5, () => x.dire('soupir'));
    },
    gestes: {
      tic: [2.6, (k, p, x, s) => { const a = k < 0.5; p.yeux = a ? 'malin' : 'joie'; p.bouche = a ? (S(s * 13) > 0 ? 'parle' : 'repos') : 'rire'; p.pz = a ? 0.2 * cloche(k / 0.5) : -0.08; if (a) p.g = va(p.g, vise(x, 0.3, x.c.tronc.H * 0.85, 0.5, 0.5), cloche(k / 0.5)); else { const e = (k - 0.5) / 0.5, b = e < 0.45 ? S(e * 42) : 1; p.g = e < 0.45 ? vise(x, 0.22, x.c.tronc.H * (0.55 + 0.14 * b), 0.5, -0.6) : [1.95, 0.3, 0.25, 1.2]; p.d = e < 0.45 ? vise(x, 0.5, x.c.tronc.H * (0.5 - 0.14 * b), 0.44, -0.6) : [1.4, 0.45, 0.5, 1.2]; p.tz = e > 0.45 ? -0.2 : 0; } x.une('v', k > 0.08, () => x.dire('parle', 3)); x.une('b', k > 0.52, () => x.dire('blague')); }], // la chute, le roulement, la cymbale
      bis: [1.9, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, vise(x, 0.42, x.c.tronc.H * 0.45, 0.5, -0.9), e); p.g = va(p.g, vise(x, -0.26, x.c.tronc.H * (0.72 + 0.12 * S(s * 12)), 0.58, -0.9), e); p.tz = -0.12 * e; p.e = 1 - 0.06 * bat(s * 12) * e; p.yeux = 'joie'; p.bouche = S(s * 12) > 0 ? 'oh' : 'rire'; [0.25, 0.45, 0.65].forEach((c, i) => x.une('c' + c, k > c, () => x.dire('pop', i))); }], // couic, fait le poulet
      salut: [1.7, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [2.4, 0.4 + 0.5 * S(s * 17), 0.1, 1.15], e); p.jd = [0.7 * e, -0.9 * e, 0, 1]; p.rz = -0.12 * e; p.dy = 0.08 * bat(s * 9) * e; p.yeux = 'joie'; p.bouche = 'rire'; x.une('c', k > 0.1, () => x.dire('cri', 'appel')); }],
    },
  },
  // ---------------------------------------------------------------- Casse-Croûte : grand jeu, grande faim
  comedien: {
    voix: { f: 125, w: 'sawtooth', v: 'aoua', vit: 0.95, grave: true, chute: -0.12 }, rythme: 5,
    repos(t, p, x) { const m = t % 7 < 3.4; p.bouche = m ? (S(t * 9) > 0 ? 'plat' : 'repos') : 'repos'; p.e = 1 + 0.018 * S(t * 1.5); p.g = [0.35, 0.2, 0.05, 1]; p.d = [0.95, 0.35, 0.65, 1.1]; p.gx = m ? 0.2 : 0.9; p.gy = m ? 0 : -0.3; p.ty = m ? 0.05 : 0.32; p.tz = 0.05 * S(t * 0.9); p.px = 0.04 * S(t * 0.75); void x; },
    pense(t, p, x) { p.d = vise(x, 0.3, x.c.tronc.H * 0.85, 0.72, -0.6); p.g = hanche(x); p.gx = 0.8; p.gy = -0.5; p.ty = 0.3; p.tz = 0.14; p.tx = 0.08; p.bouche = t % 2.6 > 1.6 ? 'langue' : 'repos'; p.yeux = 'ouvert'; x.une('g' + floor(t / 5), t > 2, () => x.dire('gargouille')); }, // être ou ne pas être entamé
    repondu(t, p, x) { const k = cloche((t % 3.4) / 3.4, 0.2, 0.6); p.d = va(vise(x, 0.34, x.c.tronc.H * 0.8, 0.6, -0.6), bouche(x, -0.16, 0.66, 0.06), k); p.bouche = k > 0.7 ? 'oh' : S(t * 11) > 0 ? 'plat' : 'repos'; p.yeux = k > 0.5 ? 'ferme' : 'joie'; p.tx = 0.1 * k; p.g = hanche(x); x.une('c' + floor(t / 3.4), t % 3.4 > 1.3, () => { x.dire('croustille'); x.emettre('sable', 4, { y: x.hauteur * 0.6, z: 0.6 }); }); },
    joie(t, p, x) { // tirade, main sur le cœur, sandwich au ciel
      const T = t % 3.4, a = doux(T / 0.4), b = doux((T - 2.2) / 0.4); p.yeux = T < 2.2 ? 'joie' : 'ferme'; p.bouche = T < 2.2 ? (S(T * 11) > -0.3 ? 'rire' : 'oh') : 'repos'; p.d = va([2.5, 0.25, 0.1, 1.3], [1.5, 0.5, 0.2, 1.2], b); p.g = va([1.75 + 0.2 * S(T * 5), 0.3, 0.3, 1.2], vise(x, 0, x.c.tronc.H * 0.5, 0.52, -1.4), b); p.tx = -0.28 * a + 0.5 * b; p.pz = -0.1 * a + 0.75 * b; p.rz = 0.07 * S(T * 5) * (1 - b); p.jg = [0.05, 0, 0.3 * a * (1 - b), 1]; p.e = 1 + 0.05 * a - 0.05 * b;
      x.une('c' + floor(t / 3.4), t > 0.1, () => x.dire('cri', 'content')); x.une('f' + floor(t / 0.8), T < 2.2, () => x.emettre('frite', 3, { x: 0.7, y: x.hauteur, z: 0.2 })); x.une('b' + floor(t / 3.4), T > 2.2, () => { x.dire('bravo'); x.emettre('petale', 6, { y: x.hauteur, z: 0.7, large: 0.8 }); });
    },
    peine(t, p, x) { // mort en scène, dos de la main au front
      const k = doux((t - 0.3) / 0.8); p.yeux = t < 0.4 ? 'ouvert' : 'ferme'; p.bouche = t < 1.2 ? 'oh' : 'triste'; p.g = va([1.6, 0.3, 0.2, 1.1], [2.35, -2.1, 0.75, 1.2], doux(t / 0.35)); p.d = va([1.5, 0.4, 0.4, 1.2], [0.85, 0.3, 0.2, 1.1], k); p.tx = -0.3 * k; p.tz = 0.3 * k; p.rz = -0.2 * k - 0.02 * S(t * 3) * k; p.px = 0.26 * k; p.e = 1 - 0.14 * k; x.une('c', t > 0.2, () => x.dire('cri', 'triste')); x.une('f', t > 0.8, () => x.emettre('frite', 4, { x: 0.7, y: x.hauteur * 0.45, z: 0.3, force: 0.5 })); x.une('s', t > 1.5, () => x.dire('soupir'));
    },
    gestes: {
      tic: [2.6, (k, p, x, s) => { const e = cloche(k, 0.2, 0.55); p.d = va(p.d, bouche(x, -0.16, 0.64, 0.05), e); p.tx = 0.12 * e; p.bouche = k < 0.28 ? 'oh' : k < 0.95 ? (S(s * 13) > 0 ? 'plat' : 'grimace') : 'repos'; p.b = 1.3; p.yeux = k > 0.3 ? 'joie' : 'ouvert'; p.tz = k > 0.55 ? 0.1 * S(s * 7) : 0; x.une('c', k > 0.28, () => { x.dire('croque'); x.emettre('sable', 6, { y: x.hauteur * 0.58, z: 0.7 }); }); x.une('d', k > 0.6, () => x.dire('croustille')); }],
      bis: [2.6, (k, p, x) => { const e = cloche(k, 0.15, 0.82); p.ry = 0.75 * e; p.ty = -0.95 * e; p.gx = -1; p.yeux = 'fache'; p.bouche = 'plat'; p.d = va(p.d, vise(x, 0.2, x.c.tronc.H * 0.62, 0.52, -1.1), e); p.g = va(p.g, vise(x, -0.06, x.c.tronc.H * 0.72, 0.56, -1.1), e); p.e = 1 - 0.05 * e; x.une('g', k > 0.2, () => x.dire('grogne')); }], // pas mes frites
      salut: [2.2, (k, p, x) => { const e = cloche(k, 0.3, 0.7); p.g = va(p.g, k < 0.3 ? [2.3, 0.3, 0.2, 1.2] : vise(x, 0.02, x.c.tronc.H * 0.45, 0.56, -1.3), e); p.pz = 0.55 * e; p.tx = 0.1 * e; p.d = va(p.d, [1.7, 0.35, -0.1, 1.2], e); p.jg = [0.05, 0, -0.35 * e, 1]; p.yeux = 'joie'; x.une('c', k > 0.12, () => x.dire('cri', 'appel')); }],
    },
  },
};
