// L'établi commun à annees80 et genies : poses calculées, pans de tissu, rubans, coupes sur mesure.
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
