// Les accessoires, modelés d'après les planches A à F, plus quelques nouveautés.
// Aucun n'a de taille fixe : chacun mesure d'abord le personnage (tour de tête, écart des yeux,
// tour de cou…) puis se fabrique à ses mesures. C'est ce qui les fait tomber juste partout.
import { THREE, geo, detail, fuseau, relief, forme, etoile, coeur, eclairForme, toileTexture, maille } from './outils.js';
import { Volume } from './volume.js';
import { habit } from './vetements.js';
import { pieds } from './chaussures.js';

const MARINE = '#171A42', NUIT = '#2A3563', CREME = '#FCE8C6', FRAMBOISE = '#DB2F56', OR = '#FFC233', BLANC = '#FFFFFF', BRUN = '#7E4C2C';
const { sin: S, cos: C, PI, abs, max, min } = Math, TAU = PI * 2;
export const tour = (n, f) => Array.from({ length: n }, (_, i) => f(i / n, i));

// ================= outils de mesure =================
// Tour de tête à la hauteur du chapeau. Renvoie un groupe posé là, et les mesures.
export function coiffe(p, { monte = 0, force = null, souple = 120, incl = 0, tondre = true } = {}) {
  const c = p.c.chapeau, SC = p.c.sousChapeau, V = SC ? new Volume(SC) : p.T, y0 = SC?.y0 || 0, r = (SC ? SC.r : c.r);
  let y = V.yPour(r * V.A); const bas = SC ? 0 : p.fy(p.c.yeux[0][1]) + p.c.yeux[0][3] * 1.25; y = max(y, min(bas, V.H * 0.96));
  if (force) y = V.yPour(min(r, force) * V.A);
  if (tondre && !SC) p.uPeau.uChapeau.value.x = p.corps.position.y + p.tete.position.y + y + monte - 0.02; // sous un chapeau, le poil est aplati
  const R = V.a(y), g = p.groupe(p.tete, 0, y0 + y - (c.bas || 0) + monte, c.z || 0), i = p.groupe(g); g.rotation.x = (c.incl || 0) + incl;
  p.ballant(i, { raideur: souple, amorti: 6, force: 0.28 });
  return { g: i, A: R + 0.028, B: R * V.D + 0.028, toit: V.H - y, m: max(2, min(3.4, V.m)), n: V.n };
}
// Coupole qui contient forcément le dessus du crâne
export function coupole(o, h, off = 0) {
  const H = max(h, o.toit + 0.06), V = new Volume({ A: o.A + off, H: 2 * H, D: (o.B + off) / (o.A + off), m: o.m, n: o.n });
  V.h = H; V.sommet = (u, y, e = 0) => V.P(u, H + y, e).setY(y + e * (y / H)); V.dessus = (e = 0) => { const g = V.peau(H, 2 * H, e, { nu: detail(48, 20), nv: detail(18, 7) }); g.translate(0, -H, 0); return g; };
  return V;
}
export const ourlet = (o, r, off = 0, haut = 1) => { const V = new Volume({ A: o.A, H: 1, D: o.B / o.A, m: 30, n: o.n }); const g = V.anneau(0.5, r, off, { haut }); g.translate(0, -0.5, 0); return g; };
// Bord de chapeau : une couronne plate, ondulée si on veut
export function bord(o, l, { ep = 0.05, onde = () => 0, ang = [0, TAU], avant = () => 1 } = {}) {
  const N = detail(72, 28), M = detail(6, 3), pos = [], idx = [], [a0, a1] = ang;
  for (const f of [1, -1]) for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
    const a = a0 + ((a1 - a0) * i) / N, t = j / M, L = l * avant(a), e = ep * 0.5 * Math.sqrt(max(0.02, 1 - (t * 2 - 1) ** 6)) * f, rx = o.A - 0.05 + (L + 0.05) * t, rz = o.B - 0.05 + (L + 0.05) * t;
    pos.push(S(a) * rx, onde(a, t) + e, C(a) * rz);
    if (i < N && j < M) { const q = (f === 1 ? 0 : (N + 1) * (M + 1)) + i * (M + 1) + j; f === 1 ? idx.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1) : idx.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// Feuille souple découpée, qui épouse le personnage : masque, cravate, ruban…
export function feuille(p, V, parent, { cx = 0, cy, pts, trous = [], couleur, dessiner, off = 0.03, ep = 0.014, lisere = null, res = 512, rond = true }) {
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), m = 0.03, x0 = min(...xs) - m, x1 = max(...xs) + m, y0 = min(...ys) - m, y1 = max(...ys) + m, w = x1 - x0, h = y1 - y0, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const lisse = (l) => (rond ? new THREE.CatmullRomCurve3(l.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'catmullrom', 0.5).getPoints(90).slice(0, -1).map((v) => [v.x, v.y]) : l), P = lisse(pts), T = trous.map(lisse);
  const map = toileTexture(res, Math.round((res * h) / w), (c, W, H) => {
    const t = (l) => { l.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](((x - x0) / w) * W, ((y1 - y) / h) * H)); c.closePath(); };
    c.beginPath(); t(P); T.forEach(t); c.save(); c.clip('evenodd'); c.fillStyle = couleur; c.fillRect(0, 0, W, H); dessiner?.(c, W, H, (x) => ((x - x0) / w) * W, (y) => ((y1 - y) / h) * H); c.restore();
  });
  const g = V.decal(cx + mx, cy + my, w, h, off), mat = p.matMap('f' + p.mats.size, map, { rug: 0.4, double: true }); mat.alphaTest = 0.5; const M = maille(g, mat, { p: g.userData.centre }); parent.add(M);
  if (ep) for (const l of [P, ...T]) {
    const v = l.filter((_, i) => i % (rond ? 2 : 1) === 0).map(([x, y]) => { const X = cx + x, Y = cy + y, n = V.NF(X, Y); return new THREE.Vector3(X, Y, V.z(X, Y)).addScaledVector(n, off - 0.004); });
    parent.add(p.piece(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v, true, 'catmullrom', rond ? 0.5 : 0.05), Math.min(160, v.length * 4), ep, 7, true), lisere || couleur));
  }
  return M;
}
// Petit minois : deux yeux, un sourire, des joues, pour les objets
export function minois(p, g, x, y, z, k = 1, clair = false) {
  const c = clair ? CREME : MARINE;
  for (const s of [-1, 1]) g.add(p.piece(geo.boule(12), c, { p: [x + s * 0.06 * k, y, z], s: [0.022 * k, 0.027 * k, 0.014], ombre: false }), p.piece(geo.boule(10), '#FF8FA6', { p: [x + s * 0.09 * k, y - 0.045 * k, z - 0.004], s: [0.022 * k, 0.013 * k, 0.008], ombre: false }));
  g.add(p.piece(fuseau([[x - 0.026 * k, y - 0.022 * k, z + 0.004], [x, y - 0.042 * k, z + 0.006], [x + 0.026 * k, y - 0.022 * k, z + 0.004]], 0.008 * k, 0.008 * k, { seg: 8, cotes: 6 }), c, { ombre: false }));
}

// ---------- lunettes : une monture par œil, calée hors du visage ----------
export const ROND = () => { const s = new THREE.Shape(); s.absarc(0, 0, 1, 0, TAU); return s; };
export const RECT = (w = 1.12, h = 0.86, r = 0.34) => () => { const s = new THREE.Shape(); s.moveTo(-w + r, h); s.lineTo(w - r, h); s.quadraticCurveTo(w, h, w * 0.98, h - r); s.lineTo(w * 0.9, -h + r); s.quadraticCurveTo(w * 0.84, -h, w * 0.84 - r, -h); s.lineTo(-w * 0.84 + r, -h); s.quadraticCurveTo(-w * 0.84, -h, -w * 0.9, -h + r); s.lineTo(-w * 0.98, h - r); s.quadraticCurveTo(-w, h, -w + r, h); return s; };
export function lunettes(p, { forme: F, monture, verre, matVerre = 'verre', ep = 0.2, k = 1.4, metal = false, pont = 0.03, branches = true, yeux = null, rot = 0, sx = 1 }) {
  const mat = metal ? 'metal' : 'vinyle', V = p.T, res = [];
  for (const o of p.lentilles) {
    if (!o.s && p.lentilles.length > 1) continue; if (yeux && !yeux.includes(o.s)) continue;
    const r = min(max(o.rx, o.ry) * k, o.x ? abs(o.x) * 0.9 : 1), n = V.NF(o.x, o.y).lerp(new THREE.Vector3(0, 0, 1), 0.45).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n), c = new THREE.Vector3(o.x, o.y, V.z(o.x, o.y));
    let av = o.rx * 0.62 + 0.012; // assez loin pour ne toucher ni l'œil ni la joue, sur tout le tour
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, w = new THREE.Vector3(C(a) * r * 1.1, S(a) * r * 1.1, 0).applyQuaternion(q).add(c); if (abs(w.x) < V.a(w.y) * 0.97) av = max(av, (V.z(w.x, w.y) - w.z) / n.z + 0.022); }
    const g = p.groupe(p.tete); g.position.copy(c).addScaledVector(n, av); g.quaternion.copy(q); if (rot) g.rotateZ(rot * o.s); g.scale.x = sx;
    const ext = F(), trou = F(); ext.holes.push(new THREE.Path(trou.getPoints(20).map((v) => v.multiplyScalar(1 - ep)).reverse()));
    g.add(p.piece(relief(ext, 0.14, 0.05), monture, { s: r }, mat)); if (verre) { const vg = p.piece(relief(F(), 0.03, 0), typeof verre === 'function' ? verre(o.s) : verre, { s: r * (1 - ep * 0.7), ombre: false }, matVerre); vg.renderOrder = 4; g.add(vg); if (matVerre !== 'verre') g.add(p.piece(geo.boule(8), BLANC, { p: [-r * 0.32, r * 0.3, 0.02], r: [0, 0, 0.7], s: [r * 0.2, r * 0.07, 0.006], ombre: false }, 'lueur')); }
    res.push({ g, r, o, n, bord: (a, k2 = 1) => { g.updateMatrix(); return new THREE.Vector3(C(a) * r * k2, S(a) * r * k2, 0).applyMatrix4(g.matrix); } });
  }
  const [G, D] = [res.find((x) => x.o.s < 0), res.find((x) => x.o.s > 0)], tige = (l, r) => p.tete.add(p.piece(fuseau(l.map((v) => [v.x, v.y, v.z]), r, r, { seg: 22, cotes: 8 }), monture, {}, mat));
  if (pont && G && D) { const a = G.bord(0.15, 0.92), b = D.bord(PI - 0.15, 0.92), m = a.clone().lerp(b, 0.5); m.z = max(m.z, V.z(0, m.y) + 0.03) + 0.012; m.y += 0.012; tige([a, m, b], pont); }
  if (branches) for (const x of res) if (x.o.s) branche(p, x.bord(x.o.s > 0 ? 0.25 : PI - 0.25, 1), x.o.s, (a) => tige(a, 0.026));
  return res;
}
// La branche part de la monture, suit la tempe et se perd derrière l'oreille.
export function branche(p, dep, s, faire) {
  const V = p.T, y1 = min(dep.y, V.H * 0.66), l = [dep], a = max(0.05, V.a(dep.y)), c = Math.acos(max(-1, min(1, (abs(dep.x) / a) ** (V.n / 2)))), u0 = 0.25 + (Number.isFinite(c) ? c : 0) / TAU;
  const du = max(0.03, min(0.2, u0 - 0.25)); for (let i = 1; i <= 6; i++) { const u = 0.25 + du * 0.72 - (i / 6) * (du * 0.72 + 0.09), y = dep.y + (y1 - dep.y) * min(1, i / 3) - (i > 4 ? (i - 4) * 0.035 : 0), q = V.P(s < 0 ? u : 1 - u, y, 0.04); l.push(q); }
  faire(l);
}
export const sangle = (p, y, c, r, u0, u1, haut = 2.2, off = 0.015) => { const V = p.T, l = tour(28, (k) => V.P(u0 + (u1 - u0) * k * (28 / 27), min(y, V.H * 0.7), off)), g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(l), 60, r, 8); const q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, y + (q.getY(i) - min(y, V.H * 0.7)) * haut); g.computeVertexNormals(); p.tete.add(p.piece(g, c)); };

// ---------- cou ----------
export const yCou = (p) => p.C.H * p.c.cou;
export const devant = (p, dy = 0, off = 0.03, x = 0, ballant = true) => { const y = yCou(p) + dy, g = p.groupe(p.gC, x, y, p.C.z(x, y) + off), i = p.groupe(g); if (ballant) p.ballant(i, { raideur: 60, amorti: 3.6, force: 0.5 }); return i; };
export const bande = (p, h, off, c, mat) => p.gC.add(p.piece(p.C.peau(yCou(p) - h / 2, yCou(p) + h / 2, off, { nu: 56, nv: 4 }), c, {}, mat), p.piece(p.C.anneau(yCou(p) + h / 2, off * 0.75, off * 0.4), c, {}, mat), p.piece(p.C.anneau(yCou(p) - h / 2, off * 0.75, off * 0.4), c, {}, mat));
export const petale = (p, g, n, r, c, coeurC, z = 0.02) => { for (let i = 0; i < n; i++) { const a = (i / n) * TAU; g.add(p.piece(geo.boule(10), c, { p: [C(a) * r * 0.6, z, S(a) * r * 0.6], s: [r * 0.5, r * 0.2, r * 0.42], r: [0, -a, 0] })); } g.add(p.piece(geo.boule(10), coeurC, { p: [0, z + r * 0.16, 0], s: [r * 0.28, r * 0.16, r * 0.28] })); };

// ---------- visage ----------
export const kv = (p) => min(1.25, max(0.72, p.w / 0.68)); // échelle selon la largeur du visage
export const yMous = (p) => p.yb + 0.075 * kv(p) + (p.bec ? -0.09 : 0);
export function moustache(p, c, { y = yMous(p), l = 1, off = 0.035, pointe = true } = {}) {
  const k = kv(p) * l; p.paire((s) => {
    const pts = pointe ? [[0, 0], [0.1, 0.035], [0.21, -0.02], [0.33, -0.015], [0.4, 0.06], [0.36, 0.11]] : [[0, 0], [0.1, 0.03], [0.2, -0.01], [0.27, -0.05]];
    const g = fuseau(pts.map(([x, q]) => [s * x * k, q * k, 0]), 0.045 * k, 0.012, { milieu: (pointe ? 0.072 : 0.06) * k, seg: 26, cotes: 12 }); p.tete.add(p.piece(p.T.plaquer(g, 0, y, off), c));
  });
}
export const aLaBouche = (p, x = 0.07, off = 0.01) => { const g = p.surFace(new THREE.Group(), x * kv(p), p.yb + 0.005, off + (p.bec ? 0.1 : 0), 0.5); return g; };

// ---------- main ----------
export function enMain(p) { const g = new THREE.Group(); g.position.y = -0.1; p.brasD.main.add(g); p.objetMain = g; p.tient = true; return g; }
export const manche = (p, c, l, r = 0.032, y = l / 2 - 0.12, mat) => p.piece(geo.cyl(), c, { p: [0, y, 0], s: [r, l, r] }, mat);

// ---------- aura ----------
export function autour(p) { p.dehors ||= p.groupe(p.objet); return { g: p.dehors, R: p.hauteur * 0.5 + 0.26, y: p.hauteur * 0.52 }; }
// Couronne de petits objets derrière le personnage, en deux cercles qui tournent en sens inverse
export function ronde(p, n, faire, { v = 0.25, ecart = 0.16, z = -0.32, battre = 0.12 } = {}) {
  const { g, R, y } = autour(p);
  [0, 1].forEach((c) => { const t = p.groupe(g, 0, y, z - c * 0.1); for (let i = 0; i < n; i++) { const a = ((i + c * 0.5) / n) * TAU, q = p.groupe(t, C(a) * (R + c * ecart), S(a) * (R + c * ecart), 0); q.rotation.z = a - PI / 2; faire(q, i, c, a); } p.anime((h) => { t.rotation.z = (c ? -1 : 1) * h * v; t.scale.setScalar(1 + battre * 0.4 * S(h * 2.4 + c * 2)); }); });
}

// ================= A. chapeaux =================
const tete = {
  couronne: { nom: 'Couronne', poser(p) {
    const o = coiffe(p), h = max(0.3, o.A * 0.62), N = 96, M = 5, pos = [], idx = [], pic = (a) => { const k = abs((((a / TAU) * 7 + 0.5) % 1) - 0.5) * 2; return h * (1 - 0.56 * k ** 0.8); };
    for (const f of [1, -1]) for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const a = (i / N) * TAU, t = j / M, e = 1 + 0.2 * t, d = f * 0.016; pos.push(S(a) * (o.A * e + d), t * pic(a), C(a) * (o.B * e + d)); if (i < N && j < M) { const q = (f === 1 ? 0 : (N + 1) * (M + 1)) + i * (M + 1) + j; f === 1 ? idx.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2) : idx.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx); g.computeVertexNormals();
    o.g.add(p.piece(g, OR, {}, 'metal'), p.piece(ourlet(o, 0.038, 0.015), '#FFA51F', {}, 'metal'), p.piece(ourlet(o, 0.018, 0.02), '#FFD75E', { p: [0, 0.08, 0] }, 'metal'));
    tour(7, (k, i) => { const a = k * TAU; o.g.add(p.piece(geo.boule(14), i % 2 ? '#FFA51F' : '#FFD75E', { p: [S(a) * o.A * 1.2, h * 1.03, C(a) * o.B * 1.2], s: 0.055 }, 'metal'), p.piece(geo.boule(8), ['#F0509A', '#2D8CF0', '#2EBD6B'][i % 3], { p: [S(a) * (o.A * 1.09 + 0.012), h * 0.42, C(a) * (o.B * 1.09 + 0.012)], s: i ? [0.035, 0.045, 0.035] : [0.05, 0.065, 0.045] })); });
  } },
  casquette: { nom: 'Casquette', poser(p) {
    const o = coiffe(p, { incl: 0.06 }), V = coupole(o, o.A * 0.82), c = '#3F8CF0';
    o.g.add(p.piece(V.dessus(), c), p.piece(ourlet(o, 0.022, 0.0, 1.4), '#2A6FD0'), p.piece(geo.boule(14), '#2A6FD0', { p: [0, V.h, 0], s: [0.06, 0.035, 0.06] }));
    for (let i = 0; i < 6; i++) o.g.add(p.piece(fuseau(tour(9, (k) => { const v = V.sommet(i / 6 + 0.083, V.h * k * 1.1, 0.004); return [v.x, v.y, v.z]; }), 0.009, 0.009, { cotes: 5 }), MARINE, { ombre: false }));
    o.g.add(p.piece(bord(o, max(0.34, o.A * 0.72), { ang: [-1.15, 1.15], avant: (a) => C(a * 1.28) ** 0.6 || 0.02, onde: (a, t) => 0.02 - 0.1 * t * t - 0.12 * a * a * t, ep: 0.055 }), '#2F7BE0'));
  } },
  bonnet: { nom: 'Bonnet à pompon', poser(p) {
    const o = coiffe(p, { souple: 90 }), V = coupole(o, o.A * 0.95, 0.02);
    o.g.add(p.piece(V.dessus(), FRAMBOISE, {}, 'vinyle'), p.piece(ourlet(o, 0.085, 0.045, 1.15), '#C4264B', { p: [0, 0.05, 0] }));
    const n = 24; for (let i = 0; i < n; i++) { const a = (i / n) * TAU; o.g.add(p.piece(geo.capsule(0.03, 0.11), '#E54A6C', { p: [S(a) * (o.A + 0.105), 0.05, C(a) * (o.B + 0.105)] })); if (i % 2) o.g.add(p.piece(fuseau(tour(5, (k) => { const v = V.sommet(i / n, V.h * (0.35 + k * 0.62), 0.006); return [v.x, v.y, v.z]; }), 0.012, 0.012, { cotes: 5 }), '#A81D40', { ombre: false })); }
    const b = p.groupe(o.g, 0, V.h + 0.08, 0); for (let i = 0; i < 16; i++) { const a = i * 2.4, z = 1 - (i / 15) * 2, r = Math.sqrt(1 - z * z); b.add(p.piece(geo.boule(10), i % 3 ? CREME : '#F1D8AE', { p: [C(a) * r * 0.09, z * 0.09, S(a) * r * 0.09], s: 0.075 })); } p.ballant(b, { raideur: 70, amorti: 3, force: 0.6 });
  } },
  sorcier: { nom: 'Chapeau de sorcier', poser(p) {
    const o = coiffe(p, { souple: 70 }), h = max(0.78, o.toit + 0.5), k = o.B / o.A, r = o.A * 0.98, c = '#7A3F8C';
    o.g.add(p.piece(bord(o, max(0.24, o.A * 0.52), { onde: (a, t) => 0.05 * S(a * 3 + 0.6) * t * t - 0.03 * t, ep: 0.05 }), '#6A3480'));
    const m = (t) => r * (1 - t) ** 0.8 * (1 - 0.12 * S(t * PI)) + 0.03, pts = [[0, -0.03, 0], [0.02, h * 0.28, 0], [0.04, h * 0.58, 0.01], [0.13, h * 0.86, 0.02], [0.32, h * 0.95, 0.03], [0.46, h * 0.86, 0.03]], cv = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), g = fuseau(pts, 1, 1, { seg: 34, cotes: 24 }), P = g.attributes.position;
    for (let i = 0; i <= 34; i++) { const t = i / 34, q = cv.getPointAt(t), R = m(t) * (1 + 0.05 * S(t * 26)); for (let j = 0; j <= 24; j++) { const x = i * 25 + j; P.setXYZ(x, q.x + (P.getX(x) - q.x) * R, q.y + (P.getY(x) - q.y) * R, q.z + (P.getZ(x) - q.z) * R * (1 + (k - 1) * (1 - t))); } } g.computeVertexNormals();
    o.g.add(p.piece(g, c), p.piece(ourlet({ ...o, A: o.A * 0.99, B: o.B * 0.99 }, 0.035, 0.0, 1.5), OR, { p: [0, 0.05, 0] }), p.piece(relief(etoile(), 0.25, 0.12), OR, { p: [0.03, h * 0.36, m(0.33) * k + 0.03], r: [-0.28, 0, 0.12], s: r * 0.27 }, 'metal'));
  } },
  beret: { nom: 'Béret', poser(p) {
    const o = coiffe(p, { souple: 90 }), h = max(0.2, o.toit * 0.75 + 0.06), g = p.groupe(o.g, 0.05, 0.05, 0); g.rotation.z = -0.13;
    g.add(p.piece(geo.boule(36), NUIT, { p: [0.05, h * 0.62, -0.02], s: [o.A * 1.3, h * 0.92, o.B * 1.28] }), p.piece(fuseau([[0, 0, 0], [0.01, 0.07, 0], [0.05, 0.12, 0]], 0.03, 0.035), MARINE, { p: [0.04, h * 1.48, 0] })); o.g.add(p.piece(ourlet(o, 0.04, 0.0, 1.5), '#1E2750'));
  } },
  chantier: { nom: 'Casque de chantier', poser(p) {
    const o = coiffe(p, { souple: 200 }), V = coupole(o, o.A * 0.8, 0.02), c = '#FFCB2B';
    o.g.add(p.piece(V.dessus(), c), p.piece(bord(o, 0.11, { ep: 0.06, avant: (a) => 1 + 1.6 * max(0, C(a)) ** 3, onde: (a, t) => -0.05 * t * max(0, C(a)) }), '#F6B40F'));
    for (const x of [-0.24, 0, 0.24]) { const l = tour(15, (k) => { const a = (k * (15 / 14) - 0.5) * 2.7, y = C(a) * V.h, q = Math.sqrt(max(0, 1 - (y / V.h) ** 2)); return [x * o.A * (1 - 0.25 * q), y + 0.012, S(a) * o.B * Math.sqrt(1 - x * x) + 0]; }).filter(([, y]) => y > V.h * 0.22); o.g.add(p.piece(fuseau(l, x ? 0.045 : 0.06, x ? 0.045 : 0.06, { seg: 26 }), '#FFD95C')); }
  } },
  pirate: { nom: 'Chapeau de pirate', poser(p) {
    const o = coiffe(p, { souple: 120 }), V = coupole(o, o.A * 0.6); o.g.add(p.piece(V.dessus(), '#1E2750'));
    const h = max(0.42, o.toit + 0.2), L = o.A * 1.62, haut = (x) => { const t = abs(x) / L; return h * (0.3 + 0.7 * max(0, 1 - (t * 1.45) ** 2.6)) + 0.1 * t; };
    for (const f of [1, -1]) { // deux rabats qui suivent le tour de tête
      const pos = [], idx = [], N = 44, M = 6; for (const e of [1, -1]) for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const x = (i / N - 0.5) * 2 * L, t = j / M, a = min(1.32, abs(x) / (o.A * 1.12)), cx = S(a) * (o.A + 0.05) + (abs(x) > 1.32 * o.A * 1.12 ? abs(x) - 1.32 * o.A * 1.12 : 0), cz = C(a) * (o.B + 0.05); pos.push(Math.sign(x) * cx * (1 + 0.04 * t), -0.05 + t * (haut(x) + 0.05) - 0.03 * (abs(x) / L) ** 2, f * (cz + 0.06 * t + e * 0.022 * (1 - (2 * t - 1) ** 8))); if (i < N && j < M) { const q = (e === 1 ? 0 : (N + 1) * (M + 1)) + i * (M + 1) + j, w = (e === 1) === (f === 1); w ? idx.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2) : idx.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); o.g.add(p.piece(g, NUIT));
      const lis = tour(41, (k) => { const x = (k * (41 / 40) - 0.5) * 2 * L, a = min(1.32, abs(x) / (o.A * 1.12)), cx = S(a) * (o.A + 0.05) + max(0, abs(x) - 1.32 * o.A * 1.12); return [Math.sign(x) * cx * 1.04, haut(x) - 0.03 * (abs(x) / L) ** 2, f * (C(a) * (o.B + 0.05) + 0.06)]; }); o.g.add(p.piece(fuseau(lis, 0.026, 0.026, { seg: 60, cotes: 8 }), '#F4DDB4'));
    }
    const g = p.groupe(o.g, 0, h * 0.52, o.B + 0.12), k = h * 0.3; g.add(p.piece(geo.boule(20), CREME, { p: [0, k * 0.2, 0], s: [k * 0.86, k * 0.76, 0.05] }), p.piece(geo.boite(0.2), CREME, { p: [0, -k * 0.5, 0], s: [k * 0.86, k * 0.5, 0.075] })); for (const s of [-1, 1]) g.add(p.piece(geo.boule(14), MARINE, { p: [s * k * 0.34, k * 0.14, 0.035], s: [k * 0.23, k * 0.26, 0.03] }), p.piece(geo.boite(0.2), MARINE, { p: [s * k * 0.17, -k * 0.62, 0.032], s: [k * 0.06, k * 0.28, 0.02] })); g.add(p.piece(geo.cone(8), MARINE, { p: [0, -k * 0.16, 0.044], s: [k * 0.1, k * 0.18, 0.012] }));
  } },
  viking: { nom: 'Casque viking', poser(p) {
    const o = coiffe(p, { souple: 200 }), V = coupole(o, o.A * 0.86, 0.02), g1 = '#A3ADBF', g2 = '#7C879C';
    o.g.add(p.piece(V.dessus(), g1, {}, 'metal'), p.piece(ourlet(o, 0.05, 0.035, 1.6), g2, { p: [0, 0.03, 0] }, 'metal'));
    const l = tour(17, (k) => { const a = (k * (17 / 16) - 0.5) * PI; return [0, C(a) * (V.h + 0.02), S(a) * (o.B + 0.03)]; }); const arc = p.piece(fuseau(l, 0.075, 0.075, { seg: 30 }), g2, { s: [1, 1, 1] }, 'metal'); o.g.add(arc);
    for (let i = 1; i < 5; i++) { const q = l[8 + i]; o.g.add(p.piece(geo.boule(8), '#E1E6F0', { p: [0, q[1] * 1.0 + 0.05, q[2] + 0.05], s: 0.024 }, 'metal')); }
    tour(14, (k) => { const a = k * TAU; o.g.add(p.piece(geo.boule(8), '#E1E6F0', { p: [S(a) * (o.A + 0.085), 0.03, C(a) * (o.B + 0.085)], s: 0.026 }, 'metal')); });
    p.paire((s) => o.g.add(p.piece(geo.cyl(0.85, 1, 18), g2, { p: [s * (o.A + 0.02), V.h * 0.42, 0], r: [0, 0, -s * 1.05], s: [0.12, 0.13, 0.12] }, 'metal'), p.piece(fuseau([[s * (o.A + 0.05), V.h * 0.45, 0], [s * (o.A + 0.24), V.h * 0.62, 0], [s * (o.A + 0.28), V.h * 0.62 + 0.24, 0], [s * (o.A + 0.17), V.h * 0.62 + 0.42, 0]], 0.1, 0.01, { seg: 20, cotes: 14 }), CREME)));
  } },
  hautdeforme: { nom: 'Haut-de-forme', poser(p) {
    const o = coiffe(p, { souple: 90 }), h = max(o.A * 1.15, o.toit + 0.2, 0.5), k = o.B / o.A, tube = (r0, r1, h0, h1, c) => o.g.add(p.piece(geo.cyl(r1 / r0, 1, 40), c, { p: [0, (h0 + h1) / 2, 0], s: [r0, h1 - h0, r0 * k] }));
    tube(o.A * 1.0, o.A * 1.12, 0, h, NUIT); tube(o.A * 1.03, o.A * 1.05, 0.02, h * 0.27, FRAMBOISE); o.g.add(p.piece(ourlet({ ...o, A: o.A * 1.12, B: o.B * 1.12 }, 0.022), '#3A4880', { p: [0, h, 0] }), p.piece(geo.boule(24), '#1E2750', { p: [0, h, 0], s: [o.A * 1.1, 0.012, o.B * 1.1] }), p.piece(bord(o, max(0.17, o.A * 0.36), { ep: 0.05, onde: (a, t) => 0.12 * t * t * abs(S(a)) ** 2 }), NUIT));
  } },
  // ---- nouveautés ----
  melon: { nom: 'Chapeau melon', poser(p) {
    const o = coiffe(p, { souple: 100 }), V = coupole({ ...o, m: 2.7 }, o.A * 0.92, 0.01); o.g.add(p.piece(V.dessus(), '#23274A'), p.piece(bord(o, max(0.13, o.A * 0.28), { ep: 0.055, onde: (a, t) => 0.11 * t * t * abs(S(a)) ** 1.5 + 0.02 * t }), '#23274A'), p.piece(ourlet(o, 0.045, 0.005, 1.7), '#4A5286', { p: [0, 0.07, 0] }));
  } },
  cornet: { nom: 'Cornet de frites', poser(p) {
    const o = coiffe(p, { souple: 80 }), g = p.groupe(o.g, 0, o.toit - 0.02, 0), h = 0.36, rayes = (x, y, z) => (S(Math.atan2(x, z) * 6) > 0 ? '#E5344E' : '#FFF0D4');
    g.add(p.piece(new THREE.CylinderGeometry(0.27, 0.17, h, 48, 1, true), rayes, { p: [0, h / 2, 0] }, 'vinyle2'), p.piece(geo.cyl(), '#A81F38', { p: [0, h * 0.86, 0], s: [0.25, 0.02, 0.25] }), p.piece(geo.tore(0.07), '#FFF0D4', { p: [0, h, 0], r: [PI / 2, 0, 0], s: 0.27 }), p.piece(geo.cyl(), '#C5224A', { p: [0, 0.01, 0], s: [0.18, 0.03, 0.18] }));
    for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.055 * Math.sqrt(i) * 0.95; g.add(p.piece(geo.boite(0.14), i % 2 ? '#FFC542' : '#F9B82F', { p: [C(a) * r, h + 0.06 + 0.07 * S(i * 5), S(a) * r], s: [0.065, 0.34, 0.065], r: [S(a) * r * 1.6, i, -C(a) * r * 1.6] })); }
    p.paire((s) => o.g.add(p.piece(fuseau([[s * 0.2, o.toit + 0.03, 0.05], [s * (o.A * 0.9), 0.04, 0.06], [s * (o.A + 0.02), -0.16, 0.05]], 0.012, 0.012, { cotes: 6 }), '#FFF0D4')));
  } },
};

// ================= B. lunettes et masques =================
const yeux = {
  rondes: { nom: 'Lunettes rondes', poser: (p) => lunettes(p, { forme: ROND, monture: NUIT, verre: '#D9D6FF', ep: 0.17 }) },
  soleil: { nom: 'Lunettes de soleil', poser: (p) => lunettes(p, { forme: RECT(), monture: NUIT, verre: '#11142F', matVerre: 'mat', k: 1.36, pont: 0.04 }) },
  monocle: { nom: 'Monocle', poser(p) {
    const [m] = lunettes(p, { forme: ROND, monture: OR, verre: '#D5F6EC', ep: 0.17, metal: true, pont: 0, branches: false, yeux: [1] }); if (!m) return;
    const d = m.bord(-0.5, 1.02), n = 9; for (let i = 0; i < n; i++) { const k = i / (n - 1), y = d.y - k * 0.36, x = d.x + 0.05 * S(k * 3), z = p.T.z(min(x, p.T.a(max(0.05, y)) * 0.95), max(0.05, y)) + 0.03; p.tete.add(p.piece(geo.tore(0.32), OR, { p: [x, y, max(z, d.z * (1 - k))], r: [0, i % 2 ? PI / 2 : 0, 0.3], s: [0.02, 0.027, 0.02] }, 'metal')); }
  } },
  heros: { nom: 'Masque de héros', poser(p) {
    const o = p.lentilles.find((l) => l.s > 0) || p.lentilles[0], x = o.x || 0.001, L = min(p.T.a(o.y) * 0.9, x + o.rx * 2.6), h = o.ry * 1.55, ext = [[0, 0.35], [x * 0.55, 0.72], [x * 1.15, 0.98], [L, 1.42], [L * 0.99, 0.5], [x + o.rx * 1.2, -0.72], [x * 0.82, -1.0], [x * 0.35, -0.72], [0, -0.35]].map(([a, b]) => [a, b * h]);
    const oeil = (s) => tour(14, (k) => [s * (x + C(k * TAU) * o.rx * 1.42), S(k * TAU) * o.ry * 1.17]);
    feuille(p, p.T, p.tete, { cy: o.y, pts: [...ext, ...ext.slice(1, -1).reverse().map(([a, b]) => [-a, b])], trous: [oeil(1), oeil(-1)], couleur: FRAMBOISE, lisere: '#B51E45', off: 0.03, ep: 0.016 }); sangle(p, o.y + h * 0.35, '#B51E45', 0.018, 0.72, 1.28);
  } },
  troisd: { nom: 'Lunettes 3D', poser(p) { lunettes(p, { forme: RECT(1.14, 0.84, 0.16), monture: '#FBF0D8', verre: (s) => (s < 0 ? '#E8303F' : '#2F86DE'), ep: 0.24, k: 1.5, pont: 0.055 }); } },
  coeurs: { nom: 'Lunettes cœur', poser: (p) => lunettes(p, { forme: coeur, monture: '#F0609F', verre: '#E3C4F7', ep: 0.24, k: 1.5 }) },
  plongee: { nom: 'Masque de plongée', poser(p) {
    const o = p.lentilles.find((l) => l.s > 0) || p.lentilles[0], x = o.x, V = p.T, L = min(V.a(o.y) * 0.86, x + o.rx * 2.1), h = o.ry * 1.5, off = 0.075, demi = [[0, 0.98], [L * 0.55, 1.0], [L * 0.9, 0.86], [L, 0.3], [L * 0.93, -0.55], [L * 0.62, -1.05], [L * 0.3, -0.95], [L * 0.14, -0.5], [0, -0.38]].map(([a, b]) => [a, b * h]), pts = [...demi, ...demi.slice(1, -1).reverse().map(([a, b]) => [-a, b])];
    const c3 = new THREE.CatmullRomCurve3(pts.map(([a, b]) => { const Y = o.y + b, n = V.NF(a, Y); return new THREE.Vector3(a, Y, V.z(a, Y)).addScaledVector(n, off * 0.62); }), true, 'catmullrom', 0.5);
    p.tete.add(p.piece(new THREE.TubeGeometry(c3, 120, 0.05, 10, true), '#2BB0A8')); const lis = new THREE.CatmullRomCurve3(pts.map(([a, b]) => new THREE.Vector3(a, b, 0)), true, 'catmullrom', 0.5).getPoints(80), w = L * 2, H = h * 2.1;
    const map = toileTexture(256, 128, (c, W, Q) => { c.beginPath(); lis.forEach((v, i) => c[i ? 'lineTo' : 'moveTo']((v.x / w + 0.5) * W, (0.5 - v.y / H) * Q)); c.closePath(); c.fillStyle = 'rgba(205,205,255,.42)'; c.fill(); c.clip(); c.fillStyle = 'rgba(255,255,255,.6)'; for (const q of [0.24, 0.33, 0.7]) { c.beginPath(); c.moveTo(W * q, 0); c.lineTo(W * (q + 0.055), 0); c.lineTo(W * (q - 0.13), Q); c.lineTo(W * (q - 0.185), Q); c.fill(); } });
    const g = V.decal(0, o.y, w, H, off + 0.01), m = maille(g, p.matMap('plongee', map, { trans: true, rug: 0.05 }), { p: g.userData.centre, ombre: false }); m.renderOrder = 5; p.tete.add(m); sangle(p, o.y + h * 0.1, CREME, 0.026, 0.7, 1.3, 2.6);
  } },
  scotch: { nom: 'Lunettes rafistolées', poser(p) { const r = lunettes(p, { forme: RECT(), monture: NUIT, verre: '#F2F6FF', k: 1.36, pont: 0.05 }), [a, b] = [r.find((x) => x.o.s < 0), r.find((x) => x.o.s > 0)]; if (a && b) { const q = a.bord(0.15, 0.92).lerp(b.bord(PI - 0.15, 0.92), 0.5); q.z = max(q.z, p.T.z(0, q.y) + 0.04) + 0.012; p.tete.add(p.piece(geo.boite(0.2), CREME, { p: [q.x, q.y + 0.01, q.z], s: [0.12, 0.13, 0.12], r: [0, 0, 0.12] })); } } },
  etoiles: { nom: 'Lunettes étoile', poser: (p) => lunettes(p, { forme: () => etoile(5, 1.12, 0.62), monture: OR, verre: '#8E7BA8', ep: 0.27, k: 1.6, metal: true }) },
  // ---- nouveautés ----
  hypnose: { nom: 'Lunettes hypnose', poser(p) {
    for (const m of lunettes(p, { forme: ROND, monture: '#2EBD6B', verre: null, ep: 0.17, k: 1.5 })) {
      const map = toileTexture(256, 256, (c) => { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 256, 256); c.strokeStyle = MARINE; c.lineWidth = 15; c.beginPath(); for (let a = 0; a < 25; a += 0.12) { const q = a * 5.2; c.lineTo(128 + C(a) * q, 128 + S(a) * q); } c.stroke(); });
      const d = maille(new THREE.CircleGeometry(m.r * 0.88, 32), p.matMap('hyp' + m.o.s, map, { plat: true }), { ombre: false }); d.userData.libre = true; m.g.add(d); p.anime((t) => { d.rotation.z = -m.o.s * t * 2.4; });
    }
  } },
};

// ================= C. visage =================
const visage = {
  moustache: { nom: 'Moustache', poser: (p) => moustache(p, BRUN) },
  barbe: { nom: 'Barbe', poser(p) {
    const V = p.T, yb = p.yb, k = kv(p), ye = p.fy(p.c.yeux[0][1]), larg = 0.175, d = (u) => abs(u - 0.5), pas = (x) => { const t = max(0, min(1, x)); return t * t * (3 - 2 * t); };
    const h = (u) => yb - 0.075 * k + (min(ye, V.H * 0.62) - yb + 0.02) * pas((d(u) - 0.045) / 0.13), b = (u) => max(0.015, yb - 0.27 * k + (h(u) - yb + 0.27 * k) * pas((d(u) - 0.1) / (larg - 0.1)));
    p.tete.add(p.piece(V.peau((u) => min(b(u), h(u) - 0.001), h, (u, v) => (d(u) > larg ? -0.03 : (0.025 + 0.075 * S(v * PI) ** 0.6 * (1 + 0.22 * S(u * 150 + v * 5))) * Math.sqrt(1 - (d(u) / larg) ** 3) - 0.004), { nu: 120, nv: 14, museau: true }), (x, y, z) => (S(Math.atan2(x, z) * 24 + y * 30) > 0.5 ? '#92603C' : BRUN)));
    for (let i = -4; i <= 4; i++) { const u = 0.5 + i * 0.022, y = b(u) + 0.05, q = V.P(u, y, 0.045), a = abs(i); if (q.z > 0) q.z = max(q.z, V.z(q.x, y, 0.045)); p.tete.add(p.piece(geo.meche(), i % 2 ? '#92603C' : BRUN, { p: [q.x, q.y - 0.02, q.z], r: [PI * 0.96, 0, i * 0.07], s: [0.085 * k, (0.125 - a * 0.013) * k, 0.07] })); }
    moustache(p, '#92603C', { l: 0.86, off: 0.06, pointe: false, y: yMous(p) - 0.01 });
  } },
  clown: { nom: 'Nez de clown', poser(p) { p.nez.visible = false; const y = p.bec ? p.fy(p.c.bouche.y + 0.05) : p.yb + 0.1 * kv(p); p.tete.add(p.piece(geo.boule(28), '#E8284F', { p: [0, y, p.T.z(0, y) + 0.075], s: 0.125 }), p.piece(geo.boule(10), BLANC, { p: [-0.045, y + 0.055, p.T.z(0, y) + 0.172], s: [0.032, 0.02, 0.01], r: [-0.5, -0.3, 0.6], ombre: false }, 'lueur')); if (p.bec) { p.bL = 0.42; p.yb = y - 0.17; p.dessinerBouche('sourire'); p.bec = null; } } },
  vampire: { nom: 'Sourire de vampire', poser(p) { if (p.bec) { p.nez.visible = false; p.bec = null; p.yb = p.fy(p.c.bouche.y); p.bL = 0.6; } p.bL = max(p.bL, 0.58 * kv(p)); p.dessinerBouche('vampire'); } },
  bulle: { nom: 'Bulle de chewing-gum', poser(p) { const g = aLaBouche(p, 0, 0), b = p.piece(geo.boule(30), '#FF9CC6', { p: [0, 0, 0.21], s: 0.21, ombre: false }, 'bulle'), e = p.piece(geo.boule(10), BLANC, { p: [-0.075, 0.09, 0.375], s: [0.045, 0.026, 0.012], r: [-0.4, -0.3, 0.7], ombre: false }, 'lueur'); g.quaternion.identity(); const i = p.groupe(g); b.userData.libre = e.userData.libre = true; i.add(b, e); b.renderOrder = 6; const d = Math.random() * 7; p.anime((t) => { const k = p.calme ? 0.8 : ((t + d) % 7) / 7; i.scale.setScalar(k < 0.86 ? 0.25 + 0.85 * (k / 0.86) ** 0.7 + 0.03 * S(t * 9) : k < 0.89 ? 1.35 : 0.08); }); } },
  pipe: { nom: 'Pipe à bulles', poser(p) { const g = aLaBouche(p, 0.06); g.quaternion.identity(); g.add(p.piece(fuseau([[0, 0, -0.03], [0.1, 0, 0.12], [0.2, -0.06, 0.19], [0.27, -0.14, 0.2]], 0.024, 0.045), '#5D3420'), p.piece(geo.cyl(1, 0.8, 24), '#8A5230', { p: [0.31, -0.06, 0.2], s: [0.085, 0.17, 0.085] }), p.piece(geo.boule(18), '#8A5230', { p: [0.31, -0.14, 0.2], s: [0.075, 0.055, 0.075] }), p.piece(geo.tore(0.22), '#A66A40', { p: [0.31, 0.025, 0.2], r: [PI / 2, 0, 0], s: 0.077 }), p.piece(geo.cyl(), '#3B1F12', { p: [0.31, 0.02, 0.2], s: [0.066, 0.015, 0.066] })); let q = 1; p.anime((t, dt) => { q -= dt; if (q < 0 && !p.calme) { q = 0.5 + Math.random() * 0.8; const w = p.tete.position; p.emettre('bulle', 1, { x: g.position.x + 0.31, y: p.corps.position.y + w.y + g.position.y + 0.1, z: g.position.z + 0.22, large: 0.03 }); } }); } },
  bandana: { nom: 'Bandana', poser(p) {
    const V = p.T, haut = p.yb + 0.13 * kv(p), bas = max(0.03, p.yb - 0.1), pointe = max(0.02, p.yb - 0.36 * kv(p)), d = (u) => abs(u - 0.5);
    const map = toileTexture(512, 256, (c, W, Q) => { c.fillStyle = FRAMBOISE; c.fillRect(0, 0, W, Q); c.fillStyle = '#FFF0D4'; for (let j = 0; j < 9; j++) for (let i = 0; i < 20; i++) { c.beginPath(); c.ellipse(((i + (j % 2) * 0.5) * W) / 20, (j + 0.5) * Q / 9, 5, 5.5, 0, 0, 7); c.fill(); } });
    p.nez.visible = p.bec ? false : p.nez.visible; const m = maille(V.peau((u) => pointe + (bas - pointe) * min(1, d(u) / 0.13), haut, (u, v) => 0.045 + 0.018 * S(v * 9 + d(u) * 30) * (1 - v), { nu: 90, nv: 14, museau: true }), p.matMap('bandana', map, { rug: 0.7, double: true })); p.tete.add(m);
    const g = p.groupe(p.tete, 0, haut - 0.05, -V.a(haut - 0.05) * V.D - 0.06); g.add(p.piece(geo.boule(14), '#B51E45', { s: 0.07 })); p.paire((s) => g.add(p.piece(geo.boule(16), FRAMBOISE, { p: [s * 0.15, s * 0.05 - 0.05, -0.03], s: [0.15, 0.07, 0.035], r: [0, 0, s * 0.4 - 0.3] }))); p.ballant(g, { force: 0.6 });
  } },
  joues: { nom: 'Joues à taches de rousseur', poser(p) { p.joues?.forEach((m) => m.removeFromParent()); const o = p.lentilles.find((l) => l.s > 0), x = min((o?.x || 0.25) * 1.28, p.w * 0.66), y = min(p.yb + 0.1, (o?.y ?? p.yb + 0.3) - (o?.ry ?? 0.1) * 1.15), l = 0.3 * kv(p); p.paire((s) => p.decal(s * x, y, l, l * 0.8, (c, W, H) => { const g = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.42); g.addColorStop(0, 'rgba(255,72,96,.85)'); g.addColorStop(0.55, 'rgba(255,90,110,.6)'); g.addColorStop(1, 'rgba(255,90,110,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#8E3327'; for (const [a, b] of [[0.34, 0.48], [0.5, 0.36], [0.66, 0.48], [0.5, 0.62]]) { c.beginPath(); c.arc(a * W, b * H, W * 0.034, 0, 7); c.fill(); } }, 128, 0.009)); } },
  // ---- nouveauté ----
  pomme: { nom: 'Pomme surréaliste', poser(p) { const y = p.yb + 0.06, g = p.groupe(p.tete, 0, y, p.T.z(0, y) + 0.3); g.add(p.piece(geo.boule(28), (x, Y) => (Y > 0.6 ? '#8FD14A' : '#6CBF35'), { p: [0, 0, 0], s: [0.19, 0.175, 0.19] }), p.piece(fuseau([[0, 0.13, 0], [0.01, 0.2, 0], [0.04, 0.25, 0]], 0.012, 0.016), '#5D3420'), p.piece(geo.boule(14), '#3F8F2E', { p: [0.1, 0.23, 0], s: [0.09, 0.02, 0.05], r: [0, 0, 0.35] }), p.piece(geo.boule(14), '#3F8F2E', { p: [-0.05, 0.22, 0.02], s: [0.07, 0.018, 0.04], r: [0, 0.4, -0.5] })); p.anime((t) => { g.position.y = y + 0.03 * S(t * 1.8); g.rotation.y = 0.4 * S(t * 0.7); }); } },
};

// ================= D. cou et torse =================
const cou = {
  noeud: { nom: 'Nœud papillon', poser(p) { const g = devant(p, 0, 0.05), c = '#D42E55'; p.paire((s) => { g.add(p.piece(fuseau([[s * 0.02, 0, 0], [s * 0.13, 0.01, 0.005], [s * 0.24, 0, -0.02]], 0.045, 0.12, { cotes: 14 }), c, { s: [1, 1, 0.42] }), p.piece(geo.boule(16), c, { p: [s * 0.235, 0, -0.008], s: [0.045, 0.122, 0.052] }), p.piece(geo.boule(8), '#A81D40', { p: [s * 0.1, 0.0, 0.035], s: [0.05, 0.008, 0.012], ombre: false })); }); g.add(p.piece(geo.boite(0.3), '#E8506F', { s: [0.11, 0.13, 0.1] })); } },
  cravate: { nom: 'Cravate', poser(p) {
    const y = yCou(p), L = min(0.5, y - 0.06), map = (c, W, H) => { c.save(); c.translate(W / 2, H / 2); c.rotate(-0.62); c.fillStyle = OR; for (let i = -6; i < 7; i++) c.fillRect(-W * 2, i * W * 0.42, W * 4, W * 0.13); c.restore(); };
    bande(p, 0.035, 0.02, '#2D5FD8'); feuille(p, p.C, p.gC, { cy: y, pts: [[-0.045, -0.02], [0.045, -0.02], [0.095, -L * 0.72], [0, -L], [-0.095, -L * 0.72]], couleur: '#2D5FD8', dessiner: map, off: 0.045, ep: 0.018, lisere: '#2450BC', rond: false, res: 256 }); p.gC.add(p.piece(geo.boite(0.25), '#3B6FE8', { p: [0, y, p.C.z(0, y) + 0.055], s: [0.13, 0.115, 0.09] }));
  } },
  echarpe: { nom: 'Écharpe', poser(p) {
    const y = yCou(p) + 0.02, r = 0.085, v = '#72D2A6', bandes = (x, Y, z) => (S(Math.atan2(x, z) * 9) > 0 ? v : CREME); p.gC.add(p.piece(p.C.anneau(y, r, 0.055, { haut: 1.15 }), bandes)); p.gC.add(p.piece(p.C.anneau((u) => y - 0.05 + 0.03 * S(u * TAU), r * 0.8, 0.075), (x, Y, z) => bandes(x, Y, z) === v ? CREME : v));
    const x = p.C.a(y) * 0.42, L = min(0.42, y - 0.05), g = p.groupe(p.gC, x, y - 0.02, p.C.z(x, y) + 0.12), l = p.C.z(x, max(0.05, y - L)) - p.C.z(x, y); g.add(p.piece(fuseau([[0, 0, 0], [0.02, -L * 0.5, 0.03 + max(0, l * 0.6)], [0.02, -L, max(0, l) + 0.02]], 0.1, 0.1, { cotes: 14, seg: 24 }), (X, Y) => (S(Y * 42) > 0 ? CREME : v), { s: [1, 1, 0.45] })); for (let i = 0; i < 4; i++) g.add(p.piece(geo.capsule(0.017, 0.07), v, { p: [-0.05 + i * 0.047, -L - 0.04, (max(0, l) + 0.02) * 0.45] })); p.ballant(g, { raideur: 45, amorti: 3, force: 0.9 });
  } },
  perles: { nom: 'Collier de perles', poser(p) { const V = p.C, n = Math.round((V.a(yCou(p)) * TAU) / 0.115); tour(n, (u, i) => { const y = yCou(p) - 0.1 * max(0, C((u - 0.5) * PI * 2.2)); p.dresser(p.piece(geo.boule(16), i % 2 ? '#FFF6E6' : '#FBE9CF', { s: 0.058 }), V, u, max(0.05, y), 0.035, p.gC); }); } },
  medaille: { nom: 'Médaille', poser(p) {
    const bas = !p.c.tronc && yCou(p) < 0.42, V = p.C, y = yCou(p) + (bas ? 0.08 : 0), L = max(0.13, min(0.3, y - 0.2));
    p.paire((s) => { for (const [o, c, r] of [[-0.032, '#2D5FD8', 0.022], [0, '#E8384F', 0.022], [0.032, '#2D5FD8', 0.022]]) p.gC.add(p.piece(fuseau(tour(8, (k) => { const q = k * (8 / 7), x = s * ((1 - q) * min(V.a(y) * 0.62, 0.1 + L) + 0.012) + o, Y = y + 0.05 - q * L; return [x, Y, V.z(x, Y) + 0.022]; }), r, r, { cotes: 8, seg: 16 }), c)); });
    const g = p.groupe(p.gC, 0, y - L + 0.03, V.z(0, max(0.05, y - L - 0.1)) + 0.035), k = 0.14; g.add(p.piece(geo.cyl(1, 1, 36), '#F2A81D', { p: [0, -k, 0], r: [PI / 2, 0, 0], s: [k, 0.05, k] }, 'metal'), p.piece(geo.tore(0.1), OR, { p: [0, -k, 0.02], s: k * 0.92 }, 'metal'), p.piece(relief(etoile(), 0.18, 0.08), '#FFE07A', { p: [0, -k, 0.032], s: k * 0.52 }, 'metal'), p.piece(geo.boite(0.3), OR, { p: [0, 0, 0], s: [0.1, 0.035, 0.035] }, 'metal')); p.ballant(g, { raideur: 60, amorti: 3.4, force: 0.6 });
  } },
  fleurs: { nom: 'Collier de fleurs', poser(p) { const V = p.C, cs = ['#F2559B', '#FF8A3D', '#FFCB3D'], n = max(9, Math.round((V.a(yCou(p)) * TAU) / 0.17)); tour(n, (u, i) => { const g = new THREE.Group(); p.dresser(g, V, u, max(0.06, yCou(p) - 0.07 * max(0, C((u - 0.5) * PI * 2))), 0.035, p.gC); g.rotateY(i); petale(p, g, 5, 0.105, cs[i % 3], i % 3 === 2 ? '#FF8A3D' : '#FFE07A'); }); } },
  eclair: { nom: 'Ras-du-cou éclair', poser(p) { bande(p, 0.075, 0.024, NUIT); const g = devant(p, -0.03, 0.05); g.add(p.piece(geo.capsule(0.018, 0.05), OR, { p: [0, 0, 0] }, 'metal'), p.piece(relief(eclairForme(), 0.3, 0.12), OR, { p: [0, -0.15, 0], s: 0.105 }, 'metal')); } },
  pointes: { nom: 'Collier à pointes', poser(p) { bande(p, 0.11, 0.035, NUIT); tour(14, (u) => p.dresser(p.piece(geo.cone(12), '#D5DBE8', { s: [0.036, 0.13, 0.036] }, 'metal'), p.C, u + 0.5, yCou(p), 0.1, p.gC)); } },
  marin: { nom: 'Col marin', poser(p) {
    const V = p.C, y = yCou(p) + 0.06, L = min(0.26, y - 0.08), d = (u) => abs(u - 0.5), haut = (u) => (d(u) < 0.13 ? y - (L * 0.72) * (1 - d(u) / 0.13) : y), bas = (u) => { const q = d(u); return q < 0.05 ? haut(u) - 0.02 - 0.12 * (q / 0.05) : y - L + (q > 0.2 && q < 0.3 ? 0.03 : 0); };
    p.gC.add(p.piece(V.peau(bas, haut, 0.035, { nu: 110, nv: 10 }), BLANC, {}, 'vinyle2'), p.piece(V.anneau(haut, 0.02, 0.03), BLANC)); for (const [e, r] of [[0.0, 0.02], [0.06, 0.013]]) p.gC.add(p.piece(V.anneau((u) => min(haut(u) - 0.01, bas(u) + e), r, 0.04), '#2D5FD8', { ombre: false }));
    const g = devant(p, 0.06 - L * 0.75, 0.06); g.add(p.piece(geo.boule(16), NUIT, { s: [0.06, 0.055, 0.045] })); p.paire((s) => g.add(p.piece(geo.boule(16), NUIT, { p: [s * 0.075, -0.09, -0.005], s: [0.055, 0.1, 0.03], r: [0, 0, s * 0.6] })));
  } },
  // ---- nouveautés ----
  gaufrettes: { nom: 'Collier de gaufres', poser(p) { const V = p.C, n = max(7, Math.round((V.a(yCou(p)) * TAU) / 0.24)); tour(n, (u, i) => { const g = new THREE.Group(); p.dresser(g, V, u + 0.5, max(0.08, yCou(p) - 0.06 * max(0, C(u * TAU))), 0.04, p.gC); g.rotateY(i % 2 ? 0.25 : -0.2); g.add(p.piece(geo.brique(0.2), '#D97D1F', { s: [0.15, 0.04, 0.17] })); for (let a = -1; a <= 1; a++) g.add(p.piece(geo.brique(0.3), '#F9A13C', { p: [a * 0.056, 0.018, 0], s: [0.026, 0.035, 0.175] }), p.piece(geo.brique(0.3), '#F9A13C', { p: [0, 0.018, a * 0.064], s: [0.155, 0.035, 0.026] })); }); p.gC.add(p.piece(V.anneau((u) => max(0.08, yCou(p) - 0.06 * max(0, C((u - 0.5) * TAU))), 0.012, 0.02), FRAMBOISE)); } },
};

// ================= E. objets tenus =================
const main = {
  // Une grande sucette tenue par son bâton : la spirale regarde devant, le poing serre le bas du bâton
  sucette: { nom: 'Sucette', poser(p) {
    const g = enMain(p), k = 0.2, map = toileTexture(256, 256, (c) => { c.translate(128, 128); for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#FFF0DA' : '#F46FA8'; c.beginPath(); c.moveTo(0, 0); for (let r = 0; r <= 130; r += 6) { const t = (i / 12) * TAU + r * 0.02; c.lineTo(C(t) * r, S(t) * r); } for (let r = 130; r >= 0; r -= 6) { const t = ((i + 1.04) / 12) * TAU + r * 0.02; c.lineTo(C(t) * r, S(t) * r); } c.fill(); } }), mf = p.matMap('sucette', map, { rug: 0.12 });
    g.add(manche(p, '#FFF3DC', 0.56, 0.02, 0.13)); const d = p.groupe(g, 0, 0.55, 0); d.add(p.piece(geo.boule(30), '#F46FA8', { s: [k, k, 0.06] })); for (const s of [1, -1]) d.add(maille(new THREE.CircleGeometry(k * 0.93, 36), mf, { p: [0, 0, s * 0.056], r: [0, s > 0 ? 0 : PI, 0], ombre: false }));
    p.paire((s) => g.add(p.piece(geo.cone(10), '#6FD3E8', { p: [s * 0.045, 0.335, 0.012], r: [0, 0, s * PI / 2], s: [0.036, 0.075, 0.022] }))); g.add(p.piece(geo.boule(10), '#3FA9C6', { p: [0, 0.335, 0.018], s: 0.02 })); d.rotation.y = -0.12;
  } },
  trophee: { nom: 'Trophée', poser(p) { const g = enMain(p), q = [[0, 0.0], [0.13, 0.02], [0.15, 0.06], [0.06, 0.1], [0.05, 0.16], [0.1, 0.22], [0.2, 0.34], [0.23, 0.5], [0.235, 0.6], [0.21, 0.6], [0.19, 0.48], [0.1, 0.36], [0, 0.34]].map(([x, y]) => new THREE.Vector2(x, y)); g.add(p.piece(new THREE.LatheGeometry(new THREE.SplineCurve(q).getPoints(40), 32), '#FFB01F', { p: [0, 0.03, 0] }, 'metal'), p.piece(geo.boite(0.14), NUIT, { p: [0, -0.01, 0], s: [0.3, 0.1, 0.3] })); p.paire((s) => g.add(p.piece(fuseau([[s * 0.2, 0.56, 0], [s * 0.34, 0.58, 0], [s * 0.34, 0.42, 0], [s * 0.18, 0.34, 0]], 0.026, 0.026, { cotes: 9 }), OR, {}, 'metal'))); minois(p, g, 0, 0.5, 0.215, 1.15); } },
  micro: { nom: 'Micro', poser(p) { const g = enMain(p); g.add(p.piece(geo.cyl(1.25, 0.9, 20), NUIT, { p: [0, 0.1, 0], s: [0.062, 0.42, 0.062] }), p.piece(geo.boule(24), (x, y, z) => (S(y * 24 + Math.atan2(x, z) * 10) * S(y * 24 - Math.atan2(x, z) * 10) > 0.15 ? '#8D97AA' : '#C4CCDA'), { p: [0, 0.44, 0], s: 0.165 }, 'metal'), p.piece(geo.tore(0.16), '#DDE3EE', { p: [0, 0.42, 0], r: [PI / 2, 0, 0], s: 0.162 }, 'metal'), p.piece(geo.boule(10), '#2EBD6B', { p: [0, 0.18, 0.066], s: [0.018, 0.026, 0.012] }), p.piece(geo.boule(10), '#E8384F', { p: [0, 0.12, 0.062], s: [0.018, 0.018, 0.012] })); minois(p, g, 0, 0.5, 0.155, 0.95); } },
  baguette: { nom: 'Baguette magique', poser(p) { const g = enMain(p); g.add(manche(p, NUIT, 0.6, 0.032)); const e = p.groupe(g, 0, 0.58, 0); e.add(p.piece(relief(etoile(5, 1, 0.56), 0.32, 0.16), OR, { s: 0.19 })); minois(p, e, 0, 0.01, 0.065, 0.85); let q = 1; p.anime((t, dt) => { e.rotation.z = 0.2 * S(t * 3); q -= dt; if (q < 0 && !p.calme) { q = 1.4 + Math.random() * 2; const w = p.objet.worldToLocal(e.getWorldPosition(new THREE.Vector3())); p.emettre('eclat', 3, { x: w.x, y: w.y, z: w.z, force: 0.6, large: 0.12 }); } }); } },
  livre: { nom: 'Livre', poser(p) { const g = enMain(p), b = p.groupe(g, 0, 0.2, 0); b.rotation.y = -0.25; b.add(p.piece(geo.boite(0.06), '#8A4A84', { s: [0.42, 0.52, 0.15] }), p.piece(geo.boite(0.04), '#FFF3DC', { p: [0.025, 0, 0], s: [0.42, 0.47, 0.105] }), p.piece(geo.capsule(0.075, 0.38), '#6F3869', { p: [-0.2, 0, 0], s: [0.55, 1, 1] }), p.piece(relief(etoile(), 0.2, 0.1), '#D3A3CF', { p: [0.02, 0.13, 0.075], s: 0.07 })); minois(p, b, 0.02, -0.05, 0.08, 1.2); } },
  tasse: { nom: 'Tasse fumante', poser(p) { const g = enMain(p); g.add(p.piece(geo.cyl(1, 0.94, 30), '#FFF3DC', { p: [0, 0.16, 0], s: [0.175, 0.34, 0.175] }), p.piece(geo.tore(0.1), '#FFF9EC', { p: [0, 0.33, 0], r: [PI / 2, 0, 0], s: 0.165 }), p.piece(geo.cyl(), '#5D3420', { p: [0, 0.325, 0], s: [0.155, 0.02, 0.155] }), p.piece(geo.tore(0.24), '#FFF3DC', { p: [0.19, 0.16, 0], s: [0.085, 0.1, 0.085] })); minois(p, g, 0, 0.18, 0.17, 1.15); const v = p.paire((s) => { const m = p.piece(fuseau([[0, 0, 0], [0.03, 0.07, 0], [-0.03, 0.14, 0], [0.02, 0.21, 0]], 0.016, 0.006, { cotes: 7 }), '#F3F5FF', { p: [s * 0.05, 0.38, 0], ombre: false }, 'lueur'); m.userData.libre = true; g.add(m); return m; }); p.anime((t) => v.forEach((m, i) => { m.scale.set(1 + 0.6 * S(t * 3 + i * 2), 0.8 + 0.35 * S(t * 2 + i * 2), 1); m.position.y = 0.38 + 0.03 * S(t * 2.4 + i); })); } },
  ballon: { nom: 'Ballon', poser(p) {
    const g = enMain(p), r = 0.25, ph = (1 + Math.sqrt(5)) / 2, som = []; for (const a of [-1, 1]) for (const b of [-ph, ph]) som.push([0, a, b], [a, b, 0], [b, 0, a]); const V = som.map((q) => new THREE.Vector3(...q).normalize()), b = p.groupe(g, 0, r - 0.02, 0);
    b.add(p.piece(new THREE.IcosahedronGeometry(1, 12), (x, y, z) => { const v = new THREE.Vector3(x, y, z).normalize(); let m = 0, k = 0; V.forEach((s, i) => { const d = s.dot(v); if (d > m) { m = d; k = i; } }); void k; return m > 0.925 ? MARINE : '#FFF6E6'; }, { s: r })); for (const s of V) { const c = new THREE.Vector3(...s.toArray()); V.filter((o) => o !== s && o.distanceTo(c) < 1.1).forEach((o) => { if (s.x + s.y * 2 + s.z * 3 < o.x + o.y * 2 + o.z * 3) return; const a = s.clone().lerp(o, 0.33).normalize(), e = s.clone().lerp(o, 0.67).normalize(), m = a.clone().lerp(e, 0.5).normalize(); b.add(p.piece(fuseau([a, m, e].map((q) => q.multiplyScalar(r * 1.0).toArray()), 0.007, 0.007, { seg: 4, cotes: 5 }), MARINE, { ombre: false })); }); }
    p.anime((t, dt) => { b.rotation.y += dt * 1.4; b.position.y = r - 0.02 + 0.09 * abs(S(t * 3.2)); });
  } },
  drapeau: { nom: 'Drapeau à damier', poser(p) { const g = enMain(p); g.add(manche(p, '#C98544', 0.95, 0.028)); const N = 24, M = 12, W = 0.52, H = 0.36, geoD = new THREE.PlaneGeometry(W, H, N, M); geoD.translate(W / 2 + 0.02, 0.62, 0); const map = toileTexture(256, 176, (c, w, h) => { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { c.fillStyle = (i + j) % 2 ? '#FFF6E6' : MARINE; c.fillRect((i * w) / 6, (j * h) / 4, w / 6 + 1, h / 4 + 1); } }), m = maille(geoD, p.matMap('damier', map, { rug: 0.6, double: true })); m.userData.libre = true; g.add(m); const q = geoD.attributes.position, z0 = Float32Array.from(q.array); p.anime((t) => { for (let i = 0; i < q.count; i++) { const x = z0[i * 3]; q.setZ(i, 0.07 * (x / W) * S(x * 11 - t * 7)); q.setY(i, z0[i * 3 + 1] + 0.03 * (x / W) * S(x * 8 - t * 5)); } q.needsUpdate = true; geoD.computeVertexNormals(); }); } },
  parapluie: { nom: 'Parapluie', poser(p) { const g = enMain(p), h = 0.98; g.add(p.piece(geo.cyl(), '#AEB7C8', { p: [0, 0.42, 0], s: [0.02, 0.95, 0.02] }, 'metal'), p.piece(fuseau([[0, 0.06, 0], [0, -0.12, 0], [-0.05, -0.19, 0], [-0.11, -0.15, 0]], 0.032, 0.032), NUIT), p.piece(geo.cone(12), NUIT, { p: [0, h + 0.05, 0], s: [0.03, 0.12, 0.03] })); const n = 8, N = 64, M = 10, pos = [], idx = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const a = (i / N) * TAU, t = j / M, f = abs(C((a * n) / 2)), r = 0.52 * S(t * 1.35) / S(1.35) * (1 - 0.07 * t * (1 - f)); pos.push(S(a) * r, h - 0.36 * (1 - C(t * 1.35)) / (1 - C(1.35)) + 0.04 * t * t * (1 - f), C(a) * r); if (i < N && j < M) { const q = i * (M + 1) + j; idx.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1); } } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); G.setIndex(idx); G.computeVertexNormals(); const d = p.groupe(g); d.add(p.piece(G, (x, y, z) => (Math.floor((Math.atan2(x, z) / TAU) * 8 + 8.5) % 2 ? '#DB2F56' : '#C4264B'), {}, 'vinyle2')); p.anime((t) => { d.rotation.y = 0.5 * S(t * 0.8); }); minois(p, g, 0, h - 0.17, 0.43, 1.2); } },
  glace: { nom: 'Glace deux boules', poser(p) { const g = enMain(p); g.add(p.piece(geo.cone(28), (x, y, z) => (abs(S(Math.atan2(x, z) * 5 + y * 9)) < 0.22 || abs(S(Math.atan2(x, z) * 5 - y * 9)) < 0.22 ? '#C98544' : '#EDB26B'), { p: [0, 0.13, 0], r: [PI, 0, 0], s: [0.15, 0.44, 0.15] })); [['#7FDDB0', 0.42, 0.175], ['#F46FA8', 0.67, 0.155]].forEach(([c, y, r]) => { g.add(p.piece(geo.boule(24), c, { p: [0, y, 0], s: r })); tour(11, (k, i) => g.add(p.piece(geo.boule(10), c, { p: [S(k * TAU) * r * 0.92, y - r * 0.5 - 0.015 * (i % 2), C(k * TAU) * r * 0.92], s: 0.045 }))); minois(p, g, 0, y + 0.03, r * 0.98, 0.85); }); for (let i = 0; i < 7; i++) { const a = i * 2.1; g.add(p.piece(geo.capsule(0.008, 0.03), ['#7A3F8C', '#FFE07A', '#2EBD6B'][i % 3], { p: [S(a) * 0.09, 0.795 - (i % 3) * 0.02, C(a) * 0.09], r: [a, a, 0], ombre: false })); } } },
  // ---- nouveautés ----
  casserole: { nom: 'Casserole de moules', poser(p) { const g = enMain(p), b = p.groupe(g, 0, 0.14, 0); b.add(p.piece(new THREE.CylinderGeometry(0.25, 0.23, 0.26, 32, 1, true), '#2F6FD8', {}, 'vinyle2'), p.piece(geo.cyl(), '#204E9E', { p: [0, -0.12, 0], s: [0.23, 0.03, 0.23] }), p.piece(geo.tore(0.07), '#F4F7FF', { p: [0, 0.13, 0], r: [PI / 2, 0, 0], s: 0.25 })); p.paire((s) => b.add(p.piece(geo.tore(0.22), '#204E9E', { p: [s * 0.27, 0.05, 0], r: [PI / 2, 0, 0], s: [0.07, 0.09, 0.09] }))); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.055 * Math.sqrt(i); b.add(p.piece(geo.boule(14), i % 3 ? '#232A57' : '#33407C', { p: [C(a) * r, 0.14 + 0.045 * S(i * 3), S(a) * r], s: [0.055, 0.045, 0.1], r: [0.5 * S(i), a, 0.5 * C(i * 2)] })); if (i % 3 === 1) b.add(p.piece(geo.boule(10), '#FF9A4A', { p: [C(a) * r, 0.18 + 0.045 * S(i * 3), S(a) * r], s: [0.035, 0.025, 0.06], r: [0, a, 0] })); } minois(p, b, 0, 0.02, 0.245, 1.25, true); } },
  poulet: { nom: 'Poulet en plastique', poser(p) { const g = enMain(p), j = '#FFD04A'; g.add(p.piece(fuseau([[0, -0.1, 0], [0.02, 0.14, 0], [-0.02, 0.36, 0], [0.04, 0.6, 0], [0.12, 0.74, 0]], 0.045, 0.06, { milieu: 0.15, cotes: 14 }), j), p.piece(geo.boule(18), j, { p: [0.12, 0.78, 0], s: 0.1 }), p.piece(geo.cone(12), '#FF8A3D', { p: [0.24, 0.78, 0], r: [0, 0, -PI / 2], s: [0.042, 0.13, 0.042] })); [-1, 0, 1].forEach((i) => g.add(p.piece(geo.boule(10), '#E8384F', { p: [0.1 + i * 0.045, 0.885, 0], s: [0.035, 0.055, 0.025] }))); p.paire((s) => g.add(p.piece(geo.boule(10), MARINE, { p: [0.16, 0.81, s * 0.078], s: 0.02 }), p.piece(fuseau([[0, 0.36, s * 0.08], [-0.04, 0.28, s * 0.22], [-0.08, 0.15, s * 0.24]], 0.045, 0.018), j))); } },
};

// ================= F. auras =================
const flamme = () => { const s = new THREE.Shape(); s.moveTo(0, -0.35); s.bezierCurveTo(-0.62, -0.35, -0.72, 0.25, -0.38, 0.72); s.bezierCurveTo(-0.36, 0.5, -0.26, 0.42, -0.16, 0.4); s.bezierCurveTo(-0.22, 0.95, 0.02, 1.3, 0.34, 1.6); s.bezierCurveTo(0.22, 1.2, 0.42, 0.98, 0.54, 0.62); s.bezierCurveTo(0.74, 0.1, 0.5, -0.35, 0, -0.35); return s; };
export const objetAura = (p, g, sh, c, s, mat = 'lueur') => { const m = p.piece(relief(sh, 0.22, 0.09), c, { s, ombre: false }, mat); g.add(m); return m; };
const aura = {
  etoiles: { nom: 'Étoiles', poser: (p) => ronde(p, 9, (g, i, c) => { objetAura(p, g, etoile(4, 1, 0.3), i % 3 ? '#FFD94F' : '#FFC02B', i % 3 === 0 ? 0.13 : 0.065); if (i % 2) g.add(p.piece(geo.boule(8), '#FFE58A', { p: [0.14, 0.06, 0], s: 0.022, ombre: false }, 'lueur')); }) },
  eclairs: { nom: 'Éclairs', poser(p) { ronde(p, 7, (g, i, c) => { const k = i % 3 === 0 && !c ? 0.27 : 0.12; objetAura(p, g, eclairForme(), '#25A3E8', k * 1.16).position.z = -0.03; objetAura(p, g, eclairForme(), '#A8ECFF', k); p.anime((t) => { g.visible = S(t * 7 + i * 2.7 + c) > -0.72; }); }, { v: 0.12 }); } },
  coeurs: { nom: 'Cœurs', poser: (p) => ronde(p, 8, (g, i, c) => { objetAura(p, g, coeur(), ['#F9A3C4', '#E8416F', '#F2709F'][i % 3], i % 3 === 0 ? 0.13 : 0.075, 'vinyle'); g.rotation.z = 0; }, { v: 0.2, battre: 0.3 }) },
  confettis: { nom: 'Confettis', poser: (p) => ronde(p, 13, (g, i, c) => { const k = ['#F0509A', '#FFD23F', '#46C98B', '#3F9CF0'][i % 4]; if (i % 4 === 0) g.add(p.piece(fuseau(tour(22, (q) => [C(q * 22) * 0.04, q * 0.24 - 0.12, S(q * 22) * 0.04]), 0.012, 0.012, { seg: 44, cotes: 5 }), k, { ombre: false })); else g.add(p.piece(geo.boite(0.1), k, { r: [i, i * 2, i], s: [0.09, 0.055, 0.014], ombre: false })); p.anime((t) => { g.rotation.x = S(t * 2 + i) * 1.2; }); }, { v: 0.16 }) },
  flammes: { nom: 'Flammes', poser(p) { const { g, R, y } = autour(p); tour(13, (k, i) => { const a = k * TAU - PI / 2, f = p.groupe(g, C(a) * (R - 0.06), y + S(a) * (R - 0.08), -0.36), h = 0.42 + 0.2 * ((i * 7) % 3) / 2, haut = max(0, S(a)); f.rotation.z = (a - PI / 2) * (1 - 0.55 * haut) * (S(a) < -0.2 ? 0.35 : 0.6); for (const [c, q, z] of [['#FF7A1F', 1, 0], ['#FFC92E', 0.58, 0.05]]) f.add(p.piece(relief(flamme(), 0.1, 0.05), c, { p: [0, 0, z], s: [h * 0.52 * q * (i % 2 ? 1 : -1), h * 0.62 * q, 0.5], ombre: false }, 'lueur')); p.anime((t) => { f.scale.set(1 + 0.12 * S(t * 9 + i * 2), 1 + 0.28 * S(t * 11 + i * 1.7) * S(t * 6.3 + i), 1); }); }); } },
  flocons: { nom: 'Flocons', poser(p) { const flocon = (g, r, c) => { for (let i = 0; i < 3; i++) g.add(p.piece(geo.capsule(0.05, 1.8, 2, 6), c, { r: [0, 0, (i / 3) * PI], s: r, ombre: false }, 'lueur')); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + PI / 2; for (const s of [-1, 1]) g.add(p.piece(geo.capsule(0.05, 0.4, 2, 6), c, { p: [C(a) * r * 0.62 + C(a + s * 0.9) * r * 0.2, S(a) * r * 0.62 + S(a + s * 0.9) * r * 0.2, 0], r: [0, 0, a + s * 0.9 - PI / 2], s: r, ombre: false }, 'lueur')); } }; ronde(p, 7, (g, i, c) => { flocon(g, i % 2 ? 0.09 : 0.15, c ? '#BFE6FF' : '#E9F7FF'); p.anime((t) => { g.rotation.z = t * 0.5 + i; }); }, { v: 0.12 }); } },
  arcenciel: { nom: 'Arc-en-ciel', poser(p) { const { g, R } = autour(p), k = p.groupe(g, 0, 0.12, -0.42), cs = ['#F2557F', '#FF9A3D', '#FFDB4A', '#5FD693', '#45B0F2']; cs.forEach((c, i) => k.add(p.piece(new THREE.TorusGeometry(1, 0.05, 10, 56, PI), c, { s: [R + 0.22 - i * 0.095, p.hauteur + 0.36 - i * 0.095, 1], ombre: false }))); p.paire((s) => { const n = p.groupe(k, s * (R + 0.03), 0.06, 0.05); [[0, 0.04, 0.2], [-0.2, -0.04, 0.14], [0.2, -0.04, 0.14], [0.09, 0.02, 0.15]].forEach(([x, y, r]) => n.add(p.piece(geo.boule(16), '#EAF7FF', { p: [x, y, 0], s: r }))); p.anime((t) => { n.position.y = 0.06 + 0.03 * S(t * 2 + s); }); }); } },
  lauriers: { nom: 'Auréole et lauriers', poser(p) { const { g, R, y } = autour(p), h = p.groupe(g, 0, p.hauteur + 0.3 + (p.f.tete ? 0.36 : 0), 0); h.add(p.piece(geo.tore(0.14), '#FFD23F', { r: [PI / 2 - 0.2, 0, 0], s: [0.34, 0.34, 0.34], ombre: false }, 'metal')); const y0 = h.position.y; p.anime((t) => { h.position.y = y0 + 0.05 * S(t * 2) + p.racine.position.y; h.rotation.z = 0.08 * S(t * 1.4); }); p.paire((s) => { const b = p.groupe(g, 0, y - 0.1, -0.3), pt = (k) => { const a = -PI / 2 + s * (0.35 + k * 1.95); return [C(a) * R * 0.98, S(a) * R * 0.98, 0]; }; b.add(p.piece(fuseau(tour(12, (k) => pt(k * (12 / 11))), 0.016, 0.01, { seg: 30, cotes: 7 }), '#2C8F5C', { ombre: false })); for (let i = 0; i < 9; i++) { const q = pt(0.06 + i * 0.108), a = Math.atan2(q[1], q[0]) + s * PI / 2; for (const e of [-1, 1]) b.add(p.piece(geo.boule(12), e > 0 ? '#5FD39A' : '#43BD80', { p: [q[0] + C(a + e * 0.7) * 0.1, q[1] + S(a + e * 0.7) * 0.1, 0], s: [0.105, 0.045, 0.022], r: [0, 0, a + e * 0.7], ombre: false })); } p.anime((t) => { b.rotation.z = s * 0.03 * S(t * 2); }); }); } },
  cape: { nom: 'Cape', poser(p) {
    const V = p.C, seul = !p.c.tronc, y = seul ? V.H * 0.6 : min(V.H * 0.9, yCou(p) + 0.06), jambe = p.corps.position.y, g = p.groupe(p.gC, 0, y, 0), N = 40, M = 18, pos = [], idx = [], L = y + jambe * 0.55, a0 = seul ? 0.56 : 0.42, r = (t) => max(V.a(y) * (seul ? 1 : 0.6), V.a(max(0.12, y - t * L))) + 0.05 + (seul ? 0.34 : 0.5) * t ** 1.25;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const a = PI * (a0 + (2 - 2 * a0) * (i / N)), t = j / M, R = r(t) + 0.035 * t * S(i * 0.95), d = V.D; pos.push(S(a) * R, -t * L, C(a) * R * d - 0.05 - 0.2 * t * t); if (i < N && j < M) { const q = i * (M + 1) + j; idx.push(q, q + 1, q + M + 1, q + 1, q + M + 2, q + M + 1); } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); G.setIndex(idx); G.computeVertexNormals(); g.add(p.piece(G, '#D42E55', {}, 'vinyle2')); if (!seul) p.gC.add(p.piece(V.anneau(y, 0.045, 0.02), '#B51E45')); p.paire((s) => { const q = V.P(0.5 + s * (seul ? 0.225 : 0.09), y, 0.06); p.gC.add(p.piece(geo.boule(16), OR, { p: q.toArray(), s: 0.05 }, 'metal')); });
    p.ballant(g, { raideur: 40, amorti: 3.2, force: 0.7 }); p.anime((t) => { g.rotation.y = 0.05 * S(t * 1.7); });
  } },
  // ---- nouveautés ----
  drache: { nom: 'Petite drache', poser(p) { const { g } = autour(p), y = p.hauteur + 0.52 + (p.f.tete ? 0.3 : 0), n = p.groupe(g, 0, y, -0.05); [[0, 0.02, 0.24], [-0.26, -0.03, 0.17], [0.27, -0.03, 0.18], [0.12, 0.1, 0.18], [-0.12, 0.09, 0.17]].forEach(([x, Y, r]) => n.add(p.piece(geo.boule(18), '#8C9BC4', { p: [x, Y, 0], s: [r, r * 0.86, r * 0.8] }))); minois(p, n, 0, 0, 0.2, 1.3); let q = 0; p.anime((t, dt) => { n.position.x = 0.06 * S(t); n.scale.setScalar(1 + 0.03 * S(t * 3)); q -= dt; if (q < 0 && !p.calme) { q = 0.09; p.emettre('pluie', 1, { x: n.position.x, y: y - 0.2, z: 0, large: 0.34 }); } }); } },
};

export const ACCESSOIRES = { tete, yeux, visage, cou, main, aura, habit, pieds };
