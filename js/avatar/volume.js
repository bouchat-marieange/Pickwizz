// Un volume rond dont on connaît la surface en tout point.
// C'est la clé de l'ajustement : chapeaux, lunettes et écharpes sont calculés sur cette surface,
// donc ils épousent chaque personnage au lieu d'être posés « à peu près ».
import { THREE, toileTexture, detail } from './outils.js';

const lisser = (pts, ferme = true, pas = 6) => {
  const n = pts.length, r = [];
  const P = (i) => (ferme ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  for (let i = 0; i < (ferme ? n : n - 1); i++) for (let k = 0; k < pas; k++) {
    const t = k / pas, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    r.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3)));
  }
  if (!ferme) r.push(pts[n - 1]);
  return r;
};

export class Volume {
  // A : demi-largeur, H : hauteur, D : profondeur / largeur, m et n : rondeur (2 = œuf, 6 = boîte), k : poire (<0) ou costaud (>0)
  constructor(f) { Object.assign(this, { A: 0.5, H: 1, D: 0.9, m: 2.5, n: 2, k: 0, prof: null, bosses: [] }, f); }
  phiDe(y) { const t = Math.max(-1, Math.min(1, (2 * y) / this.H - 1)); return Math.asin(Math.sign(t) * Math.abs(t) ** (this.m / 2)); }
  yDe(phi) { const s = Math.sin(phi); return (this.H / 2) * (1 + Math.sign(s) * Math.abs(s) ** (2 / this.m)); }
  a(y) {
    const t = Math.max(-1, Math.min(1, (2 * y) / this.H - 1));
    return this.A * Math.max(0, 1 - Math.abs(t) ** this.m) ** (1 / this.m) * (1 + this.k * t) * (this.prof ? this.prof(t) : 1);
  }
  // Hauteur (en partant du sommet) où le volume atteint la largeur voulue
  yPour(largeur) { for (let y = this.H * 0.995; y > this.H * 0.3; y -= this.H / 300) if (this.a(y) >= largeur) return y; return this.H * 0.6; }
  // u : tour du volume, 0.5 = devant, 0.25 = gauche de l'image, 0.75 = droite
  P(u, y, off = 0) {
    const th = Math.PI * 1.5 - u * Math.PI * 2, c = Math.cos(th), s = Math.sin(th), a = this.a(y), e = 2 / this.n;
    return new THREE.Vector3((a + off) * Math.sign(c) * Math.abs(c) ** e, y, (a * this.D + off) * Math.sign(s) * Math.abs(s) ** e);
  }
  N(u, y) {
    const y1 = Math.max(0.001, y - 0.01), y2 = Math.min(this.H - 0.001, y + 0.01);
    const du = this.P(u + 0.004, y).sub(this.P(u - 0.004, y)), dv = this.P(u, y2).sub(this.P(u, y1));
    const n = du.cross(dv); return n.lengthSq() < 1e-12 ? new THREE.Vector3(0, y > this.H / 2 ? 1 : -1, 0) : n.normalize();
  }
  // Surface du visage vue de face, museau compris
  zNu(x, y, off = 0) { const a = this.a(y) + off, r = Math.min(0.992, Math.abs(x) / Math.max(1e-3, a)); return (this.a(y) * this.D + off) * (1 - r ** this.n) ** (1 / this.n); }
  z(x, y, off = 0) {
    let z = this.zNu(x, y, off);
    for (const b of this.bosses) { const q = 1 - ((x - b.x) / (b.rx + off)) ** 2 - ((y - b.y) / (b.ry + off)) ** 2; if (q > 0) z = Math.max(z, b.z + (b.rz + off) * Math.sqrt(q)); }
    return z;
  }
  NF(x, y) { const e = 0.012; return new THREE.Vector3(-(this.z(x + e, y) - this.z(x - e, y)) / (2 * e), -(this.z(x, y + e) - this.z(x, y - e)) / (2 * e), 1).normalize(); }

  // Peau (ou tissu) entre deux hauteurs ; bas, haut et épaisseur peuvent dépendre du tour u
  peau(bas, haut, off = 0, { nu = 48, nv = 28, museau = false } = {}) {
    const f = (x, u) => (typeof x === 'function' ? x(u) : x), pos = [], uv = [], idx = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, p0 = this.phiDe(f(bas, u)), p1 = this.phiDe(f(haut, u)), y = this.yDe(p0 + ((p1 - p0) * j) / nv);
      const o = typeof off === 'function' ? off(u, j / nv, y) : off;
      const bout = Math.abs((2 * y) / this.H - 1) ** 8, p = this.P(u, y, o * Math.sqrt(Math.max(0, 1 - bout)));
      if (museau && p.z > 0) p.z = Math.max(p.z, this.z(p.x, y, o));
      pos.push(p.x, p.y + o * bout * Math.sign(y - this.H / 2), p.z); uv.push(u, (this.phiDe(y) + Math.PI / 2) / Math.PI);
      if (i < nu && j < nv) { const q = j * (nu + 1) + i; idx.push(q, q + 1, q + nu + 1, q + 1, q + nu + 2, q + nu + 1); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    const n = g.attributes.normal; // couture invisible dans le dos
    for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
    return g;
  }
  // Décalcomanie qui épouse le visage, centrée sur (cx, cy)
  decal(cx, cy, w, h, off = 0.008) {
    const nx = detail(18, 9), ny = detail(12, 6), pos = [], nor = [], uv = [], idx = [], z0 = this.z(cx, cy, off);
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
      const x = cx + (i / nx - 0.5) * w, y = cy + (j / ny - 0.5) * h, n = this.NF(x, y);
      pos.push(x - cx, y - cy, this.z(x, y, off) - z0); nor.push(n.x, n.y, n.z); uv.push(i / nx, j / ny);
      if (i < nx && j < ny) { const q = j * (nx + 1) + i; idx.push(q, q + 1, q + nx + 1, q + 1, q + nx + 2, q + nx + 1); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    g.userData.centre = [cx, cy, z0]; return g;
  }
  // Courbe n'importe quel objet à plat pour qu'il épouse la surface autour de (cx, cy) : cravate, masque, moustache…
  plaquer(g, cx, cy, off = 0) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = cx + p.getX(i), y = Math.max(0.02, Math.min(this.H - 0.02, cy + p.getY(i))), dy = cy + p.getY(i) - y, n = this.NF(x, y), z = p.getZ(i) + off;
      p.setXYZ(i, x + n.x * z, y + dy + n.y * z, this.z(x, y) + n.z * z);
    }
    g.computeVertexNormals(); return g;
  }
  anneau(y, r, off = 0, { cotes = 10, haut = null } = {}) {
    const pts = Array.from({ length: 48 }, (_, i) => this.P(i / 48, typeof y === 'function' ? y(i / 48) : y, off));
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), detail(72, 28), r, detail(cotes, 6), true);
    if (haut) { const p = g.attributes.position, y0 = typeof y === 'function' ? 0 : y; for (let i = 0; i < p.count; i++) p.setY(i, y0 + (p.getY(i) - y0) * haut); g.computeVertexNormals(); }
    return g;
  }

  // Peint une texture directement en coordonnées du personnage : les motifs tombent pile au bon endroit.
  toile(fond, peindre, res = 1024, teinte = (c) => c) {
    const V = this, W = res, Q = res / 2;
    return toileTexture(W, Q, (c) => {
      c.fillStyle = fond; c.fillRect(0, 0, W, Q); c.lineCap = c.lineJoin = 'round';
      const v = (y) => Q * (1 - (V.phiDe(Math.max(0, Math.min(V.H, y))) + Math.PI / 2) / Math.PI);
      const F = ([x, y]) => { // vu de face
        const a = Math.max(1e-3, V.a(y)), r = Math.min(1, Math.abs(x) / a), co = Math.sign(x) * r ** (V.n / 2);
        return [W * (0.75 - Math.acos(Math.max(-1, Math.min(1, co))) / (2 * Math.PI)), v(y)];
      };
      const U = ([d, y]) => [W * (0.5 + d / 2), v(y)]; // d : tour, 0 devant, ±1 derrière
      const tracer = (pts, M) => { c.beginPath(); pts.forEach((p, i) => { const q = M(p); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); };
      const t = {
        c, W, Q, v,
        forme(pts, k, { tour = false, rond = true, miroir = false } = {}) { for (const s of miroir ? [1, -1] : [1]) { const l = pts.map(([x, y]) => [x * s, y]); tracer(rond ? lisser(l) : l, tour ? U : F); c.closePath(); c.fillStyle = teinte(k); c.fill(); } return t; },
        trait(pts, w, k, { tour = false, rond = true, miroir = false } = {}) { for (const s of miroir ? [1, -1] : [1]) { const l = pts.map(([x, y]) => [x * s, y]); tracer(rond ? lisser(l, false) : l, tour ? U : F); c.lineWidth = w * W * 0.2; c.strokeStyle = teinte(k); c.stroke(); } return t; },
        ovale(x, y, rx, ry, k, o = {}) { return t.forme(Array.from({ length: 28 }, (_, i) => [x + Math.cos((i / 28) * 6.2832) * rx, y + Math.sin((i / 28) * 6.2832) * ry]), k, { rond: false, ...o }); },
        bande(y0, y1, k) { c.fillStyle = teinte(k); c.fillRect(0, v(y1), W, v(y0) - v(y1)); return t; },
        rayures(n, k, l = 0.5) { c.fillStyle = teinte(k); for (let i = 0; i < n; i++) c.fillRect(((i + 0.5 - l / 2) * W) / n, 0, (W * l) / n, Q); return t; },
        fondu(y0, y1, k) { const g = c.createLinearGradient(0, v(y1), 0, v(y0)); g.addColorStop(0, teinte(k) + '00'); g.addColorStop(1, teinte(k)); c.fillStyle = g; c.fillRect(0, v(y1), W, Q - v(y1)); return t; },
      };
      peindre?.(t, V);
    });
  }
}
