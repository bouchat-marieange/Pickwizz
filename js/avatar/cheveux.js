// Les coiffures. Même méthode que la peau : des volumes fondus en une seule masse, taillée autour du crâne,
// puis striée mèche par mèche. Une coiffure ne dépend que de la tête, de la couleur et du chapeau : elle se partage.
import { THREE, geo, maille } from './outils.js';
import { Chair } from './chair.js';

const { sin: S, cos: C, PI, abs, max, min, sqrt, atan2, hypot } = Math, TAU = PI * 2;
const doux = (x) => { const t = min(1, max(0, x)); return t * t * (3 - 2 * t); };
const smax = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k * 0.25; };
const smin = (a, b, k) => -smax(-a, -b, k);
const _a = new THREE.Color(), _b = new THREE.Color();
const mele = (a, b, k) => '#' + _a.set(a).lerp(_b.set(b), min(1, max(0, k))).getHexString();
const eclat = (c, k) => { const h = {}; _a.set(c).getHSL(h); return '#' + _a.setHSL(h.h, h.s, min(0.96, max(0.03, h.l * k))).getHexString(); };
const ARC = ['#F0384E', '#FF8A2A', '#FFD93B', '#3CC46A', '#2FA3F2', '#5B5BE0', '#B24FE0', '#F0384E'];
const arc = (k) => { const q = ((k % 1) + 1) % 1 * 7, i = Math.floor(q); return mele(ARC[i], ARC[i + 1], q - i); };

// ================= le salon : tout ce qu'une coupe peut demander =================
function salon(V, couleur, { chapeau = false, c2 = null } = {}) {
  const { A, H, D, m, n, k: K = 0 } = V, arcEnCiel = couleur === 'arcenciel', base = arcEnCiel ? '#F0384E' : couleur, ombre = eclat(base, 0.66), clair = eclat(base, 1.22);
  const pow = (x, e) => (e === 2 ? x * x : x ** e);
  // Distance au crâne, même formule que la peau
  const crane = (x, y, z) => { const t = (2 * y) / H - 1, tb = max(-1.3, min(1.3, t)), l = max(0.03, A * (1 + K * tb) * (V.prof ? V.prof(max(-1, min(1, t))) : 1)), r = pow(pow(abs(x), n) + pow(abs(z / D), n), 1 / n) / l, f = max(1e-3, (r ** m + abs(t) ** m) ** (1 / m)); return sqrt(x * x + (y - H / 2) ** 2 + z * z) * (1 - 1 / f); };
  // Sous un chapeau, ce qui dépasserait de la calotte se plaque au crâne
  const sous = (q) => { if (!chapeau || q[1] < H * 0.5) return q; const e = min(1, (q[1] / H - 0.5) / 0.16), d = max(0, crane(...q) + 0.025) * e, f = 1 - d / max(0.1, hypot(q[0], q[1] - H / 2, q[2])); return [q[0] * f, H / 2 + (q[1] - H / 2) * f, q[2] * f]; };
  const lots = [], neuf = (o = {}) => { const N = new THREE.Object3D(); N.updateMatrixWorld(true); const l = { ch: new Chair(), N, ...o }; lots.push(l); return l; }; let lot = neuf();
  const teinte = (x, y, z, s) => { const c = arcEnCiel ? arc(atan2(x, z) / TAU + 0.5 + y * 0.18) : base; return s === undefined ? c : [c, arcEnCiel ? eclat(c, 0.72) : ombre, s]; };
  const o = {
    A, H, D, crane, chapeau, base, ombre, clair, c2, V, arcEnCiel,
    lot: () => lot,
    // Mèches : sillons qui partent du sommet et suivent la chute des cheveux
    stries: (n1 = 15, a = 0.013, vague = 0.5) => (x, y, z) => { const t = atan2(x, z + 0.02); return a * abs(S(t * n1 + vague * S(y * 7 + t * 3))); },
    boucles: (f = 21, a = 0.03) => (x, y, z) => a * (S(x * f) * S(y * f + 1) + S(z * f + 2) * S(x * f * 0.7 + y * f * 0.6)),
    // La calotte : une épaisseur autour du crâne, dégagée devant le visage et sous la nuque
    calotte({ ep = 0.05, front = 0.76, creux = 0.1, pointe = 0, tempe = 0.5, z = 0.02, nuque = 0.14, dessus = 0, grain = null, k = 0.05, raie = null, biais = 0 } = {}) {
      const fondu = nuque >= 0.12 && nuque < 0.3 && ep < 0.07 && ep > 0.02, g = grain || o.stries(), e0 = chapeau ? min(ep, 0.04) : ep, dd = chapeau ? 0 : dessus;
      lot.ch.libre(lot.N, (x, y, zz) => {
        const u = min(1.1, abs(x) / A), ep1 = e0 * (fondu ? 0.3 + 0.7 * doux((y / H - nuque) / 0.26) : 1) + dd * doux((y / H - 0.62) / 0.3) + g(x, y, zz) - (raie === null ? 0 : 0.035 * Math.exp(-(((x - raie * A) / 0.03) ** 2)) * doux((y / H - 0.7) / 0.1));
        const h = H * (front - creux * u * u + pointe * Math.exp(-((x / 0.07) ** 2)) * -1 + biais * x / A) - H * (front - creux - tempe) * doux((u - 0.8) / 0.14);
        let d = crane(x, y, zz) - ep1; d = smax(d, min(zz - z, h - y), k); return smax(d, H * (nuque + 0.1 * doux((zz + 0.1) / 0.3) + (fondu ? 0.07 * u * u - 0.05 * (1 - u) : 0)) - y, k); // les coupes courtes s'amincissent vers la nuque, au lieu de finir en casque
      }, hypot(A, H / 2) * 1.35, (x, y, zz) => teinte(x, y, zz, min(1, g(x, y, zz) / 0.013) * 0.55), { k: 0.05 }).cale = 1; return o;
    },
    // Le rideau : la longueur qui tombe derrière et sur les côtés (bas : hauteur d'arrivée, négative = sous le menton)
    rideau({ bas = -0.2, haut = 0.6, a = A + 0.05, b = A * D + 0.05, ouvre = 0, zc = 0, avant = 0.05, ep = 0.075, grain = null, dents = 0.03, onde = 0, k = 0.04, plonge = 0 } = {}) {
      const g = grain || o.stries(17, 0.014, 0.8);
      lot.ch.libre(lot.N, (x, y, z) => {
        const t = max(0, (haut * H - y) / (haut * H - bas)), w = onde * S(y * 17 + abs(x) * 5), aa = a + ouvre * t + w, bb = b + ouvre * 0.7 * t + w, q = sqrt((x / aa) ** 2 + ((z - zc) / bb) ** 2), d1 = (q - 1) * min(aa, bb), th = atan2(x, z);
        let d = smax(d1 - g(x, y, z), -(d1 + ep), 0.03); d = smax(d, z - avant - 0.04 * S(y * 9), k); d = smax(d, y - haut * H, 0.06); return smax(d, bas + plonge * max(0, z + 0.2) * -1 + dents * abs(S(th * 9)) - y, 0.04);
      }, max(a, b) + abs(bas) + H, (x, y, z) => teinte(x, y, z, min(1, g(x, y, z) / 0.014) * 0.6), { k: 0.05 }); return o;
    },
    libre(f, r, c, k = 0.05) { lot.ch.libre(lot.N, f, r, c || ((x, y, z) => teinte(x, y, z)), { k }); return o; },
    boule(p, s, { haut = false, k = 0.04, c = null, grain = null } = {}) {
      if (haut && chapeau) return o; const [sx, sy, sz] = Array.isArray(s) ? s : [s, s, s];
      if (!grain) lot.ch.boule(lot.N, c || ((x, y, z) => teinte(x + p[0], y, z)), { p, s: [sx, sy, sz], k });
      else lot.ch.poser(lot.N, { t: 3, f: (x, y, z) => { const q = sqrt((x / sx) ** 2 + (y / sy) ** 2 + (z / sz) ** 2); return (q - 1) * min(sx, sy, sz) - grain(x + p[0], y + p[1], z + p[2]); }, rayon: max(sx, sy, sz) * 1.3 }, { p, k }, c || ((x, y, z) => teinte(x + p[0], y, z, 0.5 + grain(x + p[0], y + p[1], z + p[2]) * -14)));
      return o;
    },
    meche(pts, r0, r1, { haut = false, k = 0.03, c = null, milieu = null, plat = null, seg = 7 } = {}) { if (haut && chapeau) return o; if (chapeau && lot === lots[0] && pts[0][1] > H * 0.6) { pts = pts.map(sous); r0 = min(r0, 0.05); if (milieu) milieu = min(milieu, 0.065); } const u = pts[0][0]; lot.ch.tube(lot.N, pts, r0, r1, c || ((x, y, z) => teinte(x + u * 0.01, y, z)), { k, milieu, seg, br: lot.ch.branche(), ...(plat ? { s: plat } : {}) }); return o; },
    // Natte : un chapelet de renflements, croisés deux à deux
    natte(pts, r, nb, { haut = false, k = 0.02, fin = 0.75, c = null } = {}) {
      if (haut && chapeau) return o; if (lot === lots[0]) pts = pts.map(sous); const L = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), br = lot.ch.branche();
      for (let i = 0; i < nb; i++) { const t = i / (nb - 1), q = L.getPointAt(t), w = r * (1 - (1 - fin) * t), s = i % 2 ? 1 : -1; lot.ch.boule(lot.N, c || ((x, y) => teinte(q.x, q.y + y * 0.03, q.z, i % 2 ? 0.35 : 0)), { p: [q.x + s * w * 0.32, q.y, q.z], s: [w, w * 1.12, w * 0.86], r: [0, 0, s * 0.5], br, k }); } return o;
    },
    // Ce qui pend et balance : un lot à part, accroché en (x, y, z)
    pendant([x, y, z], f, { raideur = 55, amorti = 4, force = 0.55, haut = false } = {}) { if (haut && chapeau) return o; const garde = lot; lot = neuf({ at: [x, y, z], ballant: { raideur, amorti, force } }); f(o); lot = garde; return o; },
    // Élastique, ruban, perle : une petite pièce de couleur, hors de la masse
    pieces: [], piece(f, o2 = {}) { if (!(o2.haut && chapeau)) o.pieces.push(f); return o; },
  };
  o.lots = lots; o.teinte = teinte; return o;
}

const elastique = (at, r, c, rot = [PI / 2, 0, 0]) => (p, g) => g.add(p.piece(geo.tore(0.4), c, { p: at, s: r, r: rot }));
const cotes = (f) => [-1, 1].forEach(f);

// ================= les coupes =================
// tissu : la « couleur des cheveux » devient celle du foulard
export const COUPES = {
  chauve: { nom: 'Crâne lisse', faire() {} },
  rase: { nom: 'Rasé', faire: (o) => o.calotte({ ep: 0.012, front: 0.74, tempe: 0.44, nuque: 0.2, grain: () => 0, k: 0.02 }) },
  degrade: { nom: 'Dégradé', faire: (o) => { o.calotte({ ep: 0.014, front: 0.76, tempe: 0.44, nuque: 0.22, dessus: 0.075, grain: o.boucles(30, 0.007) }); } },
  court: { nom: 'Court décoiffé', faire: (o) => { o.calotte({ ep: 0.045, front: 0.8, tempe: 0.46, nuque: 0.16, dessus: 0.03 }); [[-0.3, 0.5], [-0.16, 0.2], [0, -0.1], [0.14, -0.35], [0.28, -0.6]].forEach(([x, d], i) => o.meche([[x * 0.7, o.H * 0.98, 0.16], [x * 1.05, o.H * 0.93, 0.38], [x * 1.1 + d * 0.12, o.H * (0.8 - (i % 2) * 0.03), 0.5]], 0.085, 0.03, { haut: true })); cotes((s) => o.meche([[s * 0.2, o.H * 0.98, -0.1], [s * 0.32, o.H * 1.08, -0.2], [s * 0.42, o.H * 1.06, -0.3]], 0.08, 0.02, { haut: true })); } },
  raie: { nom: 'Raie sur le côté', faire: (o) => { o.calotte({ ep: 0.035, front: 0.79, tempe: 0.42, nuque: 0.17, dessus: 0.025, raie: -0.42 }); for (let i = 0; i < 4; i++) o.meche([[-0.2, o.H * (0.99 + i * 0.004), 0.22 - i * 0.1], [0.08, o.H * 1.02, 0.33 - i * 0.1], [0.42, o.H * 0.86, 0.3 - i * 0.1]], 0.085, 0.045, { haut: true, plat: [1, 0.8, 1] }); } },
  banane: { nom: 'Banane rock', faire: (o) => { o.calotte({ ep: 0.035, front: 0.8, tempe: 0.34, nuque: 0.15 }); for (let i = 0; i < 5; i++) { const x = -0.22 + i * 0.11; o.meche([[x * 1.2, o.H * 0.96, -0.05], [x * 1.1, o.H * 1.1, 0.24], [x, o.H * 1.12, 0.46], [x * 0.8, o.H * 0.97, 0.53]], 0.09, 0.05, { haut: true, milieu: 0.13 }); } } },
  herisse: { nom: 'Hérissé', faire: (o) => { o.calotte({ ep: 0.035, front: 0.79, tempe: 0.46, nuque: 0.18 }); for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 0.1 * sqrt(i), x = S(a) * r, z = C(a) * r * 0.9 - 0.02, y = o.H * (1 - 0.5 * (r / 0.62) ** 2.4), l = 0.2 - 0.12 * r; o.meche([[x * 0.8, y - 0.06, z * 0.8], [x * 1.15, y + l * 0.5, z * 1.12], [x * 1.4, y + l, z * 1.3]], 0.075, 0.02, { haut: true, seg: 4 }); } } },
  pixie: { nom: 'Pixie', faire: (o) => { o.calotte({ ep: 0.05, front: 0.72, creux: 0.02, tempe: 0.36, nuque: 0.13, z: 0.1, biais: -0.1 }); for (let i = 0; i < 4; i++) o.meche([[0.18 - i * 0.05, o.H * 1.0, 0.1], [-0.04 - i * 0.06, o.H * 0.95, 0.4], [-0.3 - i * 0.05, o.H * (0.76 - i * 0.03), 0.44 - i * 0.05]], 0.08, 0.03, { haut: i < 2 }); } },
  bol: { nom: 'Coupe au bol', faire: (o) => o.calotte({ ep: 0.075, front: 0.68, creux: 0.03, tempe: 0.6, z: -0.9, nuque: 0.4, grain: o.stries(19, 0.016, 0.1) }) },
  carre: { nom: 'Carré', faire: (o) => { o.calotte({ ep: 0.055, front: 0.8, creux: 0.16, tempe: 0.2, nuque: 0.02, raie: 0 }).rideau({ bas: 0.0, avant: 0.2, ouvre: 0.03 }); cotes((s) => o.meche([[s * 0.03, o.H * 0.985, 0.3], [s * 0.28, o.H * 0.84, 0.45], [s * 0.5, o.H * 0.42, 0.28], [s * 0.53, o.H * 0.06, 0.18]], 0.06, 0.05, { milieu: 0.085 })); } },
  frange: { nom: 'Carré et frange', faire: (o) => { o.calotte({ ep: 0.06, front: 0.7, creux: 0.02, tempe: 0.2, nuque: 0.0, grain: o.stries(19, 0.015, 0.1) }).rideau({ bas: 0.02, avant: 0.22, ouvre: 0.02, dents: 0.01 }); } },
  milieu: { nom: 'Raie au milieu', faire: (o) => { o.calotte({ ep: 0.05, front: 0.84, creux: 0.18, tempe: 0.4, nuque: 0.12, raie: 0 }); cotes((s) => { for (let i = 0; i < 3; i++) o.meche([[s * 0.03, o.H * 0.99, 0.28 - i * 0.12], [s * (0.24 + i * 0.03), o.H * 0.92, 0.45 - i * 0.12], [s * (0.45 + i * 0.03), o.H * 0.64, 0.36 - i * 0.12]], 0.07, 0.03, { milieu: 0.09 }); }); } },
  milong: { nom: 'Mi-long ondulé', faire: (o) => { o.calotte({ ep: 0.055, front: 0.82, creux: 0.18, tempe: 0.2, nuque: 0.0, raie: -0.3 }).rideau({ bas: -0.26, avant: 0.16, ouvre: 0.09, onde: 0.022 }); cotes((s) => o.meche([[-0.14, o.H * 0.985, 0.3], [s * 0.3, o.H * 0.84, 0.44], [s * 0.53, o.H * 0.4, 0.3], [s * 0.5, -0.02, 0.3], [s * 0.58, -0.24, 0.22]], 0.06, 0.05, { milieu: 0.1 })); } },
  long: { nom: 'Long et lisse', faire: (o) => { o.calotte({ ep: 0.05, front: 0.84, creux: 0.18, tempe: 0.2, nuque: 0.0, raie: 0 }).rideau({ bas: -0.62, avant: 0.04, ouvre: 0.02, zc: -0.03, dents: 0.05 }); cotes((s) => o.meche([[s * 0.03, o.H * 0.99, 0.3], [s * 0.28, o.H * 0.86, 0.44], [s * 0.52, o.H * 0.44, 0.26], [s * 0.54, 0, 0.16], [s * 0.5, -0.36, 0.2]], 0.055, 0.04, { milieu: 0.085 })); } },
  boucleslongues: { nom: 'Longues boucles', faire: (o) => { const g = o.boucles(19, 0.034); o.calotte({ ep: 0.085, front: 0.82, creux: 0.14, tempe: 0.2, nuque: 0.0, grain: g, dessus: 0.03 }).rideau({ bas: -0.46, avant: 0.12, ouvre: 0.14, grain: g, ep: 0.12, dents: 0.05 }); cotes((s) => { for (let i = 0; i < 5; i++) o.boule([s * (0.52 + 0.04 * S(i * 2)), o.H * (0.6 - i * 0.22), 0.28 + 0.03 * C(i * 3)], [0.11, 0.13, 0.11], { grain: g }); }); } },
  boucle: { nom: 'Court bouclé', faire: (o) => { const g = o.boucles(22, 0.03); o.calotte({ ep: 0.075, front: 0.79, tempe: 0.42, nuque: 0.14, grain: g, dessus: 0.06 }); for (let i = 0; i < 9; i++) { const x = -0.36 + i * 0.09; o.boule([x, o.H * (0.92 - x * x * 0.9), 0.4 - x * x * 0.7 + 0.03 * (i % 2)], 0.095, { grain: g, haut: true }); } } },
  afro: { nom: 'Afro', faire: (o) => { const g = o.boucles(34, 0.014); o.calotte({ ep: 0.09, front: 0.79, tempe: 0.4, nuque: 0.12, grain: g }); if (!o.chapeau) o.libre((x, y, z) => { const q = sqrt((x / 0.79) ** 2 + ((y - o.H * 0.78) / 0.62) ** 2 + ((z + 0.1) / 0.7) ** 2), d = (q - 1) * 0.62 - g(x, y, z); return smax(d, min(z - 0.12 - 0.3 * doux((y / o.H - 0.7) / 0.2), o.H * 0.86 - y), 0.08); }, 1.4, (x, y, z) => o.teinte(x, y, z, 0.5 - g(x, y, z) * 26)); else cotes((s) => o.boule([s * 0.52, o.H * 0.42, -0.08], [0.2, 0.26, 0.3], { grain: g })); }, matiere: 'crepu' },
  puffs: { nom: 'Afro puffs', faire: (o) => { const g = o.boucles(34, 0.013); o.calotte({ ep: 0.03, front: 0.8, tempe: 0.44, nuque: 0.16, grain: o.stries(22, 0.008), raie: 0 }); cotes((s) => { o.boule([s * 0.5, o.H * 0.98, -0.06], [0.27, 0.26, 0.26], { grain: g, haut: true }); o.piece(elastique([s * 0.36, o.H * 0.86, -0.04], 0.12, '#FFC233', [PI / 2, s * 0.8, 0]), { haut: true }); }); }, matiere: 'crepu' },
  nattes: { nom: 'Nattes collées', faire: (o) => { o.calotte({ ep: 0.012, front: 0.8, tempe: 0.46, nuque: 0.18, grain: () => 0 }); for (let i = -3; i <= 3; i++) { const x = i * 0.13, L = Array.from({ length: 6 }, (_, j) => { const t = j / 5, a = 0.35 + t * 2.5, r = 1; return [x * (1 - 0.35 * t) * r, o.H * (0.5 + 0.5 * S(a)) + 0.0, C(a) * o.A * o.D * sqrt(max(0.1, 1 - (x / o.A) ** 2)) * 1.0]; }).map(([a, b, c]) => { let k = 1; for (let q = 0; q < 6; q++) k -= o.crane(a * k, o.H / 2 + (b - o.H / 2) * k, c * k) * 0.9; return [a * k * 1.03, o.H / 2 + (b - o.H / 2) * k * 1.03, c * k * 1.03]; }); o.natte(L, 0.055, 15, { fin: 0.9 }); o.pendant(L.at(-1), (q) => q.natte([[0, 0, 0], [0, -0.14, -0.05], [0, -0.32, -0.04]], 0.05, 6), { force: 0.4 }); } } },
  tresses: { nom: 'Deux tresses', faire: (o) => { o.calotte({ ep: 0.04, front: 0.8, creux: 0.14, tempe: 0.34, nuque: 0.08, raie: 0 }); cotes((s) => o.pendant([s * 0.5, o.H * 0.2, 0.02], (q) => q.natte([[0, 0, 0], [s * 0.08, -0.16, 0.08], [s * 0.05, -0.36, 0.18], [s * 0.02, -0.56, 0.2]], 0.09, 8).meche([[s * 0.02, -0.56, 0.2], [s * 0.02, -0.68, 0.2]], 0.06, 0.02).piece((p, g) => g.add(p.piece(geo.tore(0.4), o.c2 || '#E8384F', { p: [s * 0.52, o.H * 0.2 - 0.57, 0.22], s: 0.06, r: [PI / 2, 0, 0] }))))); } },
  tressesfines: { nom: 'Longues tresses fines', faire: (o) => { o.calotte({ ep: 0.03, front: 0.8, creux: 0.14, tempe: 0.36, nuque: 0.1, raie: 0, grain: o.stries(26, 0.012, 0) }); for (let i = 0; i < 15; i++) { const a = 1.0 + (i / 14) * (TAU - 2.0), x = S(a) * (o.A + 0.02), z = C(a) * (o.A * o.D + 0.02); o.natte([[x * 0.97, o.H * 0.5, z * 0.97], [x * 1.06, o.H * 0.16, z * 1.05], [x * 1.04, -0.2, z * 1.02 + 0.02], [x * 1.0, -0.56 + 0.04 * S(i * 3), z]], 0.05, 13, { fin: 0.85 }); if (i % 4 === 1) o.piece((p, g) => g.add(p.piece(geo.tore(0.45), '#FFC233', { p: [x * 1.02, -0.36, z * 1.01], s: 0.05, r: [PI / 2, 0, 0] }, 'metal'))); } } },
  locks: { nom: 'Locks', faire: (o) => { const g = o.boucles(30, 0.01); o.calotte({ ep: 0.045, front: 0.8, tempe: 0.4, nuque: 0.1, grain: g }); for (let i = 0; i < 17; i++) { const a = 0.85 + (i / 16) * (TAU - 1.7), h = i % 2 ? 0.9 : 0.68, x = S(a) * o.A, z = C(a) * o.A * o.D, r = sqrt(max(0, 1 - (h * 2 - 1) ** 2.3)), b = -0.24 - 0.12 * abs(S(i * 1.7)); o.meche([[x * r * 0.9, o.H * h, z * r * 0.9], [x * 1.12, o.H * 0.5, z * 1.12], [x * 1.16, o.H * 0.1, z * 1.14], [x * 1.12, b, z * 1.08]], 0.06, 0.042, { seg: 6 }); } }, matiere: 'crepu' },
  chignon: { nom: 'Chignon bas', faire: (o) => { o.calotte({ ep: 0.035, front: 0.81, creux: 0.12, tempe: 0.36, nuque: 0.12, raie: 0.25 }).boule([0, o.H * 0.28, -o.A * o.D - 0.13], [0.21, 0.19, 0.16], { grain: o.stries(9, 0.02, 3) }); } },
  danseuse: { nom: 'Chignon haut', faire: (o) => { o.calotte({ ep: 0.028, front: 0.82, creux: 0.1, tempe: 0.4, nuque: 0.15, grain: o.stries(24, 0.007, 0) }).boule([0, o.H * 1.1, -0.12], [0.21, 0.17, 0.21], { haut: true, grain: o.stries(9, 0.02, 3) }).piece(elastique([0, o.H * 0.985, -0.1], 0.16, '#F2559B', [PI / 2 + 0.1, 0, 0]), { haut: true }); } },
  macarons: { nom: 'Deux macarons', faire: (o) => { o.calotte({ ep: 0.045, front: 0.72, creux: 0.02, tempe: 0.3, nuque: 0.1 }); cotes((s) => { o.boule([s * 0.42, o.H * 1.02, -0.02], 0.19, { haut: true, grain: o.stries(9, 0.018, 3) }).piece(elastique([s * 0.33, o.H * 0.93, 0], 0.14, '#7B4FE0', [PI / 2, s * 0.7, 0]), { haut: true }).meche([[s * 0.42, o.H * 0.72, 0.36], [s * 0.53, o.H * 0.44, 0.3], [s * 0.5, o.H * 0.16, 0.3]], 0.05, 0.02); }); } },
  queue: { nom: 'Queue de cheval', faire: (o) => { o.calotte({ ep: 0.035, front: 0.81, creux: 0.1, tempe: 0.36, nuque: 0.13, grain: o.stries(22, 0.009, 0) }).pendant([0, o.H * 0.84, -o.A * o.D * 0.92], (q) => { q.meche([[0, 0, 0], [0, 0.12, -0.2], [0, -0.12, -0.36], [0, -0.5, -0.32], [0.03, -0.78, -0.2]], 0.09, 0.03, { milieu: 0.16 }); cotes((s) => q.meche([[s * 0.04, 0.02, -0.05], [s * 0.1, 0.04, -0.26], [s * 0.13, -0.3, -0.36], [s * 0.05, -0.62, -0.26]], 0.07, 0.02, { milieu: 0.1 })); }).piece(elastique([0, o.H * 0.86, -o.A * o.D * 0.95], 0.1, '#E8384F', [0.9, 0, 0])); } },
  couettes: { nom: 'Couettes', faire: (o) => { o.calotte({ ep: 0.045, front: 0.72, creux: 0.03, tempe: 0.38, nuque: 0.12, raie: 0 }); cotes((s) => o.pendant([s * 0.52, o.H * 0.74, -0.06], (q) => { q.meche([[0, 0, 0], [s * 0.18, 0.08, 0], [s * 0.28, -0.14, 0.02], [s * 0.24, -0.44, 0.04], [s * 0.3, -0.6, 0.04]], 0.08, 0.03, { milieu: 0.14 }); }).piece(elastique([s * 0.54, o.H * 0.75, -0.06], 0.1, '#FFC233', [0, PI / 2, 0]))); } },
  iroquois: { nom: 'Crête iroquoise', faire: (o) => { o.calotte({ ep: 0.01, front: 0.74, tempe: 0.44, nuque: 0.2, grain: () => 0 }); for (let i = 0; i < 9; i++) { const a = 0.35 + i * 0.29, y = o.H / 2 + S(a) * o.H * 0.5, z = C(a) * o.A * o.D, l = 0.36 - 0.02 * i; o.meche([[0, y - 0.04, z * 0.92], [0, y + S(a) * l * 0.6, z + C(a) * l * 0.5], [0, y + S(a) * l, z + C(a) * l * 0.95 - 0.04]], 0.1, 0.025, { haut: true, plat: [0.6, 1, 1.15], k: 0.05, seg: 5 }); } } },
  mulet: { nom: 'Mulet', faire: (o) => { o.calotte({ ep: 0.05, front: 0.78, tempe: 0.46, nuque: 0.0, dessus: 0.05 }).rideau({ bas: -0.34, haut: 0.4, avant: -0.12, ouvre: 0.06, dents: 0.07 }); for (let i = 0; i < 5; i++) o.meche([[-0.24 + i * 0.12, o.H * 1.0, 0.1], [-0.28 + i * 0.14, o.H * 1.02, 0.34], [-0.28 + i * 0.14, o.H * 0.86, 0.47]], 0.08, 0.03, { haut: true }); } },
  undercut: { nom: 'Côté rasé', faire: (o) => { o.calotte({ ep: 0.012, front: 0.8, tempe: 0.4, nuque: 0.16, grain: () => 0, k: 0.02 }); for (let i = 0; i < 6; i++) o.meche([[-0.2, o.H * 0.96, 0.32 - i * 0.12], [0.12, o.H * 1.05, 0.4 - i * 0.13], [0.5, o.H * 0.74, 0.32 - i * 0.12], [0.57, o.H * 0.3, 0.2 - i * 0.1]], 0.09, 0.035, { milieu: 0.11 }); } },
  degarni: { nom: 'Dégarni', faire: (o) => { const g = o.boucles(26, 0.012); o.libre((x, y, z) => { let d = o.crane(x, y, z) - 0.05 - g(x, y, z); d = smax(d, y - o.H * 0.66, 0.05); d = smax(d, z - 0.1, 0.05); return smax(d, o.H * 0.2 - y, 0.05); }, 1.1, (x, y, z) => o.teinte(x, y, z, 0.3)); } },
  couronne: { nom: 'Tresse en couronne', faire: (o) => { o.calotte({ ep: 0.04, front: 0.81, creux: 0.12, tempe: 0.34, nuque: 0.1, raie: 0 }); const L = Array.from({ length: 13 }, (_, i) => { const a = -PI * 0.96 + (i / 12) * PI * 1.92; return [S(a) * o.A * 0.82, o.H * (0.88 + 0.03 * C(a)), C(a) * o.A * o.D * 0.82]; }); o.natte(L, 0.085, 26, { haut: true, fin: 1 }); } },
  volume: { nom: 'Brushing géant', faire: (o) => { const g = o.stries(13, 0.03, 1.6); o.calotte({ ep: 0.1, front: 0.82, creux: 0.14, tempe: 0.2, nuque: 0.0, grain: g, dessus: 0.13, raie: -0.3 }).rideau({ bas: -0.2, avant: 0.14, ouvre: 0.2, grain: g, a: o.A + 0.12, b: o.A * o.D + 0.14, ep: 0.16, dents: 0.05 }); cotes((s) => { o.meche([[-0.1, o.H * 1.04, 0.28], [s * 0.34, o.H * 0.96, 0.44], [s * 0.64, o.H * 0.6, 0.3], [s * 0.62, o.H * 0.2, 0.3], [s * 0.82, -0.04, 0.2]], 0.1, 0.05, { milieu: 0.15 }); }); } },
  hijab: { nom: 'Hijab', tissu: true, matiere: 'soyeux', faire: (o) => { const g = (x, y, z) => 0.008 * abs(S(atan2(x, y - o.H * 0.45) * 7 + z * 4)); o.libre((x, y, z) => { let d = o.crane(x, y, z) - 0.05 - g(x, y, z); const e = sqrt((x / 0.44) ** 2 + ((y - o.H * 0.46) / (o.H * 0.4)) ** 2) - 1; return smax(d, -max(e * 0.4, 0.1 - z), 0.03); }, 1.1, (x, y, z) => o.teinte(x, y, z, g(x, y, z) * 40)); o.libre((x, y, z) => { const t = max(0, -y + 0.14), a = 0.4 + 0.24 * t, b = 0.34 + 0.2 * t, q = (sqrt((x / a) ** 2 + ((z + 0.02) / b) ** 2) - 1) * min(a, b); let d = smax(q - 0.012 * abs(S(atan2(x, z) * 6 + y * 9)), y - 0.2, 0.08); return smax(d, -0.3 + 0.12 * abs(x) - y, 0.04); }, 0.9, (x, y, z) => o.teinte(x, y, z, 0.35 * abs(S(atan2(x, z) * 6 + y * 9)))); } },
  turban: { nom: 'Turban', tissu: true, matiere: 'soyeux', faire: (o) => { const g = (x, y) => 0.02 * abs(S((y - x * 0.55) * 19)); if (o.chapeau) return o.calotte({ ep: 0.03, front: 0.74, tempe: 0.5, nuque: 0.24, z: -0.9, grain: () => 0 }); o.libre((x, y, z) => { const q = sqrt((x / (o.A + 0.14)) ** 2 + ((y - o.H * 0.86) / 0.3) ** 2 + ((z + 0.02) / (o.A * o.D + 0.14)) ** 2), d = (q - 1) * 0.3 - g(abs(x), y); return smax(smin(d, o.crane(x, y, z) - 0.06, 0.05), o.H * (0.7 - 0.12 * doux(-z * 2)) - y, 0.05); }, 1.2, (x, y, z) => o.teinte(x, y, z, 1 - g(abs(x), y) * 46)); return o; } },
  foulard: { nom: 'Foulard noué', tissu: true, matiere: 'soyeux', faire: (o) => { const g = (x, y, z) => 0.01 * abs(S(atan2(x, z) * 9 + y * 4)); o.calotte({ ep: 0.035, front: 0.76, creux: 0.02, tempe: 0.56, z: -0.9, nuque: 0.3, grain: g }).boule([0, o.H * 0.98, 0.3], [0.09, 0.08, 0.07], { haut: true }); cotes((s) => o.meche([[s * 0.03, o.H * 0.99, 0.3], [s * 0.15, o.H * 1.12, 0.3], [s * 0.25, o.H * 1.08, 0.32]], 0.05, 0.04, { haut: true, milieu: 0.08 })); o.c2 && o.piece(() => {}); } },
};

// ================= barbes et moustaches =================
export const PILOSITES = {
  moustache: { nom: 'Moustache', faire: (o, b) => cotes((s) => o.meche([[s * 0.012, b.y + 0.085, b.z(0.02, b.y + 0.085) + 0.01], [s * 0.1, b.y + 0.075, b.z(0.1, b.y + 0.075) + 0.012], [s * 0.2, b.y + 0.05, b.z(0.2, b.y + 0.05) + 0.012]], 0.05, 0.02)) },
  guidon: { nom: 'Moustache en guidon', faire: (o, b) => cotes((s) => o.meche([[s * 0.012, b.y + 0.08, b.z(0.02, b.y + 0.08) + 0.01], [s * 0.13, b.y + 0.05, b.z(0.13, b.y + 0.05) + 0.02], [s * 0.26, b.y + 0.07, b.z(0.26, b.y + 0.07) + 0.03], [s * 0.3, b.y + 0.15, b.z(0.3, b.y + 0.15) + 0.03]], 0.05, 0.016, { milieu: 0.05 })) },
  bouc: { nom: 'Bouc', faire: (o, b) => { PILOSITES.moustache.faire(o, b); o.boule([0, b.y - 0.12, b.z(0, b.y - 0.12)], [0.1, 0.09, 0.07]).meche([[0, b.y - 0.13, b.z(0, b.y - 0.13) + 0.02], [0, b.y - 0.26, b.z(0, b.y - 0.13) + 0.02]], 0.07, 0.025); } },
  courte: { nom: 'Barbe courte', faire: (o, b) => barbe(o, b, 0.03, 0, o.boucles(30, 0.006)) },
  fournie: { nom: 'Barbe fournie', faire: (o, b) => barbe(o, b, 0.075, 0.08, o.stries(16, 0.016, 1)) },
  longue: { nom: 'Longue barbe', faire: (o, b) => { barbe(o, b, 0.075, 0.1, o.stries(16, 0.016, 1)); for (let i = -2; i <= 2; i++) o.meche([[i * 0.1, b.y - 0.1, 0.4 - abs(i) * 0.05], [i * 0.1, b.y - 0.34, 0.46 - abs(i) * 0.04], [i * 0.06, b.y - 0.62 + abs(i) * 0.06, 0.44]], 0.1, 0.03, { milieu: 0.1 }); PILOSITES.moustache.faire(o, b); } },
  favoris: { nom: 'Rouflaquettes', faire: (o, b) => cotes((s) => o.meche([[s * (o.A - 0.01), o.H * 0.5, 0.12], [s * (o.A - 0.03), o.H * 0.32, 0.2], [s * (o.A - 0.12), o.H * 0.2, 0.32]], 0.05, 0.08, { plat: [0.7, 1, 1.1] })) },
};
function barbe(o, b, ep, bas, g) {
  const yb = b.y, H = o.H; o.libre((x, y, z) => {
    const u = abs(x) / o.A, haut = H * (0.3 + 0.24 * doux((u - 0.62) / 0.3)); let d = o.crane(x, y + bas * doux((yb - y) / 0.2) * 0.8, z) - ep * doux((haut + 0.1 - y) / 0.2) - g(x, y, z);
    d = smax(d, y - haut, 0.05); d = smax(d, 0.06 - z, 0.05); const m = sqrt((x / 0.17) ** 2 + ((y - yb - 0.01) / 0.075) ** 2) - 1; return smax(d, -max(m * 0.08, 0.2 - z), 0.02);
  }, 1.1, (x, y, z) => o.teinte(x, y, z, 0.4)); cotes((s) => o.meche([[s * 0.01, yb + 0.1, b.z(0.02, yb + 0.1)], [s * 0.12, yb + 0.09, b.z(0.12, yb + 0.09)], [s * 0.24, yb - 0.02, b.z(0.24, yb - 0.02)]], 0.04 + ep * 0.2, 0.03));
}

// ================= pose sur la tête =================
const faits = new Map(), PAS = [0.034, 0.045, 0.062];
function masse(cle, niveau, l) { // une masse taillée, dans le repère de la tête
  if (!faits.has(cle)) { l.ch.figer(); const g = l.ch.prims.length ? l.ch.habiller(l.ch.tailler(PAS[niveau])) : null; if (g) for (const a of ['aPeint', 'aPoil', 'skinIndex', 'skinWeight']) g.deleteAttribute(a); faits.set(cle, g); if (faits.size > (niveau ? 150 : 30)) { const [k, v] = faits.entries().next().value; faits.delete(k); v?.dispose(); } }
  return faits.get(cle);
}
export function coiffer(p, { coupe, couleur, c2 = null, pilosite = '', poil = null }) {
  const poser = (quoi, fiche, teinte, ...r) => {
    if (!fiche) return; const chapeau = quoi === 'coupe' && !!p.f.tete && !OUVERTS.has(p.f.tete), o = salon(p.c.tete.prof || p.c.tete.A ? p.T : p.T, teinte, { chapeau, c2 }); fiche.faire(o, ...r);
    const mat = fiche.matiere || 'cheveux'; o.lots.forEach((l, i) => {
      const g = masse([quoi, fiche.nom, teinte, chapeau, p.niveau, i, p.T.A, p.T.H, c2 || ''].join('|'), p.niveau, l); if (!g) return; const m = maille(g, p.mat(mat), {}); m.userData.libre = true;
      if (l.at) { const G = p.groupe(p.tete, ...l.at); G.add(m); p.ballant(G, l.ballant); } else p.tete.add(m);
    });
    for (const f of o.pieces) f(p, p.tete);
  };
  poser('coupe', COUPES[coupe], couleur); if (pilosite) poser('barbe', PILOSITES[pilosite], poil || (couleur === 'arcenciel' ? '#B24FE0' : couleur), { y: p.yb, z: (x, y) => p.T.z(x, y) });
}
// Ces coiffures-là se posent sur les cheveux sans les cacher
const OUVERTS = new Set(['couronne', 'cornes', 'lapin', 'hache', 'fleurs', 'helice', 'fete', 'diademe', 'bandeau', 'casqueaudio', 'serretete', 'aureole', 'visiere', 'bandeausport']);
export { OUVERTS, mele, eclat };
