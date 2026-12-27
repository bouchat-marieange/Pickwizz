// L'atelier : ce que partagent les packs de personnages célèbres. Des poses en coordonnées, une couture, des chapeaux et des objets.
import { THREE, geo, fuseau, relief, forme } from '../avatar/outils.js';
import { personne, porter, eclat } from '../avatar/humain.js';
import { COUPES } from '../avatar/cheveux.js';
import { vetir } from '../avatar/vetements.js';
import { revers, boutons, ceinture, colChemise } from '../avatar/garderobe.js';
import { coiffe, coupole, ourlet, bord } from '../avatar/accessoires.js';
import { paire, coque, semelle, cou, lacets } from '../avatar/chaussures.js';
export { THREE, geo, fuseau, relief, forme, personne, porter, eclat, COUPES, vetir, revers, boutons, ceinture, colChemise, coiffe, coupole, ourlet, bord, paire, coque, semelle, cou, lacets };

const { sin: S, cos: C, PI, abs, max, min, floor, sqrt, atan2, hypot } = Math, TAU = PI * 2;
export const doux = (k) => { const t = max(0, min(1, k)); return t * t * (3 - 2 * t); }, cloche = (k, a = 0.18, b = 0.8) => doux(k / a) * (1 - doux((k - b) / (1 - b)));
export const va = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k), bat = (t) => abs(S(t)), saut = (k) => (k > 0 && k < 1 ? 4 * k * (1 - k) : 0);
export const tour = (n, f) => Array.from({ length: n }, (_, i) => f(i / n, i)), smax = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k * 0.25; };

// ================= les poses =================
// La main au point voulu : X vers l'extérieur, Y au-dessus des hanches, Z devant, q = courbure du bras (bras en caoutchouc : il s'allonge s'il le faut)
export function vise(x, X, Y, Z, q = -0.9) {
  const b = x.brasD, o = b.groupe.parent.position, dx = X - abs(o.x), dy = Y - o.y, dz = Z - o.z, R = 1 / q, u = R * (1 - C(q)), v = -R * S(q), w = -hypot(dy, dz);
  let a = atan2(w, dx) - atan2(v, u); if (a < -PI) a += TAU; return [a, q, atan2(dz, -dy), min(2.05, max(0.5, hypot(dx, dy, dz) / (b.long * hypot(u, v))))];
}
const tronc = (x) => x.c.tronc || { A: x.c.tete.A, H: x.c.tete.H * 0.5, D: x.c.tete.D }; // les corps d'une seule pièce (banane, bûche, requin) : la moitié basse fait office de tronc
export const H = (x) => tronc(x).H, A = (x) => tronc(x).A, ventre = (x) => tronc(x).A * (tronc(x).D ?? 0.86);
export const hanche = (x) => vise(x, A(x) + 0.05, H(x) * 0.34, 0.06, -2.2), menton = (x) => vise(x, 0.13, x.c.pivot + 0.03, 0.5, -1.1), joue = (x, X = 0.72, dy = 0.02) => vise(x, x.w * X, x.c.pivot + x.yb + dy, 0.44, -1.2);
export const bouche = (x, dy = -0.1, dz = 0.62, X = 0.08) => vise(x, X, x.c.pivot + x.yb + dy, dz, -1), coeurMain = (x) => vise(x, -0.02, H(x) * 0.62, ventre(x) + 0.12, -1.5), devant = (x, X, Y, Z, q = -0.6) => vise(x, X, H(x) * Y, ventre(x) + Z, q);
export const enLair = (x, k = 0, X = 1.24, h = 0.62, z = 0.3) => vise(x, x.w * (X - 0.16 * abs(k)), x.c.pivot + x.T.H * (h + 0.2 * k), z, -0.35 - 0.25 * k); // bras levé, bien à côté de la tête
export const croiser = (x, dy = 0) => vise(x, -0.06, H(x) * 0.5 + dy, ventre(x) + 0.17, -1.9), auChapeau = (x, k = 0, X = 0.96) => vise(x, x.w * X, x.c.pivot + x.T.H * 0.74 + k, 0.46, -0.6);

// Un bras ne traverse jamais la tête : s'il l'effleure, il glisse dessus (quelques petits pas, et seulement en cas de contact)
export const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), LONG = [0.4, 0.55, 0.7, 0.82, 0.93, 1.05];
export function contourner(x, p) {
  const b = x.brasD, o = b.groupe.parent.position, T = x.T, Y = x.tete.position.y, Z = x.tete.position.z, r = (x.c.bras.r1 ?? 0.1) + 0.012; _q.setFromEuler(_e.set(p.tx, p.ty, p.tz)).invert();
  const gene = (a, s) => { const q = a[1] || 1e-4, L = (b.long * a[3]) / q, ca = C(a[0]), sa = S(a[0]), cb = C(a[2]), sb = S(a[2]); let e = 0; for (const k of LONG) { const u = L * (1 - C(q * k)), v = -L * S(q * k), w = u * sa + v * ca; _v.set(s * (abs(o.x) + u * ca - v * sa), o.y + w * cb - Y, o.z - w * sb - Z); if (_v.lengthSq() > 2.6) continue; _v.applyQuaternion(_q); if (_v.y < 0.02 || _v.y > T.H) continue; const d = r - (hypot(_v.x, _v.z / T.D) - T.a(_v.y)); if (d > 0) e += d * d; } return e; };
  for (const [cle, s] of [['g', -1], ['d', 1]]) {
    let e = gene(p[cle], s); if (e < 1e-4) continue; const a = p[cle] = [...p[cle]], a0 = [...a];
    for (let n = 0; n < 10 && e > 1e-4; n++) { const g = [0, 1, 2].map((i) => { const h = [...a]; h[i] += 0.03; return (gene(h, s) - e) / 0.03; }), N = g[0] ** 2 + g[1] ** 2 + g[2] ** 2; if (N < 1e-6) break; const pas = min((1.7 * e) / N, 0.16 / sqrt(N)); g.forEach((d, i) => { a[i] = max(a0[i] - 1, min(a0[i] + 1, a[i] - d * pas)); }); e = gene(a, s); }
  }
}

// ================= l'établi =================
export const luit = (p, g, geom, c, o = {}) => { const m = p.piece(geom, c, { ombre: false, ...o }, 'lueur'); m.userData.libre = true; g.add(m); return m; };
export const surHabit = (p, x, k, off = 0.02) => { const y = p.c.tronc.H * k; return [x, y, p.C.z(x, y) + off]; };
export const coupe = (id, faire, matiere) => { if (!COUPES[id]) Object.defineProperty(COUPES, id, { value: { nom: id, faire, matiere }, enumerable: false }); return id; }; // une coupe à soi, sans l'ajouter à l'éditeur d'humains
export const surCrane = (o, x, y, off = 0.02) => { let z = 0.75; for (let i = 0; i < 40; i++) { const d = o.crane(x, y, z) - off; if (d < 0.003 || z < -0.6) break; z -= max(0.004, d * 0.8); } return [x, y, z]; }; // un point posé sur le devant du crâne
// L'objet de la main droite, sans forcer le bras à le brandir
export function tenir(p, y = -0.1) { if (p.f.main) return null; const g = new THREE.Group(); g.position.y = y; p.brasD.main.add(g); p.objetMain = g; return g; }
// Un chapeau qui se soulève avec son canal ; bascule : il penche en même temps. Canaux libres « saut », « tour » et « penche » pour les grandes occasions
export function chapeau(p, id, t, { haut = 0.26, bascule = 0, x = 0, canal = 'ai' } = {}) {
  if (p.f.tete) return null; const n = p.tete.children.length; if (typeof id === 'function') id(p); else porter(p, 'tete', [id, t]); const g = p.tete.children[n], y0 = g.position.y, r0 = g.rotation.z, x0 = g.rotation.x; let k = 0, i = 0;
  p.anime((_, dt, q) => { k += (max(0, q[canal] || 0) - k) * min(1, dt * 13); i += ((q.penche || 0) - i) * min(1, dt * 10); g.position.y = y0 + haut * k + (q.saut || 0); g.position.x = x * k; g.rotation.z = r0 + bascule * k; g.rotation.x = x0 + i + (q.tour || 0); q.saut = q.tour = q.penche = 0; if (canal !== 'ai') q[canal] = 0; }); return g;
}
// Chapeaux de feutre, montés à la main : melon et béret
export const melon = (c, ruban) => (p) => { const o = coiffe(p, { souple: 100 }), V = coupole({ ...o, m: 2.6 }, o.A * 0.98, 0.012); o.g.add(p.piece(V.dessus(), c, {}, 'tissu'), p.piece(bord(o, max(0.12, o.A * 0.25), { ep: 0.05, onde: (a, t) => 0.13 * t * t * abs(S(a)) ** 1.5 + 0.02 * t }), c, {}, 'tissu'), p.piece(ourlet(o, 0.04, 0.008, 1.9), ruban, { p: [0, 0.075, 0] }, 'soyeux'), p.piece(geo.boule(12), ruban, { p: [-o.A * 1.02, 0.08, 0.02], s: [0.03, 0.055, 0.06] }, 'soyeux')); };
export const beret = (c, c2) => (p) => { const o = coiffe(p, { souple: 110, monte: 0.045, incl: -0.16 }), h = max(0.17, o.toit * 0.6), g = p.groupe(o.g, 0.03, 0.03, -0.02); g.rotation.z = -0.11; g.add(p.piece(geo.boule(34), c, { p: [0.03, h * 0.42, -0.03], s: [o.A * 1.17, h * 0.95, o.B * 1.16] }, 'tissu'), p.piece(fuseau([[0, 0, 0], [0.008, 0.05, 0], [0.035, 0.09, 0]], 0.022, 0.02), c2, { p: [0.03, h * 1.31, -0.03] }, 'tissu')); o.g.add(p.piece(ourlet(o, 0.034, 0.004, 1.4), c2, {}, 'tissu')); };
export const rampe = (k) => max(0, min(1, k)), emmanchure = (d, k = 0.36, a = 0.23, b = 0.64) => -k * rampe((d - a) / 0.15) * (1 - rampe((d - b) / 0.15)); // le tissu passe sous le bras (0 devant, 1 dans le dos)
// Sous une veste : un plastron, un vrai col posé par-dessus et des manchettes (une chemise entière se battrait avec la veste)
export function plastron(p, { c = '#FFFFFF', cravate, noeud, col = true, manchettes = true, bouton = null, gilet = null, bg = '#3A332F' }) {
  if (gilet) vetir(p, 'acteurs-dessous' + gilet + bg, { c: gilet, manche: 0, bas: 0.04, ep: 0.03, ouvert: (t) => 0.62 * max(0, t - 0.5) ** 0.95 - 0.004, ourlet: eclat(gilet, 0.8), large: 0.014, decollete: (d) => -0.12 * doux((d - 0.08) / 0.1), plus(q, o) { for (let i = 0; i < 4; i++) o.bouton(0, o.H * (0.09 + i * 0.12), 0.014, bg); } });
  vetir(p, 'acteurs-plastron' + c + (cravate || '') + (noeud || '') + col, { c, manche: 0, bas: 0.1, ep: 0.022, decollete: (d) => (col ? -0.02 : -0.012) - 0.1 * doux((d - 0.1) / 0.1), plus(q, o) {
    if (bouton) for (let i = 0; i < 3; i++) o.bouton(0, o.H * (0.38 + i * 0.12), 0.013, bouton); if (cravate) { o.trait([[0, o.col - 0.07], [0.004, o.col - 0.2], [0, o.H * 0.34]], 0.04, cravate, 'soyeux', 0.014); o.poser(q.piece(geo.boule(14), eclat(cravate, 0.82), { s: [0.046, 0.034, 0.026] }, 'soyeux'), 0, o.col - 0.062, 0.03); }
    if (col) q.paire((s) => o.poser(q.piece(relief(forme([[s * 0.0, 0.035], [s * 0.15, 0.03], [s * 0.115, -0.085]]), 0.014, 0.012), c, { r: [-0.1, 0, 0] }, 'tissu'), s * 0.022, o.col - 0.032, 0.052)); if (noeud) { q.paire((s) => o.poser(q.piece(relief(forme([[0, 0.016], [s * 0.07, 0.05], [s * 0.15, 0.058], [s * 0.15, -0.058], [s * 0.07, -0.05], [0, -0.016]]), 0.03, 0.014), noeud, {}, 'soyeux'), 0, o.col - 0.075, 0.075)); o.poser(q.piece(geo.boule(12), eclat(noeud, 1.4), { s: [0.032, 0.036, 0.03] }, 'soyeux'), 0, o.col - 0.075, 0.105); }
  } });
  if (manchettes) p.bras.forEach((b) => b.os[3].add(p.piece(geo.tore(0.3), c, { p: [0, -b.long * 0.215, 0], r: [PI / 2, 0, 0], s: [p.c.bras.r1 * 1.12, p.c.bras.r1 * 1.12, 0.1] }, 'tissu')));
}
// Le foulard de soie : une nappe tendue sur le crâne depuis l'ovale du visage, nouée sous le menton ; il laisse passer la vague blonde
export function foulard(p, c, c2) {
  if (p.f.tete) return; const T = p.T, nu = [64, 44, 28][p.niveau], nv = [22, 16, 11][p.niveau], cy = p.fy(0.45), dans = (x, y, z) => { if (y <= 0.002 || y >= T.H - 0.002) return false; const a = T.a(y); return (x / a) ** 2 + (z / (a * T.D)) ** 2 < 1; }, pos = [], idx = [];
  const rayon = (dx, dy, dz) => { let a = 0, b = 1.6; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; dans(dx * m, cy + dy * m, dz * m) ? (a = m) : (b = m); } return a; }, point = (u, v) => {
    const cu = S(u), sv = C(u), th0 = 0.99 + 0.2 * max(0, -sv) - 0.13 * max(0, sv), th = th0 + (PI - th0) * v, dx = S(th) * cu, dy = S(th) * sv, dz = C(th), chignon = 0.2 * Math.exp(-(((dx) / 0.42) ** 2 + ((dy + 0.32) / 0.34) ** 2)) * max(0, -dz), pli = 0.014 * abs(S(u * 4 + v * 2.4)) * min(1, v * 5) * (1 - v * 0.7), q = rayon(dx, dy, dz) + 0.095 + 0.035 * max(0, sv) + 0.02 * S(min(1, v * 7) * PI) + chignon + pli - 0.05 * max(0, 1 - v * 12); return [dx * q, cy + dy * q, dz * q]; };
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { pos.push(...point((i / nu) * TAU, (j / nv) ** 1.25)); if (i < nu && j < nv) { const q = j * (nu + 1) + i; idx.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); p.tete.add(p.piece(g, c, {}, 'soyeux')); const B = tour(27, (k) => point(k * (27 / 26) * TAU, 0.035)); p.tete.add(p.piece(fuseau(B, 0.026, 0.026, { seg: [60, 44, 28][p.niveau], cotes: 7 }), c2, {}, 'soyeux'));
  const y = p.fy(0.02), z = T.z(0, p.fy(0.08)) + 0.075; p.tete.add(p.piece(geo.boule(14), c2, { p: [0, y - 0.01, z], s: [0.07, 0.055, 0.05] }, 'soyeux')); p.paire((s) => { const n = p.groupe(p.tete, s * 0.03, y - 0.03, z); n.add(p.piece(relief(forme([[0, 0.02], [s * 0.07, 0.03], [s * 0.17, -0.13], [s * 0.06, -0.17]]), 0.018, 0.01), c, { r: [-0.12, s * 0.15, 0] }, 'soyeux'), p.piece(relief(forme([[s * 0.157, -0.105], [s * 0.172, -0.135], [s * 0.06, -0.175], [s * 0.052, -0.145]]), 0.022, 0.01), c2, { r: [-0.12, s * 0.15, 0] }, 'soyeux')); p.ballant(n, { raideur: 50, amorti: 3, force: 0.6 }); });
}
// Film en noir et blanc : toutes les matières du personnage passent en gris au dernier moment
export function pellicule(p, gamma = 1.2) {
  const faits = new Set(); let n = 0; p.anime(() => {
    if (n === p.mats.size) return; n = p.mats.size;
    for (const m of p.mats.values()) { if (faits.has(m) || !m.userData.elastique) continue; faits.add(m); const f = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = (sh, r) => { f.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <tonemapping_fragment>', `gl_FragColor.rgb = vec3(pow(dot(gl_FragColor.rgb, vec3(0.30, 0.59, 0.11)), ${gamma.toFixed(2)}) * 0.93 + 0.006);\n#include <tonemapping_fragment>`); }; m.customProgramCacheKey = () => k.call(m) + '-gris' + gamma; }
  });
}
// Les sourcils des grands jours : f(t, pose, côté) rend [hauteur, inclinaison]
export const sourcils = (p, f) => p.sourcils?.forEach((g, i) => { const m = g.children[0], s = i ? 1 : -1; if (!m) return; m.userData.libre = true; p.anime((t, dt, q) => { const [y, r] = f(t, q, s); m.position.y += (y - m.position.y) * min(1, dt * 18); m.rotation.z += (s * r - m.rotation.z) * min(1, dt * 18); }); });
// Souliers : c cuir, sem semelle, long bout allongé, ouvre pieds en dehors, lacet, guetre
export const souliers = (p, { c, sem = '#2A1E1A', long = 0, bec = 0, ouvre = 0, large = 1, lacet = null, bout = null, mat = 'vernis' }) => p.f.pieds || paire('Souliers', 0.045, (q, g, m) => {
  g.rotation.y = ouvre; g.add(coque(q, m, c, { mat, long, bec, large, g: 0.024, pointe: 0.32 }), semelle(q, m, sem, 0.04, { long, bec, large, g: 0.034 }), q.piece(geo.boite(0.2), sem, { p: [0, -m.h - 0.03, m.z0 + 0.035], s: [m.w * 1.8, 0.04, 0.1] }));
  if (bout) g.add(q.piece(geo.boule(18), bout, { p: [0, -m.h * 0.45, m.z1 + long - 0.01], s: [m.w * 0.9 * large, m.h * 0.72, 0.07] }, mat)); if (lacet) lacets(q, g, m, lacet, 3);
}).poser(p);
export const escarpins = (p, c, sem = '#1F1626') => p.f.pieds || paire('Escarpins', 0.055, (q, g, m) => { g.add(coque(q, m, c, { mat: 'vernis', g: 0.016, pointe: 0.5, haut: -m.a * 0.45 }), semelle(q, m, sem, 0.02, { cambre: 0.24 }), q.piece(geo.cyl(1, 0.55, 14), c, { p: [0, -m.h - 0.026, m.z0 + 0.045], s: [0.046, 0.07, 0.046] }, 'vernis')); }, true).poser(p);
// Un rang de perles autour du cou, plus bas devant ; plus sobre dans la foule
export function perles(p, { k = 0.76, off = 0.035, r = 0.026, c = '#FFF8EC', n = 28, tombe = 0.04, mat = 'vernis' } = {}) {
  if (p.f.cou) return; const y0 = p.c.tronc.H * k, N = p.niveau === 2 ? Math.round(n * 0.5) : n, R = p.niveau === 2 ? r * 1.5 : r;
  p.corps.add(...tour(N, (t) => { const a = t * TAU, y = y0 - tombe * max(0, C(a)) ** 2, q = p.C.a(y) + off; return p.piece(geo.boule(p.niveau === 2 ? 6 : 10), c, { p: [S(a) * q, y, C(a) * (p.C.a(y) * p.C.D + off)], s: R }, mat); }));
}
// Une jupe à deux états, cousue une fois : au repos, puis gonflée par le vent (canal « ai »). devant : part du souffle retenue par les mains
export function jupeAuVent(p, { y0, long, evase, c, c2 = eclat(c, 0.84), plis = 14, creux = 0.022, mat = 'soyeux', jeu = 0.03, vent = 1.75, devant: dv = 0.32 }) {
  const V = p.C, nu = plis * [8, 6, 4][p.niveau], nv = [12, 8, 4][p.niveau], rx = V.a(y0) + jeu, rz = V.a(y0) * V.D + jeu, L = min(long, y0 + p.corps.position.y - 0.06), th0 = atan2(evase, L);
  const tisser = (souffle) => { const pos = new Float32Array((nu + 1) * (nv + 1) * 3); for (let i = 0; i <= nu; i++) { const a = (i / nu) * TAU, M = souffle * (dv + (1 - dv) * (0.5 - 0.5 * C(a)) ** 0.6); let r = 0, y = 0; for (let j = 0; j <= nv; j++) { const t = j / nv, th = th0 + M * vent * (0.45 + 0.55 * t); if (j) { r += S(th) * (L / nv) / (souffle ? 1.04 : C(th0)); y -= C(th) * (L / nv); } const e = r + creux * t ** 0.7 * (1 + souffle * 0.7) * C(a * plis), q = (j * (nu + 1) + i) * 3; pos[q] = S(a) * (rx + e); pos[q + 1] = y + (souffle ? 0.02 * t * S(a * 5) : 0); pos[q + 2] = C(a) * (rz + e); } } return pos; };
  const idx = []; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const q = j * (nu + 1) + i; idx.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); }
  const G = (pos) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }, g = G(tisser(0)), b = G(tisser(1)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((nu + 1) * (nv + 1) * 2), 2)); g.morphAttributes.position = [b.attributes.position]; g.morphAttributes.normal = [b.attributes.normal];
  const m = p.piece(g, (x, _, z) => (C(atan2(x, z) * plis) < -0.45 ? c2 : c), {}, mat), P = p.groupe(p.corps, 0, y0, 0); m.userData.libre = true; P.add(m); p.ballant(P, { raideur: 60, amorti: 4, force: 0.3 }); let k = 0;
  p.anime((t, dt, q) => { const f = max(0, q.ai); k += (f - k) * min(1, dt * 8); m.morphTargetInfluences[0] = k * (1 + 0.07 * S(t * 15) + 0.04 * S(t * 23)); P.rotation.y = 0.05 * k * S(t * 9); }); return P;
}
// Une plume d'autruche : une tige qui retombe, un duvet dentelé
export function plume(p, l, w, c, c2, courbe = 0.3) {
  const seg = [22, 16, 11][p.niveau], cotes = [8, 7, 5][p.niveau], L = new THREE.CatmullRomCurve3([[0, 0, 0], [0, l * 0.45, -0.02], [0, l * 0.85, 0.05], [0, l * 0.98, l * courbe]].map((q) => new THREE.Vector3(...q))), pos = [], idx = [], U = new THREE.Vector3(1, 0, 0), N = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) { const t = i / seg, P = L.getPointAt(t), T = L.getTangentAt(t); N.crossVectors(T, U).normalize(); const r = (0.016 + w * S(min(1, t * 1.02) * PI) ** 0.6 * (0.45 + 0.55 * t) * smoothBout(t)) * (i % 2 ? 1 : 0.78); for (let j = 0; j <= cotes; j++) { const a = (j / cotes) * TAU; pos.push(P.x + C(a) * r, P.y + N.y * S(a) * r * 0.42 - (i % 2 ? 0.015 : 0), P.z + N.z * S(a) * r * 0.42); if (i < seg && j < cotes) { const q = i * (cotes + 1) + j; idx.push(q, q + 1, q + cotes + 1, q + 1, q + cotes + 2, q + cotes + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return p.piece(g, (x, y) => (abs(x) < 0.014 ? c2 : y > l * 0.72 ? c2 : c), {}, 'soyeux');
}
export const smoothBout = (t) => (t > 0.9 ? 1 - ((t - 0.9) / 0.1) ** 2 * 0.6 : 1);
// Grandes lunettes d'une pièce : elles glissent des cheveux au nez (de = 0 sur les yeux, 1 relevées ; canal « ai » : vers l'autre position)
export function grandesLunettes(p, { monture, verre, opaque = true, repos = 1, autre = 0, glisse = 0, chat = 0.05 }) {
  if (p.f.yeux) return; const y0 = p.fy(0.475), z0 = p.T.z(0.21, y0) + 0.085, G = p.groupe(p.tete), branches = p.groupe(G), oeil = (r = 1) => { const s = new THREE.Shape(); tour([30, 24, 16][p.niveau], (k, i) => { const a = k * TAU, u = C(a), v = S(a), x = 0.178 * r * u + 0.012 * max(0, u) * max(0, v), y = r * (0.152 * v + chat * max(0, u) ** 2 * max(0, v)); s[i ? 'lineTo' : 'moveTo'](x, y); }); s.closePath(); return s; };
  p.paire((s) => { const g = p.groupe(G, s * 0.205, 0, 0); g.rotation.y = s * 0.24; g.scale.x = s; const ext = oeil(); ext.holes.push(new THREE.Path(oeil(0.82).getPoints(20).reverse())); g.add(p.piece(relief(ext, 0.022, 0.01), monture, {}, 'vernis')); const v = p.piece(relief(oeil(0.86), 0.006, 0), verre, { ombre: false }, opaque ? 'vernis' : 'verre'); if (!opaque) v.renderOrder = 4; g.add(v); g.add(p.piece(geo.boule(8), '#FFFFFF', { p: [-0.06, 0.06, 0.014], r: [0, 0, 0.7], s: [0.034, 0.012, 0.004], ombre: false }, 'lueur')); branches.add(p.piece(fuseau([[s * 0.375, 0.05, -0.05], [s * (p.w + 0.03), 0.06, -0.2], [s * (p.w + 0.02), 0.04, -0.4]], 0.016, 0.014, { seg: 12, cotes: 7 }), monture, {}, 'vernis')); });
  G.add(p.piece(fuseau([[-0.045, 0.02, 0.0], [0, 0.045, 0.02], [0.045, 0.02, 0.0]], 0.015, 0.015, { seg: 10, cotes: 7 }), monture, {}, 'vernis'));
  let k = repos; const poser = () => { G.position.set(0, y0 + (p.fy(0.9) - y0) * max(0, k) + 0.12 * min(0, k), z0 + 0.03 * C(k * PI) - 0.1 * max(0, k) - 0.03 * min(0, k)); G.rotation.x = -0.62 * max(0, k) - 0.25 * min(0, k); branches.visible = k < 0.45; }; poser();
  p.anime((_, dt, q) => { k += (va(repos, autre, min(1, max(0, q.ai))) - k) * min(1, dt * (glisse || 11)); poser(); });
}
// ================= les objets =================
export function canne(p, c) { // elle touche le sol quand il s'y appuie ; elle tourne avec le canal « qu »
  const g = tenir(p, -0.06); if (!g) return; const L = p.corps.position.y + p.c.tronc.H * 0.34 + 0.02, b = p.groupe(g), bague = eclat(c, 0.6);
  b.add(p.piece(fuseau([[0, 0.02, 0], [0.004, -L * 0.5, 0], [0, -L, 0]], 0.026, 0.02, { seg: 14, cotes: 8 }), c, {}, 'vernis'), p.piece(fuseau([[0, 0, 0], [0, 0.11, 0], [0.045, 0.18, 0], [0.11, 0.17, 0], [0.135, 0.09, 0]], 0.026, 0.024, { seg: 20, cotes: 8 }), c, {}, 'vernis'), p.piece(geo.cyl(1, 1, 10), '#2A2A30', { p: [0, -L + 0.012, 0], s: [0.027, 0.03, 0.027] })); for (const k of [0.2, 0.45, 0.7]) b.add(p.piece(geo.tore(0.3), bague, { p: [0, -L * k, 0], r: [PI / 2, 0, 0], s: 0.022 }));
  let a = 0; p.anime((t, dt, q) => { a = abs(q.qu) > 1.2 ? q.qu : a + (q.qu - a) * min(1, dt * 16); b.rotation.z = a; });
}
export function sacAMain(p, c) { // pendu au creux du bras gauche, il reste droit
  const o = p.brasG.os[3]; if (!o) return; const g = new THREE.Group(); g.position.set(0, -0.02, 0); o.add(g); const b = p.groupe(g, 0.02, -0.21, 0.03), r = eclat(c, 0.78);
  b.add(p.piece(relief(forme([[-0.105, 0.075], [0.105, 0.075], [0.14, -0.085], [-0.14, -0.085]]), 0.075, 0.018), c, {}, 'vernis'), p.piece(relief(forme([[-0.11, 0.085], [0.11, 0.085], [0.118, 0.0], [0, -0.035], [-0.118, 0.0]]), 0.012, 0.008), r, { p: [0, 0, 0.056] }, 'vernis'), p.piece(geo.boule(10), '#F2C14A', { p: [0, -0.02, 0.074], s: [0.022, 0.022, 0.012] }, 'metal'), p.piece(fuseau([[-0.075, 0.08, 0], [-0.07, 0.19, 0], [0, 0.225, 0], [0.07, 0.19, 0], [0.075, 0.08, 0]], 0.014, 0.014, { seg: 18, cotes: 7 }), r, {}, 'vernis'));
  p.anime(() => { const a = p.brasG; g.rotation.set(-a.avant.v, 0, -a.angle.v - a.pli.v * 0.75, 'ZXY'); });
}
export function diademe(p, c = '#F4F7FF') { // petit : une princesse n'a pas besoin de forcer
  if (p.f.tete) return; const y = p.fy(0.95), R = p.T.a(p.fy(0.88)) + 0.07, g = p.groupe(p.tete, 0, y, 0.02), pt = (a, h) => [S(a) * R, h, C(a) * R * p.T.D]; g.rotation.x = -0.16; g.add(p.piece(fuseau(tour(15, (k) => pt((k * (15 / 14) - 0.5) * 2.3, 0)), 0.018, 0.018, { seg: 30, cotes: 7 }), c, {}, 'metal'));
  for (let i = -4; i <= 4; i++) { const a = i * 0.215, h = 0.2 - 0.03 * abs(i) - (i % 2 ? 0.045 : 0), q = pt(a, h * 0.5); g.add(p.piece(geo.cone(10), c, { p: q, r: [0, a, 0], s: [0.034, h, 0.018] }, 'metal'), p.piece(geo.boule(10), i % 2 ? '#BFE4FF' : '#FFFFFF', { p: pt(a, h + 0.012), s: i ? 0.021 : 0.032 }, 'vernis')); }
}
// Un projecteur de studio : cône de lumière dessiné (aucune lampe), allumé par le canal « qu », décalé par « or »
export function projecteur(p, c = '#FFE9A8') {
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), h = p.hauteur + 0.55, G = p.groupe(p.objet), k3 = new THREE.Color(c), pose = (g, al, y) => { const q = g.attributes.position, t = new Float32Array(q.count * 4); for (let i = 0; i < q.count; i++) { t[i * 4] = k3.r; t[i * 4 + 1] = k3.g; t[i * 4 + 2] = k3.b; t[i * 4 + 3] = al(q.getX(i), q.getY(i), q.getZ(i)); } g.setAttribute('color', new THREE.BufferAttribute(t, 4)); const o = new THREE.Mesh(g, m); o.position.y = y; o.renderOrder = 6; o.userData.libre = true; G.add(o); };
  p.mats.set('projecteur', m); pose(new THREE.CylinderGeometry(0.1, 0.66, h, 40, 5, true), (x, y) => 0.12 + 0.5 * (y / h + 0.5) ** 1.5, h / 2 + 0.01); const s = new THREE.CircleGeometry(0.68, 40); s.rotateX(-PI / 2); pose(s, (x, y, z) => 0.75 * (1 - 0.6 * hypot(x, z) / 0.68), 0.012); G.visible = false; let a = 0, d = 0;
  p.anime((_, dt, q) => { a += (max(0, q.qu) - a) * min(1, dt * 16); d += (q.or * 0.62 - d) * min(1, dt * 9); m.opacity = min(1, a) * 0.85; G.visible = a > 0.02; G.position.x = d; });
}

// ================= la dernière retouche =================
// Avant chaque image, les bras contournent la tête
export function poli(CARACTERES) {
  for (const car of Object.values(CARACTERES)) {
    for (const m of ['repos', 'pense', 'repondu', 'joie', 'peine']) { const f = car[m]; car[m] = (t, p, x) => { f.call(car, t, p, x); if (!x.geste && (m !== 'repos' || x.mode === 'repos')) contourner(x, p); }; }
    for (const g of Object.values(car.gestes)) { const f = g[1]; g[1] = (k, p, x, s) => { f(k, p, x, s); contourner(x, p); }; }
  }
  return CARACTERES;
}

// ================= la gestuelle en commun =================
export const PENDANT = [0.2, 0.15, 0, 1];
// Un personnage : sa pose de base (où vont les mains et les objets), puis ce qu'il en fait. Les gestes partent du repos.
export function caractere({ voix, rythme = 5.5, base = () => {}, repos, pense, repondu, joie, peine, tic, bis, salut }) {
  const etat = (f) => (t, p, x) => { p.e = 1 + 0.011 * S(t * 2.2); base(t, p, x); f(t, p, x); };
  return { voix, rythme, repos: etat(repos), pense: etat(pense), repondu: etat(repondu), joie: etat(joie), peine: etat(peine), gestes: { tic, bis, salut } };
}
export const chaque = (x, t, d, f, de = 0) => { const n = floor((t - de) / d); x.une('ch' + d + '_' + n, t > de, () => f(n)); }; // toutes les d secondes
export const autres = (g) => (g === 'g' ? 'd' : 'g');
const pas = (p, t, v, k = 1) => { const s = S(t * v); p.jg = [0.12, -0.3 * max(0, s) * k, 0.7 * max(0, s) * k, 1]; p.jd = [0.12, -0.3 * max(0, -s) * k, 0.7 * max(0, -s) * k, 1]; p.dy += 0.05 * bat(t * v) * k; };
export { pas };
// Réfléchir, chacun à sa façon (g : la main libre)
export const PENSE = {
  menton: (g = 'g') => (t, p, x) => { const q = floor(t / 1.5) % 3; p[g] = menton(x); p.tz = [0.14, -0.12, 0.05][q]; p.tx = -0.08; p.gx = [0.8, -0.8, 0][q]; p.gy = 0.7; p.yeux = q === 2 ? 'mi' : 'ouvert'; p.jd = [0.2, 0, 0.16 * bat(t * 4), 1]; chaque(x, t, 4.5, () => x.dire('soupir'), 3); },
  ciel: (g = 'g') => (t, p, x) => { p[g] = hanche(x); p.tx = -0.3 + 0.04 * S(t); p.gy = 1; p.gx = S(t * 0.8); p.tz = 0.12 * S(t * 0.6); p.dx = 0.05 * S(t * 0.9); p.rz = 0.03 * S(t * 0.9); p.yeux = t % 3.6 > 3 ? 'ferme' : 'ouvert'; chaque(x, t, 5, () => x.emettre('hein', 1, { y: x.hauteur + 0.1, large: 0.2 }), 1.4); },
  marche: (v = 1.1, k = 0.32) => (t, p, x) => { const s = S(t * v), c = C(t * v); p.dx = k * s; p.ry = 1.05 * max(-1, min(1, c * 2.4)); pas(p, t, 5.4, 0.7); p.tx = 0.14; p.gy = -0.5; p.yeux = t % 3 > 2.5 ? 'mi' : 'ouvert'; chaque(x, t, 4, () => x.dire('soupir'), 2); },
  tempe: (g = 'd') => (t, p, x) => { const k = bat(t * 5) * (t % 2.4 < 1.2 ? 1 : 0); p[g] = vise(x, x.w * 1.08, x.c.pivot + x.T.H * (0.56 + 0.02 * k), 0.22, -1.1); p.tz = (g === 'd' ? -1 : 1) * 0.14; p.yeux = 'mi'; p.gx = 0.7 * S(t * 0.9); p.gy = 0.3; p.tx = 0.04 * k; chaque(x, t, 2.4, () => x.dire('tapote'), 0.2); },
  doigt: (g = 'g') => (t, p, x) => { const q = floor(t / 0.9) % 4, h = (t % 0.9) / 0.9; p[g] = devant(x, 0.24 + 0.05 * q, 0.95 + 0.05 * S(h * PI), 0.4, -0.7); p.tx = 0.1; p.gy = -0.5; p.gx = 0.5; p.tz = 0.08 * (q % 2 ? 1 : -1); p.bouche = h < 0.4 ? 'parle' : 'repos'; x.une('q' + floor(t / 0.9), true, () => x.dire('tapote')); }, // il compte sur ses doigts
};
// Attendre les autres
export const ATTEND = {
  bras: (k = 1) => (t, p, x) => { p.g = croiser(x, 0.04); p.d = croiser(x, -0.05); p.tx = -0.08; p.yeux = t % 4 > 3 ? 'mi' : 'malin'; p.jd = [0.2, 0, 0.14 * bat(t * 3.2) * k, 1]; p.tz = 0.08 * S(t * 0.7); p.rz = 0.03; },
  siffle: (g = 'g') => (t, p, x) => { p[g] = hanche(x); p.bouche = t % 1.6 < 1 ? 'oh' : 'repos'; p.b = 0.6; p.yeux = 'mi'; p.tz = 0.12 * S(t * 2.6); p.rz = 0.04 * S(t * 2.6); p.dx = 0.04 * S(t * 2.6); p.gy = 0.7; chaque(x, t, 3.2, () => { x.dire('sifflote'); x.emettre('note', 2, { y: x.hauteur, large: 0.3 }); }, 0.4); },
  danse: (v = 5, k = 1) => (t, p, x) => { const s = S(t * v); p.dx = 0.07 * s * k; p.px = -0.09 * s * k; p.rz = 0.05 * s * k; p.tz = -0.12 * s * k; p.dy = 0.05 * bat(t * v) * k; p.g = [0.8 + 0.3 * s, 0.5, 0.35, 1]; p.d = [0.8 - 0.3 * s, 0.5, 0.35, 1]; p.yeux = 'joie'; },
  fier: () => (t, p, x) => { p.g = hanche(x); p.d = hanche(x); p.tx = -0.16; p.e = 1.03; p.yeux = t % 3 > 2.2 ? 'ferme' : 'malin'; p.tz = 0.07 * S(t * 0.8); p.rz = 0.03 * S(t * 1.4); },
};
// Encaisser
export const PEINE = {
  front: (g = 'g', son = 'soupir') => (t, p, x) => { const k = doux((t - 0.3) / 0.35), r = doux((t - 2.4) / 0.5); p[g] = va(p[g], vise(x, 0.16, x.c.pivot + x.T.H * 0.72, 0.55, -1.1), k * (1 - r)); p.tx = 0.26 * k - 0.1 * r; p.tz = 0.12 * k + 0.08 * S(t * 5) * k * (1 - r); p.yeux = k > 0.5 && r < 0.5 ? 'ferme' : 'triste'; p.bouche = t < 0.4 ? 'oh' : 'triste'; p.e = 1 - 0.05 * k; x.une('c', t > 0.5, () => { x.dire('clac'); x.emettre('etoile', 3, { y: x.hauteur * 0.95, large: 0.3 }); }); x.une('s', t > 1.3, () => x.dire(son)); },
  epaules: () => (t, p, x) => { const k = cloche((t - 0.3) / 1.6, 0.2, 0.75), n = t % 3.4; p.g = va(p.g, [1.15, -0.9, 0.7, 1], k); p.d = va(p.d, [1.15, -0.9, 0.7, 1], k); p.dy = 0.05 * k; p.tz = 0.2 * k; p.tx = -0.05 + 0.2 * doux((t - 1.9) / 0.4); p.yeux = n > 2.6 ? 'ferme' : t < 1.9 ? 'ouvert' : 'triste'; p.bouche = 'triste'; p.gy = t < 1.9 ? 0.6 : -0.4; x.une('h', t > 0.4, () => x.dire('oh')); x.une('s', t > 1.95, () => x.dire('soupir')); },
  larmes: () => (t, p, x) => { const k = doux(t / 0.5), s = bat(t * 8); p.tx = 0.2 * k - 0.05 * s; p.yeux = t % 2.6 > 1.9 ? 'ferme' : 'triste'; p.bouche = 'triste'; p.b = 1 + 0.25 * s; p.g = va(p.g, vise(x, x.w * 0.5, x.c.pivot + x.T.H * 0.4, 0.55, -1.1), k); p.e = 1 - 0.05 * k - 0.015 * s; p.rz = 0.04 * S(t * 3); x.une('c', t > 0.1, () => x.dire('cri', 'triste')); chaque(x, t, 0.9, () => x.emettre('larme', 2), 0.4); x.une('n', t > 1.8, () => x.dire('snif')); },
  colere: (son = 'grommelle') => (t, p, x) => { const s = S(t * 26) * cloche(t / 2.4, 0.15, 0.8), k = doux(t / 0.3); p.yeux = 'fache'; p.bouche = t < 1.8 ? 'parle' : 'plat'; p.g = va(p.g, [0.7, -0.5, 0.4, 0.9], k); p.d = va(p.d, [0.7, -0.5, 0.4, 0.9], k); p.dx = 0.02 * s; p.tz = 0.05 * s; pas(p, t, 9, t < 1.8 ? 0.8 : 0); p.e = 1 - 0.04 * k; x.une('g', t > 0.1, () => x.dire(son)); chaque(x, t, 0.7, () => t < 2 && x.emettre('fumee', 2, { y: x.hauteur, large: 0.3 }), 0.3); },
  dos: () => (t, p, x) => { const k = doux((t - 0.4) / 0.6), r = doux((t - 2.6) / 0.5); p.ry = PI * 0.95 * k * (1 - r) + 0.0; p.tx = 0.25 * k * (1 - r); p.e = 1 - 0.06 * k * (1 - r); p.yeux = 'triste'; p.bouche = 'triste'; p.tz = 0.1 * r; p.g = va(p.g, PENDANT, k); x.une('o', t > 0.1, () => x.dire('oh')); x.une('s', t > 1.2, () => x.dire('soupir')); },
};

// Saluer
export const SALUT = {
  main: (g = 'g', d = 2) => [d, (k, p, x, s) => { const e = cloche(k, 0.2, 0.76); p[g] = va(p[g], enLair(x, 0.9 * S(s * 11)), e); p.tz = (g === 'g' ? -1 : 1) * 0.12 * e; p.yeux = e > 0.5 ? 'joie' : 'ouvert'; p.bouche = e > 0.3 ? 'rire' : 'repos'; p.dy = 0.05 * bat(s * 5.5) * e; x.une('c', k > 0.18, () => x.dire('cri', 'appel')); }],
  reverence: (g = 'g', d = 2.4) => [d, (k, p, x) => { const e = cloche(k, 0.28, 0.7); p[g] = va(p[g], coeurMain(x), e); p.pz = 0.34 * e; p.tx = 0.3 * e; p.jd = [0.1, -0.2 * e, 0.3 * e, 1]; p.yeux = e > 0.5 ? 'ferme' : 'joie'; p.e = 1 - 0.05 * e; x.une('f', k > 0.14, () => x.dire('froufrou')); x.une('c', k > 0.4, () => x.dire('cri')); }],
  doigts: (g = 'g', d = 1.8) => [d, (k, p, x) => { const e = cloche(k, 0.2, 0.7), f = doux((k - 0.35) / 0.12); p[g] = va(p[g], va(vise(x, 0.3, x.c.pivot + x.T.H * 0.62, 0.5, -0.9), [1.75, 0.2, 0.4, 1.2], f), e); p.tz = -0.12 * e; p.tx = -0.05 * e; p.yeux = f > 0.3 ? 'malin' : 'ouvert'; x.une('c', k > 0.36, () => x.dire('clic')); }],
  bisou: (g = 'g', d = 2.2) => [d, (k, p, x) => { const e = cloche(k, 0.22, 0.8), f = doux((k - 0.42) / 0.16); p[g] = va(p[g], va(bouche(x, 0, 0.6), devant(x, 0.4, 1.15, 0.75, -0.3), f), e); p.yeux = k < 0.45 ? 'ferme' : 'joie'; p.bouche = k < 0.45 ? 'oh' : 'rire'; p.b = k < 0.45 ? 0.6 : 1; p.tz = 0.12 * e; p.pz = 0.12 * f * e; x.une('b', k > 0.44, () => { x.dire('bisou'); x.emettre('coeur', 4, { y: x.hauteur * 0.75, z: 0.5, large: 0.4 }); }); }],
};

// ================= quelques objets de plus =================
// Un chapeau à bord, montable à la main : h hauteur, l largeur du bord, pli au sommet, onde du bord
export const feutre = (c, ruban, { h = 0.92, l = 0.42, pli = 0.09, onde = (a, t) => 0.07 * t * t * abs(S(a)) - 0.03 * t * max(0, C(a)), mat = 'tissu', m = 3.2, incl = 0 } = {}) => (p) => {
  const o = coiffe(p, { souple: 110, incl }), V = coupole({ ...o, m }, o.A * h, 0.004), g = V.dessus(), P = g.attributes.position;
  if (pli) { for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); P.setY(i, y - pli * doux((y / V.h - 0.6) / 0.4) * Math.exp(-((x / 0.1) ** 2)) * (0.6 + 0.5 * z)); } g.computeVertexNormals(); }
  o.g.add(p.piece(g, c, {}, mat), p.piece(bord(o, max(0.14, o.A * l), { ep: 0.032, onde }), c, {}, mat), p.piece(ourlet(o, 0.045, 0.006, 1.7), ruban, { p: [0, 0.07, 0] }, 'soyeux')); return o;
};
// Un livre ouvert, posé sur la paume : les deux pages se referment avec « f » (0 ouvert, 1 fermé)
export function livreOuvert(p, g, c, page, { l = 0.2, h = 0.27, incl = -0.75 } = {}) {
  const G = p.groupe(g); G.rotation.x = incl; const ailes = p.paire((s) => { const a = p.groupe(G); a.add(p.piece(geo.boite(0.08), c, { p: [s * l * 0.52, 0, -0.018], s: [l * 1.06, h * 1.06, 0.018] }, 'cuir'), p.piece(geo.boite(0.1), '#FFF6DF', { p: [s * l * 0.5, 0, 0.006], s: [l, h, 0.034] })); if (page) { const f = page(s); f.position.set(s * l * 0.5, 0, 0.0245); a.add(f); } return a; });
  const plier = (f) => ailes.forEach((a, i) => { a.rotation.y = (i ? -1 : 1) * (0.22 + 1.3 * f); }); plier(0); return { G, plier };
}
// Un petit chat assis, bien élevé
export function chat(p, parent, c, { k = 1, c2 = '#FFF6E8', yeux = '#7FC24A', queue = true } = {}) {
  const G = p.groupe(parent); G.scale.setScalar(k); const o = eclat(c, 0.7), t = p.groupe(G, 0, 0.3, 0.05); G.add(p.piece(geo.boule(20), c, { p: [0, 0.13, 0], s: [0.115, 0.15, 0.12] }, 'velours'), p.piece(geo.boule(14), c2, { p: [0, 0.12, 0.07], s: [0.065, 0.1, 0.065] }, 'velours')); p.paire((s) => G.add(p.piece(geo.boule(10), c2, { p: [s * 0.055, 0.015, 0.1], s: [0.035, 0.024, 0.045] }, 'velours')));
  t.add(p.piece(geo.boule(22), c, { s: [0.135, 0.115, 0.115] }, 'velours'), p.piece(geo.boule(12), c2, { p: [0, -0.035, 0.085], s: [0.06, 0.04, 0.04] }, 'velours'), p.piece(geo.boule(8), '#E8798A', { p: [0, -0.018, 0.122], s: [0.014, 0.01, 0.01], ombre: false }));
  p.paire((s) => { t.add(p.piece(geo.cone(10), c, { p: [s * 0.085, 0.115, 0], r: [0, 0, -s * 0.32], s: [0.045, 0.085, 0.032] }, 'velours'), p.piece(geo.boule(12), yeux, { p: [s * 0.052, 0.015, 0.098], s: [0.028, 0.034, 0.018], ombre: false }, 'vernis'), p.piece(geo.boule(8), '#1B1924', { p: [s * 0.052, 0.015, 0.113], s: [0.009, 0.026, 0.008], ombre: false }), p.piece(geo.boule(6), '#FFFFFF', { p: [s * 0.046, 0.028, 0.12], s: 0.007, ombre: false }, 'lueur')); });
  if (queue) { const q = p.groupe(G, 0, 0.06, -0.1); q.add(p.piece(fuseau([[0, 0, 0], [0.12, -0.02, -0.05], [0.2, 0.06, -0.03], [0.18, 0.2, 0]], 0.028, 0.022, { seg: 16, cotes: 8 }), (x, y) => (y > 0.14 ? o : c), {}, 'velours')); p.anime((T) => { q.rotation.y = 0.35 * S(T * 1.7); }); }
  p.anime((T, dt, q) => { t.rotation.z = 0.12 * S(T * 0.9 + 1); t.rotation.y = 0.3 * S(T * 0.5); }); return { G, tete: t };
}
