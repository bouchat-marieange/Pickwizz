// Les 30 premiers personnages, modelés d'après les illustrations.
// Chaque fiche décrit des volumes (tête, tronc), des motifs peints, un visage, des membres,
// puis « batir » ajoute ce qui n'appartient qu'à lui : oreilles, cornes, queue, coquille…
import { THREE, geo, fuseau, relief, forme } from './outils.js';
import { Volume } from './volume.js';

const MARINE = '#171A42', NEZ = '#1A1C40', CREME = '#FCE8C6', BLANC = '#FFFFFF';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const { sin: S, cos: C, PI, abs, max, min } = Math;
export const pas = (x) => { const t = max(0, min(1, x)); return t * t * (3 - 2 * t); };

// ---------- pièces qui reviennent ----------
// Oreilles : elles s'écartent quand un chapeau prend leur place, et bougent avec l'humeur (canal « or »).
export function oreilles(p, { x, y, z = 0, rz = 0.3, rx = 0, faire, ouvre = 0.3, souple = 90 }) {
  p.oreilles = p.paire((s) => {
    const g = p.groupe(p.tete, s * x, p.T.H * y, z), i = p.groupe(g); g.rotation.set(rx, 0, -s * (rz + (p.f.tete ? ouvre : 0)));
    faire(i, s); p.ballant(i, { raideur: souple, amorti: 5, force: 0.35 }); const r0 = g.rotation.z;
    p.anime((t, dt, q) => { const c = Array.isArray(q.or) ? q.or[s < 0 ? 0 : 1] : q.or; g.rotation.z += (r0 - s * c - g.rotation.z) * min(1, dt * 14); });
    return g;
  });
}
// Tout ce qui est « chair » se fond dans la peau unique ; ce qui est dur (cornes, truffe, bec) reste une pièce posée.
export const pointue = (p, g, { h, r, c, bout, dedans, plat = 0.5, courbe = 0, poil = 0.7, fin = 0.035, milieu = null }) => {
  p.chair.tube(g, [[0, -0.1, 0], [courbe * 0.3, h * 0.45, 0], [courbe, h, 0]], r * 1.05, fin, (x, y, z) => { const t = y / h, R = milieu ? (t < 0.5 ? r + (milieu - r) * S(max(0, t) * PI) : fin + (milieu - fin) * S(min(1, t) * PI)) : r + (fin - r) * t, k = dedans ? pas((z / R - 0.25) * 3) * pas(1.6 - abs(x - courbe * max(0, t)) / (R * 0.42)) * pas(t * 8) * pas((0.88 - t) * 7) : 0; return k > 0.02 ? [bout && t > 0.62 ? bout : c, dedans, k] : bout ? [c, bout, pas((t - 0.58) * 9)] : c; }, { s: [1, 1, plat], br: p.chair.branche(), k: 0.12, poil, milieu });
};
// Boule de chair posée à la surface d'un volume (bout de queue, bosse, oreille ronde)
export const bosse = (p, V, u, y, off, s, c, parent = p.gC, o = {}) => p.chair.boule(parent, c, { p: V.P(u, y).addScaledVector(V.N(u, y), off).toArray(), s, br: p.chair.branche(), k: 0.07, ...o });
export const rondes = (p, { x, y, rz = 0.5, r, c, dedans, plat = 0.6, h = 0.1, ouvre = 0.15, rd = 0.64 }) => oreilles(p, { x, y, rz, ouvre, faire: (g) => p.chair.boule(g, (X, Y, Z) => (dedans && Z > 0.35 && X * X + Y * Y < rd * rd ? dedans : c), { p: [0, h, 0], s: [r, r, r * plat], br: p.chair.branche(), k: 0.09, poil: 0.7 }) });
// Un tube souple : une file d'os le long d'une courbe, une seule peau dessus
export function chaine(p, i, pts, r0, r1, c, { n = 4, br = p.chair.branche(), ...o } = {}) {
  const courbe = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), os = [i];
  for (let q = 1; q < n; q++) { const A = courbe.getPointAt((q - 1) / (n - 1)), B = courbe.getPointAt(q / (n - 1)); os.push(p.groupe(os[q - 1], ...(q === 1 ? B : B.clone().sub(A)).toArray())); }
  p.chair.tube(i, pts, r0, r1, c, { seg: 11, ...o, os, br }); os.br = br; os.fin = courbe.getPointAt(1); return os;
}
// Queue articulée en quatre os : elle bat avec le canal « qu » et le bout traîne derrière, comme un fouet
export function queue(p, pts, r0, r1, c, { milieu = null, x = 0, y = 0.24, force = 0.5, balance = 0.35, plus = null, parent = p.gC, plat = 1, poil = 1, k = 0.12, souple = 0.55, boule = null } = {}) {
  const V = p.C, g = p.groupe(parent, x, V.H * y, -V.a(V.H * y) * V.D * 0.82), i = p.groupe(g), os = chaine(p, i, pts, r0, r1, c, { milieu, k, poil, s: [plat, 1, 1] });
  if (boule) p.chair.boule(i, boule.c, { p: os.fin.toArray(), s: boule.r, os: [os[3]], br: os.br, poil });
  plus?.(i, os); p.ballant(i, { raideur: 60, amorti: 4, force }); const r = [0, 0, 0, 0];
  p.anime((t, dt, q) => { g.rotation.y = balance * q.qu; g.rotation.z = balance * 0.35 * q.qu; r[0] = q.qu; for (let n = 1; n < 4; n++) { r[n] += (r[n - 1] - r[n]) * min(1, dt * 9); os[n].rotation.y = souple * r[n]; os[n].rotation.z = 0.05 * S(t * 1.3 - n) + 0.12 * r[n]; } }); return i;
}
export const narines = (p, y, e, c, r = 0.022) => p.paire((s) => p.nez.add(p.piece(geo.boule(10), c, { p: [s * e, p.fy(y), p.T.z(s * e, p.fy(y)) + 0.004], s: [r, r * 0.75, r * 0.5], ombre: false })));
export const truffe = (p, y, r, c = NEZ, sy = 0.72) => p.nez.add(p.piece(geo.boule(20), c, { p: [0, p.fy(y), p.T.z(0, p.fy(y)) + r * 0.25], s: [r, r * sy, r * 0.62], ombre: false }));
// Formes communes : diamant arrondi (becs) et mèche en goutte (fourrures)
const diamant = (() => { let g; return () => { if (!g) { g = new THREE.SphereGeometry(1, 28, 20); const p = g.attributes.position, e = 1.32; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], k = (abs(v[0]) ** e + abs(v[1]) ** e + abs(v[2]) ** e) ** (-1 / e); p.setXYZ(i, v[0] * k, v[1] * k, v[2] * k); } g.computeVertexNormals(); g.userData.partage = true; } return g; }; })();
// Bec en deux morceaux : la partie basse s'ouvre quand il parle
export function bec(p, y, l, h, prof, c, c2) {
  const g = p.groupe(p.nez, 0, p.fy(y), p.T.z(0, p.fy(y)) - 0.02), haut = p.piece(diamant(), c, { s: [l, h * 0.62, prof] }), q = haut.geometry.attributes.position;
  for (let i = 0; i < q.count; i++) { const z = max(0, q.getZ(i)), Y = q.getY(i); q.setY(i, max(Y, -0.42) - 0.5 * z * z); } haut.geometry.computeVertexNormals(); g.add(haut);
  p.bec = p.groupe(g, 0, -h * 0.2, 0); p.bec.add(p.piece(diamant(), c2, { p: [0, -h * 0.08, prof * 0.22], s: [l * 0.72, h * 0.2, prof * 0.62] }));
}
export const pieds = (c, n = 3, l = 0.2, dur = true) => (p, g, s, br) => { if (dur) { g.add(p.piece(geo.boule(16), c, { p: [0, 0, 0.04], s: [0.14, 0.062, 0.17] })); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.5; g.add(p.piece(geo.boule(12), c, { p: [S(a) * l, -0.004, C(a) * l], s: [0.062, 0.055, 0.09], r: [0, a, 0] })); } } else { p.chair.boule(g, c, { p: [0, 0, 0.05], s: [0.16, 0.085, 0.19], br, k: 0.06, poil: 0.2 }); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * 0.5; p.chair.boule(g, c, { p: [S(a) * l, -0.01, C(a) * l + 0.03], s: [0.068, 0.065, 0.09], r: [0, a, 0], br, k: 0.045, poil: 0.1 }); } } };
const griffes = (p, g, r, c, s = 0.024) => { for (let i = -1; i <= 1; i++) g.add(p.piece(geo.cone(8), c, { p: [i * r * 0.55, -r * 1.05, r * 0.42], r: [PI * 0.92, 0, 0], s: [s, 0.1, s], ombre: false })); };

export const TETE = { A: 0.68, H: 1.06, D: 0.84, m: 2.3, n: 2.05, k: -0.03 }, TRONC = { A: 0.42, H: 0.84, D: 0.84, m: 2.4, n: 2, k: -0.16 };
export const BRAS = { y: 0.72, l: 0.37, r: 0.13, r1: 0.12, rm: 0.128 };

export const CORPS = {
  renard: {
    matiere: 'fourrure', fond: '#F47A20', tete: TETE, tronc: TRONC, pivot: 0.68, cou: 0.7, jambe: 0.22,
    peindreT(t) { t.forme([[0, 0.375], [0.07, 0.35], [0.16, 0.345], [0.27, 0.4], [0.38, 0.47], [0.5, 0.47], [0.56, 0.36], [0.5, 0.12], [0.3, 0.015], [0, 0.004], [-0.3, 0.015], [-0.5, 0.12], [-0.56, 0.36], [-0.5, 0.47], [-0.38, 0.47], [-0.27, 0.4], [-0.16, 0.345], [-0.07, 0.35]], CREME, { tour: true }); },
    peindreC(t) { t.ovale(0, 0.4, 0.24, 0.3, CREME); },
    yeux: [[0.31, 0.49, 0.108, 0.155]], bouche: { y: 0.27, l: 0.5, style: 'chat' },
    bras: { ...BRAS, c: (s) => (s > 0.62 ? '#7A4326' : '#F47A20') }, pattes: { pied: '#7A4326' },
    chapeau: { r: 0.62, z: 0.02, incl: -0.08 },
    batir(p) {
      truffe(p, 0.355, 0.062);
      oreilles(p, { x: 0.47, y: 0.84, rz: 0.24, faire: (g) => pointue(p, g, { h: 0.6, r: 0.23, c: '#F47A20', bout: '#7A4326', dedans: '#FFDDB0' }) });
      p.paire((s) => { for (let i = 0; i < 3; i++) { const y = 0.5 - i * 0.13, a = p.T.a(y); p.chair.tube(p.tete, [[s * (a - 0.16), y + 0.03, 0.04], [s * (a + 0.04), y - 0.02, 0.05], [s * (a + 0.17 - i * 0.02), y - 0.1, 0.05]], 0.13, 0.03, i ? CREME : '#F47A20', { s: [1, 1, 1.2], k: 0.1, br: p.chair.branche(), seg: 5 }); } });
      queue(p, [[0, 0, 0.05], [0.24, -0.08, -0.16], [0.56, 0.06, -0.24], [0.66, 0.36, -0.2], [0.6, 0.68, -0.12]], 0.07, 0.02, (x, y) => (y > 0.42 ? CREME : '#F47A20'), { milieu: 0.2, cotes: 16 });
    },
  },
  hibou: {
    matiere: 'plumes', fond: '#7B4173', tete: { A: 0.64, H: 0.98, D: 0.86, m: 2.4, n: 2.1 }, tronc: { A: 0.5, H: 0.88, D: 0.86, m: 2.3, k: -0.12 }, pivot: 0.66, cou: 0.66, jambe: 0.12,
    peindreT(t) { t.ovale(0.26, 0.46, 0.25, 0.26, '#A86BA0', { miroir: true }).forme([[0, 0.72], [0.12, 0.6], [0.1, 0.4], [0, 0.3], [-0.1, 0.4], [-0.12, 0.6]], '#A86BA0'); t.forme([[0, 0.92], [0.13, 0.86], [0.03, 0.62], [0, 0.55], [-0.03, 0.62], [-0.13, 0.86]], '#7B4173'); },
    peindreC(t) { for (const [y, l] of [[0.5, [-0.2, 0, 0.2]], [0.36, [-0.1, 0.1]], [0.22, [0]]]) for (const x of l) t.trait([[x - 0.075, y + 0.05], [x - 0.04, y], [x + 0.04, y], [x + 0.075, y + 0.05]], 0.09, '#5A2C58'); },
    yeux: [[0.255, 0.52, 0.105, 0.152]], paupiere: '#8E5386', bouche: { bec: true, y: 0.33 },
    bras: { y: 0.72, l: 0.34, r: 0.17, r1: 0.14, plat: 0.5, batirMain(p, g, s, br) { [-0.1, 0, 0.1].forEach((x, i) => p.chair.boule(g, i % 2 ? '#7B4173' : '#6A3463', { p: [x, -0.07 - (i === 1 ? 0.06 : 0), 0], s: [0.066, 0.15, 0.055], r: [0, 0, x * 2.4], br, k: 0.05 })); } },
    pattes: { r: 0.09, c: '#F7931E', x: 0.2, batir: pieds('#F7931E') }, chapeau: { r: 0.72, incl: -0.05 },
    batir(p) {
      bec(p, 0.42, 0.095, 0.27, 0.2, '#F9A02A', '#D97708');
      oreilles(p, { x: 0.5, y: 0.84, rz: 0.5, ouvre: 0.25, faire: (g, s) => { const br = p.chair.branche(); [[0.42, 0], [0.3, 0.5]].forEach(([h, a]) => p.chair.tube(g, [[0, -0.1, 0], [s * 0.04, h * 0.5, 0], [s * 0.1, h, 0]], 0.14, 0.03, '#7B4173', { r: [0, 0, -s * a], s: [1, 1, 0.75], br, k: 0.12 })); } });
      queue(p, [[0, 0.04, 0.05], [0, -0.06, -0.12], [0, -0.14, -0.24]], 0.14, 0.06, '#6A3463', { y: 0.2 });
    },
  },
  chat: {
    matiere: 'fourrure', fond: '#FBC62B', tete: { ...TETE, H: 1.0 }, tronc: TRONC, pivot: 0.68, cou: 0.7, jambe: 0.22,
    peindreT(t) { t.trait([[0, 0.98], [0, 0.74]], 0.09, '#EDB21E').trait([[0.16, 0.97], [0.13, 0.78]], 0.075, '#EDB21E', { miroir: true }); [0.62, 0.42].forEach((y) => t.trait([[0.44, y], [0.62, y + 0.03], [0.9, y + 0.05]], 0.075, '#EDB21E', { tour: true, miroir: true })); },
    peindreC(t) { [0.64, 0.44, 0.24].forEach((y) => t.trait([[0.34, y], [0.6, y + 0.03], [1.02, y + 0.05]], 0.085, '#EDB21E', { tour: true, miroir: true })); },
    yeux: [[0.3, 0.5, 0.108, 0.155]], bouche: { y: 0.27, l: 0.5, style: 'chat' }, joues: { x: 0.43, y: 0.33, l: 0.17, c: '#F58A5E' },
    bras: BRAS, chapeau: { r: 0.62, incl: -0.08 },
    batir(p) {
      truffe(p, 0.36, 0.055);
      oreilles(p, { x: 0.46, y: 0.85, rz: 0.26, faire: (g) => pointue(p, g, { h: 0.44, r: 0.23, c: '#FBC62B', dedans: '#F58F8F' }) });
      p.paire((s) => [0.12, 0, -0.12].forEach((a, i) => p.tete.add(p.piece(fuseau([[s * 0.6, 0.37 + a * 0.6, 0.27], [s * 0.76, 0.375 + a, 0.31], [s * 0.93, 0.37 + a * 1.7, 0.27]], 0.013, 0.006, { seg: 6, cotes: 6 }), MARINE, { ombre: false }))));
      queue(p, [[0, 0, 0.05], [0.2, -0.1, -0.2], [0.5, -0.04, -0.28], [0.68, 0.18, -0.22], [0.6, 0.44, -0.16]], 0.085, 0.075, '#FBC62B', { balance: 0.5 });
    },
  },
  robot: {
    matiere: 'metal', fonte: 0.03, fond: '#3DB9B7', tete: { A: 0.68, H: 0.92, D: 0.8, m: 4.4, n: 4 }, tronc: { A: 0.46, H: 0.74, D: 0.84, m: 4, n: 3.2, k: -0.08 }, pivot: 0.68, cou: 0.74, jambe: 0.24,
    peindreC(t) { t.trait([[-0.99, 0.18], [0.99, 0.18]], 0.05, '#23797D', { tour: true, rond: false }); },
    yeux: [[0.28, 0.5, 0.105, 0.15]], bouche: { y: 0.26, l: 0.5, style: 'mince' },
    bras: { y: 0.74, l: 0.36, r: 0.1, r1: 0.1, c: () => '#93A1B6', k: 0.04, batirMain(p, g, s, br) { p.chair.boule(g, '#3DB9B7', { p: [0, -0.04, 0], s: 0.13, br, k: 0.02 }); for (const a of [-0.6, 0.6]) p.chair.tube(g, [[a * 0.12, -0.1, 0], [a * 0.24, -0.2, 0], [a * 0.12, -0.29, 0]], 0.042, 0.034, '#7E8FA6', { br, k: 0.03, seg: 5 }); } },
    pattes: { r: 0.1, c: '#8C9AB0', k: 0.03, batir: (p, g) => g.add(p.piece(geo.boite(0.3), '#2E9C9B', { p: [0, 0, 0.05], s: [0.32, 0.17, 0.42] }, 'corps')) }, chapeau: { r: 0.8, incl: -0.04 },
    batir(p) {
      p.paire((s) => { p.tete.add(p.piece(geo.cyl(1, 1, 32), '#2E9C9B', { p: [s * 0.7, 0.44, 0], r: [0, 0, PI / 2], s: [0.18, 0.16, 0.18] }, 'corps'), p.piece(geo.tore(0.16), '#7E8FA6', { p: [s * 0.78, 0.44, 0], r: [0, PI / 2, 0], s: 0.15 }, 'corps'), p.piece(geo.cyl(1, 1, 24), '#57CFCB', { p: [s * 0.8, 0.44, 0], r: [0, 0, PI / 2], s: [0.12, 0.06, 0.12] })); }); p.gC.add(...[0, 1, 2].map((i) => p.piece(geo.tore(0.12), i % 2 ? '#7E8FA6' : '#A8B4C6', { p: [0, 0.68 + i * 0.035, 0], r: [PI / 2, 0, 0], s: [0.3 - i * 0.015, 0.27 - i * 0.015, 0.36] }, 'corps')));
      for (const [x, y] of [[-0.5, 0.1], [0.5, 0.1], [-0.5, 0.84], [0.5, 0.84]]) p.tete.add(p.piece(geo.boule(12), '#A8E4E0', { p: [x, y, p.T.z(x, y) - 0.004], s: [0.026, 0.026, 0.016], ombre: false }, 'metal')); // rivets
      const g = p.groupe(p.tete, 0, p.T.H, 0), i = p.groupe(g); p.antenne = g;
      if (!p.f.tete) { g.add(p.piece(geo.dome(20), '#2E9C9B', { p: [0, -0.03, 0], s: [0.17, 0.1, 0.17] })); i.add(p.piece(geo.cyl(1, 1, 10), '#7E8FA6', { p: [0, 0.14, 0], s: [0.022, 0.26, 0.022] })); const b = p.piece(geo.boule(18), '#FFFFFF', { p: [0, 0.31, 0], s: 0.085, ombre: false }, 'lueur'); b.userData.libre = true; i.add(b); p.ampoule = b; const k = new THREE.Color(); p.anime((t, dt, q) => { const v = q.ai || (S(t * 3) > 0.7 ? 1 : 0.25); k.set('#1C8F90').lerp(new THREE.Color('#7DF9EE'), v); const a = b.geometry.attributes.color; if (abs((b.k0 ?? -1) - v) > 0.05) { b.k0 = v; for (let n = 0; n < a.count; n++) k.toArray(a.array, n * 3); a.needsUpdate = true; } }); p.ballant(i, { raideur: 130, amorti: 4 }); }
      const C0 = p.C, z = C0.z(0, 0.3);
      if (!p.f.habit) p.gC.add(p.piece(geo.boite(0.16), '#2B6F7A', { p: [0, 0.32, z - 0.015], s: [0.44, 0.22, 0.08] }), p.piece(geo.boule(14), '#FF8A3D', { p: [-0.12, 0.32, z + 0.03], s: [0.05, 0.05, 0.03] }), p.piece(geo.boite(0.3), '#9ED8DA', { p: [0.09, 0.35, z + 0.03], s: [0.14, 0.03, 0.02] }), p.piece(geo.boite(0.3), '#9ED8DA', { p: [0.09, 0.29, z + 0.03], s: [0.14, 0.03, 0.02] }), p.piece(geo.cyl(1, 1, 16), '#7E8FA6', { p: [0.26, 0.54, C0.z(0.26, 0.54)], r: [PI / 2, 0, 0], s: [0.035, 0.03, 0.035] }));
    },
  },
  grenouille: {
    matiere: 'mouille', fond: '#7ADD9E', tete: { A: 0.71, H: 0.84, D: 0.88, m: 2.2, n: 2.05, k: -0.14, bosses: [{ x: 0.36, y: 0.7, z: 0.14, rx: 0.225, ry: 0.235, rz: 0.24, c: '#7ADD9E' }, { x: -0.36, y: 0.7, z: 0.14, rx: 0.225, ry: 0.235, rz: 0.24, c: '#7ADD9E' }] }, tronc: TRONC, pivot: 0.66, cou: 0.68, jambe: 0.2, w: 0.62, haut: 0.94,
    peindreC(t) { t.ovale(0, 0.38, 0.26, 0.28, '#C2F8D2'); },
    yeux: [[0.36, 0.89, 0.1, 0.14]], bouche: { y: 0.47, l: 0.86, style: 'large' },
    bras: BRAS, pattes: { pied: '#66CC8C' }, chapeau: { r: 0.44, z: -0.12, incl: -0.16, bas: 0.02 },
    batir(p) { narines(p, 0.66, 0.05, '#2E8C5A', 0.018); p.gorge = p.piece(geo.boule(20), '#B4F2C8', { p: [0, 0.1, 0.42], s: 0.01 }, 'corps'); p.gorge.userData.libre = true; p.tete.add(p.gorge); p.anime((t, dt, q) => { const g = p.gorge; const v = 0.02 + 0.24 * max(0, q.ai); g.scale.set(v, v * 0.85, v * 0.8); }); },
  },
  fantome: {
    matiere: 'voile', fond: '#E4DEFB', tete: { A: 0.6, H: 1.5, D: 0.86, m: 3, n: 2, prof: (t) => 1 + 0.2 * pas((-t - 0.1) / 0.9), bas: (x, z) => { const u = Math.atan2(z, x), r = pas((Math.hypot(x, z) - 0.12) / 0.4); return 0.17 + r * (0.075 * C(u * 6) + 0.03 * S(u)); } }, cou: 0.36, jambe: 0.32, pattes: null,
    peindreT(t) { t.fondu(0, 0.5, '#BFB2EF'); },
    yeux: [[0.24, 0.62, 0.105, 0.152]], bouche: { y: 0.49, l: 0.46, style: 'ouvert' }, joues: { x: 0.36, y: 0.52, l: 0.17, c: '#C9A8EC' },
    bras: { y: 0.46, l: 0.24, r: 0.145, r1: 0.11, rm: 0.115 }, chapeau: { r: 0.86, incl: -0.05 },
  },
  dragon: {
    matiere: 'cuir', fond: '#D22D5D', tete: { ...TETE, A: 0.66, H: 1.0, bosses: [{ x: 0, y: 0.32, z: 0.3, rx: 0.34, ry: 0.2, rz: 0.33, c: '#D22D5D' }] }, tronc: TRONC, pivot: 0.68, cou: 0.7, jambe: 0.22,
    peindreC(t) { t.ovale(0, 0.38, 0.26, 0.31, '#F77F86'); },
    yeux: [[0.31, 0.56, 0.1, 0.145]], bouche: { y: 0.27, l: 0.52, style: 'large' },
    bras: BRAS, chapeau: { r: 0.6, incl: -0.1 },
    batir(p) {
      narines(p, 0.45, 0.075, '#7C1537', 0.026);
      oreilles(p, { x: 0.38, y: 0.9, rz: 0.35, ouvre: 0.25, souple: 160, faire: (g, s) => g.add(p.piece(fuseau([[0, -0.06, 0], [s * 0.07, 0.16, 0], [s * 0.02, 0.36, 0]], 0.095, 0.012, { seg: 14 }), '#EBC49B')) });
      if (!p.f.tete) p.tete.add(p.piece(geo.cone(16), '#EBC49B', { p: [0, 0.98, 0.16], r: [0.25, 0, 0], s: [0.07, 0.2, 0.07] }));
      const voile = (pts) => { const h = new THREE.Shape(); h.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) { const [x, y, cx, cy] = pts[i]; cx === undefined ? h.lineTo(x, y) : h.quadraticCurveTo(cx, cy, x, y); } h.closePath(); return h; };
      const nageoire = voile([[0, -0.17], [0.17, -0.17, 0.09, -0.21], [0.29, -0.04, 0.17, -0.06], [0.33, 0.14, 0.24, 0.05], [0.27, 0.27, 0.25, 0.2], [0, 0.17, 0.12, 0.17]]);
      p.paire((s) => { const g = p.groupe(p.tete, s * 0.6, 0.55, 0.0); g.add(p.piece(relief(nageoire, 0.03, 0.025), (x, y) => (abs(y - 0.02) < 0.05 && x < 0.2 ? '#A81D47' : '#F0647C'), { s: [s, 1, 1] }, 'corps')); p.ballant(g, { force: 0.6 }); });
      const aile = voile([[0, 0], [0.3, 0.38, 0.04, 0.34], [0.68, 0.4, 0.5, 0.46], [0.6, 0.12, 0.6, 0.26], [0.42, 0.02, 0.48, 0.12], [0.24, -0.1, 0.32, 0.03], [0.02, -0.16, 0.12, -0.04]]);
      p.ailes = p.paire((s) => { const g = p.groupe(p.gC, s * 0.16, 0.5, -0.3); g.add(p.piece(relief(aile, 0.035, 0.03), (x, y) => (y > 0.3 + 0.12 * x || abs(S(x * 13 + y * 5)) < 0.16 ? '#B8214C' : '#F0647C'), { s: [s, 1, 1] }, 'corps')); p.anime((t, dt, q) => { g.rotation.y = -s * (0.25 + 0.7 * q.ai * S(t * 24) + 0.12 * S(t * 2.4)); }); return g; });
      queue(p, [[0, 0, 0.05], [0.26, -0.14, -0.2], [0.58, -0.14, -0.26], [0.84, 0.08, -0.2]], 0.16, 0.02, '#D22D5D');
      for (let i = 0; i < 4; i++) p.dresser(p.piece(geo.cone(10), '#EBC49B', { s: [0.05, 0.12, 0.05] }), p.C, 0, 0.2 + i * 0.15, 0.03, p.gC);
    },
  },
  pieuvre: {
    matiere: 'mouille', fond: '#FF7FB2', tete: { A: 0.6, H: 1.3, D: 0.9, m: 2.3, n: 2, prof: (t) => 1 - 0.2 * Math.exp(-(((t + 0.45) / 0.42) ** 2)) }, cou: 0.33, jambe: 0.2, pattes: null,
    yeux: [[0.25, 0.56, 0.1, 0.145]], bouche: { y: 0.42, l: 0.46, style: 'ouvert' }, joues: { x: 0.36, y: 0.44, l: 0.17, c: '#F2508C' },
    bras: { y: 0.3, l: 0.5, r: 0.13, r1: (s) => 0.13 - 0.05 * s, z: 0.04, batirMain(p, g, s, br) { p.chair.boule(g, '#FF7FB2', { s: 0.088, br, k: 0.04 }); for (let i = 0; i < 3; i++) g.add(p.piece(geo.boule(10), '#E24C86', { p: [-0.065, 0.05 + i * 0.1, 0.03], s: [0.028, 0.034, 0.034], ombre: false })); } },
    chapeau: { r: 0.8, incl: -0.05 },
    batir(p) {
      p.tentacules = Array.from({ length: 7 }, (_, i) => {
        const a = -PI * 0.5 + ((i + 0.5) / 7) * PI * 2, g = p.groupe(p.corps, 0, 0.14, 0), r = p.groupe(g); g.rotation.y = a;
        const os = chaine(p, r, [[0.12, 0.06, 0], [0.4, -0.18, 0], [0.62, -0.24, 0], [0.82, -0.1, 0], [0.8, 0.06, 0]], 0.2, 0.06, '#FF7FB2', { milieu: 0.17, n: 4, k: 0.12 });
        for (let q = 0; q < 3; q++) os[3].add(p.piece(geo.boule(8), '#E24C86', { p: [-0.02 - q * 0.05, -0.03 - q * 0.07, 0.075 + q * 0.012], s: [0.034, 0.034, 0.02], ombre: false }));
        p.anime((t, dt, q) => { r.rotation.z = 0.1 * S(t * 2.6 + i * 1.7) + 0.32 * q.qu * S(t * 9 + i * 1.3); r.rotation.y = 0.12 * S(t * 1.9 + i); for (let n = 1; n < 4; n++) os[n].rotation.z = 0.16 * S(t * 2.6 + i * 1.7 - n * 0.9) + 0.25 * q.qu * S(t * 9 + i * 1.3 - n * 0.8); }); return r;
      });
    },
  },
  pingouin: {
    matiere: 'velours', fond: '#25335E', tete: { A: 0.62, H: 1.44, D: 0.86, m: 2.5, n: 2, k: -0.13 }, cou: 0.47, jambe: 0.1,
    peindreT(t) { t.forme([[0, 0.98], [0.1, 1.12], [0.27, 1.16], [0.41, 1.04], [0.42, 0.86], [0.36, 0.74], [0.47, 0.5], [0.44, 0.22], [0.24, 0.08], [0, 0.05], [-0.24, 0.08], [-0.44, 0.22], [-0.47, 0.5], [-0.36, 0.74], [-0.42, 0.86], [-0.41, 1.04], [-0.27, 1.16], [-0.1, 1.12]], '#FDFBFF'); },
    yeux: [[0.24, 0.665, 0.095, 0.14]], paupiere: '#D8DCEF', bouche: { bec: true, y: 0.55 },
    bras: { y: 0.5, l: 0.4, r: 0.15, r1: 0.11, plat: 0.42, rm: 0.11 }, pattes: { r: 0.1, c: '#F7931E', x: 0.24, z: 0.08, batir: pieds('#FF9F2E', 3, 0.16) }, chapeau: { r: 0.84, incl: -0.05 },
    batir(p) { bec(p, 0.59, 0.125, 0.17, 0.24, '#FF9F2E', '#E0790B'); p.queueP = queue(p, [[0, 0.05, 0.02], [0, -0.02, -0.14], [0, 0.03, -0.26]], 0.13, 0.03, '#25335E', { y: 0.12 }); },
  },
  axolotl: {
    matiere: 'mouille', fond: '#FF928A', tete: { A: 0.67, H: 0.93, D: 0.84, m: 2.2, n: 2.02 }, tronc: { ...TRONC, A: 0.38 }, pivot: 0.66, cou: 0.7, jambe: 0.2,
    peindreC(t) { t.ovale(0, 0.38, 0.22, 0.27, '#FFC0B4'); },
    yeux: [[0.31, 0.53, 0.098, 0.135]], bouche: { y: 0.37, l: 0.6, style: 'ravi' }, joues: { x: 0.47, y: 0.38, l: 0.18, c: '#F2566B' },
    bras: { ...BRAS, r: 0.11, r1: 0.105, rm: 0.115 }, chapeau: { r: 0.72, incl: -0.05 },
    batir(p) {
      p.branchies = p.paire((s) => [0.95, 0.3, -0.35].map((a, i) => {
        const g = p.groupe(p.tete, s * 0.58, 0.56 - i * 0.13, -0.05), r = p.groupe(g); g.rotation.z = s * a; const l = [0.44, 0.42, 0.34][i];
        p.chair.tube(r, [[-s * 0.06, 0, 0], [s * l * 0.5, 0.02, 0], [s * l, 0.06, 0]], 0.085, 0.034, '#F0566A', { br: p.chair.branche(), k: 0.08, seg: 5 });
        for (let k = 0; k < 4; k++) for (const h of [-1, 1]) { const x = l * (0.32 + k * 0.2), q = 0.15 - k * 0.022; r.add(p.piece(geo.boule(10), k % 2 ? '#E8455A' : '#F0566A', { p: [s * x, 0.03 + h * q * 0.6, 0], s: [0.05, q * 0.62, 0.045], r: [0, 0, -s * h * 0.5] }, 'corps')); }
        p.ballant(r, { raideur: 70, amorti: 4, force: 0.7 }); p.anime((t, dt, q) => { r.rotation.y = s * (0.1 * S(t * 3 + i) + 0.4 * q.or * S(t * 16 + i)); g.rotation.z = s * (a + 0.1 * S(t * 2.1 + i * 1.2) + 0.25 * q.or); }); return r;
      }));
      queue(p, [[0, 0, 0.05], [0.25, -0.1, -0.2], [0.58, -0.1, -0.26], [0.86, 0.1, -0.2]], 0.13, 0.02, '#FF928A', { milieu: 0.12 });
    },
  },
  monstre: {
    matiere: 'laine', fond: '#7A4394', tete: { A: 0.68, H: 1.26, D: 0.88, m: 2.15, n: 2, k: -0.02 }, cou: 0.3, jambe: 0.16,
    yeux: [[0.22, 0.7, 0.108, 0.148]], paupiere: '#7A4394', bouche: { y: 0.53, l: 0.82, style: 'ravi' },
    bras: { y: 0.52, l: 0.42, r: 0.14, r1: 0.15, batirMain(p, g, s, br) { p.chair.boule(g, '#6A3585', { p: [0, -0.02, 0], s: 0.155, br, k: 0.06, poil: 0.35 }); griffes(p, g, 0.15, '#F4E9FF', 0.034); } },
    pattes: { r: 0.17, c: '#5F2E78', pied: '#6A3585' }, chapeau: { r: 0.7, incl: -0.06, bas: 0.03 },
    batir(p) {
      p.paire((s) => p.tete.add(p.piece(fuseau([[s * 0.3, 1.08, 0], [s * 0.46, 1.24, 0], [s * 0.42, 1.42, 0.04]], 0.085, 0.014, { seg: 14 }), (x, y) => (S(y * 46) > 0.5 ? '#D9C2EA' : '#F4E9FF'))));
      queue(p, [[0, 0, 0.05], [0.2, -0.05, -0.16], [0.42, 0.1, -0.2]], 0.12, 0.08, '#6A3585', { y: 0.16, boule: { c: '#8850A4', r: 0.12 } });
    },
    peindreT(t) { t.fondu(0, 0.5, '#5F2E78'); for (let i = 0; i < 9; i++) t.trait([[-1 + i * 0.22, 1.2], [-0.95 + i * 0.22, 0.9], [-1.02 + i * 0.22, 0.55]], 0.09, '#8850A4', { tour: true }); t.ovale(0, 0.8, 0.46, 0.4, '#9A66B8'); },
  },
  ours: {
    matiere: 'fourrure', fond: '#7E4C2C', tete: { ...TETE, H: 1.0, bosses: [{ x: 0, y: 0.32, z: 0.4, rx: 0.23, ry: 0.185, rz: 0.27, c: CREME }] }, tronc: { ...TRONC, A: 0.45 }, pivot: 0.68, cou: 0.7, jambe: 0.2,
    peindreC(t) { t.ovale(0, 0.38, 0.25, 0.28, '#99613C'); },
    yeux: [[0.31, 0.55, 0.095, 0.14]], bouche: { y: 0.28, l: 0.36, style: 'chat' },
    bras: BRAS, chapeau: { r: 0.6, incl: -0.08 },
    batir(p) {
      truffe(p, 0.43, 0.08);
      rondes(p, { x: 0.5, y: 0.86, r: 0.21, c: '#7E4C2C', dedans: '#C9A27C' });
      bosse(p, p.C, 0, 0.24, 0.04, 0.12, '#7E4C2C');
    },
  },
  lapin: {
    matiere: 'fourrure', fond: '#FDEBCB', tete: { ...TETE, H: 0.98, bosses: [{ x: 0, y: 0.31, z: 0.4, rx: 0.2, ry: 0.14, rz: 0.24, c: '#FFF6E4' }] }, tronc: TRONC, pivot: 0.68, cou: 0.7, jambe: 0.22,
    yeux: [[0.32, 0.53, 0.1, 0.148]], bouche: { y: 0.265, l: 0.36, style: 'chat' }, joues: { x: 0.44, y: 0.36, l: 0.18, c: '#F48BA6' },
    bras: BRAS, chapeau: { r: 0.46, incl: -0.05, z: 0.08 },
    batir(p) {
      truffe(p, 0.4, 0.05, '#F27A9E');
      oreilles(p, { x: 0.32, y: 0.92, z: -0.05, rz: 0.2, ouvre: 0.34, souple: 45, faire: (g) => pointue(p, g, { h: 0.8, r: 0.12, fin: 0.07, milieu: 0.19, c: '#FDEBCB', dedans: '#F88BBE', plat: 0.55 }) });
      bosse(p, p.C, 0, 0.24, 0.07, 0.15, '#FFFFFF');
    },
  },
  licorne: {
    matiere: 'velours', fond: '#FDEBCF', tete: { ...TETE, A: 0.65, H: 1.0, bosses: [{ x: 0, y: 0.27, z: 0.36, rx: 0.36, ry: 0.19, rz: 0.27, c: '#FFF5E2' }] }, tronc: TRONC, pivot: 0.68, cou: 0.7, jambe: 0.22,
    yeux: [[0.3, 0.54, 0.105, 0.155]], bouche: { y: 0.2, l: 0.36, style: 'sourire' }, joues: { x: 0.43, y: 0.36, l: 0.18, c: '#F48BB2' },
    bras: { ...BRAS, c: (s) => (s > 0.7 ? '#C6B0F0' : '#FDEBCF') }, pattes: { pied: '#C6B0F0' }, chapeau: { r: 0.5, z: -0.14, incl: -0.22 },
    batir(p) {
      narines(p, 0.33, 0.085, '#C79A78', 0.024);
      oreilles(p, { x: 0.4, y: 0.88, rz: 0.24, ouvre: 0.3, faire: (g) => pointue(p, g, { h: 0.32, r: 0.13, c: '#FDEBCF', dedans: '#F88BBE' }) });
      const h = p.groupe(p.tete, 0, 0.9, 0.26); h.rotation.x = 0.32; h.add(p.piece(fuseau([[0, 0, 0], [0, 0.22, 0], [0, 0.46, 0]], 0.095, 0.012, { seg: 22, cotes: 16 }), (x, y) => (S(y * 62 + Math.atan2(x, 0.05) * 1.2) > 0.35 ? '#E39A12' : '#FFCB3D'), {}, 'metal')); p.corne = h;
      const M = [['#6ED6A2', -1], ['#CDBBF2', 1]], meche = (g, pts, r, c, mi = null) => g.add(p.piece(fuseau(pts, r, 0.02, { milieu: mi, seg: 20, cotes: 12 }), c, {}, 'corps'));
      p.criniere = M.map(([c, s]) => { const g = p.groupe(p.tete, s * 0.2, 0.86, -0.1); for (let i = 0; i < 4; i++) meche(g, [[0, 0.05, -i * 0.05], [s * (0.34 + i * 0.03), -0.05, -0.02 - i * 0.09], [s * (0.55 + i * 0.04), -0.4, 0.02 - i * 0.12], [s * (0.52 + i * 0.05), -0.76 - i * 0.05, 0.08 - i * 0.12], [s * (0.68 + i * 0.05), -0.88 - i * 0.04, 0.1 - i * 0.1], [s * (0.84 + i * 0.04), -0.74 - i * 0.05, 0.12 - i * 0.1]], 0.13, i % 2 ? c : new THREE.Color(c).multiplyScalar(0.9).getStyle(), 0.135); p.ballant(g, { raideur: 40, amorti: 3.2, force: 0.7 }); return g; });
      if (!p.f.tete) { const f = p.groupe(p.tete, 0, 0.9, 0.12); meche(f, [[0.06, 0.03, 0], [-0.2, 0.02, 0.24], [-0.42, -0.16, 0.36], [-0.5, -0.24, 0.34]], 0.11, '#6ED6A2', 0.12); meche(f, [[0.02, 0.03, 0], [0.2, 0.04, 0.24], [0.38, -0.12, 0.36], [0.34, -0.24, 0.4]], 0.1, '#CDBBF2', 0.11); p.ballant(f, { raideur: 80, amorti: 4, force: 0.4 }); }
      const D = p.groupe(p.tete, 0, 0.62, -0.5); for (let i = 0; i < 5; i++) D.add(p.piece(geo.boule(14), i % 2 ? '#6ED6A2' : '#CDBBF2', { p: [(i - 2) * 0.13, -0.1 * abs(i - 2) + 0.05, 0], s: [0.16, 0.42, 0.14] }, 'corps'));
      queue(p, [[0, 0, 0.05], [0.22, -0.02, -0.2], [0.48, 0, -0.26], [0.66, 0.2, -0.2], [0.84, 0.24, -0.16]], 0.07, 0.02, (x) => (x > 0.42 ? '#CDBBF2' : '#6ED6A2'), { milieu: 0.15 });
    },
  },
  alien: {
    matiere: 'mouille', fond: '#5CD699', tete: { A: 0.68, H: 1.0, D: 0.84, m: 2.2, n: 2, k: 0.06 }, tronc: { ...TRONC, A: 0.38 }, pivot: 0.68, cou: 0.7, jambe: 0.22, clinAlterne: true,
    yeux: [[0.33, 0.47, 0.17, 0.13, 0.42], [0, 0.72, 0.098, 0.14]], bouche: { y: 0.25, l: 0.42, style: 'ouvert' }, haut: 0.97,
    bras: BRAS, chapeau: { r: 0.6, incl: -0.12, z: -0.06, bas: 0.01 },
    batir(p) { oreilles(p, { x: 0.34, y: 0.93, rz: 0.35, ouvre: 0.3, souple: 60, faire: (g, s) => { const br = p.chair.branche(); p.chair.tube(g, [[0, -0.08, 0], [s * 0.02, 0.15, 0], [s * 0.07, 0.3, 0]], 0.06, 0.04, '#5CD699', { br, k: 0.12, seg: 5 }); p.chair.boule(g, '#8CF0BC', { p: [s * 0.09, 0.36, 0], s: 0.105, br, k: 0.05 }); } }); },
  },
  frites: {
    matiere: 'toile', fond: '#E5344E', tete: { A: 0.5, H: 1.05, D: 0.8, m: 10, n: 2.6, k: 0.17 }, cou: 0.16, jambe: 0.2, haut: 0.97, sousChapeau: { A: 0.36, H: 1.0, D: 0.8, m: 2.4, y0: 0.72, r: 0.94 },
    peindreT(t) { t.rayures(12, '#FFF0D4', 0.5); },
    yeux: [[0.19, 0.55, 0.1, 0.132]], paupiere: '#F6B9AE', bouche: { y: 0.4, l: 0.4, style: 'sourire' }, joues: { x: 0.31, y: 0.43, l: 0.14, c: '#FF7E93' },
    bras: { y: 0.36, l: 0.3, r: 0.105, r1: 0.1, rm: 0.11 }, pattes: { r: 0.12, x: 0.2 }, chapeau: { incl: -0.06 },
    batir(p) {
      const f = [[-0.36, 0.05, 0.3, 0.55], [-0.2, 0.18, 0.12, 0.7], [0, 0.2, 0.03, 0.78], [0.2, 0.16, -0.12, 0.72], [0.37, 0.04, -0.3, 0.56], [-0.28, -0.12, 0.22, 0.75], [-0.09, -0.06, 0.07, 0.86], [0.1, -0.12, -0.05, 0.92], [0.29, -0.13, -0.2, 0.76], [-0.13, 0.27, 0.05, 0.5], [0.12, 0.28, -0.06, 0.54], [0, -0.28, 0, 0.76]];
      p.frites = f.map(([x, z, a, h], i) => { const g = p.groupe(p.tete, x * 0.92, 0.94, z * 0.9), hh = p.f.tete ? min(h, 0.62) : h; g.rotation.z = a * (p.f.tete ? 0.7 : 1); g.rotation.x = z * 0.4; g.add(p.piece(geo.boite(0.14), (X, Y) => (Y > 0.42 ? '#FFE08A' : i % 2 ? '#FFC542' : '#F9B82F'), { p: [0, hh / 2 - 0.1, 0], s: [0.125, hh, 0.125], r: [0, 0.3 * (i % 3) - 0.3, 0] }, 'pate')); p.ballant(g, { raideur: 120, amorti: 5, force: 0.3 }); const y0 = g.position.y; p.anime((t, dt, q) => { g.position.y += (y0 + max(0, q.ai) * 0.3 * abs(S(t * 9 + i * 1.9)) - g.position.y) * min(1, dt * 18); }); return g; });
      p.tete.add(p.piece(p.T.anneau(1.0, 0.035, 0.0), '#FFF0D4'), p.piece(geo.cyl(1, 1, 24), '#A81F38', { p: [0, 0.97, 0], s: [0.5, 0.05, 0.4] }));
    },
  },
  nuage: {
    matiere: 'nuage', fond: '#DDF3FE', tete: { A: 0.66, H: 1.06, D: 0.76, m: 2.1, n: 2 }, cou: 0.28,
 jambe: 0.2, sansTete: false,
    yeux: [[0.21, 0.55, 0.095, 0.135]], bouche: { y: 0.4, l: 0.4, style: 'sourire' }, joues: { x: 0.36, y: 0.4, l: 0.2, c: '#F98CA0' },
    bras: { y: 0.42, l: 0.24, r: 0.125, r1: 0.11, rentre: -0.14, rm: 0.12 }, pattes: { r: 0.14, x: 0.26 }, chapeau: { r: 0.62, incl: -0.05 }, haut: 0.98, sousChapeau: { A: 0.42, H: 0.9, D: 0.9, m: 2.1, y0: 0.4, r: 0.95 },
    batir(p) { [[-0.62, 0.42, 0.3], [0.62, 0.42, 0.3], [-0.52, 0.72, 0.28], [0.52, 0.72, 0.28], [0.02, 0.98, 0.42, -0.04], [-0.33, 0.88, 0.27, -0.05], [0.36, 0.86, 0.27, -0.05], [-0.44, 0.17, 0.26], [0.44, 0.17, 0.26], [0, 0.13, 0.3], [0, 0.6, 0.5, -0.24], [-0.35, 0.5, 0.36, -0.3], [0.35, 0.5, 0.36, -0.3]].forEach(([x, y, r, z = 0], i) => { const g = p.groupe(p.tete, x, y, z); p.chair.boule(g, y < 0.25 ? '#B9E2F8' : '#DDF3FE', { s: [r, r, r * 0.92], k: 0.06 }); p.anime((t) => g.scale.setScalar(1 + 0.045 * S(t * 1.6 + i * 1.3))); }); },
  },
  requin: {
    matiere: 'mouille', fond: '#2F70E0', tete: { A: 0.6, H: 1.42, D: 0.88, m: 2.5, n: 2, k: -0.1 }, cou: 0.4, jambe: 0.14,
    peindreT(t) { t.forme([[0, 0.98], [0.2, 0.93], [0.34, 0.76], [0.43, 0.5], [0.4, 0.2], [0.22, 0.06], [0, 0.04], [-0.22, 0.06], [-0.4, 0.2], [-0.43, 0.5], [-0.34, 0.76], [-0.2, 0.93]], CREME); for (let i = 0; i < 3; i++) t.trait([[0.27 + i * 0.045, 0.8], [0.3 + i * 0.045, 0.73], [0.27 + i * 0.045, 0.66]], 0.055, '#1B3F92', { tour: true, miroir: true }); },
    yeux: [[0.28, 0.72, 0.09, 0.132]], bouche: { y: 0.57, l: 0.62, style: 'ravi' },
    bras: { y: 0.46, l: 0.4, r: 0.16, r1: (s) => 0.16 - 0.06 * s, plat: 0.42, batirMain(p, g, s, br) { p.chair.boule(g, '#2F70E0', { p: [0, -0.02, 0], s: [0.1, 0.13, 0.05], br, k: 0.04 }); } }, pattes: { r: 0.15, x: 0.24 }, chapeau: { r: 0.8, incl: -0.05 },
    batir(p) {
      const courbe = (l) => { const h = new THREE.Shape(); h.moveTo(...l[0]); for (const [x, y, cx, cy] of l.slice(1)) h.quadraticCurveTo(cx, cy, x, y); return h; };
      const nag = courbe([[0, -0.24], [0.42, 0.36, 0.06, 0.3], [0.4, -0.18, 0.26, 0.08], [0, -0.24, 0.2, -0.28]]), g = p.groupe(p.tete, 0, p.f.tete ? 0.82 : 1.06, -0.36); g.rotation.y = PI / 2; g.add(p.piece(relief(nag, 0.07, 0.045), '#2459BE', {}, 'corps')); p.ballant(g, { force: 0.2 });
      const cau = courbe([[-0.04, 0], [0.42, 0.42, 0.14, 0.12], [0.3, 0.04, 0.24, 0.2], [0.36, -0.3, 0.27, -0.12], [-0.04, 0, 0.12, -0.16]]);
      queue(p, [[0, 0, 0.05], [0.2, -0.05, -0.18], [0.44, 0, -0.26]], 0.15, 0.06, '#2F70E0', { y: 0.16, plus: (i, os) => os[3].add(p.piece(relief(cau, 0.05, 0.035), '#2459BE', { p: [-0.03, 0, 0], r: [0, 0.2, 0] }, 'corps')) });
      p.dents = p.paire((s) => [0.07, 0.17].map((x) => { const d = p.piece(geo.cone(8), BLANC, { p: [s * x, p.fy(0.603), p.T.z(s * x, p.fy(0.603)) + 0.012], r: [PI, 0, 0], s: [0.03, 0.07, 0.02], ombre: false }); d.userData.libre = true; p.tete.add(d); return d; })).flat();
      p.anime(() => { const v = ['repos', 'rire', 'parle', 'langue'].includes(p.levre) && p.f.visage !== 'vampire' && p.f.visage !== 'bandana'; for (const d of p.dents) d.visible = v; });
    },
  },
  paresseux: {
    matiere: 'fourrure', fond: '#CBB098', tete: { ...TETE, A: 0.7, H: 1.02 }, tronc: { ...TRONC, A: 0.46, H: 0.88 }, pivot: 0.7, cou: 0.69, jambe: 0.14,
    peindreT(t) { t.forme([[0, 0.72], [0.2, 0.78], [0.42, 0.7], [0.6, 0.46], [0.54, 0.22], [0.3, 0.06], [0, 0.03], [-0.3, 0.06], [-0.54, 0.22], [-0.6, 0.46], [-0.42, 0.7], [-0.2, 0.78]], '#F2E2CC'); t.forme([[0.12, 0.5], [0.24, 0.62], [0.44, 0.6], [0.62, 0.42], [0.6, 0.29], [0.42, 0.34], [0.24, 0.36]], '#8F6A52', { miroir: true }); },
    peindreC(t) { t.ovale(0, 0.42, 0.26, 0.3, '#EBD8C1'); },
    yeux: [[0.32, 0.49, 0.1, 0.13]], paupiere: '#7A563F', bouche: { y: 0.26, l: 0.56, style: 'mince' },
    bras: { y: 0.74, l: 0.5, r: 0.14, r1: 0.13, batirMain(p, g, s, br) { p.chair.boule(g, '#CBB098', { p: [0, -0.02, 0], s: 0.135, br, k: 0.05, poil: 0.7 }); for (let i = -1; i <= 1; i++) g.add(p.piece(fuseau([[i * 0.065, -0.1, 0.03], [i * 0.075, -0.19, 0.07], [i * 0.075, -0.25, 0.02]], 0.03, 0.012), '#6D4C38')); } },
    pattes: { r: 0.15, batir(p, g, s, br) { p.chair.boule(g, '#CBB098', { p: [0, 0, 0.05], s: [0.17, 0.1, 0.21], br, k: 0.06, poil: 0.6 }); for (let i = -1; i <= 1; i++) g.add(p.piece(geo.boule(8), '#6D4C38', { p: [i * 0.075, -0.03, 0.27], s: [0.03, 0.03, 0.075] })); } }, chapeau: { r: 0.88, incl: -0.05 },
    batir(p) { truffe(p, 0.4, 0.088); if (!p.f.tete) [[-0.05, 0.3], [0.07, -0.3], [0.01, 0.02]].forEach(([x, a]) => p.tete.add(p.piece(fuseau([[x, 0.93, 0.05], [x + a * 0.2, 1.05, 0.08], [x + a * 0.6, 1.1, 0.16]], 0.055, 0.012), '#B89A80', {}, 'corps'))); },
  },
  champignon: {
    matiere: 'pate', fond: '#FDEBC8', tete: { A: 0.48, H: 1.0, D: 0.92, m: 3, n: 2.1, k: -0.12 }, cou: 0.2, jambe: 0.18, haut: 0.74, sousChapeau: { A: 0.86, H: 1.62, D: 0.97, m: 2.15, y0: -0.06, r: 0.6 },
    yeux: [[0.2, 0.52, 0.095, 0.14]], bouche: { y: 0.37, l: 0.36, style: 'sourire' }, joues: { x: 0.31, y: 0.39, l: 0.15, c: '#F58A9A' },
    bras: { y: 0.42, l: 0.24, r: 0.105, r1: 0.1, rm: 0.108 }, pattes: { r: 0.125, x: 0.2 }, chapeau: { incl: -0.1 },
    batir(p) {
      const D = p.c.sousChapeau, V = new Volume(D), g = p.groupe(p.tete, 0, D.y0, 0), k = p.groupe(g); p.ombrelle = k;
      const m = new THREE.Mesh(V.peau(V.H * 0.5, V.H, 0, { nu: 56, nv: 20 }), p.toile('ombrelle', V, '#DB2B52', (t) => { [[0.05, 1.27, 0.15], [0.42, 1.34, 0.12], [-0.4, 1.3, 0.13], [0.72, 1.1, 0.13], [-0.78, 1.12, 0.14], [0.27, 1.0, 0.1], [-0.2, 0.96, 0.085], [1, 1.3, 0.14], [0.5, 0.96, 0.07], [-0.52, 1.0, 0.075]].forEach(([d, y, r]) => t.forme(Array.from({ length: 20 }, (_, i) => [d + (C((i / 20) * 6.283) * r * 1.05) / (PI * V.a(y)) * 1.0, y + S((i / 20) * 6.283) * r * 0.8]), '#FDEBC8', { tour: true, rond: false })); })); m.castShadow = true; k.add(m);
      k.add(p.piece(geo.boule(40), (x, y, z) => (S(Math.atan2(z, x) * 26) > 0.55 && x * x + z * z > 0.32 ? '#D9B48C' : '#F4DBB2'), { p: [0, V.H * 0.5, 0], s: [0.86, 0.1, 0.83] }), p.piece(V.anneau(V.H * 0.505, 0.045, -0.035), '#C5224A'));
      p.ballant(k, { raideur: 90, amorti: 3.6, force: 0.3 }); p.anime((t, dt, q) => { k.scale.y += (1 + 0.22 * q.ai - k.scale.y) * min(1, dt * 12); k.scale.x = k.scale.z = 1 - (k.scale.y - 1) * 0.5; });
    },
  },
  abeille: {
    matiere: 'fourrure', fond: '#FDC62A', tete: { A: 0.58, H: 0.9, D: 0.92, m: 2.15, n: 2 }, tronc: { A: 0.42, H: 0.78, D: 0.9, m: 2.2, k: 0.04 }, pivot: 0.62, cou: 0.64, jambe: 0.5, pattes: null,
    peindreC(t) { t.bande(0, 0.9, '#252A52'); t.bande(0.46, 0.57, '#FDC62A').bande(0.24, 0.36, '#FDC62A').bande(0.06, 0.15, '#FDC62A'); },
    yeux: [[0.25, 0.53, 0.092, 0.135]], bouche: { y: 0.35, l: 0.4, style: 'sourire' }, joues: { x: 0.36, y: 0.38, l: 0.17, c: '#F7825E' },
    bras: { y: 0.76, l: 0.26, r: 0.085, r1: 0.08, c: '#252A52', rm: 0.09 }, chapeau: { r: 0.7, incl: -0.05 },
    batir(p) {
      oreilles(p, { x: 0.2, y: 0.95, rz: 0.4, ouvre: 0.3, souple: 50, faire: (g, s) => g.add(p.piece(fuseau([[0, -0.05, 0], [s * 0.01, 0.15, 0.02], [s * 0.12, 0.28, 0.04]], 0.024, 0.02), MARINE), p.piece(geo.boule(14), MARINE, { p: [s * 0.14, 0.31, 0.04], s: 0.066 })) });
      p.gC.add(p.piece(geo.cone(14), MARINE, { p: [0, -0.05, 0], r: [PI, 0, 0], s: [0.07, 0.17, 0.07] }));
      p.ailes = p.paire((s) => { const g = p.groupe(p.gC, s * 0.14, 0.56, -0.3); g.add(p.piece(geo.boule(20), '#DCD6FF', { p: [s * 0.45, 0.17, -0.04], s: [0.44, 0.225, 0.03], r: [0, 0, s * 0.35] }), p.piece(geo.boule(18), '#CFC7FB', { p: [s * 0.36, -0.13, -0.06], s: [0.3, 0.17, 0.03], r: [0, 0, -s * 0.35] })); p.anime((t, dt, q) => { g.rotation.y = s * (0.35 + (0.28 + 0.3 * q.ai) * S(t * 46)); }); return g; });
    },
  },
  yeti: {
    matiere: 'laine', fond: '#FDF1D9', tete: { ...TETE, A: 0.64, H: 1.0 }, tronc: { ...TRONC, A: 0.48, H: 0.9 }, pivot: 0.72, cou: 0.68, jambe: 0.18,
    peindreT(t) { t.forme([[0, 0.72], [0.2, 0.77], [0.38, 0.68], [0.43, 0.48], [0.4, 0.28], [0.22, 0.2], [0, 0.18], [-0.22, 0.2], [-0.4, 0.28], [-0.43, 0.48], [-0.38, 0.68], [-0.2, 0.77]], '#A4CCEC'); },
    peindreC(t) { t.ovale(0, 0.4, 0.27, 0.28, '#A4CCEC'); },
    yeux: [[0.24, 0.52, 0.095, 0.138]], paupiere: '#7FB0D8', bouche: { y: 0.32, l: 0.52, style: 'mince' },
    bras: { y: 0.74, l: 0.44, r: 0.16, r1: 0.16, batirMain(p, g, s, br) { p.chair.boule(g, '#8FBFE4', { p: [0, -0.08, 0.02], s: [0.14, 0.15, 0.13], br, k: 0.05, poil: 0 }); } },
    pattes: { r: 0.19, batir: pieds('#8FBFE4', 3, 0.19, false) }, chapeau: { r: 0.62, incl: -0.08, bas: 0.02 },
    batir(p) {
      p.nez.add(p.piece(geo.boule(14), '#7FB0D8', { p: [0, p.fy(0.43), p.T.z(0, p.fy(0.43))], s: [0.05, 0.035, 0.03] }));
      oreilles(p, { x: 0.45, y: 0.84, rz: 0.5, ouvre: 0.25, souple: 200, faire: (g, s) => g.add(p.piece(fuseau([[0, -0.05, 0], [s * 0.05, 0.14, 0], [s * -0.03, 0.33, 0]], 0.09, 0.012, { seg: 16 }), (x, y) => (S(y * 50) > 0.6 ? '#B89468' : '#D9B98B'))) });
    },
  },
  cactus: {
    matiere: 'feuille', fond: '#4FBC8A', tete: { A: 0.46, H: 1.5, D: 0.94, m: 3, n: 2 }, cou: 0.3, jambe: 0.2,
    peindreT(t) { for (let i = 0; i < 10; i++) t.trait([[-0.9 + i * 0.2, 0.06], [-0.9 + i * 0.2, 0.75], [-0.9 + i * 0.2, 1.44]], 0.05, '#36996C', { tour: true, rond: false }); },
    yeux: [[0.2, 0.62, 0.1, 0.148]], bouche: { y: 0.48, l: 0.4, style: 'ouvert' },
    bras: { y: 0.42, l: 0.52, r: 0.125, r1: 0.13, rm: 0.128, rentre: 0.1 }, pattes: { r: 0.17, x: 0.21 }, chapeau: { r: 0.88, incl: -0.05 },
    batir(p) {
      for (let i = 0; i < 60; i++) { const u = ((i % 10) + 0.5) / 10 + 0.05, y = 0.2 + Math.floor(i / 10) * 0.215 + (i % 2) * 0.1; if (abs(u - 0.5) < 0.17 && y > 0.52 && y < 1.2) continue; if (p.f.tete && y > 1.1) continue; p.dresser(p.piece(geo.cone(5), MARINE, { s: [0.012, 0.085, 0.012], ombre: false }), p.T, u, y, 0.03); }
      for (const b of p.bras) for (let i = 0; i < 6; i++) { const a = i * 2.4, y = 0.02 - (i % 3) * 0.05; b.main.add(p.piece(geo.cone(5), MARINE, { p: [C(a) * 0.14, y, S(a) * 0.14], r: [S(a) * 1.5, 0, -C(a) * 1.5], s: [0.011, 0.075, 0.011], ombre: false })); }
      const g = p.groupe(p.tete, 0.34, p.f.tete ? 1.12 : 1.38, 0.16), f = p.groupe(g); g.rotation.set(0.35, 0, -0.6); for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; f.add(p.piece(geo.boule(14), i % 2 ? '#F06AB5' : '#F585C4', { p: [C(a) * 0.12, S(a) * 0.12, 0.03], s: [0.095, 0.075, 0.035], r: [0, 0, a] })); } f.add(p.piece(geo.boule(14), '#FFD54A', { p: [0, 0, 0.055], s: [0.06, 0.06, 0.04] })); p.fleur = f; p.anime((t, dt, q) => { const v = 1 + 0.55 * q.ai; f.scale.x += (v - f.scale.x) * min(1, dt * 9); f.scale.y = f.scale.z = f.scale.x; f.rotation.z += dt * (0.2 + 5 * max(0, q.ai)); });
    },
  },
  gaufre: {
    matiere: 'pate', fond: '#F9A13C', tete: { A: 0.66, H: 1.26, D: 0.4, m: 4.6, n: 3.6 }, cou: 0.13, jambe: 0.2, sansTete: true, sousChapeau: { A: 0.4, H: 0.9, D: 0.7, m: 2.4, y0: 0.62, r: 0.9 },
    yeux: [[0.23, 0.58, 0.098, 0.142]], bouche: { y: 0.45, l: 0.4, style: 'sourire' }, joues: { x: 0.38, y: 0.46, l: 0.16, c: '#F26A4B' },
    bras: { y: 0.4, l: 0.3, r: 0.115, r1: 0.11, rm: 0.118 }, pattes: { r: 0.13, x: 0.26 }, chapeau: { incl: -0.06 },
    batir(p) {
      p.chair.volume(p.groupe(p.tete, 0, 0.05, 0), new Volume({ A: 0.6, H: 1.14, D: 0.24, m: 4.6, n: 3.6 }), '#F9A13C');
      const V = p.T, pas_ = 0.236, bordX = 0.52, creux = (x, y) => { // profondeur d'alvéole en un point de face
        if (abs(x) > bordX || abs(y - 0.63) > bordX) return 0; const face = pas((0.43 - abs(x)) / 0.04) * pas((0.235 - abs(y - 0.655)) / 0.04), c = (q) => abs((((q / pas_ + 100.5) % 1) + 1) % 1 - 0.5) * 2;
        return pas((0.72 - c(x)) / 0.2) * pas((0.72 - c(y - 0.63)) / 0.2) * (1 - face);
      };
      const nu = p.hd ? 220 : 110, nv = p.hd ? 90 : 50, g = V.peau(0, V.H, (u, v, y) => { const q = V.P(u, y); return abs(q.z) > V.a(y) * V.D * 0.55 ? -0.085 * creux(q.x, y) : 0; }, { nu, nv }), q = g.attributes.position, cr = [], uv = g.attributes.uv;
      for (let i = 0; i < q.count; i++) { const y = V.yDe(uv.getY(i) * PI - PI / 2), b = V.P(uv.getX(i), y); cr.push(abs(b.z) > V.a(y) * V.D * 0.55 ? creux(b.x, y) : 0); }
      let i = 0; const m = p.piece(g, () => { const c = cr[i++]; return c > 0.6 ? '#DB7A1C' : c > 0.2 ? '#EC8E2B' : '#F9A13C'; }, {}, 'corps'); p.tete.add(m);
      const z = (x, y) => V.zNu(x, y) - 0.05; for (const [x, y] of [[-0.236, 1.1], [0.236, 1.1], [-0.472, 0.394], [0.236, 0.16], [-0.236, 0.16], [0.472, 0.63]]) p.tete.add(p.piece(geo.boite(0.24), '#FFF8EC', { p: [x, y, z(x, y)], s: [0.1, 0.09, 0.08], r: [0, 0, x * 3] })); // sucre perlé
    },
  },
  tortue: {
    matiere: 'cuir', fond: '#66D1A1', tete: { A: 0.62, H: 0.88, D: 0.92, m: 2.2, n: 2 }, tronc: { A: 0.45, H: 0.8, D: 0.8, m: 2.5 }, pivot: 0.68, cou: 0.7, jambe: 0.18, bouge: 1,
    peindreC(t) { t.bande(0, 0.8, '#36C3BF'); t.trait([[0, 0.02], [0, 0.78]], 0.05, '#23898F', { rond: false }); for (const y of [0.24, 0.5]) t.trait([[-0.42, y], [0, y - 0.02], [0.42, y]], 0.05, '#23898F'); },
    yeux: [[0.28, 0.52, 0.1, 0.148]], bouche: { y: 0.33, l: 0.5, style: 'mince' },
    bras: { ...BRAS, r: 0.12, r1: 0.12 }, pattes: { r: 0.15 }, chapeau: { r: 0.86, incl: -0.05 },
    batir(p) {
      const g = p.groupe(p.gC, 0, 0.42, -0.16); g.rotation.x = -PI / 2; p.coquille = g;
      g.add(p.piece(geo.dome(36), (x, y, z) => { const a = Math.atan2(z, x), r = Math.hypot(x, z); return abs(r - 0.52) < 0.045 || (r > 0.52 && abs(S(a * 3)) < 0.16) ? '#1C6F7A' : '#2FA3AB'; }, { s: [0.63, 0.46, 0.55] }), p.piece(geo.cyl(1, 1, 36), '#1C6F7A', { p: [0, 0.0, 0], s: [0.6, 0.05, 0.52] }), p.piece(geo.tore(0.13), '#5FD2C8', { r: [PI / 2, 0, 0], s: [0.6, 0.52, 0.8] }));
      queue(p, [[0, 0.02, -0.2], [0, -0.1, -0.35], [0.05, -0.14, -0.5]], 0.07, 0.015, '#66D1A1', { y: 0.1 });
      p.anime((t, dt, q) => { const v = q.ai; p.tete.position.y += (p.c.pivot - 0.52 * v - p.tete.position.y) * min(1, dt * 16); });
    },
  },
  koala: {
    matiere: 'fourrure', fond: '#9BA3B8', tete: { A: 0.66, H: 0.9, D: 0.84, m: 2.5, n: 2.1 }, tronc: { ...TRONC, A: 0.44 }, pivot: 0.68, cou: 0.7, jambe: 0.2,
    peindreC(t) { t.ovale(0, 0.4, 0.25, 0.28, '#CBD1E2'); },
    yeux: [[0.29, 0.49, 0.082, 0.118]], bouche: { y: 0.21, l: 0.42, style: 'chat' },
    bras: BRAS, chapeau: { r: 0.72, incl: -0.06 },
    batir(p) {
      p.nez.add(p.piece(geo.boule(24), NEZ, { p: [0, p.fy(0.42), p.T.z(0, p.fy(0.42)) + 0.02], s: [0.11, 0.165, 0.09] }), p.piece(geo.boule(10), '#6C77A8', { p: [-0.035, p.fy(0.5), p.T.z(0, p.fy(0.5)) + 0.088], s: [0.022, 0.04, 0.012], ombre: false }));
      rondes(p, { x: 0.58, y: 0.76, rz: 0.7, r: 0.31, c: '#9BA3B8', dedans: '#FBE9D2', plat: 0.5, h: 0.14, ouvre: 0.1 });
    },
  },
  cochon: {
    matiere: 'velours', fond: '#FF9EC4', tete: { ...TETE, A: 0.68, H: 0.98, bosses: [{ x: 0, y: 0.42, z: 0.44, rx: 0.205, ry: 0.155, rz: 0.24, c: '#F779A6' }] }, tronc: { ...TRONC, A: 0.45 }, pivot: 0.68, cou: 0.7, jambe: 0.2,
    yeux: [[0.32, 0.57, 0.098, 0.145]], bouche: { y: 0.205, l: 0.4, style: 'sourire' }, joues: { x: 0.45, y: 0.37, l: 0.18, c: '#F25F8E' },
    bras: { ...BRAS, batirMain(p, g, c, br) { p.paire((s) => p.chair.boule(g, '#B4586F', { p: [s * 0.055, -0.05, 0], s: [0.07, 0.105, 0.105], r: [0, 0, s * 0.2], br, k: 0.025, poil: 0 })); } }, pattes: { batir(p, g, c, br) { p.paire((s) => p.chair.boule(g, '#B4586F', { p: [s * 0.08, -0.01, 0.07], s: [0.095, 0.1, 0.18], br, k: 0.025, poil: 0 })); } }, chapeau: { r: 0.62, incl: -0.08 },
    batir(p) {
      p.paire((s) => p.nez.add(p.piece(geo.boule(12), '#A83A62', { p: [s * 0.065, p.fy(0.437), p.T.z(s * 0.065, p.fy(0.437)) - 0.002], s: [0.026, 0.046, 0.018], ombre: false })));
      oreilles(p, { x: 0.46, y: 0.86, rz: 0.6, ouvre: 0.25, faire: (g, s) => { const i = p.groupe(g); i.rotation.x = 0.75; pointue(p, i, { h: 0.34, r: 0.21, c: '#FF9EC4', dedans: '#F779A6', courbe: s * 0.22 }); } });

      const g = p.groupe(p.gC, 0, 0.26, -0.36), l = Array.from({ length: 14 }, (_, i) => [C(i * 0.9) * 0.075, S(i * 0.9) * 0.075, -i * 0.022]); g.add(p.piece(fuseau(l, 0.035, 0.02, { seg: 40, cotes: 8 }), '#F779A6', {}, 'corps')); p.anime((t, dt, q) => { g.rotation.z = 0.3 * S(t * 3) + q.qu * S(t * 22); });
    },
  },
  // ================= nouveaux venus, dans le même style =================
  chou: {
    matiere: 'feuille', fond: '#8FD062', tete: { A: 0.56, H: 1.02, D: 0.96, m: 2.05, n: 2 }, cou: 0.17, jambe: 0.2, haut: 0.97,
    peindreT(t) { t.fondu(0, 0.45, '#5FA83F'); for (const x of [-0.62, -0.3, 0.3, 0.62, 0.95]) t.trait([[x * 0.4, 0.98], [x * 0.8, 0.7], [x, 0.4]], 0.035, '#B9E68C', { tour: true }); },
    yeux: [[0.2, 0.55, 0.1, 0.145]], paupiere: '#76B84C', bouche: { y: 0.39, l: 0.36, style: 'sourire' }, joues: { x: 0.33, y: 0.41, l: 0.15, c: '#F58A6A' },
    bras: { y: 0.4, l: 0.26, r: 0.095, r1: 0.09, rm: 0.105, c: '#7CC257' }, pattes: { r: 0.115, x: 0.2, c: '#D9F0B4' }, chapeau: { r: 0.72, incl: -0.05 },
    batir(p) {
      // feuilles enroulées, chacune une coque qui s'écarte du cœur ; elles s'ouvrent avec le canal « ai »
      const V = p.T, coque = (u0, w, y0, y1, off, c) => {
        const N = 20, M = 12, pos = [], idx = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const s = (i / N) * 2 - 1, t = j / M, l = S(PI * (0.14 + 0.8 * t)) ** 0.55, bord = t ** 3; const q = V.P(u0 + s * w * l, y0 + (y1 - y0) * t * (1 - 0.1 * s * s), off + 0.09 * bord + 0.02 * S(s * 9) * bord); pos.push(q.x, q.y, q.z); if (i < N && j < M) { const k = i * (M + 1) + j; idx.push(k, k + M + 1, k + 1, k + 1, k + M + 1, k + M + 2); } }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx); g.computeVertexNormals();
        const b = p.groupe(p.tete, 0, 0.08, 0), m = p.piece(g, c, { p: [0, -0.08, 0] }, 'feuille'); b.add(m); const a = (u0 - 0.5) * PI * 2, ax = V3(C(a), 0, S(a) * -1); let v = 0;
        b.add(p.piece(fuseau(Array.from({ length: 7 }, (_, i) => { const q = V.P(u0, y0 + (y1 - y0) * (i / 6) * 0.94, off + 0.012 + 0.09 * (i / 6) ** 3); return [q.x, q.y - 0.08, q.z]; }), 0.022, 0.008, { cotes: 6 }), '#D9F0B4', { ombre: false }));
        p.anime((t, dt, q) => { v += (max(0, q.ai) * 0.5 - v) * min(1, dt * 10); b.quaternion.setFromAxisAngle(ax, v + 0.015 * S(t * 2 + u0 * 9)); });
      };
      coque(0.24, 0.17, 0.02, 0.86, 0.02, '#6DB648'); coque(0.76, 0.17, 0.02, 0.9, 0.025, '#64AC41'); coque(0.0, 0.2, 0.02, 0.98, 0.035, '#5FA83F'); coque(0.5, 0.16, 0.0, 0.33, 0.03, '#76BE50'); coque(0.36, 0.11, 0.0, 0.42, 0.045, '#5FA83F'); coque(0.64, 0.11, 0.0, 0.4, 0.045, '#6DB648');
      if (!p.f.tete) { const g = p.groupe(p.tete, 0, V.H - 0.03, 0); for (const [a, l, c] of [[0.5, 0.26, '#A4DB77'], [2.7, 0.22, '#B9E68C'], [4.6, 0.2, '#8FD062']]) g.add(p.piece(fuseau([[0, -0.04, 0], [C(a) * l * 0.35, l * 0.55, S(a) * l * 0.35], [C(a) * l * 1.1, l * 0.75, S(a) * l * 1.1], [C(a) * l * 1.35, l * 0.45, S(a) * l * 1.35]], 0.05, 0.012, { milieu: 0.085, seg: 16, cotes: 12 }), c, { s: [1, 1, 1] })); p.ballant(g, { force: 0.4 }); }
      p.tete.add(p.piece(geo.cyl(1, 0.9, 20), '#E8F5CF', { p: [0, 0.0, 0], s: [0.17, 0.1, 0.17] }));
    },
  },
  moule: {
    matiere: 'mouille', fond: '#2F3A78', sansTete: true, tete: { A: 0.7, H: 0.98, D: 0.84, m: 2.15, n: 2.2, bosses: [{ x: 0.27, y: 0.74, z: 0.3, rx: 0.2, ry: 0.21, rz: 0.26, c: '#FF9F55' }, { x: -0.27, y: 0.74, z: 0.3, rx: 0.2, ry: 0.21, rz: 0.26, c: '#FF9F55' }] }, cou: 0.2, jambe: 0.24, haut: 1,
    yeux: [[0.27, 0.77, 0.092, 0.13]], paupiere: '#F0843A', bouche: { bec: true, y: 0.44 },
    bras: { y: 0.3, l: 0.32, r: 0.1, r1: 0.095, rm: 0.11, c: '#FF9F55', rentre: 0.02 }, pattes: { r: 0.115, x: 0.24, c: '#FF9F55' }, chapeau: { r: 0.62, z: -0.14, incl: -0.16 },
    batir(p) {
      const V = p.T, H = V.H, yc = 0.44, stries = (t) => { for (let i = 0; i < 9; i++) { const k = i / 9, y = yc + 0.05 + (H - yc) * k ** 1.1; t.bande(y, y + 0.02, i % 3 ? '#3A4690' : '#5260B4'); } for (let i = 0; i < 6; i++) { const y = yc - 0.05 - (yc * i) / 6; t.bande(y - 0.02, y, i % 3 ? '#3A4690' : '#5260B4'); } };

      const mat = p.toile('valve', V, '#2F3A78', stries), coque = (g) => { const m = new THREE.Mesh(g, mat); m.castShadow = true; return m; };
      p.tete.add(coque(V.peau(yc + 0.02, H, 0, { nu: 56, nv: 20 })), p.piece(V.anneau(yc + 0.02, 0.035, -0.02), '#8D9BE6'));
      p.tete.add(p.piece(geo.boule(28), (x, y, z) => (z > 0.2 && y < 0 ? '#E8743A' : '#FF9F55'), { p: [0, yc, -0.02], s: [0.62, 0.2, 0.5] }));
      p.valve = p.groupe(p.tete, 0, yc, -V.A * V.D * 0.86); const b = p.groupe(p.valve, 0, -yc, V.A * V.D * 0.86); b.add(coque(V.peau(0, yc - 0.03, 0, { nu: 56, nv: 16 })), p.piece(V.anneau(yc - 0.03, 0.035, -0.02), '#8D9BE6'));
      const l = p.piece(geo.boule(18), '#E8605A', { p: [0, yc - 0.03, 0.27], s: [0.2, 0.05, 0.27], ombre: false }); b.add(l);
      p.bL = 0.6; let v = 0; p.anime((t, dt, q) => { const c = ({ rire: 0.34, oh: 0.26, parle: 0.12 + 0.16 * abs(S(t * 15)), langue: 0.24, grimace: 0.02 }[q.bouche] ?? 0.05) + 0.2 * max(0, q.ai) * abs(S(t * 13)); v += (c - v) * min(1, dt * 22); p.valve.rotation.x = v; });
      // algues accrochées à la charnière, un collier de perles déjà trop petit, et c'est tout
      for (let i = 0; i < 4; i++) { const g = p.groupe(p.tete, (i - 1.5) * 0.12, yc + 0.02, -V.A * V.D + 0.03); g.add(p.piece(fuseau([[0, 0, 0], [0.04 * (i - 1.5), -0.08, -0.12], [0.08 * (i - 1.5), -0.2, -0.14]], 0.022, 0.008, { cotes: 6 }), i % 2 ? '#2E8C5A' : '#48AE77')); p.ballant(g, { force: 0.8 }); }
    },
  },
  praline: {
    matiere: 'vernis', fond: '#A2603A', tete: { A: 0.58, H: 1.04, D: 0.94, m: 2.7, n: 2.3, k: -0.14 }, cou: 0.36, jambe: 0.2, haut: 0.98,
    peindreT(t) { t.fondu(0, 0.6, '#7A4326'); for (let i = 0; i < 6; i++) { const x = -0.95 + i * 0.33; t.trait([[x, 1.03], [x + 0.05, 0.93], [x + 0.18, 0.86], [x + 0.31, 0.93], [x + 0.36, 1.02]], 0.075, '#FFF0DA', { tour: true }); } },
    yeux: [[0.2, 0.6, 0.095, 0.138]], paupiere: '#7F4829', bouche: { y: 0.44, l: 0.38, style: 'mince' }, joues: { x: 0.33, y: 0.47, l: 0.14, c: '#F0785F' },
    bras: { y: 0.44, l: 0.32, r: 0.095, r1: 0.09, rm: 0.11, c: (s) => (s > 0.72 ? '#FFF6E6' : '#A2603A'), main: '#FFF6E6' }, pattes: { r: 0.11, x: 0.2, c: '#7A4326', pied: '#4F2A18' }, chapeau: { r: 0.74, incl: -0.05 },
    batir(p) {
      const V = p.T, N = 34, g = p.groupe(p.tete); g.add(p.piece(V.peau(0.0, (u) => 0.27 + 0.035 * abs(S(u * PI * N)), (u, v) => 0.02 + 0.035 * S(u * PI * 2 * N) * (0.4 + 0.6 * v) + 0.07 * v, { nu: 204, nv: 6 }), (x, y) => (y > 0.25 ? '#FFD98A' : '#F5B93C'), {}, 'vinyle2')); // caissette en papier doré
      p.tete.add(p.piece(fuseau(Array.from({ length: 13 }, (_, i) => { const u = 0.36 + i * 0.045, q = V.P(u % 1, 0.79 + 0.035 * S(i * 1.7), 0.015); return [q.x, q.y, q.z]; }), 0.02, 0.02, { seg: 50, cotes: 7 }), '#FFF0DA'));
      if (!p.f.tete) { const n = p.groupe(p.tete, 0, V.H - 0.02, 0); n.add(p.piece(geo.boule(22), (x, y) => (y > 0.72 ? '#F1D3A0' : '#C98544'), { p: [0, 0.09, 0], s: [0.135, 0.15, 0.135] }), p.piece(V.anneau(0.5, 0.01), '#7A4326', { s: 0.0001 })); p.ballant(n, { raideur: 160, amorti: 6, force: 0.3 }); }
      // toute petite moustache cirée, sauf s'il en porte déjà une vraie
      if (!['moustache', 'barbe', 'bandana', 'pomme'].includes(p.f.visage)) p.paire((s) => p.nez.add(p.piece(V.plaquer(fuseau([[s * 0.01, 0, 0], [s * 0.07, 0.012, 0], [s * 0.135, -0.004, 0], [s * 0.17, 0.045, 0]], 0.026, 0.007, { seg: 16, cotes: 8 }), 0, p.fy(0.505), 0.022), '#3B1F12')));
    },
  },
};
export { V3 };
