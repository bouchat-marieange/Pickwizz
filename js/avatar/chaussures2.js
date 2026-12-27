// Les chaussures de ville et d'été : cuir lacé, mocassins, talons, bottes, sandales… Elles prennent les couleurs
// d'équipe quand on en choisit une (a : la chaussure, b : la semelle ou la doublure, c : les détails).
// Un talon rehausse vraiment : le pied se cambre, la pointe descend jusqu'au sol, le talon s'y pose.
import { THREE, geo, detail, fuseau, relief, toileTexture } from './outils.js';
import { ACCESSOIRES } from './accessoires.js';
import { fin as finesse, paire, coque, semelle, tige, bourrelet, cou as surPied, lacets } from './chaussures.js';
import { livree } from './sport.js';
import { ton, MOTIFS } from './garderobe.js';

const { sin: S, cos: C, PI, abs, max, min, sqrt } = Math, TAU = PI * 2, OR = '#FFC233', ACIER = '#C9D0DE';
const doux = (x) => { const t = min(1, max(0, x)); return t * t * (3 - 2 * t); }, tour = (n, f) => Array.from({ length: n }, (_, i) => f(i / n, i));
const chausser = (nom, def, talon, f, nu = false) => ({ nom, poser(p) { const L = livree(p, def); paire(nom, talon, (q, g, m, s, t) => f(p, g, m, L, s, t), nu).poser(p); } });

// Un point du dessus du pied : a de 0 (côté) à PI (l'autre côté), z de −1 (talon) à 1 (pointe)
const peau = (m, a, z, off, pointe = 0.35) => { const g = 0.022 + off, L = (m.z1 - m.z0) / 2 + 0.022, r = sqrt(max(0, 1 - z * z)), y = max(S(a) * r, -0.45), av = (z + 1) / 2; return [C(a) * r * (m.w + g), -m.h + ((y + 0.45) / 1.45) * (m.h + m.a) * (1 - pointe * av ** 1.5) + off * max(0, S(a)), (m.z1 + m.z0) / 2 + z * L]; };
// Une bride plate, posée sur le pied entre z0 et z1, avec ses deux bords
function bride(p, m, c, z0, z1, { off = 0.012, mat = 'blouson', bord = ton(c, 0.8), a0 = -0.42, a1 = PI + 0.42, r = 0.007, pointe, biais = 0 } = {}) {
  const n = detail(30, 12), pos = [], uv = [], idx = [], g = new THREE.Group(), Z = (z, a) => min(0.97, max(-0.97, z + biais * C(a)));
  for (let i = 0; i <= n; i++) for (let j = 0; j <= 4; j++) { const a = a0 + (a1 - a0) * (i / n), z = Z(z0 + (z1 - z0) * (j / 4), a), q = peau(m, a, z, off + (j % 4 ? 0.004 : 0), pointe); pos.push(...q); uv.push(i / n, j / 4); if (i < n && j < 4) { const k = i * 5 + j; idx.push(k, k + 1, k + 5, k + 1, k + 6, k + 5); } }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(idx); q.computeVertexNormals(); g.add(p.piece(q, c, {}, mat));
  for (const z of [z0, z1]) g.add(p.piece(fuseau(tour(13, (k) => peau(m, a0 + (a1 - a0) * k * (13 / 12), Z(z, a0 + (a1 - a0) * k * (13 / 12)), off, pointe)), r, r, { seg: 26, cotes: 6 }), bord, {}, mat)); return g;
}
const boucle = (p, m, a, z, c = OR, off = 0.02, k = 1) => { const [x, y, q] = peau(m, a, z, off); return p.piece(geo.tore(0.24), c, { p: [x, y, q], r: [0, PI / 2 - a, 0], s: [0.024 * k, 0.03 * k, 0.03 * k] }, 'metal'); };
const talonPlat = (p, m, c, h = 0.034) => p.piece(geo.boite(0.2), c, { p: [0, -m.h - h / 2 - 0.006, m.z0 + 0.055], s: [m.w * 1.62, h, 0.13] });
// Le pied lui-même, de la couleur du personnage, pour les modèles ouverts dont le pied est cambré
const pied = (p, m, haut = 0) => p.piece(coque(p, m, '#FFFFFF', { g: 0.004, pointe: 0.36, haut }).geometry, p.teintes(typeof p.c.pattes?.pied === 'string' ? p.c.pattes.pied : typeof p.c.pattes?.c === 'string' ? p.c.pattes.c : p.c.fond), {}, 'corps');
const orteils = (p, g, m) => { const c = p.teintes(typeof p.c.pattes?.pied === 'string' ? p.c.pattes.pied : p.c.fond); for (let i = 0; i < 4; i++) { const x = (i / 3) * 2 - 1; g.add(p.piece(geo.boule(12), c, { p: [x * m.w * 0.56, -m.h + m.h * 0.3, m.z1 - 0.012 - 0.03 * x * x], s: [m.w * 0.24, m.h * 0.34, 0.036] }, 'corps')); } };
// La cheville, qui relie la jambe au pied : elle remonte dans la jambe, plus haut que la peau retirée, pour qu'aucun jour ne se voie
const cheville = (p, m) => {
  const c = p.teintes(typeof p.c.pattes?.pied === 'string' ? p.c.pattes.pied : typeof p.c.pattes?.c === 'string' ? p.c.pattes.c : p.c.fond), r = m.r * 0.95; if (!p.jambes) return p.piece(geo.boule(24), c, { p: [0, -m.h * 0.05, 0], s: [r, m.h * 0.8 + 0.02, r] }, 'corps');
  const y0 = -m.h * 0.8, y1 = m.a * 1.25 + 0.08, q = new THREE.LatheGeometry([[0, y0], [r * 0.5, y0 + 0.01], ...tour(9, (k) => { const y = y0 + 0.02 + (y1 - y0 - 0.02) * k * (9 / 8); return [finesse(m, y) * (0.95 - 0.3 * doux((y - m.a * 0.8) / (y1 - m.a * 0.8))), y]; })].map(([x, y]) => new THREE.Vector2(x, y)), detail(30, 14)); return p.piece(q, c, {}, 'corps');
};
// Cambre tout ce que contient g : le talon reste en haut, la pointe descend de d
function cambrer(g, m, d) {
  const L = m.z1 - m.z0, za = m.z0 + L * 0.3, zb = m.z0 + L * 0.74, M = new THREE.Matrix4(), I = new THREE.Matrix4(), v = new THREE.Vector3(); g.updateMatrixWorld(true); const G = g.matrixWorld.clone().invert();
  g.traverse((o) => { if (!o.isMesh) return; M.copy(G).multiply(o.matrixWorld); I.copy(M).invert(); const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); v.y -= d * doux((v.z - za) / (zb - za)); v.applyMatrix4(I); P.setXYZ(i, v.x, v.y, v.z); } P.needsUpdate = true; o.geometry.computeVertexNormals(); });
  return g;
}
// Talon : du dessous du pied jusqu'au sol. fin : aiguille ; sinon bottier
function talon(p, m, c, t, { fin = true, mat = 'vernis' } = {}) {
  const h = t - 0.012, z = m.z0 + 0.05, g = new THREE.Group(); if (!fin) { g.add(p.piece(geo.cyl(0.98, 0.8, 22), c, { p: [0, -m.h - 0.008 - h / 2, z + 0.02], s: [m.w * 0.62, h, 0.08] }, mat)); return g; }
  const q = new THREE.LatheGeometry([[0.02, 0], [0.019, 0.02], [0.018, h * 0.4], [0.026, h * 0.7], [0.052, h * 0.93], [0.062, h + 0.012]].map(([x, y]) => new THREE.Vector2(x, y)), 20), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const k = P.getY(i) / h; P.setZ(i, P.getZ(i) * (1 + 0.25 * k) - 0.012 * S(k * PI) * 1.4); } q.computeVertexNormals();
  g.add(p.piece(q, c, { p: [0, -m.h - t, z + 0.008] }, mat), p.piece(geo.cyl(1, 1, 16), '#1A1620', { p: [0, -m.h - t + 0.005, z + 0.008], s: [0.0205, 0.01, 0.0215] })); return g;
}
// Le dessus d'un soulier décolleté : il couvre la pointe et le talon, le cou-de-pied reste nu. zv : où commence la pointe ; long : bout effilé
function empeigne(p, m, c, { zv = 0.3, off = 0.016, long = 0, flanc = 0.32, pointe = 0.42, mat = 'vernis', arriere = 1 } = {}) {
  const g = new THREE.Group(), bord = (z) => PI / 2 - (PI / 2 - flanc) * doux((zv - z) / 0.32) * (1 - arriere * doux((-0.62 - z) / 0.33)), P = (a, z) => { const q = peau(m, a, z, off, pointe), k = max(0, (z - 0.25) / 0.75); q[0] *= 1 - (long > 0 ? 0.3 : 0) * k * k; q[2] += long * k * k; return q; };
  for (const s of [0, 1]) {
    const n = detail(16, 8), l = detail(44, 18), pos = [], uv = [], idx = [];
    for (let i = 0; i <= l; i++) for (let j = 0; j <= n; j++) { const z = -C(PI * (i / l)), y = sqrt(max(0, 1 - z * z)), a0 = y > 0.45 ? -Math.asin(0.45 / y) : -PI / 2, a = a0 + (bord(z) - a0) * (j / n), k = i * (n + 1) + j; pos.push(...P(s ? PI - a : a, z)); uv.push(i / l, j / n); if (i < l && j < n) idx.push(...(s ? [k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1] : [k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2])); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(idx); q.computeVertexNormals(); g.add(p.piece(q, c, {}, mat === 'vernis' ? 'vinyle2' : mat));
    g.add(p.piece(fuseau(tour(19, (k) => { const z = zv - 0.005 - (zv + 0.96) * k * (19 / 18), a = bord(z); return P(s ? PI - a : a, z); }), 0.008, 0.008, { seg: 40, cotes: 6 }), ton(c, 0.72), {}, mat));
  }
  return g;
}
function escarpin(p, g, m, L, t, { bout = 0.07, fin = true, mat = 'vernis', zv = 0.34 } = {}) {
  const e = 0.02, x = new THREE.Group(); x.add(pied(p, m), empeigne(p, m, L.a, { zv, long: bout, mat }), semelle(p, m, L.b, e, { g: 0.012, long: bout * 0.9, cambre: 0.14 }));
  g.add(cambrer(x, m, t - e), cheville(p, m), talon(p, m, L.a, t, { fin, mat })); return x;
}
const surpiqure = (p, m, c, pts, r = 0.006) => p.piece(fuseau(pts.map(([a, z]) => peau(m, a, z, 0.006)), r, r, { seg: pts.length * 6, cotes: 6 }), c, { ombre: false });
const noeud = (p, c, k = 1) => { const g = new THREE.Group(); p.paire((s) => g.add(p.piece(geo.cone(12), c, { p: [s * 0.034 * k, 0, 0], r: [0, 0, (s * PI) / 2], s: [0.03 * k, 0.062 * k, 0.018 * k] }, 'soyeux'))); g.add(p.piece(geo.boule(10), ton(c, 0.8), { s: [0.016 * k, 0.018 * k, 0.016 * k] }, 'soyeux')); return g; };

// Une chaussure de cuir lacée, basse : bout rapporté, laçage, trépointe, petit talon
function lacee(p, g, m, L, { mat = 'blouson', fleuri = false } = {}) {
  g.add(coque(p, m, L.a, { mat, pointe: 0.42, long: 0.035, g: 0.02 }), semelle(p, m, L.b, 0.02, { g: 0.034, long: 0.04 }), semelle(p, m, ton(L.b, 0.6), 0.03, { g: 0.03, long: 0.04 }), talonPlat(p, m, ton(L.b, 0.5)));
  g.add(surpiqure(p, m, ton(L.a, 0.6), tour(9, (k) => { const a = -0.1 + (PI + 0.2) * k * (9 / 8); return [a, 0.52 + 0.06 * S(a)]; })), surpiqure(p, m, ton(L.a, 0.66), [[0.2, -0.5], [0.7, -0.1], [1.0, 0.18], [PI / 2, 0.34], [PI - 1.0, 0.18], [PI - 0.7, -0.1], [PI - 0.2, -0.5]]));
  if (fleuri) for (let i = 0; i < 9; i++) { const a = 0.15 + (PI - 0.3) * (i / 8); g.add(p.piece(geo.boule(6), ton(L.a, 0.45), { p: peau(m, a, 0.6 + 0.06 * S(a), 0.004), s: 0.007, ombre: false })); }
  const t = tige(p, m, L.c, 0.15, { g: 0.034, evase: 1, mat: 'tricot' }), u = tige(p, m, L.a, 0.045, { g: 0.042, mat }); g.add(t, u, bourrelet(p, u.r, u.haut, 0.014, ton(L.a, 0.8), mat)); lacets(p, g, m, ton(L.a, 0.35), 4);
}

export const pieds = {
  richelieu: chausser('Richelieus bruns', { a: '#8A4B24', b: '#C99A5E', c: '#22466B' }, 0.045, (p, g, m, L) => lacee(p, g, m, L, { fleuri: true })),
  derby: chausser('Derbys noirs vernis', { a: '#1D1B26', b: '#3A3446', c: '#E8384F' }, 0.045, (p, g, m, L) => lacee(p, g, m, L, { mat: 'vernis' })),
  mocassins: chausser('Mocassins', { a: '#7A2E22', b: '#3A2018', c: '#F2D9A8' }, 0.038, (p, g, m, L) => {
    g.add(coque(p, m, L.a, { mat: 'blouson', pointe: 0.4, haut: -m.a * 0.25 }), semelle(p, m, L.b, 0.026, { g: 0.03 }), talonPlat(p, m, L.b, 0.026)); const t = tige(p, m, L.c, 0.13, { g: 0.034, evase: 1, mat: 'tricot' }), u = tige(p, m, L.a, 0.04, { g: 0.042, mat: 'blouson' }); g.add(t, u, bourrelet(p, u.r, u.haut, 0.014, ton(L.a, 0.75), 'blouson'));
    g.add(p.piece(fuseau(tour(17, (k) => { const a = 0.5 + (PI - 1) * k * (17 / 16), z = 0.08 + 0.62 * S((k * 17 / 16) * PI) ** 0.7; return peau(m, a, z, 0.002, 0.4); }), 0.013, 0.013, { seg: 44, cotes: 7 }), ton(L.a, 0.7), {}, 'blouson')); // le plateau cousu, en U
    g.add(bride(p, m, ton(L.a, 0.82), 0.06, 0.24, { off: 0.008, pointe: 0.4, a0: 0.1, a1: PI - 0.1 })); const [, y, z] = peau(m, PI / 2, 0.15, 0.018, 0.4); g.add(p.piece(geo.boite(0.3), OR, { p: [0, y, z], r: [0.4, 0, 0], s: [m.w * 0.62, 0.02, 0.026] }, 'metal'));
  }),
  chelsea: chausser('Bottines à élastiques', { a: '#5B3420', b: '#2A1810', c: '#22223B' }, 0.045, (p, g, m, L) => {
    g.add(coque(p, m, L.a, { mat: 'blouson', pointe: 0.4, long: 0.02 }), semelle(p, m, L.b, 0.028, { g: 0.03, long: 0.02 }), talonPlat(p, m, L.b, 0.034)); const t = tige(p, m, L.a, 0.24, { g: 0.03, evase: 1.02, mat: 'blouson' }); g.add(t, bourrelet(p, t.r, t.haut, 0.012, ton(L.a, 0.75), 'blouson'));
    p.paire((s) => { const h = t.haut * 0.78, q = new THREE.CylinderGeometry(t.r + 0.004, t.r + 0.003, h, 12, 1, true, (s * PI) / 2 - 0.3, 0.6); g.add(p.piece(q, L.c, { p: [0, t.haut - h / 2 - 0.004, 0] }, 'tricot')); }); g.add(p.piece(geo.tore(0.2), L.c, { p: [0, t.haut + 0.014, -t.r + 0.004], r: [0, PI / 2, 0], s: [0.026, 0.034, 0.03] }, 'tissu'));
  }),
  bottesjaunes: chausser('Bottes en caoutchouc', { a: '#FFC91F', b: '#E0A60C', c: '#22466B' }, 0.045, (p, g, m, L) => {
    g.add(coque(p, m, L.a, { mat: 'vernis', g: 0.03, pointe: 0.24 }), semelle(p, m, L.b, 0.05, { g: 0.036 }), bourrelet(p, m.r + 0.036, 0.05, 0.012, L.b, 'vernis')); const t = tige(p, m, L.a, min(0.3, m.haut * 0.6), { mat: 'vernis', g: 0.044, evase: 1.08 }); g.add(t, bourrelet(p, t.r, t.haut - 0.012, 0.022, L.b, 'vernis', { haut: 1.6 }), bourrelet(p, t.r - 0.03, t.haut + 0.002, 0.016, L.c, 'tissu'));
    for (let i = 0; i < 6; i++) { const k = i / 5, z = m.z0 + (m.z1 - m.z0) * k; g.add(p.piece(geo.boite(0.15), ton(L.b, 0.8), { p: [0, -m.h - 0.036, z], s: [(m.w + 0.02) * 2 * sqrt(max(0.15, 1 - (k * 2 - 1) ** 2 * 0.75)), 0.026, 0.03] })); }
  }),
  cavalieres: chausser('Hautes bottes de cavalière', { a: '#6B3A20', b: '#2A1810', c: '#D9A441' }, 0.05, (p, g, m, L) => {
    g.add(coque(p, m, L.a, { mat: 'blouson', pointe: 0.42, long: 0.02 }), semelle(p, m, L.b, 0.026, { g: 0.03, long: 0.02 }), talonPlat(p, m, L.b, 0.042)); const t = tige(p, m, L.a, min(0.6, m.haut * 0.7), { mat: 'blouson', g: 0.04, evase: 1.04 }); g.add(t, bourrelet(p, t.r, t.haut - 0.022, 0.026, ton(L.a, 0.62), 'blouson', { haut: 1.9 }));
    g.add(bride(p, m, ton(L.a, 0.62), -0.12, 0.06, { off: 0.012 }), boucle(p, m, 0.35, -0.03, L.c)); p.paire((s) => g.add(p.piece(geo.boule(10), L.c, { p: [s * (t.r + 0.006), t.haut - 0.022, 0], s: [0.012, 0.02, 0.02] }, 'metal')));
  }),
  talons: chausser('Escarpins à talon', { a: '#D3203F', b: '#1F1626', c: OR }, 0.135, (p, g, m, L, s, t) => escarpin(p, g, m, L, t), 'ras'),
  talonsnoirs: chausser('Escarpins noirs à bride', { a: '#1D1B26', b: '#8E1F33', c: ACIER }, 0.12, (p, g, m, L, s, t) => { escarpin(p, g, m, L, t, { bout: 0.04, fin: false }); g.add(bourrelet(p, m.r * 0.94 + 0.03, m.a * 0.55 + 0.02, 0.014, L.a, 'vernis', { haut: 1.4 }), p.piece(geo.tore(0.24), L.c, { p: [m.r * 0.94 + 0.038, m.a * 0.55 + 0.02, 0.02], r: [0, PI / 2, 0], s: [0.022, 0.024, 0.03] }, 'metal')); }, 'ras'),
  sandalestalon: chausser('Sandales à talon', { a: '#D9A441', b: '#7A4B2A', c: '#FFF1DC' }, 0.125, (p, g, m, L, s, t) => {
    const x = new THREE.Group(); x.add(pied(p, m), semelle(p, m, L.b, 0.02, { g: 0.02, cambre: 0.16 }), semelle(p, m, L.c, 0.008, { g: 0.012, cambre: 0.16 }), bride(p, m, L.a, 0.36, 0.52, { off: 0.0, mat: 'soyeux' }), bride(p, m, L.a, 0.02, 0.14, { off: 0.0, mat: 'soyeux', biais: 0.12 }), bride(p, m, L.a, 0.02, 0.14, { off: 0.004, mat: 'soyeux', biais: -0.12 })); orteils(p, x, m);
    g.add(cambrer(x, m, t - 0.02), cheville(p, m), talon(p, m, L.a, t, { fin: true, mat: 'soyeux' }), bourrelet(p, m.r * 0.94 + 0.03, m.a * 0.55 + 0.02, 0.013, L.a, 'soyeux', { haut: 1.4 }), p.piece(geo.boule(12), L.c, { p: [m.r * 0.94 + 0.042, m.a * 0.55 + 0.02, 0.0], s: [0.012, 0.022, 0.022] }, 'vernis'));
  }, 'ras'),
  babies: chausser('Babies à bride', { a: '#E8384F', b: '#22223B', c: '#FFFFFF' }, 0.04, (p, g, m, L) => {
    g.add(coque(p, m, L.c, { mat: 'tricot', g: 0.008 }), empeigne(p, m, L.a, { zv: 0.36, off: 0.022, pointe: 0.34 }), semelle(p, m, L.b, 0.028, { g: 0.028 }), talonPlat(p, m, L.b, 0.026)); const t = tige(p, m, L.c, 0.16, { g: 0.034, evase: 1, mat: 'tricot' }); g.add(t, bourrelet(p, t.r + 0.002, t.haut - 0.012, 0.022, L.c, 'tricot', { haut: 1.4 }));
    g.add(bride(p, m, L.a, 0.0, 0.14, { off: 0.012, mat: 'vernis', pointe: 0.34 }), p.piece(geo.boule(14), OR, { p: peau(m, 0.3, 0.085, 0.018), s: [0.014, 0.022, 0.022] }, 'metal'));
  }),
  ballerines: chausser('Ballerines', { a: '#F7A6C6', b: '#C96A90', c: '#FFFFFF' }, 0.018, (p, g, m, L) => {
    g.add(pied(p, m), cheville(p, m), empeigne(p, m, L.a, { zv: 0.42, off: 0.014, mat: 'soyeux', flanc: 0.24 }), semelle(p, m, L.b, 0.018, { g: 0.018 })); const [, y, z] = peau(m, PI / 2, 0.44, 0.02, 0.42), n = noeud(p, L.c); n.position.set(0, y + 0.004, z); g.add(n);
    for (const s of [-1, 1]) g.add(p.piece(fuseau([peau(m, s > 0 ? 0.35 : PI - 0.35, -0.2, 0.004), peau(m, PI / 2, 0.02, 0.004), [-s * (m.r * 0.94 + 0.03), m.a * 0.5 + 0.03, 0.02]], 0.01, 0.01, { seg: 22, cotes: 6 }), L.a, { s: [1, 1, 1] }, 'soyeux')); g.add(bourrelet(p, m.r * 0.94 + 0.03, m.a * 0.5 + 0.05, 0.012, L.a, 'soyeux', { haut: 1.5 }), bourrelet(p, m.r * 0.94 + 0.03, m.a * 0.5 + 0.1, 0.012, L.a, 'soyeux', { haut: 1.5 }));
  }, 'ras'),
  espadrilles: chausser('Espadrilles', { a: '#2446B8', b: '#D9BE8C', c: '#FFFFFF' }, 0.04, (p, g, m, L) => {
    g.add(coque(p, m, L.a, { mat: 'toile', pointe: 0.38, haut: -m.a * 0.2 }), bride(p, m, L.c, 0.3, 0.4, { off: 0.004, mat: 'toile', r: 0.004, pointe: 0.4 }), bride(p, m, L.c, 0.5, 0.56, { off: 0.004, mat: 'toile', r: 0.004, pointe: 0.4 })); for (const [y, k] of [[-0.006, 0.034], [-0.02, 0.038], [-0.033, 0.032]]) { const q = semelle(p, m, (x, Y, z) => (S(x * 130 + z * 130) > 0 ? L.b : ton(L.b, 0.78)), 0.016, { g: k, mat: 'toile' }); q.position.y += y + 0.004; g.add(q); }
    const u = tige(p, m, L.a, 0.045, { g: 0.024, mat: 'toile' }); g.add(u, bourrelet(p, u.r, u.haut, 0.012, L.b, 'toile'));
  }),
  sandales: chausser('Sandales d’été', { a: '#A2582C', b: '#E3C08A', c: OR }, 0.032, (p, g, m, L) => { const x = semelle(p, m, ton(L.a, 0.6), 0.01, { g: 0.03 }); x.position.y -= 0.024; orteils(p, g, m); g.add(pied(p, m), cheville(p, m), semelle(p, m, L.b, 0.03, { g: 0.034 }), x, bride(p, m, L.a, 0.34, 0.56), bride(p, m, L.a, -0.08, 0.12), bourrelet(p, m.r + 0.026, m.a * 0.5 + 0.02, 0.016, L.a, 'blouson', { haut: 1.4 }), boucle(p, m, 0.5, 0.45, L.c, 0.026), boucle(p, m, 0.5, 0.02, L.c, 0.026)); }, 'ras'),
  tongs: chausser('Tongs', { a: '#F2559B', b: '#FFD23F', c: '#2FA9C4' }, 0.04, (p, g, m, L) => {
    const x = semelle(p, m, L.a, 0.022, { g: 0.04 }); x.position.y -= 0.018; orteils(p, g, m); g.add(pied(p, m), cheville(p, m), semelle(p, m, L.b, 0.022, { g: 0.036 }), x); const [, y, z] = peau(m, PI / 2, 0.62, 0.012, 0.36);
    for (const s of [0, 1]) g.add(p.piece(fuseau([0, 1, 2, 3, 4, 5].map((i) => { const k = i / 5, a = PI / 2 - (PI / 2 + 0.3) * k; return peau(m, s ? PI - a : a, 0.62 - 0.72 * k ** 0.8, 0.012, 0.36); }), 0.018, 0.018, { seg: 26 }), L.c, {}, 'vernis'));
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; g.add(p.piece(geo.boule(8), '#FFFFFF', { p: [S(a) * 0.028, y + 0.012, z + C(a) * 0.028], s: [0.021, 0.012, 0.021] })); } g.add(p.piece(geo.boule(8), OR, { p: [0, y + 0.02, z], s: 0.016 }));
  }, 'ras'),
  escarpins: chausser('Escarpins à nœud', { a: '#D3203F', b: '#1F1626', c: '#FFD25E' }, 0.085, (p, g, m, L, s, t) => { const x = escarpin(p, g, m, L, t, { bout: 0.02, fin: false }), k = min(0.8, max(0.36, (m.r + 0.045 - (m.z1 + m.z0) / 2) / ((m.z1 - m.z0) / 2 + 0.022))), [, y, z] = peau(m, PI / 2, k, 0.022, 0.42), n = noeud(p, L.c, 1.5); n.position.set(0, y - (t - 0.02) * doux((z - m.z0 - (m.z1 - m.z0) * 0.3) / ((m.z1 - m.z0) * 0.44)) + 0.008, z); void x; g.add(n); }, 'ras'),
  claquettes: chausser('Claquettes de piscine', { a: '#12A8BF', b: '#FFFFFF', c: '#FFE36B' }, 0.046, (p, g, m, L) => { const x = semelle(p, m, L.a, 0.02, { g: 0.036 }); x.position.y -= 0.028; orteils(p, g, m); g.add(pied(p, m), cheville(p, m), semelle(p, m, L.b, 0.034, { g: 0.04 }), x, bride(p, m, L.a, 0.02, 0.5, { off: 0.014, mat: 'vernis' }), bride(p, m, L.c, 0.16, 0.24, { off: 0.021, mat: 'vernis', r: 0.004 }), bride(p, m, L.c, 0.3, 0.38, { off: 0.021, mat: 'vernis', r: 0.004 })); }, 'ras'),
  sabotscuir: chausser('Sabots en cuir', { a: '#F4EBDD', b: '#C98A48', c: OR }, 0.062, (p, g, m, L) => {
    const b = (x, y, z) => (S(z * 60 + y * 30 + x * 8) > 0.5 ? ton(L.b, 0.84) : L.b); g.add(pied(p, m), cheville(p, m), semelle(p, m, b, 0.034, { g: 0.034 }), p.piece(geo.boite(0.2), b, { p: [0, -m.h - 0.045, m.z0 + 0.07], s: [m.w * 1.8, 0.034, 0.17] }), p.piece(geo.boite(0.2), b, { p: [0, -m.h - 0.045, m.z1 - 0.09], s: [m.w * 1.8, 0.034, 0.15] }));
    g.add(empeigne(p, m, L.a, { zv: 0.0, off: 0.022, flanc: -0.4, pointe: 0.3, mat: 'blouson', arriere: 0 })); for (const s of [0, 1]) for (let i = 0; i < 5; i++) g.add(p.piece(geo.boule(8), L.c, { p: peau(m, s ? PI + 0.24 : -0.24, -0.12 + i * 0.17, 0.028, 0.3), s: 0.012 }, 'metal'));
  }, 'ras'),
  charentaises: chausser('Charentaises', { a: '#7A1730', b: '#22466B', c: '#F2D9A8' }, 0.028, (p, g, m, L) => {
    const cle = 'carreaux' + L.cle, q = coque(p, m, '#FFFFFF', { g: 0.034, pointe: 0.22 }); if (!p.mats.has(cle)) p.matMap(cle, toileTexture(256, 256, MOTIFS.carreaux(L.a, L.b, L.c), { repete: [5, 4] }), { rug: 0.95 }); q.material = p.mats.get(cle);
    g.add(q, semelle(p, m, ton(L.b, 0.7), 0.026, { g: 0.036, mat: 'tissu' }), bourrelet(p, m.r + 0.03, m.a * 0.5, 0.032, L.c, 'velours')); const [, y, z] = surPied(m, 0.1, 0.05); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; g.add(p.piece(geo.boule(8), i % 2 ? L.c : L.b, { p: [C(a) * 0.02, y + 0.006 * (i % 3), z + S(a) * 0.02], s: 0.018 }, 'tricot')); }
  }),
};
Object.assign(ACCESSOIRES.pieds, pieds);
