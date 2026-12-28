// La boîte à outils des lieux : peinture, atelier 3D, pièces communes. Chaque lieu a son fichier dans ce dossier (js/decors/<id>.js).
// Un lieu décrit son fond peint, son sol, son entrée, son enseigne, ses lumières de chrono,
// ses supports de réponse et ses deux surprises (bonne et mauvaise réponse). scene.js s'occupe des avatars et de la caméra.
//
// Un lieu = { brume, lumiere, bruits, depart, fond, sol, piste, banc, ampoule, enseigne, entree, batir, support, fete, mini }
//   fond(P), sol(P), piste(P) : peintures, en mètres (P est un Pinceau) ; elles servent aussi aux vignettes du panneau de choix
//   depart : comment les avatars quittent un support faux (voir DEPARTS dans scene.js)
// Tout ce qui est fixe est soudé par matière, tout ce qui se répète est instancié : un lieu tient en 25 à 60 appels de dessin.
import { THREE, geo, fuseau, relief, forme, etoile, coeur, teindre, jeter, lisse } from '../avatar/outils.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const N_AMPOULES = 60, RAYON = 6.2, H_SUPPORT = 1.05;
const PI = Math.PI, TAU = PI * 2, S = Math.sin, C = Math.cos, R = Math.random, { abs, max, min, floor, hypot, sign } = Math;
const borne = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, k) => a + (b - a) * k, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const TITRE = 'Shrikhand, "Cooper Black", Georgia, serif', TEXTE = 'Gabarito, "Trebuchet MS", sans-serif', CRAIE = '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive', MACHINE = '"Courier New", monospace';
const R_FOND = 19, L_FOND = 76, H_FOND = 18; // toile de fond : un cyclorama de 76 m sur 18, déroulé derrière la piste

// Hasard à graine : la même toile se repeint à l'identique (polices arrivées en retard, vignettes)
const alea = (g = 7) => () => { g = (g * 1664525 + 1013904223) >>> 0; return ((g ^ (g >>> 15)) >>> 0) / 4294967296; };
const _k = new THREE.Color(), _q = new THREE.Color();
const teinte = (c, l = 0, s = 0, h = 0) => { const o = {}; _k.set(c).getHSL(o, THREE.SRGBColorSpace); return '#' + _k.setHSL((o.h + h + 1) % 1, borne(o.s + s), borne(o.l + l), THREE.SRGBColorSpace).getHexString(); };
const melange = (a, b, k) => { _k.set(a); _q.set(b); return `rgb(${['r', 'g', 'b'].map((x) => Math.round(255 * lerp(srgb(_k[x]), srgb(_q[x]), k))).join()})`; };
const srgb = (x) => (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055);
const voile = (c, a) => { _k.set(c); return `rgba(${['r', 'g', 'b'].map((x) => Math.round(255 * srgb(_k[x]))).join()},${a})`; };

// ---------------------------------------------------------------- peinture
// On peint en mètres. Pour les murs et les fonds, y monte (sens -1) ; pour les sols, y descend vers la caméra (sens 1).
let grain;
class Pinceau {
  constructor(c, { u = 1, ox = 0, oy = 0, sens = -1, q = 1, graine = 7 } = {}) { this.c = c; this.u = u; this.sens = sens; this.q = q; this.r = alea(graine); c.setTransform(u, 0, 0, u, ox, oy); c.lineCap = c.lineJoin = 'round'; }
  // Une couleur, ou un dégradé : ['v' de haut en bas | 'h' de gauche à droite | 'r' du centre au bord, couleur…]
  encre(f, x, y, w, h) {
    if (!Array.isArray(f)) return f; const c = this.c, [m, ...L] = f, g = m === 'v' ? c.createLinearGradient(x, y, x, y + h) : m === 'h' ? c.createLinearGradient(x, y, x + w, y) : c.createRadialGradient(x + w / 2, y + h / 2, 0, x + w / 2, y + h / 2, max(w, h) / 2);
    L.forEach((q, i) => (Array.isArray(q) ? g.addColorStop(q[0], q[1]) : g.addColorStop(L.length > 1 ? i / (L.length - 1) : 0, q))); return g;
  }
  haut(y, h) { return this.sens < 0 ? -(y + h) : y; }
  avec(a, f, mode) { const c = this.c; c.save(); c.globalAlpha *= a; if (mode) c.globalCompositeOperation = mode; f(); c.restore(); return this; }
  tourne(x, y, a, f, sx = 1, sy = sx) { const c = this.c; c.save(); c.translate(x, this.sens * y); c.rotate(-a * -this.sens); c.scale(sx, sy); f(); c.restore(); return this; }
  decoupe(x, y, w, h, f, r = 0) { const c = this.c; c.save(); c.beginPath(); c.roundRect(x, this.haut(y, h), w, h, r); c.clip(); f(); c.restore(); return this; }
  rect(x, y, w, h, f, r = 0) { const c = this.c, t = this.haut(y, h); c.fillStyle = this.encre(f, x, t, w, h); if (r) { c.beginPath(); c.roundRect(x, t, w, h, r); c.fill(); } else c.fillRect(x, t, w, h); return this; }
  bord(x, y, w, h, f, e = 0.05, r = 0) { const c = this.c, t = this.haut(y, h); c.strokeStyle = f; c.lineWidth = e; c.beginPath(); c.roundRect(x, t, w, h, r); c.stroke(); return this; }
  rond(x, y, a, f, b = a, rot = 0) { const c = this.c, Y = this.sens * y; c.fillStyle = this.encre(f, x - a, Y - b, 2 * a, 2 * b); c.beginPath(); c.ellipse(x, Y, a, b, rot * this.sens, 0, TAU); c.fill(); return this; }
  anneau(x, y, a, f, e = 0.05, b = a, d = 0, g = TAU) { const c = this.c; c.strokeStyle = f; c.lineWidth = e; c.beginPath(); c.ellipse(x, this.sens * y, a, b, 0, d, g); c.stroke(); return this; }
  chemin(L, lisse = false, ferme = true) { const c = this.c, s = this.sens; c.beginPath(); if (!lisse) L.forEach(([x, y], i) => (i ? c.lineTo(x, s * y) : c.moveTo(x, s * y))); else { c.moveTo(L[0][0], s * L[0][1]); for (let i = 1; i < L.length - 1; i++) { const [a, b] = L[i], [d, e] = L[i + 1]; c.quadraticCurveTo(a, s * b, i === L.length - 2 ? d : (a + d) / 2, s * (i === L.length - 2 ? e : (b + e) / 2)); } } if (ferme) c.closePath(); return c; }
  poly(L, f, lisse = false) { const X = L.map((p) => p[0]), Y = L.map((p) => this.sens * p[1]), x = min(...X), y = min(...Y); const e = this.encre(f, x, y, max(...X) - x, max(...Y) - y); this.chemin(L, lisse).fillStyle = e; this.c.fill(); return this; }
  trait(L, f, e = 0.05, lisse = false) { const c = this.chemin(L, lisse, false); c.strokeStyle = f; c.lineWidth = e; c.stroke(); return this; }
  halo(x, y, r, f, a = 0.6, b = r) { const c = this.c; c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha *= a; c.translate(x, this.sens * y); c.scale(1, b / r); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, f); g.addColorStop(0.35, voile(f, 0.42)); g.addColorStop(1, voile(f, 0)); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); return this; }
  ombre(x, y, r, a = 0.4, b = r, f = '#0A0620') { const c = this.c; c.save(); c.globalAlpha *= a; c.translate(x, this.sens * y); c.scale(1, b / r); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, f); g.addColorStop(0.55, voile(f, 0.6)); g.addColorStop(1, voile(f, 0)); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); return this; }
  txt(t, x, y, h, f, { police = TITRE, large, contour, ep = 0.12, a = 'center', rot = 0, gras = '' } = {}) {
    if (this.nomme(t, x, y, h, large)) return this; const c = this.c, k = h / 100; c.save(); c.translate(x, this.sens * y); c.rotate(rot); c.scale(k, k); c.font = `${gras} 100px ${police}`; c.textAlign = a; c.textBaseline = 'middle'; const l = large ? large / k : undefined;
    if (contour) { c.strokeStyle = contour; c.lineWidth = ep * 100; c.strokeText(t, 0, 0, l); } if (f) { c.fillStyle = f; c.fillText(t, 0, 0, l); } c.restore(); return this;
  }
  // Le mot qu'on allait écrire est le nom du jeu : on retient sa place, logo.js y posera le logo
  nomme(t, x, y, h, large = 1e4) { if (!this.nom || t !== this.nom) return false; this.place = { x, y, l: min(5.75 * h, large) }; return true; }
  // Tube de néon : une lueur large, une couleur, un cœur presque blanc
  neon(f, dessin, e = 0.09, vif = 1) { const c = this.c; c.save(); c.globalCompositeOperation = 'screen'; for (const [k, a] of [[7, 0.1], [4, 0.17], [2.2, 0.3]]) { c.strokeStyle = voile(f, a * vif); c.lineWidth = e * k; dessin(c); c.stroke(); } c.restore(); c.strokeStyle = vif > 0.5 ? f : teinte(f, -0.25); c.lineWidth = e; dessin(c); c.stroke(); if (vif > 0.5) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = e * 0.4; dessin(c); c.stroke(); } return this; }
  neonTxt(t, x, y, h, f, { police = TITRE, large, vif = 1, rot = 0 } = {}) {
    if (this.nomme(t, x, y, h, large)) return this; const c = this.c, k = h / 100; c.save(); c.translate(x, this.sens * y); c.rotate(rot); c.scale(k, k); c.font = `100px ${police}`; c.textAlign = 'center'; c.textBaseline = 'middle'; const l = large ? large / k : undefined;
    c.save(); c.globalCompositeOperation = 'screen'; for (const [e, a] of [[44, 0.1], [26, 0.16], [13, 0.3]]) { c.strokeStyle = voile(f, a * vif); c.lineWidth = e; c.strokeText(t, 0, 0, l); } c.restore(); c.strokeStyle = f; c.lineWidth = 5; c.strokeText(t, 0, 0, l); c.fillStyle = vif > 0.5 ? 'rgba(255,255,255,.92)' : voile(f, 0.35); c.fillText(t, 0, 0, l); c.restore(); return this;
  }
  grain(a = 0.06, x = -40, y = -20, w = 80, h = 40) {
    if (!grain) { grain = document.createElement('canvas'); grain.width = grain.height = 256; const g = grain.getContext('2d'), d = g.createImageData(256, 256), r = alea(3); for (let i = 0; i < d.data.length; i += 4) { const v = r() > 0.5 ? 255 : 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = r() * 255; } g.putImageData(d, 0, 0); }
    const c = this.c; c.save(); c.globalAlpha = a; c.globalCompositeOperation = 'overlay'; const p = c.createPattern(grain, 'repeat'); p.setTransform(new DOMMatrix().scale(1.4 / this.u)); c.fillStyle = p; c.fillRect(x, y, w, h); c.restore(); return this;
  }
  // ---------- motifs ----------
  semis(n, f) { for (let i = 0, m = Math.ceil(n * this.q); i < m; i++) f(this.r, i); return this; }
  etoiles(n, x, y, w, h, coul = ['#FFFFFF', '#FFE9B8', '#BFD8FF']) { return this.semis(n, (r, i) => { const s = 0.015 + r() ** 5 * 0.07, X = x + r() * w, Y = y + r() * h; if (s > 0.05) this.halo(X, Y, s * 6, coul[i % coul.length], 0.5); this.avec(0.45 + r() * 0.55, () => this.rond(X, Y, s, coul[i % coul.length])); }); }
  nuage(x, y, l, h, clair = '#FFFFFF', sombre = '#C9D6EE', n = 9) { const r = this.r; for (const [f, dy, k] of [[sombre, -0.12, 1], [clair, 0, 0.92]]) for (let i = 0; i < n; i++) { const q = (i + 0.5) / n, d = S(q * PI), R0 = h * (0.3 + 0.42 * d) * (0.8 + 0.4 * r()) * k, X = x + (q - 0.5) * l, Y = y + dy * h + R0 * 0.45; this.rond(X, Y, R0 * 1.25, ['r', f, [0.72, f], [1, voile(f, 0)]], R0); } return this; }
  briques(x, y, w, h, { l = 0.62, e = 0.24, joint = '#5A2A22', tons = ['#A4482F', '#B8553A', '#8F3A28', '#C26245'], usure = 0.12 } = {}) {
    this.rect(x, y, w, h, joint); const r = this.r, j = 0.026; for (let k = 0, b = y; b < y + h; b += e, k++) for (let a = x - (k % 2 ? l / 2 : 0); a < x + w; a += l) { const X = max(x, a), W = min(x + w, a + l - j) - X; if (W <= 0) continue; const f = tons[floor(r() * tons.length)], H = min(e - j, y + h - b); this.rect(X, b, W, H, f); if (this.q > 0.5) { this.rect(X, b + H - 0.03, W, 0.03, 'rgba(255,220,190,.16)'); this.rect(X, b, W, 0.035, 'rgba(30,0,10,.2)'); if (r() < usure) this.rect(X, b, W, H, 'rgba(20,5,20,.22)'); } } return this;
  }
  // Planches : verticales (sinon horizontales), veinées
  planches(x, y, w, h, { l = 0.9, tons = ['#8A5630', '#7C4B28', '#96613A'], fente = '#3E2314', debout = true, veine = 0.16, coupe = 0 } = {}) {
    const r = this.r, long = debout ? w : h; for (let a = 0, i = 0; a < long; a += l, i++) { const f = tons[floor(r() * tons.length)], W = min(l, long - a), X = debout ? x + a : x, Y = debout ? y : y + a, A = debout ? W : w, B = debout ? h : W; this.rect(X, Y, A, B, f);
      if (this.q > 0.4) for (let k = 0; k < 4; k++) { const q = (0.12 + r() * 0.76) * W, o = r() * 0.05 * W, z = r() * 9; const L = []; for (let m = 0; m <= 8; m++) { const d = q + S(m * 1.3 + z) * o; L.push(debout ? [X + d, Y + (m / 8) * B] : [X + (m / 8) * A, Y + d]); } this.trait(L, k % 2 ? `rgba(40,15,5,${veine})` : `rgba(255,225,180,${veine * 0.6})`, 0.02 + r() * 0.03, true); }
      this.rect(X, Y, debout ? 0.03 : A, debout ? B : 0.03, fente); if (debout) this.rect(X + 0.03, Y, 0.03, B, 'rgba(255,230,190,.12)'); else this.rect(X, Y + 0.03, A, 0.025, 'rgba(255,230,190,.12)');
      if (coupe) for (let m = r() * coupe; m < (debout ? B : A); m += coupe * (0.7 + r() * 0.6)) this.rect(debout ? X : X + m, debout ? Y + m : Y, debout ? A : 0.025, debout ? 0.025 : B, fente); } return this;
  }
  guirlande(a, b, creux, n, coul, { fil = '#2B2B3F', t = 0.12, lum = true, forme: g = null } = {}) { const P = (k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - 4 * creux * k * (1 - k)], L = []; for (let i = 0; i <= 24; i++) L.push(P(i / 24)); this.trait(L, fil, 0.035); for (let i = 0; i < n; i++) { const [x, y] = P((i + 0.5) / n), f = coul[i % coul.length]; if (g) g(x, y, f, i); else { if (lum) this.halo(x, y - t, t * 5, f, 0.55); this.rond(x, y - t * 1.1, t, ['r', '#FFFFFF', [0.35, teinte(f, 0.12)], f], t * 1.25); } } return this; }
  cadre(x, y, w, h, f = '#C99A3A', e = 0.14, dedans = null) { this.ombre(x + w / 2 + 0.1, y + h / 2 - 0.12, w * 0.72, 0.45, h * 0.72); this.rect(x, y, w, h, ['v', teinte(f, 0.16), f, teinte(f, -0.16)], 0.05); this.rect(x + e, y + e, w - 2 * e, h - 2 * e, teinte(f, -0.25)); if (dedans) this.decoupe(x + e * 1.2, y + e * 1.2, w - 2.4 * e, h - 2.4 * e, () => dedans(x + w / 2, y + h / 2, w - 2.4 * e, h - 2.4 * e)); return this; }
  fanions(a, b, creux, n, coul, t = 0.5) { return this.guirlande(a, b, creux, n, coul, { fil: '#FFF4E0', forme: (x, y, f) => { this.poly([[x - t * 0.42, y], [x + t * 0.42, y], [x, y - t]], ['v', f, teinte(f, -0.08)]); } }); }
  // Têtes et épaules de spectateurs, éclairées par-derrière
  foule(x, y, w, n, coul, { t = 0.42, lisere = null, chapeaux = true, oreilles = true } = {}) { const r = this.r; for (let i = 0; i < n; i++) { const X = x + ((i + 0.5 + (r() - 0.5) * 0.4) / n) * w, k = t * (0.85 + r() * 0.3), Y = y + (r() - 0.5) * t * 0.5, f = coul[floor(r() * coul.length)]; if (lisere) { this.rond(X, Y + k * 0.06, k * 0.55, lisere); this.rond(X, Y - k * 1.24, k * 0.95, lisere, k * 0.9); } this.rond(X, Y, k * 0.52, f); this.rond(X, Y - k * 1.32, k * 0.92, f, k * 0.9); const q = r(); if (chapeaux && q < 0.16) this.poly([[X - k * 0.4, Y + k * 0.3], [X + k * 0.4, Y + k * 0.3], [X + k * 0.05, Y + k * 1.2]], f); else if (chapeaux && oreilles && q < 0.3) { this.rond(X - k * 0.42, Y + k * 0.46, k * 0.2, f); this.rond(X + k * 0.42, Y + k * 0.46, k * 0.2, f); } else if (chapeaux && q > 0.3 && q < 0.42) { this.rect(X - k * 0.4, Y + k * 0.32, k * 0.8, k * 0.46, f); this.rect(X - k * 0.7, Y + k * 0.3, k * 1.4, k * 0.12, f); } } return this; }
  sapin(x, y, h, f, neige = null) { const n = 4; for (let i = 0; i < n; i++) { const b = y + h * (0.1 + i * 0.21), l = h * (0.3 - i * 0.058), t = b + h * 0.36; this.poly([[x - l, b], [x - l * 0.45, b + h * 0.02], [x, b - h * 0.02], [x + l * 0.45, b + h * 0.02], [x + l, b], [x, t]], ['v', teinte(f, 0.05), teinte(f, -0.05)]); if (neige) this.poly([[x - l * 0.62, b + h * 0.13], [x - l * 0.2, b + h * 0.1], [x + l * 0.1, b + h * 0.15], [x + l * 0.4, b + h * 0.18], [x, t]], neige); } return this; }
  colline(L, f) { return this.poly([[L[0][0], -1], ...L, [L[L.length - 1][0], -1]], f, true); }
}
// Pastille de réponse : lettre marine sur blanc, cerclée de la couleur. Lisible sur n'importe quel support.
function pastille(P, x, y, t, marque, c, { fond = '#FFFDF6', encre = '#1B1F4B' } = {}) { P.ombre(x + t * 0.06, y - t * 0.08, t * 0.78, 0.45); P.rond(x, y, t * 0.6, teinte(c, -0.16)); P.rond(x, y, t * 0.54, fond); P.anneau(x, y, t * 0.47, c, t * 0.05); P.txt(marque, x, y - t * 0.045, t * 0.78, encre); }

// ---------------------------------------------------------------- atelier 3D
const plat = (g) => { const x = g.index ? g.toNonIndexed() : g.clone(); for (const a of Object.keys(x.attributes)) if (!['position', 'normal', 'uv'].includes(a)) x.deleteAttribute(a); if (!x.attributes.uv) x.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(x.attributes.position.count * 2), 2)); return x; };
const _M = new THREE.Matrix4(), _P = new THREE.Vector3(), _Q = new THREE.Quaternion(), _E = new THREE.Euler(), _S = new THREE.Vector3();
const matrice = ([x, y, z] = [0, 0, 0], r = [0, 0, 0], s = 1) => _M.compose(_P.set(x, y, z), _Q.setFromEuler(_E.set(...r)), Array.isArray(s) ? _S.set(...s) : _S.setScalar(s));
const cube = () => (cube.g ||= Object.assign(new THREE.BoxGeometry(1, 1, 1), { userData: { partage: true } })); // six faces, pour ce qui vole par centaines
// Tour de potier : profil [[rayon, hauteur]…] du bas vers le haut
const tour = (L, n = 32) => new THREE.LatheGeometry(L.map(([a, b]) => new THREE.Vector2(max(0.0001, a), b)), n);
// Ramasse des pièces, les peint par sommets (un peu plus sombres en bas) et les soude par matière
class Montage {
  constructor(K) { this.K = K; this.par = new Map(); }
  add(g, c, { p, r, s, bas = 0.2 } = {}, m = 'vinyle') {
    const x = plat(g), b = (x.computeBoundingBox(), x.boundingBox), h = b.max.y - b.min.y || 1; teindre(x, c); if (bas && m !== 'lueur') { const q = x.attributes.color, y = x.attributes.position; for (let i = 0; i < q.count; i++) { const k = 1 - bas * (1 - (y.getY(i) - b.min.y) / h) ** 1.5; q.setXYZ(i, q.getX(i) * k, q.getY(i) * k, q.getZ(i) * k); } }
    const M = matrice(p, r, s); x.applyMatrix4(M); if (M.determinant() < 0) { const a = x.attributes; for (const k in a) { const t = a[k], n = t.itemSize; for (let i = 0; i < t.count; i += 3) for (let j = 0; j < n; j++) { const u = t.array[i * n + j]; t.array[i * n + j] = t.array[(i + 1) * n + j]; t.array[(i + 1) * n + j] = u; } } }
    if (!this.par.has(m)) this.par.set(m, []); this.par.get(m).push(x); return this;
  }
  geometrie() { const g = mergeGeometries([...this.par.values()].flat()); this.par.forEach((l) => l.forEach((x) => x.dispose())); this.par.clear(); return g; }
  fin(parent = this.K.g, { ombre = false, recoit = false } = {}) { const out = []; this.par.forEach((l, m) => { const x = new THREE.Mesh(mergeGeometries(l), this.K.mat(m)); l.forEach((g) => g.dispose()); x.castShadow = ombre && m !== 'lueur'; x.receiveShadow = recoit; parent.add(x); out.push(x); }); this.par.clear(); return out; }
}
// Une foule d'objets identiques en un seul appel de dessin
class Essaim {
  constructor(g, m, n, parent, coul = null) { if (m.vertexColors && !g.attributes.color) { g = teindre(g.clone(), '#fff'); g.userData = {}; /* la copie est à nous : elle sera rendue */ } const x = (this.m = new THREE.InstancedMesh(g, m, n)); x.frustumCulled = false; this.n = n; this.L = Array.from({ length: n }, (_, i) => ({ i })); if (coul) for (let i = 0; i < n; i++) x.setColorAt(i, _k.set(Array.isArray(coul) ? coul[i % coul.length] : coul(i))); parent.add(x); }
  poser(i, x, y, z, s = 1, rx = 0, ry = 0, rz = 0) { this.m.setMatrixAt(i, matrice([x, y, z], [rx, ry, rz], s)); return this; }
  cacher(i) { return this.poser(i, 0, -50, 0, 0.0001); }
  teinter(i, c) { this.m.setColorAt(i, _k.set(c)); this.m.instanceColor.needsUpdate = true; return this; }
  maj() { this.m.instanceMatrix.needsUpdate = true; return this; }
}
// Gerbe : confettis, flocons, plumes… lancés d'un point, soumis à leur pesanteur
class Gerbe {
  constructor(K, g, { n = 140, coul = ['#FFFFFF'], s = 0.14, pes = 6, d = 1.8, lum = false, tourne = 5, air = 0.6, v = [3, 6, 3], droit = false } = {}) { Object.assign(this, { pes, d, s, tourne, air, v, k: 0, biais: droit ? 0.5 : 6 }); this.E = new Essaim(g, lum ? K.mat('lueur') : K.mat('vinyle'), n, K.g, coul); for (let i = 0; i < n; i++) { this.E.cacher(i); this.E.L[i].t = 9; } this.E.maj(); this.vifs = 0; this.E.m.visible = false; }
  lancer(n, { x = 0, y = 1, z = 0, r = 0.6, h = 0.3, v = this.v, s = this.s, d = this.d, pes = this.pes, retard = 0, dir = null } = {}) { for (let i = 0; i < n; i++) { const o = this.E.L[this.k = (this.k + 1) % this.E.n], a = R() * TAU, q = Math.sqrt(R()) * r; Object.assign(o, { x: x + C(a) * q, y: y + (R() - 0.5) * h, z: z + S(a) * q, vx: (dir ? dir[0] : 0) + (R() - 0.5) * 2 * v[0], vy: v[1] * (0.55 + R() * 0.6), vz: (dir ? dir[1] : 0) + (R() - 0.5) * 2 * v[2], s: s * (0.7 + R() * 0.6), d: d * (0.75 + R() * 0.5), pes, t: -retard * R(), a: (R() - 0.5) * this.biais, b: (R() - 0.5) * this.biais, w: (R() - 0.5) * 2 * this.tourne }); } this.vifs = 1; this.E.m.visible = true; }
  tic(dt) { if (!this.vifs) return; let n = 0; for (const o of this.E.L) { if (o.t >= (o.d || 0)) { if (!o.nul) { o.nul = true; this.E.cacher(o.i); } continue; } n++; o.nul = false; if ((o.t += dt) < 0) { this.E.cacher(o.i); continue; } const f = Math.exp(-this.air * dt); o.vx *= f; o.vz *= f; o.vy = o.vy * f - o.pes * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.a += o.w * dt; o.b += o.w * 0.7 * dt; const q = o.t / o.d, k = o.s * min(1, q * 8) * (q > 0.75 ? (1 - q) * 4 : 1); this.E.poser(o.i, o.x, o.y, o.z, max(0.0001, k), o.a, o.b, o.a * 0.6); } this.vifs = n; this.E.m.visible = n > 0; this.E.maj(); }
}

class Kit {
  constructor(D) { this.D = D; this.g = new THREE.Group(); this.mats = new Map(); this.toiles = []; this.jobs = []; this.gerbes = []; }
  mat(nom) {
    if (this.mats.has(nom)) return this.mats.get(nom);
    const m = nom === 'lueur' ? new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false }) : nom === 'mat' ? new THREE.MeshLambertMaterial({ vertexColors: true }) : nom === 'metal' ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.55 }) : nom === 'verre' ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, transparent: true, opacity: 0.45, depthWrite: false }) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.36 });
    m.userData.partage = true; this.mats.set(nom, m); return m;
  }
  propre(nom, m) { if (!this.mats.has(nom)) { m = m(); m.userData.partage = true; this.mats.set(nom, m); } return this.mats.get(nom); } // une matière à soi, partagée par ses supports
  // Une toile peinte en mètres (l × h), à « u » pixels par mètre
  toile(l, h, u, peindre, { sens = -1, centre = true, repete = null, graine = 7, q = 1, garder = true } = {}) {
    const c = document.createElement('canvas'); c.width = Math.round(l * u); c.height = Math.round(h * u); const x = c.getContext('2d'), faire = () => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); peindre(new Pinceau(x, { u, ox: centre ? c.width / 2 : 0, oy: sens < 0 ? c.height : centre ? c.height / 2 : 0, sens, graine, q }), l, h); }; faire();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (repete) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repete); } t.repeindre = () => { faire(); t.needsUpdate = true; }; if (garder) this.toiles.push(t); return t;
  }
  montage() { return new Montage(this); }
  essaim(g, m, n, coul, parent = this.g) { return new Essaim(g, typeof m === 'string' ? this.mat(m) : m, n, parent, coul); }
  gerbe(g, o) { const x = new Gerbe(this, g, o); this.gerbes.push(x); return x; }
  maille(g, m, { p, r, s, ombre = false, parent = this.g } = {}) { const x = new THREE.Mesh(g, typeof m === 'string' ? this.mat(m) : m); if (p) x.position.set(...p); if (r) x.rotation.set(...r); if (s !== undefined) Array.isArray(s) ? x.scale.set(...s) : x.scale.setScalar(s); x.castShadow = ombre; parent.add(x); return x; }
  // Panneau peint (sans éclairage) : découpé par la transparence, ou lumineux (additif)
  panneau(l, h, t, { p, r, lum = false, op = 1, parent = this.g, double = false } = {}) { return this.maille(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: op, alphaTest: lum ? 0 : 0.35, depthWrite: !lum, blending: lum ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: false, fog: false, side: double ? THREE.DoubleSide : THREE.FrontSide }), { p, r, parent }); }
  // Lueur ronde, additive : la triche qui remplace une lampe
  lueur(x, y, z, t, c, op = 0.6, parent = this.g) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.rond, color: c, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); m.position.set(x, y, z); m.scale.setScalar(t); parent.add(m); return m; }
  get rond() { return this._rond ||= this.toile(1, 1, 128, (P) => { const c = P.c, g = c.createRadialGradient(0, -0.5, 0, 0, -0.5, 0.5); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.5)'); g.addColorStop(0.6, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-0.5, -1, 1, 1); }); }
  // Cône de lumière (projecteur, faisceau) : pointe en haut, à l'origine
  faisceau(c, long = 15, large = 1.9, op = 0.3) { const g = new THREE.CylinderGeometry(0.12, large, long, 28, 1, true); g.translate(0, -long / 2, 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: this._deg ||= this.toile(0.1, 1, 128, (P) => P.rect(-0.1, 0, 0.2, 1, ['v', 'rgba(255,255,255,.6)', 'rgba(255,255,255,0)'])), color: c, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, toneMapped: false })); this.g.add(m); return m; }
  // Nappes de brume qui glissent
  brume(n, c, { y = 1, op = 0.2, t = 9, z = [-13, -8], x = 17 } = {}) { const L = Array.from({ length: n }, (_, i) => { const m = this.lueur((i / n - 0.5) * 2 * x, y + (i % 3) * 0.4, lerp(z[0], z[1], (i * 0.618) % 1), t, c, op); m.scale.y = t * 0.34; m.material.blending = THREE.NormalBlending; m.userData.v = 0.25 + (i % 4) * 0.12; return m; }); return (dt, k = 1) => L.forEach((m) => { m.position.x += m.userData.v * dt; if (m.position.x > x) m.position.x = -x; m.material.opacity = op * k * min(1, (x - abs(m.position.x)) / 4); }); }
  repeindre() { this.toiles.forEach((t) => t.repeindre()); }
  detruire() { this.g.traverse((o) => { if (o.isInstancedMesh) o.dispose(); }); jeter(this.g); this.toiles.forEach((t) => t.dispose()); this.mats.forEach((m) => { m.map?.dispose(); m.dispose(); }); this.toiles = []; }
}

// ---------------------------------------------------------------- pièces communes aux supports
// Flanc tourné : profil [[part du rayon, part de la hauteur]…] du bas vers le haut, peint en mètres, x = 0 bien en face
function flanc(K, { r, h, y = 0, profil = [[1.02, 0], [1, 1]], peindre, matiere, n = 56, g }) {
  const G = tour(profil.map(([a, b]) => [a * r, b * h]), n), uv = G.attributes.uv, p = G.attributes.position; for (let i = 0; i < uv.count; i++) uv.setY(i, p.getY(i) / h);
  const l = TAU * r, t = K.toile(l, h, min(2048 / l, 260), peindre, { garder: false }), m = new THREE.Mesh(G, matiere ? matiere(t) : new THREE.MeshStandardMaterial({ map: t, roughness: 0.38 })); m.rotation.y = PI + (K.cap || 0); m.position.y = y; m.castShadow = m.receiveShadow = true; g.add(m); return m;
}
// Dessus plat, exactement à la hauteur y
function dessus(K, { r, y, peindre, g, rug = 0.6 }) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshStandardMaterial({ map: K.toile(2 * r, 2 * r, 512 / (2 * r), peindre, { sens: 1, garder: false }), roughness: rug })); m.rotation.set(-PI / 2, 0, K.cap || 0); m.position.y = y; m.receiveShadow = true; g.add(m); return m; }
// Éclats : des morceaux instanciés qui partent en gerbe, dans le repère du support
function eclats(K, g, geom, { n = 22, coul, r, h, s = 0.3, v = 5, mat = 'vinyle', sol = 0.1 }) {
  const E = new Essaim(geom, K.mat(mat), n, g, coul); E.m.castShadow = false; for (let i = 0; i < n; i++) E.cacher(i); E.maj(); E.m.visible = false; let actif = false;
  return { partir() { actif = E.m.visible = true; E.L.forEach((o, i) => { const a = (i / n) * TAU + R() * 0.4; Object.assign(o, { x: C(a) * r * 0.8, y: h * (0.2 + R() * 0.7), z: S(a) * r * 0.8, vx: C(a) * v * (0.4 + R() * 0.6), vy: v * (0.5 + R() * 0.7), vz: S(a) * v * (0.4 + R() * 0.6), a: R() * 6, w: (R() - 0.5) * 16, s: s * (0.6 + R() * 0.7) }); }); }, tic(dt) { if (!actif) return; let vifs = 0; E.L.forEach((o, i) => { if (o.y > sol || o.vy > 0) { vifs++; o.vy -= 17 * dt; o.x += o.vx * dt; o.y = max(sol, o.y + o.vy * dt); o.z += o.vz * dt; o.a += o.w * dt; } E.poser(i, o.x, o.y, o.z, o.s, o.a, o.a * 0.7, 0); }); E.maj(); if (!vifs) actif = false; } };
}
// Trajet de la grande canne de théâtre : elle accroche, soulève, recule derrière les autres, puis file en coulisse
function trajetCrochet(t, x0) { const c = sign(x0) || 1, a = lisse((t - 0.28) / 0.3), b = max(0, t - 0.5); return { x: c * b * b * 24, y: a * 0.35, z: -4.4 * lisse((t - 0.32) / 0.5), a: -c * 0.45 * a, fini: abs(x0 + c * b * b * 24) > 15 }; }
// Petite géométrie multicolore avec sa lumière peinte dans les sommets : pour les objets sans éclairage (lumières du chrono)
function cuire(L) { const M = new Montage(null); L.forEach(([g, c, o]) => { M.add(g, c, { bas: 0, ...o }, 'x'); }); const g = M.geometrie(), n = g.attributes.normal, q = g.attributes.color, l = V3(0.35, 0.75, 0.56); for (let i = 0; i < q.count; i++) { const d = max(0, n.getX(i) * l.x + n.getY(i) * l.y + n.getZ(i) * l.z), k = 0.5 + 0.55 * d, b = d > 0.93 ? (d - 0.93) * 6 : 0; q.setXYZ(i, q.getX(i) * k + b, q.getY(i) * k + b, q.getZ(i) * k + b); } return g; }
const CLAIR = new THREE.Color(2.6, 2.6, 2.6); // plus que blanc : une bande claire sur une lumière colorée
// Rideau de velours en deux pans, ouvert par « o » (0 à 1)
function velours(K, c, frange = null, { l = 3.4, h = 5.2, z = -10.2, y = 2.6 } = {}) {
  const pans = [-1, 1].map((k) => { const g = new THREE.PlaneGeometry(l, h, 60, 1), p = g.attributes.position, q = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const f = S(p.getX(i) * 5.2); p.setZ(i, f * 0.16); _k.set(p.getY(i) < 0 && frange ? teinte(c, -0.06) : c).multiplyScalar(0.72 + 0.34 * (f * 0.5 + 0.5)); _k.toArray(q, i * 3); } g.setAttribute('color', new THREE.BufferAttribute(q, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, K.propre('velours', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, side: THREE.DoubleSide }))); m.position.set(k * (l / 2 - 0.08), y, z); m.receiveShadow = true; K.g.add(m); if (frange) { const f = new THREE.Mesh(new THREE.BoxGeometry(l, 0.22, 0.1), K.propre('frange', () => new THREE.MeshStandardMaterial({ color: frange, roughness: 0.4 }))); f.position.set(0, -h / 2 + 0.14, 0.12); m.add(f); } return m; });
  return (o) => pans.forEach((m, i) => { m.position.x = (i ? 1 : -1) * (l / 2 - 0.08 + o * 1.35); m.scale.x = 1 - o * 0.42; });
}
// Une porte à charnière (k : côté de la charnière) : on fournit la maille, centrée sur le battant
function charniere(K, x, z, l, k = -1) { const g = new THREE.Group(); g.position.set(x + (k * l) / 2, 0, z); K.g.add(g); const d = new THREE.Group(); d.position.x = (-k * l) / 2; g.add(d); return { g: d, ouvrir(o, a = 1.75) { g.rotation.y = -k * -a * o; } }; }
// Boîte peinte : face avant, côtés et dessus sur une seule toile, donc un seul appel de dessin. face/cote/dessus(P, largeur, hauteur) peignent en mètres, x centré, y depuis le bas.
function boitePeinte(K, { l, h, p, y = 0, u = 190, face, cote, haut, g, rug = 0.4, matiere }) {
  const H = max(h, p), t = K.toile(2 * l + p, H, min(u, 2048 / (2 * l + p)), (P) => { P.decoupe(0, 0, l, h, () => P.tourne(l / 2, 0, 0, () => face(P, l, h))); P.decoupe(l, 0, p, h, () => P.tourne(l + p / 2, 0, 0, () => (cote || face)(P, p, h))); P.decoupe(l + p, 0, l, p, () => P.tourne(l + p + l / 2, 0, 0, () => haut(P, l, p))); }, { centre: false, garder: false }), G = new THREE.BoxGeometry(l, h, p), q = G.attributes.uv, T = 2 * l + p, R4 = { f: [0, 0, l, h], c: [l, 0, p, h], d: [l + p, 0, l, p] };
  ['c', 'c', 'd', 'c', 'f', 'c'].forEach((k, i) => { const [a, b, w, hh] = R4[k]; for (let j = 0; j < 4; j++) q.setXY(i * 4 + j, (a + q.getX(i * 4 + j) * w) / T, (b + q.getY(i * 4 + j) * hh) / H); });
  const m = new THREE.Mesh(G, matiere ? matiere(t) : new THREE.MeshStandardMaterial({ map: t, roughness: rug })); m.position.y = y + h / 2; m.castShadow = m.receiveShadow = true; g.add(m); return m;
}
// Paquet cadeau (décor) : boîte, couvercle, ruban et nœud
function paquet(M, x, y, z, l, h, c, ruban, a = 0, p = l) { const q = (g, f, px, py, pz, s, r = [0, 0, 0]) => { const X = x + px * C(a) + pz * S(a), Z = z - px * S(a) + pz * C(a); M.add(g, f, { p: [X, y + py, Z], r: [r[0], a + r[1], r[2]], s }); }; q(geo.boite(0.05), c, 0, h * 0.42, 0, [l * 0.94, h * 0.84, p * 0.94]); q(geo.boite(0.05), teinte(c, 0.06), 0, h * 0.89, 0, [l, h * 0.22, p]); q(geo.boite(0.05), ruban, 0, h * 0.5, 0, [l * 0.17, h * 1.015, p * 1.015]); q(geo.boite(0.05), ruban, 0, h * 0.5, 0, [l * 1.015, h * 1.01, p * 0.17]); for (const k of [-1, 1]) q(geo.tore(0.3, TAU, 18), ruban, k * l * 0.16, h + l * 0.09, 0, [l * 0.14, l * 0.09, l * 0.13], [0, 0.3 * k, k * 0.5]); q(geo.boule(10), ruban, 0, h + l * 0.05, 0, l * 0.08); }
// Bougie avec sa flamme
const flammeG = () => { const g = geo.meche().clone(); g.userData = {}; return g; };
// Ballon gonflé : poire et nœud
const ballonG = () => new Montage(null).add(tour([[0.02, -1.25], [0.12, -1.22], [0.1, -1.12], [0.05, -1.08], [0.45, -0.8], [0.85, -0.2], [0.98, 0.3], [0.86, 0.72], [0.5, 0.98], [0, 1.06]], 20), '#FFFFFF', { bas: 0.25 }).geometrie();
// Troncs, feuillages en boules, touffes : pour les plein air
function arbre(M, x, z, h, tronc, feuilles, { t = 1, y = 0, graine = 3 } = {}) { const r = alea(graine); M.add(fuseau([[x, y, z], [x + 0.15, y + h * 0.35, z], [x - 0.1, y + h * 0.7, z]], 0.34 * t, 0.2 * t, { seg: 8, cotes: 8 }), tronc); for (const [a, b] of [[-0.9, 0.62], [0.95, 0.7]]) M.add(fuseau([[x, y + h * 0.45, z], [x + a * 0.6 * t, y + h * b * 0.95, z], [x + a * t, y + h * b * 1.12, z]], 0.14 * t, 0.07 * t, { seg: 6, cotes: 6 }), tronc); for (let i = 0; i < 9; i++) { const a = r() * TAU, d = i ? 0.95 + r() * 0.5 : 0; M.add(geo.boule(14), feuilles[i % feuilles.length], { p: [x + C(a) * d * t, y + h * 0.82 + (r() - 0.35) * 1.3 * t, z + S(a) * d * 0.7 * t], s: (0.75 + r() * 0.45) * t, bas: 0.35 }); } }
// De petits dessins pour les affiches et les jaquettes (tout est inventé). Chacun tient dans un carré de -1 à 1.
const ICONES = {
  frite(P) { for (let i = 0; i < 7; i++) P.tourne(-0.42 + i * 0.14, 0, (3 - i) * 0.05, () => P.rect(-0.07, -0.2, 0.14, 0.85 + (i % 3) * 0.14, ['h', '#FFE27A', '#F2AE2E'], 0.03)); P.poly([[-0.62, 0.15], [0.62, 0.15], [0.34, -0.95], [-0.34, -0.95]], ['h', '#FFFFFF', '#E6D9CF']); for (const k of [-0.3, 0, 0.3]) P.poly([[k - 0.08, 0.15], [k + 0.08, 0.15], [k * 0.6 + 0.05, -0.95], [k * 0.6 - 0.05, -0.95]], '#E8384F'); for (const k of [-1, 1]) P.rond(k * 0.2, -0.25, 0.09, '#1B1F4B', 0.12); },
  gaufre(P) { P.rect(-0.8, -0.8, 1.6, 1.6, ['v', '#F0B45E', '#C97A2C'], 0.22); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) P.rect(-0.66 + i * 0.35, -0.66 + j * 0.35, 0.26, 0.26, '#A65E1E', 0.05); P.rond(0, 0.55, 0.62, '#FFF8EC', 0.3); P.rond(-0.3, 0.75, 0.3, '#FFFFFF'); P.rond(0.2, 0.82, 0.34, '#FFFFFF'); P.rond(0.1, 1, 0.14, '#E8384F'); },
  moule(P) { P.rond(-0.3, 0.1, 0.42, ['r', '#5A6BB8', '#1E2558'], 0.9, 0.5); P.rond(0.3, 0.1, 0.42, ['r', '#5A6BB8', '#1E2558'], 0.9, -0.5); P.rond(0, -0.05, 0.3, '#FF9A4A', 0.55); for (const k of [-1, 1]) { P.rond(k * 0.14, 0.22, 0.15, '#FFFFFF'); P.rond(k * 0.14, 0.2, 0.07, '#1B1F4B'); } },
  cuistax(P) { P.rect(-0.85, -0.45, 1.7, 0.3, '#E8384F', 0.1); P.rect(-0.75, 0.55, 1.5, 0.14, '#FFD24A', 0.05); for (const k of [-0.65, 0.6]) P.rect(k, -0.2, 0.06, 0.8, '#FFFFFF'); P.rect(-0.45, -0.18, 0.36, 0.45, '#2D6CDF', 0.06); P.rect(0.1, -0.18, 0.36, 0.45, '#2D6CDF', 0.06); for (const k of [-0.58, 0.58]) { P.rond(k, -0.55, 0.3, '#22264E'); P.rond(k, -0.55, 0.15, '#E6E9F4'); } },
  soucoupe(P) { P.poly([[-0.35, -0.05], [0.35, -0.05], [0.8, -1], [-0.8, -1]], ['v', 'rgba(255,255,170,.85)', 'rgba(255,255,170,0)']); P.rond(0, 0.35, 0.42, ['r', '#D9FFF4', '#7FE0D0'], 0.38); P.rond(0, 0.12, 0.95, ['v', '#D5D9EE', '#7E86B8'], 0.26); for (let i = -2; i < 3; i++) P.rond(i * 0.34, 0.06, 0.08, ['#FFD24A', '#FF6FA8', '#7FE0A2'][(i + 2) % 3]); },
  fantome(P) { P.rond(0, 0.25, 0.62, '#F6F2FF', 0.7); P.rect(-0.62, -0.6, 1.24, 0.9, '#F6F2FF'); for (let i = 0; i < 4; i++) P.rond(-0.46 + i * 0.31, -0.6, 0.17, '#F6F2FF', 0.24); for (const k of [-1, 1]) { P.rond(k * 0.22, 0.35, 0.11, '#1B1F4B', 0.17); P.rond(k * 0.42, 0.1, 0.12, '#FFB3D0', 0.07); } P.rond(0, 0.02, 0.1, '#1B1F4B', 0.13); },
  micro(P) { P.tourne(0, 0, 0.5, () => { P.poly([[-0.17, 0.1], [0.17, 0.1], [0.1, -1], [-0.1, -1]], ['h', '#3A3F66', '#8088B4', '#2B2F52']); P.rond(0, 0.45, 0.42, ['r', '#FFFFFF', '#A9B1CE', '#6A7296']); for (let i = -2; i < 3; i++) { P.trait([[-0.4, 0.45 + i * 0.14], [0.4, 0.45 + i * 0.14]], 'rgba(40,45,80,.45)', 0.03); P.trait([[i * 0.14, 0.06], [i * 0.14, 0.84]], 'rgba(40,45,80,.45)', 0.03); } P.rect(-0.3, 0.02, 0.6, 0.13, '#FFC94A', 0.04); }); },
  moustache(P) { for (const k of [-1, 1]) P.poly([[0, 0.12], [k * 0.35, 0.34], [k * 0.7, 0.05], [k * 1, 0.38], [k * 0.86, -0.2], [k * 0.4, -0.3], [0, -0.08]], '#3A2018', true); for (const k of [-1, 1]) { P.anneau(k * 0.4, 0.7, 0.28, '#1B1F4B', 0.08); P.rond(k * 0.4, 0.7, 0.1, '#1B1F4B'); } P.trait([[-0.12, 0.72], [0.12, 0.72]], '#1B1F4B', 0.08); },
  parapluie(P) { P.poly([[-0.95, 0.1], [-0.7, 0.65], [0, 0.95], [0.7, 0.65], [0.95, 0.1]], ['h', '#FFC94A', '#F2A02E'], true); for (const k of [-0.63, 0, 0.63]) P.rond(k, 0.12, 0.31, '#FFC94A', 0.16); P.trait([[0, 0.1], [0, -0.75], [0.16, -0.92], [0.32, -0.75]], '#6B4024', 0.09); for (const [x, y] of [[-0.8, -0.5], [-0.45, -0.75], [0.7, -0.35], [0.55, -0.85]]) P.trait([[x, y], [x + 0.08, y + 0.28]], '#BFE3FF', 0.07); },
  chat(P) { P.rond(0, -0.1, 0.72, ['r', '#FFC07A', '#F09A44'], 0.66); for (const k of [-1, 1]) { P.poly([[k * 0.66, 0.1], [k * 0.72, 0.95], [k * 0.16, 0.5]], '#F09A44'); P.poly([[k * 0.56, 0.3], [k * 0.62, 0.74], [k * 0.3, 0.5]], '#FFC4CF'); P.rond(k * 0.28, 0, 0.13, '#1B1F4B', 0.18); P.rond(k * 0.24, 0.07, 0.05, '#FFFFFF'); for (const y of [-0.24, -0.34]) P.trait([[k * 0.4, y], [k * 1, y + (y + 0.29) * 2]], '#FFFFFF', 0.035); } P.poly([[-0.09, -0.2], [0.09, -0.2], [0, -0.3]], '#E8506E'); },
  coeur(P) { P.poly([[0, -0.85], [-1.05, 0.15], [-0.75, 0.95], [-0.1, 0.8], [0, 0.45]], '#FF5A8A', true); P.poly([[0, -0.85], [1.05, 0.15], [0.75, 0.95], [0.1, 0.8], [0, 0.45]], '#FF5A8A', true); P.rond(-0.42, 0.45, 0.13, 'rgba(255,255,255,.75)', 0.2, 0.6); },
  loupe(P) { P.trait([[0.3, -0.3], [0.85, -0.9]], '#6B4024', 0.24); P.rond(-0.12, 0.2, 0.68, '#FFC94A'); P.rond(-0.12, 0.2, 0.54, ['r', '#FFFFFF', '#BFE3FF']); P.rond(-0.12, 0.12, 0.2, '#1B1F4B', 0.27); P.rond(-0.05, 0.24, 0.08, '#FFFFFF'); },
  dino(P) { P.rond(-0.05, -0.3, 0.62, ['r', '#A5E08C', '#4FA84B'], 0.5); P.poly([[0.1, -0.3], [0.45, 0.2], [0.35, 0.75], [0.95, 0.75], [0.98, 0.4], [0.68, 0.3], [0.62, -0.3]], '#6CC05C', true); P.rond(0.68, 0.6, 0.34, '#7CCB6A', 0.27); P.poly([[-0.4, -0.2], [-1.05, -0.55], [-0.4, -0.65]], '#4FA84B'); for (const x of [-0.35, 0.15]) P.rect(x, -0.95, 0.26, 0.4, '#4FA84B', 0.08); P.rond(0.72, 0.7, 0.08, '#FFFFFF'); P.rond(0.74, 0.7, 0.045, '#1B1F4B'); for (let i = 0; i < 4; i++) P.poly([[-0.45 + i * 0.22, 0.1 + i * 0.03], [-0.25 + i * 0.22, 0.14 + i * 0.03], [-0.35 + i * 0.22, 0.4 + i * 0.05]], '#FFC94A'); },
  reveil(P) { for (const k of [-1, 1]) { P.rond(k * 0.45, 0.68, 0.26, '#E8384F', 0.2, k * -0.6); P.trait([[k * 0.35, -0.6], [k * 0.55, -0.92]], '#8A2036', 0.12); } P.rond(0, 0, 0.74, '#E8384F'); P.rond(0, 0, 0.58, '#FFFDF6'); P.trait([[0, 0.38], [0, 0], [0.26, -0.12]], '#1B1F4B', 0.08); for (const k of [-1, 1]) P.rond(k * 0.24, -0.02, 0.06, '#1B1F4B'); },
};
// Affiche encadrée, avec sa petite lampe : { c: fond, i: dessin, haut, titre: [lignes], bas, encre }
function affiche(P, x, y, l, h, { c, i, haut = '', titre = [], bas = '', encre = '#FFF8E6', cadre = '#C99A3A', lampe = true }) {
  if (lampe) { P.halo(x, y + h * 0.75, l * 1.25, '#FFE2A8', 0.42); P.rect(x - 0.35, y + h + 0.16, 0.7, 0.12, teinte(cadre, -0.1), 0.05); }
  P.cadre(x - l / 2, y, l, h, cadre, 0.13, (cx, cy, w, H) => { P.rect(cx - w / 2, cy - H / 2, w, H, c); for (let a = 0; a < 12; a++) P.poly([[cx, cy + H * 0.12], [cx + C((a / 12) * TAU) * 6, cy + H * 0.12 + S((a / 12) * TAU) * 6], [cx + C(((a + 0.5) / 12) * TAU) * 6, cy + H * 0.12 + S(((a + 0.5) / 12) * TAU) * 6]], 'rgba(255,255,255,.09)'); P.tourne(cx, cy + H * 0.13, 0, () => ICONES[i](P), w * 0.33); if (haut) P.txt(haut, cx, cy + H * 0.435, H * 0.055, encre, { police: TEXTE, gras: '700', large: w * 0.86 }); titre.forEach((t, k) => P.txt(t, cx, cy - H * (0.235 + k * 0.105), H * 0.105, encre, { large: w * 0.9 })); if (bas) P.txt(bas, cx, cy - H * 0.445, H * 0.05, encre, { police: TEXTE, gras: '700', large: w * 0.86 }); });
}
// Un bruit d'ambiance de temps en temps, laissé au choix de l'interface
const parfois = (L, nom, a = 14, b = 34) => { let q = a + R() * (b - a); return (dt) => { if ((q -= dt) < 0) { q = a + R() * (b - a); L.surBruit?.(nom); return true; } return false; }; };
// Oriente un faisceau (pointe en a, base en b)
const viser = (m, a, b) => { m.position.set(...a); m.quaternion.setFromUnitVectors(V3(0, -1, 0), V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()); return m; };
// Parquet à chevrons (point de Hongrie) sur un carré centré
function chevrons(P, d, { l = 1.1, e = 0.3, pente = 0.55, tons, fente }) { P.rect(-d, -d, 2 * d, 2 * d, fente); for (let i = 0, x = -d; x < d; x += l, i++) { const k = i % 2 ? 1 : -1; for (let y = -d - l; y < d + l; y += e) { const f = tons[floor(P.r() * tons.length)], a = y + (k > 0 ? 0 : l * pente), b = y + (k > 0 ? l * pente : 0); P.poly([[x + 0.012, a + 0.014], [x + l - 0.012, b + 0.014], [x + l - 0.012, b + e - 0.014], [x + 0.012, a + e - 0.014]], f); } } }
// Plante verte à grandes feuilles
function plante(M, x, z, s = 1, pot = '#E2725B', graine = 4) { const r = alea(graine); M.add(tour([[0.42, 0], [0.62, 0.75], [0.7, 0.78], [0.7, 0.92], [0.55, 0.92], [0, 0.82]], 22), pot, { p: [x, 0, z], s }); for (let i = 0; i < 11; i++) { const a = i * 2.4, h = 1.5 + r() * 1.6, d = 0.35 + r() * 0.75; M.add(fuseau([[x, 0.8 * s, z], [x + S(a) * d * 0.4 * s, (0.8 + h * 0.6) * s, z + C(a) * d * 0.4 * s], [x + S(a) * d * s, (0.8 + h) * s, z + C(a) * d * s]], 0.045 * s, 0.03 * s, { seg: 6, cotes: 5 }), '#4C8F4A'); M.add(geo.boule(10), ['#3E8E4E', '#57AE5E', '#2F7A46'][i % 3], { p: [x + S(a) * (d + 0.24) * s, (0.8 + h + 0.05) * s, z + C(a) * (d + 0.24) * s], r: [0.9, a, 0], s: [0.3 * s, 0.52 * s, 0.06 * s] }); } }
// Bande courbe posée devant la toile de fond (mer, cascade) : x, y, largeur et hauteur en mètres de fond peint
function bande(K, x, y, l, h, m, R0 = 18.6) { const g = new THREE.CylinderGeometry(R0, R0, h, max(4, Math.round(l)), 1, true, PI - (x + l / 2) / R_FOND, l / R_FOND), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i)); return K.maille(g, m, { p: [0, y + h / 2, 0] }); }
const bandeau = (t, o = {}) => new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, ...o });
// Oiseau : corps et ailes à part, pour battre des ailes en deux appels de dessin
const mouetteG = () => new Montage(null).add(geo.boule(14), '#FFFFFF', { s: [0.26, 0.24, 0.62] }).add(geo.boule(12), '#FFFFFF', { p: [0, 0.14, 0.55], s: 0.22 }).add(geo.cone(8), '#FFB02E', { p: [0, 0.1, 0.82], r: [PI / 2, 0, 0], s: [0.08, 0.26, 0.08] }).add(geo.boite(0.3), '#8E9BB4', { p: [0, 0, -0.66], s: [0.3, 0.06, 0.34] }).add(geo.boule(6), '#1B1F4B', { p: [0.15, 0.2, 0.68], s: 0.045, bas: 0 }).add(geo.boule(6), '#1B1F4B', { p: [-0.15, 0.2, 0.68], s: 0.045, bas: 0 }).geometrie(), aileG = () => new Montage(null).add(geo.boule(10), '#B9C6DC', { p: [0.5, 0, 0], s: [0.58, 0.06, 0.24], bas: 0 }).add(geo.boule(10), '#8E9BB4', { p: [1.15, 0, -0.08], r: [0, 0.25, 0], s: [0.42, 0.05, 0.16], bas: 0 }).geometrie();
// Bouquet de palmes en arc, visibles des deux côtés : couronne de palmier ou fougère posée au sol
function bouquet(M, X, Y, Z, n, L, coul, { monte = 0.55, tombe = 1.35, large = 0.42, a0 = 0.2 } = {}) {
  for (let i = 0; i < n; i++) {
    const a = a0 + (i * TAU) / n, l = L * (1 + (i % 3) * 0.14), c = coul[i % coul.length], g = new THREE.PlaneGeometry(1, 1, 8, 2), p = g.attributes.position;
    for (let j = 0; j < p.count; j++) { const k = p.getX(j) + 0.5, w = p.getY(j), e = max(0, S(min(1, k * 1.15 + 0.08) * PI)) ** 0.7 * large; p.setXYZ(j, k * l, monte * S(k * 2.2) - k * k * tombe - abs(w) * large * 0.76, w * 2 * e); } g.computeVertexNormals(); const v = g.clone(), ix = v.index; for (let j = 0; j < ix.count; j += 3) { const t = ix.getX(j); ix.setX(j, ix.getX(j + 1)); ix.setX(j + 1, t); } v.computeVertexNormals();
    M.add(g, c, { p: [X, Y, Z], r: [0, a, 0], bas: 0.15 }); M.add(v, teinte(c, -0.07), { p: [X, Y, Z], r: [0, a, 0], bas: 0.15 });
  }
}
function palmier(M, x, z, h, pente, { feuilles = ['#3FA35A', '#58BC68', '#2F8A4C'], s = 1 } = {}) { const X = x + pente; M.add(fuseau([[x, 0, z], [x + pente * 0.25, h * 0.38, z], [x + pente * 0.62, h * 0.72, z], [X, h, z]], 0.34 * s, 0.2 * s, { seg: 26, cotes: 10 }), (u, v) => (floor(v * 2.6) % 2 ? '#B9854E' : '#A3713E')); bouquet(M, X, h, z, 9, 2.1 * s, feuilles, { monte: 0.55 * s, tombe: 1.35 * s, large: 0.42 * s }); for (let i = 0; i < 3; i++) M.add(geo.boule(10), '#8A5630', { p: [X + S(i * 2.1) * 0.25 * s, h - 0.2 * s, z + C(i * 2.1) * 0.25 * s], s: 0.2 * s }); }
const fougere = (M, x, z, s = 1, a0 = 0) => bouquet(M, x, 0.05, z, 11, 1.35 * s, ['#2F9E5A', '#5CC06A', '#1F7E4C', '#7CCB4E'], { monte: 2 * s, tombe: 1.5 * s, large: 0.26 * s, a0 });
// Une rose lancée par le public
const roseG = () => { const M = new Montage(null).add(geo.boule(10), '#E0244A', { s: [0.5, 0.42, 0.5], p: [0, 0.8, 0] }).add(geo.cyl(1, 1, 5), '#3FA35A', { s: [0.06, 1.5, 0.06], p: [0, -0.2, 0], bas: 0 }).add(geo.boule(6), '#4DB868', { s: [0.3, 0.08, 0.16], p: [0.25, -0.2, 0], r: [0, 0, 0.5], bas: 0 }); for (let i = 0; i < 5; i++) M.add(geo.boule(8), i % 2 ? '#F2506A' : '#C81E40', { p: [S(i * 1.257) * 0.34, 0.82, C(i * 1.257) * 0.34], s: [0.3, 0.38, 0.3], bas: 0.3 }); return M.geometrie(); };

export { THREE, geo, fuseau, relief, forme, etoile, coeur, teindre, jeter, lisse, mergeGeometries, N_AMPOULES, RAYON, H_SUPPORT, PI, TAU, S, C, R, abs, max, min, floor, hypot, sign, borne, lerp, V3, TITRE, TEXTE, CRAIE, MACHINE, R_FOND, L_FOND, H_FOND, alea, _k, _q, teinte, melange, srgb, voile, Pinceau, pastille, plat, matrice, cube, tour, Montage, Essaim, Gerbe, Kit, flanc, dessus, eclats, trajetCrochet, cuire, CLAIR, velours, charniere, boitePeinte, paquet, flammeG, ballonG, arbre, ICONES, affiche, parfois, viser, chevrons, plante, bande, bandeau, mouetteG, aileG, bouquet, palmier, fougere, roseG };
