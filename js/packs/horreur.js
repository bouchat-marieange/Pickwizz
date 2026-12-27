// Pack « Les affreux du vieux manoir » : six frayeurs de contes et de foire, repeintes en jouets. Peur pour rire, promis.
// En tête de fichier, l'établi commun à horreur, noel et halloween : poses calculées, drapés, coutures, souliers, objets tenus.
import { THREE, geo, fuseau, relief, forme, etoile, coeur, toileTexture, maille } from '../avatar/outils.js';
import { personne, eclat, mele } from '../avatar/humain.js';
import { enfiler } from '../avatar/garderobe.js';
import { coiffe, coupole, ourlet, bord, feuille, minois, sangle } from '../avatar/accessoires.js';
import { paire as chaussure, coque, semelle, tige, bourrelet } from '../avatar/chaussures.js';
import { oreilles, pointue, bosse, chaine, queue, truffe, narines, pas, TETE, TRONC, BRAS } from '../avatar/corps.js';

export const { sin: S, cos: C, PI, abs, max, min, floor, sqrt, atan2, hypot, round } = Math, TAU = PI * 2;
export const doux = (k) => { const t = max(0, min(1, k)); return t * t * (3 - 2 * t); }, cloche = (k, a = 0.18, b = 0.8) => doux(k / a) * (1 - doux((k - b) / (1 - b)));
export const va = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k), deux = (p, a) => { p.g = [...a]; p.d = [...a]; }, bat = (t) => abs(S(t));
export const tour = (n, f) => Array.from({ length: n }, (_, i) => f(i / n, i));
export { THREE, geo, fuseau, relief, forme, etoile, coeur, toileTexture, maille, personne, eclat, mele, enfiler, coiffe, coupole, ourlet, bord, feuille, minois, sangle, chaussure, coque, semelle, tige, bourrelet, oreilles, pointue, bosse, chaine, queue, truffe, narines, pas, TETE, TRONC, BRAS };

// ================= les poses =================
// Où poser la main ? On donne le point visé (X vers l'extérieur, Y au-dessus des hanches, Z devant) et la courbure du bras : angle, avancée et allonge s'en déduisent.
export function vise(x, X, Y, Z, q = -0.9) {
  const b = x.brasD, o = b.groupe.parent.position, dx = X - abs(o.x), dy = Y - o.y, dz = Z - o.z, R = 1 / q, u = R * (1 - C(q)), v = -R * S(q), w = -hypot(dy, dz);
  let a = atan2(w, dx) - atan2(v, u); if (a < -PI) a += TAU; return [a, q, atan2(dz, -dy), min(1.75, max(0.5, hypot(dx, dy, dz) / (b.long * hypot(u, v))))];
}
const Hc = (x) => (x.c.tronc || x.c.tete).H, Ac = (x) => (x.c.tronc || x.c.tete).A, ventre = (x) => Ac(x) * ((x.c.tronc || x.c.tete).D ?? 0.86), pivot = (x) => (x.c.tronc ? x.c.pivot : 0);
export const hanche = (x) => vise(x, Ac(x) + 0.05, Hc(x) * 0.34, 0.06, -2.2), menton = (x) => vise(x, 0.13, pivot(x) + 0.03, x.T.A * 0.95, -1.1), joue = (x) => vise(x, x.w * 0.72, pivot(x) + x.yb + 0.02, x.T.A * 0.8, -1.2);
export const bouche = (x, dy = -0.1, dz = 0.62, X = 0.08) => vise(x, X, pivot(x) + x.yb + dy, dz, -1), croise = (x, d = 0) => vise(x, -0.1, Hc(x) * (0.5 + d), ventre(x) + 0.13, -1.7), poitrine = (x) => vise(x, -0.02, Hc(x) * 0.62, ventre(x) + 0.12, -1.5);
export const devant = (x, X = 0.2, Y = 0.55, Z = 0.55, q = -0.5) => vise(x, X, Hc(x) * Y, ventre(x) + Z * 0.6, q);
export const LEVE = [2.5, 0.35, 0.1, 1.15], PEND = [0.22, 0.15, 0.02, 1];

// ================= la fabrique =================
export const courbe = (f) => { const s = new THREE.Shape(); f(s); return s; };
export const plaque = (pts, ep = 0.02, bi = 0.008) => relief(forme(pts), ep, bi);
export const image = (p, g, w, h, dessiner, o = {}, { res = 256, plat = false, trans = false } = {}) => { const m = maille(new THREE.PlaneGeometry(w, h), p.matMap('image' + p.mats.size, toileTexture(res, round((res * h) / w), dessiner), { rug: 0.6, plat, trans }), { ombre: false, ...o }); g.add(m); return m; };
export const luit = (p, g, geom, c, o = {}) => { const m = p.piece(geom, c, { ombre: false, ...o }, 'lueur'); m.userData.libre = true; g.add(m); return m; };
export const verre = (p, g, geom, c, o = {}, mat = 'verre') => { const m = p.piece(geom, c, { ombre: false, ...o }, mat); m.renderOrder = 5; g.add(m); return m; };
// Un objet dans la main droite (ou gauche) qui reste debout, sans imposer la pose du bras
export function tenir(p) { const g = new THREE.Group(); g.position.y = -0.1; p.brasD.main.add(g); p.objetMain = g; return g; }
export function tenirG(p) { const g = new THREE.Group(), b = p.brasG, i = p.groupe(g); i.scale.x = -1; g.position.y = -0.1; b.main.add(g); p.anime(() => g.rotation.set(-b.avant.v + 0.1, 0, -b.angle.v - b.pli.v - 0.14, 'ZXY')); return i; }
// Un point sur les vêtements : x vu de face, k = hauteur en part du tronc
export const surHabit = (p, x, k, off = 0.02) => { const y = p.C.H * k; return [x, y, p.C.z(x, y) + off]; };
export const surBras = (p, i, f) => p.bras.forEach((b, n) => f(b.os[i], n ? 1 : -1, p.c.bras.r));
// Un drapé : cape, manteau, traîne, grand col. profil : [hauteur, rayon, rayon en profondeur, recul] de haut en bas ; ouvre(t) : demi-angle laissé libre devant ; c2 : la doublure
export function drape(p, parent, { profil, ouvre = () => 0, c, c2 = null, plis = 0, creux = 0.02, dents = 0, onde = null, nu = 64, nv = 16, mat = 'tissu', mat2 = mat, ourle = 0.012, cOurle = c }) {
  const G = p.groupe(parent), NU = max(16, round(nu * p.fin)), NV = max(5, round(nv * p.fin)), L = new THREE.CatmullRomCurve3(profil.map(([y, r, z = r]) => new THREE.Vector3(r, y, z))), R = new THREE.CatmullRomCurve3(profil.map(([, , , d = 0]) => new THREE.Vector3(d, 0, 0)));
  const pt = (k, t, e = 0) => { const o = ouvre(t), a = o + (TAU - 2 * o) * k, q = L.getPoint(t), w = creux * t ** 1.3 * C(a * plis) + e, [dr, dy] = onde ? onde(a, t, k) : [0, 0]; return [S(a) * (q.x + w + dr), q.y + dy + dents * t ** 6 * bat((a * plis) / 2), C(a) * (q.z + w + dr) + R.getPoint(t).x]; };
  const pan = (e, coul, m) => { const pos = [], uv = [], idx = []; for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { pos.push(...pt(i / NU, j / NV, e)); uv.push(i / NU, j / NV); if (i < NU && j < NV) { const q = j * (NU + 1) + i; idx.push(q, q + NU + 1, q + 1, q + 1, q + NU + 1, q + NU + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); G.add(p.piece(g, coul, {}, m)); };
  pan(0, c, mat); if (c2) pan(-0.014, c2, mat2);
  if (ourle) { const n = 9, l = [...(ouvre(0.5) || ouvre(1) ? tour(n, (_, j) => pt(0, j / n, -0.007)) : []), ...tour(NU + 1, (_, i) => pt(i / NU, 1, -0.007)), ...(ouvre(0.5) || ouvre(1) ? tour(n, (_, j) => pt(1, 1 - (j + 1) / n, -0.007)) : [])]; G.add(p.piece(fuseau(l, ourle, ourle, { seg: 130, cotes: 7 }), cOurle, {}, mat)); }
  G.pt = pt; return G;
}
// Une couture peinte : le fil et ses points en travers
export function couture(t, pts, c = '#2A2230', { w = 0.014, pas: e = 0.075, l = 0.036, ...o } = {}) {
  t.trait(pts, w, c, o); let r = e / 2; for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], d = hypot(dx, dy); if (!d) continue; for (; r < d; r += e) { const x = a[0] + (dx * r) / d, y = a[1] + (dy * r) / d; t.trait([[x - (dy * l) / d, y + (dx * l) / d], [x + (dy * l) / d, y - (dx * l) / d]], w, c, { rond: false, ...o }); } r -= d; } return t;
}
// Souliers : cirés, à boucle ou à bride ; bas : la chaussette qui dépasse
export const chausser = (p, talon, f) => { if (!p.f.pieds) chaussure('', talon, f).poser(p); };
export const souliers = (p, c, { boucle = null, bride = false, bas = null, long = 0.03, bec = 0, mat = 'vernis', sem = '#1A161C', haut = 0.06 } = {}) => chausser(p, 0.04, (q, g, m) => {
  g.add(coque(p, m, c, { mat, long, bec, pointe: 0.4 }), semelle(p, m, sem, 0.045, { long, bec })); const t = tige(p, m, bas || c, bas ? 0.2 : haut, { mat: bas ? 'tissu' : 'vinyle2' }); g.add(t, bourrelet(p, t.r, t.haut, 0.014, bas || c)); const z = m.z1 * 0.42, y = -m.h * 0.1 + m.a * 0.55;
  if (boucle) g.add(p.piece(geo.boite(0.2), boucle, { p: [0, y, z + 0.05], r: [-0.75, 0, 0], s: [0.11, 0.085, 0.03] }, 'metal'), p.piece(geo.boite(0.2), c, { p: [0, y + 0.006, z + 0.056], r: [-0.75, 0, 0], s: [0.06, 0.04, 0.03] }));
  if (bride) g.add(p.piece(geo.tore(0.16), c, { p: [0, m.a * 0.35, 0.02], r: [PI / 2 + 0.25, 0, 0], s: [m.r + 0.034, m.r + 0.05, m.r * 0.9] }, mat), p.piece(geo.boule(10), '#FFD25E', { p: [m.r + 0.04, m.a * 0.35, 0.02], s: 0.018 }, 'metal'));
});
// Fumée, gouttes… un petit rien qui s'échappe de temps en temps (jamais pendant les contrôles d'image)
export const parfois = (p, type, chaque, o = () => ({})) => { let q = chaque * Math.random(); p.anime((t, dt) => { q -= dt; if (q < 0) { q = chaque * (0.7 + Math.random() * 0.7); if (!p.calme) p.emettre(type, 1, o()); } }); };
// Moins de détails dans la foule
export const combien = (p, n) => (p.niveau === 2 ? Math.ceil(n * 0.5) : p.niveau === 1 ? Math.ceil(n * 0.75) : n);

// ================= les pièces du pack =================
const NOIR = '#1B1924';
function canne(p, v) { // une canne à pêche ; au bout, une tomate cerise : l'appât parfait pour un vampire
  const g = tenir(p), bois = '#C9923F'; g.add(p.piece(fuseau([[0.03, -0.2, 0], [0.01, 0.1, 0], [-0.04, 0.55, 0.03], [-0.2, 0.92, 0.12], [-0.42, 1.04, 0.24]], 0.022, 0.007, { seg: 30, cotes: 8 }), bois), p.piece(geo.cyl(1, 1, 14), '#E8C48A', { p: [0.025, -0.1, 0], r: [0, 0, 0.03], s: [0.036, 0.24, 0.036] }), p.piece(geo.cyl(1, 1, 20), '#D9A441', { p: [0.02, 0.09, 0.055], r: [PI / 2, 0, 0], s: [0.055, 0.06, 0.055] }, 'metal'), p.piece(fuseau([[0.02, 0.09, 0.09], [0.07, 0.11, 0.095], [0.075, 0.11, 0.13]], 0.01, 0.014, { seg: 8, cotes: 6 }), '#F2D27A', {}, 'metal'));
  for (const [x, y, z] of [[-0.01, 0.34, 0.012], [-0.09, 0.7, 0.05], [-0.42, 1.04, 0.24]]) g.add(p.piece(geo.tore(0.25), '#C9D0DE', { p: [x, y, z + 0.02], s: 0.018 }, 'metal'));
  const f = p.groupe(g, -0.42, 1.03, 0.25), i = p.groupe(f); i.add(p.piece(fuseau([[0, 0, 0], [0, -0.3, 0], [0, -0.52, 0]], 0.0045, 0.0045, { seg: 4, cotes: 5 }), '#F4F2FA', { ombre: false }), p.piece(fuseau([[0, -0.5, 0], [0, -0.68, 0], [0.045, -0.73, 0], [0.085, -0.68, 0], [0.075, -0.63, 0]], 0.011, 0.007, { seg: 20, cotes: 7 }), '#C9D0DE', {}, 'metal'), p.piece(geo.boule(22), v.appat || '#E23A2E', { p: [0.005, -0.6, 0], s: [0.085, 0.078, 0.085] }, 'vernis'), p.piece(relief(etoile(5, 1, 0.36), 0.12, 0.04), '#4E9A3B', { p: [0.005, -0.527, 0], r: [-PI / 2, 0, 0], s: 0.05 }));
  p.ballant(i, { raideur: 26, amorti: 1.6, force: 1.3 }); p.appat = f; p.anime((t, dt, q) => { f.rotation.z += (0.08 * S(t * 1.7) + 0.5 * q.qu - f.rotation.z) * min(1, dt * 8); f.rotation.x = 0.05 * S(t * 1.3); });
}
function pelote(p) { // une pelote à épingles en tomate, posée de travers sur les cheveux
  const o = p.groupe(p.tete, 0.2, p.T.H * 0.985, 0.04); o.rotation.z = -0.32; for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; o.add(p.piece(geo.boule(16), i % 2 ? '#D8323A' : '#C92A34', { p: [S(a) * 0.075, 0.1, C(a) * 0.075], s: [0.12, 0.115, 0.12] }, 'velours')); }
  o.add(p.piece(relief(etoile(6, 1, 0.42), 0.1, 0.05), '#4C8A3E', { p: [0, 0.205, 0], r: [-PI / 2, 0, 0], s: 0.12 }, 'tissu')); [['#FFD23F', 0.9, 0.5], ['#5EC8E8', -0.7, 0.75], ['#FFFFFF', 0.25, 0.9], ['#F06AB5', -0.35, 0.35], ['#7BE08A', 1.35, 0.8]].forEach(([c, a, h]) => { const d = p.groupe(o, 0, 0.1, 0); d.rotation.set(0.5 * C(a * 3), 0, -a * 0.75); d.add(p.piece(geo.cyl(1, 1, 6), '#DDE3EE', { p: [0, 0.24, 0], s: [0.006, 0.16, 0.006] }, 'metal'), p.piece(geo.boule(10), c, { p: [0, 0.31 + h * 0.02, 0], s: 0.028 }, 'vernis')); }); p.ballant(o, { raideur: 140, amorti: 6, force: 0.3 });
}
function ballonPeureux(p, v) { // le ballon tire sur sa ficelle : il voudrait être ailleurs
  const g = tenir(p), b = p.groupe(g, 0, 0.02, 0), h = p.groupe(b, 0.1, 0.92, 0); b.add(p.piece(fuseau([[0, -0.12, 0], [0.03, 0.2, 0.02], [0.02, 0.45, -0.02], [0.09, 0.7, 0]], 0.006, 0.006, { seg: 16, cotes: 5 }), '#FFFFFF', { ombre: false }));
  h.add(p.piece(geo.boule(30), v.ballon || '#F2B632', { s: [0.23, 0.265, 0.23] }, 'vernis'), p.piece(geo.cone(10), v.ballon || '#F2B632', { p: [-0.012, -0.275, 0], s: [0.05, 0.05, 0.05] }, 'vernis'), p.piece(geo.boule(10), '#FFFFFF', { p: [-0.1, 0.13, 0.17], r: [0, -0.4, 0.6], s: [0.05, 0.025, 0.012], ombre: false }, 'lueur'));
  p.paire((s) => { h.add(p.piece(geo.boule(16), '#FFFFFF', { p: [s * 0.078 - 0.03, 0.035, 0.205], s: [0.056, 0.068, 0.03], ombre: false }), p.piece(geo.boule(10), NOIR, { p: [s * 0.078 - 0.05, 0.022, 0.232], s: [0.02, 0.024, 0.012], ombre: false }), p.piece(fuseau([[s * 0.12 - 0.03, 0.115, 0.19], [s * 0.05 - 0.03, 0.145, 0.2]], 0.01, 0.01, { seg: 4, cotes: 6 }), NOIR, { ombre: false })); }); h.add(p.piece(geo.boule(12), '#6B1B3F', { p: [-0.03, -0.085, 0.212], s: [0.036, 0.046, 0.016], ombre: false }));
  p.anime((t, dt, q) => { b.rotation.z += (-0.1 - 0.22 * max(0, q.ai) + 0.02 * S(t * 23) - b.rotation.z) * min(1, dt * 9); h.rotation.z = 0.2 + 0.05 * S(t * 31); h.scale.setScalar(1 + 0.02 * S(t * 2.6)); });
}
function corbeau(p) { // il rit de l'épouvantail depuis des années
  const g = tenirG(p), o = p.groupe(g, 0, 0.12, 0), c = '#24212E'; o.scale.setScalar(1.15); const h = p.groupe(o, 0, 0.17, 0.05);
  o.add(p.piece(geo.boule(20), c, { p: [0, 0.07, -0.01], r: [0.5, 0, 0], s: [0.105, 0.105, 0.15] }), p.piece(plaque([[-0.03, 0], [0.03, 0], [0.06, 0.2], [0, 0.23], [-0.06, 0.2]], 0.014, 0.01), c, { p: [0, 0.03, -0.1], r: [-2.0, 0, 0] })); p.paire((s) => { o.add(p.piece(geo.boule(14), '#35303F', { p: [s * 0.095, 0.075, -0.03], r: [0.6, 0, s * 0.2], s: [0.03, 0.075, 0.125] }), p.piece(fuseau([[s * 0.035, 0, 0.02], [s * 0.035, -0.06, 0.02]], 0.01, 0.01, { seg: 2, cotes: 5 }), '#E8A23A')); h.add(p.piece(geo.boule(12), '#FFFFFF', { p: [s * 0.045, 0.03, 0.06], s: [0.032, 0.036, 0.024], ombre: false }), p.piece(geo.boule(8), NOIR, { p: [s * 0.045, 0.028, 0.08], s: [0.013, 0.016, 0.01], ombre: false })); });
  h.add(p.piece(geo.boule(18), c, { s: [0.09, 0.09, 0.09] })); for (let i = -1; i <= 1; i++) h.add(p.piece(geo.meche(), c, { p: [i * 0.02, 0.1, -0.03], r: [-0.6, 0, -i * 0.5], s: [0.02, 0.05, 0.02] })); const haut = p.groupe(h, 0, 0.005, 0.07), b2 = p.groupe(h, 0, -0.012, 0.07); haut.add(p.piece(geo.cone(12), '#E8A23A', { p: [0, 0, 0.06], r: [PI / 2, 0, 0], s: [0.036, 0.13, 0.026] })); b2.add(p.piece(geo.cone(10), '#C9822A', { p: [0, -0.008, 0.045], r: [PI / 2, 0, 0], s: [0.028, 0.095, 0.014] }));
  p.anime((t, dt, q) => { const r = max(0, q.ai); b2.rotation.x += ((r ? 0.55 * bat(t * 9) : 0.05) - b2.rotation.x) * min(1, dt * 20); h.rotation.set(-0.35 * r + 0.06 * S(t * 1.3), 0.5 * S(t * 0.6) * (1 - r) + 0.75, 0.12 * S(t * 2.1)); o.position.y = 0.12 + 0.03 * r * bat(t * 9); });
}
function perceuse(p, v) {
  const g = p.groupe(tenir(p), 0, 0.06, 0.03), c = v.outil || '#F2A51D'; g.rotation.y = -0.5; g.add(p.piece(geo.bloc(0.13, 0.24, 0.13, 0.05), '#2A2C38', { p: [0, -0.03, 0], r: [0.18, 0, 0] }), p.piece(geo.bloc(0.17, 0.17, 0.32, 0.06), c, { p: [0, 0.14, 0.03] }, 'vernis'), p.piece(geo.bloc(0.16, 0.09, 0.19, 0.03), c, { p: [0, -0.17, 0.02] }, 'vernis'), p.piece(geo.bloc(0.18, 0.05, 0.12, 0.02), '#2A2C38', { p: [0, 0.15, -0.09] }), p.piece(geo.boule(10), '#E23B4E', { p: [0, 0.04, 0.075], s: [0.03, 0.04, 0.03] }), p.piece(geo.cyl(0.7, 1, 18), '#2A2C38', { p: [0, 0.14, 0.23], r: [PI / 2, 0, 0], s: [0.06, 0.1, 0.06] }));
  const m = p.groupe(g, 0, 0.14, 0.28); m.add(p.piece(fuseau(tour(30, (k) => [0.013 * C(k * 26), 0.013 * S(k * 26), k * 0.26]), 0.013, 0.008, { seg: 40, cotes: 6 }), '#D5DBE8', {}, 'metal')); p.anime((t, dt, q) => { m.rotation.z += dt * 40 * max(0, q.ai); g.position.x = 0.012 * S(t * 90) * max(0, q.ai); });
}
function calendrier(p) { // un bloc éphéméride : on arrache une page par jour, et on regarde la lune avec inquiétude
  const g = p.groupe(tenir(p), 0, 0.2, 0.05), page = (n, lune) => (c, W, H) => { c.fillStyle = '#FFFDF4'; c.fillRect(0, 0, W, H); c.fillStyle = '#D8324F'; c.fillRect(0, 0, W, H * 0.2); c.fillStyle = '#FFFFFF'; c.font = `600 ${H * 0.13}px Gabarito, sans-serif`; c.textAlign = 'center'; c.fillText('LUNE', W / 2, H * 0.155); c.fillStyle = '#2A2230'; c.font = `400 ${H * 0.46}px Shrikhand, serif`; c.fillText(n, W * 0.5, H * 0.66); c.fillStyle = '#3A3F6B'; c.beginPath(); c.arc(W / 2, H * 0.84, H * 0.1, 0, 7); c.fill(); c.fillStyle = '#FFD25E'; c.beginPath(); c.arc(W / 2 + (lune ? 0 : H * 0.045), H * 0.84, H * (lune ? 0.1 : 0.085), 0, 7); c.fill(); };
  g.add(p.piece(geo.bloc(0.34, 0.44, 0.05, 0.015), '#8A5230', { p: [0, 0, -0.03] }), p.piece(geo.bloc(0.3, 0.38, 0.04, 0.012), '#F2ECDD')); image(p, g, 0.29, 0.37, page('30', true), { p: [0, 0, 0.0215] }); const h = p.groupe(g, 0, 0.185, 0.024), q = image(p, h, 0.29, 0.37, page('29', false), { p: [0, -0.185, 0] }); q.material.side = THREE.DoubleSide; p.paire((s) => g.add(p.piece(geo.tore(0.22), '#D5DBE8', { p: [s * 0.09, 0.2, 0.0], r: [0, PI / 2, 0], s: 0.032 }, 'metal')));
  p.anime((t, dt, k) => { h.rotation.x += (-2.7 * max(0, k.ai) - h.rotation.x) * min(1, dt * 9); });
}

// ================= les huit =================
export const CORPS = {
  // Cape à dents de chauve-souris, grand col, cheveux gominés en pointe ; il pêche, et c'est lui qui mord
  comte: personne((v) => ({
    peau: v.peau || '#E9DDE8', corpulence: 'menue', taille: 3.75, coupe: 'chauve', cheveux: v.cheveux || '#1B1924', regard: 'amande', iris: v.iris || 'rouge', sourcils: 'arques', sourcil: v.cheveux || '#1B1924', nez: 'long', joues: v.joues || '#D9A3BE', fard: v.fard || 'violet', bouche: { style: 'vampire', l: 0.44, y: 0.19 }, gants: v.gants || '#F7F3EC',
    vetements: [['pantalon', { c: v.bas || '#26232E' }], ['chemise', { c: '#FBF6EE', c2: '#FFFFFF' }], ['gilet', { c: v.gilet || '#8E1027', gousset: true }]],
    plus(p) {
      const H = p.c.tronc.H, A = p.C.A, sol = -p.corps.position.y, c = v.cape || '#1F1B28', c2 = v.doublure || '#B3132F';
      p.tete.add(p.piece(p.T.peau((u) => { const d = abs(u - 0.5), H1 = p.T.H; return H1 * (d < 0.05 ? 0.7 + 2.6 * d : d < 0.17 ? 0.83 - 0.4 * (d - 0.05) : d < 0.24 ? 0.782 - 5.2 * (d - 0.17) : 0.418 - 1.1 * (d - 0.24)); }, p.T.H * 0.999, (u, k) => 0.03 + 0.012 * S(u * 95) * k, { nu: 110, nv: 14 }), v.cheveux || '#1B1924', {}, 'cheveux'));
      const cape = drape(p, p.corps, { profil: [[H * 0.99, 0.2], [H * 0.94, A * 0.78], [H * 0.8, A + 0.09], [H * 0.42, A + 0.17], [sol + 0.5, A + 0.25], [sol + 0.1, A + 0.34]], ouvre: (t) => 0.5 + 1.5 * doux((t - 0.1) / 0.24), c, c2, plis: 9, creux: 0.035, dents: 0.1, mat: 'velours', mat2: 'soyeux' }); p.ballant(cape, { raideur: 70, amorti: 4, force: 0.3 });
      const col = drape(p, p.corps, { profil: [[H * 0.9, 0.22], [H * 1.0, 0.4], [H * 1.18, 0.58], [H * 1.5, 0.7]], ouvre: (t) => 0.75 + 0.75 * t, c, c2, creux: 0, onde: (a, t) => [0, 0.17 * t * t * (abs(a - PI) / 1.65) ** 3 - 0.06 * t * t], nu: 48, nv: 8, mat: 'velours', mat2: 'soyeux' }); void col;
      p.anime((t, dt, q) => { const k = 1 + 0.55 * max(0, q.ai); cape.scale.x += (k - cape.scale.x) * min(1, dt * 9); cape.scale.z += (1 + 0.15 * max(0, q.ai) - cape.scale.z) * min(1, dt * 9); });
      const y = H * 0.87, z = p.C.z(0, y) + 0.05; p.corps.add(p.piece(fuseau([[-0.17, y + 0.04, z - 0.03], [0, y - 0.03, z + 0.02], [0.17, y + 0.04, z - 0.03]], 0.014, 0.014, { seg: 14, cotes: 7 }), '#E8B84A', {}, 'metal')); p.paire((s) => p.corps.add(p.piece(geo.boule(14), '#E8B84A', { p: [s * 0.17, y + 0.04, z - 0.03], s: [0.04, 0.04, 0.025] }, 'metal')));
      souliers(p, v.souliers || '#17141C', { bec: 0.05, long: 0.08 }); if (!p.f.main) canne(p, v);
    },
  })),
  // Un assemblage de bons morceaux : deux peaux, deux yeux, un cœur cousu bien en vue
  cousue: personne((v) => ({
    peau: v.peau || '#8FB07A', corpulence: 'athletique', taille: 3.9, tete: { A: 0.52, H: 0.92, D: 0.92, m: 3, n: 2.5, k: 0.03 }, coupe: 'herisse', cheveux: v.cheveux || '#3B2A3E', c2: v.meche || '#E8E2D2', regard: 'ronds', iris: 'vaironbb', sourcils: 'epais', nez: 'large', joues: v.joues || '#D98A8A', bouche: { style: 'sourire', l: 0.46, y: 0.19 }, manches: (s) => (s > 0.52 ? v.peau2 || '#B7A5CF' : v.peau || '#8FB07A'), gants: v.peau2 || '#B7A5CF',
    peindreT(t) { const c2 = v.peau2 || '#B7A5CF', c3 = v.peau3 || '#D9B98C', f = v.fil || '#3A2A34', H = 0.92; const a = [[0.1, 0.99], [0.12, 0.72], [0.2, 0.61], [0.42, 0.6], [0.8, 0.62], [0.8, 0.99]]; t.forme(a, c2, { rond: false }); couture(t, [[0.1, 0.92], [0.12, 0.72], [0.2, 0.61], [0.42, 0.6], [0.52, 0.61]], f); const b = [[-0.6, 0.36], [-0.3, 0.34], [-0.2, 0.2], [-0.24, 0], [-0.7, 0]]; t.forme(b, c3, { rond: false }); couture(t, [[-0.5, 0.36], [-0.3, 0.34], [-0.2, 0.2], [-0.24, 0.03]], f); void H; },
    batir(p) { const c = v.peau || '#8FB07A', b = p.brasG; p.paire((s) => p.chair.boule(p.corps, c, { p: [s * 0.36, p.C.H * 0.84, -0.02], s: [0.17, 0.13, 0.17], k: 0.12, br: s < 0 ? p.brasG.br : p.brasD.br })); p.chair.boule(b.main, v.peau2 || '#B7A5CF', { p: [0, -0.06, 0], s: [0.16, 0.17, 0.14], br: b.br, k: 0.06 }); for (let i = -1; i <= 1; i++) p.chair.boule(b.main, v.peau2 || '#B7A5CF', { p: [i * 0.09, -0.19, 0.01], s: [0.052, 0.09, 0.055], br: b.br, k: 0.035 }); },
    vetements: [['bermuda', { c: v.bas || '#6B4A3A', c2: '#C9A15A' }], ['marcel', { c: v.haut || '#E9DDBF' }]],
    plus(p) {
      const f = v.fil || '#3A2A34'; surBras(p, 2, (os, s, r) => { os.add(p.piece(geo.tore(0.1), f, { p: [0, 0, 0], r: [PI / 2, 0, 0], s: r * 1.02 })); for (let i = 0; i < combien(p, 8); i++) { const a = (i / combien(p, 8)) * TAU; os.add(p.piece(geo.capsule(0.008, 0.055), f, { p: [S(a) * r * 1.05, 0, C(a) * r * 1.05] })); } });
      const h = p.groupe(p.corps, ...surHabit(p, 0.12, 0.64, 0.03)); h.rotation.set(-0.1, 0.28, 0.14); p.coeur = h; h.add(p.piece(relief(coeur(), 0.3, 0.14), v.coeur || '#E0405E', { s: 0.115 }, 'velours')); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, r = 0.105 + 0.012 * S(a * 2); h.add(p.piece(geo.capsule(0.007, 0.036), '#FFF3DC', { p: [S(a) * r, C(a) * r * 0.92, 0.024], r: [0, 0, -a], ombre: false })); }
      p.anime((t, dt, q) => { const b = max(0, S(t * 4.4)) ** 6 + 0.6 * max(0, S(t * 4.4 + 0.9)) ** 6; h.scale.setScalar(1 + (0.08 + 0.45 * max(0, q.ai)) * b + 0.25 * max(0, q.ai)); });
      const pi = p.groupe(p.corps, ...surHabit(p, -0.17, 0.4, 0.012)); pi.rotation.set(0.05, -0.35, 0.1); pi.add(p.piece(geo.boite(0.12), v.piece || '#5E86B8', { s: [0.19, 0.17, 0.018] }, 'tissu')); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.4; pi.add(p.piece(geo.capsule(0.007, 0.03), '#FFF3DC', { p: [max(-0.09, min(0.09, S(a) * 0.12)), max(-0.08, min(0.08, C(a) * 0.12)), 0.01], r: [0, 0, -a], ombre: false })); }
      if (!p.f.tete) pelote(p); if (!p.f.pieds) chausser(p, 0.05, (q, g, m, s) => { const c = s < 0 ? v.soulier || '#7A4B2A' : v.soulier2 || '#4C5A72'; g.add(coque(p, m, c, { large: 1.08, haut: 0.02, pointe: 0.25, mat: 'cuir' }), semelle(p, m, '#2A2028', 0.055, { large: 1.08 })); const t = tige(p, m, c, 0.14); g.add(t, bourrelet(p, t.r, t.haut, 0.02, s < 0 ? '#E9DDBF' : '#C9A15A')); for (let i = 0; i < 3; i++) g.add(p.piece(geo.capsule(0.01, 0.09), '#FFF3DC', { p: [0, m.a * (0.75 - i * 0.28), m.z1 * (0.28 + i * 0.2)], r: [0, 0, PI / 2 + 0.2 * (i % 2 ? 1 : -1)], ombre: false })); });
    },
  })),
  // Une poupée d'autrefois : porcelaine fêlée, anglaises, clé dans le dos… et des yeux qui ne vous lâchent pas
  poupee: personne((v) => ({
    peau: v.peau || '#F8ECE4', corpulence: 'menue', taille: 1.05, coupe: 'boucleslongues', cheveux: v.cheveux || '#A5502C', regard: 'grands', iris: v.iris || '#5FB7C9', cils: 'longs', sourcils: 'fins', nez: 'petit', joues: '#F2808E', levres: '#C8324A', bouche: { style: 'mince', l: 0.24, y: 0.2 }, jambes: '#FFFDF8',
    vetements: [['robe', { c: v.robe || '#7A2E4C', c2: v.lisere || '#F4E3C8', long: 0.27, evase: 0.24, plis: 11, manche: 0.34, jupon: '#FFF6EA' }]],
    plus(p) {
      const T = p.T, H = p.c.tronc.H; p.decal(0.24, T.H * 0.71, 0.34, 0.4, (g, W, Q) => { g.strokeStyle = '#6B4A4E'; g.lineWidth = 5; const l = (...a) => { g.beginPath(); a.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * W, y * Q)); g.stroke(); }; l([0.62, 0], [0.5, 0.2], [0.6, 0.36], [0.44, 0.55], [0.5, 0.68]); g.lineWidth = 3.5; l([0.5, 0.2], [0.3, 0.27], [0.22, 0.4]); l([0.6, 0.36], [0.8, 0.42], [0.9, 0.54]); l([0.44, 0.55], [0.28, 0.62]); }, 256, 0.006);
      const n = p.groupe(p.tete, -0.3, T.H * 0.98, 0.12), c = v.noeud || '#F4E3C8'; n.rotation.set(0.1, 0, 0.38); if (!p.f.tete) { p.paire((s) => n.add(p.piece(fuseau([[s * 0.02, 0, 0], [s * 0.14, 0.05, 0.01], [s * 0.27, 0.03, -0.01]], 0.03, 0.115, { cotes: 14 }), c, { s: [1, 1, 0.42] }, 'soyeux'), p.piece(geo.boule(14), c, { p: [s * 0.265, 0.03, -0.004], s: [0.045, 0.116, 0.05] }, 'soyeux'), p.piece(plaque([[0, 0], [s * 0.05, 0.01], [s * 0.15, -0.2], [s * 0.1, -0.18], [s * 0.06, -0.21]], 0.01, 0.006), c, { p: [0, -0.01, 0.0] }, 'soyeux'))); n.add(p.piece(geo.boite(0.3), eclat(c, 0.88), { s: [0.08, 0.1, 0.075] }, 'soyeux')); } p.ballant(n, { raideur: 110, amorti: 6, force: 0.4 });
      const k = p.groupe(p.corps, 0, H * 0.62, p.C.z(0, H * 0.62) * -1 - 0.2); k.add(p.piece(geo.cyl(1, 1, 12), '#D9A441', { p: [0, 0, 0.0], r: [PI / 2, 0, 0], s: [0.022, 0.32, 0.022] }, 'metal')); const cle = p.groupe(k, 0, 0, -0.15); p.paire((s) => cle.add(p.piece(geo.tore(0.26), '#E8B84A', { p: [s * 0.09, 0, 0], s: [0.075, 0.062, 0.07] }, 'metal'))); cle.add(p.piece(geo.boule(10), '#E8B84A', { s: 0.034 }, 'metal')); p.anime((t, dt, q) => { cle.rotation.z -= dt * (1.1 + 9 * max(0, q.ai)); });
      p.corps.add(p.piece(p.C.anneau((u) => H * 0.86 + 0.012 * S(u * TAU * 11), 0.034, 0.012, { haut: 0.7 }), '#FFF6EA', {}, 'tissu'), p.piece(geo.boule(12), v.broche || '#3E6B7A', { p: [0, H * 0.83, p.C.z(0, H * 0.83) + 0.045], s: [0.034, 0.042, 0.02] }, 'vernis')); souliers(p, v.souliers || '#2A1E28', { bride: true, bas: '#FFFDF8', long: 0 });
    },
  })),
  // Un sourire peint immense, une vraie bouche qui fait la moue : même son ballon veut s'en aller
  clownaffreux: personne((v) => ({
    peau: '#F3ECDF', corpulence: 'tresronde', taille: 3.1, coupe: 'chauve', cheveux: v.cheveux || '#2F7F86', regard: 'ronds', iris: v.iris || 'ambre', sourcils: 'aucun', nez: 'petit', joues: '#F3ECDF', bouche: { style: 'plat', l: 0.32, y: 0.185 }, gants: '#F7F3EC', jambes: v.c || '#2F6F78',
    peindreT(t) { const r = v.rouge || '#A8283A', H = 0.95; t.forme([[-0.4, 0.4], [-0.3, 0.33], [-0.16, 0.25], [0, 0.23], [0.16, 0.25], [0.3, 0.33], [0.4, 0.4], [0.35, 0.2], [0.2, 0.08], [0, 0.05], [-0.2, 0.08], [-0.35, 0.2]], r); t.ovale(0, 0.16, 0.17, 0.065, '#F3ECDF'); t.forme([[0.215, 0.88], [0.31, 0.5], [0.215, 0.26], [0.12, 0.5]], v.losange || '#4B4F78', { rond: false, miroir: true }); void H; },
    vetements: [['combinaison', { c: v.c || '#2F6F78', c2: v.c2 || '#E0B04A', motif: 'rayures', c3: v.c2 || '#E0B04A', maille: 1.2 }]],
    plus(p) {
      const T = p.T, H = p.c.tronc.H, ch = v.cheveux || '#2F7F86'; p.nez.visible = false; const yn = p.yb + 0.17; p.tete.add(p.piece(geo.boule(24), v.nez || '#C9283E', { p: [0, yn, T.z(0, yn) + 0.06], s: 0.1 }, 'vernis'), p.piece(geo.boule(8), '#FFFFFF', { p: [-0.035, yn + 0.045, T.z(0, yn) + 0.14], s: [0.026, 0.017, 0.01], r: [-0.5, -0.3, 0.6], ombre: false }, 'lueur'));
      p.paire((s) => { const g = p.groupe(p.tete, s * (T.a(T.H * 0.6) + 0.02), T.H * 0.6, -0.06); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.05 * sqrt(i); g.add(p.piece(geo.boule(12), i % 3 ? ch : eclat(ch, 1.25), { p: [s * (0.06 + 0.05 * (i % 3)), C(a) * r * 1.35, S(a) * r], s: 0.105 - 0.004 * i }, 'crepu')); } p.ballant(g, { raideur: 90, amorti: 4, force: 0.5 }); });
      const N = combien(p, 150), pos = [], idx = [], y = H * 0.9; for (const e of [0, 1]) { const b0 = pos.length / 3; for (let i = 0; i <= N; i++) for (let j = 0; j <= 4; j++) { const u = i / N, t = j / 4, q = p.C.P(u, H * 0.8, -0.1 + t * (0.27 - 0.05 * e)), w = S(u * TAU * 17 + e) * 0.06 * (0.25 + 0.75 * t); pos.push(q.x, y - e * 0.05 + w - 0.05 * t * t, q.z); if (i < N && j < 4) { const a = b0 + i * 5 + j; idx.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); p.corps.add(p.piece(g, v.fraise || '#E9DFC6', {}, 'tissu'));
      for (const k of [0.62, 0.42]) { const q = surHabit(p, 0, k, 0.05); p.corps.add(p.piece(geo.boule(16), v.pompon || '#C9283E', { p: q, s: 0.075 }, 'laine')); }
      if (!p.f.tete) { const o = coiffe(p, { force: 0.24, souple: 130 }); o.g.parent.position.x = 0.13; o.g.rotation.z = -0.3; const V = coupole({ ...o, A: 0.2, B: 0.19, toit: 0.1, m: 2.8 }, 0.24); o.g.add(p.piece(V.dessus(), v.chapeau || '#2A2636'), p.piece(bord({ ...o, A: 0.2, B: 0.19 }, 0.09, { ep: 0.035, onde: (a, t) => 0.07 * t * t * abs(S(a)) ** 1.5 }), v.chapeau || '#2A2636'), p.piece(ourlet({ ...o, A: 0.2, B: 0.19 }, 0.028, 0.0, 1.5), v.c2 || '#E0B04A', { p: [0, 0.045, 0] }), p.piece(fuseau([[0.17, 0.05, 0.06], [0.24, 0.2, 0.06], [0.2, 0.32, 0.08]], 0.012, 0.012, { cotes: 6 }), '#4E8A4A')); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; o.g.add(p.piece(geo.boule(8), '#F4EAD2', { p: [0.2 + C(a) * 0.05, 0.33 + S(a) * 0.05, 0.09], s: [0.034, 0.034, 0.016] })); } o.g.add(p.piece(geo.boule(8), '#C9283E', { p: [0.2, 0.33, 0.105], s: 0.026 })); }
      chausser(p, 0.05, (q, g, m, s) => { const o = { long: 0.26, large: 1.3, haut: 0.04 }; g.add(coque(p, m, s < 0 ? v.pompe || '#C9283E' : v.pompe2 || '#E0B04A', { ...o, pointe: -0.02, bec: 0.05, mat: 'vernis' }), semelle(p, m, '#2A2230', 0.055, { ...o, bec: 0.05 })); const t = tige(p, m, v.c || '#2F6F78', 0.12); g.add(t, bourrelet(p, t.r, t.haut, 0.024, '#F3ECDF')); g.add(p.piece(fuseau([[-0.09, 0.03, 0.17], [0, 0.07, 0.19], [0.09, 0.03, 0.17]], 0.018, 0.018, { seg: 8, cotes: 6 }), '#F3ECDF')); });
      if (!p.f.main) ballonPeureux(p, v);
    },
  })),
  // Planté sur son piquet, les bras en croix ; le corbeau s'est installé
  epouvantail: {
    matiere: 'toile', fond: '#D9B778', tete: { A: 0.5, H: 0.88, D: 0.92, m: 2.5, n: 2.1, k: 0.1, prof: (t) => 1 - 0.3 * doux((-t - 0.62) / 0.38) }, tronc: { A: 0.34, H: 0.84, D: 0.76, m: 2.8, n: 2.1, k: 0.02 }, pivot: 0.75, cou: 0.78, jambe: 0.62, pattes: null,
    peindreT(t) { t.forme([[0.09, 0.62], [0.36, 0.66], [0.38, 0.36], [0.12, 0.34]], '#B98E4E', { miroir: true }); couture(t, [[-0.4, 0.27], [-0.2, 0.2], [0, 0.175], [0.2, 0.2], [0.4, 0.27]], '#3B2A1E', { pas: 0.085, l: 0.042, w: 0.016 }); t.forme([[0.24, 0.3], [0.42, 0.33], [0.4, 0.17], [0.25, 0.14]], '#A8552E', { rond: false }); couture(t, [[0.24, 0.3], [0.42, 0.33], [0.4, 0.17], [0.25, 0.14], [0.24, 0.3]], '#F4E3C8', { w: 0.01, l: 0.018, pas: 0.05 }); t.trait([[0, 0.88], [0.01, 0.7]], 0.014, '#9A7238'); },
    yeux: [[0.235, 0.545, 0.1, 0.125]], iris: '#C96A1E', paupiere: '#B98E4E', bouche: { y: 0.2, l: 0.5, style: 'large' }, joues: { x: 0.35, y: 0.36, l: 0.16, c: '#E07A4A' },
    bras: { y: 0.8, l: 0.46, r: 0.085, r1: 0.1, main: '#6B4A32', k: 0.08, batirMain(p, g, s, br) { p.chair.boule(g, '#6B4A32', { p: [0, -0.05, 0], s: [0.1, 0.11, 0.09], br, k: 0.05 }); for (let i = -1; i <= 1; i++) p.chair.boule(g, '#6B4A32', { p: [i * 0.055, -0.15, 0], s: [0.035, 0.065, 0.04], br, k: 0.025 }); } }, chapeau: { r: 0.8, incl: -0.08 },
    habiller(p) {
      const H = p.c.tronc.H, sol = -p.corps.position.y, paille = (x, y, z) => (S((x + z) * 60 + y * 20) > 0 ? '#F2CB62' : '#DDA93E'), brin = (g, n, r, l, y0, bas = 1, ec = 0.5) => { for (let i = 0; i < combien(p, n); i++) { const a = (i / combien(p, n)) * TAU + 0.3 * S(i * 5), k = 0.75 + 0.45 * bat(i * 2.3); g.add(p.piece(geo.cone(5), paille, { p: [S(a) * (r + l * ec * 0.35), y0 - bas * l * k * 0.4, C(a) * (r + l * ec * 0.35)], r: [bas * C(a) * -ec, 0, bas * S(a) * ec].map((q, j) => q + (j === 0 && bas > 0 ? PI : 0)), s: [0.022, l * k, 0.022] })); } };
      enfiler(p, [['chemise', { c: p.teinte('#A83E2E'), c2: p.teinte('#C9573A'), c3: p.teinte('#F2CB62'), motif: 'carreaux', manche: 0.86 }]]);
      p.corps.add(p.piece(geo.cyl(0.9, 1, 14), (x, y) => (S(y * 24) > 0.8 ? '#6B4426' : '#8A5C34'), { p: [0, (sol + H * 0.5) / 2, -0.02], s: [0.062, H * 0.5 - sol, 0.062] }, 'pate')); const ju = p.groupe(p.corps, 0, 0.1, 0); brin(ju, 26, 0.2, 0.32, 0.02, 1, 0.34); brin(ju, 18, 0.1, 0.36, 0, 1, 0.2); p.ballant(ju, { raideur: 60, amorti: 4, force: 0.5 });
      const cou = p.groupe(p.corps, 0, H * 0.9, 0); brin(cou, 22, 0.2, 0.2, 0.0, 1, 1.1); p.corps.add(p.piece(p.C.anneau(H * 0.89, 0.03, -0.03), '#8A5C34', {}, 'toile')); surBras(p, 3, (os, s) => { const g = p.groupe(os, 0, -0.02, 0); brin(g, 12, 0.06, 0.16, 0.0, 1, 0.6); });
      p.socle.add(p.piece(geo.boule(24), '#7A5230', { p: [0, 0, 0], s: [0.26, 0.09, 0.24] }, 'pate')); for (let i = 0; i < 7; i++) { const a = i * 0.9; p.socle.add(p.piece(geo.cone(5), i % 2 ? '#6FA544' : '#8DBE55', { p: [S(a) * 0.2, 0.08, C(a) * 0.18], r: [C(a) * 0.4, 0, -S(a) * 0.4], s: [0.02, 0.16, 0.02] })); }
      if (!p.f.tete) { const o = coiffe(p, { souple: 60 }), V = coupole({ ...o, m: 2.6 }, o.A * 1.05, 0.01), c = '#5E4636', g = V.dessus(), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const k = max(0, P.getY(i) / V.h - 0.35) / 0.65; P.setXYZ(i, P.getX(i) * (1 - 0.35 * k) + 0.16 * k * k, P.getY(i) - 0.07 * S(k * 5), P.getZ(i) * (1 - 0.3 * k)); } g.computeVertexNormals(); o.g.add(p.piece(g, c, {}, 'toile'), p.piece(bord(o, 0.27, { ep: 0.04, onde: (a, t) => (0.05 * S(a * 3 + 1) + 0.03 * S(a * 5)) * t - 0.09 * t * t, avant: (a) => 0.9 + 0.14 * S(a * 7) }), c, {}, 'toile'), p.piece(ourlet(o, 0.036, 0.004, 1.5), '#C9573A', { p: [0, 0.03, 0] }, 'tissu')); const t = p.groupe(o.g, 0.26, V.h * 0.62, 0.14); t.rotation.z = -0.9; brin(t, 8, 0.03, 0.17, 0, -1, 0.4); const e = p.groupe(o.g, -0.2, V.h * 0.42, o.B * 0.9); e.rotation.set(-0.35, -0.35, 0.2); e.add(p.piece(geo.boite(0.12), '#4E7A8A', { s: [0.17, 0.15, 0.02] }, 'tissu')); }
      if (!p.f.main) corbeau(p);
    },
  },
  // Énorme, voûté, tout en griffes ; bas de pyjama à étoiles et éphéméride à la main
  loupgarou: {
    matiere: 'soie', fond: '#6B4A34', tete: { A: 0.55, H: 0.92, D: 0.92, m: 2.3, n: 2.05, k: -0.02, bosses: [{ x: 0, y: 0.25, z: 0.36, rx: 0.24, ry: 0.17, rz: 0.4, c: '#C9A27C', k: 0.12, poil: 0.25 }] }, tronc: { A: 0.47, H: 1.02, D: 0.86, m: 2.3, n: 2, k: 0.24 }, avance: 0.14, pivot: 0.84, cou: 0.78, jambe: 0.34,
    peindreT(t) { t.forme([[0, 0.38], [0.12, 0.42], [0.3, 0.5], [0.46, 0.42], [0.42, 0.12], [0.2, 0.0], [-0.2, 0.0], [-0.42, 0.12], [-0.46, 0.42], [-0.3, 0.5], [-0.12, 0.42]], '#C9A27C'); t.forme([[0, 0.46], [0.08, 0.7], [0.18, 0.92], [-0.18, 0.92], [-0.08, 0.7]], '#4A3022'); },
    peindreC(t) { t.ovale(0, 0.6, 0.27, 0.36, '#C9A27C'); t.forme([[0.72, 1], [0.76, 0.1], [1.02, 0.1], [1.02, 1]], '#4A3022', { tour: true, rond: false, miroir: true }); },
    yeux: [[0.235, 0.575, 0.092, 0.115]], iris: '#F2B01E', cerne: '#F1DDC2', bouche: { y: 0.165, l: 0.42, style: 'sourire' },
    bras: { y: 0.84, l: 0.54, r: 0.14, r1: 0.155, k: 0.14, main: '#4A3022', c: (s) => (s > 0.86 ? '#4A3022' : '#6B4A34'), batirMain(p, g, s, br) { p.chair.boule(g, '#4A3022', { p: [0, -0.05, 0], s: [0.155, 0.15, 0.12], br, k: 0.06, poil: 0.3 }); for (let i = -1; i <= 1; i++) { p.chair.boule(g, '#4A3022', { p: [i * 0.09, -0.17, 0.02], s: [0.055, 0.075, 0.055], br, k: 0.035, poil: 0.15 }); g.add(p.piece(geo.cone(8), '#F4E8D2', { p: [i * 0.09, -0.27, 0.04], r: [PI - 0.25, 0, 0], s: [0.028, 0.1, 0.024], ombre: false })); } } },
    pattes: { r: 0.15, x: 0.23, c: '#6B4A34', pied: '#4A3022', batir(p, g, s, br) { p.chair.boule(g, '#4A3022', { p: [0, -0.01, 0.08], s: [0.16, 0.09, 0.23], br, k: 0.06, poil: 0.2 }); for (let i = -1; i <= 1; i++) { p.chair.boule(g, '#4A3022', { p: [i * 0.1, -0.03, 0.27], s: [0.064, 0.06, 0.08], br, k: 0.04, poil: 0.1 }); g.add(p.piece(geo.cone(8), '#F4E8D2', { p: [i * 0.1, -0.045, 0.365], r: [PI / 2, 0, 0], s: [0.024, 0.07, 0.02], ombre: false })); } } }, chapeau: { r: 0.82, incl: -0.05 },
    batir(p) {
      truffe(p, 0.33, 0.095, '#241A1C'); oreilles(p, { x: 0.36, y: 0.86, rz: 0.5, ouvre: 0.3, faire: (g) => pointue(p, g, { h: 0.5, r: 0.17, c: '#6B4A34', bout: '#4A3022', dedans: '#C98F7C', courbe: 0.04 }) });
      p.paire((s) => { p.nez.add(p.piece(geo.cone(10), '#FFF6E4', { p: [s * 0.13, p.fy(0.185) + 0.02, p.T.z(s * 0.13, p.fy(0.18)) + 0.01], r: [0.15, 0, -s * 0.12], s: [0.034, 0.1, 0.026], ombre: false })); for (let i = 0; i < 3; i++) { const y = 0.5 - i * 0.14, a = p.T.a(max(0.06, y)); p.chair.tube(p.tete, [[s * (a - 0.16), y + 0.05, 0.0], [s * (a + 0.05), y - 0.04, 0.0], [s * (a + 0.2 - i * 0.03), y - 0.2, 0.0]], 0.14, 0.03, i === 1 ? '#C9A27C' : '#6B4A34', { s: [1, 1, 1.2], k: 0.1, br: p.chair.branche(), seg: 5 }); } p.chair.tube(p.tete, [[s * 0.08, 0.63, 0.44], [s * 0.24, 0.72, 0.42], [s * 0.4, 0.68, 0.32]], 0.05, 0.03, '#4A3022', { k: 0.05, seg: 4, br: p.chair.branche(), poil: 0.5 }); });
      for (const [x, h] of [[0, 0.24], [0.12, 0.18], [-0.12, 0.17]]) p.chair.tube(p.tete, [[x * 0.6, 0.84, 0.12], [x, 0.94, 0.2], [x * 1.4 + 0.05, 0.82 + h * 0.4, 0.34]], 0.09, 0.02, '#4A3022', { k: 0.07, seg: 5, br: p.chair.branche() });
      queue(p, [[0, 0, 0.05], [0.2, -0.14, -0.2], [0.46, -0.18, -0.26], [0.64, 0.02, -0.2]], 0.09, 0.03, (x, y, z, s) => ['#6B4A34', '#4A3022', pas((s - 0.6) * 5)], { milieu: 0.18, y: 0.2 });
    },
    habiller(p) { enfiler(p, [['bermuda', { c: p.teinte('#7FA6D8'), c2: p.teinte('#4A6FA8'), c3: p.teinte('#FFE9A8'), motif: 'etoiles' }]]); const g = p.groupe(p.corps, ...surHabit(p, 0, 0.34, 0.03)); p.paire((s) => g.add(p.piece(geo.tore(0.18), '#FFF6E4', { p: [s * 0.055, -0.01, 0], r: [0, 0, s * 0.5], s: [0.055, 0.034, 0.05] }), p.piece(fuseau([[0, 0, 0.01], [s * 0.04, -0.09, 0.02], [s * 0.03, -0.17, 0.02]], 0.011, 0.011, { cotes: 6 }), '#FFF6E4'))); if (!p.f.main) calendrier(p); },
  },
};

// ================= trois tenues chacun =================
const R = (id, nom, c, v, o = {}) => ({ id, nom, c, v, ...o }), T3 = (id, nom, c, t = {}, o = {}) => ({ id, nom, c, t, ...o });
export const ROBES = {
  comte: [
    R('minuit', 'Minuit pile', '#8E1027', {}),
    R('prune', 'Velours de prune', '#6B3FA0', { peau: '#D9D2EE', cape: '#3A2560', doublure: '#C8A2F0', gilet: '#6B3FA0', bas: '#2A2038', iris: 'violet', fard: 'fume', appat: '#8E4FD0', joues: '#C79BD8', souliers: '#241A36' }),
    R('poudre', 'Poudre de lune', '#DCE4F0', { peau: '#B9C4D6', cape: '#E6ECF5', doublure: '#5E7FB8', gilet: '#3F5A8E', bas: '#8E9AB0', cheveux: '#F2F4F8', iris: 'bleu', fard: 'bleu', joues: '#94A8C8', souliers: '#5A6A86', gants: '#FFFFFF' }),
  ],
  cousue: [
    R('mousse', 'Vert mousse', '#8FB07A', {}),
    R('lagon', 'Bleu lagon', '#6FA9B8', { peau: '#7FB4C2', peau2: '#E8B79A', peau3: '#C8D88A', cheveux: '#2A3448', meche: '#F2A65A', haut: '#F2E3C4', bas: '#4A4668', coeur: '#F0653A', soulier: '#4A4668', soulier2: '#A8623A' }),
    R('guimauve', 'Guimauve', '#D9A3C0', { peau: '#DDA9C4', peau2: '#A9CDB0', peau3: '#F2DDA0', cheveux: '#6B3A5E', meche: '#FFFFFF', haut: '#FFFFFF', bas: '#5E4A7A', piece: '#F2B84A', coeur: '#C92A4E', soulier: '#8E5A8A', soulier2: '#4E8A7A' }),
  ],
  poupee: [
    R('porcelaine', 'Robe du dimanche', '#7A2E4C', {}),
    R('faience', 'Faïence bleue', '#3F6FB0', { robe: '#3F6FB0', lisere: '#FFFFFF', noeud: '#3F6FB0', cheveux: '#E9C987', iris: 'bleu', broche: '#D8A441', souliers: '#24365E' }),
    R('grenier', 'Oubliée au grenier', '#5E6B4E', { robe: '#5E6B4E', lisere: '#D9CDB0', noeud: '#A8763A', cheveux: '#2A2028', peau: '#EFE3D2', iris: 'ambre', broche: '#8E2A3A', souliers: '#4A3A2A' }),
  ],
  clownaffreux: [
    R('rouille', 'Cirque fermé', '#2F6F78', {}),
    R('barbe', 'Barbe à papa périmée', '#D98AB0', { c: '#D98AB0', c2: '#8FD0C0', cheveux: '#8FD0C0', rouge: '#8E3F78', losange: '#5E8FA8', nez: '#E0457A', pompon: '#8E3F78', pompe: '#8E3F78', pompe2: '#8FD0C0', chapeau: '#5A3A5E', ballon: '#7FC4F0', fraise: '#F6EDE0', iris: 'vert' }),
    R('ardoise', 'Film en noir et blanc', '#3A3A44', { c: '#3A3A44', c2: '#D9D6CC', cheveux: '#7A7A86', rouge: '#2A2A32', losange: '#6A6A76', nez: '#C9283E', pompon: '#1F1F26', pompe: '#1F1F26', pompe2: '#1F1F26', chapeau: '#1F1F26', ballon: '#E23B4E', fraise: '#F0EEE6', iris: 'gris' }),
  ],
  epouvantail: [
    T3('moisson', 'Moisson', '#C79A4B'),
    T3('tournesol', 'Tournesol', '#4F7FB8', { '#A83E2E': '#3F6FA8', '#C9573A': '#FFFFFF', '#5E4636': '#C9973E', '#A8552E': '#5E9A4E', '#4E7A8A': '#D8503A', '#D9B778': '#EBD3A0', '#B98E4E': '#D9A84E', '#6B4A32': '#8A5A34' }, { iris: '#3FA8C8' }),
    T3('novembre', 'Novembre', '#5B5468', { '#A83E2E': '#5B4A78', '#C9573A': '#8E7AB0', '#F2CB62': '#D9C27E', '#5E4636': '#2A2636', '#D9B778': '#B8AC98', '#B98E4E': '#857A6A', '#A8552E': '#6B8A5A', '#4E7A8A': '#C97A3A', '#6B4A32': '#3A3444', '#E07A4A': '#B8708A' }, { iris: '#9ADF5A' }),
  ],
  loupgarou: [
    T3('brun', 'Brun des bois', '#6B4A34'),
    T3('argent', 'Argent de lune', '#8E98AA', { '#6B4A34': '#8E98AA', '#4A3022': '#4E566A', '#C9A27C': '#E9EDF3', '#C98F7C': '#D9B8C0', '#7FA6D8': '#6B4F9A', '#4A6FA8': '#3F2E66', '#F1DDC2': '#FFFFFF' }, { iris: '#5EC8E8' }),
    T3('roux', 'Roux flamboyant', '#C4602A', { '#6B4A34': '#C4602A', '#4A3022': '#7A3216', '#C9A27C': '#FBE0B8', '#C98F7C': '#F2A98A', '#7FA6D8': '#3F8E7A', '#4A6FA8': '#24594C', '#F1DDC2': '#FFF0D8' }, { iris: '#8FD04A' }),
  ],
};

// ================= huit gestuelles =================
const peche = (x, k = 0) => vise(x, Ac(x) + 0.32 - 0.05 * k, Hc(x) * (0.52 + 0.2 * k), 0.36, -0.6), gobe = (x, k = 0) => vise(x, 0.45, pivot(x) + x.yb - 0.42 + 0.05 * k, 0.36, -0.8);
export const CARACTERES = {
  // Comte Canino : théâtral, gourmand, toujours pris à son propre piège
  comte: {
    voix: { f: 150, w: 'sawtooth', v: 'oeao', vit: 0.8, chute: -0.12, vib: 0.03 }, rythme: 6.5,
    repos(t, p, x) { p.yeux = 'malin'; p.d = peche(x, 0.12 * S(t * 1.3)); p.g = [0.75, -2.0, -0.45, 1.05]; p.px = 0.05 * S(t * 0.7); p.tx = -0.09; p.ty = 0.22 * S(t * 0.45); p.tz = 0.06 * S(t * 0.7); p.e = 1.01 + 0.012 * S(t * 1.4); p.gx = 0.6 + 0.3 * S(t * 0.8); p.qu = 0.2 * S(t * 1.1); },
    pense(t, p, x) { p.yeux = 'mi'; const q = max(0, S(t * 1.5)) ** 8; p.d = peche(x, 0.35 + 0.9 * q); p.g = menton(x); p.gx = 0.9; p.gy = 0.3; p.tz = -0.12; p.tx = 0.08; p.qu = 0.8 * S(t * 3) * q; p.ty = 0.3; x.une('h' + floor(t / 4.2), t > 1, () => x.dire('hum')); },
    repondu(t, p, x) { p.yeux = 'malin'; p.g = vise(x, -0.16, Hc(x) * 0.72, ventre(x) + 0.2, -1.6); p.d = peche(x, 0); p.ry = 0.42; p.ty = -0.4; p.tx = -0.14; p.ai = 0.12 + 0.08 * S(t * 1.6); p.e = 1.03; },
    joie(t, p, x) { p.bouche = 'rire'; p.yeux = t < 0.9 ? 'fache' : 'joie'; p.ai = doux(t / 0.35) * (0.7 + 0.3 * S(t * 9)); p.ry = t < 1 ? TAU * doux(t) : 0.25 * S(t * 3); p.dy = 0.2 + 0.13 * S(t * 9); p.g = [2.1 + 0.35 * S(t * 9), 0.3, -0.1, 1.15]; p.d = va(peche(x, 1), [2.0, 0.3, 0.3, 1.1], 0.5 + 0.4 * S(t * 9)); p.jg = [0.12, -0.4, 0.1, 1]; p.jd = [0.12, -0.4, 0.1, 1]; p.tx = -0.12; x.une('r', t > 0.1, () => x.dire('ricane', 1)); x.une('p', t > 0.95, () => x.emettre('etoile', 6)); },
    peine(t, p, x) { const e = doux(t / 0.35); p.yeux = 'ferme'; p.bouche = 'grimace'; p.g = va(p.g, vise(x, -0.1, pivot(x) + x.fy(0.55), x.T.A * 0.95 + 0.12, -1.5), e); p.d = peche(x, -0.6); p.pz = -0.12 * e; p.px = 0.18 * e; p.ty = -0.45 * e; p.e = 1 - 0.09 * e; p.ai = 0.25 * e; p.dx = 0.008 * S(t * 50); x.une('s' + floor(t / 0.8), true, () => x.emettre('fumee', 2, { y: x.hauteur * 0.9 })); x.une('d', t > 0.3, () => x.dire('soupir')); }, // un rayon de soleil !
    gestes: {
      tic: [3.4, (k, p, x, s) => { const e = cloche(k, 0.22, 0.86), m = k > 0.34 && k < 0.8; p.d = va(p.d, gobe(x, m ? 0.6 * S(s * 13) : 0), e); p.gx = 0.5 * (1 - e); p.gy = -0.7 * e; p.tx = 0.14 * e + (m ? 0.1 * S(s * 13) : 0); p.tz = m ? 0.2 * S(s * 6.5) : 0; p.bouche = k < 0.12 ? 'repos' : k < 0.34 ? 'oh' : m ? 'grimace' : 'rire'; p.b = 1.25; p.yeux = m ? 'croix' : k < 0.34 ? 'coeur' : 'ferme'; p.dx = m ? 0.05 * S(s * 13) : 0; x.une('g', k > 0.34, () => x.dire('croque')); x.une('a', k > 0.42, () => x.emettre('hop', 1)); }], // il mord… l'hameçon
      bis: [2.4, (k, p, x, s) => { const e = cloche(k, 0.14, 0.6); p.ai = e; p.e = 1 + 0.12 * e; p.g = va(p.g, [2.2, 0.5, 0.2, 1.2], e); p.d = va(p.d, [1.7, 0.4, 0.4, 1.15], e); p.yeux = k < 0.62 ? 'fache' : 'triste'; p.bouche = k < 0.62 ? 'rire' : 'plat'; p.tx = -0.15 * e + 0.2 * doux((k - 0.62) / 0.15) * (1 - doux((k - 0.85) / 0.15)); p.gx = k > 0.62 ? S(s * 8) : 0; x.une('b', k > 0.1, () => x.dire('bouh')); }],
      salut: [2.2, (k, p, x) => { const e = cloche(k, 0.25, 0.75); p.pz = 0.55 * e; p.tx = 0.3 * e; p.g = va(p.g, [1.2, -1.5, 0.7, 1.05], e); p.jg = [0.05, 0, 0.35 * e, 1]; p.jd = [0.1, 0, -0.35 * e, 1]; p.ai = 0.3 * e; p.d = va(p.d, [1.3, 0.2, -0.25, 1.1], e); p.yeux = e > 0.6 ? 'ferme' : 'malin'; x.une('v', k > 0.15, () => x.dire('parle', 4)); }],
    },
  },
  // Patchwork : tout est lent, lourd et tendre ; parfois, un morceau se découd
  cousue: {
    voix: { f: 95, w: 'sawtooth', v: 'oeuo', vit: 0.55, chute: -0.1 }, rythme: 7,
    repos(t, p) { const s = S(t * 1.1); p.px = 0.09 * s; p.dx = 0.03 * s; p.tz = -0.16 + 0.07 * S(t * 1.1 - 0.9); p.tx = 0.05; p.e = 1 + 0.02 * S(t * 1.5); p.g = [0.34 + 0.05 * s, 0.1, 0.18, 1.1]; p.d = [0.34 - 0.05 * s, 0.1, 0.1, 1.05]; p.jg = [0.09, 0, 0, 1]; p.jd = [0.09, 0, 0, 1]; },
    pense(t, p, x) { p.d = vise(x, 0.4, pivot(x) + x.T.H * 0.92 + 0.02 * S(t * 9), 0.22, -1.5); p.g = [0.3, 0.1, 0.1, 1.12]; p.gy = 1; p.gx = 0.5 * S(t * 0.6); p.tz = 0.2; p.bouche = t % 5 < 3 ? 'plat' : 'oh'; p.yeux = t % 7 > 6 ? 'ferme' : 'ouvert'; p.px = -0.08; x.une('g' + floor(t / 4), t > 1.4, () => x.dire('grommelle')); x.une('q', t > 2.6, () => x.emettre('hein', 1, { y: x.hauteur })); },
    repondu(t, p, x) { p.yeux = 'joie'; p.g = va(poitrine(x), [0.3, 0.1, 0.1, 1], 0); p.d = [0.3, 0.1, 0.05, 1.05]; p.ai = 0.35; p.tz = 0.18; p.tx = 0.1; p.px = 0.06 * S(t * 1.4); },
    joie(t, p, x) { p.yeux = t % 2 < 1 ? 'coeur' : 'joie'; p.bouche = 'rire'; p.ai = 1; const q = S(t * 3.6), l = q > 0 ? 1 : -1; p.rz = 0.13 * q; p.dy = 0.1 * bat(t * 3.6); p.jg = [0.1, 0, l > 0 ? 0.6 * abs(q) : 0, 1]; p.jd = [0.1, 0, l < 0 ? 0.6 * abs(q) : 0, 1]; const h = doux(t / 0.4); p.g = va([2.0, 0.6, 0.5, 1.2], vise(x, -0.05, Hc(x) * 0.78, ventre(x) + 0.36, -1.4), h * (0.5 + 0.5 * S(t * 1.8 - 1))); p.d = va([2.0, 0.6, 0.5, 1.2], vise(x, -0.05, Hc(x) * 0.62, ventre(x) + 0.3, -1.4), h * (0.5 + 0.5 * S(t * 1.8 - 1))); p.tz = -0.15 * q; x.une('c' + floor(t / 0.9), true, () => x.emettre('coeur', 3)); x.une('v', t > 0.1, () => x.dire('content')); },
    peine(t, p, x) { const e = doux(t / 0.8); p.yeux = 'triste'; p.bouche = 'triste'; p.tz = 0.62 * e; p.tx = 0.18 * e; p.pz = 0.2 * e; p.e = 1 - 0.1 * e; p.g = [0.16, 0, 0.35 * e, 1 + 0.42 * e]; p.d = [0.16, 0, 0.35 * e, 1 + 0.2 * e]; p.dx = 0.02 * S(t * 1.2); x.une('l' + floor(t / 1.1), t > 0.7, () => x.emettre('larme', 2, { y: x.hauteur * 0.72, x: 0.2 })); x.une('s', t > 0.4, () => x.dire('snif')); },
    gestes: {
      tic: [3.2, (k, p, x, s) => { const c = k > 0.12 && k < 0.62, e = cloche(k, 0.1, 0.66); p.g = va(p.g, [0.12, 0, 0.2, 1.62], e); p.gx = -0.8 * e; p.gy = -0.8 * e; p.tx = 0.24 * e; p.ty = -0.35 * e; p.o = c ? 1.3 : 1; p.bouche = c ? 'oh' : 'repos'; if (k > 0.3 && k < 0.7) p.d = va(p.d, vise(x, -0.16 + 0.06 * S(s * 12), Hc(x) * 0.5 + 0.08 * C(s * 12), ventre(x) + 0.26, -1.2), doux((k - 0.3) / 0.1)); if (k > 0.66) p.yeux = 'joie'; x.une('b', k > 0.1, () => x.dire('boing')); x.une('c', k > 0.66, () => { x.dire('clac'); x.emettre('eclat', 3, { y: x.hauteur * 0.4, x: -0.4 }); }); }], // la main lâche : deux points et c'est réparé
      bis: [2.8, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, vise(x, 0.34, pivot(x) + 0.12, 0.62, -0.7), e); p.gx = -0.7 * e; p.gy = -0.5 * e; p.tz = 0.24 * e * S(s * 1.8); p.tx = 0.12 * e; p.bouche = floor(s * 2.4) % 2 ? 'parle' : 'plat'; p.d = va(p.d, vise(x, 0.05, Hc(x) * 0.9 + 0.05 * S(s * 7), 0.6, -0.9), e); x.une('p', k > 0.12, () => x.dire('grommelle')); x.une('h', k > 0.6, () => x.emettre('hein', 1, { y: x.hauteur })); }], // compte sur ses doigts, qui ne sont pas les siens
      salut: [2.4, (k, p, x, s) => { const e = cloche(k, 0.25, 0.8); p.g = va(p.g, [2.15, 0.45 + 0.35 * S(s * 5), 0.25, 1.25], e); p.tz = -0.22 * e; p.px = 0.12 * e; p.yeux = 'joie'; p.bouche = 'rire'; x.une('v', k > 0.2, () => x.dire('grogne')); }],
    },
  },
  // Porcelaine : ne bouge pas. Sauf quand on ne regarde pas. Et ses yeux, tout le temps
  poupee: {
    voix: { f: 420, w: 'sine', v: 'iuia', vit: 0.7, chute: 0.1 }, rythme: 5.5,
    repos(t, p) { const q = floor(t / 3.2), a = [0, 0.24, 0, -0.3, -0.3, 0.12][q % 6]; p.tz = a; p.ty = [0, 0, 0.3, 0, -0.35, 0][q % 6]; p.gx = 1.25 * S(t * 0.55); p.gy = 0; p.g = [0.72, 0.05, 0.3, 0.98]; p.d = [0.72, 0.05, 0.3, 0.98]; p.o = 1.06; p.jg = [0.02, 0, 0, 1]; p.jd = [0.02, 0, 0, 1]; },
    pense(t, p, x) { const q = floor(t * 1.6); p.ty = [0, 0.4, 0.8, 1.2, 1.2, 0.6, 0, -0.5, -1, -1, -0.4][q % 11]; p.gx = -p.ty * 0.9; p.tz = 0.1 * (q % 3); p.g = [0.72, 0.05, 0.3, 1]; p.d = [0.5, -0.9, 1.0, 1]; x.une('c' + q, q % 2 === 0, () => x.dire('clic')); },
    repondu(t, p, x) { p.g = vise(x, -0.02, pivot(x) + x.yb - 0.07, x.T.A + 0.08, -1.2); p.d = vise(x, -0.02, pivot(x) + x.yb - 0.03, x.T.A + 0.12, -1.2); p.yeux = 'malin'; p.gx = 0.8 * S(t * 1.1); p.tx = 0.1; p.e = 1 - 0.03 * bat(t * 6) * (t % 3 < 1 ? 1 : 0); x.une('r', t > 0.4, () => x.dire('ricane')); },
    joie(t, p, x) { p.ai = 1; p.ry = t * 2.6; p.yeux = 'ouvert'; p.o = 1.15; p.bouche = 'rire'; p.b = 0.9; const m = bat(t * 2.6); p.g = va([1.25, -0.6, 0.9, 1.1], [2.5, -0.55, 0.2, 1.15], m); p.d = va([1.25, -0.6, 0.9, 1.1], [2.5, -0.55, 0.2, 1.15], m); p.dy = 0.06 + 0.05 * S(t * 5.2); p.jd = [0.3, -0.9, 0.2, 1]; p.tz = 0.1 * S(t * 2.6); x.une('n' + floor(t / 0.5), true, () => x.emettre('note', 2)); x.une('c', t > 0.1, () => x.dire('rire')); }, // boîte à musique
    peine(t, p, x) { const v = max(0, 1 - t / 1.7), e = doux(t / 1.7); p.ry = 0.35 * S(t * 7) * v; p.tx = 0.5 * e + 0.04 * v * S(t * 20); p.pz = 0.5 * e; p.tz = 0.2 * e; p.g = va([0.72, 0.05, 0.3, 1], [0.1, 0.05, 0.75, 1.1], e); p.d = [...p.g]; p.yeux = t > 1.5 ? 'mi' : 'triste'; p.bouche = 'plat'; p.e = 1 - 0.07 * e; x.une('c' + floor(t * 5 * v + 0.5), v > 0.05, () => x.dire('clic')); }, // le ressort est au bout
    gestes: {
      tic: [3, (k, p, x) => { const n = min(6, floor(k * 11)), r = k > 0.72 ? 1 - doux((k - 0.72) / 0.12) : 1; p.ty = (n / 6) * 2.7 * r; p.tz = 0.12 * (n % 2) * r; p.o = 1.2; p.gx = -0.4; p.bouche = k > 0.8 ? 'rire' : 'repos'; x.une('k' + n, n < 6, () => x.dire('clic')); x.une('r', k > 0.8, () => x.dire('ricane')); }], // la tête fait presque un tour, cran par cran
      bis: [2.6, (k, p, x, s) => { const pas1 = k < 0.55, a = doux((k - 0.55) / 0.04) * (1 - doux((k - 0.82) / 0.16)); p.tx = pas1 ? 0.32 * doux(k / 0.15) : -0.1 * a; p.yeux = pas1 ? 'mi' : 'ouvert'; p.rz = pas1 ? 0.07 * S(s * 9) : 0; p.z = 1 + 0.16 * a; p.o = 1 + 0.35 * a; p.bouche = a > 0.4 ? 'rire' : 'repos'; p.g = va(p.g, [2.0, 0.4, 0.9, 1.1], a); p.d = va(p.d, [2.0, 0.4, 0.9, 1.1], a); x.une('b', k > 0.55, () => x.dire('bouh')); }], // trois petits pas… et bouh
      salut: [2, (k, p, x) => { const e = cloche(k, 0.25, 0.7); p.e = 1 - 0.13 * e; p.g = va(p.g, [0.95, 0.2, 0.15, 1], e); p.d = va(p.d, [0.95, 0.2, 0.15, 1], e); p.tz = 0.28 * e; p.tx = 0.12 * e; p.jd = [0.1, -0.2, -0.4 * e, 1]; p.yeux = e > 0.7 ? 'ferme' : 'ouvert'; x.une('v', k > 0.2, () => x.dire('parle', 2)); }],
    },
  },
  // Pouet-Pouet : essaie d'être drôle. Le ballon, lui, sait
  clownaffreux: {
    voix: { f: 130, w: 'square', v: 'oaoa', vit: 0.9, nez: true, chute: -0.2 }, rythme: 6,
    repos(t, p, x) { p.yeux = 'mi'; p.pz = 0.06; p.e = 0.98 + 0.02 * S(t * 1.3); p.d = vise(x, Ac(x) + 0.14, Hc(x) * 0.62, 0.42, -0.8); p.g = [0.5, 0.25, 0.05, 1]; p.tz = 0.1 * S(t * 0.6); p.tx = 0.06; p.gx = 0.5 * S(t * 0.5); p.jg = [0.2, 0, 0, 1]; p.jd = [0.2, 0, 0.12 * max(0, S(t * 3)) * (t % 6 < 2 ? 1 : 0), 1]; },
    pense(t, p, x) { p.yeux = 'malin'; p.d = vise(x, Ac(x) + 0.22, Hc(x) * 0.8, 0.4, -0.8); p.ty = 0.5; p.gx = 1; p.gy = 0.8; p.ai = 0.6 + 0.4 * S(t * 2); p.g = hanche(x); p.px = 0.12 * S(t * 0.9); p.bouche = t % 4 > 3 ? 'grimace' : 'repos'; },
    repondu(t, p, x) { p.yeux = 'mi'; p.g = croise(x, -0.08); p.d = vise(x, Ac(x) + 0.12, Hc(x) * 0.6, 0.4, -0.8); p.jd = [0.25, 0, 0.25 * bat(t * 3.2), 1]; p.tz = -0.1; p.gx = S(t * 0.8); p.ai = 0.2; },
    joie(t, p, x) { p.yeux = 'ouvert'; p.o = 1.2; p.bouche = 'rire'; p.b = 1.3; p.ai = 1; const s = S(t * 7), l = s > 0; p.rz = 0.14 * s; p.dy = 0.16 * abs(s); p.jg = [0.5 * (l ? 1 : 0.2), 0, l ? 0.7 : 0, 1.05]; p.jd = [0.5 * (l ? 0.2 : 1), 0, l ? 0 : 0.7, 1.05]; p.g = [2.2 + 0.4 * s, 0.4, 0.2, 1.15]; p.d = [1.15 - 0.2 * s, 0.4, 0.5, 1.05]; p.ty = 0.25 * s; x.une('r' + floor(t / 1.4), true, () => x.dire('ricane', 1)); x.une('c', t > 0.2, () => x.emettre('confetti', 9)); },
    peine(t, p, x) { const e = doux(t / 1.2); p.yeux = 'triste'; p.bouche = 'triste'; p.e = 1 - 0.18 * e; p.pz = 0.18 * e; p.jg = [0.3, 0, 0.9 * e, 1]; p.jd = [0.3, 0, 0.9 * e, 1]; p.dy = -0.14 * e; p.g = [0.35, 0.1, 0.3, 1.1]; p.d = vise(x, Ac(x) + 0.2, Hc(x) * 0.45, 0.4, -0.7); p.tx = 0.22 * e; p.tz = 0.1 * S(t * 1.6); p.ai = 0; x.une('p', t > 0.2, () => x.dire('pschit')); x.une('l', t > 1.3, () => x.emettre('larme', 4, { y: x.hauteur * 0.6 })); }, // il se dégonfle, mieux qu'un ballon
    gestes: {
      tic: [2.8, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, vise(x, -0.4, Hc(x) * 0.95 + 0.05 * S(s * 9), 0.86, -0.6), e); p.ty = 0.55 * e; p.gx = 1; p.gy = 0.6; p.ai = 1.6 * e; p.yeux = 'malin'; p.bouche = k > 0.45 && k < 0.75 ? 'rire' : 'repos'; p.px = 0.12 * e; x.une('r', k > 0.42, () => x.dire('couic')); }], // chatouille le ballon, qui n'aime pas ça
      bis: [2, (k, p, x, s) => { const e = cloche(k, 0.2, 0.75), b = e > 0.8 ? bat(s * 9) : 0; p.g = va(p.g, vise(x, 0.02, pivot(x) + x.yb + 0.1, x.T.A + 0.2, -1.1), e); p.tx = -0.08 * b; p.e = 1 - 0.05 * b; p.yeux = b > 0.5 ? 'ferme' : 'ouvert'; p.bouche = b > 0.5 ? 'oh' : 'repos'; x.une('p1', k > 0.25, () => x.dire('couac')); x.une('p2', k > 0.5, () => x.dire('couac')); }], // pouet, pouet
      salut: [2.3, (k, p, x, s) => { const e = cloche(k, 0.2, 0.8), r = k > 0.18 && k < 0.6; p.g = va(p.g, [2.3, 0.4 + 0.35 * S(s * 9), 0.3, 1.1], e); p.yeux = r ? 'ouvert' : 'mi'; p.o = r ? 1.25 : 1; p.bouche = r ? 'rire' : 'repos'; p.pz = 0.16 * e; p.ai = 0.8 * e; x.une('v', k > 0.18, () => x.dire('ricane')); }],
    },
  },
  // Paille-Noire : fait de son mieux, sur un seul pied
  epouvantail: {
    voix: { f: 210, w: 'triangle', v: 'aeie', vit: 1.1, chute: -0.15 }, rythme: 5.5,
    repos(t, p) { const v = S(t * 1.2) + 0.5 * S(t * 2.7); p.rz = 0.045 * v; p.ry = 0.1 * S(t * 0.5); p.g = [1.42 + 0.06 * v, -0.22, 0.05, 1.05]; p.d = [1.42 - 0.06 * v, -0.75 + 0.2 * S(t * 2.3), 0.05, 1.05]; p.tz = 0.18 * S(t * 1.2 - 0.8); p.tx = 0.08; p.gx = -0.5 + 0.3 * S(t); },
    pense(t, p, x) { p.ty = -0.75; p.gx = -0.9; p.gy = 0.2; p.yeux = 'fache'; p.bouche = 'plat'; p.g = [1.42, -0.2, 0.05, 1.05]; p.d = vise(x, 0.2, pivot(x) + 0.05, 0.5, -1.2); p.ai = t % 4 > 2 ? 0.8 : 0; p.rz = 0.03 * S(t * 2); p.tz = 0.12 * S(t * 1.1); },
    repondu(t, p) { p.g = [1.45, -0.15, 0, 1.05]; p.d = [1.45, -0.15, 0, 1.05]; p.e = 1.04; p.yeux = 'fache'; p.tx = -0.12; p.bouche = 'repos'; p.rz = 0.02 * S(t * 3); }, // fier comme un piquet
    joie(t, p, x) { const s = t * 7; p.yeux = 'joie'; p.bouche = 'rire'; p.dy = 0.42 * bat(s / 2); p.rz = 0.16 * S(s / 2); p.e = 0.94 + 0.12 * bat(s / 2); p.g = [1.6 + 0.8 * S(s), -0.9 * S(s + 0.8), 0, 1.15]; p.d = [1.6 - 0.8 * S(s), 0.9 * S(s + 0.8), 0, 1.15]; p.ty = 0.3 * S(s / 2); p.ai = 1; x.une('b' + floor(t / 0.9), true, () => { x.dire('boing'); x.emettre('sable', 4, { y: 0.5 }); }); x.une('c', t > 0.1, () => x.dire('content')); },
    peine(t, p, x) { const e = doux(t / 0.7), b = S(t * 2.2); p.yeux = 'triste'; p.bouche = 'triste'; p.g = va([1.4, 0, 0, 1], [1.3, -1.75 + 0.25 * b, 0.05, 1.1], e); p.d = va([1.4, 0, 0, 1], [1.3, -1.75 - 0.25 * b, 0.05, 1.1], e); p.tx = 0.42 * e; p.pz = 0.25 * e; p.ry = 0.35 * S(t * 1.1) * e; p.ai = 1; x.une('s', t > 0.3, () => x.dire('soupir')); x.une('r', t > 1.2, () => x.dire('ricane')); }, // les bras lâchent, le corbeau ricane
    gestes: {
      tic: [2.6, (k, p, x, s) => { const e = cloche(k, 0.14, 0.45), f = doux((k - 0.5) / 0.1) * (1 - doux((k - 0.88) / 0.12)); p.ty = -0.5 * (e + f); p.yeux = f > 0.5 ? 'triste' : 'fache'; p.bouche = f > 0.5 ? 'plat' : 'rire'; p.e = 1 + 0.12 * e; p.g = va(p.g, [1.75, 0.3 + 0.3 * S(s * 22), 0, 1.15], e); p.d = va(p.d, [2.0, 0.4 + 0.3 * S(s * 22), 0, 1.15], e); p.ai = f; p.tz = 0.22 * f; x.une('b', k > 0.1, () => x.dire('bouh')); x.une('c', k > 0.55, () => x.dire('ricane')); }], // BOUH ! le corbeau est mort… de rire
      bis: [2, (k, p, x) => { p.ry = TAU * 2 * doux(k); const e = cloche(k, 0.2, 0.8); p.g = [1.55, 0.1, 0, 1.1]; p.d = [1.55, 0.1, 0, 1.1]; p.yeux = 'ouvert'; p.o = 1 + 0.3 * e; p.bouche = 'oh'; p.rz = 0.06 * S(k * 30) * e; x.une('v', k > 0.15, () => x.dire('oh')); x.une('p', k > 0.4, () => x.emettre('sable', 6, { y: x.hauteur * 0.5 })); }], // girouette
      salut: [2, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [1.5, 1.35 + 0.35 * S(s * 10), 0.1, 1.1], e); p.tz = -0.24 * e; p.yeux = 'joie'; p.bouche = 'rire'; p.dy = 0.08 * bat(s * 6) * e; x.une('v', k > 0.15, () => x.dire('parle', 3)); }],
    },
  },
  // Pleine-Lune : énorme peluche inquiète, surveille son calendrier
  loupgarou: {
    voix: { f: 90, w: 'sawtooth', v: 'ouao', vit: 0.7, chute: -0.1, vib: 0.08 }, rythme: 6,
    repos(t, p, x) { p.pz = 0.08; p.e = 1 + 0.028 * S(t * 1.7); p.g = [0.5, 0.1, 0.35 + 0.05 * S(t * 1.7), 1.02]; p.d = vise(x, Ac(x) + 0.24, Hc(x) * 0.5, 0.42, -0.7); p.qu = 0.35 * S(t * 1.8); p.tz = 0.07 * S(t * 0.7); p.or = 0.08 * S(t * 1.1); p.jg = [0.14, -0.15, 0.1, 1]; p.jd = [0.14, -0.15, 0.1, 1]; p.gx = t % 7 > 5 ? 0.9 : 0.2 * S(t); },
    pense(t, p, x) { const g = t % 4 < 2.4; p.g = g ? vise(x, 0.48, pivot(x) + x.T.H * 0.72 + 0.045 * S(t * 24), 0.12, -1.7) : [0.5, 0.1, 0.4, 1]; p.jg = g ? [0.2, -0.3, 0.2 + 0.16 * S(t * 24), 1] : [0.14, 0, 0, 1]; p.tz = g ? -0.24 : 0.08; p.yeux = g ? 'ferme' : 'ouvert'; p.bouche = g ? 'langue' : 'plat'; p.d = vise(x, 0.5, Hc(x) * 0.68, 0.62, -0.7); p.gx = 0.7; p.gy = -0.3; p.or = g ? [0.3, 0] : 0; p.qu = 0.5 * S(t * 3); },
    repondu(t, p, x) { p.bouche = 'langue'; p.yeux = 'joie'; p.e = 0.93 + 0.02 * S(t * 7); p.qu = 1.1 * S(t * 9); p.g = [0.3, -0.2, 0.55, 1]; p.d = vise(x, Ac(x) + 0.12, Hc(x) * 0.4, 0.5, -0.6); p.tx = -0.1; p.or = -0.1; x.une('h', t > 0.4, () => x.dire('halete')); }, // assis, sage, bon chien
    joie(t, p, x) { const h = t % 3 < 1.7; if (h) { const e = doux(t % 3 / 0.3); p.tx = -0.62 * e; p.pz = -0.14 * e; p.bouche = 'oh'; p.b = 1.4; p.yeux = 'ferme'; p.g = [1.15, 0.5, -0.1, 1.15]; p.d = [1.15, 0.5, 0.2, 1.1]; p.e = 1.05 + 0.02 * S(t * 22); p.or = 0.5 * e; } else { p.yeux = 'joie'; p.bouche = 'langue'; p.dy = 0.26 * bat(t * 7); p.g = [2.1, 0.4 * S(t * 14), 0.4, 1.1]; p.d = [2.1, -0.4 * S(t * 14), 0.4, 1.1]; p.rz = 0.1 * S(t * 7); } p.qu = 1.2 * S(t * 12); x.une('o' + floor(t / 3), true, () => x.dire('ouhou')); x.une('e', t > 1.75, () => x.emettre('etoile', 5)); },
    peine(t, p, x) { const e = doux(t / 0.6); p.or = [0.75 * e, 0.75 * e]; p.yeux = 'triste'; p.bouche = 'triste'; p.e = 1 - 0.15 * e; p.pz = 0.2 * e; p.tx = 0.2 * e; p.qu = 0.06 * S(t * 2); p.g = va([0.5, 0.1, 0.3, 1], vise(x, 0.2, pivot(x) + x.fy(0.72), x.T.A * 0.95, -1.3), e); p.d = [0.3, 0.05, 0.4, 1.05]; p.tz = 0.14 * S(t * 1.5); x.une('c', t > 0.4, () => x.dire('cri', 'triste')); x.une('s', t > 1.5, () => x.dire('snif')); },
    gestes: {
      tic: [3.4, (k, p, x, s) => { const e = cloche(k, 0.14, 0.88), l = k > 0.36, m = k > 0.42 && k < 0.8; p.d = va(p.d, vise(x, 0.44, Hc(x) * 0.62, 0.7, -0.7), e); p.g = va(p.g, l ? (m ? [2.2 + 0.2 * S(s * 26), 0.5, 0.2, 1.1] : p.g) : vise(x, -0.3, Hc(x) * 0.84, 0.86, -0.7), e); p.ai = l && k < 0.86 ? 1 : 0; p.gx = 0.6; p.gy = -0.4; p.ty = 0.25 * e; p.o = m ? 1.35 : 1; p.bouche = m ? 'oh' : 'repos'; p.or = m ? -0.2 : 0; p.dx = m ? 0.02 * S(s * 40) : 0; p.e = m ? 1.07 : 1; p.qu = m ? 0 : 0.4 * S(s * 5); x.une('f', l, () => x.dire('froufrou')); x.une('o', m, () => { x.dire('oh'); x.emettre('hop', 2); }); }], // arrache la page : demain, pleine lune !
      bis: [2.6, (k, p, x, s) => { p.ry = -TAU * 2 * doux(k * 1.05); const e = cloche(k, 0.12, 0.85); p.px = -0.22 * e; p.ty = -0.7 * e; p.gx = -1; p.qu = 1.3 * e; p.bouche = 'langue'; p.dy = 0.08 * bat(s * 9) * e; p.g = va(p.g, [0.7, 0.1, -0.3, 1.05], e); x.une('h', k > 0.1, () => x.dire('halete')); }], // court après sa queue
      salut: [2, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [2.2, 0.35 + 0.4 * S(s * 9), 0.35, 1.05], e); p.qu = 1.2 * S(s * 12) * e; p.tz = 0.2 * e; p.yeux = 'joie'; p.bouche = 'langue'; p.or = -0.15 * e; x.une('c', k > 0.12, () => x.dire('cri', 'content')); }],
    },
  },
};
export { Hc, Ac, ventre, pivot };
