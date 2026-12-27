// Le pack « Mon plat préféré » : huit plats qui tiennent debout tout seuls. Même fonctionnement que corps.js et caractere.js.
// En tête de fichier, les petits outils que mes trois packs (plats, ete, belges) se partagent.
import { THREE, geo, maille, fuseau, relief, coeur, forme } from '../avatar/outils.js';

const { sin: S, cos: C, abs, max, min, floor, sign, hypot, atan2, PI } = Math, TAU = PI * 2, MARINE = '#171A42', BLANC = '#FFFFFF', V3 = (...a) => new THREE.Vector3(...a);

// ================= outils communs : gestuelle =================
export const doux = (k) => { const t = max(0, min(1, k)); return t * t * (3 - 2 * t); };
export const cloche = (k, a = 0.18, b = 0.8) => doux(k / a) * (1 - doux((k - b) / (1 - b)));   // monte, tient, redescend
export const bosse = (k, a, b) => (k <= a || k >= b ? 0 : S(((k - a) / (b - a)) * PI));       // une arche entre a et b
export const va = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k);
export const bat = (t) => abs(S(t));
export const HANCHE = [1.55, -2.6, 0.05, 1.45], PEND = [0.2, 0.15, 0, 1];
const BAGUETTES = [1.25, 0.45, 0.5, 1.1]; // le bras de Slurp, baguettes levées
export const deux = (p, a) => { p.g = [...a]; p.d = [...a]; };
export const vers = (p, a, k) => { p.g = va(p.g, a, k); p.d = va(p.d, a, k); };
// Pose de bras [angle, courbure, avant, allonge] qui amène la main en (X, Y, Z) ; X compté vers l'extérieur du côté du bras
export function vise(x, X, Y, Z, q = -0.9, b = x.brasD) {
  const o = b.groupe.parent.position, dx = X - abs(o.x), dy = Y - o.y, dz = Z - o.z, R = 1 / q, u = R * (1 - C(q)), v = -R * S(q), w = -hypot(dy, dz);
  let a = atan2(w, dx) - atan2(v, u); if (a < -PI) a += TAU; if (a > PI + 0.6) a -= TAU; return [a, q, atan2(dz, -dy), min(1.75, max(0.5, hypot(dx, dy, dz) / (b.long * hypot(u, v))))];
}

// ================= outils communs : formes =================
export const suis = (v, c, dt, k = 12) => v + (c - v) * min(1, dt * k);
export const tour = (n, f) => Array.from({ length: n }, (_, i) => f(i / n, i));
// Surface tracée point par point : f(u, v) → [x, y, z]. « ferme » recoud le tour, sans couture visible.
export function nappe(p, nu, nv, f, ferme = false) {
  nu = max(6, Math.round(nu * p.fin)); nv = max(2, Math.round(nv * p.fin)); const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { pos.push(...f(i / nu, j / nv)); uv.push(i / nu, j / nv); if (i < nu && j < nv) { const q = j * (nu + 1) + i; idx.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (ferme) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, v = V3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } }
  return g;
}
export const tourne = (p, pts, n = 48) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), max(14, Math.round(n * p.fin)));
// Galette ronde aux bords bosselés : steak, rondelle, boulette plate
export const galette = (p, R, h, onde = 0.03, n = 44) => nappe(p, n, 10, (u, v) => { const a = (v - 0.5) * PI, r = R * abs(C(a)) ** 0.32 * (1 + onde * S(u * TAU * 7) + onde * 0.6 * S(u * TAU * 13 + 1)), t = u * TAU; return [C(t) * r, (h / 2) * sign(S(a)) * abs(S(a)) ** 0.7, S(t) * r]; }, true);
// Dessin imprimé sur une pièce ; commun à tous les exemplaires de la même couleur. dessiner(c, L, H, teinte)
export const imprime = (p, cle, fond, dessiner, o = {}) => p.matMap(cle, p.toile(cle, p.T, fond, (t) => dessiner(t.c, t.W, t.Q, p.teintes), true), { double: true, ...o });
// Objet tenu dans la main droite, toujours debout ; le bras reste libre de ses gestes
export function tenu(p, dy = -0.1) { const g = new THREE.Group(); g.position.y = dy; p.brasD.main.add(g); p.objetMain = g; return g; }
// Fil élastique tendu entre deux points d'un même repère
export function fil(p, parent, c, r, mat) {
  const m = p.piece(geo.cyl(1, 1, 8), c, { s: [r, 1, r] }, mat), A = V3(), B = V3(), Y = V3(0, 1, 0); m.userData.libre = true; m.visible = false; parent.add(m);
  return (a, b, k = 1) => { if (!a) { m.visible = false; return; } A.set(...a); B.set(...b).sub(A); const L = B.length(); m.visible = L > 0.02; if (!m.visible) return; m.position.copy(A).addScaledVector(B, 0.5); m.quaternion.setFromUnitVectors(Y, B.divideScalar(L)); m.scale.set(r * k, L, r * k); };
}
export const mainDans = (noeud, b) => noeud.worldToLocal(b.main.getWorldPosition(V3())).toArray();
// Petites têtes d'épingle semées au hasard (toujours le même) sur un volume
export function semer(p, V, n, faire, { y0 = 0, y1 = V.H, saute = () => false, parent = p.tete, off = 0 } = {}) { n = Math.round(n * (p.fin < 0.6 ? 0.36 : p.fin)); for (let i = 0; i < n; i++) { const u = (i * 0.61803) % 1, y = y0 + (y1 - y0) * ((i + 0.5) / n); if (!saute(u, y)) p.dresser(faire(i, u, y), V, u, y, off, parent); } }

// ================= les corps =================
const feuille = (p, c, l, r = 0.5) => p.piece(geo.boule(14), (x, y) => (abs(x) < 0.12 ? '#8FD07A' : y > 0 ? c : '#2F7D3C'), { s: [l * r, l, l * 0.14] });
export const CORPS = {
  // ---------------------------------------------------------------- Slurp : un bol laqué qui fume
  ramen: {
    matiere: 'vernis', fond: '#D8323A', tete: { A: 0.68, H: 0.97, D: 0.97, m: 4.4, n: 2, k: 0.22 }, cou: 0.3, jambe: 0.22, haut: 0.97,
    peindreT(t) { t.bande(0.65, 1, '#A81F2C').bande(0.63, 0.648, '#F7D9A0'); const w = 0.125; for (let i = 0; i < 16; i++) { const x = -1 + i * w, q = (a, b) => [x + w * (0.1 + 0.72 * a), 0.67 + 0.115 * b]; t.trait([q(-0.1, 0), q(1, 0), q(1, 1), q(0, 1), q(0, 0.36), q(0.6, 0.36), q(0.6, 0.66)], 0.034, '#F7D9A0', { tour: true, rond: false }); } },
    yeux: [[0.21, 0.43, 0.1, 0.142]], paupiere: '#A81F2C', bouche: { y: 0.27, l: 0.42, style: 'ravi' }, joues: { x: 0.37, y: 0.31, l: 0.17, c: '#FF9A86' },
    bras: { y: 0.46, l: 0.36, r: 0.1, r1: 0.092, rm: 0.112, c: '#F7E3C0' }, pattes: { r: 0.125, x: 0.24, c: '#F7E3C0' },
    batir(p) {
      const V = p.T, R = 0.735, J = ['#F8E2A6', '#EFCB7C', '#F4D690'];
      p.tete.add(p.piece(tourne(p, [[0.72, 0.79], [0.765, 0.8], [0.785, 0.9], [0.805, 0.985], [0.8, 1.01], [0.775, 1.015], [0.755, 0.99], [0.74, 0.9]], 60), (x, y) => (y > 0.975 ? '#F7E3C0' : y > 0.94 ? '#F7D9A0' : '#D8323A'), { s: [1, 1, 0.97] }, 'vinyle2'), p.piece(geo.cyl(1, 0.92, 32), '#A81F2C', { p: [0, 0, 0], s: [0.4, 0.12, 0.39] }), p.piece(geo.boule(32), (x, y, z) => (S(x * 23 + z * 9) * S(z * 21 - x * 7) > 0.7 ? '#FFD27A' : '#E0912F'), { p: [0, 0.945, 0], s: [R, 0.045, R * 0.96] }));
      const h = p.groupe(p.tete, 0, 0.965, 0); // tout ce qui dépasse du bouillon
      for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.58 - 0.026 * i, q = 0.08 + 0.02 * i; h.add(p.piece(fuseau([[C(a) * r, 0, S(a) * r * 0.9], [C(a + 0.6) * r * 0.8, q, S(a + 0.6) * r * 0.7], [C(a + 1.4) * r * 0.55, q + 0.07, S(a + 1.4) * r * 0.5], [C(a + 2.3) * r * 0.75, q * 0.8, S(a + 2.3) * r * 0.7], [C(a + 2.8) * r, 0, S(a + 2.8) * r * 0.9]], 0.032, 0.032, { seg: 20, cotes: 6 }), J[i % 3])); }
      const oeuf = (x, y, z, rx, ry, rz) => { const g = p.groupe(h, x, y, z); g.rotation.set(rx, ry, rz); g.add(p.piece(geo.boule(22), (X, Y, Z) => (Z > 0.05 ? '#FFFDF4' : '#F1D9B4'), { s: [0.135, 0.175, 0.1] }), p.piece(geo.boule(18), '#FF9F1F', { p: [0, -0.015, 0.045], s: [0.075, 0.08, 0.068] })); };
      oeuf(-0.36, 0.14, 0.34, -0.25, -0.35, 0.25); oeuf(-0.12, 0.12, 0.46, -0.35, 0, -0.2);
      const n = p.groupe(h, 0.3, 0.17, 0.36); n.rotation.set(-0.25, 0.4, -0.2); // la rondelle de poisson à spirale rose
      n.add(p.piece(relief(forme(tour(60, (k) => { const r = 1 + 0.07 * C(k * TAU * 11); return [C(k * TAU) * r, S(k * TAU) * r]; })), 0.26, 0.08), '#FFFDF6', { s: 0.165 }), p.piece(fuseau(tour(26, (k) => { const a = k * TAU * 2.1, r = 0.02 + 0.105 * k; return [C(a) * r, S(a) * r, 0.036]; }), 0.012, 0.016, { seg: 34, cotes: 5 }), '#F0608C', { ombre: false }));
      for (const [x, z, a, l] of [[-0.42, -0.22, 0.32, 0.46], [-0.27, -0.34, 0.16, 0.54]]) h.add(p.piece(geo.brique(0.04), (X, Y) => (Y > 0.35 ? '#3E6B4C' : '#23402F'), { p: [x, l * 0.42, z], r: [0.12, 0.3, a], s: [0.3, l, 0.022] }, 'crepu'));
      for (let i = 0; i < 9; i++) { const a = i * 2.1 + 0.4, r = 0.2 + (i % 3) * 0.13; h.add(p.piece(geo.tore(0.4), i % 2 ? '#A6DB6E' : '#6DBB4C', { p: [C(a) * r, 0.23 - (i % 3) * 0.045, S(a) * r * 0.8 + 0.06], r: [1.2, i, 0.4], s: 0.04, ombre: false })); }
      for (const u of [0.69, 0.16, 0.9]) { const g = p.groupe(p.tete), th = PI * 1.5 - u * TAU; g.position.set(C(th) * 0.79, 1.02, S(th) * 0.77); g.rotation.y = atan2(g.position.x, g.position.z); const b = p.groupe(g); b.add(p.piece(fuseau([[0, 0, -0.14], [0, 0.045, 0.01], [0.01, -0.08, 0.05], [-0.02, -0.2, 0.035], [0.02, -0.3 - 0.1 * u, 0.045]], 0.032, 0.026, { cotes: 7 }), J[0])); p.ballant(b, { force: 0.7 }); }
      // la nouille en cours d'aspiration : le canal « ai » dit la longueur qui dépasse
      const yb = p.fy(0.27), z = V.z(0, yb), a = p.groupe(p.tete, 0, yb - 0.015, z + 0.02), brins = p.paire((s) => p.piece(fuseau([[s * 0.02, 0.02, -0.03], [s * 0.05, -0.12, 0.05], [s * 0.01, -0.27, 0.02], [s * 0.05, -0.4, 0.06]], 0.024, 0.024, { cotes: 7 }), J[0], { ombre: false })); a.add(...brins); let L = 0;
      p.anime((t, dt, q) => { L = suis(L, max(0, min(1, q.ai)), dt, 16); a.visible = L > 0.04; a.scale.set(1, max(0.04, L), 1); a.rotation.z = 0.28 * S(t * 24) * L; });
      // vapeur : cinq petites boules qui montent ; elle s'emballe avec « or » et disparaît quand il est négatif
      const v = tour(6, () => { const m = p.piece(geo.boule(12), '#FFFFFF', { ombre: false }, 'verre'); m.userData.libre = true; p.tete.add(m); return m; }); let f = 1, ph = 0;
      p.anime((t, dt, q) => { f = suis(f, max(0, 1 + q.or), dt, 4); ph += dt * (0.32 + 0.3 * max(0, f - 1)); v.forEach((m, i) => { const k = (ph + i / 6) % 1; m.position.set(0.3 * S(i * 2.4) + 0.09 * S(k * 7 + i), 1.2 + k * 0.6, 0.14 * C(i * 2.4)); m.scale.setScalar(max(0.001, S(k * PI) * (0.075 + 0.03 * (i % 3)) * min(1.5, f))); }); });
      const m = tenu(p, -0.07); p.paire((s) => m.add(p.piece(fuseau([[s * 0.035, -0.16, 0], [s * 0.012, 0.44, 0.02]], 0.02, 0.012, { seg: 6, cotes: 7 }), (x, y) => (y < -0.02 ? '#A81F2C' : '#7A4326')))); m.add(p.piece(fuseau([[0, 0.46, 0.02], [0.05, 0.36, 0.05], [-0.03, 0.26, 0.04], [0.06, 0.16, 0.06], [0, 0.08, 0.04]], 0.024, 0.02, { cotes: 7 }), J[0]));
    },
  },
  // ---------------------------------------------------------------- Wasabi : un pavé de riz et sa tranche-chapeau
  sushi: {
    matiere: 'pate', fond: '#FFF9EC', tete: { A: 0.7, H: 1.0, D: 0.76, m: 3.6, n: 3 }, cou: 0.12, jambe: 0.2, haut: 0.98,
    yeux: [[0.2, 0.52, 0.098, 0.138]], paupiere: '#E9DCC4', bouche: { y: 0.35, l: 0.36, style: 'plat' }, joues: { x: 0.36, y: 0.38, l: 0.17, c: '#FF9E86' },
    bras: { y: 0.42, l: 0.4, r: 0.105, r1: 0.1, rm: 0.115 }, pattes: { r: 0.125, x: 0.27, pied: '#24402F' },
    batir(p) {
      const V = p.T, face = (u, y) => y < 0.27 || (abs(u - 0.5) < 0.2 && y > 0.27 && y < 0.74);
      semer(p, V, 200, (i) => p.piece(geo.boule(8), ['#FFFFFF', '#F3EAD6', '#FFFBF0'][i % 3], { ombre: false }), { y0: 0.26, y1: 0.95, saute: face, off: 0.006 }); for (const m of p.tete.children) if (m.isMesh && m.geometry.attributes.position && m.scale.x === 1) { m.rotateY(m.position.x * 40); m.scale.set(0.07, 0.027, 0.036); }
      p.tete.add(p.piece(V.peau(0.045, 0.235, 0.022, { nu: 64, nv: 4 }), (x, y) => (y > 0.21 || y < 0.07 ? '#3B6148' : '#24402F'), {}, 'crepu')); // la ceinture d'algue, nouée dans le dos
      p.paire((s) => p.tete.add(p.piece(geo.boule(14), '#2D4F3A', { p: [s * 0.12, 0.16, -0.58], r: [0, 0, s * 0.5], s: [0.13, 0.075, 0.05] }, 'crepu'), p.piece(geo.brique(0.2), '#24402F', { p: [s * 0.07, 0.02, -0.58], r: [0.15, 0, s * 0.3], s: [0.08, 0.24, 0.025] }, 'crepu'))); p.tete.add(p.piece(geo.boule(12), '#3B6148', { p: [0, 0.15, -0.6], s: 0.055 }));
      const g = p.groupe(p.tete, 0, 0.99, 0), sup = (c, n) => sign(c) * abs(c) ** n; p.tranche = g; // la tranche : une couverture épaisse qui retombe des quatre côtés
      const G = nappe(p, 46, 26, (u, v) => { const x = u * 2 - 1, b = max(0, 1 - abs(x) ** 5) ** 0.3, a = v * TAU, zz = 0.62 * b * sup(C(a), 0.55), e = 0.085 * (0.35 + 0.65 * b); return [x * 0.86, 0.02 - 0.23 * x * x - 0.13 * abs(zz / 0.62) ** 3 + e * sup(S(a), 0.8) + 0.012 * S(x * 14), zz]; });
      const m = maille(G, imprime(p, 'poisson', '#FF8A5C', (c, W, H, T) => { c.strokeStyle = T('#FFD9BE'); for (let i = 0; i < 9; i++) { c.lineWidth = W * (0.012 + 0.006 * (i % 3)); c.beginPath(); for (let j = 0; j <= 48; j++) { const v = j / 48, z = C(v * TAU), q = ((i + 0.3) / 9 + 0.075 * z + 0.012 * S(v * 25 + i)) * W; j ? c.lineTo(q, v * H) : c.moveTo(q, v * H); } c.stroke(); } }, { rug: 0.22 })); g.add(m);
      const w = p.groupe(g, 0.3, 0.05, 0.12); w.rotation.z = -0.22; w.add(p.piece(fuseau(tour(22, (k) => { const a = k * TAU * 3, r = 0.11 * (1 - k); return [C(a) * r, 0.02 + 0.16 * k, S(a) * r]; }), 0.045, 0.02, { seg: 44, cotes: 8 }), '#A6CF55', {}, 'pate')); // la noix de wasabi
      const f = p.groupe(g, -0.42, 0.03, 0.2); f.rotation.set(0.5, 0, 0.35); for (let i = 0; i < 7; i++) { const a = i * 2.4, r = 0.03 + 0.011 * i; f.add(p.piece(geo.boule(12), i % 2 ? '#FFC2CC' : '#F8A3B4', { p: [C(a) * r, 0.05 - i * 0.004, S(a) * r], r: [0.5 * S(a), 0, -0.5 * C(a)], s: [0.075, 0.03, 0.075] })); } // le gingembre en fleur
      let y = 0, z = 0; p.anime((t, dt, q) => { y = suis(y, 0.34 * max(0, q.ai), dt, 16); z = suis(z, max(0, -q.ai), dt, 14); const a = 0.72 * z, l = 0.56 - 0.44 * z; g.position.set(0, 0.99 + y + S(a) * l, 0.56 - C(a) * l); g.rotation.set(a, 0, q.or * 0.3); /* vers l'avant, elle bascule sur l'arête du riz */ });
    },
  },
  // ---------------------------------------------------------------- Al Dente : un nid de pâtes sur une assiette, boulettes au bout des bras
  spaghetti: {
    matiere: 'pate', fond: '#F5CF7C', tete: { A: 0.6, H: 1.0, D: 0.96, m: 2.15, n: 2, k: -0.06 }, cou: 0.3, jambe: 0.26, haut: 0.95,
    peindreT(t) { for (let i = 0; i < 26; i++) { const y = 0.1 + i * 0.03; t.trait(Array.from({ length: 13 }, (_, j) => [-1 + j / 6, y + 0.035 * S(j * 1.05 + i * 0.9)]), 0.022, i % 2 ? '#DDA646' : '#FFE7AC', { tour: true }); } },
    yeux: [[0.2, 0.47, 0.104, 0.15]], paupiere: '#DDA646', bouche: { y: 0.295, l: 0.44, style: 'large' }, joues: { x: 0.36, y: 0.33, l: 0.16, c: '#F2795A' },
    bras: { y: 0.4, l: 0.58, r: 0.055, r1: 0.05, rentre: 0.05, k: 0.05, batirMain(p, g, s, br) { p.chair.boule(g, (x, y, z) => (S(x * 9) * S(y * 11 + 2) * S(z * 8) > 0.2 ? '#9A5A34' : '#7A4326'), { p: [0, -0.07, 0], s: 0.125, br, k: 0.02 }); } },
    pattes: { r: 0.062, x: 0.22, k: 0.03, batir(p, g, s, br) { p.chair.boule(g, (x, y, z) => (S(x * 9) * S(y * 11 + 2) * S(z * 8) > 0.2 ? '#9A5A34' : '#7A4326'), { p: [0, 0.05, 0.05], s: [0.135, 0.1, 0.17], br, k: 0.02 }); } },
    batir(p) {
      const V = p.T, J = ['#F7D584', '#EDBE5E', '#FFE3A0'], pate = (pts, r, c, seg = 34, parent = p.tete) => { const m = p.piece(fuseau(pts, r, r * 0.92, { seg: Math.round(seg * 0.75), cotes: 6 }), c, {}, 'pate'); parent.add(m); return m; };
      p.tete.add(p.piece(tourne(p, [[0.001, -0.07], [0.42, -0.07], [0.44, -0.04], [0.6, 0.0], [0.8, 0.07], [0.84, 0.1], [0.83, 0.125], [0.79, 0.118], [0.58, 0.05], [0.4, 0.03], [0.001, 0.03]], 56), (x, y, z) => { const r = hypot(x, z); return r > 0.8 ? '#2F6FC4' : r > 0.69 && r < 0.73 && y > 0.06 ? '#2F6FC4' : '#FFFDF7'; }, {}, 'vinyle2'));
      for (let i = 0; i < 5; i++) pate(tour(15, (k) => { const a = k * TAU * 1.06 + i * 1.3, r = 0.62 - 0.045 * (i % 3) + 0.03 * S(k * 19 + i); return [C(a) * r, 0.1 + 0.035 * i + 0.03 * S(k * 23 + i * 2), S(a) * r]; }), 0.034, J[i % 3], 52);
      const n = p.niveau === 2 ? 11 : 15; for (let i = 0; i < n; i++) { const u0 = 0.7 + (0.6 * i) / (n - 1), s = i % 2 ? 1 : -1; pate(tour(9, (k) => { const q = V.P(u0 + s * 0.05 * S(k * 5 + i) + 0.04 * s * k, 0.95 - 0.86 * k, 0.012 + 0.02 * S(k * 8 + i)); return [q.x, q.y, q.z]; }), 0.036, J[i % 3], 28); }
      for (const [u, s] of [[0.3, 1], [0.33, -1], [0.67, 1], [0.7, -1]]) pate(tour(8, (k) => { const q = V.P(u + s * 0.02 * S(k * 6), 0.92 - 0.76 * k, 0.012 + 0.012 * S(k * 9)); return [q.x, q.y, q.z]; }), 0.034, J[(s + 1) % 3], 24);
      // la sauce coule sur le front, les boulettes trônent, une mèche rebique
      p.tete.add(p.piece(V.peau((u) => 0.735 + 0.05 * S(u * TAU * 6 + 1) + 0.025 * S(u * TAU * 11), 1, (u, v) => 0.055 * S(min(1, v * 2.6) * PI * 0.5) + 0.004, { nu: 70, nv: 9 }), (x, y, z) => (S(x * 31) * S(z * 27) * S(y * 40) > 0.35 ? '#F2603C' : '#D8392B'), {}, 'mouille'));
      for (const [x, y, z, r] of [[-0.2, 1.04, 0.14, 0.13], [0.13, 1.08, 0.12, 0.145], [-0.03, 1.1, -0.13, 0.13]]) p.tete.add(p.piece(geo.boule(18), (X, Y, Z) => (S(X * 9) * S(Y * 11 + 2) * S(Z * 8) > 0.2 ? '#9A5A34' : '#7A4326'), { p: [x, y, z], s: r }, 'granule'));
      for (const [x, y, z, a, b] of [[-0.05, 1.15, 0.24, 0.9, 0.9], [0.05, 1.17, 0.2, 0.7, -0.8]]) { const f = feuille(p, '#4DAF4F', 0.12); f.position.set(x, y, z); f.rotation.set(-a, 0, b); p.tete.add(f); }
      for (let i = 0; i < 9; i++) p.tete.add(p.piece(geo.brique(0.3), '#FFF4CF', { p: [0.3 * S(i * 2.4) * (0.5 + 0.1 * (i % 5)), 1.0 + 0.02 * (i % 3), 0.22 + 0.13 * C(i * 2.4)], r: [i, i * 2, 0], s: [0.06, 0.016, 0.022], ombre: false }));
      const m = p.groupe(p.tete, -0.32, 0.9, 0.26); pate([[0, 0, 0], [-0.1, 0.14, 0.05], [-0.24, 0.12, 0.08], [-0.26, 0.0, 0.08], [-0.17, -0.02, 0.09]], 0.032, J[2], 22, m); p.ballant(m, { raideur: 70, amorti: 3, force: 1 });
      // la fourchette plantée, avec sa bouchée enroulée : elle tourne avec « ai »
      const f = p.groupe(p.tete, 0.32, 0.88, -0.06), o = p.groupe(f); f.rotation.set(-0.1, 0, -0.42); p.ballant(f, { raideur: 150, amorti: 5, force: 0.2 });
      o.add(p.piece(fuseau([[0, 0.24, 0], [0, 0.36, 0], [0, 0.5, 0.015], [0, 0.62, 0]], 0.03, 0.044, { milieu: 0.024, cotes: 8 }), '#C9D0DE', {}, 'metal'), p.piece(geo.brique(0.3), '#C9D0DE', { p: [0, 0.2, 0], s: [0.17, 0.07, 0.03] }, 'metal'), ...tour(4, (_, i) => p.piece(geo.cyl(1, 0.7, 6), '#C9D0DE', { p: [-0.066 + i * 0.044, 0.08, 0], s: [0.014, 0.2, 0.014] }, 'metal')), ...tour(5, (_, i) => p.piece(geo.tore(0.27, TAU, 22), J[i % 3], { p: [0, -0.02 + i * 0.043, 0], r: [PI / 2 + 0.18 * S(i * 2), 0.14 * C(i * 3), 0], s: 0.1 + 0.03 * S((i / 4) * PI) }, 'pate')));
      let w = 0; p.anime((t, dt, q) => { w += (max(0, q.ai) * 11 - w) * min(1, dt * 5); o.rotation.y += w * dt; });
    },
  },
  // ---------------------------------------------------------------- Margherita : pointe en bas, croûte en guise de chignon, fromage qui file
  pizza: {
    matiere: 'pate', fond: '#FFCB5C', tete: { A: 0.45, H: 1.3, D: 0.36, m: 5, n: 3.4, k: 0.72 }, cou: 0.2, jambe: 0.2, haut: 1,
    peindreT(t, V) {
      t.forme([[0.5, 0], [0.5, 1.3], [1, 1.3], [1, 0]], '#E2A558', { tour: true, rond: false, miroir: true }); const bord = (k, o) => { const y = tour(12, (q) => 0.05 + 1.2 * q); return [...y.map((v, i) => [V.a(v) * k + 0.018 * S(i * 2.3 + o), v]), ...y.reverse().map((v, i) => [-V.a(v) * k + 0.018 * S(i * 1.9 + o), v])]; };
      t.forme(bord(1.05, 0), '#E2472E', { rond: false }).forme(bord(0.88, 1), '#FFCB5C'); for (const [x, y, r] of [[-0.46, 1.0, 0.13], [0.12, 1.12, 0.14], [0.5, 0.86, 0.09], [-0.26, 0.42, 0.1], [0.16, 0.3, 0.075], [0.0, 0.12, 0.05]]) t.ovale(x, y, r, r * 0.8, '#FFF3D0'); for (const [x, y, r] of [[0.3, 1.12, 0.035], [-0.22, 1.08, 0.03], [0.42, 0.7, 0.03], [-0.42, 0.7, 0.035], [0.04, 0.42, 0.03], [-0.08, 0.26, 0.02]]) t.ovale(x, y, r, r * 0.7, '#D98A2E');
      for (const [x, y] of [[0.7, 0.4], [0.82, 0.8], [-0.75, 0.7], [-0.86, 1.05], [0.68, 1.1], [-0.7, 0.25]]) t.ovale(x, y, 0.05, 0.05, '#C07E38', { tour: true });
    },
    yeux: [[0.19, 0.635, 0.1, 0.142]], paupiere: '#F0A93A', bouche: { y: 0.5, l: 0.42, style: 'sourire' }, joues: { x: 0.31, y: 0.545, l: 0.13, c: '#F2694A' },
    bras: { y: 0.5, l: 0.4, r: 0.085, r1: 0.078, rentre: 0.03, rm: 0.1, main: '#E2A558' }, pattes: { r: 0.09, x: 0.12, k: 0.05, c: '#FFCB5C', pied: '#D8924A' },
    batir(p) {
      const V = p.T, croute = (x, y, z, s) => { const q = S(x * 11 + z * 5) * S(z * 9 - x * 4 + 1) + (y > 1.38 ? 0.35 : 0); return ['#EBB062', '#B4682C', max(0, min(1, q))]; };
      p.chair.tube(p.tete, [[-0.76, 1.17, 0], [-0.42, 1.29, 0], [0, 1.33, 0], [0.42, 1.29, 0], [0.76, 1.17, 0]], 0.15, 0.15, croute, { milieu: 0.18, k: 0.05, seg: 12 }); for (const [x, y, r] of [[-0.55, 1.36, 0.1], [0.2, 1.45, 0.11], [0.62, 1.32, 0.09], [-0.16, 1.46, 0.08]]) p.chair.boule(p.tete, '#D8924A', { p: [x, y, 0.03], s: [r * 1.2, r, r * 1.1], k: 0.07 }); // les bulles de la croûte
      const tomate = (x, y, r, a) => { const g = p.surFace(new THREE.Group(), x, y, 0.02, 0.6); g.rotateZ(a); g.add(p.piece(geo.cyl(1, 1, 26), '#C9291F', { r: [PI / 2, 0, 0], s: [r, 0.05, r] }, 'mouille'), p.piece(geo.boule(22), (X, Y) => { const b = atan2(Y, X), d = hypot(X, Y); return d > 0.3 && d < 0.8 && abs(S(b * 2.5)) > 0.45 ? '#FFB37A' : '#EE4A36'; }, { p: [0, 0, 0.02], s: [r * 0.94, r * 0.94, 0.018] }, 'mouille')); };
      tomate(0.4, 1.02, 0.135, 0.4); tomate(-0.12, 0.33, 0.1, 1); tomate(-0.5, 0.88, 0.085, 2);
      for (const [x, y, a, l] of [[-0.3, 1.07, 0.9, 0.12], [-0.17, 1.1, -0.7, 0.13], [0.13, 0.42, -0.9, 0.09]]) { const g = p.surFace(new THREE.Group(), x, y, 0.03), f = feuille(p, '#46A84B', l); g.rotateZ(a); f.rotation.x = -0.25; g.add(f); }
      // les coulures : elles s'allongent quand on tire
      const file = (x, y, l, r, i) => { const g = p.groupe(p.tete, x, y, 0.02); g.add(p.piece(fuseau([[0, 0.07, 0], [0, -l * 0.4, 0.01], [0, -l, 0]], r, r * 0.55, { cotes: 8 }), '#FFDE8A'), p.piece(geo.boule(12), '#FFDE8A', { p: [0, -l, 0], s: [r * 0.85, r * 1.15, r * 0.85] })); let v = 1; p.anime((t, dt, q) => { v = suis(v, 1 + 1.1 * max(0, q.ai) + 0.07 * S(t * 1.7 + i), dt, 9); g.scale.set(1 / Math.sqrt(v), v, 1); }); };
      [[-0.66, 1.0, 0.17, 0.05], [0.67, 1.0, 0.13, 0.045], [-0.5, 0.72, 0.13, 0.042], [0.51, 0.72, 0.2, 0.05], [-0.33, 0.45, 0.17, 0.045], [0.3, 0.4, 0.11, 0.038]].forEach(([x, y, l, r], i) => file(x, y, l, r, i));
      const fils = tour(3, () => fil(p, p.tete, '#FFE09A', 0.024)); // entre la pointe et la main, tant que « or » dure
      p.anime((t, dt, q) => { if (q.or < 0.02) return fils.forEach((f) => f()); const h = mainDans(p.tete, p.brasD); fils.forEach((f, i) => f([0.13 + 0.05 * i, 0.4 + 0.1 * i, 0.09], [h[0] - 0.05, h[1] - 0.04 * i, h[2] + 0.03 * i], 1.2 - 0.6 * q.or * (0.5 + 0.25 * i))); });
    },
  },
  // ---------------------------------------------------------------- Croustille : une coquille de maïs qui déborde
  taco: {
    matiere: 'pate', fond: '#F4BC50', tete: { A: 0.8, H: 1.0, D: 0.42, m: 2.2, n: 2.2, k: -0.13 }, cou: 0.15, jambe: 0.18, haut: 1,
    peindreT(t) { for (let i = 0; i < 34; i++) { const d = ((i * 0.618) % 1) * 2 - 1, y = 0.06 + 0.9 * ((i * 0.37) % 1), r = 0.012 + 0.018 * ((i * 0.77) % 1); if (abs(d) < 0.17 && y > 0.24 && y < 0.72) continue; t.ovale(d, y, r, r * 1.6, i % 3 ? '#DE962F' : '#FFDC8C', { tour: true }); } },
    yeux: [[0.21, 0.52, 0.102, 0.145]], paupiere: '#E09C33', bouche: { y: 0.33, l: 0.56, style: 'large' }, joues: { x: 0.42, y: 0.38, l: 0.17, c: '#F2714A' },
    bras: { y: 0.36, l: 0.34, r: 0.095, r1: 0.09, rm: 0.108 }, pattes: { r: 0.12, x: 0.28 },
    batir(p) {
      const V = p.T; p.chair.boule(p.tete, '#EDAE44', { p: [0, 0.14, -0.2], s: [0.62, 0.13, 0.26], k: 0.1 });
      const bord = (s) => { const q = s * 2 - 1, y = V.yDe(PI / 2 - abs(q) * (PI / 2 + 0.42)), x = sign(q) * V.a(y), n = V3(x / V.A, (y - 0.5) * 2, 0).normalize(); return [x, y, n.x, n.y]; };
      p.tete.add(p.piece(V.peau(0, V.H, 0, { nu: 56, nv: 26 }), (x, y, z) => (S(x * 13 + y * 4) * S(y * 17 - x * 6) > 0.62 ? '#C98428' : '#E8A83E'), { p: [0, 0.01, -0.36], s: [1.03, 1.05, 0.62] }, 'corps')); // la feuille arrière
      p.tete.add(p.piece(fuseau(tour(25, (k) => { const [x, y] = bord(0.02 + k); return [x, y, -0.03]; }), 0.035, 0.035, { seg: 70, cotes: 8 }), '#FFDC8C', {}, 'pate'));
      p.tete.add(p.piece(nappe(p, 110, 5, (s, v) => { const [x, y, a, b] = bord(s), o = -0.08 + 0.23 * v + 0.028 * S(s * 61) * v; return [x + a * o, y + b * o, -0.19 + 0.085 * S(s * 88) * v]; }), (x, y, z) => { const r = hypot(x / 0.9, (y - 0.5) / 0.6); return r > 1.03 ? '#C4EC83' : r > 0.96 ? '#8FD052' : '#5FA83A'; }, {}, 'vinyle2')); // la salade
      const N = 9; p.garniture = tour(N, (_, i) => {
        const [x, y, a, b] = bord(0.13 + (0.74 * i) / (N - 1)), g = p.groupe(p.tete, x + a * 0.06, y + b * 0.06, -0.12); g.rotation.z = atan2(-a, b);
        g.add(p.piece(geo.boule(12), (X, Y) => (Y > 0.3 ? '#9C5A32' : '#74401F'), { p: [-0.045, 0.02, -0.06], s: [0.085, 0.075, 0.08] }, 'granule'), p.piece(geo.brique(0.22), i % 2 ? '#E8412F' : '#F25A40', { p: [0.05, 0.05, 0.045], r: [0.3 * i, 0.7, 0.4 * i], s: 0.095 }, 'mouille'));
        for (let j = 0; j < 3; j++) g.add(p.piece(geo.brique(0.3), j % 2 ? '#FFB02E' : '#FFD65A', { p: [-0.06 + j * 0.055, 0.075 + 0.03 * (j % 2), 0.05 - j * 0.03], r: [0.5 * S(i + j), 0, 0.9 * S(i * 2 + j * 2.1)], s: [0.024, 0.17, 0.024], ombre: false }));
        const X = g.position.x, Y = g.position.y; let v = 0; p.anime((t, dt, q) => { const c = max(0, q.ai) + (['parle', 'rire', 'langue'].includes(q.bouche) ? 0.45 : 0); v = suis(v, c * bat(t * 11 + i * 1.7) * 0.26, dt, 22); g.position.x = X + a * v; g.position.y = Y + b * v; }); return g;
      });
      for (const [s, l] of [[0.29, 0.2], [0.35, 0.12], [0.62, 0.24], [0.68, 0.15]]) { const [x, y] = bord(s), P = tour(7, (k) => [x * (0.99 - 0.05 * k), y + 0.05 - (l + 0.05) * k * 1.16, k < 0.1 ? -0.04 : V.zNu(x * (0.99 - 0.05 * k), y + 0.05 - (l + 0.05) * k * 1.16) + 0.008]); p.tete.add(p.piece(fuseau(P, 0.05, 0.034, { cotes: 8 }), '#FFFBEF'), p.piece(geo.boule(10), '#FFFBEF', { p: P[6], s: 0.042 })); } // la crème
    },
  },
  // ---------------------------------------------------------------- Double Étage : le pain est la tête, le reste est la garde-robe
  hamburger: {
    matiere: 'vernis', fond: '#DE9440', tete: { A: 0.79, H: 1.02, D: 0.99, m: 2.25, n: 2, k: -0.04, bas: () => 0.3 }, tronc: { A: 0.7, H: 0.4, D: 0.99, m: 4.5, n: 2 }, pivot: 0.33, cou: 0.6, jambe: 0.2, fonte: 0.02,
    peindreT(t) { t.fondu(0.2, 0.55, '#F7C982'); }, peindreC(t) { t.bande(0.2, 0.7, '#6B3A20').bande(0.15, 0.21, '#F7C982'); },
    yeux: [[0.24, 0.625, 0.108, 0.15]], paupiere: '#B8702A', bouche: { y: 0.455, l: 0.46, style: 'sourire' }, joues: { x: 0.44, y: 0.49, l: 0.18, c: '#F0704A' },
    bras: { y: 0.58, l: 0.36, r: 0.1, r1: 0.095, rentre: -0.05, rm: 0.118, c: '#DE9440' }, pattes: { r: 0.135, x: 0.3 },
    batir(p) {
      const V = p.T; semer(p, V, 58, () => p.piece(geo.boule(8), '#FFF1CC', { ombre: false }), { y0: 0.72, y1: 1.0, off: 0.004, saute: (u, y) => abs(u - 0.5) < 0.14 && y < 0.83 }); for (const m of p.tete.children) if (m.isMesh && m.scale.x === 1) { m.rotateY(m.position.x * 30); m.scale.set(0.026, 0.014, 0.042); }
      const etage = (y, i, ...m) => { const g = p.groupe(p.corps, 0, y, 0); g.add(...m); let x = 0; p.anime((t, dt, q) => { x = suis(x, max(0, q.ai) * 0.13 * S(t * 9 + i * 1.6), dt, 16); g.position.x = x; g.rotation.y = x * 0.8; }); return g; };
      const steak = () => p.piece(galette(p, 0.77, 0.15, 0.022), (x, y, z) => (S(x * 19 + z * 7) * S(z * 23 - x * 5) > 0.35 ? '#8A4F2C' : '#653519'), {}, 'granule');
      const fromage = (a, c) => { const g = new THREE.BoxGeometry(1.26, 0.035, 1.26, 12, 1, 12), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const r = hypot(q.getX(i), q.getZ(i)); q.setY(i, q.getY(i) - max(0, r - 0.72) * 1.05 + 0.006 * S(q.getX(i) * 12)); } g.computeVertexNormals(); return p.piece(g, c, { r: [0, a, 0] }); };
      etage(0.27, 0, steak()); etage(0.355, 1, fromage(0.78, '#FFC22E')); etage(0.4, 2, p.piece(galette(p, 0.745, 0.095, 0.008), (x, y, z) => (hypot(x, z) > 0.7 ? '#D92F22' : '#F2583F'), {}, 'mouille')); etage(0.49, 3, steak()); etage(0.575, 4, fromage(0.42, '#FFD24A'));
      etage(0.61, 5, p.piece(nappe(p, 120, 5, (u, v) => { const a = u * TAU, r = 0.45 + 0.4 * v + 0.02 * S(u * TAU * 17) * v; return [C(a) * r, 0.055 * S(u * TAU * 13) * v * v - 0.075 * v * v + 0.02, S(a) * r]; }, true), (x, y, z) => (hypot(x, z) > 0.8 ? '#C6EE86' : hypot(x, z) > 0.68 ? '#8ACB4C' : '#5FA83A'), {}, 'vinyle2'), ...[0.5, 1.45, 2.4].map((a, i) => p.piece(galette(p, 0.17, 0.05, 0.03, 26), (x, y, z) => (hypot(x, z) > 0.145 ? '#4E7A28' : '#A7C95A'), { p: [C(a) * 0.62, 0.045 + 0.01 * i, S(a) * 0.62], r: [0.12, 0, 0.05] }))); // la salade et les cornichons
      const c = p.groupe(p.corps, 0, 0.83, 0.05); c.add(p.piece(relief(coeur(), 0.5, 0.2), '#F0386B', { s: 0.16 })); // et sous le cornichon, comme promis
      let y = 0; p.anime((t, dt, q) => { y = suis(y, 0.58 * max(0, q.or), dt, 12); p.tete.position.y = p.c.pivot + y; const b = 1 + 0.16 * max(0, S(t * 7)) ** 3; c.visible = y > 0.02; c.scale.setScalar(b); c.position.y = 0.72 + 0.17 * min(1, y * 3); });
    },
  },
  // ---------------------------------------------------------------- Grand Bol : le plat de fête, trois pois chiches à charge
  couscous: {
    matiere: 'crepu', fond: '#F5D28A', tete: { A: 0.66, H: 0.98, D: 0.97, m: 2.05, n: 2, k: -0.08 }, tronc: { A: 0.62, H: 0.44, D: 0.98, m: 3, n: 2, k: 0.2 }, pivot: 0.27, cou: 0.42, jambe: 0.2,
    yeux: [[0.22, 0.5, 0.1, 0.14]], paupiere: '#E0B25A', bouche: { y: 0.345, l: 0.5, style: 'ravi' }, joues: { x: 0.4, y: 0.38, l: 0.19, c: '#F08A5A' },
    bras: { y: 0.62, l: 0.42, r: 0.12, r1: 0.112, rentre: -0.1, rm: 0.135 }, pattes: { r: 0.15, x: 0.28, c: '#C2562E' },
    batir(p) {
      const V = p.T; p.corps.add(maille(tourne(p, [[0.001, -0.05], [0.36, -0.05], [0.38, 0.0], [0.5, 0.05], [0.68, 0.17], [0.79, 0.31], [0.835, 0.43], [0.84, 0.46], [0.815, 0.475], [0.78, 0.46], [0.7, 0.33], [0.5, 0.24], [0.001, 0.22]], 64), imprime(p, 'terre', '#C2562E', (c, W, H, T) => { // v : le long du profil, extérieur de 0,25 à 0,55
        const Y = (v) => H * (1 - v), rang = (v0, v1, n, f) => { for (let i = 0; i < n; i++) f((i / n) * W, W / n, Y(v1), Y(v0) - Y(v1)); };
        c.fillStyle = T('#FBEFD2'); c.fillRect(0, Y(0.55), W, Y(0.31) - Y(0.55)); rang(0.32, 0.42, 34, (x, w, y, h) => { c.fillStyle = T('#2C62B0'); c.beginPath(); c.moveTo(x, y + h); c.lineTo(x + w / 2, y); c.lineTo(x + w, y + h); c.fill(); });
        rang(0.43, 0.53, 17, (x, w, y, h) => { c.fillStyle = T('#C2562E'); c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w * 0.92, y + h / 2); c.lineTo(x + w / 2, y + h); c.lineTo(x + w * 0.08, y + h / 2); c.fill(); c.fillStyle = T('#F2B93A'); c.beginPath(); c.moveTo(x + w / 2, y + h * 0.25); c.lineTo(x + w * 0.7, y + h / 2); c.lineTo(x + w / 2, y + h * 0.75); c.lineTo(x + w * 0.3, y + h / 2); c.fill(); });
        c.fillStyle = T('#2C62B0'); c.fillRect(0, Y(0.565), W, H * 0.018); c.fillRect(0, Y(0.315), W, H * 0.014); c.fillStyle = T('#FBEFD2'); c.fillRect(0, Y(0.76), W, H * 0.11); }, { rug: 0.3 })));
      // les légumes en couronne, du sommet vers les bords ; le visage reste dégagé
      const baton = (u, y0, y1, r, c, r1 = r * 0.8) => { const P = tour(6, (k) => { const q = V.P(u, y0 + ((y1 - y0) * k * 6) / 5, 0.03 + r * 0.35); return [q.x, q.y, q.z]; }); p.tete.add(p.piece(fuseau(P, r, r1, { cotes: 10, seg: 14 }), c, {}, 'mouille'), p.piece(geo.boule(12), typeof c === 'string' ? '#FFB25A' : '#EAF5C4', { p: P[5], s: r1 * 0.96 }, 'mouille'), p.piece(geo.boule(12), typeof c === 'string' ? '#FFB25A' : '#EAF5C4', { p: P[0], s: r * 0.96 }, 'mouille')); };
      const vert = (x, y, z) => (S(x * 60 + z * 47) > 0.1 ? '#4E9A3C' : '#7FC45A'); for (const [u, y0, y1, c] of [[0.31, 0.94, 0.34, '#F27F26'], [0.69, 0.94, 0.34, vert], [0.2, 0.92, 0.36, vert], [0.8, 0.92, 0.36, '#F27F26'], [0.07, 0.94, 0.34, '#F27F26'], [0.93, 0.94, 0.34, vert], [0.42, 0.93, 0.8, vert], [0.58, 0.93, 0.8, '#F27F26']]) baton(u, y0, y1, 0.075, c);
      p.tete.add(p.piece(geo.boule(20), (x, y) => (y > 0.25 ? '#B65CA0' : '#FBF3EE'), { p: [0, 1.0, -0.3], s: [0.15, 0.13, 0.14] }, 'mouille')); // le navet
      for (const q of [1, -1]) { const P = tour(5, (k) => [q * (-0.36 + 0.62 * k * 1.25), 0.9 + 0.33 * k * 1.25 + 0.05 * S(k * 4), (q > 0 ? 0.24 : 0.12) - 0.16 * k * 1.25]); p.tete.add(p.piece(fuseau(P, 0.064, 0.064, { cotes: 10, seg: 18 }), (x, y, z) => (S(x * 38 + y * 29) > 0.6 ? '#D96A4A' : '#A8361F'), {}, 'mouille'), ...[P[0], P[4]].map((v) => p.piece(geo.boule(10), '#A8361F', { p: v, s: 0.063 }, 'mouille'))); } // deux merguez en croix
      for (let i = 0; i < 7; i++) { const a = i * 0.9, f = feuille(p, '#4DAF4F', 0.055, 0.75); f.position.set(0.09 * C(a), 1.14 + 0.02 * (i % 3), 0.2 + 0.06 * S(a)); f.rotation.set(-0.9, a, 0.6 * C(a)); p.tete.add(f); }
      semer(p, V, 22, (i) => p.piece(geo.boule(10), i % 2 ? '#E9B75C' : '#F2C878', { s: 0.052 }), { y0: 0.3, y1: 0.88, off: 0.012, saute: (u) => abs(u - 0.5) < 0.2 });
      // la famille : trois pois chiches assis sur le rebord, « ai » les fait sauter
      p.famille = [[-0.52, 0.6, 0.095], [-0.3, 0.72, 0.075], [0.47, 0.64, 0.105]].map(([x, z, r], i) => { const g = p.groupe(p.corps, x, 0.47, z), k = p.groupe(g, 0, r * 0.9, 0); g.rotation.y = atan2(x, z) * 0.6; k.add(p.piece(geo.boule(18), '#EDBD62', { s: r }), p.piece(geo.boule(10), '#EDBD62', { p: [0.1 * r, r * 0.92, -r * 0.1], s: [r * 0.26, r * 0.3, r * 0.26] }), ...p.paire((s) => p.piece(geo.boule(10), MARINE, { p: [s * r * 0.36, r * 0.18, r * 0.88], s: [r * 0.13, r * 0.19, r * 0.09], ombre: false })), p.piece(fuseau([[-r * 0.24, -r * 0.18, r * 0.95], [0, -r * 0.34, r * 0.94], [r * 0.24, -r * 0.18, r * 0.95]], r * 0.06, r * 0.06, { seg: 8, cotes: 6 }), MARINE, { ombre: false })); const y0 = k.position.y; let v = 0; p.anime((t, dt, q) => { v = suis(v, max(0, q.ai) * 0.26 * bat(t * 8 + i * 1.1), dt, 24); k.position.y = y0 + v; k.rotation.z = 0.12 * S(t * 2 + i * 2) + q.or * 0.5; k.scale.y = 1 - 0.12 * min(0, q.ai) * 0 + 0.03 * S(t * 3 + i); }); return g; });
    },
  },
  // ---------------------------------------------------------------- Beurre-Doux : ses deux cornes lui servent de bras
  croissant: {
    matiere: 'vernis', fond: '#E8A84E', tete: { A: 0.47, H: 1.02, D: 0.94, m: 2.3, n: 2, k: -0.04 }, cou: 0.12, jambe: 0.2, haut: 0.98, fonte: 0.02,
    peindreT(t) { t.fondu(0, 0.35, '#C67A2C'); for (const x of [0.3, 0.37, 0.43]) t.trait([[x * 0.55, 0.95], [x * 0.95, 0.7], [x, 0.45], [x * 0.9, 0.16]], 0.022, x === 0.37 ? '#C67A2C' : '#F9CE84', { miroir: true }); for (let i = 0; i < 4; i++) t.trait([[-0.2 + i * 0.03, 0.8 + i * 0.045], [0, 0.755 + i * 0.05], [0.2 - i * 0.03, 0.8 + i * 0.045]], 0.02, i % 2 ? '#F9CE84' : '#C67A2C'); },
    yeux: [[0.185, 0.515, 0.095, 0.138]], paupiere: '#C67A2C', bouche: { y: 0.37, l: 0.34, style: 'mince' }, joues: { x: 0.3, y: 0.4, l: 0.13, c: '#EF7A52' },
    bras: { y: 0.62, l: 0.64, r: 0.28, rentre: -0.06, k: 0.02, r1: (s) => [0.29, 0.285, 0.235, 0.225, 0.155, 0.135, 0.06][Math.round(s * 6)], c: (s) => (S(s * TAU * 3 + 2.4) > 0.55 ? ['#C67A2C', '#A85F1E', s] : ['#EFB55C', '#C67A2C', s * 0.9]), batirMain(p, g, s, br) { p.chair.boule(g, '#A85F1E', { p: [0, 0.0, 0], s: [0.065, 0.085, 0.065], br, k: 0.05 }); } }, pattes: { r: 0.12, x: 0.19, c: '#D08A38' },
    batir(p) {
      const V = p.T; p.paire((s) => { p.chair.boule(p.tete, '#EFB55C', { p: [s * 0.3, 0.55, -0.02], s: [0.3, 0.44, 0.4], k: 0.012 }); p.chair.boule(p.tete, '#E8A84E', { p: [s * 0.45, 0.59, -0.02], s: [0.25, 0.37, 0.34], k: 0.012 });
        // arêtes dorées au four, le long de chaque pli : sur le corps, puis en bagues sur les cornes
        for (const [x, a, b, d, y] of [[0.425, 0.4, 0.385, 0.03, 0.545], [0.6, 0.31, 0.29, 0.05, 0.585]]) p.tete.add(p.piece(fuseau(tour(17, (k) => { const h = k * TAU * 1.0625; return [s * (x + d * C(h) * 0.4 - 0.05 * S(h) ** 2), y + a * S(h), -0.02 + b * C(h)]; }), 0.026, 0.026, { seg: 44, cotes: 7 }), (X, Y, Z) => (S(Y * 21 + Z * 9) > 0.3 ? '#A85F1E' : '#C67A2C')));
        const B = p.bras[s < 0 ? 0 : 1]; [[1, 0.272], [2, 0.215], [3, 0.142]].forEach(([i, r]) => B.os[i].add(p.piece(geo.tore(0.12, TAU, 28), (X, Y) => (S(X * 7 + Y * 5) > 0.3 ? '#A85F1E' : '#C67A2C'), { r: [PI / 2 + 0.16, 0, 0], s: r }))); });
      // la pointe du triangle de pâte, repliée sur le front, et des feuillets qui se soulèvent
      p.tete.add(p.piece(nappe(p, 14, 14, (u, v) => { const x = (u - 0.5) * 0.62 * (1 - v) ** 0.75, y = 0.965 - 0.24 * v; return [x, y, V.zNu(x, y) + 0.016 + 0.012 * S(u * PI)]; }), (x, y) => { const v = (0.965 - y) / 0.24; return abs(x) > 0.26 * (1 - v) ** 0.75 || v > 0.9 ? '#A85F1E' : '#F9CE84'; }, {}, 'vinyle2'));
      p.feuillets = [[0.2, 0.93, 0.4], [0.8, 0.94, -0.4], [0.06, 0.86, 0.2], [0.94, 0.84, -0.2], [0.0, 0.97, 0]].map(([u, y, a], i) => { const f = p.groupe(p.tete); f.position.copy(V.P(u, y, 0.0)); f.rotation.y = atan2(f.position.x, f.position.z); const k = p.groupe(f); k.add(p.piece(nappe(p, 8, 6, (s, v) => [(s - 0.5) * 0.2 * (1 - 0.5 * v * v), 0.11 * v, 0.02 + 0.07 * v * v + 0.012 * S(s * 9 + i)]), i % 2 ? '#F9CE84' : '#EFB55C', { r: [0, 0, a * 0.4] }, 'vinyle2')); p.ballant(k, { raideur: 80, amorti: 4, force: 0.8 }); let v = 0; p.anime((t, dt, q) => { v = suis(v, max(0, q.or), dt, 12); k.scale.setScalar(1 + 0.75 * v); f.rotation.x = 0.35 * v * S(t * 30 + i); }); return f; });
      // la noisette de beurre qui fond sur le crâne, béret d'aristocrate
      const b = p.groupe(p.tete, 0.05, 1.01, -0.08); b.rotation.z = -0.14; b.add(p.piece(galette(p, 0.27, 0.05, 0.07, 36), '#FFE98A', { p: [0, 0.01, 0] }, 'mouille'), p.piece(geo.boite(0.16), (x, y) => (y > 0.3 ? '#FFF3B4' : '#FFDF66'), { p: [0, 0.09, 0], s: [0.27, 0.15, 0.23] }, 'mouille')); p.ballant(b, { raideur: 170, amorti: 6, force: 0.25 });
    },
  },
};

// ================= les couleurs =================
const R = (id, nom, c, t = {}, o = {}) => ({ id, nom, c, t, ...o });
const FIXE = (...l) => Object.fromEntries(l.map((c) => [c, c]));
export const ROBES = {
  ramen: [R('laque', 'Laque rouge', '#D8323A'), R('nuit', 'Laque noire et or', '#2B2933', { '#D8323A': '#35323F', '#A81F2C': '#1D1B25', '#F7D9A0': '#F2B93A', ...FIXE('#7A4326', '#F0608C', '#E0912F', '#EFCB7C', '#F8E2A6', '#F4D690', '#FF9F1F', '#FFD27A') }), R('jade', 'Céladon', '#3FA88E', { '#D8323A': '#3FA88E', '#A81F2C': '#25776A', '#F7D9A0': '#F4F0D2', ...FIXE('#7A4326', '#F0608C', '#E0912F', '#EFCB7C', '#F8E2A6', '#F4D690', '#FF9F1F', '#FFD27A', '#6DBB4C', '#A6DB6E') })],
  sushi: [R('saumon', 'Saumon', '#FF8A5C'), R('thon', 'Thon rouge', '#C92F4A', { '#FF8A5C': '#CF3350', '#FFD9BE': '#EE7F8E', ...FIXE('#FFC2CC', '#F8A3B4', '#F3EAD6', '#FFF9EC', '#FFFDF6') }), R('omelette', 'Omelette sucrée', '#FFC93C', { '#FF8A5C': '#FFCB45', '#FFD9BE': '#F0A02A', ...FIXE('#FFC2CC', '#F8A3B4', '#F3EAD6', '#FFF9EC', '#FFFDF6') })],
  spaghetti: [R('bolognaise', 'Bolognaise', '#F2C46A'), R('pesto', 'Pesto', '#7DB447', { '#D8392B': '#5E9E34', '#F2603C': '#A5CF5A', '#7A4326': '#D8392B', '#9A5A34': '#F2664A', '#2F6FC4': '#2F7D4A', ...FIXE('#F5CF7C', '#DDA646', '#FFE7AC', '#F7D584', '#EDBE5E', '#FFE3A0', '#4DAF4F', '#2F7D3C') }), R('seiche', 'Encre de seiche', '#3A3644', { '#F5CF7C': '#4A4656', '#DDA646': '#2B2833', '#FFE7AC': '#6E6880', '#F7D584': '#4A4656', '#EDBE5E': '#363240', '#FFE3A0': '#645E74', '#D8392B': '#F2762E', '#F2603C': '#FFB04A', '#7A4326': '#F08A6A', '#9A5A34': '#FFC2A6', ...FIXE('#FFF4CF', '#2F6FC4') })],
  pizza: [R('margherita', 'Margherita', '#F29A3C'), R('fromages', 'Quatre fromages', '#FFF0C4', { '#FFCB5C': '#FFE9AE', '#E2472E': '#F2C14E', '#FFF3D0': '#FFFDF2', '#FFDE8A': '#FFF3C8', '#FFE09A': '#FFF3C8', '#EE4A36': '#C9D3E6', '#C9291F': '#8FA3C8', '#FFB37A': '#5F7FB8', ...FIXE('#E2A558', '#EBB062', '#B4682C', '#D8924A', '#D98A2E') }), R('potager', 'Pesto du potager', '#9CC850', { '#FFCB5C': '#BBD968', '#E2472E': '#5E9E34', '#FFDE8A': '#E3F0A6', '#FFE09A': '#E3F0A6', '#F0A93A': '#9CC04A', ...FIXE('#E2A558', '#EBB062', '#B4682C', '#D8924A', '#EE4A36', '#C9291F', '#FFB37A', '#FFF3D0') })],
  taco: [R('mais', 'Maïs doré', '#F2B84B'), R('bleu', 'Maïs bleu', '#5B6FA8', { '#F4BC50': '#7186C4', '#DE962F': '#4A5C98', '#FFDC8C': '#A9B8E6', '#EDAE44': '#6578B4', '#E8A83E': '#5B6FA8', '#C98428': '#40508A', '#E09C33': '#5468A4', ...FIXE('#FFD65A', '#FFB02E', '#74401F', '#9C5A32', '#F25A40', '#E8412F', '#C4EC83', '#8FD052') }), R('piment', 'Piment doux', '#D9502E', { '#F4BC50': '#EA6A3E', '#DE962F': '#B53A1E', '#FFDC8C': '#FFB48A', '#EDAE44': '#DE5E36', '#E8A83E': '#D2532E', '#C98428': '#A23A1C', '#E09C33': '#C04A28', ...FIXE('#FFD65A', '#FFB02E', '#74401F', '#9C5A32', '#F25A40', '#E8412F', '#C4EC83', '#8FD052') })],
  hamburger: [R('brioche', 'Pain brioché', '#D9893C'), R('charbon', 'Pain noir', '#3C3841', { '#DE9440': '#45404C', '#F7C982': '#6E6676', '#B8702A': '#2F2B36', ...FIXE('#6B3A20', '#653519', '#8A4F2C', '#FFC22E', '#FFD24A', '#D92F22', '#F2583F', '#A7C95A') }), R('betterave', 'Pain betterave', '#D94F86', { '#DE9440': '#E0608F', '#F7C982': '#FFC0D2', '#B8702A': '#B03A68', ...FIXE('#6B3A20', '#653519', '#8A4F2C', '#FFC22E', '#FFD24A', '#D92F22', '#F2583F', '#A7C95A') })],
  couscous: [R('terre', 'Terre cuite', '#E8B04A'), R('fes', 'Bleu de Fès', '#2C62B0', { '#C2562E': '#2C62B0', '#2C62B0': '#17387A', '#F2B93A': '#8FC0F2', ...FIXE('#F5D28A', '#E9B75C', '#F2C878', '#EDBD62', '#E0B25A', '#F27F26', '#FFB25A', '#A8361F', '#D96A4A', '#FBEFD2', '#B65CA0') }), R('tamegroute', 'Vert de Tamegroute', '#2E8B57', { '#C2562E': '#2E8B57', '#2C62B0': '#16553A', '#F2B93A': '#B9DB6A', ...FIXE('#F5D28A', '#E9B75C', '#F2C878', '#EDBD62', '#E0B25A', '#F27F26', '#FFB25A', '#A8361F', '#D96A4A', '#FBEFD2', '#B65CA0', '#4E9A3C', '#7FC45A') })],
  croissant: [R('beurre', 'Pur beurre', '#E0A050'), R('chocolat', 'Tout chocolat', '#7A4A2E', { '#E8A84E': '#8A5636', '#EFB55C': '#9A6442', '#D08A38': '#6E4028', '#C67A2C': '#54301E', '#A85F1E': '#3E2216', '#F9CE84': '#C08A5E', '#FFE98A': '#F7E3C8', '#FFDF66': '#EBCFA8', '#FFF3B4': '#FFF6E6' }), R('framboise', 'Fourré framboise', '#E5476E', { '#C67A2C': '#D8335E', '#A85F1E': '#B51F48', '#D08A38': '#E8668A', '#F9CE84': '#FFD9A6', '#FFE98A': '#F7638A', '#FFDF66': '#E5476E', '#FFF3B4': '#FF9AB4', ...FIXE('#E8A84E', '#EFB55C') })],
};

// ================= les caractères =================
export const CARACTERES = {
  // Slurp : ça mijote, ça fume, ça aspire
  ramen: {
    voix: { f: 235, w: 'triangle', v: 'uoua', vit: 1.05, chute: -0.1 }, rythme: 5.4,
    repos(t, p) { p.e = 1 + 0.022 * S(t * 2.1); p.px = 0.05 * S(t * 1.05); p.dy = 0.012 * bat(t * 4.2); p.d = [1.25 + 0.06 * S(t * 2.1), 0.45, 0.5, 1.1]; p.g = [0.75, -1.1 + 0.1 * S(t * 2.1), 0.3, 1.05]; },
    pense(t, p, x) { p.or = 1.6; p.px = 0.1 * S(t * 1.6); p.dy = 0.03 * bat(t * 13); p.e = 1 + 0.03 * S(t * 26); p.gx = 0.4; p.gy = 1; p.bouche = floor(t * 1.2) % 3 ? 'plat' : 'oh'; p.d = [1.35, 0.7, 0.6, 1.1]; p.g = vise(x, 0.3, 0.2, 0.8, -1.3, x.brasG); x.une(`b${floor(t / 1.1)}`, true, () => { x.dire('glou'); x.emettre('bulle', 2, { y: x.hauteur * 1.02, z: 0.2, large: 0.35 }); }); },
    repondu(t, p, x) { p.yeux = 'joie'; p.d = [1.25 + 0.35 * max(0, S(t * 9)), 0.45, 0.6, 1.1]; p.g = [...HANCHE]; p.g[3] = 1.2; p.px = 0.08 * S(t * 2.2); x.une('s', t > 0.05, () => { x.dire('tapote'); x.emettre('fumee', 4, { y: x.hauteur * 1.05 }); }); },
    joie(t, p, x) { p.yeux = t < 0.5 ? 'etoile' : 'joie'; p.bouche = 'rire'; p.b = 1.25; p.or = 3; p.px = 0.22 * S(t * 7); p.d = [2.3 + 0.35 * S(t * 14), 0.2, 0.2, 1.25]; p.g = [2.3 - 0.35 * S(t * 14), 0.2, 0.2, 1.2]; for (const [i, a] of [0.1, 0.95, 1.8].entries()) x.une('h' + i, t > a, () => { x.bondir(0.42, 0.55); x.dire(i ? 'glou' : 'content'); x.emettre('fumee', 6, { y: x.hauteur * 1.05, large: 0.4 }); x.emettre('goutte', 4, { y: x.hauteur, force: 1.3 }); }); },
    peine(t, p, x) { p.or = -1; p.yeux = 'triste'; p.bouche = 'triste'; p.e = 0.9; p.pz = 0.16; p.gy = -1; p.gx = 0; p.d = va(BAGUETTES, [0.25, 0.3, 0.1, 1], doux(t / 0.8)); p.g = [0.25, 0.3, 0.1, 1]; p.px = 0.05 * S(t * 1.4); x.une('s', t > 0.3, () => x.dire('soupir')); x.une('l', t > 1.4, () => { x.emettre('larme', 3, { y: x.hauteur * 0.55, z: 0.7 }); x.dire('plouf'); }); },
    gestes: {
      // il se sert lui-même et aspire la nouille jusqu'au bout
      tic: [2.8, (k, p, x) => { const a = cloche(k, 0.12, 0.86), s = doux((k - 0.24) / 0.5); p.d = va(BAGUETTES, [1.1, -1.9, 1.0, 1.35], a * (k < 0.28 ? 1 : 1 - doux((k - 0.28) / 0.1))); p.g = [0.8, -1.4, 0.5, 1.1]; p.ai = k < 0.12 || k > 0.8 ? 0 : 1 - s; if (k > 0.1 && k < 0.8) { p.bouche = 'oh'; p.o = 1 + 0.3 * s; p.yeux = k > 0.3 ? 'ferme' : 'ouvert'; p.e = 1 + 0.08 * s; p.tz = 0.05 * S(k * 70); } if (k >= 0.8) { p.yeux = 'joie'; p.bouche = 'langue'; p.e = 0.96; } x.une('a', k > 0.24, () => x.dire('inspire')); x.une('b', k > 0.42, () => x.dire('lape')); x.une('c', k > 0.8, () => { x.dire('content'); x.def.choc(0.5); x.emettre('goutte', 3, { y: x.hauteur * 0.5, z: 0.7 }); }); }],
      // il touille son propre bouillon, tout le bol tourne
      bis: [2.4, (k, p, x) => { const a = cloche(k); p.d = va(BAGUETTES, [2.55 + 0.2 * S(k * 30), 1.25, 0.25 + 0.2 * C(k * 30), 1.2], a); p.g = va([0.75, -1.1, 0.3, 1.05], HANCHE, a); p.to = 0.35 * S(k * 30) * a; p.px = 0.16 * C(k * 30) * a; p.or = a * 1.4; p.gy = a; p.gx = 0.5 * S(k * 30); p.bouche = k > 0.6 ? 'langue' : 'repos'; x.une('a', k > 0.12, () => x.dire('glou')); x.une('b', k > 0.55, () => { x.dire('glou'); x.emettre('fumee', 4, { y: x.hauteur * 1.05 }); }); }],
      // mains jointes, petite inclinaison, bon appétit
      salut: [1.9, (k, p, x) => { const a = cloche(k, 0.22, 0.76), g = vise(x, 0.05, 0.2, 0.84, -1.3, x.brasG), d = vise(x, 0.05, 0.2, 0.84, -1.3); p.g = va(p.g, g, a); p.d = va(p.d, d, a); p.pz = 0.42 * bosse(k, 0.25, 0.8); p.yeux = a > 0.5 ? 'joie' : 'ouvert'; p.bouche = 'rire'; p.or = a; x.une('s', k > 0.25, () => x.dire('parle', 3)); x.une('f', k > 0.45, () => x.emettre('fumee', 4, { y: x.hauteur * 1.02 })); }],
    },
  },
  // Wasabi : pince-sans-rire, économe, tranchant ; sa tranche lui sert de chapeau
  sushi: {
    voix: { f: 190, w: 'square', v: 'oa', vit: 0.95, chute: -0.3 }, rythme: 6.6,
    repos(t, p) { p.e = 1 + 0.01 * S(t * 1.5); deux(p, [0.32, 0.1, 0.12, 1]); p.ty = 0.12 * S(t * 0.45); p.or = 0.12 * S(t * 0.9); if (S(t * 0.45) > 0.86) p.yeux = 'mi'; },
    pense(t, p, x) { p.yeux = 'mi'; p.bouche = 'plat'; p.g = [0.3, -1.7, 0.85, 1.25]; p.d = vise(x, 0.1, 0.2, 0.7, -1.2); p.gx = S(t * 0.8) > 0 ? 0.9 : -0.9; p.gy = 0.2; p.ty = 0.2 * sign(S(t * 0.8)); p.px = 0.03 * S(t * 0.8); x.une('h', t > 0.8, () => x.dire('grommelle')); },
    repondu(t, p, x) { p.yeux = t < 0.5 ? 'mi' : 'ouvert'; const a = min(1, t / 0.12); p.d = t < 0.5 ? [1.7, 0.1, 1.45, 1.2] : [0.32, 0.1, 0.12, 1]; p.g = [0.32, 0.1, 0.12, 1]; p.e = 1 - 0.18 * (t < 0.5 ? 1 - a : 0); p.tx = 0.12; x.une('c', t > 0.08, () => { x.dire('clac'); x.def.choc(0.6); }); }, // un seul coup, net
    joie(t, p, x) { // la tranche saute, retombe, il reste digne une demi-seconde puis craque
      const c = (t % 0.95) / 0.95; p.ai = bosse(c, 0.12, 0.85) * 1.15; p.yeux = t < 0.55 ? 'mi' : 'joie'; p.bouche = t < 0.55 ? 'plat' : 'rire'; const h = [2.35, 0.25, 0.1, 1.25]; deux(p, va([0.3, 0.1, 0.1, 1], h, doux(t / 0.5))); p.or = 0.5 * S(t * 7); p.ry = t > 1 && t < 1.95 ? doux((t - 1) / 0.95) * TAU : 0;
      for (const [i, a] of [0.1, 1.05, 2.0].entries()) x.une('b' + i, t > a, () => { x.bondir(0.34, 0.55); x.dire(i === 1 ? 'rire' : 'boing', i === 1 ? 0 : 0.7); x.emettre('spore', 6, { y: x.hauteur * 0.7 }); });
    },
    peine(t, p, x) { const a = doux((t - 0.2) / 0.5); p.ai = -a; p.yeux = 'triste'; p.bouche = 'triste'; p.e = 1 - 0.14 * a; p.pz = 0.14 * a; deux(p, [0.14, 0.05, 0.05, 1.05]); p.px = 0.04 * S(t * 1.2); x.une('s', t > 0.25, () => x.dire('froufrou')); x.une('g', t > 1.1, () => x.dire('grommelle')); x.une('l', t > 1.7, () => x.emettre('larme', 2, { y: x.hauteur * 0.45, z: 0.6 })); },
    gestes: {
      // il soulève sa tranche, s'aère le riz, la repose
      tic: [2.4, (k, p, x) => { const a = cloche(k, 0.24, 0.76); p.ai = a; p.g = va(p.g, vise(x, 0.86, 0.68 + 0.34 * a, 0.12, 0.5, x.brasG), a); p.d = va(p.d, vise(x, 0.86, 0.68 + 0.34 * a, 0.12, 0.5), a); p.gy = a; p.gx = 0; p.yeux = k > 0.36 && k < 0.7 ? 'ferme' : 'ouvert'; p.bouche = k > 0.3 && k < 0.7 ? 'oh' : 'plat'; p.e = 1 + 0.06 * a; x.une('f', k > 0.36, () => { x.dire('soupir'); x.emettre('fumee', 3, { y: x.hauteur * 0.95 }); }); x.une('p', k > 0.9, () => { x.dire('pouf'); x.def.choc(0.6); }); }],
      // le coup de sabre du tranchant de la main
      bis: [1.7, (k, p, x) => { const l = doux(k / 0.3), c = doux((k - 0.42) / 0.07), r = 1 - doux((k - 0.72) / 0.28); p.d = va([0.32, 0.1, 0.12, 1], va([2.75, -0.2, 0.2, 1.25], [1.25, 0, 1.35, 1.3], c), l * r); p.g = va([0.32, 0.1, 0.12, 1], [0.6, -1.9, 0.8, 1.2], l * r); p.yeux = k > 0.42 && k < 0.75 ? 'fache' : 'mi'; p.pz = 0.28 * c * r; p.to = -0.3 * l * (1 - c) + 0.3 * c * r; p.bouche = k > 0.42 && k < 0.7 ? 'grimace' : 'plat'; x.une('h', k > 0.42, () => { x.dire('clac'); x.dire('parle', 1); x.def.choc(0.5); x.emettre('eclat', 4, { x: 0.4, y: x.hauteur * 0.5, z: 0.8 }); }); }],
      // inclinaison de quarante-cinq degrés : la tranche glisse, il la rattrape
      salut: [2.1, (k, p, x) => { const a = bosse(k, 0.06, 0.66); p.pz = 0.75 * a; p.ai = -1.1 * bosse(k, 0.2, 0.78); p.yeux = a > 0.4 ? 'ferme' : k > 0.7 ? 'malin' : 'ouvert'; deux(p, [0.12, 0.05, -0.05, 1]); const r = cloche(k, 0.7, 0.9) * (k > 0.55 ? 1 : 0); p.d = va(p.d, vise(x, 0.62, 0.86, 0.6, 0.5), r); p.bouche = k > 0.7 ? 'repos' : 'plat'; x.une('s', k > 0.12, () => x.dire('parle', 2)); x.une('p', k > 0.78, () => x.dire('pouf')); }],
    },
  },
  // Al Dente : longs bras sans os, il s'emberlificote dans tout ce qu'il dit
  spaghetti: {
    voix: { f: 270, w: 'triangle', v: 'iaoa', vit: 1.3, chute: 0.2 }, rythme: 4.8,
    repos(t, p) { p.px = 0.09 * S(t * 1.2); p.to = 0.12 * S(t * 0.8); p.e = 1 + 0.025 * S(t * 2.4); p.g = [0.75 + 0.3 * S(t * 1.6), 1.1 * S(t * 1.6 + 1), 0.15, 1.1]; p.d = [0.75 + 0.3 * S(t * 1.6 + 2), 1.1 * S(t * 1.6 + 3), 0.15, 1.1]; },
    pense(t, p, x) { p.to = 0.7 * S(t * 1.1); p.tz = 0.18 * S(t * 1.1); p.ai = 0.35; p.g = [2.2 + 0.2 * S(t * 3), 1.9 + 0.4 * S(t * 2.2), 0.3, 1.25]; p.d = [0.6, -2.2 + 0.4 * S(t * 2), 0.9, 1.35]; p.gx = S(t * 2.2); p.gy = 0.8 * C(t * 2.2); p.bouche = 'plat'; x.une(`q${floor(t / 2.4)}`, t > 0.6, () => { x.emettre('hein', 1, { y: x.hauteur * 1.12 }); x.dire('parle', 5); }); },
    repondu(t, p, x) { const a = doux(t / 0.35); p.yeux = 'joie'; p.g = va(p.g, vise(x, 0.05, 0.2, 0.74, -1.5, x.brasG), a); p.d = va(p.d, vise(x, 0.02, 0.16, 0.8, -1.5), a); p.to = 0.25 * S(t * 2); p.bouche = 'repos'; x.une('s', t > 0.1, () => x.dire('gloup')); }, // il se noue les bras : c'est fait, c'est fait
    joie(t, p, x) { // toupie sur la fourchette
      const v = doux(t / 0.9), f = t > 2.1; p.ry = t < 2.1 ? TAU * 3 * doux(t / 2.1) : 0; p.ai = f ? 0.4 : 2.2 * v; p.yeux = f ? 'croix' : 'joie'; p.bouche = f ? 'langue' : 'rire'; p.e = f ? 0.93 : 1.08; const o = f ? [0.7 + 0.3 * S(t * 7), 0.9 * S(t * 7), 0, 1.1] : [1.55, 0.35, 0.1, 1.35]; deux(p, o); if (!f) p.dy = 0.12 * S((t / 2.1) * PI); else { p.px = 0.2 * S(t * 6); p.tz = 0.2 * S(t * 6); }
      x.une('t', t > 0.05, () => x.dire('toupie')); x.une('c', t > 0.9, () => { x.dire('wahou'); x.emettre('confetti', 6); }); x.une('p', f, () => { x.def.choc(0.8); x.dire('splotch'); x.emettre('etoile', 5, { y: x.hauteur }); });
    },
    peine(t, p, x) { const a = doux(t / 0.9); p.e = 1 - 0.34 * a; p.yeux = 'triste'; p.bouche = 'triste'; p.gy = -0.8; p.px = 0.12 * S(t * 1.1) * a; p.g = va(p.g, [1.0, 1.25, -0.02, 1.35], a); p.d = va(p.d, [1.0, 1.25, -0.02, 1.35], a); x.une('s', t > 0.15, () => x.dire('splotch')); x.une('g', t > 0.8, () => x.dire('snif')); x.une('l', t > 1.3, () => x.emettre('larme', 3, { y: x.hauteur * 0.45, z: 0.6 })); },
    gestes: {
      // il commence à expliquer avec les mains… et se retrouve ficelé
      tic: [3, (k, p, x) => { const n = doux((k - 0.18) / 0.34), l = doux((k - 0.76) / 0.12), a = n * (1 - l), w = k * 34; p.g = va([1.4 + 0.5 * S(w), 1.3 * S(w * 0.8), 0.5, 1.15], vise(x, 0.03, 1.36, 0.3, 1.1, x.brasG), a); p.d = va([1.4 + 0.5 * C(w), 1.3 * C(w * 0.8), 0.5, 1.15], vise(x, -0.02, 1.26, 0.4, 1.1), a); if (l > 0) deux(p, va(p.g, [1.9, 0.4, 0.1, 1.35], l * (1 - doux((k - 0.9) / 0.1)))); p.to = 0.6 * a; p.bouche = k < 0.4 ? 'parle' : k < 0.76 ? 'grimace' : 'oh'; p.o = k > 0.4 ? 1.2 : 1; p.gx = 0; p.gy = k > 0.4 && k < 0.76 ? 1 : 0.2; if (k > 0.5 && k < 0.76) p.px = 0.12 * S(k * 90); p.e = l > 0 && l < 1 ? 1.18 : 1; x.une('b', k > 0.04, () => x.dire('parle', 7)); x.une('h', k > 0.5, () => { x.dire('oh'); x.emettre('hein', 1, { y: x.hauteur * 1.1 }); }); x.une('z', k > 0.77, () => { x.dire('boing', 0.8); x.def.choc(0.8); }); }],
      // il fait tourner sa fourchette et goûte la bouchée
      bis: [2.3, (k, p, x) => { const a = cloche(k); p.ai = 1.6 * a; p.d = va(p.d, vise(x, 0.5, 1.2, 0.1, 1.2), a); p.g = va(p.g, HANCHE, a); p.gx = a; p.gy = a; p.tz = -0.12 * a; p.yeux = k > 0.72 ? 'joie' : 'malin'; p.bouche = k > 0.6 ? 'langue' : 'repos'; x.une('t', k > 0.14, () => x.dire('toupie')); x.une('m', k > 0.68, () => { x.dire('content'); x.emettre('coeur', 2, { y: x.hauteur }); }); }],
      // un bras interminable qui ondule jusqu'à toi
      salut: [2, (k, p, x) => { const a = cloche(k, 0.2, 0.8); p.d = va(p.d, [2.0 + 0.45 * S(k * 26), 1.5 * S(k * 26 + 1.2), 0.45, 1.75], a); p.g = va(p.g, [0.4, -0.6, 0.3, 1], a); p.px = -0.14 * a; p.yeux = 'joie'; p.bouche = 'rire'; x.une('s', k > 0.12, () => x.dire('parle', 4)); x.une('b', k > 0.3, () => x.dire('boing', 0.6)); }],
    },
  },
  // Margherita : fine, coquette, prête à se carapater ; son fromage la trahit
  pizza: {
    voix: { f: 330, w: 'sine', v: 'iaea', vit: 1.2, chute: 0.15 }, rythme: 5,
    repos(t, p) { p.px = 0.12 * S(t * 1.3); p.to = 0.1 * S(t * 1.3 + 1); p.e = 1 + 0.015 * S(t * 2.6); p.g = [0.7, -1.9, 0.12, 1.15]; p.d = [0.85 + 0.12 * S(t * 1.3), 0.7, 0.1, 1]; p.jg = [0.05, 0, 0.06 * S(t * 1.3), 1]; },
    pense(t, p, x) { p.ai = 0.4 + 0.4 * S(t * 2); p.px = 0.16 * S(t * 0.9); p.d = vise(x, 0.12, 0.6, 0.42, -1.3); p.g = [0.5, -2.1, 0.4, 1.2]; p.gx = 0.8; p.gy = 0.9; p.bouche = 'oh'; p.o = 0.95; x.une(`h${floor(t / 2.6)}`, t > 0.6, () => x.dire('hou')); },
    repondu(t, p, x) { p.yeux = t < 0.8 ? 'malin' : 'joie'; const a = doux(t / 0.25); p.d = va(p.d, [2.5, -0.9, 0.35, 1.05], a * (t < 0.9 ? 1 : 1 - doux((t - 0.9) / 0.3))); p.px = -0.14 * a; p.ty = -0.35 * a; x.une('b', t > 0.25, () => { x.dire('bisou'); x.emettre('coeur', 2, { x: 0.4, y: x.hauteur * 0.9 }); }); }, // le baiser du chef
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.ai = 1.6; const v = floor(t / 0.42) % 2 ? 1 : -1; p.px = 0.34 * v * doux((t % 0.42) / 0.16); p.to = -0.25 * v; p.dy = 0.1 * bat((t / 0.42) * PI); p.g = [2.1 + 0.3 * v, 0.5, 0.15, 1.2]; p.d = [2.1 - 0.3 * v, 0.5, 0.15, 1.2]; p.ry = t > 1.7 && t < 2.5 ? TAU * doux((t - 1.7) / 0.8) : 0; x.une('a', t > 0.05, () => { x.dire('wahou'); x.emettre('petale', 5, { y: x.hauteur }); }); x.une('b', t > 1.7, () => { x.dire('toupie'); x.emettre('etoile', 5); }); x.une('c', t > 2.55, () => { x.bondir(0.4, 0.5); x.dire('rire'); }); },
    peine(t, p, x) { const a = doux(t / 1); p.pz = 0.75 * a; p.yeux = 'triste'; p.bouche = 'triste'; p.ai = 1.8 * a; p.e = 1 - 0.06 * a; p.g = va(p.g, [0.1, 0.05, 0.25, 1.25], a); p.d = va(p.d, [0.1, 0.05, 0.25, 1.25], a); p.px = 0.05 * S(t * 1.3); x.une('s', t > 0.15, () => x.dire('fond')); x.une('g', t > 1.2, () => x.dire('snif')); }, // elle se plie en deux, comme toute part molle
    gestes: {
      // elle tire sur son fromage : il file, il file… et il revient d'un coup
      tic: [2.8, (k, p, x) => { const s = doux(k / 0.16), l = doux((k - 0.2) / 0.42), r = k > 0.68, f = r ? 1 - doux((k - 0.68) / 0.05) : 1; p.d = va(p.d, va(vise(x, 0.24, 0.42, 0.36, -0.9), [1.75, 0.15, 0.35, 1.65], l), s * (r ? 1 - doux((k - 0.76) / 0.2) : 1)); p.or = k > 0.17 && f > 0.03 ? max(0.05, l) * f : 0; p.ai = l * 0.7 * f; p.px = -0.22 * l * f + (r ? 0.3 * S((k - 0.68) * 60) * (1 - k) * 3 : 0); p.gx = 0.9; p.gy = -0.3; p.bouche = r ? 'oh' : l > 0.4 ? 'grimace' : 'repos'; p.o = r ? 1.35 : 1; if (l > 0.7 && !r) p.dx = 0.012 * S(k * 220); x.une('a', k > 0.24, () => x.dire('gloup')); x.une('b', k > 0.68, () => { x.dire('boing', 0.6); x.def.choc(1); x.emettre('goutte', 1, { x: 0.3, y: x.hauteur * 0.4, z: 0.4 }); }); x.une('c', k > 0.8, () => x.dire('rire')); }],
      // quelqu'un approche avec une assiette : elle détale sur place, sur la pointe
      bis: [2.1, (k, p, x) => { const a = cloche(k, 0.12, 0.82), w = k * 95; p.gx = k < 0.2 ? 1 : -0.6; p.ry = -0.7 * a; p.dx = -0.16 * a + 0.02 * S(w); p.px = 0.22 * a; p.dy = 0.035 * bat(w); p.jg = [0.1, -0.5 * max(0, S(w)), 0.75 * S(w) * a, 1]; p.jd = [0.1, -0.5 * max(0, -S(w)), -0.75 * S(w) * a, 1]; p.g = va(p.g, [0.7, -1.2, 0.8 * S(w), 1], a); p.d = va(p.d, [0.7, -1.2, -0.8 * S(w), 1], a); p.o = 1 + 0.3 * a; p.bouche = 'grimace'; p.ai = a; x.une('h', k > 0.05, () => { x.dire('oh'); x.emettre('hop', 1, { y: x.hauteur * 1.05 }); }); x.une('g', k > 0.18, () => x.dire('galop')); x.une('t', k > 0.4, () => x.emettre('goutte', 3, { x: 0.3, y: x.hauteur * 0.85 })); }],
      // révérence sur la pointe
      salut: [1.8, (k, p, x) => { const a = bosse(k, 0.05, 0.95); p.dy = -0.02 * a; p.e = 1 - 0.1 * a; p.px = -0.2 * a; p.tz = 0.12 * a; p.g = va(p.g, [1.45, 0.75, 0.1, 1.1], a); p.d = va(p.d, [2.3 + 0.25 * S(k * 30), 0.35, 0.3, 1.15], a); p.jd = [0.1, -0.2, -0.45 * a, 1]; p.yeux = 'joie'; p.bouche = 'rire'; x.une('s', k > 0.15, () => x.dire('content')); }],
    },
  },
  // Croustille : parle la bouche pleine de lui-même
  taco: {
    voix: { f: 300, w: 'sawtooth', v: 'aoea', vit: 1.45, chute: 0.1, vib: 0.03 }, rythme: 4.2,
    repos(t, p) { p.px = 0.07 * S(t * 2.2); p.dy = 0.02 * bat(t * 2.2); p.e = 1 + 0.02 * S(t * 4.4); p.g = [0.75, 0.6, 0.15, 1]; p.d = [0.75, 0.6, 0.15, 1]; if (S(t * 0.7) > 0.55) { p.bouche = floor(t * 7) % 2 ? 'parle' : 'repos'; p.d = [1.1 + 0.3 * S(t * 7), 0.3, 0.5, 1]; } },
    pense(t, p, x) { p.bouche = floor(t * 5) % 3 === 0 ? 'parle' : 'plat'; p.px = 0.14 * S(t * 1.3); p.gx = S(t * 1.3); p.gy = 0.7; p.g = vise(x, 0.16, 0.18, 0.5, -1.4, x.brasG); p.d = [1.0, -1.6 + 0.3 * S(t * 5), 0.7, 1.1]; x.une(`m${floor(t / 1.7)}`, true, () => { x.dire('chuchote'); x.emettre('frite', 1, { y: x.hauteur * 0.95, force: 0.35 }); }); },
    repondu(t, p, x) { p.yeux = 'joie'; const a = t < 1 ? 1 : 0; p.g = vise(x, 0.12, 0.34, 0.5, -1.2, x.brasG); p.d = vise(x, 0.12, 0.34, 0.5, -1.2); p.bouche = 'grimace'; p.ai = 0.25 * a; p.e = 0.94 + 0.03 * S(t * 20) * a; x.une('s', t > 0.05, () => x.dire('croque')); }, // les deux mains sur la bouche pour ne rien laisser sortir
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.b = 1.3; p.ai = 1.8; p.px = 0.28 * S(t * 9); p.tz = 0.1 * S(t * 9); p.g = [1.9 + 0.7 * S(t * 18), 0.4, 0.2, 1.2]; p.d = [1.9 - 0.7 * S(t * 18), 0.4, 0.2, 1.2]; for (const [i, a] of [0.1, 0.75, 1.4, 2.05].entries()) x.une('b' + i, t > a, () => { x.bondir(0.36, 0.48); x.dire(i % 2 ? 'croustille' : 'rire'); x.emettre('frite', 5, { y: x.hauteur, large: 0.5, force: 1.1 }); x.emettre('confetti', 3, { y: x.hauteur }); }); },
    peine(t, p, x) { const a = doux(t / 0.6); p.px = 0.55 * a; p.yeux = 'triste'; p.bouche = 'triste'; p.e = 1 - 0.08 * a; p.g = [0.3, 0.2, 0.1, 1.1]; p.d = va(p.d, vise(x, 0.72, 0.62, 0.25, 0.8), a); p.gx = 0.8; p.gy = -0.9; x.une('c', t > 0.5, () => { x.dire('croustille'); x.emettre('frite', 4, { x: 0.6, y: x.hauteur * 0.8, force: 0.3 }); }); x.une('s', t > 1.3, () => x.dire('snif')); x.une('d', t > 2, () => { x.dire('croustille'); x.emettre('frite', 2, { x: 0.6, y: x.hauteur * 0.7, force: 0.25 }); }); }, // il penche, tout glisse, il retient ce qu'il peut
    gestes: {
      // il s'emballe, il déborde, il rattrape
      tic: [2.6, (k, p, x) => { const a = cloche(k, 0.1, 0.62), r = bosse(k, 0.58, 0.98); p.bouche = k < 0.6 ? (floor(k * 34) % 2 ? 'parle' : 'rire') : 'oh'; p.ai = 1.5 * a; p.g = va([1.3 + 0.6 * S(k * 44), 0.3, 0.5, 1.1], vise(x, 0.5, 0.98, 0.15, 1.1, x.brasG), r); p.d = va([1.3 - 0.6 * S(k * 44), 0.3, 0.5, 1.1], vise(x, 0.5, 0.98, 0.15, 1.1), r); p.e = 1 + 0.05 * S(k * 60) * a - 0.12 * r; p.gy = r > 0.2 ? 1 : 0; p.o = 1 + 0.25 * r; x.une('a', k > 0.03, () => x.dire('parle', 9)); x.une('b', k > 0.25, () => x.emettre('frite', 3, { y: x.hauteur, large: 0.5, force: 0.8 })); x.une('c', k > 0.45, () => { x.emettre('frite', 3, { y: x.hauteur, large: 0.5, force: 0.9 }); x.dire('croustille'); }); x.une('d', k > 0.62, () => x.dire('oh')); }],
      // il croque dans son propre bord, discrètement
      bis: [2, (k, p, x) => { const a = cloche(k, 0.2, 0.75); p.d = va(p.d, vise(x, 0.14, 0.36, 0.5, -1.2), a); p.gx = k < 0.35 ? -0.9 : k < 0.6 ? 0.9 : 0; p.bouche = k > 0.3 && k < 0.8 ? (floor(k * 26) % 2 ? 'grimace' : 'plat') : 'repos'; p.yeux = k > 0.62 ? 'joie' : 'malin'; p.e = 1 - 0.04 * bat(k * 30) * a; x.une('c', k > 0.3, () => { x.dire('croque'); x.emettre('spore', 4, { y: x.hauteur * 0.45, z: 0.5 }); }); }],
      // il penche la tête pour mieux entendre, main en cornet
      salut: [2.1, (k, p, x) => { const a = cloche(k, 0.2, 0.74); p.px = 0.6 * a; p.d = va(p.d, vise(x, 0.86, 0.72, 0.2, 1.1), a); p.g = va(p.g, HANCHE, a); p.gx = 0.8; p.yeux = k > 0.74 ? 'joie' : 'ouvert'; p.o = 1.1; p.bouche = k > 0.7 ? 'rire' : 'oh'; p.ai = 0.3 * a; x.une('f', k > 0.26, () => { x.emettre('frite', 3, { x: 0.7, y: x.hauteur * 0.75, force: 0.3 }); x.dire('croustille'); }); x.une('s', k > 0.7, () => x.dire('parle', 3)); }],
    },
  },
  // Double Étage : costaud, tendre à l'intérieur ; ses étages dansent chacun de leur côté
  hamburger: {
    voix: { f: 145, w: 'sawtooth', v: 'oa', vit: 0.85, chute: -0.1, grave: true }, rythme: 6,
    repos(t, p) { p.e = 1 + 0.03 * S(t * 1.7); p.g = [0.55, -0.35, 0.2, 1]; p.d = [0.55, -0.35, 0.2, 1]; p.tz = 0.05 * S(t * 0.85); p.ty = 0.1 * S(t * 0.6); p.ai = 0.12; },
    pense(t, p, x) { p.ai = 0.55 + 0.35 * S(t * 1.4); p.or = 0.1 + 0.07 * S(t * 1.4); p.tz = 0.14 * S(t * 1.4); p.gx = -0.7; p.gy = 0.8; p.bouche = 'plat'; p.d = [2.45, -1.4, 0.3, 1.35]; p.g = [1.3, -2.4, 0.15, 1.35]; x.une(`g${floor(t / 2.2)}`, t > 0.5, () => x.dire('gargouille')); }, // il réfléchit étage par étage
    repondu(t, p, x) { const c = t < 0.5 ? S((t / 0.5) * PI) : 0; p.e = 1 - 0.24 * c; p.yeux = 'joie'; p.g = va(p.g, [0.7, -2.0, 0.65, 1.15], doux(t / 0.3)); p.d = va(p.d, [0.7, -2.0, 0.65, 1.15], doux(t / 0.3)); p.tx = 0.08 * S(t * 3); x.une('b', t > 0.1, () => { x.dire('boum'); x.def.choc(0.6); }); }, // tassé, content, mains sur le ventre
    joie(t, p, x) { p.yeux = t < 0.6 ? 'etoile' : 'joie'; p.bouche = 'rire'; p.b = 1.2; p.ai = 2.1; p.or = 0.32 * bat(t * 7.2); p.g = [2.2, 0.35 + 0.3 * S(t * 14), 0.1, 1.2]; p.d = [2.2, 0.35 - 0.3 * S(t * 14), 0.1, 1.2]; p.tz = 0.16 * S(t * 7.2); x.une('h', t > 0.1, () => { x.bondir(0.3, 0.5); x.dire('rire'); }); x.une('i', t > 1.1, () => { x.bondir(0.45, 0.6); x.emettre('coeur', 5, { y: x.hauteur * 0.6 }); }); x.une('j', t > 2.1, () => { x.bondir(0.3, 0.5); x.dire('content'); x.emettre('spore', 8, { y: x.hauteur }); }); },
    peine(t, p, x) { const a = doux(t / 0.8); p.e = 1 - 0.27 * a; p.yeux = 'triste'; p.bouche = 'triste'; p.tx = 0.22 * a; p.ai = 0.3; p.g = va(p.g, [0.2, 0.15, 0.05, 1.05], a); p.d = va(p.d, vise(x, 0.1, 0.36, 0.95, -1.0), a); x.une('s', t > 0.2, () => x.dire('soupir')); x.une('g', t > 1.2, () => x.dire('gargouille')); x.une('l', t > 1.7, () => x.emettre('larme', 3, { y: x.hauteur * 0.6, z: 0.8 })); },
    gestes: {
      // un étage a glissé : il se remet d'aplomb d'un coup de hanche
      tic: [2.3, (k, p, x) => { const a = cloche(k, 0.1, 0.58), h = k > 0.6 && k < 0.72 ? 1 : 0; p.ai = 2 * a; p.gy = -0.9; p.gx = 0.4; p.o = 1.15; p.bouche = a > 0.5 ? 'oh' : 'repos'; p.g = va(p.g, [1.5, 0.2 * S(k * 40), 0.1, 1.05], a); p.d = va(p.d, [1.5, -0.2 * S(k * 40), 0.1, 1.05], a); p.px = 0.3 * h; p.e = h ? 0.86 : 1; if (k > 0.75) { p.yeux = 'joie'; deux(p, va([0.55, -0.35, 0.2, 1], HANCHE, cloche((k - 0.75) * 4, 0.3, 0.7))); } x.une('a', k > 0.1, () => x.dire('froufrou')); x.une('b', k > 0.62, () => { x.dire('boum'); x.def.choc(0.8); }); x.une('c', k > 0.78, () => x.dire('content')); }],
      // ventre qui gargouille : il l'écoute
      bis: [2.2, (k, p, x) => { const a = cloche(k); p.tx = 0.34 * a; p.gy = -1; p.d = va(p.d, vise(x, 0.22, 0.3, 0.94, -0.9), a); p.g = va(p.g, vise(x, 0.22, 0.3, 0.94, -0.9, x.brasG), a); p.ai = 0.8 * a * bat(k * 24); p.bouche = k > 0.6 ? 'rire' : 'oh'; p.yeux = k > 0.6 ? 'joie' : 'ouvert'; x.une('g', k > 0.2, () => x.dire('gargouille')); x.une('r', k > 0.64, () => x.dire('rire')); }],
      // chapeau bas : sous le cornichon, il y a bien un cœur
      salut: [2.8, (k, p, x) => { const a = cloche(k, 0.24, 0.78); p.or = a; p.ai = 0; const y = 0.78 + 0.56 * a; p.g = va(p.g, vise(x, 0.86, y, 0.2, 0.9, x.brasG), min(1, a * 2)); p.d = va(p.d, vise(x, 0.86, y, 0.2, 0.9), min(1, a * 2)); p.yeux = a > 0.6 ? 'joie' : 'ouvert'; p.bouche = 'rire'; p.gy = -0.4; x.une('p', k > 0.14, () => x.dire('pop')); x.une('c', k > 0.36, () => { x.dire('content'); x.emettre('coeur', 4, { y: x.hauteur * 0.62, z: 0.5 }); }); x.une('b', k > 0.95, () => { x.dire('pouf'); x.def.choc(0.6); }); }],
    },
  },
  // Grand Bol : les bras toujours ouverts, la famille d'abord
  couscous: {
    voix: { f: 175, w: 'triangle', v: 'aea', vit: 0.95, chute: 0.05, grave: true }, rythme: 5.6,
    repos(t, p) { p.e = 1 + 0.025 * S(t * 1.6); const o = 0.14 * S(t * 1.6); p.g = [1.15 + o, 0.55, 0.45, 1.05]; p.d = [1.15 + o, 0.55, 0.45, 1.05]; p.tz = 0.05 * S(t * 0.8); p.ty = 0.12 * S(t * 0.5); p.ai = 0.08; },
    pense(t, p, x) { p.tz = 0.12; p.g = vise(x, 0.62, 0.62, 0.72, -0.9, x.brasG); p.d = vise(x, 0.16, 0.48, 0.92, -1.0); p.gx = -0.9; p.gy = -0.7 + 0.2 * S(t); p.bouche = floor(t * 1.4) % 2 ? 'repos' : 'parle'; p.ai = 0.25; x.une(`c${floor(t / 2)}`, true, () => x.dire('chuchote')); }, // il consulte la famille
    repondu(t, p, x) { const a = doux(t / 0.3); p.yeux = 'joie'; p.d = va(p.d, vise(x, 0.12, 0.4, 0.94, -0.9), a); p.g = va(p.g, [0.9, 0.5, 0.4, 1], a); p.ai = t < 1 ? 0.8 : 0.1; p.tx = 0.08; x.une('s', t > 0.1, () => { x.dire('content'); x.emettre('coeur', 2, { y: x.hauteur * 0.6, z: 0.8 }); }); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.b = 1.25; p.ai = 1.5; const o = S(t * 6.5); p.g = [2.0 + 0.35 * o, 0.7, 0.35, 1.25]; p.d = [2.0 - 0.35 * o, 0.7, 0.35, 1.25]; p.px = 0.14 * o; p.tz = -0.12 * o; p.dy = 0.05 * bat(t * 6.5); p.ry = 0.35 * S(t * 3.2); x.une('a', t > 0.05, () => { x.dire('fanfare'); x.emettre('confetti', 8, { y: x.hauteur }); }); x.une('b', t > 1.1, () => { x.bondir(0.3, 0.5); x.dire('rire'); x.emettre('sable', 10, { y: x.hauteur }); }); x.une('c', t > 2.1, () => { x.bondir(0.4, 0.55); x.dire('bravo'); x.emettre('coeur', 4, { y: x.hauteur * 0.7 }); }); },
    peine(t, p, x) { const a = doux(t / 0.8); p.yeux = 'triste'; p.bouche = 'triste'; p.e = 1 - 0.1 * a; p.tx = 0.2 * a; p.ai = -1; p.or = 0.5 * a; p.g = va(p.g, vise(x, 0.5, 0.6, 0.78, -0.8, x.brasG), a); p.d = va(p.d, [0.5, 0.35, 0.15, 1.05], a); p.tz = -0.1 * a; p.gx = -0.6; p.gy = -0.8; x.une('s', t > 0.2, () => x.dire('snif')); x.une('q', t > 1.3, () => x.dire('soupir')); x.une('l', t > 1.7, () => x.emettre('larme', 3, { y: x.hauteur * 0.55, z: 0.75 })); }, // il console d'abord les petits
    gestes: {
      // « viens, viens, assieds-toi »
      tic: [2.4, (k, p, x) => { const a = cloche(k), w = S(k * 26); p.g = va(p.g, [1.35, 0.4 + 1.0 * w, 1.15, 1.15], a); p.d = va(p.d, [1.35, 0.4 + 1.0 * w, 1.15, 1.15], a); p.pz = 0.14 * a; p.tz = 0.1 * S(k * 13) * a; p.bouche = floor(k * 12) % 2 ? 'parle' : 'rire'; p.yeux = k > 0.5 ? 'joie' : 'ouvert'; x.une('s', k > 0.08, () => x.dire('parle', 4)); x.une('r', k > 0.55, () => x.dire('rire')); }],
      // il compte ses petits : un, deux, trois, tout le monde est là
      bis: [2.8, (k, p, x) => { const a = cloche(k, 0.12, 0.86), i = min(2, floor((k - 0.1) / 0.24)); p.d = va(p.d, i < 2 ? vise(x, i ? 0.02 : -0.2, 0.74, 0.98, -0.5) : vise(x, 0.5, 0.78, 0.86, -0.6), a); p.gx = i < 2 ? -0.9 : 0.9; p.gy = -0.8; p.tz = i < 2 ? -0.1 : 0.1; p.ai = 0.9 * a; p.bouche = 'parle'; if (k > 0.8) { p.yeux = 'joie'; p.bouche = 'rire'; } [0, 1, 2].forEach((n) => x.une('n' + n, k > 0.14 + n * 0.24, () => x.dire('pop', n))); x.une('c', k > 0.82, () => x.dire('content')); }],
      // la main sur le cœur, puis les bras grands ouverts
      salut: [2.2, (k, p, x) => { const a = cloche(k, 0.2, 0.5), b = cloche(k, 0.55, 0.9) * (k > 0.4 ? 1 : 0); p.d = va(p.d, vise(x, 0.1, 0.4, 0.94, -0.9), a); p.tx = 0.22 * a; p.yeux = 'joie'; if (b) deux(p, va(p.g, [1.75, 0.5, 0.7, 1.35], b)); p.bouche = 'rire'; p.ai = b; x.une('s', k > 0.12, () => x.dire('parle', 3)); x.une('o', k > 0.55, () => { x.dire('content'); x.emettre('coeur', 3, { y: x.hauteur * 0.7 }); }); }],
    },
  },
  // Beurre-Doux : aristocrate vexé, il perd des miettes à chaque indignation
  croissant: {
    voix: { f: 285, w: 'triangle', v: 'eua', vit: 0.9, chute: -0.25, nez: true }, rythme: 5.8,
    repos(t, p) { p.e = 1 + 0.018 * S(t * 1.4); p.g = [1.02 + 0.06 * S(t * 1.4), -0.95, 0.12, 1.02]; p.d = [1.02 + 0.06 * S(t * 1.4), -0.95, 0.12, 1.02]; p.tz = 0.05 * S(t * 0.7); p.tx = -0.05; if (S(t * 0.5) > 0.7) { p.yeux = 'mi'; p.gx = 0.8; } },
    pense(t, p, x) { p.tx = -0.14; p.gy = 0.9; p.gx = 0.5 * S(t * 0.7); p.yeux = 'mi'; p.bouche = 'plat'; p.d = [0.9, -2.0, 0.75, 1.0]; p.g = [0.8, -1.7, -0.15, 1]; p.px = 0.06 * S(t * 0.9); p.jd = [0.05, 0, 0.12 * max(0, S(t * 7)), 1]; x.une(`f${floor(t / 1.8)}`, t > 0.3, () => { x.dire('grommelle'); x.emettre('spore', 2, { y: x.hauteur * 0.6 }); }); }, // il tapote du pied, on ne presse pas un croissant
    repondu(t, p, x) { const a = doux(t / 0.3); p.ry = -0.5 * a; p.tx = -0.16 * a; p.yeux = 'ferme'; p.bouche = 'repos'; p.d = va(p.d, [1.2, 0.9, 0.3, 1], a); p.g = va(p.g, [0.7, -1.5, 0.05, 1], a); x.une('h', t > 0.1, () => { x.dire('hou'); x.emettre('spore', 3, { y: x.hauteur * 0.8 }); }); },
    joie(t, p, x) { // l'extase feuilletée : il se secoue, tout s'envole
      p.or = 1; p.yeux = t < 0.5 ? 'coeur' : 'joie'; p.bouche = 'rire'; p.to = 0.5 * S(t * 16); p.g = [1.7 + 0.6 * S(t * 8), 0.75, 0.1, 1.05]; p.d = [1.7 + 0.6 * S(t * 8), 0.75, 0.1, 1.05]; p.dy = 0.18 * max(0, S(t * 8)); p.e = 1 + 0.08 * S(t * 16); for (let i = 0; i < 5; i++) x.une('f' + i, t > 0.15 + i * 0.5, () => { x.emettre('spore', 7, { y: x.hauteur * 0.7, large: 0.6, force: 1.6 }); x.dire(i % 2 ? 'croustille' : i ? 'rire' : 'wahou'); });
    },
    peine(t, p, x) { const a = doux(t / 0.8); p.yeux = 'triste'; p.bouche = 'triste'; p.e = 1 - 0.18 * a; p.pz = 0.3 * a; p.g = va(p.g, [0.3, -1.0, 0.65, 0.95], a); p.d = va(p.d, [0.3, -1.0, 0.65, 0.95], a); p.dx = 0.008 * S(t * 60) * a; p.gy = -0.6; x.une('p', t > 0.3, () => { x.dire('fond'); x.emettre('goutte', 3, { y: x.hauteur * 0.9 }); }); x.une('s', t > 1.3, () => x.dire('snif')); x.une('l', t > 1.8, () => x.emettre('larme', 3, { y: x.hauteur * 0.55, z: 0.55 })); }, // détrempé, comme au fond d'une tasse
    gestes: {
      // il se drape dans ses cornes et tourne le dos. On ne lui parle plus.
      tic: [3, (k, p, x) => { const a = cloche(k, 0.16, 0.82), c = bosse(k, 0.5, 0.72); p.ry = -2.1 * a + 0.75 * c; p.g = va(p.g, [0.35, -1.55, 0.8, 1], a); p.d = va(p.d, [0.35, -1.55, 0.95, 1], a); p.tx = -0.18 * a; p.yeux = c > 0.3 ? 'malin' : a > 0.5 ? 'ferme' : 'fache'; p.gx = c > 0.3 ? 1 : 0; p.bouche = 'triste'; p.e = 1 + 0.05 * a; x.une('h', k > 0.06, () => { x.dire('grogne'); x.emettre('spore', 4, { y: x.hauteur * 0.7 }); }); x.une('m', k > 0.52, () => x.dire('grommelle')); }],
      // il époussette ses miettes d'un revers de corne
      bis: [2.2, (k, p, x) => { const a = cloche(k), w = S(k * 40); p.d = va(p.d, [0.75 + 0.35 * w, -1.7, 0.65, 0.95], a); p.g = va(p.g, HANCHE.map((v, i) => (i === 1 ? -1.6 : i === 3 ? 0.95 : v)), a); p.gy = -0.9 * a; p.gx = 0.5; p.tz = 0.06; p.bouche = 'plat'; p.or = 0.35 * a; x.une('a', k > 0.16, () => { x.dire('froufrou'); x.emettre('spore', 4, { x: 0.3, y: x.hauteur * 0.5, z: 0.5, force: 0.5 }); }); x.une('b', k > 0.5, () => { x.dire('froufrou'); x.emettre('spore', 4, { x: 0.3, y: x.hauteur * 0.45, z: 0.5, force: 0.5 }); }); }],
      // il tend le bout d'une corne, à baiser, de préférence
      salut: [2.2, (k, p, x) => { const a = cloche(k, 0.24, 0.74); p.d = va(p.d, [1.45, 0.45, 0.95, 1.15], a); p.g = va(p.g, [0.8, -1.6, -0.1, 1], a); p.tx = -0.14 * a; p.ty = 0.25 * a; p.yeux = k > 0.3 && k < 0.6 ? 'ferme' : 'malin'; p.gx = 0.6; p.bouche = k > 0.66 ? 'repos' : 'plat'; p.px = -0.08 * a; x.une('s', k > 0.16, () => x.dire('parle', 3)); x.une('b', k > 0.55, () => { x.dire('bisou'); x.emettre('coeur', 1, { x: 0.8, y: x.hauteur * 0.7, z: 0.6 }); }); }],
    },
  },
};
