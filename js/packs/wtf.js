// Pack « WTF » : huit choses qui n'ont aucune raison d'être là, et qui sont ravies d'y être.
// En tête : quelques aides partagées avec les packs aquatique, plantes et bonbons (nappe, lame, tourne, peint, tenir…).
import { THREE, geo, fuseau, relief, etoile, coeur, croixForme, toileTexture } from '../avatar/outils.js';
import { chaine, queue, pieds, bec, narines, bosse } from '../avatar/corps.js';
import { Volume } from '../avatar/volume.js';
import { minois } from '../avatar/accessoires.js';

const { sin: S, cos: C, PI, abs, max, min, floor, round, sqrt } = Math, TAU = PI * 2;
export const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ================= aides de forme =================
// Surface paramétrée : f(u, v) → [x, y, z]. ferme : le tour se referme sur lui-même. exact : garder la finesse demandée, même dans la foule (plis réguliers)
export function nappe(p, f, nu, nv, { ferme = false, exact = false } = {}) {
  const k = exact ? 1 : p.fin, N = max(ferme ? 7 : 3, round(nu * k)), M = max(2, round(nv * k)), pos = [], uv = [], idx = [];
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { pos.push(...f(i / N, j / M)); uv.push(i / N, j / M); if (i < N && j < M) { const a = j * (N + 1) + i; idx.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (ferme) { const n = g.attributes.normal; for (let j = 0; j <= M; j++) { const a = j * (N + 1), b = a + N, v = V3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); } }
  return g;
}
// Lame souple le long d'une courbe : feuille, pétale, peau de banane, ruban. large(t) : demi-largeur ; face : le côté du dessus (u > 0,5 dans « peint »)
export function lame(p, pts, large, { ep = 0.02, face = [0, 0, 1], creux = 0, nu = 10, nv = 14 } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map((q) => V3(...q))), F = V3(...face); let v0 = -1, P, B, N, w;
  return nappe(p, (u, v) => {
    if (v !== v0) { v0 = v; P = c.getPointAt(v); const t = c.getTangentAt(v); B = t.clone().cross(F).normalize(); N = B.clone().cross(t); w = max(0.003, large(v)); }
    const a = -u * TAU, x = C(a) * w, y = S(a) * ep * min(1, w / (ep * 1.6)) + creux * C(a) ** 2 * w; return [P.x + B.x * x + N.x * y, P.y + B.y * x + N.y * y, P.z + B.z * x + N.z * y];
  }, nu, nv, { ferme: true });
}
// Pièce tournée : profil [[rayon, hauteur], …] du bas vers le haut ; onde(angle, v) : plis, cannelures
export function tourne(p, profil, { nu = 40, nv = 24, onde = null, vif = false, exact = false } = {}) {
  const c = vif ? null : new THREE.CatmullRomCurve3(profil.map(([r, y]) => V3(r, y, 0)), false, 'centripetal'), n = profil.length - 1, q = V3(0, 0, 0);
  return nappe(p, (u, v) => { if (c) c.getPoint(v, q); else { const i = min(n - 1, floor(v * n)), k = v * n - i; q.set(profil[i][0] + (profil[i + 1][0] - profil[i][0]) * k, profil[i][1] + (profil[i + 1][1] - profil[i][1]) * k, 0); } const a = u * TAU, r = max(0, q.x) * (onde ? onde(a, v) : 1); return [S(a) * r, q.y, C(a) * r]; }, nu, vif ? n * max(1, round(nv / n)) : nv, { ferme: true, exact: exact || vif });
}
// Une pièce dont la couleur dépend de la position dans la surface (u, v) plutôt que dans l'espace
export const peint = (p, g, f, o = {}, mat = 'vinyle2') => { const uv = g.attributes.uv; let i = 0; return fondre(p, g, () => { const c = f(uv.getX(i), uv.getY(i)); i++; return c; }, o, mat); };
// Une pièce en dégradé : f(x, y, z) rend une couleur, ou [couleur1, couleur2, mélange]
const _a = new THREE.Color(), _b = new THREE.Color();
export function fondre(p, g, f, o = {}, mat = 'vinyle') { const t = p.teinte; p.teinte = (c) => c; const m = p.piece(g, (x, y, z) => { const c = f(x, y, z); return Array.isArray(c) ? '#' + _a.set(t(c[0])).lerp(_b.set(t(c[1])), max(0, min(1, c[2]))).getHexString() : t(c); }, o, mat); p.teinte = t; return m; }
// Une plaque découpée, plus légère que « relief » (petites feuilles, motifs)
export const plaque = (h, ep = 0.03, biseau = 0.015, seg = 5) => { const g = new THREE.ExtrudeGeometry(h, { depth: ep, bevelEnabled: true, bevelSize: biseau, bevelThickness: biseau, bevelSegments: 1, curveSegments: seg }); g.translate(0, 0, -ep / 2); return g; };
// Contour en courbes : [x, y] ou [x, y, cx, cy]
export const trace = (l) => { const h = new THREE.Shape(); h.moveTo(...l[0]); for (const [x, y, cx, cy] of l.slice(1)) cx === undefined ? h.lineTo(x, y) : h.quadraticCurveTo(cx, cy, x, y); return h; };
// Un objet dans la main (droite ou gauche) qui reste debout quoi que fasse le bras
export function tenir(p, b = p.brasD, { y = -0.1, penche = 0 } = {}) { const g = new THREE.Group(), i = new THREE.Group(); g.position.y = y; b.main.add(g); g.add(i); if (b === p.brasG) i.scale.x = -1; p.anime(() => g.rotation.set(0.1 - b.avant.v, 0, penche - b.angle.v - b.pli.v, 'ZXY')); return i; }
export const suivre = (p, f, vite = 14) => { let v = 0; p.anime((t, dt, q) => { const c = f(q, t); v += (c - v) * min(1, dt * vite); f.v = v; f.poser?.(v, t); }); return () => v; }; // une valeur qui rejoint sa cible en douceur

// ================= aides de gestuelle =================
export const doux = (k) => { const t = max(0, min(1, k)); return t * t * (3 - 2 * t); };
export const cloche = (k, a = 0.18, b = 0.8) => doux(k / a) * (1 - doux((k - b) / (1 - b)));
export const va = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k);
export const deux = (p, a) => { p.g = [...a]; p.d = [...a]; }, bat = (t) => abs(S(t));
export const R = (id, nom, c, t = {}, o = {}) => ({ id, nom, c, t, ...o });
const HANCHE = [1.55, -2.6, 0.05, 1.45], PEND = [0.2, 0.15, 0, 1], CROISE = [0.35, -1.75, 0.75, 1.05], MENTON = [0.15, -0.75, 1.75, 1.3];

const TARTINE = (k = 1) => { const h = new THREE.Shape(); h.moveTo(-0.24 * k, -0.3 * k); h.lineTo(0.24 * k, -0.3 * k); h.lineTo(0.24 * k, 0.05 * k); h.bezierCurveTo(0.38 * k, 0.1 * k, 0.34 * k, 0.31 * k, 0.18 * k, 0.3 * k); h.lineTo(-0.18 * k, 0.3 * k); h.bezierCurveTo(-0.34 * k, 0.31 * k, -0.38 * k, 0.1 * k, -0.24 * k, 0.05 * k); return h; };

export const CORPS = {
  // ---------------------------------------------------------------- Tartinator
  grillepain: {
    matiere: 'metal', fonte: 0.03, fond: '#D3D9E2', tete: { A: 0.68, H: 0.9, D: 0.64, m: 4.6, n: 3.4 }, cou: 0.16, jambe: 0.31,
    peindreT(t) { t.bande(0, 0.17, '#C8323A'); },
    yeux: [[0.26, 0.62, 0.105, 0.15]], paupiere: '#9AA4B4', bouche: { y: 0.4, l: 0.5, style: 'dents' }, joues: { x: 0.43, y: 0.43, l: 0.16, c: '#FF7E6B' },
    bras: { y: 0.42, l: 0.34, r: 0.075, r1: 0.075, c: (s) => (s > 0.8 ? '#C8323A' : '#8C97A8'), main: '#C8323A', rm: 0.135, k: 0.04 }, pattes: { r: 0.085, x: 0.32, c: '#8C97A8', pied: '#2B2F39', k: 0.03 }, chapeau: { r: 0.6 },
    batir(p) {
      const H = p.T.H; p.tete.add(p.piece(p.T.anneau(0.17, 0.02, 0.002), '#F2F5FA', {}, 'metal'));
      for (const z of [-0.14, 0.14]) p.tete.add(p.piece(geo.boite(0.3), '#23262F', { p: [0, H - 0.014, z], s: [0.9, 0.05, 0.16] }), p.piece(geo.boite(0.3), '#FF7A2E', { p: [0, H + 0.003, z + 0.055], s: [0.8, 0.02, 0.018], ombre: false }, 'lueur'), p.piece(geo.boite(0.3), '#FF7A2E', { p: [0, H + 0.003, z - 0.055], s: [0.8, 0.02, 0.018], ombre: false }, 'lueur'));
      // deux tartines sur ressort : canal « ai » (−1 avalées, 0 au repos, 1 éjectées)
      p.tartines = [-1, 1].map((s) => {
        const g = p.groupe(p.tete, s * 0.05, H, s * 0.14); g.add(p.piece(relief(TARTINE(), 0.05, 0.025), '#A8622A', {}, 'pate'), p.piece(relief(TARTINE(0.82), 0.085, 0.015), s > 0 ? '#F2CD8C' : '#EDBE74', {}, 'pate')); if (s > 0) minois(p, g, 0, 0.12, 0.066, 1.3);
        let v = 0; p.anime((t, dt, q) => { const c = q.ai < 0 ? 0.34 * q.ai : 0.62 * q.ai; v += (c - v) * min(1, dt * 24); g.position.y = H - 0.08 + v + 0.012 * S(t * 31 + s) * min(1, abs(q.ai) * 3); g.rotation.z = -s * 0.55 * max(0, v); g.rotation.x = -s * 0.5 * max(0, v); }); return g;
      });
      // la manette descend quand le pain descend
      const z = p.T.zNu(0.54, 0.45); p.tete.add(p.piece(geo.boite(0.4), '#23262F', { p: [0.545, 0.52, z + 0.002], s: [0.045, 0.42, 0.02], ombre: false })); const m = p.groupe(p.tete, 0.545, 0.62, z + 0.035); m.add(p.piece(geo.boite(0.35), '#C8323A', { s: [0.13, 0.08, 0.1] })); let l = 0; p.anime((t, dt, q) => { l += ((q.ai < 0 ? q.ai : min(1, q.ai) * 0.3) - l) * min(1, dt * 20); m.position.y = 0.62 + 0.2 * l; });
      const b = p.groupe(p.tete, -0.54, 0.27, z + 0.01); b.add(p.piece(geo.cyl(1, 1, 24), '#23262F', { r: [PI / 2, 0, 0], s: [0.065, 0.05, 0.065] }), p.piece(geo.boite(0.3), '#F2F5FA', { p: [0, 0.03, 0.028], s: [0.016, 0.05, 0.012], ombre: false })); p.anime((t, dt, q) => { b.rotation.z = -2.2 * abs(l) + 0.1 * S(t * 17); });
      queue(p, [[0, 0, 0.05], [0.28, -0.1, -0.16], [0.56, -0.12, -0.18], [0.72, 0.18, -0.1]], [0.036, 0.046, 0.062][p.niveau], [0.036, 0.046, 0.062][p.niveau], '#2B2F39', { y: 0.2, balance: 0.2, plus: (i, os) => { const f = p.groupe(os[3]); f.rotation.z = -0.35; f.add(p.piece(geo.boite(0.3), '#C8323A', { p: [0, 0.06, 0], s: [0.17, 0.16, 0.12] })); for (const s of [-1, 1]) f.add(p.piece(geo.cyl(1, 1, 10), '#F2D06B', { p: [s * 0.045, 0.19, 0], s: [0.017, 0.13, 0.017] }, 'metal')); } }); // la fiche, qui aimerait bien une prise
    },
  },
  // ---------------------------------------------------------------- Orpheline
  chaussette: {
    matiere: 'tricot', fond: '#E85A7A', tete: { A: 0.35, H: 1.34, D: 0.92, m: 7, n: 2, k: 0.05 }, cou: 0.5, jambe: 0.02, pattes: null,
    peindreT(t) { for (const y of [0.16, 0.38, 0.6, 0.82, 1.04]) t.bande(y - 0.028, y + 0.05, '#FFF1E0'); t.bande(1.26, 1.34, '#4A1A2E'); },
    yeux: [[0.17, 0.62, 0.1, 0.148]], bouche: { y: 0.485, l: 0.36, style: 'mince' }, joues: { x: 0.26, y: 0.5, l: 0.13, c: '#B8324F' },
    bras: { y: 0.42, l: 0.32, r: 0.08, r1: 0.075, rm: 0.1, main: '#3FA7A0' }, chapeau: { r: 0.9 },
    batir(p) {
      p.chair.tube(p.tete, [[-0.04, 0.3, -0.02], [0.2, 0.2, 0.06], [0.52, 0.2, 0.2], [0.72, 0.19, 0.28]], 0.3, 0.19, (x, y, z, s) => (s > 0.78 ? '#3FA7A0' : S(s * 24 - 1.2) > 0.45 ? '#FFF1E0' : '#E85A7A'), { k: 0.16, seg: 9, br: p.chair.branche() });
      p.chair.boule(p.tete, '#3FA7A0', { p: [-0.16, 0.2, -0.04], s: [0.25, 0.215, 0.27], k: 0.08, br: p.chair.branche() });
      p.tete.add(p.piece(tourne(p, [[0.36, 1.08], [0.405, 1.12], [0.415, 1.25], [0.41, 1.4], [0.375, 1.445], [0.33, 1.42], [0.31, 1.3]], { nu: 80, nv: 10, onde: (a) => 1 + 0.022 * S(a * 20), exact: p.hd }), '#FFF1E0', { s: [1, 1, 0.92] }, 'tricot')); // le bord-côte, ouvert : dedans, il fait noir et ça sent un peu
      const g = p.groupe(p.tete, 0.3, 1.43, 0.2); g.rotation.set(0.25, -0.35, -0.32); p.paire((s) => g.add(p.piece(geo.boite(0.18), s < 0 ? '#E3B877' : '#D9A960', { p: [s * 0.036, 0.05, 0], s: [0.055, 0.34, 0.08], r: [0, 0, s * 0.07] }, 'pate'))); g.add(p.piece(geo.tore(0.3), '#AEB7C4', { p: [0, 0.03, 0], r: [0, PI / 2, 0], s: 0.055 }, 'metal')); p.ballant(g, { raideur: 60, amorti: 3, force: 0.6 }); // la pince à linge du dernier séchage
      const r = p.piece(geo.boite(0.16), '#3F6FB0', { s: [0.17, 0.17, 0.02] }, 'toile'), q = p.groupe(p.tete); q.position.set(-0.17, 0.27, p.T.z(-0.17, 0.27) + 0.004); q.quaternion.setFromUnitVectors(V3(0, 0, 1), p.T.NF(-0.17, 0.27)); q.rotateZ(0.2); q.add(r); for (let i = 0; i < 12; i++) { const c = floor(i / 3), k = ((i % 3) - 1) * 0.055, [x, y] = [[k, 0.085], [0.085, k], [k, -0.085], [-0.085, k]][c]; q.add(p.piece(geo.boite(0.2), '#FFF1E0', { p: [x, y, 0.008], s: c % 2 ? [0.04, 0.011, 0.014] : [0.011, 0.04, 0.014], ombre: false })); } // une pièce cousue
      const a = tenir(p, p.brasG), T = p.teinte, map = toileTexture(256, 320, (c, W, H) => {
        c.fillStyle = '#FFFBEF'; c.fillRect(0, 0, W, H); c.fillStyle = '#D8262E'; c.fillRect(0, 0, W, 74); c.fillStyle = '#FFFFFF'; c.font = '900 50px system-ui, sans-serif'; c.textAlign = 'center'; c.fillText('PERDUE', W / 2, 55);
        c.save(); c.translate(W / 2 + 46, 92); c.scale(-1, 1); c.beginPath(); c.moveTo(20, 0); c.lineTo(84, 0); c.lineTo(80, 88); c.bezierCurveTo(140, 104, 150, 150, 104, 152); c.lineTo(40, 152); c.bezierCurveTo(6, 146, 14, 110, 22, 88); c.closePath(); c.fillStyle = T('#E85A7A'); c.fill(); c.save(); c.clip(); c.fillStyle = '#FFF1E0'; for (let i = 0; i < 4; i++) c.fillRect(0, i * 30 - 4, 90, 14); c.fillStyle = T('#3FA7A0'); c.fillRect(106, 80, 60, 90); c.restore(); c.lineWidth = 6; c.strokeStyle = '#22223B'; c.stroke(); c.restore();
        c.fillStyle = '#22223B'; c.font = '700 26px system-ui, sans-serif'; c.fillText('récompense : un câlin', W / 2, 286, W - 24);
      });
      const f = new THREE.Mesh(nappe(p, (u, v) => [(u - 0.5) * 0.44, (v - 0.5) * 0.56, 0.03 * S(u * PI)], 6, 2, { exact: true }), p.matMap('affiche', map, { rug: 0.85, double: true })); f.position.set(0, 0.2, 0.1); f.castShadow = true; a.add(f);
    },
  },
  // ---------------------------------------------------------------- Farineux
  patate: {
    matiere: 'pate', fond: '#CB9C5C', tete: { A: 0.55, H: 1.12, D: 0.88, m: 2.25, n: 2.05, k: -0.12, bosses: [{ x: -0.26, y: 0.84, z: 0, rx: 0.27, ry: 0.27, rz: 0.3, c: '#CB9C5C', k: 0.2 }, { x: 0.4, y: 0.36, z: 0, rx: 0.26, ry: 0.27, rz: 0.32, c: '#CB9C5C', k: 0.2 }] }, cou: 0.2, jambe: 0.22,
    peindreT(t) {
      t.fondu(0, 0.4, '#B5854A'); t.forme([[0.14, 1.1], [0.3, 1.04], [0.4, 0.93], [0.47, 0.76], [0.42, 0.7], [0.34, 0.76], [0.24, 0.9], [0.1, 1.0]], '#F9E7AE'); // là où on l'a déjà un peu épluchée
      for (const [d, y, r] of [[-0.62, 0.9, 0.05], [0.56, 0.42, 0.045], [-0.42, 0.24, 0.04], [0.86, 0.8, 0.05], [-0.8, 0.44, 0.05], [0.2, 0.12, 0.035], [-0.3, 0.96, 0.035]]) t.ovale(d, y, r, r * 0.8, '#A87842', { tour: true }).trait([[d - r * 0.8, y + 0.02], [d, y - 0.02], [d + r * 0.8, y + 0.02]], 0.022, '#7E5528', { tour: true });
    },
    yeux: [[0.19, 0.64, 0.092, 0.135]], paupiere: '#A87842', bouche: { y: 0.37, l: 0.36, style: 'sourire' }, joues: { x: 0.33, y: 0.47, l: 0.15, c: '#F2845F' },
    bras: { y: 0.42, l: 0.32, r: 0.085, r1: 0.08, rm: 0.115, main: '#FFFFFF' }, pattes: { r: 0.1, x: 0.22, c: '#B5854A', pied: '#2E2430' }, chapeau: { r: 0.6 },
    batir(p) {
      // la moustache de maître d'hôtel : deux grandes virgules poudrées
      p.paire((s) => { const y = p.fy(0.475), z = p.T.z(0, y); p.nez.add(p.piece(fuseau([[s * 0.01, y, z + 0.035], [s * 0.12, y - 0.045, z + 0.05], [s * 0.27, y - 0.035, z - 0.01], [s * 0.39, y + 0.06, z - 0.09], [s * 0.36, y + 0.16, z - 0.07], [s * 0.29, y + 0.135, z - 0.02]], 0.05, 0.014, { milieu: 0.066, seg: 26, cotes: 12 }), '#FFF6E8', {}, 'soyeux')); });
      p.nez.add(p.piece(geo.boule(18), '#D8A86A', { p: [0, p.fy(0.53), p.T.z(0, p.fy(0.53)) + 0.03], s: [0.075, 0.062, 0.07] }, 'pate')); p.paire((s) => p.nez.add(p.piece(fuseau([[s * 0.09, 0.9, p.T.z(0.09, 0.9) + 0.012], [s * 0.18, 0.94, p.T.z(0.18, 0.94) + 0.016], [s * 0.28, 0.9, p.T.z(0.28, 0.9) + 0.012]], 0.018, 0.014, { milieu: 0.03, seg: 10, cotes: 8 }), '#FFF6E8', {}, 'soyeux')));
      // l'épluchure qui frise, comme une mèche
      const e = p.groupe(p.tete, 0.44, 0.76, p.T.z(0.4, 0.74) - 0.02); e.add(peint(p, lame(p, Array.from({ length: 12 }, (_, i) => { const a = i * 0.78; return [0.04 + i * 0.016 + 0.065 * S(a), -i * 0.032, 0.02 + 0.065 * C(a) - 0.05]; }), (t) => 0.05 * (1 - 0.6 * t), { ep: 0.01, face: [0, 1, 0.2], nu: 8, nv: 34 }), (u) => (u > 0.5 ? '#CB9C5C' : '#F9E7AE'))); p.ballant(e, { raideur: 40, amorti: 2.4, force: 1 });
      // trois germes en guise d'épi
      if (!p.f.tete) { const g = p.groupe(p.tete, -0.12, p.T.H - 0.01, 0.02); for (const [x, h, a] of [[0, 0.2, 0.3], [-0.08, 0.15, -0.6], [0.07, 0.13, 0.9]]) g.add(p.piece(fuseau([[x * 0.6, -0.05, 0], [x, h * 0.6, 0.01], [x + a * 0.08, h, 0.03]], 0.026, 0.02, { seg: 8, cotes: 8 }), '#C9DE8E'), p.piece(geo.boule(10), '#8FBF4E', { p: [x + a * 0.09, h + 0.02, 0.035], s: [0.036, 0.05, 0.03], r: [0, 0, -a] })); p.ballant(g, { force: 0.5 }); }
      const n = p.groupe(p.tete, 0, 0.25, p.T.z(0, 0.25) + 0.02); n.rotation.x = 0.25; p.paire((s) => n.add(p.piece(geo.boule(16), '#C2263A', { p: [s * 0.1, 0, 0], s: [0.1, 0.075, 0.045], r: [0, 0, s * 0.12] }, 'soyeux'))); n.add(p.piece(geo.boite(0.35), '#9A1A2C', { p: [0, 0, 0.02], s: [0.06, 0.075, 0.07] }, 'soyeux'));
      const r = tenir(p); r.add(p.piece(fuseau([[0, -0.12, 0.02], [0.015, 0.08, 0.02], [0, 0.26, 0.03]], 0.014, 0.014, { seg: 8, cotes: 6 }), '#3F8A45'), peint(p, lame(p, [[0, 0.02, 0.02], [0.08, 0.08, 0.03], [0.16, 0.08, 0.05]], (t) => 0.045 * S(PI * (0.06 + 0.92 * t)), { ep: 0.008, nu: 7, nv: 6 }), () => '#4E9A3B')); // une rose, toujours prête
      for (let i = 0; i < 7; i++) { const a = i * 2.4, k = i / 7; r.add(p.piece(geo.boule(12), i % 2 ? '#D8262E' : '#B8162A', { p: [S(a) * 0.055 * k, 0.33 - 0.028 * k, 0.03 + C(a) * 0.055 * k], s: [0.055, 0.062 - 0.012 * k, 0.03], r: [C(a) * 0.5 * k, a, 0] })); }
    },
  },
  // ---------------------------------------------------------------- Majesté Porcelaine
  trone: {
    matiere: 'vernis', fonte: 0.05, fond: '#F4F7FB', tete: { A: 0.43, H: 0.86, D: 0.3, m: 2.35, n: 2.2 }, tronc: { A: 0.45, H: 0.6, D: 1.08, m: 3.2, n: 2.1, k: 0.24 }, pivot: 0.6, avance: -0.3, cou: 0.5, jambe: 0.12, pattes: null,
    peindreC(t) { t.bande(0, 0.07, '#E3B34A'); },
    yeux: [[0.18, 0.6, 0.095, 0.14]], paupiere: '#C9D2E4', bouche: { y: 0.36, l: 0.36, style: 'mince' }, joues: { x: 0.29, y: 0.43, l: 0.14, c: '#F59AAE' },
    bras: { y: 0.78, l: 0.36, r: 0.08, r1: 0.085, rm: 0.115, c: (s) => (s > 0.76 && s < 0.9 ? '#E3B34A' : '#F4F7FB'), k: 0.05 }, chapeau: { r: 0.5 },
    batir(p) {
      p.chair.volume(p.groupe(p.tete, 0, -0.04, -0.3), new Volume({ A: 0.56, H: 0.86, D: 0.46, m: 7, n: 5 }), '#F4F7FB', { k: 0.04 }); p.tete.add(p.piece(geo.boite(0.3), '#FBFDFF', { p: [0, 0.83, -0.3], s: [1.22, 0.1, 0.58] }), p.piece(geo.boite(0.3), '#E3B34A', { p: [0, 0.775, -0.3], s: [1.17, 0.035, 0.55] }, 'metal'));
      p.tete.add(p.piece(geo.tore(0.055), '#E3B34A', { p: [0, 0.43, 0.01], s: [0.425, 0.425, 0.5] }, 'metal')); // la lunette relevée sert de visage, cerclée d'or
      const H = p.C.H; p.gC.add(p.piece(geo.tore(0.2), '#B8203A', { p: [0, H + 0.005, 0], r: [PI / 2, 0, 0], s: [0.415, 0.45, 0.5] }, 'soyeux'), p.piece(geo.tore(0.05), '#E3B34A', { p: [0, H - 0.05, 0], r: [PI / 2, 0, 0], s: [0.5, 0.54, 0.5] }, 'metal'), p.piece(geo.cyl(1, 1, 30), '#8FDCF2', { p: [0, H, 0], s: [0.36, 0.03, 0.39] })); p.eau = p.piece(geo.tore(0.06), '#E9FAFF', { p: [0, H + 0.018, 0], r: [PI / 2, 0, 0], s: 0.2, ombre: false }); p.eau.userData.libre = true; p.gC.add(p.eau); p.anime((t, dt, q) => { const k = (t * (0.35 + max(0, q.ai) * 1.6)) % 1; p.eau.scale.set(0.05 + 0.27 * k, 0.05 + 0.3 * k, 0.3 * (1 - k) + 0.01); });
      for (const [x, z] of [[-0.24, 0.24], [0.24, 0.24], [-0.24, -0.26], [0.24, -0.26]]) p.gC.add(p.piece(geo.boule(14), '#E3B34A', { p: [x, -0.05, z], s: [0.09, 0.075, 0.11] }, 'metal'), p.piece(geo.boule(10), '#C9952E', { p: [x * 1.05, -0.085, z + Math.sign(z) * 0.07], s: [0.07, 0.04, 0.06] }, 'metal')); // quatre pattes de lion
      // couronne sur le réservoir
      const c = p.groupe(p.tete, 0, 0.87, -0.3), k = p.groupe(c); c.rotation.z = -0.09; k.add(p.piece(geo.boule(24), '#B8203A', { p: [0, 0.1, 0], s: [0.24, 0.2, 0.22] }, 'soyeux'), p.piece(tourne(p, [[0.27, 0], [0.285, 0.05], [0.27, 0.1]], { nu: 30, nv: 4 }), '#E3B34A', {}, 'metal'), p.piece(geo.tore(0.09), '#FFF6D8', { p: [0, 0.02, 0], r: [PI / 2, 0, 0], s: 0.28 }, 'metal'));
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + PI / 6, x = S(a), z = C(a); k.add(p.piece(geo.cone(10), '#E3B34A', { p: [x * 0.27, 0.17, z * 0.27], s: [0.075, 0.18, 0.05], r: [0, a, 0] }, 'metal'), p.piece(geo.boule(10), i % 2 ? '#3FA9E8' : '#E8384F', { p: [x * 0.275, 0.275, z * 0.275], s: 0.036 })); } p.ballant(k, { raideur: 100, amorti: 4, force: 0.3 });
      // la manette de chasse, à gauche ; le rouleau et sa traîne, à droite
      const m = p.groupe(p.tete, -0.44, 0.64, -0.03); m.add(p.piece(geo.boule(12), '#E3B34A', { s: 0.045 }, 'metal'), p.piece(fuseau([[0, 0, 0.03], [-0.08, 0.005, 0.04], [-0.17, -0.01, 0.04]], 0.022, 0.034, { seg: 8, cotes: 8 }), '#E3B34A', {}, 'metal')); let v = 0; p.anime((t, dt, q) => { v += (max(0, q.ai) - v) * min(1, dt * 18); m.rotation.z = 0.9 * v; });
      const r = p.groupe(p.tete, 0.66, 0.5, -0.26); r.add(p.piece(geo.cyl(1, 1, 26), '#FFFFFF', { r: [0, 0, PI / 2], s: [0.15, 0.2, 0.15] }, 'toile'), p.piece(geo.cyl(1, 1, 16), '#C9A878', { r: [0, 0, PI / 2], s: [0.055, 0.21, 0.055] }), p.piece(geo.cyl(1, 1, 10), '#E3B34A', { r: [0, 0, PI / 2], s: [0.022, 0.34, 0.022] }, 'metal')); const f = p.groupe(r, 0, 0, 0.145); f.add(p.piece(lame(p, [[0, 0.02, 0], [0, -0.2, 0.02], [0.02, -0.42, -0.01], [0, -0.6, 0.05]], () => 0.095, { ep: 0.006, nu: 6, nv: 12 }), '#FFFFFF', {}, 'toile')); p.ballant(f, { raideur: 24, amorti: 2, force: 1.1 });
      // le manteau d'hermine, drapé derrière le réservoir
      p.tete.add(peint(p, nappe(p, (u, w) => { const a = PI * (0.42 + 1.16 * u), e = 1 + 0.33 * w + 0.03 * S(u * 26) * w; return [S(a) * 0.63 * e, 0.72 - 1.36 * w ** 1.05, -0.3 + C(a) * 0.36 * e]; }, 44, 12), (u, w) => (w > 0.88 || u < 0.05 || u > 0.95 ? (S(u * 90) * S(w * 40 + 1) > 0.72 ? '#26222E' : '#FFF9EF') : '#B8203A'), {}, 'velours'));
      // le sceptre, c'est une ventouse
      const s = tenir(p); s.add(p.piece(geo.cyl(1, 1, 12), '#E3B34A', { p: [0, 0.2, 0.02], s: [0.024, 0.66, 0.024] }, 'metal'), p.piece(tourne(p, [[0.135, 0], [0.14, 0.03], [0.11, 0.1], [0.05, 0.16], [0.03, 0.2]], { nu: 22, nv: 10 }), '#B8203A', { p: [0, 0.72, 0.02], r: [PI, 0, 0] }, 'vinyle2'), p.piece(geo.boule(12), '#8E1428', { p: [0, 0.71, 0.02], s: [0.12, 0.02, 0.12] }), p.piece(geo.boule(12), '#E3B34A', { p: [0, -0.14, 0.02], s: 0.042 }, 'metal'));
    },
  },
  // ---------------------------------------------------------------- Couic
  pouletgomme: {
    matiere: 'mouille', fond: '#F9D23C', tete: { A: 0.27, H: 0.46, D: 1.0, m: 2.2, n: 2.05, bosses: [{ x: 0.15, y: 0.31, z: 0.15, rx: 0.13, ry: 0.145, rz: 0.13, c: '#FFFFFF', k: 0.02 }, { x: -0.15, y: 0.31, z: 0.15, rx: 0.13, ry: 0.145, rz: 0.13, c: '#FFFFFF', k: 0.02 }] }, tronc: { A: 0.37, H: 0.82, D: 0.88, m: 2.2, n: 2, k: -0.24 }, pivot: 1.2, cou: 0.78, jambe: 0.4,
    peindreC(t) { t.fondu(0, 0.4, '#EFB924'); for (let i = 0; i < 44; i++) { const d = -0.95 + (i % 11) * 0.19 + (floor(i / 11) % 2) * 0.09, y = 0.16 + floor(i / 11) * 0.14; t.ovale(d, y, 0.017, 0.015, '#DDA21A', { tour: true }); } }, // chair de poule, évidemment
    yeux: [[0.15, 0.68, 0.062, 0.085]], bouche: { bec: true, y: 0.42 },
    bras: { y: 0.72, l: 0.36, r: 0.09, r1: 0.085, plat: 0.62, batirMain(p, g, s, br) { [-0.075, 0, 0.075].forEach((x, i) => p.chair.boule(g, '#F9D23C', { p: [x, -0.06 - (i === 1 ? 0.04 : 0), 0], s: [0.055, 0.115, 0.05], r: [0, 0, x * 3], br, k: 0.05 })); } },
    pattes: { r: 0.07, x: 0.17, c: '#F9D23C', batir: pieds('#F28A22', 3, 0.19) }, chapeau: { r: 0.7 },
    batir(p) {
      p.chair.tube(p.corps, [[0, 0.62, 0], [0.02, 0.86, 0.03], [-0.02, 1.06, 0.02], [0, 1.3, 0]], 0.2, 0.15, (x, y, z, s) => (s > 0.1 && s < 0.85 && S(s * 40) > 0.86 ? '#EFB924' : '#F9D23C'), { os: [p.corps, p.corps, p.tete, p.tete], k: 0.16, seg: 9 }); // le cou, long, mou, inquiétant
      // bec grand ouvert en permanence : on lui a promis un cri
      const y = p.fy(0.42), g = p.groupe(p.nez, 0, y, p.T.z(0, y) - 0.03), cuiller = (l, w) => lame(p, [[0, 0, -0.03], [0, 0.012, l * 0.5], [0, -0.03, l]], (t) => w * sqrt(max(0, 1 - t ** 2.4)), { ep: 0.03, face: [0, 1, 0], creux: -0.32, nu: 14, nv: 12 });
      const h = p.groupe(g, 0, 0.035, 0); h.rotation.x = -0.3; h.add(p.piece(cuiller(0.32, 0.13), '#F28A22', {}, 'vinyle2')); p.bas = p.groupe(g, 0, -0.03, 0); p.bas.add(p.piece(cuiller(0.27, 0.115), '#E0741A', { r: [0, 0, PI] }, 'vinyle2'), p.piece(geo.boule(14), '#FF6F86', { p: [0, 0.03, 0.1], s: [0.055, 0.025, 0.12], ombre: false })); g.add(p.piece(geo.boule(14), '#8E1428', { p: [0, 0, 0.01], s: [0.1, 0.075, 0.05], ombre: false }));
      let b = 0.4; p.anime((t, dt, q) => { const c = { rire: 0.95, oh: 0.8, parle: 0.45 + 0.3 * abs(S(t * 15)), langue: 0.7, triste: 0.22, plat: 0.12, grimace: 0.16 }[q.bouche] ?? 0.42; b += (c * q.b - b) * min(1, dt * 20); p.bas.rotation.x = b; h.rotation.x = -0.12 - 0.35 * b; });
      // crête et barbillons en gomme rouge, jamais tout à fait droits
      const r = p.groupe(p.tete, 0, p.T.H - 0.03, 0); for (const [z, a, l] of [[0.12, 0.35, 0.085], [0.02, 0.02, 0.11], [-0.09, -0.35, 0.09]]) r.add(p.piece(geo.boule(16), '#E0303A', { p: [0.012, l * 0.75, z], s: [0.05, l * 1.35, 0.075], r: [a, 0, 0.1] }, 'mouille')); p.ballant(r, { raideur: 40, amorti: 2.2, force: 1 });
      const w = p.groupe(p.tete, 0, 0.1, p.T.z(0, 0.1) - 0.02); p.paire((s) => w.add(p.piece(geo.boule(14), '#E0303A', { p: [s * 0.045, -0.09, 0], s: [0.045, 0.1, 0.035], r: [0, 0, s * 0.15] }, 'mouille'))); p.ballant(w, { raideur: 30, amorti: 1.8, force: 1.2 });
      bosse(p, p.C, 0, 0.16, 0.02, [0.1, 0.12, 0.09], '#F9D23C'); p.dresser(p.piece(geo.tore(0.3), '#C9D0DB', { s: 0.045 }, 'metal'), p.C, 0, 0.4, 0.005, p.gC); // le sifflet, dans le dos
    },
  },
  // ---------------------------------------------------------------- Super Peau
  bananeheros: {
    matiere: 'peau', fond: '#FFD52E', tete: { A: 0.35, H: 1.62, D: 0.95, m: 2.7, n: 2.2, k: -0.1 }, cou: 0.5, jambe: 0.24,
    peindreT(t) {
      t.bande(0.97, 1.62, '#FFF4CF'); for (const d of [-0.8, -0.4, 0, 0.4, 0.8]) t.trait([[d, 0.24], [d * 1.02, 0.6], [d, 0.97]], 0.022, '#E2B01C', { tour: true }); t.bande(0, 0.23, '#D8262E').bande(0.2, 0.27, '#FFFFFF');
      t.forme([[0, 1.090], [0.1, 1.045], [0.24, 1.040], [0.4, 1.110], [0.46, 1.250], [0.3, 1.305], [0.1, 1.280], [0, 1.240], [-0.1, 1.280], [-0.3, 1.305], [-0.46, 1.250], [-0.4, 1.110], [-0.24, 1.040], [-0.1, 1.045]], '#D8262E'); // le loup
      t.ovale(0, 0.61, 0.17, 0.165, '#D8262E').ovale(0, 0.61, 0.14, 0.135, '#FFFFFF').forme([[-0.09, 0.650], [-0.05, 0.570], [0.03, 0.530], [0.1, 0.560], [0.095, 0.590], [0.02, 0.585], [-0.03, 0.620], [-0.06, 0.685]], '#F2B01E');
    },
    yeux: [[0.165, 0.727, 0.098, 0.142]], paupiere: '#A81420', bouche: { y: 0.625, l: 0.34, style: 'sourire' },
    bras: { y: 0.42, l: 0.4, r: 0.09, r1: 0.085, rm: 0.125, c: (s) => (s > 0.62 ? '#D8262E' : '#FFD52E'), main: '#D8262E' }, pattes: { r: 0.11, x: 0.17, c: '#D8262E', pied: '#B8162A' }, chapeau: { r: 0.6 },
    batir(p) {
      const y0 = 0.94; p.chair.tube(p.tete, [[0, 1.4, 0], [-0.03, 1.6, 0], [-0.12, 1.76, 0.01], [-0.25, 1.86, 0.02]], 0.24, 0.05, (x, y, z, s) => (s > 0.93 ? '#7A5230' : '#FFF4CF'), { milieu: 0.17, k: 0.12, seg: 9 }); // le bout recourbé
      // la peau retournée : un col devant, une cape derrière ; elle s'envole avec le canal « ai »
      p.pans = [[0.36, 0.3, 0.15, 0.1], [0.64, 0.3, 0.15, 0.1], [0.2, 0.5, 0.17, 0.2], [0.8, 0.5, 0.17, 0.2], [0.0, 1.0, 0.24, 0.42]].map(([u, l, w, s], i) => {
        const q = p.T.P(u, y0), n = V3(q.x, 0, q.z).normalize(), g = p.groupe(p.tete, q.x, y0 - 0.02, q.z), a = p.groupe(g); a.add(peint(p, lame(p, [[-n.x * 0.05, -0.03, -n.z * 0.05], [n.x * 0.05, 0.075, n.z * 0.05], [n.x * (0.11 + s * 0.2), 0.03, n.z * (0.11 + s * 0.2)], [n.x * (0.13 + s * 0.55), -l * 0.5, n.z * (0.13 + s * 0.55)], [n.x * (0.13 + s), -l, n.z * (0.13 + s)]], (t) => w * (0.75 + 0.55 * S(PI * min(1, t * 0.95))) * sqrt(max(0, 1 - t ** 5)), { ep: 0.018, face: [n.x, 0.6, n.z], creux: -0.12, nu: 12, nv: 18 }), (U, v) => (v > 0.94 ? '#7A5230' : U > 0.5 ? '#FFEFB4' : '#FFD52E'), {}, 'peau'));
        const axe = V3(n.z, 0, -n.x); let v = 0; p.anime((t, dt, k) => { v += (max(0, k.ai) * (i === 4 ? 1.15 : 0.55) - v) * min(1, dt * 9); a.quaternion.setFromAxisAngle(axe, -v - (0.05 + 0.12 * max(0, k.ai)) * S(t * (3 + 9 * max(0, k.ai)) + i)); }); return a;
      });
      p.brasD.br && p.jambes.forEach((j) => j.bout.add(p.piece(geo.tore(0.22), '#FFFFFF', { p: [0, 0.1, 0], r: [PI / 2, 0, 0], s: [0.115, 0.115, 0.16] })));
    },
  },
  // ---------------------------------------------------------------- Jean-Michel Roucoule
  pigeon: {
    matiere: 'plumes', fond: '#8E99AB', tete: { A: 0.38, H: 0.62, D: 0.98, m: 2.2, n: 2.05 }, tronc: { A: 0.52, H: 0.96, D: 1.02, m: 2.25, n: 2, k: -0.14 }, pivot: 0.96, cou: 0.8, jambe: 0.2,
    peindreT(t) { t.bande(0, 0.62, '#76839A'); t.fondu(0, 0.24, '#4F8F86'); },
    peindreC(t) { t.fondu(0, 0.3, '#A9B2C1'); for (const y of [0.24, 0.42]) t.trait([[0.5, y + 0.03], [0.7, y], [0.94, y + 0.07]], 0.075, '#3B4152', { tour: true, miroir: true }); },
    yeux: [[0.205, 0.6, 0.085, 0.12]], paupiere: '#5E6A80', iris: '#FF7A2E', bouche: { bec: true, y: 0.42 },
    bras: { y: 0.72, l: 0.42, r: 0.16, r1: 0.12, plat: 0.42, c: (s) => (abs(s - 0.52) < 0.07 || abs(s - 0.8) < 0.07 ? '#3B4152' : '#A3ADBC'), batirMain(p, g, s, br) { [-0.085, 0, 0.085].forEach((x, i) => p.chair.boule(g, i === 1 ? '#5E6A80' : '#6F7B90', { p: [x, -0.06 - (i === 1 ? 0.05 : 0), 0], s: [0.06, 0.14, 0.05], r: [0, 0, x * 2.4], br, k: 0.05 })); } },
    pattes: { r: 0.075, x: 0.2, c: '#E8707C', batir: pieds('#E8707C', 3, 0.18) }, chapeau: { r: 0.7 },
    batir(p) {
      p.chair.tube(p.corps, [[0, 0.7, 0.02], [0, 0.9, 0.03], [0, 1.1, 0]], 0.36, 0.29, (x, y, z, s) => (s < 0.45 ? ['#7B5C9A', '#3F8F86', s * 2.2] : ['#3F8F86', '#5AA08A', (s - 0.45) * 1.8]), { os: [p.corps, p.tete], k: 0.16, seg: 7 }); // la gorge arc-en-ciel, seule fantaisie autorisée
      bec(p, 0.4, 0.07, 0.17, 0.2, '#454250', '#2F2D39'); p.nez.add(p.piece(geo.boule(14), '#F4F1F4', { p: [0, p.fy(0.4) + 0.05, p.T.z(0, p.fy(0.4)) + 0.05], s: [0.062, 0.042, 0.055], ombre: false })); // la petite cire blanche
      // le pigeon avance la tête par saccades : canal « ai »
      const z0 = p.tete.position.z; let a = 0; p.anime((t, dt, q) => { a += (q.ai - a) * min(1, dt * 26); p.tete.position.z = z0 + 0.13 * a; });
      // col, cravate, casque de réunion
      p.gC.add(p.piece(tourne(p, [[0.39, 0.725], [0.445, 0.75], [0.425, 0.84], [0.36, 0.875]], { nu: 34, nv: 6, exact: true }), '#FBFCFF', { s: [1, 1, 1.03] }, 'tissu')); p.paire((s) => p.gC.add(p.piece(relief(trace([[0, 0.05], [s * 0.17, 0.045], [s * 0.1, -0.11], [0, 0.05]]), 0.02, 0.012), '#FFFFFF', { p: [s * 0.012, 0.78, 0.435], r: [-0.1, s * 0.25, 0] })));
      const cr = p.C.plaquer(relief(trace([[-0.035, 0.24], [0.035, 0.24], [0.085, -0.14], [0, -0.24], [-0.085, -0.14], [-0.035, 0.24]]), 0.02, 0.014), 0, 0.46, 0.03); p.gC.add(p.piece(cr, (x, y) => (S((x + y) * 46) > 0.62 ? '#F2C230' : '#C2263A'), {}, 'soyeux'), p.piece(geo.boite(0.3), '#A81C30', { p: [0, 0.725, 0.475], s: [0.1, 0.085, 0.07], r: [-0.2, 0, 0] }, 'soyeux'));
      const y = p.fy(0.6), R0 = p.T.a(y) + 0.02, arc = Array.from({ length: 13 }, (_, i) => { const q = PI * (i / 12); return [C(q) * R0 * 1.04, y + S(q) * (p.T.H - y + 0.035), -0.05]; }); p.tete.add(p.piece(fuseau(arc, 0.024, 0.024, { seg: 26, cotes: 8 }), '#2A2D3A')); p.paire((s) => p.tete.add(p.piece(geo.cyl(1, 1, 22), '#2A2D3A', { p: [s * (R0 + 0.02), y, -0.05], r: [0, 0, PI / 2], s: [0.095, 0.07, 0.095] }), p.piece(geo.cyl(1, 1, 18), '#4FB3E8', { p: [s * (R0 + 0.06), y, -0.05], r: [0, 0, PI / 2], s: [0.05, 0.012, 0.05] })));
      p.tete.add(p.piece(fuseau([[-R0 - 0.02, y - 0.06, 0], [-R0 + 0.01, y - 0.2, 0.2], [-0.17, y - 0.24, 0.42]], 0.013, 0.013, { seg: 12, cotes: 6 }), '#2A2D3A'), p.piece(geo.boule(12), '#2A2D3A', { p: [-0.155, y - 0.24, 0.43], s: [0.05, 0.034, 0.034] }));
      // la mallette, avec les miettes du dossier dedans
      const m = tenir(p, p.brasD, { y: -0.13 }); m.add(p.piece(geo.boite(0.14), '#7A4B2A', { p: [0, -0.2, 0.03], s: [0.4, 0.28, 0.12] }, 'cuir'), p.piece(geo.tore(0.2, PI), '#4E2E18', { p: [0, -0.07, 0.03], s: [0.075, 0.075, 0.09] }), p.piece(geo.boite(0.1), '#5E3820', { p: [0, -0.16, 0.03], s: [0.41, 0.03, 0.13] })); p.paire((s) => m.add(p.piece(geo.boite(0.2), '#F2D06B', { p: [s * 0.11, -0.16, 0.098], s: [0.05, 0.05, 0.02] }, 'metal')));
      [-1, 1, 0].forEach((s) => queue(p, [[0, 0.02, 0.05], [s * 0.08, -0.06, -0.14], [s * 0.18, -0.18, -0.34]], 0.13, 0.08, (x, Y, z, k) => (k > 0.74 && k < 0.95 ? '#3B4152' : '#7D889C'), { x: s * 0.06, y: 0.2, plat: 1.2 }));
    },
  },
  // ---------------------------------------------------------------- Regard-Fixe
  oeilpattes: {
    matiere: 'mouille', fond: '#FBF7F0', tete: { A: 0.6, H: 1.18, D: 1, m: 2, n: 2 }, cou: 0.3, jambe: 0.5,
    peindreT(t) { for (const m of [1, -1]) for (const [d, y, k] of [[0.52, 0.86, 1], [0.6, 0.6, 1.1], [0.5, 0.3, -1], [0.78, 0.98, 0.8], [0.84, 0.34, -0.9]]) { t.trait([[m * (d + 0.3), y + 0.06 * k], [m * (d + 0.12), y - 0.01], [m * d, y + 0.03 * k], [m * (d - 0.1), y - 0.02 * k]], 0.018, '#E8505E', { tour: true }); t.trait([[m * (d + 0.08), y], [m * (d + 0.01), y - 0.07 * k], [m * (d - 0.07), y - 0.08 * k]], 0.011, '#E8505E', { tour: true }); } t.fondu(0, 0.3, '#EFD9D2'); },
    yeux: [[0, 0.53, 0.33, 0.33]], iris: '#2FA66A', bouche: { y: 0.15, l: 0.46, style: 'plat' },
    bras: { y: 0.4, l: 0.42, r: 0.058, r1: 0.058, rm: 0.1, c: '#E88A8E', main: '#E88A8E', rentre: 0.04 },
    pattes: { r: 0.066, x: 0.2, h: 0.09, c: '#E88A8E', batir(p, g) { g.add(p.piece(geo.boule(18), '#D8323A', { p: [0, 0.015, 0.06], s: [0.125, 0.1, 0.19] }), p.piece(geo.boite(0.4), '#FFFFFF', { p: [0, -0.055, 0.065], s: [0.27, 0.07, 0.42] }), p.piece(geo.boule(14), '#FFFFFF', { p: [0, -0.005, 0.2], s: [0.105, 0.065, 0.075] }), p.piece(geo.cyl(1, 1, 18), '#B8202A', { p: [0, 0.1, 0], s: [0.09, 0.06, 0.09] })); for (let i = 0; i < 3; i++) g.add(p.piece(geo.boite(0.3), '#FFFFFF', { p: [0, 0.112 - i * 0.022, 0.1 + i * 0.045], s: [0.11, 0.014, 0.02], r: [0.7, 0, 0], ombre: false })); } }, chapeau: { r: 0.7 },
    // L'œil est le personnage : iris et pupille posés sur le globe, aucune paupière, donc aucun clignement
    oeil(p, o, etat) {
      const g = new THREE.Group(), Q = 0.592 + [0, 0.006, 0.024][p.niveau], r = o.rx, iris = p.robe.iris || '#2FA66A', cap = (k, e, c, x = 0, y = 0) => { const m = p.piece(nappe(p, (u, v) => { const a = u * TAU, q = r * k * (1 - v); return [x * r + C(a) * q, y * r + S(a) * q, sqrt(max(0, Q * Q - (x * r + C(a) * q) ** 2 - (y * r + S(a) * q) ** 2)) - Q + e + (Q - 0.592)]; }, 34, 5, { ferme: true }), c, { ombre: false }); g.add(m); return m; }; g.userData.iris = true;
      const petit = { fache: 0.3, malin: 0.36, mi: 0.4, triste: 0.56, joie: 0.6, ferme: 0.2 }[etat] ?? 0.45, I = new THREE.Color(iris), clair = '#' + I.clone().lerp(new THREE.Color('#FFFFFF'), 0.42).getHexString(), fonce = '#' + I.clone().multiplyScalar(0.32).getHexString();
      cap(1, 0.05, fonce); cap(0.9, 0.056, (x, y) => { const a = Math.atan2(y, x), q = Math.hypot(x, y) / (r * 0.9); return q < 0.62 ? clair : S(a * 17) + 0.6 * S(a * 29 + 1) > 0.5 ? clair : iris; });
      const forme = { etoile: () => relief(etoile(5, 1, 0.5), 0.12, 0.08), coeur: () => relief(coeur(), 0.12, 0.08), croix: () => relief(croixForme(), 0.12, 0.08) }[etat]; if (forme) g.add(p.piece(forme(), etat === 'coeur' ? '#F0386B' : etat === 'etoile' ? '#FFC233' : '#171A42', { p: [0, 0, 0.045], s: r * 0.52, ombre: false })); else cap(petit, 0.064, '#171A42');
      const e = (x, y, k) => { const m = p.piece(geo.boule(12), '#FFFFFF', { p: [x * r, y * r, sqrt(Q * Q - (x * r) ** 2 - (y * r) ** 2) - Q * 2 + 0.592 + 0.066 + (Q - 0.592) * 2], s: [k * r, k * r * 0.85, 0.012], r: [-y * 0.5, x * 0.6, 0.5], ombre: false }, 'lueur'); g.add(m); }; e(-0.36, 0.4, 0.2); e(0.34, -0.36, 0.1); if (['joie', 'triste'].includes(etat)) { e(-0.1, -0.46, 0.12); e(0.3, 0.3, 0.09); } return g;
    },
    batir(p) {
      // le regard roule vraiment sur le globe, et rien ne le fait cligner
      const m = V3(0, p.fy(0.5), 0), e = new THREE.Euler(), d = V3(0, 0, 0); p.anime(() => { p.clin = 9; for (const o of p.yeux) { e.set(-0.34 * p.R.gy.v - 0.05, 0.42 * p.R.gx.v, 0); d.set(0, 0, 0.545).applyEuler(e); o.g.position.copy(m).add(d); o.g.rotation.copy(e); } });
      // un seul sourcil, mais il travaille pour deux
      const s = p.groupe(p.tete, 0, 1.03, 0.4); s.rotation.x = -0.6; const poils = p.groupe(s); poils.add(p.piece(fuseau([[-0.27, -0.045, -0.05], [-0.12, 0.03, 0.02], [0.1, 0.035, 0.025], [0.28, -0.04, -0.05]], 0.03, 0.022, { milieu: 0.062, seg: 18, cotes: 10 }), '#4A2E22', { s: [1, 1, 0.8] }, 'cheveux')); for (let i = 0; i < 7; i++) { const x = -0.2 + i * 0.066; poils.add(p.piece(geo.cone(6), '#4A2E22', { p: [x, 0.055 - x * x * 1.3, 0.01], s: [0.028, 0.1, 0.028], r: [0, 0, -x * 2 - 0.25], ombre: false }, 'cheveux')); }
      const P = { fache: [-0.09, -0.3], malin: [-0.02, 0.34], mi: [-0.07, 0.04], triste: [0.05, 0.3], joie: [0.09, 0], etoile: [0.12, 0], coeur: [0.1, 0], croix: [0.02, -0.25], ferme: [-0.1, 0] }; let y = 0, a = 0; p.anime((t, dt, q) => { const [h, r] = P[q.yeux] || [q.bouche === 'oh' ? 0.12 : 0, 0]; y += (h - y) * min(1, dt * 14); a += (r - a) * min(1, dt * 14); s.position.y = 1.05 + y; s.position.z = 0.42 - y * 0.7; poils.rotation.z = a; });
      queue(p, [[0, 0, 0.05], [0.16, -0.12, -0.16], [0.42, -0.14, -0.24], [0.6, 0.06, -0.2]], 0.1, 0.05, (x, Y, z, k) => (S(k * 26) > 0.4 ? '#D8606A' : '#E88A8E'), { y: 0.3, plus: (i, os) => { for (let n = 0; n < 4; n++) { const b = n * 1.57 + 0.4; os[3].add(p.piece(fuseau([[0, -0.02, 0], [C(b) * 0.05 + 0.03, 0.07, S(b) * 0.05], [C(b) * 0.11 + 0.05, 0.13, S(b) * 0.1]], 0.02, 0.008, { seg: 6, cotes: 6 }), '#D8606A')); } } }); // le nerf optique, un peu effiloché
      // son flacon de collyre : quand on ne cligne pas, il faut bien ça
      const f = tenir(p); f.add(p.piece(geo.boite(0.3), '#F4FAFF', { p: [0, 0.06, 0.03], s: [0.15, 0.2, 0.09] }), p.piece(geo.boite(0.2), '#2F86D8', { p: [0, 0.05, 0.07], s: [0.151, 0.09, 0.02], ombre: false }), p.piece(geo.boule(10), '#FFFFFF', { p: [0, 0.055, 0.08], s: [0.036, 0.022, 0.008], ombre: false }), p.piece(geo.cone(14), '#2F86D8', { p: [0, 0.21, 0.03], s: [0.05, 0.12, 0.05] }), p.piece(geo.boule(8), '#7CC7F7', { p: [0, 0.29, 0.03], s: [0.022, 0.03, 0.022], ombre: false })); p.flacon = f;
    },
  },
};
void chaine; void narines;

export const ROBES = {
  grillepain: [R('chrome', 'Chrome du dimanche', '#D3D9E2'), R('menthe', 'Menthe 1955', '#9FDCC4', { '#D3D9E2': '#9FDCC4', '#9AA4B4': '#6FB59B', '#C8323A': '#F4EFE2', '#FF7E6B': '#F2938A', '#A8622A': '#A8622A', '#F2CD8C': '#F2CD8C', '#EDBE74': '#EDBE74' }), R('braise', 'Rouge surchauffe', '#C8262E', { '#D3D9E2': '#D22B32', '#9AA4B4': '#8E1820', '#C8323A': '#2B2F39', '#FF7E6B': '#FFB04A' })],
  chaussette: [R('framboise', 'Tiroir du haut', '#E85A7A'), R('sport', 'Fond de sac de sport', '#F4F4F2', { '#E85A7A': '#F4F4F2', '#FFF1E0': '#2D6CDF', '#3FA7A0': '#D8323A', '#4A1A2E': '#23305A', '#B8324F': '#F59AAE' }), R('grandmere', 'Tricot de mamy', '#6E9A5B', { '#E85A7A': '#6E9A5B', '#FFF1E0': '#F2C85A', '#3FA7A0': '#B5502E', '#4A1A2E': '#26381E', '#B8324F': '#E58A5A' })],
  patate: [R('bintje', 'Bintje', '#CB9C5C'), R('rosette', 'Peau rouge', '#C2606A', { '#CB9C5C': '#C46672', '#B5854A': '#A84C5A', '#A87842': '#93404E', '#7E5528': '#6B2A38', '#D8A86A': '#D47C86', '#C2263A': '#2F5FA8', '#9A1A2C': '#1F4480' }), R('vitelotte', 'Vitelotte chic', '#5E4A86', { '#CB9C5C': '#6A5496', '#B5854A': '#54407C', '#A87842': '#463468', '#7E5528': '#2E2148', '#D8A86A': '#8068AE', '#F9E7AE': '#B79CE0', '#F2845F': '#E070A8', '#C2263A': '#E3B34A', '#9A1A2C': '#B5862A' })],
  trone: [R('royale', 'Porcelaine royale', '#F4F7FB'), R('ebene', 'Marbre noir', '#2F2D3A', { '#F4F7FB': '#3A3846', '#FBFDFF': '#4A4858', '#C9D2E4': '#5E5A70', '#B8203A': '#5B3FA0', '#8E1428': '#3E2A78' }), R('bonbon', 'Salle de bains 1974', '#F2A9B8', { '#F4F7FB': '#F4AFBE', '#FBFDFF': '#F9C4CF', '#C9D2E4': '#DE8A9C', '#F59AAE': '#E8506E', '#B8203A': '#2F9A8E', '#8E1428': '#1F7068' })],
  pouletgomme: [R('jaune', 'Jaune qui couine', '#F9D23C'), R('rose', 'Rose magasin de farces', '#F9A8C0', { '#F9D23C': '#F9AFC4', '#EFB924': '#EE8CA8', '#DDA21A': '#D86E90', '#F28A22': '#F2C230', '#E0741A': '#E0A51A' }), R('fluo', 'Vert radioactif', '#A8E83C', { '#F9D23C': '#B2EA4A', '#EFB924': '#86CC2A', '#DDA21A': '#6AAE1A', '#F28A22': '#FF5CA8', '#E0741A': '#E03E8C', '#E0303A': '#7A3FD0' })],
  bananeheros: [R('mure', 'Mûre à point', '#FFD52E'), R('verte', 'Justicière pas mûre', '#A6D23C', { '#FFD52E': '#A9D640', '#E2B01C': '#7FAE22', '#D8262E': '#5B3FC0', '#A81420': '#3E2A90', '#B8162A': '#46309E', '#F2B01E': '#7FAE22' }), R('nuit', 'Banane de la nuit', '#4A3A2E', { '#FFD52E': '#54443A', '#E2B01C': '#2E2520', '#D8262E': '#F29A1C', '#A81420': '#B86A0C', '#B8162A': '#D07F10', '#FFEFB4': '#F2DDB0', '#FFF4CF': '#F6E6C0', '#7A5230': '#2A201A' })],
  pigeon: [R('biset', 'Place de l’Yser', '#8E99AB'), R('roux', 'Cadre supérieur', '#B5764A', { '#8E99AB': '#BE8258', '#A3ADBC': '#CF9A72', '#A9B2C1': '#E0B896', '#76839A': '#A5663C', '#5E6A80': '#8A5030', '#6F7B90': '#9A5E3A', '#7D889C': '#B0744A', '#3B4152': '#5E3420', '#C2263A': '#2F5FA8', '#A81C30': '#234A86' }), R('colombe', 'Stagiaire tout blanc', '#F2F3F7', { '#8E99AB': '#F1F3F7', '#A3ADBC': '#FAFBFD', '#A9B2C1': '#FFFFFF', '#76839A': '#E6EAF1', '#5E6A80': '#C9D0DC', '#6F7B90': '#DCE2EA', '#7D889C': '#E9EDF3', '#3B4152': '#B9C2D0', '#C2263A': '#2E9A6A', '#A81C30': '#1F7A52', '#7B5C9A': '#D9C6EA', '#3F8F86': '#BFE0DC', '#5AA08A': '#D6EDE2', '#4F8F86': '#D3E6E6' })],
  oeilpattes: [R('vert', 'Vert soupçon', '#2FA66A'), R('bleu', 'Bleu insomnie', '#2F86D8', { '#D8323A': '#2F9A8E', '#B8202A': '#1F7068', '#4A2E22': '#E0B04A' }, { iris: '#2F86D8' }), R('feu', 'Lentilles de soirée', '#E8542E', { '#D8323A': '#2B2A38', '#B8202A': '#17161F', '#4A2E22': '#24222C', '#FBF7F0': '#FFF0D2', '#EFD9D2': '#F2C9A0' }, { iris: '#F0602A' })],
};

export const CARACTERES = {
  // Tartinator : tremble, avale le pain, fume… DING !
  grillepain: {
    voix: { f: 430, w: 'square', v: 'eiie', vit: 1.9, chute: 0.3 }, rythme: 3.4,
    repos(t, p) { const n = S(t * 47) * (S(t * 1.3) > 0.2 ? 1 : 0.25); p.dx = 0.008 * n; p.e = 1 + 0.02 * S(t * 9); p.gx = [0.9, -0.9, 0.2, -0.5, 1][floor(t * 1.9) % 5]; p.gy = 0.3 * S(t * 2.7); deux(p, [0.42 + 0.05 * n, -0.95, 0.75, 1]); p.ai = 0.05 + 0.05 * S(t * 5); p.qu = 0.3 * S(t * 4); p.o = 1.06; },
    pense(t, p, x) { const m = (t % 3) / 3, c = m < 0.82; p.ai = c ? -0.95 : 0.9; const n = c ? m : 0.1; p.dx = 0.02 * n * S(t * 70); p.e = c ? 1 - 0.1 * n : 1.12; p.dy = c ? 0 : 0.12 * bat((m - 0.82) * 17); p.yeux = c ? 'ouvert' : 'joie'; p.o = 1 + 0.4 * n; deux(p, c ? [0.3, -0.8, 1.5 + 0.1 * S(t * 30), 1.15] : [2.3, 0.4, 0.1, 1.1]); const q = floor(t / 3); x.une('f' + q, m > 0.45, () => x.emettre('fumee', 3, { y: x.hauteur, z: 0.1 })); x.une('d' + q, m > 0.82, () => { x.dire('eclat'); x.emettre('sable', 6, { y: x.hauteur, z: 0.1 }); }); },
    repondu(t, p, x) { p.ai = 0.55 + 0.08 * S(t * 4); p.yeux = t % 3 > 2.6 ? 'ouvert' : 'joie'; p.d = [2.2, -1.95 + 0.1 * S(t * 9), 0.25, 1.15]; p.g = [0.4, -1.1, 0.75, 1]; p.bouche = 'rire'; p.b = 0.8; p.dx = 0.005 * S(t * 44); x.une('g', t > 0.3, () => x.emettre('goutte', 3, { y: x.hauteur })); },
    joie(t, p, x) { const q = floor(t / 0.52), k = (t / 0.52) % 1; p.yeux = 'joie'; p.bouche = 'rire'; p.dy = 0.5 * 4 * k * (1 - k); p.e = 0.84 + 0.36 * S(k * PI); p.ai = 1.35 * S(k * PI); p.rz = 0.14 * (q % 2 ? 1 : -1) * S(k * PI); deux(p, [2.3 + 0.3 * S(t * 24), 0.4, 0.1, 1.2]); p.qu = S(t * 14); x.une('d' + q, true, () => { x.dire(q % 2 ? 'boing' : 'eclat'); x.emettre('sable', 5, { y: x.hauteur, z: 0.1, force: 1.5 }); }); x.une('c', t > 0.2, () => x.dire('cri', 'content')); },
    peine(t, p, x) { const c = t < 0.9; p.yeux = c ? 'ouvert' : 'croix'; p.bouche = 'grimace'; p.dx = c ? 0.035 * S(t * 80) : 0; p.ai = c ? -1 : -0.35; p.e = c ? 1.06 : 0.86; p.pz = c ? 0 : 0.22 * doux((t - 0.9) / 0.5); p.tz = c ? 0 : 0.12; deux(p, c ? [1.6, 0.5 * S(t * 60), 0, 1.1] : [0.1, 0.05, 0.25, 1.1]); x.une('z', true, () => { x.emettre('eclair', 7, { y: x.hauteur * 0.9 }); x.dire('panne'); }); x.une('f', !c, () => { x.emettre('fumee', 9, { y: x.hauteur, z: 0.05 }); x.dire('pouf'); }); x.une('f' + floor(t / 0.8), !c, () => x.emettre('fumee', 2, { y: x.hauteur, z: 0.05 })); x.une('c', t > 1.1, () => x.dire('cri', 'triste')); },
    gestes: {
      tic: [2.3, (k, p, x, s) => { if (k < 0.58) { const e = doux(k / 0.12); p.ai = -e; p.dx = 0.03 * (k / 0.58) * S(s * 85); p.e = 1 - 0.16 * (k / 0.58); p.o = 1 + 0.4 * (k / 0.58); p.d = va(p.d, [0.5, -0.4, 1.0, 1.1], cloche(k / 0.3)); } else { const e = 1 - doux((k - 0.62) / 0.3); p.ai = 1.5 * e; p.e = 1 + 0.2 * e; p.bouche = 'oh'; p.o = 1.35; deux(p, [2.4, 0.3, 0, 1.2]); if (k > 0.86) { p.bouche = 'grimace'; p.gx = -0.8; p.d = [2.1, -1.9, 0.3, 1.1]; } } x.une('m', k > 0.05, () => x.dire('clac')); x.une('d', k > 0.58, () => { x.bondir(0.75, 0.5); x.dire('eclat'); x.emettre('sable', 10, { y: x.hauteur, z: 0.1, force: 1.6 }); x.emettre('hop', 1, { y: x.hauteur + 0.6 }); }); }], // DING ! Pardon.
      bis: [2, (k, p, x, s) => { const e = cloche(k); p.to = 0.35 * S(s * 30) * e; p.ai = 0.3 * S(s * 22) * e; p.g = va(p.g, [0.9, -1.6 + 0.3 * S(s * 26), 0.7, 1], e); p.d = va(p.d, [0.9, -1.6 - 0.3 * S(s * 26), 0.7, 1], e); p.yeux = 'ferme'; x.une('m', k > 0.12, () => { x.dire('croustille'); x.emettre('sable', 14, { y: 0.35, large: 0.5 }); }); }], // vide son ramasse-miettes
      salut: [1.5, (k, p, x, s) => { p.ai = 0.9 * bat(s * 7); deux(p, [2.2, 0.5 * S(s * 22), 0.2, 1.15]); p.bouche = 'rire'; x.une('d', k > 0.04, () => { x.bondir(0.5, 0.42); x.dire('eclat'); }); x.une('e', k > 0.5, () => x.dire('eclat')); }],
    },
  },
  // Orpheline : sautille, scrute l'horizon, brandit son avis de recherche
  chaussette: {
    voix: { f: 340, w: 'triangle', v: 'ouia', vit: 0.95, vib: 0.03, chute: -0.2 }, rythme: 5.5,
    repos(t, p) { p.g = [0.95 + 0.06 * S(t * 1.4), -0.35, 0.9, 1.05]; p.d = [0.35, -0.5, 0.5, 1]; p.px = 0.12 * S(t * 0.8); p.pz = 0.08 + 0.05 * S(t * 1.5); p.gx = S(t * 0.8); p.gy = 0.2; p.e = 1 + 0.025 * S(t * 1.6); p.to = 0.35 * S(t * 0.8); },
    pense(t, p, x) { const s = S(t * 1.1), c = Math.sign(s); p.d = [1.9, -2.15, 0.75, 1.12]; p.g = [0.95, -0.35, 1.0, 1.05]; p.to = 0.8 * c * doux(abs(s) * 2); p.px = 0.18 * c * doux(abs(s) * 2); p.gx = 0.9 * c; p.e = 1.06; p.yeux = abs(s) < 0.25 ? 'mi' : 'ouvert'; x.une('h' + floor(t / 5), t > 2, () => x.emettre('hein', 1, { y: x.hauteur + 0.2 })); },
    repondu(t, p, x) { p.yeux = 'mi'; p.g = [0.3, -0.75, 1.35, 1.1]; p.d = [0.3, -0.95, 1.2, 1.1]; p.px = 0.07 * S(t * 1.5); p.pz = 0.12; p.bouche = 'repos'; x.une('c' + floor(t / 2.4), t > 0.4, () => x.emettre('coeur', 1, { y: x.hauteur * 0.7 })); }, // elle serre l'affiche contre elle
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const q = floor(t / 0.56), k = (t / 0.56) % 1; p.dy = 0.6 * 4 * k * (1 - k); p.e = 0.72 + 0.6 * S(k * PI); p.ry = PI * 2 * doux(k) * (q % 3 === 2 ? 1 : 0); p.px = 0.35 * (q % 2 ? 1 : -1) * S(k * PI); p.g = [2.35, 0.2, 0.3, 1.2]; p.d = [2.35, 0.4 * S(t * 20), 0.2, 1.15]; x.une('b' + q, true, () => { x.dire('boing'); if (q % 2) x.emettre('coeur', 2, { y: x.hauteur }); }); x.une('c', t > 0.1, () => x.dire('cri', 'content')); },
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'triste'; const k = doux(t / 1.2); p.e = 1 - 0.36 * k; p.pz = 0.55 * k; p.px = 0.25 * k + 0.04 * S(t * 3); p.g = [0.5, -0.3, 0.8, 1]; p.d = [0.15, -0.65, 1.8, 1.25]; p.to = 0.2 * S(t * 1.6) * k; x.une('c', t > 0.4, () => x.dire('cri', 'triste')); x.une('l' + floor(t / 0.9), t > 0.6, () => x.emettre('larme', 2, { y: x.hauteur * 0.65 })); }, // elle s'affaisse comme au pied du lit
    gestes: {
      tic: [2.8, (k, p, x, s) => { const e = cloche(k, 0.15, 0.85); p.g = va(p.g, [1.25, -0.1, 1.15 + 0.12 * S(s * 9), 1.25], e); p.d = va(p.d, [0.75, -0.9, 1.5, 1.2], e); p.bouche = S(s * 14) > 0 ? 'parle' : 'oh'; p.tz = 0.12 * S(s * 5) * e; p.dy = 0.05 * bat(s * 7) * e; x.une('a', k > 0.12, () => x.dire('cri')); x.une('b', k > 0.5, () => x.dire('cri', 'surpris')); }], // « Vous l'avez vue ? »
      bis: [2.4, (k, p, x) => { const e = cloche(k, 0.3, 0.7); p.pz = 1.15 * e; p.e = 1 + 0.12 * e; p.yeux = 'mi'; p.d = va(p.d, [0.9, -0.2, 0.9, 1.1], e); p.gx = S(k * 20); x.une('r', k > 0.3, () => x.dire('renifle')); x.une('p', k > 0.62, () => x.emettre('fumee', 3, { y: 0.3, z: 0.7 })); }], // regarde derrière le radiateur
      salut: [1.6, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [2.2, 0.4 + 0.45 * S(s * 14), 0.2, 1.1], e); p.px = -0.2 * e; p.bouche = 'rire'; x.une('b', k > 0.05, () => { x.bondir(0.35, 0.4); x.dire('cri'); }); }],
    },
  },
  // Farineux : baise-main, courbettes, nuage de farine
  patate: {
    voix: { f: 140, w: 'triangle', v: 'oaou', vit: 0.75, grave: true, chute: -0.12 }, rythme: 6.5,
    repos(t, p) { p.rz = 0.05 * S(t * 0.9); p.tz = 0.05 * S(t * 0.9 + 0.8); p.e = 1.02 + 0.02 * S(t * 1.6); p.g = [0.3, -0.4, -0.75, 1]; p.d = [0.75, -1.0, 0.95 + 0.06 * S(t * 1.3), 1.05]; p.ty = 0.2 * S(t * 0.5); p.yeux = t % 6 > 5.2 ? 'malin' : 'ouvert'; },
    pense(t, p) { p.g = [0.75, -1.5 + 0.14 * S(t * 8), 1.35, 1.2]; p.d = [0.6, -1.0, 0.8, 1]; p.yeux = 'mi'; p.gy = 0.6; p.gx = 0.5 * S(t * 0.8); p.tz = 0.12; p.rz = 0.03 * S(t * 1.2); p.jd = [0.1, 0.1, 0.15 * bat(t * 3), 1]; }, // il frise sa moustache
    repondu(t, p, x) { p.yeux = 'ferme'; p.d = [0.35, -1.15, 1.45, 1.15]; p.g = [0.3, -0.4, -0.75, 1]; p.tx = 0.1 + 0.04 * S(t * 2); p.e = 0.97 + 0.02 * S(t * 2); x.une('r', t > 0.4, () => x.dire('renifle')); x.une('p' + floor(t / 2.2), t > 0.8, () => x.emettre('petale', 1, { y: x.hauteur * 0.6, z: 0.6 })); }, // il hume sa rose
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const s = S(t * 4.2); p.ry = 0.9 * S(t * 2.1); p.rz = 0.16 * s; p.dx = 0.12 * s; p.dy = 0.14 * bat(t * 4.2); p.g = [1.5, -0.5, 0.6 + 0.3 * s, 1.1]; p.d = [2.2, 0.2, 0.2 - 0.2 * s, 1.15]; p.jg = [0.2 * max(0, s), 0, 0, 1]; p.jd = [0.2 * max(0, -s), 0, 0, 1]; x.une('f' + floor(t / 0.75), true, () => x.emettre('fumee', 3, { y: x.hauteur * 0.7, large: 0.5 })); x.une('p' + floor(t / 0.6), t > 0.3, () => x.emettre('petale', 3, { y: x.hauteur + 0.2 })); x.une('c', t > 0.1, () => x.dire('cri', 'rire')); },
    peine(t, p, x) { const k = doux((t - 0.25) / 0.5); p.yeux = t < 0.4 ? 'ouvert' : 'croix'; p.bouche = t < 0.6 ? 'oh' : 'triste'; p.rz = -1.42 * k; p.pivot = 0.1; p.dy = 0.18 * k; p.dx = -0.5 * k; p.e = 1 - 0.12 * cloche((t - 0.7) / 0.5); p.g = [1.4, 0.3, 0, 1]; p.d = [0.5, -1.2, 1.1, 1.05]; p.jg = [0.3 * k, 0, 0.2 * S(t * 6) * k, 1]; p.jd = [0.3 * k, 0, -0.2 * S(t * 6) * k, 1]; x.une('b', t > 0.72, () => { x.dire('boum'); x.emettre('fumee', 8, { y: 0.3, large: 0.6 }); }); x.une('c', t > 0.15, () => x.dire('cri', 'surpris')); x.une('s', t > 1.4, () => x.dire('cri', 'triste')); }, // pamoison dans la farine
    gestes: {
      tic: [2.8, (k, p, x) => { const e = cloche(k, 0.22, 0.78); p.d = va(p.d, [0.55, -0.15, 1.45, 1.35], e); p.g = va(p.g, [0.3, -1.2, 0.85, 1.05], e); p.pz = 0.3 * e; p.jg = [0.05, 0, 0.45 * e, 1]; p.yeux = k > 0.35 && k < 0.7 ? 'malin' : 'ouvert'; p.tz = 0.12 * e; x.une('b', k > 0.35, () => { x.dire('bisou'); x.emettre('coeur', 3, { y: x.hauteur * 0.7, z: 0.6 }); }); }], // la rose, un genou presque à terre
      bis: [2.2, (k, p, x, s) => { const e = cloche(k); p.to = 0.4 * S(s * 26) * e; p.yeux = 'ferme'; p.g = va(p.g, [0.8, 0.2 * S(s * 26), 0, 1], e); p.d = va(p.d, [0.9, -0.2 * S(s * 26), 0, 1], e); x.une('f', k > 0.2, () => { x.emettre('fumee', 10, { y: x.hauteur * 0.55, large: 0.5 }); x.dire('pouf'); }); x.une('e', k > 0.7, () => x.dire('cri', 'surpris')); }],
      salut: [2.2, (k, p, x) => { const e = cloche(k, 0.28, 0.72); p.pz = 0.8 * e; p.g = va(p.g, [1.5, 0.3, -0.5, 1.15], e); p.d = va(p.d, [0.3, -1.35, 0.85, 1.05], e); p.jd = [0.05, 0, -0.35 * e, 1]; p.yeux = e > 0.5 ? 'ferme' : 'ouvert'; x.une('c', k > 0.25, () => x.dire('cri')); }],
    },
  },
  // Majesté Porcelaine : ne bouge presque pas. Écoute. Puis tire la chasse.
  trone: {
    voix: { f: 120, w: 'sine', v: 'ouao', vit: 0.6, grave: true, vib: 0.02, chute: -0.15 }, rythme: 7.5,
    repos(t, p) { p.tx = -0.08; p.ty = 0.12 * S(t * 0.5); p.tz = 0.03 * S(t * 0.7); p.e = 1 + 0.012 * S(t * 1.2); p.d = [0.85, -0.55, 0.65 + 0.04 * S(t), 1.05]; p.g = [0.4, -0.9, 0.95, 1]; p.yeux = t % 7 > 5.4 ? 'mi' : 'ouvert'; },
    pense(t, p) { p.tx = 0.08 + 0.09 * max(0, S(t * 2.2)); p.tz = 0.07; p.yeux = 'mi'; p.g = [0.3, -1.2, 1.5, 1.2]; p.d = [0.85, -0.55, 0.65, 1.05]; p.gx = 0.4 * S(t * 0.6); }, // hoche la tête, comme un psy
    repondu(t, p) { p.yeux = 'ferme'; p.tx = -0.18; p.d = [1.7, -0.2, 0.4 + 0.05 * S(t * 2), 1.1]; p.g = [0.4, -0.9, 0.95, 1]; p.e = 1.03 + 0.015 * S(t * 2); },
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; p.ai = t % 1.6 < 0.5 ? 1 : 0.35; p.dy = 0.1 * bat(t * 7); p.rz = 0.07 * S(t * 7); p.tz = -0.12 * S(t * 7); p.d = [2.3, 0.15, 0.3 * S(t * 7), 1.2]; p.g = [2.1, 0.4 + 0.3 * S(t * 10), 0.2, 1.1]; x.une('f' + floor(t / 1.6), true, () => { x.dire('plouf'); x.emettre('goutte', 11, { y: x.hauteur * 0.5, z: 0.1, large: 0.3, force: 2 }); x.emettre('bulle', 5, { y: x.hauteur * 0.6, z: 0.2 }); }); x.une('c', t > 0.2, () => x.dire('cri', 'content')); }, // grandes eaux
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'triste'; const m = max(0, S(t * 5)); p.dx = 0.012 * S(t * 34) * m; p.tx = 0.4 * doux(t / 0.8); p.e = 0.93 + 0.03 * m; p.ai = 0.25; p.d = [0.3, 0.1, 0.4, 1.05]; p.g = [0.25, -0.75, 1.75, 1.25]; x.une('g' + floor(t / 1.1), t > 0.2, () => { x.dire('gargouille'); x.emettre('bulle', 3, { y: x.hauteur * 0.48, z: 0.2 }); }); x.une('c', t > 0.8, () => x.dire('cri', 'triste')); }, // bouchée par l'émotion
    gestes: {
      tic: [2.8, (k, p, x, s) => { const e = cloche(k, 0.12, 0.85); p.ai = k > 0.18 && k < 0.8 ? 1 : 0; p.g = va(p.g, [1.6, -1.1, 0.2, 1.25], cloche(k / 0.4, 0.3, 0.6)); p.gx = k < 0.35 ? -0.9 : 0; p.to = 0.1 * S(s * 22) * (k > 0.25 ? e : 0); p.yeux = k > 0.3 ? 'ferme' : 'ouvert'; p.bouche = k > 0.3 && k < 0.8 ? 'oh' : 'repos'; x.une('c', k > 0.18, () => { x.dire('clac'); x.dire('plouf'); }); x.une('g', k > 0.35, () => { x.dire('glou'); x.emettre('goutte', 7, { y: x.hauteur * 0.5, z: 0.15, large: 0.25, force: 1.3 }); }); x.une('s', k > 0.85, () => x.dire('cri', 'content')); }], // dossier classé
      bis: [2.4, (k, p, x) => { const e = cloche(k, 0.25, 0.7); p.d = va(p.d, [0.5, -0.25, 1.35, 1.25], e); p.tx = 0.18 * e; p.yeux = 'mi'; p.ty = 0.3 * S(k * TAU); x.une('t', k > 0.35, () => x.dire('pop')); x.une('e', k > 0.42, () => x.emettre('eclat', 4, { y: x.hauteur * 0.7, z: 0.8 })); }], // il adoube, avec la ventouse
      salut: [2.2, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [2.0, -0.4 + 0.25 * S(s * 6), 0.4, 1.1], e); p.tx = 0.22 * e * (k > 0.5 ? 1 : 0.3); p.tz = 0.08 * S(s * 6) * e; x.une('c', k > 0.15, () => x.dire('cri')); }], // le petit tour de poignet royal
    },
  },
  // Couic : tout mou, puis COUIIIC
  pouletgomme: {
    voix: { f: 900, w: 'square', v: 'iiui', vit: 1.6, chute: 0.6 }, rythme: 3.8,
    repos(t, p) { p.px = 0.22 * S(t * 1.7); p.pz = 0.1 * S(t * 1.2); p.tz = -0.35 * S(t * 1.7 - 0.7); p.tx = 0.1 * S(t * 2.3); p.g = [0.45 + 0.35 * S(t * 1.7 - 0.5), 0.5 * S(t * 1.7 - 1), 0.05, 1.1]; p.d = [0.45 - 0.35 * S(t * 1.7 - 0.5), -0.5 * S(t * 1.7 - 1), 0.05, 1.1]; p.e = 1 + 0.04 * S(t * 3.4); p.gx = 0.9 * S(t * 0.7); p.o = 1.15; },
    pense(t, p) { p.tz = 0.9 * S(t * 1.1); p.px = 0.3 * S(t * 1.1 + 0.6); p.o = 1.3; p.bouche = 'plat'; p.g = [0.3, 0.3, 0, 1.15]; p.d = [2.1, -1.7 + 0.2 * S(t * 7), 0.2, 1.2]; p.gx = S(t * 5); p.gy = S(t * 3.1); }, // la tête bascule d'une épaule à l'autre
    repondu(t, p) { p.yeux = 'mi'; p.e = 0.9 + 0.05 * S(t * 5); p.tz = 0.25 * S(t * 2.5); p.g = [0.35, -0.6, 0.9, 1.1]; p.d = [0.35, -0.6, 0.9, 1.1]; p.bouche = 'plat'; p.px = 0.12 * S(t * 2.5); },
    joie(t, p, x) { p.yeux = 'ouvert'; p.o = 1.35; p.bouche = 'rire'; const q = floor(t / 0.48), k = (t / 0.48) % 1; p.e = 0.64 + 0.62 * S(k * PI); p.dy = 0.35 * 4 * k * (1 - k); p.px = 0.55 * (q % 2 ? 1 : -1) * S(k * PI); p.tz = -0.6 * (q % 2 ? 1 : -1) * S(k * PI); p.g = [1.6 + 1.0 * S(t * 17), 0.8 * S(t * 13), 0, 1.35]; p.d = [1.6 - 1.0 * S(t * 17), 0.8 * S(t * 13 + 1), 0, 1.35]; p.jg = [0.5 * S(k * PI), 0.4, 0, 1.1]; p.jd = [0.5 * S(k * PI), 0.4, 0, 1.1]; x.une('c' + floor(t / 0.96), true, () => x.dire('cri', 'content')); x.une('b' + q, true, () => x.emettre('note', 2, { y: x.hauteur })); },
    peine(t, p, x) { const k = doux(t / 1.1); p.yeux = 'triste'; p.bouche = 'triste'; p.e = 1 - 0.5 * k + 0.02 * S(t * 9) * (1 - k); p.pz = 0.6 * k; p.tx = 0.7 * k; p.px = 0.15 * S(t * 2) * k; deux(p, [0.6, 0.2, 0.3, 1.2]); p.jg = [0.7 * k, 0.3, 0, 1]; p.jd = [0.7 * k, 0.3, 0, 1]; x.une('p', true, () => x.dire('pschit')); x.une('f' + floor(t / 0.5), t < 1.6, () => x.emettre('fumee', 1, { y: x.hauteur * 0.4, z: -0.4 })); x.une('c', t > 1.3, () => x.dire('cri', 'triste')); }, // il se dégonfle en un long couinement
    gestes: {
      tic: [1.9, (k, p, x, s) => { if (k < 0.3) { const e = doux(k / 0.25); p.e = 1 - 0.42 * e; p.yeux = 'croix'; p.bouche = 'plat'; deux(p, [0.9, 0.9, 0, 0.9]); } else { const e = 1 - doux((k - 0.45) / 0.5), v = S(s * 40) * e; p.e = 1 + 0.3 * e; p.bouche = 'rire'; p.b = 1.2; p.o = 1.5; p.tx = -0.5 * e; p.dx = 0.02 * v; deux(p, [2.3, 0.4 * v, 0, 1.4]); } x.une('p', k > 0.02, () => x.dire('pschit')); x.une('c', k > 0.3, () => { x.dire('cri'); x.emettre('hop', 1, { y: x.hauteur + 0.4 }); }); }], // on l'a pressé. COUIIIC
      bis: [2, (k, p, x, s) => { const e = cloche(k); p.to = 1.9 * S(s * 5) * e; p.g = va(p.g, [1.5, 0.9 * S(s * 5), 0, 1.4], e); p.d = va(p.d, [1.5, -0.9 * S(s * 5), 0, 1.4], e); p.tz = 0.5 * S(s * 5 + 1) * e; p.yeux = 'croix'; x.une('b', k > 0.15, () => x.dire('boing')); x.une('b2', k > 0.55, () => x.dire('boing')); }], // tire-bouchon
      salut: [1.5, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [2.4, 1.3 * S(s * 15), 0, 1.45], e); p.tz = 0.5 * S(s * 15) * e; p.bouche = 'rire'; x.une('c', k > 0.08, () => x.dire('cri')); }],
    },
  },
  // Super Peau : pose héroïque, décollage, glissade
  bananeheros: {
    voix: { f: 200, w: 'sawtooth', v: 'aoae', vit: 1.05, chute: -0.08 }, rythme: 5,
    repos(t, p) { p.px = 0.3 + 0.03 * S(t * 1.3); p.rz = 0.06; p.e = 1.04 + 0.02 * S(t * 2); deux(p, HANCHE); p.ai = 0.16 + 0.1 * S(t * 1.7); p.ty = 0.25 * S(t * 0.6); p.jg = [0.16, 0, 0, 1]; p.jd = [0.16, 0, 0, 1]; p.yeux = t % 6 > 5 ? 'malin' : 'ouvert'; },
    pense(t, p) { p.px = 0.24; p.yeux = 'fache'; p.g = [...MENTON]; p.d = [...HANCHE]; p.ai = 0.12 + 0.08 * S(t * 2); p.gx = 0.9 * S(t * 1.1); p.jd = [0.16, 0, 0.12 * bat(t * 4), 1]; p.ty = 0.35 * S(t * 1.1); },
    repondu(t, p) { p.px = 0.2; p.yeux = 'malin'; deux(p, CROISE); p.ai = 0.5 + 0.12 * S(t * 3); p.e = 1.05; p.tx = -0.12; }, // bras croisés, cape au vent
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const k = doux(t / 0.5); p.dy = 0.75 * k + 0.14 * S(t * 3.4) * k; p.rz = -0.75 * k; p.pivot = 0.4; p.dx = 0.22 * S(t * 1.8) * k; p.ry = 0.5 * S(t * 1.8); p.px = 0.12; p.g = [0.25, 0.1, -0.2, 1]; p.d = [2.85, 0.05, 0.25, 1.35]; p.ai = 1; p.jg = [0.05, 0.2 * S(t * 9), 0, 1.05]; p.jd = [0.05, 0.2 * S(t * 9 + 2), 0, 1.05]; x.une('w', true, () => { x.dire('teleporte'); x.emettre('fumee', 6, { y: 0.15 }); }); x.une('e' + floor(t / 0.6), t > 0.4, () => x.emettre('etoile', 2, { y: x.hauteur * 0.7 })); x.une('c', t > 0.3, () => x.dire('cri', 'content')); }, // vol plané, poing en avant
    peine(t, p, x) { const k = doux((t - 0.35) / 0.28); p.yeux = t < 0.35 ? 'ouvert' : t < 1.8 ? 'croix' : 'triste'; p.bouche = t < 0.65 ? 'oh' : 'triste'; p.dx = 0.5 * doux(t / 0.35) * (1 - doux((t - 1.9) / 0.6)); const b = k * (1 - doux((t - 2.1) / 0.6)); p.rx = -PI * b; p.pivot = 0.5; p.dy = 0.24 * b + 0.3 * S(b * PI); p.px = 0.2 * (1 - b); deux(p, b > 0.5 ? [1.9, 0.5, 0, 1.15] : [2.2, 0.5 * S(t * 30), 0, 1.1]); p.jg = [0.35 * b, 0, 0.6 * S(t * 11) * b, 1.05]; p.jd = [0.35 * b, 0, -0.6 * S(t * 11) * b, 1.05]; p.ai = 0.95 * b; x.une('g', true, () => x.dire('trappe')); x.une('b', t > 0.62, () => { x.dire('badaboum'); x.emettre('etoile', 6, { y: 0.5 }); }); x.une('c', t > 1.9, () => x.dire('cri', 'triste')); }, // a glissé sur… sa propre peau : planté tête en bas, les bottes qui pédalent
    gestes: {
      tic: [2.6, (k, p, x, s) => { const g = k < 0.45, e = g ? doux(k / 0.12) : 1 - doux((k - 0.8) / 0.2); if (g) { p.dx = -0.45 + 0.9 * (k / 0.45); p.rz = -0.35 * e; p.px = 0.5; deux(p, [1.7 + 0.5 * S(s * 24), 0.5, 0, 1.15]); p.bouche = 'oh'; p.o = 1.3; p.jg = [0.6, 0, 0, 1]; p.jd = [0.1, -0.4, 0, 1]; } else { p.dx = 0.45 * (1 - doux((k - 0.5) / 0.4)); p.d = va(HANCHE, [2.8, 0.1, 0.1, 1.3], e); p.g = [...HANCHE]; p.yeux = 'malin'; p.ai = e; p.px = 0.3; } x.une('z', k > 0.02, () => x.dire('trappe')); x.une('t', k > 0.47, () => { x.dire('fanfare', 0.5); x.emettre('etoile', 4, { y: x.hauteur }); }); }], // glisse, se rattrape, prétend que c'était voulu
      bis: [2, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [1.5, 1.65, 0, 1.1], e); p.d = va(p.d, [1.5, 1.65, 0, 1.1], e); p.e = 1 + 0.07 * S(s * 9) * e; p.ty = 0.6 * S(s * 4) * e; p.yeux = 'malin'; x.une('g', k > 0.2, () => x.dire('cri')); }],
      salut: [1.6, (k, p, x) => { const e = cloche(k); p.d = va(p.d, [2.8, 0.1, 0.15, 1.3], e); p.ai = e; p.bouche = 'rire'; x.une('b', k > 0.08, () => { x.bondir(0.55, 0.5); x.dire('cri'); }); }],
    },
  },
  // Jean-Michel Roucoule : tête en saccades, mallette, « on se fait un point ? »
  pigeon: {
    voix: { f: 240, w: 'triangle', v: 'ouou', vit: 1.3, vib: 0.08, chute: -0.05 }, rythme: 5,
    repos(t, p) { const q = (t * 1.5) % 1; p.ai = q < 0.25 ? 1 - q * 4 : q < 0.7 ? 0 : (q - 0.7) * 3.3; p.ty = [0, 0.45, 0.1, -0.5, -0.1][floor(t * 0.75) % 5]; p.tx = 0.04; p.d = [0.28, 0.05, 0.12, 1.02]; p.g = [0.35, -0.7, 0.35, 1]; p.e = 1 + 0.02 * S(t * 2); p.rz = 0.03 * S(t * 4.7); p.qu = 0.2 * S(t * 2.4); },
    pense(t, p, x) { const s = t * 1.9, q = s % 1; p.dx = 0.2 * S(t * 0.95); p.ry = 0.75 * C(t * 0.95); p.ai = q < 0.3 ? 1 - q * 3.3 : (q - 0.3) * 1.4; p.jg = [0, 0, 0.35 * S(s * PI), 1]; p.jd = [0, 0, -0.35 * S(s * PI), 1]; p.d = [0.28, 0.05, 0.1, 1]; p.g = [1.95, -2.0, 0.3, 1.15]; p.yeux = 'mi'; p.bouche = t % 2 < 0.8 ? 'parle' : 'repos'; x.une('r' + floor(t / 3.4), t > 1, () => x.dire('cri')); }, // fait les cent pas, une aile sur le casque
    repondu(t, p) { p.yeux = 'ferme'; p.tx = 0.12 + 0.12 * S(t * 4); p.g = [0.3, -1.3, 0.8, 1.05]; p.d = [0.28, 0.05, 0.12, 1.02]; p.e = 1.04; p.bouche = t % 1.4 < 0.4 ? 'parle' : 'repos'; }, // « tout à fait, tout à fait »
    joie(t, p, x) { p.yeux = 'joie'; p.bouche = 'rire'; const f = S(t * 17); p.g = [1.5 + 0.85 * f, 0.2, 0, 1.25]; p.d = [1.3 + 0.6 * f, 0.1, 0.1, 1.15]; p.dy = 0.32 * doux(t / 0.4) + 0.1 * S(t * 5); p.ry = 0.7 * S(t * 2.6); p.ai = bat(t * 7); p.qu = S(t * 9); p.tx = 0.15 * S(t * 14); x.une('p' + floor(t / 0.7), true, () => { x.emettre('plume', 3); x.dire('froufrou'); }); x.une('c', t > 0.1, () => x.dire('cri', 'content')); x.une('m', t > 1, () => x.emettre('confetti', 6, { y: x.hauteur })); },
    peine(t, p, x) { p.yeux = t < 0.8 ? 'ouvert' : 'triste'; p.tx = 0.55 * doux((t - 0.5) / 0.6); p.e = 0.88; p.ai = -0.4; p.d = [0.15, 0.05, 0.3, 1.1]; p.g = [0.15, -0.7, 1.75, 1.2]; p.tz = 0.25 * S(t * 3) * doux((t - 1) / 0.5); p.pz = 0.15 * doux(t); x.une('m', t > 0.5, () => { x.dire('badaboum'); x.emettre('sable', 12, { y: 0.5, x: 0.4 }); }); x.une('c', t > 0.9, () => x.dire('cri', 'triste')); }, // la réunion aurait pu être un courriel
    gestes: {
      tic: [2.4, (k, p, x, s) => { const n = floor(k * 7), h = (k * 7) % 1; p.pz = 0.75 * cloche(k, 0.15, 0.85); p.tx = (n % 2 ? 0.7 : 0.25) * cloche(k, 0.15, 0.85); p.ai = h < 0.4 ? 1 : 0; p.g = va(p.g, [0.8, 0.3, -0.5, 1.05], cloche(k)); p.qu = S(s * 12); [1, 3, 5].forEach((i) => x.une('p' + i, n >= i, () => { x.dire('clic'); x.emettre('sable', 3, { y: 0.15, z: 0.6 }); })); }], // le point miettes
      bis: [2.2, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [0.55, -1.25 + 0.12 * S(s * 16), 1.05, 1.1], e); p.tx = -0.2 * e; p.yeux = 'ferme'; p.e = 1 + 0.08 * e; p.ty = 0.15 * S(s * 9) * e; x.une('c', k > 0.3, () => x.dire('cri')); }], // resserre sa cravate, gonfle le jabot
      salut: [1.7, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [0.7, -0.25, 1.35 + 0.18 * S(s * 13), 1.25], e); p.ai = bat(s * 8); p.tx = 0.15 * e; p.yeux = 'joie'; x.une('c', k > 0.15, () => x.dire('cri')); }], // poignée de plumes ferme
    },
  },
  // Regard-Fixe : immobile. Trop immobile. Le regard, lui, vous suit.
  oeilpattes: {
    voix: { f: 280, w: 'sine', v: 'ouoo', vit: 0.7, vib: 0.04, chute: 0.05 }, rythme: 5.5,
    repos(t, p) { p.e = 1 + 0.008 * S(t * 1.2); p.gx = 0.95 * S(t * 0.55) * abs(S(t * 0.55)); p.gy = 0.15 * S(t * 0.4); p.g = [0.22, 0.1, 0, 1]; p.d = [0.4, -0.75, 0.75, 1]; p.jg = [0.05, 0, 0, 1]; p.jd = [0.05, 0, 0, 1]; p.qu = 0.4 * S(t * 1.1); p.yeux = t % 8 > 6.6 ? 'fache' : 'ouvert'; },
    pense(t, p) { const s = S(t * 1.25); p.yeux = 'fache'; p.dx = 0.3 * s; p.gx = -0.9 * s; p.gy = -0.35; p.pz = 0.18; p.jg = [0.05, -0.5 * max(0, C(t * 5)), 0.5 * S(t * 5), 1]; p.jd = [0.05, -0.5 * max(0, -C(t * 5)), -0.5 * S(t * 5), 1]; p.g = [0.35, -0.5, -0.6, 1]; p.d = [0.4, -0.75, 0.75, 1]; }, // surveillant d'examen : il passe entre les rangs
    repondu(t, p, x) { p.yeux = 'malin'; p.g = [1.0, -1.35, 1.05, 1.15]; p.d = [0.4, -0.75, 0.75, 1]; p.gx = 0; p.gy = 0.05; p.pz = 0.14 + 0.03 * S(t * 2); p.e = 1.02; x.une('h' + floor(t / 3), t > 1, () => x.dire('cri')); },
    joie(t, p, x) { p.yeux = t % 1.2 < 0.6 ? 'etoile' : 'joie'; p.bouche = 'rire'; const s = t * 9; p.dy = 0.16 * bat(s); p.jg = [0.1, -1.1 * max(0, S(s)), 0.75 * max(0, S(s)), 1]; p.jd = [0.1, -1.1 * max(0, -S(s)), -0.75 * max(0, -S(s)), 1]; p.ry = t * 2.6; p.g = [1.9 + 0.7 * S(s), 0.5 * S(s), 0, 1.2]; p.d = [1.9 - 0.7 * S(s), 0.3, 0.1, 1.15]; p.gx = C(t * 6); p.gy = S(t * 6); p.qu = S(t * 9); x.une('c', t > 0.1, () => x.dire('cri', 'content')); x.une('e' + floor(t / 0.8), true, () => x.emettre('eclat', 4)); }, // il court sur place, l'iris en orbite
    peine(t, p, x) { p.yeux = 'triste'; p.bouche = 'triste'; p.o = 1.15; p.e = 0.93; p.tx = 0.2; p.gy = -0.7; p.gx = 0.12 * S(t * 7); p.g = [0.15, -0.45, 1.5, 1.05]; p.d = [0.25, 0.1, 0.1, 1]; p.jg = [0, 0.35, 0, 0.9]; p.jd = [0, 0.35, 0, 0.9]; x.une('p' + floor(t / 0.35), t > 0.3, () => x.emettre('larme', 4, { y: x.hauteur * 0.42, z: 0.6, large: 0.3, force: 1.6 })); x.une('c', t > 0.4, () => x.dire('cri', 'triste')); x.une('g', t > 1.2, () => x.dire('plouf')); }, // quand on EST un œil, pleurer prend des proportions
    gestes: {
      tic: [2.9, (k, p, x, s) => { const e = cloche(k, 0.2, 0.7); p.tx = -0.55 * e; p.rx = -0.12 * e; p.gy = 0.9 * e; p.gx = 0; p.d = va(p.d, [1.55, -1.45, 1.35, 1.55], e); p.g = va(p.g, [1.2, 0.3, 0, 1.05], e); p.bouche = k > 0.3 && k < 0.85 ? 'oh' : 'plat'; [0.32, 0.46, 0.6].forEach((q, i) => x.une('g' + i, k > q, () => { x.emettre('goutte', 1, { y: x.hauteur * 1.02, z: 0.6, large: 0.05, force: 0.2 }); x.dire('pop', i); })); if (k > 0.7) { p.yeux = 'joie'; p.dx = 0.02 * S(s * 50) * (1 - k) * 3; } }], // le collyre : la vie sans paupières
      bis: [2.4, (k, p, x) => { const e = cloche(k, 0.12, 0.85); p.yeux = 'fache'; p.pz = 0.5 * e; p.z = 1 + 0.12 * e; p.g = va(p.g, [0.9, -1.6, 1.45, 1.3], e * (k < 0.5 ? 1 : 0)); if (k > 0.5) p.g = va(p.g, [0.3, -0.1, 1.55, 1.3], e); p.gx = 0; p.gy = 0; x.une('c', k > 0.55, () => { x.dire('cri', 'surpris'); x.emettre('hop', 1, { y: x.hauteur + 0.2 }); }); }], // mes yeux, enfin mon œil. Toi.
      salut: [1.6, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [2.4, 0.5 * S(s * 13), 0.1, 1.15], e); p.gx = 0.6 * S(s * 13); p.bouche = 'rire'; p.yeux = 'joie'; x.une('c', k > 0.1, () => x.dire('cri')); }],
    },
  },
};
void PEND;
