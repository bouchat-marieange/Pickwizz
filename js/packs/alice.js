// Pack « Alice » : d'après le livre de Lewis Carroll (1865) et les gravures de John Tenniel, tous deux dans le domaine public.
// Robe jaune et ruban bleu (la mise en couleurs d'époque), chat tigré, garde en carton, loir en théière.
// Les petites aides exportées ici servent aussi aux packs sorciers, mythologie et écrivains.
import { THREE, geo, maille, fuseau, relief, forme, coeur, toileTexture } from '../avatar/outils.js';
import { personne, ton } from '../avatar/humain.js';
import { HAUTS, BAS } from '../avatar/garderobe.js';
import { vetir } from '../avatar/vetements.js';
import { paire as chausser, coque, semelle, tige, bourrelet, cou } from '../avatar/chaussures.js';
import { tour, coiffe, bord, ourlet, enMain, manche, lunettes, ROND } from '../avatar/accessoires.js';
import { oreilles, pointue, rondes, queue, truffe, TETE, TRONC, BRAS } from '../avatar/corps.js';

const { sin: S, cos: C, PI, abs, max, min, floor, sqrt } = Math, TAU = PI * 2, NUIT = '#1B1924', BLANC = '#FFFFFF', OR = '#FFC233', V3 = (...a) => new THREE.Vector3(...a);

// ================= gestes =================
export const doux = (k) => { const t = max(0, min(1, k)); return t * t * (3 - 2 * t); };
export const cloche = (k, a = 0.18, b = 0.8) => doux(k / a) * (1 - doux((k - b) / (1 - b))); // monte, tient, redescend
export const va = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k);
export const deux = (p, a) => { p.g = [...a]; p.d = [...a]; };
export const bat = (t) => abs(S(t));
export const HANCHE = [1.55, -2.6, 0.05, 1.45], HAUT = [2.55, 0.35, 0, 1.1], PEND = [0.2, 0.15, 0, 1], CROISE = [0.35, -1.75, 0.75, 1.05], MENTON = [0.15, -0.75, 1.75, 1.3], BOUCHE = [0.05, -1.0, 1.75, 1.2];

// ================= fabrique =================
export const R = (id, nom, c, x = {}) => ({ id, nom, c, ...x });
// Objet tourné comme sur un tour de potier : profil [[rayon, hauteur]…] du bas vers le haut
export const tourne = (p, profil, couleur, o = {}, mat = 'vinyle2', seg = 40) => p.piece(new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(max(0.0001, r), y)), max(12, Math.round(seg * p.fin))), couleur, o, mat);
// Image dessinée une fois, partagée par tous les exemplaires : étiquette, cadran, page, dos de carte
const images = new Map();
export function image(p, cle, l, h, dessiner, { res = 256, trans = false, double = false, rug = 0.5, nx = 1, ny = 1, g = null, repete = null } = {}) {
  if (!images.has(cle)) { const t = toileTexture(res, Math.round((res * h) / l), dessiner, { repete }); t.userData.commun = true; images.set(cle, t); }
  return maille(g || new THREE.PlaneGeometry(l, h, nx, ny), p.mats.get(cle) || p.matMap(cle, images.get(cle), { trans, double, rug }), { ombre: !trans });
}
// Souliers d'époque, à la mesure du pied
export const souliers = (p, c, { semel = '#2A1D16', talon = 0.035, mat = 'vernis', pointe = 0.35, long = 0, bec = 0, haut = 0, boucle = null, bride = null, bottine = 0, revers = null, noeud: n = null, bout = null } = {}) => { if (p.f.pieds) return; chausser('Souliers', talon, (q, g, m, s) => {
  g.add(coque(q, m, c, { mat, pointe, long, bec, haut }), semelle(q, m, semel, talon, { long, bec })); const [, y, z] = cou(m, 0.3, 0.02);
  if (bout) g.add(q.piece(geo.boule(18), bout, { p: [0, -m.h * 0.42, m.z1 + long * 0.6 - 0.03], s: [m.w * 0.92, m.h * 0.78, 0.085] }, mat));
  if (bottine) { const t = tige(q, m, c, bottine, { mat: mat === 'vernis' ? 'vinyle2' : mat }); g.add(t); if (revers) g.add(bourrelet(q, t.r, t.haut, 0.026, revers, 'velours')); }
  if (boucle) g.add(q.piece(geo.tore(0.24), boucle, { p: [0, y, z], r: [-0.7, 0, 0], s: [0.045, 0.036, 0.04] }, 'metal'));
  if (bride) { const [, y1, z1] = cou(m, 0.72, 0.016); g.add(q.piece(fuseau([[-m.w * 0.98, y1 - 0.05, z1 - 0.02], [0, y1 + 0.012, z1 + 0.01], [m.w * 0.98, y1 - 0.05, z1 - 0.02]], 0.02, 0.02, { cotes: 7 }), bride, {}, mat), q.piece(geo.boule(8), OR, { p: [s * m.w * 0.7, y1 - 0.012, z1 + 0.012], s: 0.018 }, 'metal')); }
  if (n) q.paire((d) => g.add(q.piece(geo.cone(10), n, { p: [d * 0.036, y + 0.012, z], r: [0, 0, (d * PI) / 2], s: [0.034, 0.07, 0.022] }, 'soyeux')));
}).poser(p); };
// Pan de tissu posé sur une jupe de l'atelier (mêmes plis, un soupçon plus large) : tablier, panneau brodé, galon
export function pan(p, q, G, y0, { long, evase, plis = 9, creux = 0.028, de = 0, a = 1, u0 = 0, u1 = 1, off = 0.012, c, mat = 'tissu', nv = 8 }) {
  nv = max(2, Math.round(nv * p.fin)); const nu = max(6, Math.round(96 * max(0.6, p.fin) * (u1 - u0))), L = min(long, y0 + p.corps.position.y - 0.05), pos = [], uv = [], idx = [], r0 = tour(nu + 1, (_, i) => { const x = q.tour((u0 + ((u1 - u0) * i) / nu) % 1, y0, 0.004); return Math.hypot(x[0], x[2]); });
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = u0 + ((u1 - u0) * i) / nu, t = de + ((a - de) * j) / nv, b = PI * 1.5 - u * TAU, r = r0[i] + off + evase * t ** 0.8 + creux * t * S(u * TAU * plis); pos.push(C(b) * r, -L * t, S(b) * r); uv.push(i / nu, 1 - j / nv); if (i < nu && j < nv) { const w = j * (nu + 1) + i; idx.push(w, w + nu + 1, w + 1, w + 1, w + nu + 1, w + nu + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = p.piece(g, c, {}, mat); G.add(m); return m;
}
// Tube libre : une courbe, et un rayon qui dépend de l'endroit (t) et de l'angle (a, 0 devant) : cône de chapeau, manche, serpent, col
export function gaine(p, pts, rayon, c, { seg = 30, cotes = 24, ex = 1, ez = 1, mat = 'velours', opts = {}, ouvert = null } = {}) {
  seg = max(6, Math.round(seg * p.fin)); cotes = max(8, Math.round(cotes * p.fin)); const cv = new THREE.CatmullRomCurve3(pts.map((q) => V3(...q))), pos = [], uv = [], idx = [], [a0, a1] = ouvert || [0, TAU];
  for (let i = 0; i <= seg; i++) { const t = i / seg, P = cv.getPointAt(t), T = cv.getTangentAt(t), Z = V3(0, 0, 1).addScaledVector(T, -T.z).normalize(), X = T.clone().cross(Z); for (let j = 0; j <= cotes; j++) { const a = a0 + ((a1 - a0) * j) / cotes, r = rayon(t, a), v = P.clone().addScaledVector(X, S(a) * r * ex).addScaledVector(Z, C(a) * r * ez); pos.push(v.x, v.y, v.z); uv.push(j / cotes, t); if (i < seg && j < cotes) { const q = i * (cotes + 1) + j; idx.push(q, q + 1, q + cotes + 1, q + 1, q + cotes + 2, q + cotes + 1); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return p.piece(g, c, opts, mat);
}
// Pan qui part du corps et balance avec les hanches : jupe entière (u0 0 → u1 1) ou robe ouverte devant (0.58 → 1.42), avec sa doublure
export function evaser(p, q, y0, { envers = null, u0 = 0, u1 = 1, off = 0.004, ...o }) { const G = p.groupe(p.gC, 0, y0, 0); pan(p, q, G, y0, { ...o, u0, u1, off }); if (envers) pan(p, q, G, y0, { ...o, u0, u1, off: off - 0.012, c: envers }); p.ballant(G, { raideur: 60, amorti: 4, force: 0.35 }); return G; }
// Plastron : une pièce de tissu qui épouse la poitrine, de y0 à y1, large de 2 × l(t)
export function plastron(p, q, y0, y1, l, c, { off = 0.01, mat = 'tissu', nx = 10, ny = 8 } = {}) {
  const pos = [], uv = [], idx = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const t = j / ny, x = (i / nx - 0.5) * 2 * (typeof l === 'function' ? l(t) : l); pos.push(...q.face(x, y0 + (y1 - y0) * t, off)); uv.push(i / nx, t); if (i < nx && j < ny) { const w = j * (nx + 1) + i; idx.push(w, w + 1, w + nx + 1, w + 1, w + nx + 2, w + nx + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = p.piece(g, c, {}, mat); p.gC.add(m); return m;
}
// Nœud de ruban : deux coques, un cœur, deux pans
export function noeud(p, g, c, k = 1, { pans = 1, mat = 'soyeux', c2 = c } = {}) {
  p.paire((s) => { g.add(p.piece(fuseau([[s * 0.015, 0, 0], [s * 0.1, 0.05, 0.01], [s * 0.19, 0.035, 0]].map((q) => q.map((v) => v * k)), 0.03 * k, 0.075 * k, { cotes: 12, seg: 10 }), c, { s: [1, 1, 0.55] }, mat), p.piece(geo.boule(14), c, { p: [s * 0.185 * k, 0.035 * k, 0], s: [0.04 * k, 0.076 * k, 0.04 * k] }, mat)); if (pans) g.add(p.piece(fuseau([[0, 0, 0], [s * 0.06, -0.12 * pans, 0.012], [s * 0.1, -0.26 * pans, 0]].map((q) => q.map((v) => v * k)), 0.022 * k, 0.045 * k, { cotes: 8, seg: 8 }), c2, { s: [1, 1, 0.35] }, mat)); });
  g.add(p.piece(geo.boule(14), c2, { s: [0.045 * k, 0.05 * k, 0.04 * k] }, mat)); return g;
}
// Dans « habiller », les couleurs d'une bête sont traduites une seule fois : t(couleur) rend celle de la robe choisie
export const parer = (p, f) => { const g = p.teinte; p.teinte = (x) => x; f(p.teintes); p.teinte = g; };
// Œil de bête : globe de couleur et pupille fendue (fente : largeur, haut : hauteur)
export function oeilBete(p, o, etat, { globe = '#F6D53A', bas = '#FFF2A0', fente = 0.2, haut = 0.72, bord: tourOeil = NUIT, lueur = false } = {}) {
  if (['joie', 'ferme', 'etoile', 'coeur', 'croix'].includes(etat)) return null;
  const { rx, ry, s } = o, g = new THREE.Group(), rz = rx * 0.5, T = p.teintes, coupe = { mi: () => 0.06, fache: (x) => 0.3 + 0.48 * x * (s || 1), triste: (x) => 0.36 - 0.48 * x * s, malin: (x) => 0.12 + 0.24 * x * s }[etat];
  const cc = new THREE.Color(T(globe)), cb = new THREE.Color(T(bas)), taille = (m, k = 1) => { if (coupe) { const q = m.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const y = coupe(q.getX(i) * k); if (q.getY(i) > y) q.setY(i, y); } m.geometry.computeVertexNormals(); } return m; };
  g.add(p.piece(geo.boule(22), tourOeil, { p: [0, 0, -rz * 0.3], s: [rx * 1.13, ry * 1.1, rz * 0.98], ombre: false }), taille(p.piece(geo.boule(26), (x, y) => '#' + cc.clone().lerp(cb, doux(0.5 - y * 0.9)).getHexString(), { s: [rx, ry, rz], ombre: false }, lueur ? 'lueur' : 'vinyle')));
  const pu = p.piece(geo.boule(16), NUIT, { p: [0, 0, rz * 0.62], s: [rx * fente, ry * haut, rz * 0.46], ombre: false }), P = pu.geometry.attributes.position; if (coupe) { const y1 = coupe(0) / haut; for (let i = 0; i < P.count; i++) if (P.getY(i) > y1) P.setY(i, y1); } g.add(pu);
  if (coupe) { const l = p.piece(geo.boule(26), p.c.paupiere ? T(p.c.paupiere) : ton(p.fond, 0.84), { ombre: false }, 'corps'), q = l.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const y = coupe(q.getX(i)) - 0.03; if (q.getY(i) < y) q.setY(i, y); } l.geometry.computeVertexNormals(); l.scale.set(rx * 1.09, ry * 1.07, rz * 1.16); g.add(l); }
  g.add(p.piece(geo.boule(10), BLANC, { p: [-0.32 * rx, (coupe ? -0.24 : 0.36) * ry, rz * 0.9], s: [rx * 0.2, ry * 0.17, rz * 0.12], ombre: false }, 'lueur')); return g;
}
// Objet tenu de la main gauche (il suit le bras)
export const mainG = (p, x = 0, y = -0.06, z = 0.05) => p.groupe(p.brasG.main, x, y, z);
// Garde un objet tenu bien droit, quel que soit l'angle du bras (un bouclier se montre de face, une balance pend)
export const droit = (p, g, e = [0, 0, 0]) => { const q = new THREE.Quaternion(), b = new THREE.Quaternion().setFromEuler(new THREE.Euler(...e)); p.anime(() => { q.identity(); for (let o = g.parent; o && o !== p.gC; o = o.parent) q.premultiply(o.quaternion); g.quaternion.copy(q.invert()).multiply(b); }); return g; };
// Une plume plate, plantée par le bas : longueur l, largeur w, penchée de a
export const penne = (p, g, c, x, y, z, a, l, w, { mat = 'plumes', bout = null, ry = 0, ep = 0.018, n = 10 } = {}) => g.add(p.piece(geo.boule(n), bout ? (X, Y) => (Y > 0.45 ? bout : c) : c, { p: [x + S(a) * l * 0.5, y + C(a) * l * 0.5, z], r: [0, ry, -a], s: [w, l * 0.56, ep] }, mat));
// De loin (niveau 2), les sommets voisins se regroupent : même silhouette, presque moitié moins de triangles
const legers = new WeakMap(), grouper = (g, cx, cy, cz) => {
  const P = g.attributes.position, I = g.index, cases = new Map(), garde = [], num = new Uint32Array(P.count), idx = []; for (let i = 0; i < P.count; i++) { const k = ((Math.round(P.getX(i) / cx) + 2048) * 4096 + Math.round(P.getY(i) / cy) + 2048) * 4096 + Math.round(P.getZ(i) / cz) + 2048; let n = cases.get(k); if (n === undefined) { n = garde.length; cases.set(k, n); garde.push(i); } num[i] = n; }
  for (let i = 0; i < I.count; i += 3) { const a = num[I.getX(i)], b = num[I.getX(i + 1)], c = num[I.getX(i + 2)]; if (a !== b && b !== c && a !== c) idx.push(a, b, c); }
  const l = new THREE.BufferGeometry(); for (const [nom, A] of Object.entries(g.attributes)) { const n = A.itemSize, t = new Float32Array(garde.length * n); garde.forEach((v, j) => { for (let q = 0; q < n; q++) t[j * n + q] = A.array[v * n + q]; }); l.setAttribute(nom, new THREE.BufferAttribute(t, n)); } l.setIndex(idx); l.computeVertexNormals(); return l;
};
export function alleger(p) {
  if (p.fin > 0.5) return; p.objet.updateMatrixWorld(true); const e = V3();
  p.objet.traverse((o) => {
    const g = o.geometry; if (!o.isMesh || o.isSkinnedMesh || o.material.map || !g.index || g.isInstancedBufferGeometry || g.index.count < 780 || Object.values(g.attributes).some((a) => a.isInterleavedBufferAttribute || a.normalized)) return;
    if (g.userData.partage || o.material === p.mats.get('cheveux')) { if (!legers.has(g)) legers.set(g, grouper(g, 0.08, 0.08, 0.08)); o.geometry = legers.get(g); return; } // coiffures : une seule fois pour toute la classe
    o.getWorldScale(e); for (const c of [0.05, 0.03, 0.018]) { const l = grouper(g, c / e.x, c / e.y, c / e.z); if (l.index.count > g.index.count * 0.3) { if (l.index.count < g.index.count * 0.9) { g.dispose(); o.geometry = l; } return; } l.dispose(); }
  });
}
// Comme « personne », mais allégée quand elle est vue de loin
export const figurine = (f) => personne((v) => { const o = f(v), plus = o.plus; o.plus = (p) => { plus?.(p); alleger(p); }; return o; });
// Un motif de cœurs à répéter sur une étoffe
const semisCoeurs = (a, b) => (c) => { c.fillStyle = a; c.fillRect(0, 0, 256, 256); c.fillStyle = b; for (const [x, y] of [[64, 60], [192, 188]]) { c.beginPath(); c.moveTo(x, y + 40); c.bezierCurveTo(x - 62, y - 2, x - 34, y - 48, x, y - 16); c.bezierCurveTo(x + 34, y - 48, x + 62, y - 2, x, y + 40); c.fill(); } };
const pique = (c, x, y, k, sens = 1) => { c.save(); c.translate(x, y); c.scale(k, k * sens); c.beginPath(); c.moveTo(0, -1); c.bezierCurveTo(0.3, -0.45, 1, -0.2, 0.86, 0.36); c.bezierCurveTo(0.74, 0.74, 0.28, 0.72, 0.1, 0.42); c.quadraticCurveTo(0.12, 0.8, 0.34, 1); c.lineTo(-0.34, 1); c.quadraticCurveTo(-0.12, 0.8, -0.1, 0.42); c.bezierCurveTo(-0.28, 0.72, -0.74, 0.74, -0.86, 0.36); c.bezierCurveTo(-1, -0.2, -0.3, -0.45, 0, -1); c.fill(); c.restore(); };
const carreaux = (a, b, d) => (c, W) => { const k = W / 4; c.fillStyle = a; c.fillRect(0, 0, W, W); c.globalAlpha = 0.55; c.fillStyle = b; for (let i = 0; i < 2; i++) { c.fillRect(i * k * 2, 0, k, W); c.fillRect(0, i * k * 2, W, k); } c.globalAlpha = 1; c.fillStyle = d; for (let i = 0; i < 2; i++) { c.fillRect((i * 2 + 1.45) * k, 0, 4, W); c.fillRect(0, (i * 2 + 1.45) * k, W, 4); } };

export const CORPS = {
  // ================= Alice : robe jaune, tablier blanc gansé de bleu, bas rayés, une fiole et un gâteau =================
  alice: figurine((v) => {
    const robe = v.robe || '#F7C93E', bleu = v.bleu || '#3E78C9', linge = v.linge || '#FFFDF6', che = v.cheveux || '#E8B955';
    return {
      taille: 1.35, corpulence: 'menue', peau: v.peau || '#F8D6C0', coupe: 'long', cheveux: che, regard: 'grands', iris: v.iris || 'bleu', cils: 'naturels', sourcils: 'arques', nez: 'petit', jambes: linge, bouche: { l: 0.34, style: 'sourire' },
      plus(p) {
        const i = p.f.robe || 'a'; vetir(p, 'bas' + i, { c: linge, manche: 0, ceinture: 0.3, jambe: 0.94, ep: 0.012, raies: { n: 5, l: 0.5, c: bleu, d: 0 } });
        vetir(p, 'robe' + i, { c: robe, m: 'toile', manche: 0.36, bas: 0.26, ep: (f, s, t) => 0.026 + 0.085 * (1 - t) * S(min(1, s / 0.38) * PI), gonfle: 0.03, ourlet: bleu, large: 0.022, plus(_, q) {
          const y = q.H * 0.38, j = { long: 0.27, evase: 0.27, plis: 9, creux: 0.03 }; q.jupe(y - 0.012, 0.3, 0.25, linge, { plis: 15, creux: 0.026 }); const G = q.jupe(y, j.long, j.evase, robe, j);
          pan(p, q, G, y, { ...j, de: 0.8, a: 0.87, c: bleu, off: 0.006, nv: 2 }); const b = { ...j, u0: 0.335, u1: 0.665 }; pan(p, q, G, y, { ...b, a: 0.8, c: linge, off: 0.02 }); pan(p, q, G, y, { ...b, de: 0.68, a: 0.72, c: bleu, off: 0.024, nv: 2 });
          plastron(p, q, y, q.col - 0.09, (t) => 0.13 + 0.03 * t, linge, { off: 0.012 }); q.anneau(y + 0.006, 0.03, bleu, { mat: 'soyeux' }); q.anneau(q.col - 0.012, 0.03, linge, { haut: 1.1 });
          const n = new THREE.Group(); q.poserTour(n, 0, y + 0.02, 0.05); noeud(p, n, bleu, 1.35, { pans: 1.1 });
        } });
        // le ruban : large, posé en arrière du front, avec un petit nœud sur le côté
        const T = p.T, arc = tour(19, (k) => { const a = (k * (19 / 18) - 0.5) * 2.75; return [S(a) * (T.A + 0.052), T.H * 0.46 + C(a) * (T.H * 0.54 + 0.075), 0.13 - 0.1 * C(a)]; }); if (!p.f.tete) { p.tete.add(p.piece(fuseau(arc, 0.05, 0.05, { seg: 34, cotes: 10 }), bleu, { s: [1, 1, 1] }, 'soyeux')); const n = p.groupe(p.tete, 0.24, T.H + 0.03, 0.1); n.rotation.z = -0.3; noeud(p, n, bleu, 0.85, { pans: 0 }); }
        souliers(p, '#22202C', { bride: '#22202C', pointe: 0.25 });
        if (!p.f.main) {
          const g = enMain(p), f = p.groupe(g, 0, 0.02, 0); g.scale.setScalar(1.15); f.add(tourne(p, [[0, 0], [0.09, 0], [0.108, 0.02], [0.108, 0.17], [0.05, 0.235], [0.034, 0.255], [0.034, 0.31]], v.potion || '#5FC9DE', {}, 'vernis', 28), tourne(p, [[0.03, 0.3], [0.05, 0.302], [0.05, 0.325], [0, 0.33]], '#EAF8FF', {}, 'vernis', 18), p.piece(geo.boule(12), '#B98450', { p: [0, 0.345, 0], s: [0.036, 0.04, 0.036] }));
          const e = image(p, 'boismoi', 0.19, 0.11, (c, W, H) => { c.fillStyle = '#FFF6DC'; c.fillRect(0, 0, W, H); c.strokeStyle = '#B0402E'; c.lineWidth = 7; c.strokeRect(8, 8, W - 16, H - 16); c.fillStyle = '#7A2418'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${H * 0.36}px Georgia,serif`; c.fillText('BOIS-', W / 2, H * 0.32); c.fillText('MOI', W / 2, H * 0.7); }, { rug: 0.8 }); e.position.set(0, 0.1, 0.112); f.add(e);
          const h = mainG(p, 0, -0.05, 0.07); h.add(p.piece(geo.cyl(1, 0.8, 20), '#E7A24E', { p: [0, 0, 0], s: [0.075, 0.07, 0.075] }), p.piece(geo.boule(18), '#FF9DB6', { p: [0, 0.045, 0], s: [0.085, 0.055, 0.085] }), p.piece(geo.boule(10), '#D3212D', { p: [0, 0.105, 0], s: 0.03 }, 'vernis')); // le gâteau « Mange-moi »
        }
      },
    };
  }),
  // ================= Le Chapelier : tout petit bonhomme, immense chapeau qui n'a pas trouvé preneur =================
  chapelier: figurine((v) => {
    const c1 = v.c1 || '#4E8A5A', c2 = v.c2 || '#F2E3B4', c3 = v.c3 || '#C8443A', gil = v.gilet || '#F0B93C', che = v.cheveux || '#8A4F2A';
    return {
      taille: 1.45, corpulence: 'menue', peau: v.peau || '#F3CDB0', coupe: 'boucle', cheveux: che, chapeau: true, regard: 'grands', iris: v.iris || 'vert', sourcils: 'broussailleux', nez: 'long', joues: '#F0887C', bouche: { l: 0.42, style: 'large' },
      vetements: [['pantalon', { c: ton(c1, 0.62), motif: 'carreaux', c2: c3, c3: c2, large: 0.02 }], ['tshirt', { c: '#FFFBEF', c2: '#FFFFFF', manche: 0.94 }], ['gilet', { c: gil, c3: '#7A3B22', gousset: true }], ['veste', { c: c1, c2: ton(c1, 0.7), c3: OR, bas: 0.02, basque: 0.2 }]], porte: { main: 'tasse' },
      plus(p) {
        // nœud papillon à pois, plus large que les épaules
        const g = p.groupe(p.gC, 0, p.C.H * 0.8, p.C.z(0, p.C.H * 0.74) + 0.06); p.paire((s) => g.add(p.piece(fuseau([[s * 0.02, 0, 0], [s * 0.14, 0.01, 0.01], [s * 0.27, 0.01, -0.03]], 0.035, 0.125, { cotes: 14, seg: 12 }), c3, { s: [1, 1, 0.4] }, 'soyeux'), ...[[0.12, 0.03], [0.2, -0.035], [0.215, 0.06], [0.11, -0.03]].map(([x, y]) => p.piece(geo.boule(8), c2, { p: [s * x, y, 0.048 - x * 0.06], s: [0.017, 0.017, 0.012], ombre: false })))); g.add(p.piece(geo.boule(14), ton(c3, 0.75), { s: [0.045, 0.055, 0.045] }, 'soyeux')); p.ballant(g, { raideur: 70, amorti: 4, force: 0.4 });
        souliers(p, '#7A3B22', { talon: 0.05, long: 0.05, bec: 0.03, boucle: OR, bottine: 0.12 });
        if (p.f.tete) return;
        const o = coiffe(p, { souple: 60, incl: -0.02 }), k = o.B / o.A, h = 0.78, G = p.groupe(o.g), cle = `chapeau.${c1}.${c2}.${c3}`, sc = [o.A, 1, o.B]; G.rotation.z = -0.13; o.g.position.y += 0.02;
        const lat = new THREE.LatheGeometry([[0.98, -0.02], [0.97, 0.16], [0.99, 0.32], [1.05, 0.5], [1.15, 0.66], [1.26, h]].map(([r, y]) => new THREE.Vector2(r, y)), max(16, Math.round(48 * p.fin))), m = image(p, cle, 1, 1, carreaux(c1, ton(c1, 0.55), c2), { rug: 0.85, double: true, repete: [5, 1.7], g: lat }); m.scale.set(...sc); G.add(m);
        G.add(p.piece(geo.boule(30), ton(c1, 0.8), { p: [0, h, 0], s: [o.A * 1.25, 0.05, o.B * 1.25] }), p.piece(ourlet({ ...o, A: o.A * 1.26, B: o.B * 1.26 }, 0.03), ton(c1, 0.7), { p: [0, h, 0] }), p.piece(bord(o, 0.27, { ep: 0.055, onde: (a, t) => 0.17 * t * t * abs(S(a)) ** 2 - 0.03 * t * C(a) }), ton(c1, 0.8)), tourne(p, [[1.0, 0.0], [1.005, 0.15]], c3, { s: sc }, 'soyeux'), p.piece(geo.boite(0.2), OR, { p: [0, 0.075, o.B * 1.0], s: [0.13, 0.13, 0.04] }, 'metal'));
        const e = image(p, 'prix', 0.3, 0.2, (c, W, H) => { c.fillStyle = '#FFF8E2'; c.fillRect(0, 0, W, H); c.strokeStyle = '#B9A67A'; c.lineWidth = 5; c.strokeRect(5, 5, W - 10, H - 10); c.fillStyle = '#2A2230'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `italic 400 ${H * 0.2}px Georgia,serif`; c.fillText('Dans ce style', W / 2, H * 0.24); c.font = `700 ${H * 0.48}px Georgia,serif`; c.fillText('10/6', W / 2, H * 0.64); }, { rug: 0.8, double: true }); e.position.set(0.17, 0.27, o.B * 0.985 + 0.02); e.rotation.set(0.02, 0.2, -0.22); G.add(e);
        G.add(p.piece(fuseau([[-o.A * 0.7, 0.08, o.B * 0.74], [-o.A * 0.98, 0.42, o.B * 0.62], [-o.A * 1.18, 0.66, o.B * 0.35], [-o.A * 1.5, 0.7, 0.1]], 0.02, 0.07, { seg: 14, cotes: 10 }), c2, { s: [1, 1, 0.8] }, 'plumes'));
        // sous le chapeau : une tasse propre, évidemment
        const t = p.groupe(p.tete, 0, p.T.H + 0.0, 0); t.add(tourne(p, [[0.05, 0], [0.1, 0.03], [0.13, 0.13]], '#FFF3DC', {}, 'vinyle2', 22), p.piece(geo.tore(0.22), '#FFF3DC', { p: [0.14, 0.07, 0], s: 0.045 }), tourne(p, [[0.06, 0], [0.19, 0.02]], '#F28FA6', {}, 'vinyle2', 22));
        const y0 = G.position.y; let l = 0; p.anime((_, dt, q) => { l += (q.ai - l) * min(1, dt * 11); G.position.y = y0 + (l > 0 ? 0.56 * l : 0.3 * l); G.rotation.z = -0.13 - 0.45 * max(0, l); t.visible = l > 0.08; });
      },
    };
  }),
  // ================= Le Lapin blanc : veston à carreaux, gilet, lorgnon et montre géante =================
  lapinblanc: {
    matiere: 'fourrure', fond: '#FBF7F0', tete: { ...TETE, A: 0.55, H: 0.92, D: 0.88, bosses: [{ x: 0, y: 0.29, z: 0.36, rx: 0.2, ry: 0.15, rz: 0.24, c: '#FFFFFF' }] }, tronc: { ...TRONC, A: 0.37, H: 0.82, k: -0.12 }, pivot: 0.68, cou: 0.7, jambe: 0.24,
    yeux: [[0.255, 0.56, 0.09, 0.135]], iris: '#E0567E', paupiere: '#EBDCD6', bouche: { y: 0.24, l: 0.34, style: 'chat' }, joues: { x: 0.37, y: 0.37, l: 0.16, c: '#F79DB4' },
    bras: { ...BRAS, r: 0.11, r1: 0.1, rm: 0.118 }, pattes: { r: 0.14 }, chapeau: { r: 0.46, incl: -0.05, z: 0.06 },
    batir(p) {
      truffe(p, 0.405, 0.046, '#F0789A'); p.nez.add(p.piece(geo.boite(0.2), '#FFFDF4', { p: [0, p.fy(0.165), p.T.z(0, p.fy(0.2)) + 0.004], s: [0.085, 0.075, 0.025], ombre: false }));
      p.paire((s) => [0.07, -0.05].forEach((a) => p.tete.add(p.piece(fuseau([[s * 0.24, 0.3 + a * 0.4, 0.46], [s * 0.45, 0.31 + a, 0.46], [s * 0.64, 0.29 + a * 1.7, 0.38]], 0.009, 0.004, { seg: 6, cotes: 5 }), '#B9AFB4', { ombre: false }))));
      oreilles(p, { x: 0.24, y: 0.92, z: -0.05, rz: 0.14, ouvre: 0.36, souple: 40, faire: (g) => pointue(p, g, { h: 0.92, r: 0.11, fin: 0.06, milieu: 0.185, c: '#FBF7F0', dedans: '#F9A9C0', plat: 0.5 }) });
      const V = p.C, q = V.P(0, V.H * 0.2).addScaledVector(V.N(0, V.H * 0.2), 0.07); p.chair.boule(p.gC, '#FFFFFF', { p: q.toArray(), s: 0.13, br: p.chair.branche(), k: 0.07 });
    },
    habiller(p) { parer(p, (t) => {
      const r = p.f.robe || 'a', rouge = t('#C8343F'), bleu = t('#2F5FA8');
      if (!p.f.habit) {
        vetir(p, 'gilet' + r, HAUTS.gilet({ c: rouge, c3: OR, gousset: true })); vetir(p, 'veston' + r, { c: bleu, manche: 0.86, bas: 0.12, ep: 0.036, ouvert: (k) => 0.3 + 0.34 * k, ourlet: ton(bleu, 0.7), large: 0.016, imprime: carreaux(bleu, ton(bleu, 0.6), t('#F2D79A')), maille: 2.6, plus(_, q) { q.jupe(q.H * 0.16, 0.16, 0.05, bleu, { plis: 3, creux: 0.008 }).visible = false; } });
        const y = p.C.H * 0.75; p.gC.add(p.piece(p.C.anneau(y, 0.045, 0.0), '#FFFFFF', { s: [1, 1, 1] }, 'tissu')); const n = p.groupe(p.gC, 0, y - 0.02, p.C.z(0, y - 0.02) + 0.05); noeud(p, n, t('#F2B632'), 0.95, { pans: 0 });
      }
      if (!p.f.yeux) lunettes(p, { forme: ROND, monture: OR, verre: '#EAF6FF', ep: 0.1, metal: true, k: 1.28, pont: 0.02, branches: false });
      if (!p.f.main) { // la montre : cadran, trotteuse affolée, chaîne
        const g = enMain(p), m = p.groupe(g, 0, 0.24, 0); m.add(p.piece(geo.cyl(1, 1, 34), OR, { r: [PI / 2, 0, 0], s: [0.23, 0.07, 0.23] }, 'metal'), p.piece(geo.tore(0.11), '#FFDF7A', { p: [0, 0, 0.03], s: 0.215 }, 'metal'), p.piece(geo.cyl(1, 1, 12), OR, { p: [0, 0.255, 0], s: [0.03, 0.06, 0.03] }, 'metal'), p.piece(geo.tore(0.2), OR, { p: [0, 0.32, 0], s: 0.052 }, 'metal'));
        const c = image(p, 'cadran', 0.4, 0.4, (k, W) => { const c0 = W / 2; k.fillStyle = '#FFFDF2'; k.beginPath(); k.arc(c0, c0, c0, 0, 7); k.fill(); k.fillStyle = '#23202E'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = `700 ${W * 0.13}px Georgia,serif`; ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { const a = (i / 12) * TAU; k.save(); k.translate(c0 + S(a) * W * 0.385, c0 - C(a) * W * 0.385); k.rotate(a); k.fillText(n, 0, 0); k.restore(); }); }, { rug: 0.4, g: new THREE.CircleGeometry(0.195, 28) }); c.position.z = 0.037; m.add(c);
        const ai = (l, e, k, z) => { const h = p.groupe(m, 0, 0, z); h.add(p.piece(geo.boite(0.3), k, { p: [0, l * 0.42, 0], s: [e, l, 0.012], ombre: false })); return h; }, a = ai(0.1, 0.026, NUIT, 0.046), b = ai(0.15, 0.018, NUIT, 0.052), d = ai(0.16, 0.009, '#D3212D', 0.058); m.add(p.piece(geo.boule(8), '#D3212D', { p: [0, 0, 0.06], s: 0.018, ombre: false }));
        p.anime((h) => { a.rotation.z = -h * 0.5; b.rotation.z = -h * 3; d.rotation.z = -floor(h * 6) * (TAU / 24); });
        const l = p.groupe(m, 0, 0.36, 0); for (let i = 0; i < 6; i++) l.add(p.piece(geo.tore(0.3), '#FFDF7A', { p: [0.035 * i, 0.03 * S(i * 0.9), 0], r: [0, i % 2 ? PI / 2 : 0, 0], s: [0.028, 0.022, 0.022] }, 'metal'));
      }
    }); },
  },
  // ================= Le Chat du Cheshire : tigré, rond, tout en sourire ; le reste est facultatif =================
  cheshire: {
    matiere: 'fourrure', fond: '#B58BC8', tete: { A: 0.74, H: 0.94, D: 0.82, m: 2.35, n: 2.05, k: -0.1 }, tronc: { A: 0.47, H: 0.74, D: 0.92, m: 2.4, n: 2, k: -0.2 }, pivot: 0.58, cou: 0.66, jambe: 0.16, fonte: 0.14,
    peindreT(t) { const c = '#6F4A96'; t.trait([[0, 0.96], [0, 0.74]], 0.075, c); t.trait([[0.17, 0.95], [0.12, 0.76]], 0.065, c, { miroir: true }); t.trait([[0.34, 0.9], [0.26, 0.77]], 0.055, c, { miroir: true }); for (const y of [0.66, 0.48, 0.3]) t.trait([[0.5, y - 0.02], [0.66, y + 0.03], [0.98, y + 0.06]], 0.075, c, { tour: true, miroir: true }); t.ovale(0, 0.2, 0.46, 0.17, '#F1E2F6'); },
    peindreC(t) { for (const y of [0.6, 0.42, 0.24, 0.08]) t.trait([[0.32, y], [0.6, y + 0.03], [1.02, y + 0.05]], 0.075, '#6F4A96', { tour: true, miroir: true }); t.ovale(0, 0.3, 0.26, 0.3, '#F1E2F6'); },
    yeux: [[0.27, 0.63, 0.125, 0.135]], paupiere: '#8E64AC', oeil: (p, o, e) => oeilBete(p, o, e, { globe: '#F2C81E', bas: '#FFF3A0', fente: 0.17, haut: 0.78 }),
    bras: { ...BRAS, y: 0.7, l: 0.33, c: (s) => (S(s * 15) > 0.45 ? '#6F4A96' : '#B58BC8'), main: '#F1E2F6' }, pattes: { r: 0.15, pied: '#F1E2F6' }, chapeau: { r: 0.6, incl: -0.08 },
    batir(p) {
      truffe(p, 0.475, 0.056, '#E8628C'); oreilles(p, { x: 0.47, y: 0.83, rz: 0.36, faire: (g) => pointue(p, g, { h: 0.36, r: 0.23, c: '#8E64AC', dedans: '#F6A9C4' }) });
      p.paire((s) => [0.13, 0.02, -0.09].forEach((a) => p.tete.add(p.piece(fuseau([[s * 0.56, 0.4 + a * 0.6, 0.42], [s * 0.78, 0.41 + a, 0.42], [s * 0.98, 0.39 + a * 1.7, 0.32]], 0.013, 0.005, { seg: 6, cotes: 6 }), NUIT, { ombre: false }))));
      queue(p, [[0, 0, 0.05], [0.26, -0.08, -0.2], [0.6, 0.02, -0.24], [0.74, 0.34, -0.16], [0.56, 0.62, -0.08]], 0.12, 0.1, (x, y, z) => (S(Math.hypot(x, y, z) * 24) > 0.1 ? '#6F4A96' : '#B58BC8'), { balance: 0.45, milieu: 0.14 });
    },
    habiller(p) {
      // le sourire : trois dessins (dents serrées, éclat de rire, grimace gênée) posés sur les joues
      const croissant = (c, W, H, h0, h1, ouvert) => { const T = () => { c.beginPath(); c.moveTo(W * 0.045, H * h0); c.quadraticCurveTo(W * 0.5, H * h1, W * 0.955, H * h0); c.bezierCurveTo(W * 0.86, H * 1.14, W * 0.14, H * 1.14, W * 0.045, H * h0); c.closePath(); }; T(); c.fillStyle = ouvert ? '#5C1636' : '#FFFDF4'; c.fill(); c.save(); c.clip(); if (ouvert) { c.fillStyle = '#FF7E93'; c.beginPath(); c.ellipse(W * 0.5, H * 1.02, W * 0.2, H * 0.22, 0, 0, 7); c.fill(); c.fillStyle = '#FFFDF4'; c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W * 0.955, H * (h0 + 0.12)); c.quadraticCurveTo(W * 0.5, H * (h1 + 0.44), W * 0.045, H * (h0 + 0.12)); c.fill(); }
        c.strokeStyle = 'rgba(70,40,90,.55)'; c.lineWidth = W * 0.007; for (let i = 1; i < 12; i++) { const x = W * (0.045 + (i / 12) * 0.91); c.beginPath(); c.moveTo(x, 0); c.lineTo(x + (x - W / 2) * -0.06, ouvert ? H * 0.62 : H); c.stroke(); } if (!ouvert) { c.beginPath(); c.moveTo(0, H * (h0 + 0.05)); c.quadraticCurveTo(W * 0.5, H * (h1 + 0.62), W, H * (h0 + 0.05)); c.stroke(); } c.restore(); T(); c.lineWidth = W * 0.017; c.strokeStyle = NUIT; c.stroke(); for (const s of [0, 1]) { c.beginPath(); const x = s ? W * 0.955 : W * 0.045; c.moveTo(x + (s ? -1 : 1) * W * 0.03, H * (h0 - 0.1)); c.quadraticCurveTo(x, H * h0 * 0.9, x + (s ? 1 : -1) * W * 0.02, H * (h0 + 0.12)); c.stroke(); } };
      const y = p.fy(0.265), d = [[0.2, 0.62, false], [0.12, 0.42, true]].map(([a, b, o]) => p.decal(0, y, 1.02, 0.42, (c, W, H) => croissant(c, W, H, a, b, o), 512, 0.012)); d.push(p.decal(0, y, 0.62, 0.22, (c, W, H) => { c.lineWidth = W * 0.03; c.strokeStyle = NUIT; c.beginPath(); c.roundRect(W * 0.06, H * 0.2, W * 0.88, H * 0.6, H * 0.28); c.fillStyle = '#FFFDF4'; c.fill(); c.stroke(); c.lineWidth = W * 0.012; c.beginPath(); c.moveTo(W * 0.07, H * 0.5); c.lineTo(W * 0.93, H * 0.5); for (let i = 1; i < 8; i++) { c.moveTo(W * (0.06 + i * 0.11), H * 0.2); c.lineTo(W * (0.06 + i * 0.11), H * 0.8); } c.stroke(); }, 512, 0.012));
      // il s'efface poil par poil (canal « ai ») : ne restent que les yeux, les moustaches et le sourire
      const peau = [p.mats.get('peau'), p.mats.get('poils')].filter(Boolean); peau.forEach((m) => { m.alphaHash = true; m.needsUpdate = true; }); let a = 0;
      p.anime((_, dt, q) => { const n = ['rire', 'parle', 'oh', 'langue'].includes(p.levre) ? 1 : ['triste', 'grimace'].includes(p.levre) ? 2 : 0; d.forEach((m, i) => { m.visible = i === n; m.scale.y = i === 1 && p.levre === 'parle' ? 0.86 : 1; }); a += (max(0, min(1, q.ai)) - a) * min(1, dt * 6); peau.forEach((m) => { m.opacity = 1 - a; }); p.peau.visible = a < 0.985; if (p.poils) p.poils.visible = a < 0.985; p.peau.castShadow = a < 0.5; });
    },
  },
  // ================= La Reine de cœur : large comme un trône, et déjà fâchée =================
  reine: figurine((v) => {
    const c1 = v.c1 || '#D3212D', c2 = v.c2 || '#FFD23F', c3 = v.c3 || '#23305E', che = v.cheveux || '#4A2418';
    return {
      taille: 1.5, corpulence: 'tresronde', peau: v.peau || '#F6C9AE', coupe: 'macarons', cheveux: che, regard: 'ronds', iris: v.iris || 'brun', fard: 'bleu', cils: 'fournis', sourcils: 'epais', levres: '#C2182B', joues: '#F0525E', signe: 'grain', bouche: { l: 0.34 }, jambes: '#FFFFFF',
      porte: { tete: ['couronne', { '#FFC233': c2, '#FFA51F': ton(c2, 0.8), '#FFD75E': ton(c2, 1.15), '#F0509A': c1, '#2D8CF0': c1, '#2EBD6B': c1 }] },
      plus(p) {
        const i = p.f.robe || 'a'; vetir(p, 'reine' + i, { c: c1, m: 'soyeux', manche: 0.9, bas: 0.26, ep: (f, s, t) => 0.03 + 0.07 * (1 - t) * S(min(1, s / 0.55) * PI), gonfle: 0.03, ourlet: c2, large: 0.045, plus(_, q) {
          const y = q.H * 0.4, j = { long: 0.95, evase: 0.26, plis: 10, creux: 0.026 }, G = q.jupe(y, j.long, j.evase, c1, { ...j, mat: 'soyeux' }); // panneaux de carte à jouer : or, nuit, cœurs
          pan(p, q, G, y, { ...j, de: 0.86, a: 0.97, c: c2, off: 0.008, nv: 2 }); for (const [a, b, k, o] of [[0.36, 0.64, c3, 0.014], [0.385, 0.615, c2, 0.02], [0.4, 0.6, '#FFF9EA', 0.026]]) pan(p, q, G, y, { ...j, u0: a, u1: b, a: 0.99, c: k, off: o, mat: 'soyeux' });
          for (const [t, r] of [[0.24, 0.085], [0.5, 0.105], [0.78, 0.125]]) { const w = q.tour(0.5, y, 0), L = min(j.long, y + p.corps.position.y - 0.05), k = p.piece(relief(coeur(), 0.3, 0.14), c1, { p: [0, -L * t, Math.hypot(w[0], w[2]) + 0.045 + j.evase * t ** 0.8], r: [-0.22, 0, 0], s: [r, r, r * 0.6] }, 'vernis'); G.add(k); }
          plastron(p, q, y + 0.02, q.col - 0.08, (t) => 0.1 + 0.12 * t, c3, { off: 0.014, mat: 'soyeux' }); q.poser(p.piece(relief(coeur(), 0.3, 0.14), c1, { s: [0.075, 0.075, 0.05] }, 'vernis'), 0, q.H * 0.62, 0.03); q.anneau(y + 0.01, 0.036, c2, { mat: 'metal' });
          q.anneau(q.col - 0.03, 0.1, '#FFFFFF', { haut: 0.8, off: 0.01, mat: 'velours' }); tour(13, (u, n) => q.poserTour(p.piece(geo.boule(8), NUIT, { s: [0.016, 0.03, 0.014], ombre: false }), u, q.col - 0.03 + 0.035 * (n % 2 ? 1 : -1), 0.112)); // l'hermine
        } });
        p.surFace(p.piece(geo.boule(12), c1, { s: [0.045, 0.045, 0.02], ombre: false }, 'vernis'), 0, p.fy(0.72), 0.004); // cœur de front
        const o = p.groupe(p.tete, 0, p.T.H * 0.05, -p.T.A * 0.62); o.add(p.piece(relief(coeur(), 0.1, 0.06), c1, { p: [0, 0.42, 0], r: [-0.12, 0, 0], s: [0.86, 0.78, 0.5] }, 'soyeux'), p.piece(relief(coeur(), 0.1, 0.05), c2, { p: [0, 0.42, 0.035], r: [-0.12, 0, 0], s: [0.78, 0.7, 0.4] }, 'soyeux'), p.piece(relief(coeur(), 0.1, 0.05), c1, { p: [0, 0.42, 0.06], r: [-0.12, 0, 0], s: [0.71, 0.63, 0.4] }, 'soyeux')); // grand col en cœur
        souliers(p, c1, { talon: 0.05, noeud: c2 });
        if (!p.f.main) { const g = enMain(p); g.add(manche(p, c2, 0.62, 0.028, 0.2, 'metal'), p.piece(geo.boule(14), c2, { p: [0, 0.5, 0], s: 0.05 }, 'metal'), p.piece(geo.boule(12), c2, { p: [0, -0.12, 0], s: 0.042 }, 'metal')); const h = p.piece(relief(coeur(), 0.4, 0.2), c1, { p: [0, 0.68, 0], s: [0.15, 0.15, 0.13] }, 'vernis'); g.add(h); }
      },
    };
  }),
  // ================= Deux de pique : garde en carton, plat, un pinceau à la main et une rose à moitié rouge =================
  carte: {
    matiere: 'os', fond: '#FBF7EC', tete: { A: 0.47, H: 1.36, D: 0.19, m: 10, n: 7 }, cou: 0.26, jambe: 0.42, fonte: 0.012, haut: 0.9,
    yeux: [[0.165, 0.545, 0.082, 0.112]], iris: '#7A6AC0', bouche: { y: 0.435, l: 0.34, style: 'mince' }, // les joues sont imprimées avec la carte
    bras: { y: 0.43, l: 0.36, r: 0.062, r1: 0.056, rm: 0.086, c: '#23202E', main: '#FFFFFF', k: 0.01, rentre: 0.02 }, pattes: { r: 0.075, x: 0.2, c: '#23202E', pied: '#23202E', k: 0.01 }, chapeau: { r: 0.9, incl: 0 },
    batir(p) {
      const T = p.T, z = T.D * T.A + 0.004, L = 0.86, H = 1.27, t = p.teintes, enc = t('#23202E'), dos = t('#C8343F'), fond = t('#FBF7EC'), k = p.f.robe || 'a';
      const face = image(p, 'pique' + k, L, H, (c, W, Q) => { c.fillStyle = fond; c.fillRect(0, 0, W, Q); c.strokeStyle = 'rgba(90,70,60,.16)'; c.lineWidth = 4; c.beginPath(); c.roundRect(W * 0.03, W * 0.03, W * 0.94, Q - W * 0.06, W * 0.07); c.stroke(); c.fillStyle = 'rgba(240,120,130,.75)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(W * (0.5 + s * 0.32), Q * 0.545, W * 0.062, W * 0.042, 0, 0, 7); c.fill(); } c.fillStyle = enc; pique(c, W / 2, Q * 0.165, W * 0.15); pique(c, W / 2, Q * 0.835, W * 0.15, -1); c.font = `700 ${W * 0.17}px Georgia,serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const s of [0, 1]) { c.save(); if (s) { c.translate(W, Q); c.rotate(PI); } c.fillText('2', W * 0.105, Q * 0.075); pique(c, W * 0.105, Q * 0.155, W * 0.05); c.restore(); } }, { nx: 6, ny: 10, res: 512 }); face.position.set(0, T.H / 2, z); p.tete.add(face);
      const arr = image(p, 'dos' + k, L, H, (c, W, Q) => { c.fillStyle = fond; c.fillRect(0, 0, W, Q); c.fillStyle = dos; c.beginPath(); c.roundRect(W * 0.03, W * 0.03, W * 0.94, Q - W * 0.06, W * 0.06); c.fill(); c.strokeStyle = fond; c.lineWidth = W * 0.012; c.save(); c.clip(); for (let i = -16; i < 22; i++) { c.beginPath(); c.moveTo((i * W) / 11, 0); c.lineTo((i * W) / 11 + Q * 0.72, Q); c.moveTo((i * W) / 11 + Q * 0.72, 0); c.lineTo((i * W) / 11, Q); c.stroke(); } c.restore(); c.fillStyle = fond; c.beginPath(); c.arc(W / 2, Q / 2, W * 0.24, 0, 7); c.fill(); c.fillStyle = dos; pique(c, W / 2, Q / 2, W * 0.15); }, { nx: 6, ny: 10, res: 512 }); arr.position.set(0, T.H / 2, -z); arr.rotation.y = PI; p.tete.add(arr);
      if (!p.f.tete) { // un chapeau de papier plié, avec une tache de peinture
        const g = p.groupe(p.tete, 0, T.H - 0.045, 0), f = forme([[-0.46, 0], [0, 0.36], [0.46, 0], [0.3, -0.02], [-0.3, -0.02]]); g.add(p.piece(relief(f, 0.05, 0.02), '#F4EBD0', { p: [0, 0, 0.115], r: [-0.27, 0, 0] }), p.piece(relief(f, 0.05, 0.02), '#E8DCBA', { p: [0, 0, -0.115], r: [0.27, 0, 0] }), p.piece(relief(forme([[-0.42, 0], [0.42, 0], [0.38, 0.1], [-0.38, 0.1]]), 0.02, 0.012), '#FFF9E6', { p: [0, 0.0, 0.165], r: [-0.27, 0, 0] }), p.piece(geo.boule(12), '#D3212D', { p: [0.13, 0.15, 0.125], r: [-0.27, 0, 0], s: [0.045, 0.05, 0.014], ombre: false }, 'vernis')); g.rotation.z = 0.07; p.ballant(g, { raideur: 90, amorti: 5, force: 0.4 });
      }
    },
    habiller(p) { parer(p, (t) => {
      const rouge = t('#D3212D'), rose = '#FFFDF6';
      if (!p.f.main) { const g = enMain(p); g.add(manche(p, t('#C98A48'), 0.5, 0.027, 0.12), p.piece(geo.cyl(1, 1, 16), '#C9D0DE', { p: [0, 0.38, 0], s: [0.047, 0.09, 0.047] }, 'metal'), p.piece(geo.boule(16), '#E8CFA0', { p: [0, 0.45, 0], s: [0.055, 0.075, 0.055] }), p.piece(fuseau([[0, 0.43, 0], [0, 0.53, 0], [0.012, 0.62, 0]], 0.064, 0.012, { milieu: 0.066, seg: 10, cotes: 10 }), rouge, {}, 'vernis'), p.piece(geo.boule(10), rouge, { p: [0.052, 0.4, 0.02], s: [0.018, 0.045, 0.018] }, 'vernis')); }
      const g = mainG(p, 0, -0.02, 0.07); g.rotation.x = 0.7; g.scale.setScalar(1.3); g.add(p.piece(fuseau([[0, -0.2, 0], [0.01, 0, 0], [0, 0.2, 0]], 0.014, 0.014, { seg: 8, cotes: 6 }), '#3F8A3A'), p.piece(geo.boule(12), '#4FA048', { p: [0.06, -0.06, 0], r: [0, 0, 0.6], s: [0.065, 0.014, 0.035] }));
      [[5, 0.066, 0.22, 0.066, 0.062], [4, 0.04, 0.25, 0.046, 0.058], [2, 0.016, 0.272, 0.03, 0.045]].forEach(([n, r, y, l, h], j) => tour(n, (k) => { const a = k * TAU + j * 0.7 + 0.35; g.add(p.piece(geo.boule(14), S(a) > -0.1 ? rouge : rose, { p: [S(a) * r, y, C(a) * r], r: [0, a, 0], s: [l, h, 0.028] }, 'vernis')); })); g.add(p.piece(geo.boule(12), '#4FA048', { p: [0, 0.17, 0], s: [0.05, 0.03, 0.05] }));
    }); },
  },
  // ================= La Chenille : bleue, dolente, assise sur son champignon, pipe à bulles et lorgnon =================
  chenille: {
    matiere: 'velours', fond: '#4FA7A0', tete: { A: 0.5, H: 0.86, D: 0.9, m: 2.2, n: 2.05, k: -0.05 }, tronc: { A: 0.34, H: 0.74, D: 0.95, m: 2.3, n: 2, k: -0.1 }, pivot: 0.58, cou: 0.72, jambe: 0.58, fonte: 0.1, pattes: null,
    peindreC(t) { t.ovale(0, 0.36, 0.17, 0.32, '#BFE6C8'); },
    yeux: [[0.215, 0.55, 0.112, 0.135]], iris: '#E8A33A', paupiere: '#2F7F86', bouche: { y: 0.24, l: 0.38, style: 'mince' }, joues: { x: 0.35, y: 0.32, l: 0.15, c: '#F2A08A' },
    bras: { ...BRAS, y: 0.76, l: 0.32, r: 0.082, r1: 0.072, rm: 0.09, main: '#F2B24A' }, chapeau: { r: 0.8, incl: -0.05 },
    batir(p) {
      // les anneaux qui s'enroulent sur le chapeau du champignon
      const an = [[0, 0.1, -0.02, 0.35], [0.24, 0.06, -0.2, 0.29], [0.47, 0.05, -0.16, 0.245], [0.61, 0.05, 0.05, 0.205], [0.58, 0.05, 0.26, 0.165], [0.46, 0.09, 0.4, 0.12]], br = p.chair.branche();
      an.forEach(([x, y, z, r], i) => p.chair.boule(p.corps, i % 2 ? '#7CC9B4' : '#4FA7A0', { p: [x, y - 0.02, z], s: [r, r * 0.94, r], br, k: 0.05 })); an.slice(1).forEach(([x, y, z, r], i) => { const a = Math.atan2(x, z); p.corps.add(p.piece(geo.boule(10), '#F2B24A', { p: [x + S(a) * r * 0.75, y - r * 0.8, z + C(a) * r * 0.75], s: [0.05, 0.045, 0.05] }), p.piece(geo.boule(10), '#FFE27A', { p: [x + S(a) * r * 0.86, y + r * 0.42, z + C(a) * r * 0.86], s: 0.034, ombre: false })); });
      // deux paires de petits bras en plus, qui s'agitent pour appuyer le propos
      p.brelans = [0, 1].flatMap((n) => p.paire((s) => { const g = p.groupe(p.gC, s * p.C.a(0.38 - n * 0.17) * 0.92, 0.38 - n * 0.17, 0.12); g.add(p.piece(fuseau([[0, 0, 0], [s * 0.1, -0.06, 0.06], [s * 0.1, -0.05, 0.18]], 0.045, 0.036, { seg: 8, cotes: 9 }), '#4FA7A0', {}, 'corps'), p.piece(geo.boule(12), '#F2B24A', { p: [s * 0.1, -0.045, 0.2], s: 0.05 }, 'corps')); p.anime((t, dt, q) => { g.rotation.z += (s * (0.1 * S(t * 1.6 + n * 1.3 + s) + 1.1 * q.ai + 0.5 * q.ai * S(t * 9 + n * 2)) - g.rotation.z) * min(1, dt * 9); }); return g; }));
      p.paire((s) => { const g = p.groupe(p.tete, s * 0.2, p.T.H * 0.95, 0.04); g.add(p.piece(fuseau([[0, 0, 0], [s * 0.05, 0.17, 0], [s * 0.17, 0.27, 0.03]], 0.024, 0.015, { seg: 9, cotes: 7 }), '#2F7F86'), p.piece(geo.boule(14), '#F2B24A', { p: [s * 0.185, 0.285, 0.035], s: 0.062 }, 'vernis')); p.ballant(g, { raideur: 40, amorti: 2.6, force: 0.7 }); });
      // sourcils de vieux sage
      p.paire((s) => { const g = p.surFace(new THREE.Group(), s * 0.215, p.fy(0.77), 0.02); g.add(p.piece(fuseau([[-s * 0.13, -0.02, 0], [0, 0.03, 0.02], [s * 0.17, -0.03, 0]], 0.02, 0.012, { milieu: 0.042, seg: 10, cotes: 8 }), '#F4F1E4', {}, 'fourrure')); const y0 = g.position.y; p.anime((t, dt, q) => { g.position.y += (y0 + (q.bouche === 'oh' ? 0.05 : 0) + (q.yeux === 'malin' && s > 0 ? 0.05 : 0) - g.position.y) * min(1, dt * 12); }); });
      // le champignon : un côté fait grandir, l'autre rapetisser
      const Y = p.jambe, g = p.groupe(p.racine), cr = '#F7E9CB'; g.add(tourne(p, [[0.36, 0], [0.33, 0.05], [0.27, 0.16], [0.26, 0.3], [0.3, 0.4]], cr, {}, 'pate', 30), tourne(p, [[0.26, 0.38], [0.5, 0.31], [0.76, 0.29]], '#E9CFA0', {}, 'vinyle2'), tourne(p, [[0.74, 0.27], [0.82, 0.3], [0.815, 0.37], [0.7, 0.485], [0.42, 0.56], [0, Y]], '#D9573F', {}, 'pate', 48));
      for (const [a, r, k] of [[-0.5, 0.72, 0.08], [0.25, 0.74, 0.065], [-1.35, 0.7, 0.07], [-2.2, 0.66, 0.085], [-3, 0.72, 0.07], [2.6, 0.7, 0.06], [-0.95, 0.52, 0.055], [1.4, 0.76, 0.06]]) g.add(p.piece(geo.boule(14), '#FFF6E0', { p: [S(a) * r, r > 0.7 ? 0.485 - (r - 0.7) * 1 : 0.56 - (r - 0.42) * 0.268, C(a) * r], r: [C(a) * (r > 0.69 ? 0.62 : 0.3), 0, -S(a) * (r > 0.69 ? 0.62 : 0.3)], s: [k, 0.024, k] }));
    },
    habiller(p) { parer(p, (t) => {
      if (!p.f.yeux) lunettes(p, { forme: ROND, monture: OR, verre: '#F3FBFF', ep: 0.1, metal: true, k: 1.22, pont: 0.02, branches: false });
      if (!p.f.main) { // la pipe à bulles, jouet garanti sans tabac
        const g = enMain(p), c = t('#F2C230'); g.add(p.piece(fuseau([[-0.24, 0.12, 0.05], [-0.1, 0.04, 0.03], [0.04, 0.03, 0], [0.12, 0.1, 0]], 0.02, 0.034, { seg: 14, cotes: 9 }), c, {}, 'vernis'), tourne(p, [[0, 0.06], [0.07, 0.08], [0.1, 0.16], [0.095, 0.25], [0.075, 0.25], [0.07, 0.18]], t('#E0524A'), { p: [0.14, 0, 0] }, 'vernis', 24), p.piece(geo.tore(0.16), c, { p: [0.14, 0.245, 0], r: [PI / 2, 0, 0], s: 0.092 }, 'vernis')); [[0.1, 0.31, 0.06], [0.2, 0.33, 0.045], [0.15, 0.42, 0.075], [0.11, 0.55, 0.05]].forEach(([x, y, r], i) => { const b = p.piece(geo.boule(18), ['#BFEFFF', '#FFD6F0', '#D8FFE8', '#FFF2B8'][i], { p: [x, y, 0], s: r, ombre: false }, 'verre'); b.userData.libre = true; b.renderOrder = 6; g.add(b); p.anime((h) => { b.position.y = y + 0.025 * S(h * 2 + i * 2); b.position.x = x + 0.012 * S(h * 1.4 + i); }); });
      }
    }); },
  },
  // ================= Le Loir : il habite la théière et ne compte pas en sortir =================
  loir: {
    matiere: 'fourrure', fond: '#C08E58', tete: { A: 0.47, H: 0.74, D: 0.94, m: 2.2, n: 2.05, k: -0.06, bosses: [{ x: 0, y: 0.2, z: 0.3, rx: 0.17, ry: 0.12, rz: 0.24, c: '#FBE9CC', k: 0.1 }] }, tronc: { A: 0.34, H: 0.86, D: 0.92, m: 2.4, n: 2, k: 0.05 }, pivot: 0.72, cou: 0.86, jambe: 0.2,
    peindreT(t) { t.ovale(0, 0.12, 0.3, 0.16, '#FBE9CC'); t.ovale(0.215, 0.39, 0.135, 0.145, '#8E6238', { miroir: true }); t.trait([[0, 0.72], [0, 0.5]], 0.07, '#A97540'); },
    peindreC(t) { t.ovale(0, 0.6, 0.24, 0.3, '#FBE9CC'); },
    yeux: [[0.215, 0.53, 0.092, 0.115]], cerne: '#FBE9CC', paupiere: '#8E6238', bouche: { y: 0.19, l: 0.28, style: 'chat' }, joues: { x: 0.34, y: 0.3, l: 0.14, c: '#F28A7A' },
    bras: { y: 0.82, l: 0.3, r: 0.09, r1: 0.082, rm: 0.096, main: '#FBE9CC', rentre: 0.02 }, pattes: { r: 0.105, x: 0.2, pied: '#F2BE9A' }, chapeau: { r: 0.78, incl: -0.04 },
    batir(p) {
      truffe(p, 0.35, 0.044, '#4A2A22'); rondes(p, { x: 0.36, y: 0.84, rz: 0.62, r: 0.17, c: '#A97540', dedans: '#F2BE9A', plat: 0.42, h: 0.1, ouvre: 0.1 });
      p.paire((s) => [0.05, -0.04].forEach((a) => p.tete.add(p.piece(fuseau([[s * 0.2, 0.2 + a * 0.4, 0.42], [s * 0.4, 0.21 + a, 0.42], [s * 0.58, 0.19 + a * 1.7, 0.34]], 0.008, 0.004, { seg: 6, cotes: 5 }), '#4A2A22', { ombre: false }))));
      // la théière : porcelaine blanche, fleurs bleues, filets d'or
      const t = p.teintes, bleu = t('#3E6FC0'), blanc = t('#FFFBF2'), cle = 'theiere' + (p.f.robe || 'a'), pr = [[0, 0.0], [0.34, 0.0], [0.36, 0.03], [0.4, 0.06], [0.55, 0.17], [0.625, 0.32], [0.61, 0.47], [0.53, 0.6], [0.47, 0.67], [0.49, 0.71], [0.46, 0.715], [0.42, 0.66], [0.3, 0.6]];
      const m = image(p, cle, 2, 1, (c, W, H) => { c.fillStyle = blanc; c.fillRect(0, 0, W, H); const f = (x, y, r, k) => { for (const dx of [0, W, -W]) { c.save(); c.translate(x + dx, y); c.scale(1, 1.15); c.fillStyle = k; for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); c.beginPath(); c.ellipse(0, -r * 0.62, r * 0.36, r * 0.55, 0, 0, 7); c.fill(); } c.fillStyle = '#F2B632'; c.beginPath(); c.arc(0, 0, r * 0.28, 0, 7); c.fill(); c.restore(); } }; c.strokeStyle = bleu; c.lineWidth = 5; c.beginPath(); for (let x = 0; x <= W; x += 8) c.lineTo(x, H * 0.46 + H * 0.07 * S((x / W) * TAU * 4)); c.stroke(); for (let i = 0; i < 8; i++) { const x = ((i + 0.5) / 8) * W; f(x, H * (i % 2 ? 0.38 : 0.55), i % 2 ? 30 : 42, bleu); c.fillStyle = t('#6FB07A'); c.beginPath(); c.ellipse(x + W / 16, H * (i % 2 ? 0.5 : 0.42), 18, 9, 0.6, 0, 7); c.fill(); } c.fillStyle = bleu; c.fillRect(0, H * 0.79, W, 8); c.fillRect(0, H * 0.18, W, 8); }, { rug: 0.18, double: true, res: 1024, g: new THREE.LatheGeometry(pr.map(([r, y]) => new THREE.Vector2(max(0.001, r), y)), max(18, Math.round(56 * p.fin))) }); p.corps.add(m);
      p.corps.add(p.piece(geo.tore(0.045), '#E8B23A', { p: [0, 0.712, 0], r: [PI / 2, 0, 0], s: 0.476 }, 'metal'), p.piece(geo.tore(0.06), '#E8B23A', { p: [0, 0.025, 0], r: [PI / 2, 0, 0], s: 0.36 }, 'metal'));
      p.corps.add(p.piece(fuseau([[0.52, 0.2, 0.08], [0.72, 0.28, 0.12], [0.76, 0.5, 0.13], [0.9, 0.66, 0.15]], 0.13, 0.062, { seg: 18, cotes: 14 }), '#FFFBF2', {}, 'vernis'), p.piece(geo.tore(0.3), '#E8B23A', { p: [0.905, 0.665, 0.15], r: [0.95, 0.6, 0], s: 0.066 }, 'metal'), p.piece(fuseau([[-0.5, 0.56, 0.06], [-0.76, 0.62, 0.1], [-0.84, 0.4, 0.11], [-0.7, 0.2, 0.09], [-0.52, 0.18, 0.06]], 0.045, 0.045, { seg: 22, cotes: 10 }), '#3E6FC0', {}, 'vernis'));
      if (!p.f.tete) { // le couvercle, en guise de chapeau
        const g = p.groupe(p.tete, 0.04, p.T.H - 0.15, -0.04); g.rotation.z = -0.16; const b = p.groupe(g); b.add(tourne(p, [[0.36, -0.02], [0.47, 0], [0.48, 0.03], [0.4, 0.1], [0.22, 0.17], [0, 0.2]], '#FFFBF2', {}, 'vernis', 44), tourne(p, [[0.485, 0.0], [0.49, 0.03]], '#E8B23A', {}, 'metal', 44), tourne(p, [[0.35, 0.128], [0.31, 0.146]], '#3E6FC0', {}, 'vernis', 44), p.piece(geo.boule(16), '#3E6FC0', { p: [0, 0.245, 0], s: [0.07, 0.065, 0.07] }, 'vernis'), p.piece(geo.boule(12), '#E8B23A', { p: [0, 0.2, 0], s: [0.05, 0.02, 0.05] }, 'metal')); p.ballant(b, { raideur: 80, amorti: 5, force: 0.3 }); p.couvercle = g;
      }
      const y0 = p.tete.position.y; let a = 0; p.anime((_, dt, q) => { a += (q.ai - a) * min(1, dt * 7); p.tete.position.y = y0 - 0.56 * max(0, min(1, a)) + 0.12 * max(0, -a); if (p.couvercle) p.couvercle.rotation.z = -0.16 * (1 - max(0, min(1, a))); }); // « ai » : il se laisse couler dans le thé
    },
  },
};

export const ROBES = {
  alice: [R('tenniel', 'Jaune d’époque', '#F7C93E'), R('miroir', 'De l’autre côté', '#D9486B', { v: { robe: '#E5597A', bleu: '#2F3F7A', cheveux: '#3A2016', peau: '#9A5F3E', iris: 'brun', potion: '#F2C230' } }), R('gele', 'Gelée de groseille', '#7A62C8', { v: { robe: '#8E78DA', bleu: '#E0742E', cheveux: '#C2521C', peau: '#F9DCCB', iris: 'vert', potion: '#8FD06B' } })],
  chapelier: [R('mousse', 'Vert théière', '#4E8A5A'), R('prune', 'Confiture de prune', '#6B3F7E', { v: { c1: '#7A4A94', c2: '#FFE7A8', c3: '#F08A2E', gilet: '#58B0A6', cheveux: '#D9D4CC', peau: '#F5D3BC', iris: 'bleu' } }), R('tartine', 'Tartine beurrée', '#D9952E', { v: { c1: '#D08A2C', c2: '#FFF3D0', c3: '#2F6FA8', gilet: '#B8433A', cheveux: '#2A1F1C', peau: '#A8693F', iris: 'ambre' } })],
  lapinblanc: [R('neige', 'Blanc ponctuel', '#FBF7F0'), R('sable', 'Lièvre de mars', '#D3A36A', { t: { '#FBF7F0': '#D9AC74', '#FFFFFF': '#FBE9CC', '#C8343F': '#3F7F5A', '#2F5FA8': '#7A3B4E', '#EBDCD6': '#B98450', '#F9A9C0': '#F4B79C', '#F0789A': '#B0604A' }, iris: '#8A5A2A' }), R('minuit', 'Minuit moins une', '#4A4E68', { t: { '#FBF7F0': '#5A5F7C', '#FFFFFF': '#DFE3F2', '#C8343F': '#E0A02E', '#2F5FA8': '#A8324A', '#EBDCD6': '#454A66', '#F9A9C0': '#E89AC0' }, iris: '#7FD8E8' })],
  cheshire: [R('gouttiere', 'Tigré de gouttière', '#D08A48', { t: { '#B58BC8': '#D99A56', '#6F4A96': '#7A4322', '#8E64AC': '#B06E34', '#F1E2F6': '#FFF0D8', '#F2C81E': '#8FD04A', '#FFF3A0': '#E8FFB0', '#F6A9C4': '#F7B0A6', '#E8628C': '#D9606A' } }), R('cendre', 'Gris de gravure', '#9C9A94', { t: { '#B58BC8': '#A9A79F', '#6F4A96': '#4A4844', '#8E64AC': '#7C7A72', '#F1E2F6': '#F6F3EA', '#F2C81E': '#F2B63A', '#F6A9C4': '#F2B7B0', '#E8628C': '#D9606A' } }), R('lune', 'Clair de lune', '#5E86A8', { t: { '#B58BC8': '#7FA3BE', '#6F4A96': '#2F4668', '#8E64AC': '#56799A', '#F1E2F6': '#EAF4FA', '#F6A9C4': '#F2B4CC', '#E8628C': '#E0709A' } })],
  reine: [R('coeur', 'Rouge colère', '#D3212D'), R('nuit', 'Cœur de nuit', '#2B2A44', { v: { c1: '#3A3560', c2: '#E6C15A', c3: '#B01C34', cheveux: '#1E1A20', peau: '#8A5232', iris: 'ambre' } }), R('rose', 'Rose repeinte', '#F07FA6', { v: { c1: '#EE6A98', c2: '#FFE08A', c3: '#3F7F6A', cheveux: '#C2521C', peau: '#FADCCB', iris: 'vert' } })],
  carte: [R('pique', 'Deux de pique', '#23202E'), R('vert', 'Dos vert', '#2E8A5A', { t: { '#C8343F': '#2E8A5A', '#23202E': '#1F3F33', '#D3212D': '#D3212D' } }), R('or', 'Carte ancienne', '#D9B25A', { t: { '#FBF7EC': '#F3DDA6', '#C8343F': '#3A3F8E', '#23202E': '#3A2418', '#D3212D': '#D3212D' } })],
  chenille: [R('lagon', 'Bleu lagon', '#4FA7A0'), R('pomme', 'Vert pomme', '#8CBF3F', { t: { '#4FA7A0': '#86BC3E', '#7CC9B4': '#C5DC6A', '#2F7F86': '#4E8A2E', '#BFE6C8': '#F2F5B8', '#D9573F': '#8E5AA8', '#F2B24A': '#F0787A' } }), R('nuit', 'Soie violette', '#7A62C8', { t: { '#4FA7A0': '#7E68CC', '#7CC9B4': '#B49CEB', '#2F7F86': '#4E3E96', '#BFE6C8': '#E6D8FF', '#D9573F': '#E8A33A', '#F2B24A': '#F58AB0' } })],
  loir: [R('miel', 'Miel et porcelaine', '#C08E58'), R('gris', 'Souris grise', '#8E8A98', { t: { '#C08E58': '#9A96A6', '#A97540': '#7E7A8C', '#6E4A2A': '#4A465A', '#8E6238': '#6E6A7E', '#FFFBF2': '#F9D9E0', '#3E6FC0': '#C23B5E', '#6FB07A': '#6FA07A', '#FBE9CC': '#F4EEF2', '#F2BE9A': '#F2B8BE' } }), R('cacao', 'Cacao du soir', '#6B4226', { t: { '#C08E58': '#7E5232', '#A97540': '#603C22', '#6E4A2A': '#35200F', '#8E6238': '#553419', '#FFFBF2': '#D6EEDD', '#3E6FC0': '#2E7A5E', '#E8B23A': '#E8B23A', '#6FB07A': '#E8A33A', '#FBE9CC': '#F0D9B8', '#F2BE9A': '#D99A7A' } })],
};

export const CARACTERES = {
  // ---------------------------------------------------------------- Alice : curieuse ; une gorgée la rapetisse, une bouchée la grandit
  alice: {
    voix: { f: 430, w: 'triangle', v: 'ieoa', vit: 1.15, chute: 0.15 }, rythme: 6,
    repos(t, p) { p.px = 0.07 * S(t * 1.3); p.tz = 0.16 * S(t * 0.7); p.ty = 0.4 * S(t * 0.45); p.tx = -0.05; p.g = [0.75, -0.6 + 0.12 * S(t * 1.6), 0.75, 1]; p.dy = 0.03 * max(0, S(t * 1.3)); p.jg = [0.05, 0, 0.1 * S(t * 1.3), 1]; },
    pense(t, p, x) { p.g = [...MENTON]; p.gx = 0.8 * S(t * 0.9); p.gy = 0.5 * S(t * 1.3); p.pz = 0.14 + 0.08 * S(t * 0.8); p.ty = 0.5 * S(t * 0.9); p.o = 1.1 + 0.08 * S(t * 2); x.une('h' + floor(t / 3), t > 0.9, () => { x.emettre('hein', 1, { y: x.hauteur + 0.1 }); x.dire('oh'); }); },
    repondu(t, p) { p.yeux = 'joie'; p.g = [0.35, -0.5, -0.7, 1]; p.d = [0.35, -0.5, -0.7, 1]; p.to = 0.35 * S(t * 2.2); p.tz = 0.12 * S(t * 2.2); p.dy = 0.05 * bat(t * 2.2); },
    joie(t, p, x) { const q = floor(t / 0.75) % 2; p.z = q ? 1.28 : 0.72; p.e = q ? 1.1 : 0.95; p.yeux = 'joie'; p.bouche = 'rire'; p.ry = t * 4.2; p.g = [1.7, 0.4, 0, 1.1]; p.d = [1.7, 0.4, 0, 1.1]; p.dy = 0.12 * bat(t * 4.2); x.une('c', t > 0.1, () => x.dire('cri', 'content')); x.une('p' + floor(t / 0.75), true, () => { x.dire(q ? 'boing' : 'pop'); x.emettre('etoile', 3, { y: x.hauteur }); }); }, // télescope : grande, petite, grande
    peine(t, p, x) { const c = doux((t - 1.2) / 0.5), r = S(t * 5.5); p.z = 1 - 0.34 * c; p.yeux = c > 0.5 ? 'triste' : 'ferme'; p.bouche = c > 0.5 ? 'oh' : 'triste'; const a = [0.35, -1.5, 1.35, 1.1], n = [1.2 + 0.5 * r, 0.5, 0.9 - 0.4 * r, 1.2]; p.g = va(a, n, c); p.d = va(a, n, c); p.tx = 0.3 * (1 - c) - 0.22 * c; p.dy = (0.1 + 0.06 * S(t * 3)) * c; p.rz = 0.14 * S(t * 2.7) * c; x.une('c', t > 0.1, () => x.dire('cri', 'triste')); x.une('l' + floor(t / 0.28), t < 1.7, () => x.emettre('larme', 3, { y: x.hauteur * 0.62, large: 0.2 })); x.une('f', t > 1.2, () => x.dire('plouf')); x.une('g' + floor(t / 0.55), t > 1.3, () => x.emettre('goutte', 4, { y: 0.15, large: 0.5 })); }, // elle finit par nager dans ses larmes
    gestes: {
      tic: [3.4, (k, p, x) => { const b = cloche(k, 0.12, 0.3), r = doux((k - 0.32) / 0.1) * (1 - doux((k - 0.8) / 0.08)); p.d = va(p.d, [0.05, -0.85, 1.9, 1.15], b); p.tx = -0.28 * b; p.yeux = b > 0.5 ? 'ferme' : r > 0.5 ? 'ouvert' : 'ouvert'; p.z = 1 - 0.52 * r; p.o = 1 + 0.25 * r; if (r > 0.3) { p.bouche = 'oh'; p.tx = -0.4; p.g = [1.5, 0.5, 0.2, 1.1]; p.d = [1.5, 0.5, 0.2, 1.1]; p.gy = 1; } x.une('g', k > 0.12, () => x.dire('glou')); x.une('p', k > 0.33, () => { x.dire('pop'); x.emettre('bulle', 5, { y: 0.5 }); }); x.une('b', k > 0.82, () => x.dire('boing')); }], // BOIS-MOI
      bis: [3.2, (k, p, x, s) => { const b = cloche(k, 0.12, 0.32), r = doux((k - 0.36) / 0.12) * (1 - doux((k - 0.84) / 0.08)); p.g = va(p.g, [0.05, -0.95 + 0.1 * S(s * 16), 1.75, 1.15], b); p.bouche = b > 0.5 ? (S(s * 16) > 0 ? 'parle' : 'plat') : r > 0.4 ? 'oh' : 'repos'; p.z = 1 + 0.27 * r; p.e = 1 + 0.12 * r + 0.03 * r * S(s * 12); p.tx = 0.38 * r; p.gy = r > 0.3 ? -1 : 0; if (r > 0.3) deux(p, [0.9, 0.5, 0.1, 1]); x.une('c', k > 0.14, () => x.dire('croque')); x.une('b', k > 0.37, () => { x.dire('boing'); x.emettre('eclat', 5, { y: x.hauteur }); }); }], // MANGE-MOI
      salut: [2, (k, p, x) => { const e = cloche(k, 0.25, 0.7); p.g = va(p.g, [0.85, 0.5, 0.05, 1.05], e); p.d = va([0.4, 0.3, 0, 1], [0.85, 0.5, 0.05, 1.05], e); p.e = 1 - 0.1 * e; p.tx = 0.32 * e; p.jd = [0.02, -0.5 * e, -0.35 * e, 1]; p.yeux = e > 0.6 ? 'ferme' : 'joie'; x.une('c', k > 0.55, () => x.dire('cri')); }], // la révérence, comme on l'a apprise
    },
  },
  // ---------------------------------------------------------------- Le Chapelier : l'heure du thé, toujours, et une devinette sans réponse
  chapelier: {
    voix: { f: 215, w: 'sawtooth', v: 'eaoi', vit: 1.45, vib: 0.2, chute: 0.1 }, rythme: 5,
    repos(t, p) { p.px = 0.1 * S(t * 2.3) + 0.03 * S(t * 11); p.tz = -0.14 * S(t * 2.3); p.g = [0.9, -1.0 + 0.5 * S(t * 3.1), 0.6, 1]; p.ty = 0.35 * S(t * 0.8); p.gx = S(t * 1.7); p.dy = 0.02 * bat(t * 4.6); p.jg = [0.08, 0, 0.12 * max(0, S(t * 4.6)), 1]; },
    pense(t, p, x) { const q = floor(t / 0.55) % 5; p.g = [0.4, -1.2, 1.25 + 0.12 * bat(t * 5.7), 1.15]; p.gx = q < 2 ? 1 : -1; p.gy = 0.6; p.tz = q % 2 ? 0.2 : -0.2; p.bouche = S(t * 13) > 0 ? 'parle' : 'plat'; p.ai = -0.12; x.une('m' + floor(t / 2.4), true, () => x.dire('chuchote')); x.une('h' + floor(t / 2.7), t > 1.2, () => x.emettre('hein', 1, { y: x.hauteur + 0.7 })); },
    repondu(t, p, x) { const e = 0.5 + 0.5 * S(t * 1.6); p.d = va([1.0, -0.4, 1.0, 1.15], [0.05, -0.95, 1.8, 1.15], doux(e)); p.g = [...HANCHE]; p.yeux = e > 0.6 ? 'ferme' : 'malin'; p.tx = -0.2 * e; x.une('s' + floor(t / 3.9), t > 0.9, () => x.dire('lape')); }, // petit doigt en l'air
    joie(t, p, x) { const m = S(t * 7); p.yeux = 'etoile'; p.bouche = 'rire'; p.dy = 0.22 * bat(t * 7); p.jg = [0.2, -0.3, 0.9 * max(0, m), 1]; p.jd = [0.2, -0.3, 0.9 * max(0, -m), 1]; p.g = [2.3, 0.4 * m, 0.1, 1.1]; p.d = [2.3, -0.4 * m, 0.1, 1.15]; p.ry = 0.7 * S(t * 2.4); p.ai = 0.5 + 0.5 * S(t * 7); x.une('c', t > 0.05, () => x.dire('cri', 'rire')); x.une('s' + floor(t / 0.6), true, () => { x.emettre('sucre', 3, { y: x.hauteur + 0.3, large: 0.5 }); x.dire('clac'); }); }, // french cancan à l'heure du thé
    peine(t, p, x) { const c = doux(t / 0.5); p.ai = -1 * c; p.e = 1 - 0.18 * c; p.yeux = 'triste'; p.bouche = 'grimace'; p.tx = 0.22 * c; p.g = va(PEND, [2.0, -1.9, 0.5, 1.15], c); p.d = va(PEND, [0.5, 0.5, 0.3, 1], c); p.dx = 0.008 * S(t * 30); x.une('c', t > 0.2, () => x.dire('cri', 'triste')); x.une('g' + floor(t / 0.9), t > 0.5, () => x.emettre('goutte', 2, { x: 0.4, y: 0.6, large: 0.1 })); }, // le chapeau rabattu jusqu'au nez, la tasse qui se vide
    gestes: {
      tic: [2.4, (k, p, x, s) => { const q = min(3, floor(k * 4)), f = (k * 4) % 1; p.dx = [0, 0.3, 0, -0.3][q] * (1 - doux(f * 1.6)) + [0.3, 0, -0.3, 0][q] * doux(f * 1.6); p.dy = 0.26 * S(min(1, f * 1.6) * PI); p.ry = [0.5, -0.5, -0.5, 0.5][q] * S(min(1, f * 1.6) * PI); p.bouche = 'rire'; p.yeux = 'ouvert'; p.o = 1.15; p.d = [1.6, -0.3, 0.7 + 0.2 * S(s * 20), 1.2]; p.jg = [0.3, -0.5, 0.2, 1]; p.jd = [0.3, -0.5, -0.1, 1]; x.une('p' + q, true, () => { x.dire(['clac', 'clic', 'clac', 'cri'][q]); x.emettre('goutte', 2, { x: 0.35, y: x.hauteur * 0.7 }); }); }], // « Changement de place ! »
      bis: [2.6, (k, p, x) => { const e = cloche(k, 0.2, 0.78); p.g = va(p.g, [2.55, -0.9, 0.1, 1.2], e); p.ai = e; p.yeux = k > 0.3 && k < 0.75 ? 'malin' : 'ouvert'; p.gy = 1; p.gx = 0; p.d = va(p.d, [1.0, -0.2, 0.9, 1.1], e); x.une('p', k > 0.2, () => { x.dire('pop'); x.emettre('fumee', 3, { y: x.hauteur + 0.1 }); }); x.une('r', k > 0.4, () => x.dire('rire')); }], // sous le chapeau, une tasse propre
      salut: [1.9, (k, p, x) => { const e = cloche(k, 0.25, 0.65); p.g = va(p.g, [2.3, -0.4, 0.3, 1.25], e); p.ai = 0.75 * e; p.pz = 0.3 * e; p.tx = 0.25 * e; p.yeux = 'joie'; p.d = va(p.d, [1.4, 0.3, -0.1, 1.1], e); x.une('c', k > 0.2, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- Le Lapin blanc : en retard depuis 1865
  lapinblanc: {
    voix: { f: 520, w: 'triangle', v: 'iaie', vit: 1.9, vib: 0.35, chute: 0.2 }, rythme: 4.5,
    repos(t, p, x) { const r = S(t * 0.8) > 0.2; p.jd = [0.05, 0, 0.35 * max(0, S(t * 12)), 1]; p.gx = r ? 1 : -0.6; p.gy = r ? 0.3 : 0; p.ty = r ? 0.35 : -0.3; p.or = [0.12 * S(t * 7), -0.12 * S(t * 6.3)]; p.g = [0.5, -1.3, 0.9 + 0.12 * S(t * 9), 1]; p.px = 0.03 * S(t * 12); x.une('t' + floor(t / 5), true, () => x.dire('clic')); },
    pense(t, p, x) { const q = S(t * 1.7); p.dx = 0.22 * q; p.ry = C(t * 1.7) > 0 ? 0.7 : -0.7; p.dy = 0.05 * bat(t * 8); p.jg = [0, -0.2, 0.55 * S(t * 8), 1]; p.jd = [0, -0.2, -0.55 * S(t * 8), 1]; p.g = [0.35, -0.6, -0.7, 1]; p.or = -0.15; p.tx = 0.15; x.une('t' + floor(t / 1), true, () => x.dire('clic')); }, // les cent pas
    repondu(t, p, x) { const e = cloche(min(1, t / 1.6), 0.2, 0.7); p.g = va([0.5, 0.3, 0, 1], [0.3, -1.7, 1.9, 1.1], e); p.yeux = t < 1.6 ? 'ferme' : 'joie'; p.or = 0.5; p.e = 1 - 0.05 * S(min(1, t) * PI); p.tz = 0.1 * S(t * 3); x.une('s', t > 0.3, () => { x.dire('soupir'); x.emettre('goutte', 3, { y: x.hauteur }); }); }, // il s'éponge le front
    joie(t, p, x) { const q = (t * 1.8) % 1; p.yeux = 'joie'; p.bouche = 'rire'; p.dy = 0.75 * 4 * q * (1 - q); p.e = q < 0.12 ? 0.78 : 1.12; p.ry = floor(t * 1.8) % 2 ? TAU * doux(q) : 0; p.or = [0.5 * S(t * 11), -0.5 * S(t * 11)]; p.g = [2.4, 0.3, 0, 1.1]; p.d = [2.4, 0.3, 0, 1.15]; p.jg = [0.3, -0.8, 0.3, 1]; p.jd = [0.3, -0.8, 0.3, 1]; x.une('c', t > 0.05, () => x.dire('cri', 'content')); x.une('b' + floor(t * 1.8), true, () => x.dire('boing')); }, // à l'heure !
    peine(t, p, x) { const c = doux(t / 0.4); p.or = 1.7 * c; p.yeux = 'triste'; p.bouche = 'oh'; p.o = 1.2; p.e = 1 - 0.24 * c; p.dx = 0.018 * S(t * 34); p.g = va(PEND, [1.7, -2.2, 0.8, 1.15], c); p.d = va(PEND, [1.7, -2.2, 0.8, 1.15], c); p.tx = 0.15; x.une('c', t > 0.15, () => x.dire('cri', 'surpris')); x.une('t' + floor(t / 0.4), true, () => x.dire('clic')); x.une('g' + floor(t / 0.7), true, () => x.emettre('goutte', 2, { y: x.hauteur * 0.95 })); },
    gestes: {
      tic: [2.6, (k, p, x, s) => { const e = cloche(k, 0.12, 0.85), q = S(s * 19); p.jg = [0, -0.7 * max(0, q) * e, 0.9 * q * e, 1]; p.jd = [0, -0.7 * max(0, -q) * e, -0.9 * q * e, 1]; p.pz = 0.28 * e; p.ry = 1.05 * e; p.dy = 0.07 * bat(s * 19) * e; p.or = [0.9 * e, 0.2 * e]; p.g = va(p.g, [0.4, -1.1, 0.9 + 0.8 * q, 1], e); p.d = va(p.d, [0.9, -0.7, 0.9 - 0.3 * q, 1.1], e); p.bouche = 'oh'; p.o = 1.2; x.une('c', k > 0.05, () => x.dire('cri', 'surpris')); x.une('f' + floor(s * 4), k > 0.1 && k < 0.85, () => x.emettre('fumee', 1, { y: 0.08, large: 0.2 })); }], // il court sur place, très vite, vers rien
      bis: [2.3, (k, p, x, s) => { const e = cloche(k, 0.2, 0.8); p.d = va(p.d, [2.15, -0.9 + 0.12 * S(s * 26), 0.35, 1.05], e); p.tz = -0.28 * e; p.or = [0, -0.5 * e]; p.yeux = k > 0.25 && k < 0.6 ? 'ferme' : 'ouvert'; p.o = k > 0.6 ? 1.35 : 1; p.bouche = k > 0.6 ? 'oh' : 'repos'; for (let i = 0; i < 5; i++) x.une('t' + i, k > 0.2 + i * 0.08, () => x.dire('clic')); x.une('o', k > 0.62, () => x.dire('cri', 'surpris')); }], // la montre à l'oreille : elle marche encore, hélas
      salut: [1.9, (k, p, x) => { const e = cloche(k, 0.22, 0.62); p.pz = 0.45 * e; p.tx = 0.35 * e; p.or = 1.2 * e; p.g = va(p.g, [0.4, -1.8, 0.8, 1], e); p.d = va(p.d, [1.5, 0.3, -0.4, 1.1], e); p.yeux = e > 0.4 ? 'ferme' : 'joie'; x.une('c', k > 0.6, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- Le Chat du Cheshire : là, pas là, et le sourire en dernier
  cheshire: {
    voix: { f: 165, w: 'triangle', v: 'iaou', vit: 0.7, vib: 0.15, chute: 0.35 }, rythme: 5.5,
    repos(t, p, x) { p.qu = 0.9 * S(t * 1.1); p.tz = 0.2 * S(t * 0.6); p.px = 0.06 * S(t * 0.6); p.g = [0.5, -0.8, 0.5, 1]; p.d = [0.5, -0.8, 0.5, 1]; p.yeux = S(t * 0.5) > 0.4 ? 'mi' : 'ouvert'; p.ai = 0.12 * max(0, S(t * 0.7)); x.une('r' + floor(t / 9), t > 3, () => x.dire('ronron')); },
    pense(t, p) { p.ai = 0.5 - 0.5 * C(t * 1.5); p.gx = S(t * 1.1); p.gy = 0.4; p.tz = 0.35 * S(t * 0.8); p.qu = S(t * 1.7); p.g = [...MENTON]; p.yeux = 'malin'; p.dy = 0.05 * p.ai; },
    repondu(t, p) { p.yeux = 'mi'; deux(p, CROISE); p.tz = 0.15 * S(t * 0.9); p.qu = 0.7 * S(t * 1.5); p.dy = 0.12 + 0.04 * S(t * 1.8); p.ai = 0.35; },
    joie(t, p, x) { p.pivot = 0.45; const a = t * 3.1; p.rz = a; p.dy = 0.32; p.ai = 0.45 - 0.45 * C(t * 5); p.yeux = S(t * 5) > 0 ? 'joie' : 'ouvert'; p.bouche = 'rire'; deux(p, [1.9, 0.3 * S(t * 8), 0.1, 1.1]); p.jg = [0.5, -0.4, 0, 1]; p.jd = [0.5, -0.4, 0, 1]; p.qu = 1.3 * S(t * 6); x.une('c', t > 0.1, () => x.dire('cri', 'rire')); x.une('p' + floor(t / 1.25), t > 0.4, () => { x.dire('teleporte'); x.emettre('etoile', 4, { y: x.hauteur * 0.6 }); }); }, // la roue, en clignotant
    peine(t, p, x) { p.ai = doux((t - 0.35) / 0.9); p.yeux = t < 0.5 ? 'ouvert' : t < 1.8 ? 'triste' : 'mi'; p.bouche = t > 0.2 && t < 1.7 ? 'grimace' : 'repos'; p.or = 0.5; p.tx = 0.12; p.gx = S(t * 3); deux(p, [0.3, -0.3, 0.2, 1]); x.une('s', t > 0.3, () => x.dire('cri', 'surpris')); x.une('p', t > 0.6, () => { x.dire('pschit'); x.emettre('fumee', 4, { y: 0.6 }); }); }, // ça se complique : il s'éclipse
    gestes: {
      tic: [3.6, (k, p, x) => { p.ai = doux((k - 0.1) / 0.22) * (1 - doux((k - 0.72) / 0.18)); p.yeux = k > 0.42 && k < 0.6 ? 'ferme' : p.ai > 0.6 ? 'malin' : 'ouvert'; p.tz = 0.3 * p.ai; p.gx = k > 0.6 ? 1 : -1; p.qu = 1.1; x.une('a', k > 0.12, () => x.dire('teleporte')); x.une('r', k > 0.45, () => x.dire('ricane')); x.une('b', k > 0.74, () => { x.dire('miaou'); x.emettre('eclat', 4, { y: x.hauteur * 0.6 }); }); }], // un sourire sans chat
      bis: [3.4, (k, p, x) => { const e = cloche(k, 0.28, 0.74); p.pivot = 0.48; p.rz = PI * e; p.dy = 0.3 * e; p.yeux = e > 0.8 ? 'malin' : 'ouvert'; p.qu = 0.8 * S(k * 20); deux(p, va(p.g, [0.4, -1.5, 0.8, 1], e)); p.jg = [0.3 * e, -0.5 * e, 0.2, 1]; p.jd = [0.3 * e, -0.5 * e, -0.2, 1]; x.une('f', k > 0.05, () => x.dire('froufrou')); x.une('r', k > 0.4, () => x.dire('cri', 'rire')); }], // la tête en bas, le monde est plus logique
      salut: [2.4, (k, p, x, s) => { p.ai = 1 - doux((k - 0.18) / 0.3); const e = cloche((k - 0.35) / 0.65, 0.2, 0.75); p.d = va(p.d, [2.1, -0.6 + 0.35 * S(s * 8), 0.3, 1.1], k > 0.35 ? e : 0); p.yeux = k < 0.3 ? 'malin' : 'joie'; p.qu = S(s * 4); x.une('a', k > 0.15, () => x.dire('teleporte')); x.une('c', k > 0.45, () => x.dire('miaou')); }],
    },
  },
  // ---------------------------------------------------------------- La Reine de cœur : elle bout, elle siffle, elle condamne le chrono
  reine: {
    voix: { f: 235, w: 'square', v: 'aoea', vit: 1.1, chute: -0.25, nez: true }, rythme: 5,
    repos(t, p, x) { p.yeux = 'fache'; p.e = 1.02 + 0.02 * S(t * 2.6); p.g = [...HANCHE]; p.ty = 0.5 * S(t * 0.7); p.tx = 0.05; p.jg = [0.05, 0, 0.3 * max(0, S(t * 7)), 1]; x.une('g' + floor(t / 8), t > 2, () => x.dire('grommelle')); },
    pense(t, p, x) { const q = max(0, S(t * 3)); p.yeux = 'fache'; p.d = [0.9, -0.5, 0.9 + 0.3 * q, 1.2]; p.g = [...HANCHE]; p.gx = S(t * 1.2); p.ty = 0.5 * S(t * 1.2); p.pz = 0.12; x.une('b' + floor(t / 2.09), t > 0.8, () => { x.dire('tapote'); }); },
    repondu(t, p) { p.yeux = 'ferme'; p.tx = -0.24; p.g = [0.5, -1.4, 1.2 + 0.35 * S(t * 7), 1.1]; p.e = 1.05; p.tz = 0.06 * S(t * 1.5); },
    joie(t, p, x) { const m = S(t * 5.2); p.yeux = 'joie'; p.bouche = 'rire'; p.px = 0.2 * m; p.dy = 0.1 * bat(t * 5.2); p.g = [1.5, -1.3 + 0.4 * m, 0.2, 1.1]; p.d = [2.4, 0.2 * m, 0.1, 1.15]; p.ry = 0.5 * S(t * 2.6); p.e = 1.06 + 0.03 * S(t * 10.4); x.une('c', t > 0.05, () => x.dire('cri', 'rire')); x.une('h' + floor(t / 0.6), true, () => { x.emettre('coeur', 3, { y: x.hauteur }); x.dire('boum'); }); }, // la reine danse : on applaudit
    peine(t, p, x) { const f = t < 2.1, q = S(t * 15), h = bat(t * 7.5), c = doux((t - 2.1) / 0.3); p.yeux = f ? 'fache' : 'triste'; p.bouche = f ? (q > 0 ? 'rire' : 'grimace') : 'triste'; p.dy = f ? 0.24 * h : 0; p.e = f ? 0.88 + 0.2 * h : 1 - 0.2 * c; p.rz = f ? 0.13 * S(t * 7.5) : 0; p.ty = f ? 0.55 * S(t * 10) : 0; p.tx = f ? -0.15 : 0.3 * c; p.g = f ? [2.2 + 0.5 * q, 0.2, 0.2, 1.1] : [0.3, -1.5, 1.3, 1.1]; p.d = f ? [2.2 - 0.5 * q, 0.2, 0.2, 1.1] : [0.5, 0.2, 0.2, 1]; x.une('c', t > 0.1, () => x.dire('cri', 'triste')); x.une('b' + floor(t / 0.42), f, () => { x.dire('boum'); x.def.choc?.(0.5); }); x.une('f' + floor(t / 0.5), f, () => x.emettre('fumee', 4, { y: x.hauteur * 0.85, large: 0.5 })); x.une('s', t > 2.2, () => { x.dire('soupir'); x.emettre('larme', 4, { y: x.hauteur * 0.6, large: 0.2 }); }); }, // trépignements royaux, puis une toute petite larme
    gestes: {
      tic: [2.8, (k, p, x, s) => { const m = doux(k / 0.3), e = cloche((k - 0.3) / 0.7, 0.08, 0.72); if (k < 0.3) { p.e = 1 + 0.16 * m; p.yeux = 'fache'; p.bouche = 'plat'; p.dx = 0.012 * S(s * 44) * m; deux(p, va(p.g, [0.9, -0.5, -0.1, 1], m)); } else { p.e = 1.02; p.pz = 0.3 * e; p.d = va(p.d, [0.75, 0.1, 1.45 + 0.05 * S(s * 22), 1.35], e); p.g = va(p.g, [2.4, 0.2, 0.1, 1.1], e); p.yeux = 'fache'; p.bouche = e > 0.3 ? 'rire' : 'plat'; } x.une('g', k > 0.02, () => x.dire('grogne')); x.une('f', k > 0.2, () => x.emettre('fumee', 6, { y: x.hauteur * 0.8, large: 0.55 })); x.une('c', k > 0.32, () => { x.dire('cri', 'triste'); x.dire('gong'); x.def.choc?.(0.6); }); }], // « Qu'on lui coupe… le chrono ! »
      bis: [2.4, (k, p, x) => { const a = doux(k / 0.4), b = doux((k - 0.45) / 0.12), f = 1 - doux((k - 0.8) / 0.2); p.to = (-0.7 * a + 1.5 * b) * f; p.d = va(p.d, [0.5 + 0.9 * a * (1 - b), -0.3, 0.8 - 1.4 * a * (1 - b) + 0.7 * b, 1.2], f); p.g = va(p.g, [0.2, -0.7, 0.9, 1.1], f); p.yeux = b > 0.5 ? 'joie' : 'malin'; p.gx = b > 0.3 ? 1 : -0.4; x.une('t', k > 0.48, () => { x.dire('tapote'); x.emettre('eclat', 5, { x: 0.4, y: 0.25 }); }); x.une('r', k > 0.62, () => x.dire('ricane')); }], // coup de croquet, tricherie comprise
      salut: [2, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [1.9, 0.5, 0.2, 1.1], e); p.g = va(p.g, [2.0, -0.8 + 0.18 * S(s * 7), 0.3, 1.05], e); p.tx = -0.2 * e; p.yeux = 'mi'; x.une('c', k > 0.15, () => x.dire('cri')); }], // salut de balcon
    },
  },
  // ---------------------------------------------------------------- Deux de pique : raide, loyal, et jardinier clandestin
  carte: {
    voix: { f: 300, w: 'square', v: 'eoie', vit: 1.3, chute: -0.05 }, rythme: 5.5,
    repos(t, p) { p.to = 0.1 * S(t * 0.9); p.pz = 0.05 * S(t * 1.3); p.g = [0.35, -0.4, 0.55, 1]; p.gx = floor(t * 0.7) % 2 ? 1 : -1; p.e = 1 + 0.01 * S(t * 2); },
    pense(t, p, x) { p.pz = 0.16 * S(t * 1.8); p.to = 0.35 * S(t * 1.1); p.px = 0.12 * S(t * 1.5); p.g = [0.4, -1.7, 1.2, 1.15]; p.gy = 0.8; p.bouche = 'plat'; x.une('f' + floor(t / 2.8), t > 1, () => x.dire('froufrou')); }, // il ondule comme du papier au vent
    repondu(t, p) { p.yeux = 'ferme'; p.e = 1.05; p.g = [0.08, 0, 0, 1.05]; p.d = [2.05, -1.75, 0.35, 1.1]; p.ry = 0.03 * S(t * 2); },
    joie(t, p, x) { const q = floor(t / 0.9) % 2; p.yeux = 'joie'; p.bouche = 'rire'; if (q) { p.pivot = 0.42; p.rz = TAU * doux((t % 0.9) / 0.9); p.dy = 0.25; } else { p.ry = t * 13; p.dy = 0.35 * S(((t % 0.9) / 0.9) * PI); } p.g = [1.9, 0.2, 0, 1.15]; p.d = [1.9, 0.2, 0, 1.15]; p.jg = [0.5, 0, 0, 1]; p.jd = [0.5, 0, 0, 1]; x.une('c', t > 0.1, () => x.dire('cri', 'content')); x.une('f' + floor(t / 0.9), true, () => { x.dire(q ? 'toupie' : 'froufrou'); x.emettre('petale', 5, { y: x.hauteur }); }); }, // carte battue, carte mélangée
    peine(t, p, x) { const c = doux(t / 0.55) ** 2, r = max(0, 1 - (t - 0.55) * 2.2); p.rx = 1.5 * c - (t > 0.55 ? 0.14 * bat((t - 0.55) * 9) * r : 0); p.dy = 0.2 * c; p.yeux = t < 0.55 ? 'ouvert' : 'croix'; p.o = 1.2; p.bouche = 'oh'; p.g = va(PEND, [1.7, 0.1, 0, 1.1], c); p.d = va(PEND, [1.7, 0.1, 0, 1.1], c); p.jg = [0.35 * c, 0, 0, 1]; p.jd = [0.35 * c, t > 1.4 ? -0.6 * bat(t * 7) : 0, 0, 1]; x.une('o', t > 0.05, () => x.dire('cri', 'surpris')); x.une('p', t > 0.52, () => { x.dire('clac'); x.dire('pouf'); x.emettre('fumee', 6, { y: 0.1, large: 0.7 }); }); }, // à plat, au sens propre
    gestes: {
      tic: [3, (k, p, x, s) => { const e = cloche(k, 0.15, 0.82); p.g = va(p.g, [0.25, -1.0, 1.25, 1.15], e); p.d = va(p.d, [0.35, -1.35, 1.35 + 0.16 * S(s * 13), 1.05], e); p.ty = (floor(s * 1.5) % 2 ? 0.5 : -0.5) * e; p.gx = floor(s * 1.5) % 2 ? 1 : -1; p.yeux = 'malin'; p.tx = 0.05; p.bouche = 'langue'; x.une('p', k > 0.15, () => x.dire('chuchote')); x.une('g', k > 0.45, () => { x.dire('splotch'); x.emettre('goutte', 1, { y: 0.8 }); }); }], // il peint les roses, l'air de rien
      bis: [2.8, (k, p, x) => { const e = cloche(k, 0.2, 0.75); p.ry = (PI / 2 + 0.25) * e; p.yeux = e > 0.9 ? 'ouvert' : 'malin'; p.e = 1 + 0.04 * e; p.g = va(p.g, [0.05, 0, 0, 1], e); p.d = va(p.d, [0.05, 0, 0, 1], e); x.une('f', k > 0.08, () => x.dire('froufrou')); x.une('c', k > 0.5, () => x.dire('chuchote')); }], // de profil, personne ne le voit
      salut: [1.8, (k, p, x) => { const e = cloche(k, 0.1, 0.8); p.d = va(p.d, [2.05, -1.75, 0.35, 1.1], e); p.g = va(p.g, [0.08, 0, 0, 1.05], e); p.e = 1 + 0.05 * e; p.jg = [0.05, 0, 0, 1]; p.dy = 0.09 * cloche(k, 0.05, 0.12); x.une('t', k > 0.1, () => x.dire('clac')); x.une('c', k > 0.25, () => x.dire('cri')); }],
    },
  },
  // ---------------------------------------------------------------- La Chenille : trois secondes de silence, une bulle, une question
  chenille: {
    voix: { f: 125, w: 'triangle', v: 'ouao', vit: 0.55, vib: 0.1, chute: 0.45 }, rythme: 7,
    repos(t, p, x) { p.yeux = 'mi'; p.e = 1 + 0.045 * S(t * 1.1); p.px = 0.12 * S(t * 0.7); p.tz = -0.12 * S(t * 0.7); p.tx = -0.06; p.g = [0.6, -0.9, 0.6, 1]; x.une('b' + floor(t / 3.2), true, () => x.emettre('bulle', 1, { x: 0.55, y: x.hauteur * 0.85, large: 0.08 })); },
    pense(t, p, x) { const s = (t % 2.6) / 2.6, b = cloche(s, 0.2, 0.45); p.d = va([1.2, -0.2, 0.7, 1.15], [0.35, -0.75, 1.55, 1.15], b); p.yeux = b > 0.5 ? 'ferme' : 'mi'; p.e = 1 + 0.08 * b - 0.05 * cloche((s - 0.5) / 0.5, 0.2, 0.6); p.bouche = s > 0.5 && s < 0.85 ? 'oh' : 'repos'; p.gy = 0.6; x.une('b' + floor(t / 2.6), s > 0.52, () => { x.emettre('bulle', 6, { y: x.hauteur * 0.72, z: 0.5, large: 0.12 }); x.dire('glou'); }); },
    repondu(t, p) { p.yeux = 'ferme'; p.g = [1.25, -1.5, 0.35, 1.05]; p.d = [1.25, -1.5, 0.35, 1.05]; p.e = 1.04 + 0.03 * S(t * 1.4); p.tx = -0.1; p.ai = 0.25; }, // sagesse atteinte
    joie(t, p, x) { const m = S(t * 5); p.yeux = 'joie'; p.bouche = 'rire'; p.to = 0.6 * m; p.px = 0.2 * S(t * 2.5); p.e = 1.05 + 0.13 * S(t * 10); p.ai = 1; p.g = [2.2, 0.5 * m, 0.2, 1.1]; p.d = [2.2, -0.5 * m, 0.2, 1.1]; p.dy = 0.07 * bat(t * 5); x.une('c', t > 0.1, () => x.dire('cri', 'content')); x.une('b' + floor(t / 0.55), true, () => { x.emettre('bulle', 4, { y: x.hauteur }); x.dire('pop'); }); }, // le twist, avec six bras
    peine(t, p, x) { const c = doux(t / 0.8); p.e = 1 - 0.38 * c; p.tx = 0.42 * c; p.yeux = t > 1.5 ? 'triste' : 'mi'; p.bouche = 'triste'; deux(p, va(PEND, [0.45, -1.6, 1.15, 1], c)); p.ai = -0.3; p.gy = -0.6; x.une('s', t > 0.2, () => x.dire('soupir')); x.une('b', t > 0.9, () => { x.dire('pop'); x.emettre('bulle', 1, { y: x.hauteur }); }); x.une('h', t > 1.6, () => { x.emettre('hein', 2, { y: x.hauteur * 0.9 }); x.dire('cri', 'triste'); }); }, // elle rentre en elle-même, littéralement
    gestes: {
      tic: [3.4, (k, p, x, s) => { const e = cloche(k, 0.25, 0.8); p.pz = 0.32 * e; p.tz = 0.22 * e; p.yeux = e > 0.6 ? 'malin' : 'mi'; p.g = va(p.g, [0.4, -0.2, 1.5, 1.3], e); p.bouche = e > 0.7 && S(s * 5) > -0.2 ? 'parle' : 'repos'; [0.28, 0.45, 0.6].forEach((a, i) => x.une('m' + i, k > a, () => { x.dire('cri'); x.emettre('bulle', 1, { y: x.hauteur * 0.8, z: 0.5 }); })); x.une('h', k > 0.7, () => x.emettre('hein', 1, { y: x.hauteur + 0.2 })); }], // « Qui… es… tu ? »
      bis: [2.6, (k, p, x, s) => { const e = cloche(k, 0.1, 0.9); p.e = 1 + 0.24 * S(s * 5) * e; p.px = 0.12 * S(s * 5 + 1) * e; p.yeux = 'ferme'; p.ai = 0.5 * e; x.une('a', k > 0.1, () => x.dire('couic')); x.une('b', k > 0.55, () => x.dire('couic')); }], // l'accordéon, pour la souplesse
      salut: [2.6, (k, p, x, s) => { const e = cloche(k, 0.25, 0.8); p.d = va(p.d, [2.0, 0.3 * S(s * 3.4), 0.2, 1.1], e); p.g = va(p.g, [2.0, 0.3 * S(s * 3.4 + 1), 0.2, 1.1], doux((k - 0.15) / 0.2) * (1 - doux((k - 0.8) / 0.2))); p.ai = doux((k - 0.3) / 0.2) * (1 - doux((k - 0.8) / 0.2)); p.yeux = 'mi'; p.tz = 0.12 * S(s * 3); x.une('c', k > 0.25, () => x.dire('cri')); }], // un bras, deux bras, six bras
    },
  },
  // ---------------------------------------------------------------- Le Loir : la mélasse, le thé, et surtout dormir
  loir: {
    voix: { f: 470, w: 'triangle', v: 'eoue', vit: 0.5, vib: 0.1, chute: -0.3 }, rythme: 6.5,
    repos(t, p, x) { const h = max(0, S(t * 0.9)); p.yeux = 'ferme'; p.tz = 0.14 + 0.12 * S(t * 0.9); p.tx = 0.16 * h; p.e = 1 + 0.018 * S(t * 1.8); p.g = [0.75, -1.5, 0.95, 1.05]; p.d = [0.75, -1.5, 0.95, 1.05]; p.ai = 0.05 * h; x.une('z' + floor(t / 3.5), true, () => { x.emettre('zzz', 1, { y: x.hauteur }); }); x.une('r' + floor(t / 7), t > 2, () => x.dire('ronfle')); },
    pense(t, p, x) { const s = (t % 3) / 3; p.yeux = s < 0.25 ? 'ouvert' : s < 0.6 ? 'mi' : 'ferme'; p.tx = 0.34 * doux((s - 0.4) / 0.45); p.o = s < 0.12 ? 1.35 : 1; p.g = [0.75, -1.5, 0.95, 1.05]; p.d = [0.3, -0.9, 1.75, 1.15]; x.une('b' + floor(t / 3), s < 0.1, () => x.dire('oh')); x.une('z' + floor(t / 3), s > 0.75, () => x.emettre('zzz', 1, { y: x.hauteur })); }, // il lutte. Il perd.
    repondu(t, p, x) { p.yeux = 'ferme'; p.tz = 0.38; p.tx = 0.1; deux(p, [0.35, -1.7, 1.45, 1.05]); p.e = 1 + 0.03 * S(t * 1.8); x.une('z' + floor(t / 1.8), t > 0.3, () => x.emettre('zzz', 1, { y: x.hauteur })); x.une('r', t > 0.6, () => x.dire('ronfle')); },
    joie(t, p, x) { const m = S(t * 9); p.yeux = 'joie'; p.bouche = 'rire'; p.ai = -0.7 - 0.5 * m; p.dy = 0.14 * bat(t * 4.5); p.rz = 0.13 * S(t * 4.5); deux(p, [2.3, 0.3 * m, 0.1, 1.15]); x.une('c', t > 0.1, () => x.dire('cri', 'content')); x.une('s', t > 0.2, () => x.dire('pschit')); x.une('f' + floor(t / 0.35), true, () => x.emettre('fumee', 2, { x: 0.9, y: 1.0, large: 0.06 })); x.une('h' + floor(t / 0.7), true, () => x.dire('clac')); }, // la théière bout, le couvercle saute
    peine(t, p, x) { const c = doux((t - 0.4) / 0.7); p.ai = c; p.yeux = t < 0.4 ? 'ouvert' : 'triste'; p.bouche = 'triste'; deux(p, va([0.9, -0.6, 0.6, 1], [0.25, -0.5, 0.2, 0.8], c)); p.rz = 0.05 * S(t * 12) * c; x.une('c', t > 0.1, () => x.dire('cri', 'triste')); x.une('p', t > 0.9, () => { x.dire('clac'); x.dire('gargouille'); }); x.une('g' + floor(t / 0.5), t > 1.1, () => x.emettre('goutte', 3, { x: 0.92, y: 0.9, large: 0.05 })); }, // il coule, et c'est le bec qui pleure
    gestes: {
      tic: [3.6, (k, p, x) => { p.ai = doux((k - 0.05) / 0.25) * (1 - doux((k - 0.66) / 0.05)) - 0.5 * cloche((k - 0.7) / 0.25, 0.15, 0.4); p.yeux = k < 0.66 ? 'ferme' : 'ouvert'; p.o = k > 0.66 ? 1.3 : 1; p.bouche = k > 0.66 ? 'oh' : 'repos'; const b = k > 0.3 && k < 0.66; deux(p, b ? [0.2, -0.4, 0.2, 0.85] : k >= 0.66 ? [2.2, 0.3, 0.1, 1.05] : [0.75, -1.5, 0.95, 1.05]); x.une('g', k > 0.12, () => x.dire('gloups')); x.une('b', k > 0.38, () => { x.emettre('bulle', 5, { x: 0.9, y: 1.0, large: 0.06 }); x.dire('gargouille'); }); x.une('p', k > 0.67, () => { x.dire('pop'); x.emettre('goutte', 8, { y: 1.1 }); }); }], // un bain de thé
      bis: [2.8, (k, p, x, s) => { const e = cloche(k, 0.25, 0.75); p.yeux = 'ferme'; p.bouche = e > 0.5 ? 'oh' : 'repos'; p.b = 1 + 0.6 * e; p.tx = -0.3 * e; p.e = 1 + 0.07 * e; p.d = va([0.75, -1.5, 0.95, 1.05], [0.25, -0.9, 1.8, 1.1], e); p.g = va([0.75, -1.5, 0.95, 1.05], [2.4, -0.3, 0.1, 1.15], e); p.dx = 0.006 * S(s * 30) * e; x.une('b', k > 0.15, () => x.dire('baille')); x.une('m', k > 0.8, () => x.dire('chuchote')); }], // un bâillement qui fait trembler la porcelaine
      salut: [2.6, (k, p, x, s) => { const e = cloche(k, 0.1, 0.55); p.yeux = k < 0.45 ? 'ouvert' : k < 0.65 ? 'mi' : 'ferme'; p.o = k < 0.3 ? 1.3 : 1; p.d = va([0.75, -1.5, 0.95, 1.05], [2.2, 0.4 * S(s * 10) * (1 - k), 0.2, 1.1], cloche(k, 0.1, 0.72)); p.g = [0.75, -1.5, 0.95, 1.05]; p.tz = 0.3 * doux((k - 0.55) / 0.3); p.bouche = k < 0.45 ? 'rire' : 'repos'; p.dy = 0.06 * e; x.une('c', k > 0.08, () => x.dire('cri')); x.une('z', k > 0.7, () => { x.emettre('zzz', 1, { y: x.hauteur }); x.dire('ronfle'); }); }], // il s'endort en plein bonjour
    },
  },
};
void BAS; void sqrt; void V3;
