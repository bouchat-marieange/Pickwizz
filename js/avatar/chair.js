// La chair : une seule peau continue par personnage.
// Tête, tronc, bras, jambes, oreilles et queue sont d'abord des volumes simples ; on les fond ensemble
// comme de la pâte à modeler, puis on taille une seule surface dans la masse. Chaque point garde la
// mémoire des volumes qui l'ont formé : c'est ce qui le relie aux os, donc tout continue de bouger à part.
import { THREE } from './outils.js';

const { abs, max, min, sqrt, floor, ceil, sign } = Math;
const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; };
const pow = (x, n) => (n === 2 ? x * x : x ** n);
const BOULE = 0, TUBE = 1, VOLUME = 2, LIBRE = 3;
const _m = new THREE.Matrix4(), _c = new THREE.Color(), _d = new THREE.Color();

let _s = 0; // position le long du dernier tube mesuré
function mesurer(p, X, Y, Z) {
  const e = p.inv, x = e[0] * X + e[4] * Y + e[8] * Z + e[12], y = e[1] * X + e[5] * Y + e[9] * Z + e[13], z = e[2] * X + e[6] * Y + e[10] * Z + e[14];
  if (p.t === BOULE) {
    const [a, b, c] = p.r, k0 = sqrt((x / a) ** 2 + (y / b) ** 2 + (z / c) ** 2); if (k0 < 1e-4) return -min(a, b, c);
    return (k0 * (k0 - 1)) / sqrt((x / (a * a)) ** 2 + (y / (b * b)) ** 2 + (z / (c * c)) ** 2);
  }
  if (p.t === TUBE) {
    const P = p.pts, R = p.ray, M = R.length - 1; let d = 1e9, gx = 0, gy = 0, gz = 0, l = 1;
    for (let i = 0; i < M; i++) {
      const j = i * 3, bx = P[j + 3] - P[j], by = P[j + 4] - P[j + 1], bz = P[j + 5] - P[j + 2], ax = x - P[j], ay = y - P[j + 1], az = z - P[j + 2];
      const h = max(0, min(1, (ax * bx + ay * by + az * bz) / p.l2[i])), dx = ax - bx * h, dy = ay - by * h, dz = az - bz * h, n = sqrt(dx * dx + dy * dy + dz * dz), q = n - (R[i] + (R[i + 1] - R[i]) * h);
      if (q < d) { d = q; _s = (i + h) / M; gx = dx; gy = dy; gz = dz; l = n; }
    }
    if (p.plat && l > 1e-5) { const [sx, sy, sz] = p.plat; d /= sqrt((gx / l / sx) ** 2 + (gy / l / sy) ** 2 + (gz / l / sz) ** 2); }
    return d;
  }
  if (p.t === VOLUME) {
    const V = p.V, t = (2 * y) / V.H - 1, tb = max(-1.3, min(1.3, t)), larg = max(0.03, V.A * (1 + V.k * tb) * (V.prof ? V.prof(max(-1, min(1, t))) : 1) + (p.off || 0));
    const r = pow(pow(abs(x), V.n) + pow(abs(z / V.D), V.n), 1 / V.n) / larg, f = max(1e-3, (r ** V.m + abs(t) ** V.m) ** (1 / V.m));
    const d = sqrt(x * x + (y - V.H / 2) ** 2 + z * z) * (1 - 1 / f); return V.bas ? -smin(-d, y - V.bas(x, z), 0.05) : d; // « bas » : ourlet ondulé
  }
  return p.f(x, y, z);
}

export class Chair {
  constructor() { this.prims = []; this.os = []; this.nb = 0; }
  os1(n) { let i = this.os.indexOf(n); if (i < 0) i = this.os.push(n) - 1; return i; }
  branche() { return ++this.nb; } // deux branches se fondent dans le tronc, jamais l'une dans l'autre
  poser(noeud, o, { p = [0, 0, 0], r = null, k = 0.09, br = 0, poil = 1, os = null } = {}, c = '#fff') {
    const L = new THREE.Matrix4().makeTranslation(...p); if (r) L.multiply(_m.makeRotationFromEuler(new THREE.Euler(...r)));
    if (o.plat) L.scale(new THREE.Vector3(...o.plat));
    const q = { ...o, noeud, L, k, br, poil, c, os: (os || [noeud]).map((n) => this.os1(n)) }; this.prims.push(q); return q;
  }
  boule(noeud, c, o = {}) { const s = o.s ?? 0.1; return this.poser(noeud, { t: BOULE, r: Array.isArray(s) ? s : [s, s, s] }, o, c); }
  // Même vocabulaire que fuseau() : une courbe, un rayon au départ, un à l'arrivée, un ventre au milieu
  tube(noeud, pts, r0, r1, c, o = {}) {
    const M = o.seg ?? (pts.length > 2 ? 9 : 5), courbe = pts.length > 2 ? new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))) : new THREE.LineCurve3(new THREE.Vector3(...pts[0]), new THREE.Vector3(...pts[1])), P = [], R = [], l2 = [], mi = o.milieu ?? null;
    for (let i = 0; i <= M; i++) { const t = i / M, v = courbe.getPointAt(t); P.push(v.x, v.y, v.z); R.push(max(0.02, typeof r1 === 'function' ? r1(t) : mi === null ? r0 + (r1 - r0) * t : t < 0.5 ? r0 + (mi - r0) * Math.sin(t * Math.PI) : r1 + (mi - r1) * Math.sin(t * Math.PI))); }
    for (let i = 0; i < M; i++) l2.push(max(1e-8, (P[i * 3 + 3] - P[i * 3]) ** 2 + (P[i * 3 + 4] - P[i * 3 + 1]) ** 2 + (P[i * 3 + 5] - P[i * 3 + 2]) ** 2));
    const s = o.s && !(o.s[0] === 1 && o.s[1] === 1 && o.s[2] === 1) ? o.s : null;
    return this.poser(noeud, { t: TUBE, pts: P, ray: R, l2, plat: s }, o, c);
  }
  volume(noeud, V, c, o = {}) { return this.poser(noeud, { t: VOLUME, V, peint: o.peint || 0, off: o.off || 0 }, o, c); }
  libre(noeud, f, rayon, c, o = {}) { return this.poser(noeud, { t: LIBRE, f, rayon }, o, c); }

  // Fige la pose de départ : repères inverses et sphères englobantes
  figer() {
    const V = new THREE.Vector3(), e = new THREE.Vector3();
    for (const p of this.prims) {
      const M = p.noeud.matrixWorld.clone().multiply(p.L), k = M.getMaxScaleOnAxis(); p.inv = M.clone().invert().elements;
      let r;
      if (p.t === BOULE) { V.set(0, 0, 0); r = max(...p.r); }
      else if (p.t === TUBE) { const b = new THREE.Box3(); for (let i = 0; i < p.ray.length; i++) b.expandByPoint(e.set(p.pts[i * 3], p.pts[i * 3 + 1], p.pts[i * 3 + 2])); b.getCenter(V); r = b.getSize(e).length() / 2 + max(...p.ray); }
      else if (p.t === VOLUME) { V.set(0, p.V.H / 2, 0); r = Math.hypot(p.V.A * (1 + abs(p.V.k)) * 1.12, p.V.H / 2) + (p.off || 0); }
      else { V.set(0, 0, 0); r = p.rayon; }
      V.applyMatrix4(M); p.cx = V.x; p.cy = V.y; p.cz = V.z; p.R = r * (p.t === TUBE ? max(1, k) : k);
    }
    this.prims.sort((a, b) => a.br - b.br);
  }
  // Distance à la surface fondue
  champ(x, y, z, L = this.prims) {
    let base = 1e3, i = 0; const n = L.length;
    for (; i < n && L[i].br === 0; i++) { const p = L[i], d = mesurer(p, x, y, z); base = base > 900 ? d : smin(base, d, p.k); }
    let r = base;
    while (i < n) { const b = L[i].br, k = L[i].k; let d = 1e3; for (; i < n && L[i].br === b; i++) { const q = mesurer(L[i], x, y, z); d = d > 900 ? q : smin(d, q, L[i].k * 0.7); } r = min(r, smin(base, d, k)); }
    return r;
  }
  autour(x, y, z, R) { return this.prims.filter((p) => (p.cx - x) ** 2 + (p.cy - y) ** 2 + (p.cz - z) ** 2 < (p.R + R) ** 2); }

  // Taille la surface dans la masse (surface nets), puis la polit en la projetant sur le champ exact
  tailler(pas) {
    const B = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9];
    for (const p of this.prims) { const c = [p.cx, p.cy, p.cz]; for (let a = 0; a < 3; a++) { B[a] = min(B[a], c[a] - p.R); B[a + 3] = max(B[a + 3], c[a] + p.R); } }
    const Q = 4, o = [0, 1, 2].map((a) => B[a] - pas * 2.5), nb = [0, 1, 2].map((a) => ceil((B[a + 3] - B[a] + pas * 5) / (pas * Q))), [nx, ny, nz] = nb.map((n) => n * Q + 1), F = new Float32Array(nx * ny * nz).fill(1), vu = new Uint8Array(F.length);
    const id = (i, j, k) => i + nx * (j + ny * k), listes = new Array(nb[0] * nb[1] * nb[2]).fill(null), dem = pas * Q * 0.5, ray = dem * 1.7321;
    for (let K = 0; K < nb[2]; K++) for (let J = 0; J < nb[1]; J++) for (let I = 0; I < nb[0]; I++) {
      const cx = o[0] + (I * Q + Q / 2) * pas, cy = o[1] + (J * Q + Q / 2) * pas, cz = o[2] + (K * Q + Q / 2) * pas, L = this.autour(cx, cy, cz, ray + 0.16);
      const d = L.length ? this.champ(cx, cy, cz, L) : 1, plein = abs(d) > ray * 2 + 0.03;
      if (!plein) listes[I + nb[0] * (J + nb[1] * K)] = L;
      for (let k = 0; k <= Q; k++) for (let j = 0; j <= Q; j++) for (let i = 0; i <= Q; i++) {
        const q = id(I * Q + i, J * Q + j, K * Q + k); if (F[q] !== 1) { if (plein || vu[q]) continue; } vu[q] = plein ? 0 : 1; if (plein) { if (F[q] === 1) F[q] = d > 0 ? 1 : -1; } else F[q] = this.champ(o[0] + (I * Q + i) * pas, o[1] + (J * Q + j) * pas, o[2] + (K * Q + k) * pas, L);
      }
    }
    const pos = [], idx = [], num = new Int32Array(nx * ny * nz).fill(-1), liste = [];
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let s = 0; const v = []; for (let c = 0; c < 8; c++) { const f = F[id(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))]; v.push(f); if (f < 0) s++; }
      if (s === 0 || s === 8) continue;
      let x = 0, y = 0, z = 0, n = 0;
      for (let a = 0; a < 3; a++) for (let c = 0; c < 8; c++) { if (c & (1 << a)) continue; const f0 = v[c], f1 = v[c | (1 << a)]; if (f0 < 0 === f1 < 0) continue; const t = f0 / (f0 - f1); x += (c & 1) + (a === 0 ? t : 0); y += ((c >> 1) & 1) + (a === 1 ? t : 0); z += (c >> 2) + (a === 2 ? t : 0); n++; }
      num[id(i, j, k)] = pos.length / 3; pos.push(o[0] + (i + x / n) * pas, o[1] + (j + y / n) * pas, o[2] + (k + z / n) * pas);
      liste.push(listes[min(nb[0] - 1, floor(i / Q)) + nb[0] * (min(nb[1] - 1, floor(j / Q)) + nb[1] * min(nb[2] - 1, floor(k / Q)))] || this.prims);
    }
    const quad = (a, b, c, d, f) => { if (min(a, b, c, d) < 0) return; f ? idx.push(a, b, c, a, c, d) : idx.push(a, c, b, a, d, c); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
      const f = F[id(i, j, k)] < 0;
      if (f !== F[id(i + 1, j, k)] < 0) quad(num[id(i, j - 1, k - 1)], num[id(i, j, k - 1)], num[id(i, j, k)], num[id(i, j - 1, k)], f);
      if (f !== F[id(i, j + 1, k)] < 0) quad(num[id(i - 1, j, k - 1)], num[id(i - 1, j, k)], num[id(i, j, k)], num[id(i, j, k - 1)], f);
      if (f !== F[id(i, j, k + 1)] < 0) quad(num[id(i - 1, j - 1, k)], num[id(i, j - 1, k)], num[id(i, j, k)], num[id(i - 1, j, k)], f);
    }
    const N = pos.length / 3, P = new Float32Array(pos), nor = new Float32Array(N * 3), e = pas * 0.35;
    for (let v = 0; v < N; v++) {
      let x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], gx = 0, gy = 0, gz = 0; const L = liste[v];
      for (let t = 0; t < 2; t++) {
        const a = this.champ(x + e, y - e, z - e, L), b = this.champ(x - e, y - e, z + e, L), c = this.champ(x - e, y + e, z - e, L), d = this.champ(x + e, y + e, z + e, L);
        gx = (a - b - c + d) / (4 * e); gy = (-a - b + c + d) / (4 * e); gz = (-a + b - c + d) / (4 * e); const g2 = max(0.04, gx * gx + gy * gy + gz * gz);
        if (t < 1) { const f = max(-pas, min(pas, (a + b + c + d) / 4)) / g2; x -= gx * f; y -= gy * f; z -= gz * f; }
      }
      const l = sqrt(gx * gx + gy * gy + gz * gz) || 1; P[v * 3] = x; P[v * 3 + 1] = y; P[v * 3 + 2] = z; nor[v * 3] = gx / l; nor[v * 3 + 1] = gy / l; nor[v * 3 + 2] = gz / l;
    }
    return { P, nor, idx, liste, N };
  }

  // Relie chaque point à ses os, à sa couleur et à la longueur de son poil
  habiller({ P, nor, idx, liste, N }, { teinte = (c) => c, masque = null } = {}) {
    const col = new Float32Array(N * 3), peint = new Float32Array(N * 2), poil = new Float32Array(N), si = new Uint16Array(N * 4), sw = new Float32Array(N * 4), D = [], S = [];
    const membre = new Float32Array(N * 2); // [branche du membre, position le long du membre] : sert à couper les vêtements
    for (let v = 0; v < N; v++) {
      const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], L = liste[v]; let dBase = 1e3, dBr = 1e3, br = 0;
      for (let i = 0; i < L.length; i++) { _s = 0; D[i] = mesurer(L[i], x, y, z); S[i] = _s; if (!L[i].br) dBase = min(dBase, D[i]); else if (D[i] < dBr) { dBr = D[i]; br = L[i].br; } }
      if (dBr > dBase + 0.3) br = 0; const d0 = min(dBase, dBr), w = new Map(); let W = 0, r = 0, g = 0, b = 0, pl = 0, mw = 0, ms = 0, mt = -1;
      for (let i = 0; i < L.length; i++) {
        const p = L[i]; if (p.br && p.br !== br) continue;
        const to = max(0, 1 - (D[i] - d0) / (p.br ? 0.13 : 0.2)) ** 2, tc = max(0, 1 - (D[i] - d0) / 0.055) ** 2;
        if (to > 0) { if (p.os.length === 1) w.set(p.os[0], (w.get(p.os[0]) || 0) + to); else { const q = S[i] * (p.os.length - 1), a = min(p.os.length - 2, floor(q)), f = q - a; w.set(p.os[a], (w.get(p.os[a]) || 0) + to * (1 - f)); w.set(p.os[a + 1], (w.get(p.os[a + 1]) || 0) + to * f); } }
        if (p.membre && to > mw) { mw = to; ms = S[i]; mt = p.membre; }
        if (tc > 0) {
          W += tc; pl += tc * p.poil; if (p.peint) { peint[v * 2 + p.peint - 1] += tc; continue; }
          const e = p.inv; let c = p.c; if (typeof c === 'function') { let lx = e[0] * x + e[4] * y + e[8] * z + e[12], ly = e[1] * x + e[5] * y + e[9] * z + e[13], lz = e[2] * x + e[6] * y + e[10] * z + e[14]; if (p.t === BOULE) { lx /= p.r[0]; ly /= p.r[1]; lz /= p.r[2]; } c = p.membre ? c(S[i]) : c(lx, ly, lz, S[i]); }
          if (Array.isArray(c)) _c.set(teinte(c[0])).lerp(_d.set(teinte(c[1])), min(1, max(0, c[2]))); else _c.set(teinte(c)); r += tc * _c.r; g += tc * _c.g; b += tc * _c.b;
        }
      }
      W ||= 1; col[v * 3] = r / W; col[v * 3 + 1] = g / W; col[v * 3 + 2] = b / W; peint[v * 2] /= W; peint[v * 2 + 1] /= W; poil[v] = (pl / W) * (masque ? masque(x, y, z) : 1); membre[v * 2] = mt; membre[v * 2 + 1] = ms;
      const l = [...w].sort((a, c) => c[1] - a[1]).slice(0, 4), T = l.reduce((a, c) => a + c[1], 0) || 1; l.forEach(([o, q], i) => { si[v * 4 + i] = o; sw[v * 4 + i] = q / T; }); if (!l.length) sw[v * 4] = 1;
    }
    const G = new THREE.BufferGeometry(), at = (n, a, k) => G.setAttribute(n, new THREE.BufferAttribute(a, k));
    at('position', P, 3); at('normal', nor, 3); at('color', col, 3); at('aPeint', peint, 2); at('aPoil', poil, 1); at('skinIndex', si, 4); at('skinWeight', sw, 4); G.setIndex(N > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
    G.userData = { partage: true, membre }; return G;
  }

  // Relief du visage vu de face : lunettes, bouche et moustaches se posent sur la vraie surface, pas sur une approximation
  visage(tete, V) {
    const L = this.prims.filter((p) => p.noeud === tete && p.br === 0); if (!L.length) return null;
    const n = 60, m = 60, A = V.A * 1.12, H = V.H * 1.1, y0 = -V.H * 0.05, Z = new Float32Array(n * m), M = tete.matrixWorld, ox = M.elements[12], oy = M.elements[13], oz = M.elements[14];
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      const x = (i / (n - 1) - 0.5) * 2 * A, y = y0 + (j / (m - 1)) * H; let z = 1.3, t = 0; for (; t < 40 && z > -0.4; t++) { const d = this.champ(x + ox, y + oy, z + oz, L); if (d < 0.0015) break; z -= max(0.002, d * 0.8); } Z[j * n + i] = max(-0.4, z);
    }
    const g = (i, j) => Z[max(0, min(m - 1, j)) * n + max(0, min(n - 1, i))], cub = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
    return (x, y) => { const u = (x / (2 * A) + 0.5) * (n - 1), v = ((y - y0) / H) * (m - 1), i = floor(u), j = floor(v), a = u - i, b = v - j, r = [-1, 0, 1, 2].map((q) => cub(g(i - 1, j + q), g(i, j + q), g(i + 1, j + q), g(i + 2, j + q), a)); return cub(r[0], r[1], r[2], r[3], b); };
  }
}
export { sign };
