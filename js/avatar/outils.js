// Petite boîte à outils 3D partagée par les avatars et le décor (reprise du jeu « Ça gribouille ! »).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const memo = new Map();
const G = (cle, f) => { if (!memo.has(cle)) { const g = f(); g.userData.partage = true; memo.set(cle, g); } return memo.get(cle); };
// Finesse des formes : 1 pour un personnage vu de près, moins dans la foule. Réglée le temps d'une fabrication.
let fin = 1; export const finesse = (k, f) => { const av = fin; fin = k; try { return f(); } finally { fin = av; } };
const F = (d, m = 8) => (fin === 1 || d <= m ? d : Math.max(m, Math.round(d * fin)));
export const detail = F; // nombre de facettes selon le niveau de détail en cours : dans la foule, personne ne voit une semelle à quarante pans
export const geo = {
  boule: (d = 24) => { d = F(d); return G('b' + d, () => new THREE.SphereGeometry(1, d, Math.round(d * 0.7))); },
  dome: (d = 28) => { d = F(d); return G('d' + d, () => new THREE.SphereGeometry(1, d, Math.min(14, Math.round(d * 0.5)), 0, Math.PI * 2, 0, Math.PI / 2)); },
  cyl: (rh = 1, rb = 1, d = 28, ouvert = false) => { d = F(d); return G(`c${rh},${rb},${d},${ouvert}`, () => new THREE.CylinderGeometry(rh, rb, 1, d, 1, ouvert)); },
  cone: (d = 20) => (d = F(d)) && G('k' + d, () => new THREE.ConeGeometry(1, 1, d)),
  tore: (t = 0.2, arc = Math.PI * 2, d = 36) => { d = F(d, 10); const c = F(12, 5); return G(`t${t},${arc},${d},${c}`, () => new THREE.TorusGeometry(1, t, c, d, arc)); },
  capsule: (r, l, c = 6, d = 16) => (d = F(d, 6)) && (c = F(c, 2)) && G(`p${r},${l},${c},${d}`, () => new THREE.CapsuleGeometry(r, l, c, d)),
  brique: (r = 0.2) => G('q' + r, () => new RoundedBoxGeometry(1, 1, 1, 1, r)), // boîte légère, pour les motifs répétés
  boite: (r = 0.12) => (fin < 1 ? geo.brique(r) : G('x' + r, () => new RoundedBoxGeometry(1, 1, 1, 3, r))),
  // Mèche de fourrure : ronde à la racine, effilée au bout (axe Y)
  meche: () => G('meche', () => { const g = new THREE.SphereGeometry(1, 9, 7), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y > -0.2 ? Math.max(0, 1 - (y + 0.2) / 1.2) ** 0.75 / Math.sqrt(Math.max(0.02, 1 - y * y)) : 1; p.setXYZ(i, p.getX(i) * Math.min(1.1, k), y * (y > 0 ? 1.35 : 1), p.getZ(i) * Math.min(1.1, k)); } g.computeVertexNormals(); return g; }),
  bloc: (w, h, d, r) => { const n = F(4, 1); return G(`X${w},${h},${d},${r},${n}`, () => new RoundedBoxGeometry(w, h, d, n, r)); },
};

export function maille(g, m, { p, r, s, ombre = true } = {}) {
  const x = new THREE.Mesh(g, m);
  if (p) x.position.set(...p);
  if (r) x.rotation.set(...r);
  if (s !== undefined) Array.isArray(s) ? x.scale.set(...s) : x.scale.setScalar(s);
  x.castShadow = ombre; x.receiveShadow = false;
  return x;
}

// Tube qui s'affine : cornes, tentacules, moustaches, mèches.
export function fuseau(points, r0, r1, { seg = 18, cotes = 10, milieu = null } = {}) {
  seg = F(seg, 4); cotes = F(cotes, 5);
  const c = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const f = c.computeFrenetFrames(seg, false);
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, P = c.getPointAt(t);
    const r = milieu === null ? r0 + (r1 - r0) * t : t < 0.5 ? r0 + (milieu - r0) * Math.sin(t * Math.PI) : r1 + (milieu - r1) * Math.sin(t * Math.PI);
    for (let j = 0; j <= cotes; j++) {
      const a = (j / cotes) * Math.PI * 2;
      const n = f.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(f.binormals[i], Math.sin(a));
      pos.push(P.x + n.x * r, P.y + n.y * r, P.z + n.z * r); uv.push(j / cotes, t);
      if (i < seg && j < cotes) { const q = i * (cotes + 1) + j; idx.push(q, q + cotes + 1, q + 1, q + 1, q + cotes + 1, q + cotes + 2); }
    }
  }
  const bouts = [[0, 1], [seg, -1]];
  for (const [i] of bouts) {
    const P = c.getPointAt(i / seg), k = pos.length / 3; pos.push(P.x, P.y, P.z); uv.push(0.5, 0.5);
    for (let j = 0; j < cotes; j++) { const q = i * (cotes + 1) + j; i ? idx.push(k, q + 1, q) : idx.push(k, q, q + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  // Le sens des faces dépend du repère de la courbe : on vérifie et on retourne si besoin.
  const n = g.attributes.normal, p0 = c.getPointAt(0.5), k = Math.floor(seg / 2) * (cotes + 1);
  const v = new THREE.Vector3(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]).sub(p0);
  if (v.dot(new THREE.Vector3(n.getX(k), n.getY(k), n.getZ(k))) < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; g.setIndex(idx); g.computeVertexNormals(); }
  return g;
}

export function forme(points) { const s = new THREE.Shape(); points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; }
export function etoile(n = 5, r1 = 1, r2 = 0.46) { return forme(Array.from({ length: n * 2 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / n, r = i % 2 ? r2 : r1; return [Math.cos(a) * r, Math.sin(a) * r]; })); }
export function coeur() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.95); s.bezierCurveTo(-0.35, -0.55, -1.1, -0.15, -1.05, 0.4); s.bezierCurveTo(-1, 0.95, -0.25, 1.02, 0, 0.45);
  s.bezierCurveTo(0.25, 1.02, 1, 0.95, 1.05, 0.4); s.bezierCurveTo(1.1, -0.15, 0.35, -0.55, 0, -0.95); return s;
}
export const eclairForme = () => forme([[0.15, 1], [-0.55, -0.12], [-0.05, -0.12], [-0.25, -1], [0.6, 0.22], [0.08, 0.22], [0.42, 1]]);
export const croixForme = () => { const e = 0.28, L = 0.95; const p = [[-e, L], [e, L], [e, e], [L, e], [L, -e], [e, -e], [e, -L], [-e, -L], [-e, -e], [-L, -e], [-L, e], [-e, e]]; const c = Math.SQRT1_2; return forme(p.map(([x, y]) => [x * c - y * c, x * c + y * c])); };
export function relief(shape, ep = 0.3, biseau = 0.08) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: ep, bevelEnabled: biseau > 0, bevelSize: biseau, bevelThickness: biseau, bevelSegments: fin < 1 ? 1 : 3, curveSegments: F(10, 4) });
  g.translate(0, 0, -ep / 2); return g;
}

// Couleur unie (ou calculée point par point) peinte sur les sommets : toutes les pièces partagent alors la même matière.
const _c = new THREE.Color();
export function teindre(g, couleur) {
  const p = g.attributes.position, t = new Float32Array(p.count * 3);
  if (typeof couleur !== 'function') _c.set(couleur);
  for (let i = 0; i < p.count; i++) { if (typeof couleur === 'function') _c.set(couleur(p.getX(i), p.getY(i), p.getZ(i))); _c.toArray(t, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(t, 3)); return g;
}

export function toileTexture(w, h, dessiner, { repete = null } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  dessiner(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repete) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repete); }
  return t;
}

// Regroupe les mailles sœurs de même matière : bien moins d'appels de dessin.
export function souder(racine) {
  const groupes = [];
  racine.traverse((o) => { if (o.children.length > 1) groupes.push(o); });
  for (const o of groupes) {
    const par = new Map();
    for (const c of o.children) {
      if (!c.isMesh || c.isInstancedMesh || c.children.length || c.userData.libre || c.material.transparent) continue;
      const k = c.material.uuid + c.castShadow;
      if (!par.has(k)) par.set(k, []); par.get(k).push(c);
    }
    for (const l of par.values()) {
      if (l.length < 2) continue;
      const teint = l.some((m) => m.geometry.attributes.color);
      const gs = l.map((m) => {
        m.updateMatrix();
        const g = m.geometry.clone(); g.userData = {}; // un index partout : trois fois moins de sommets à calculer
        if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i));
        for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(a)) g.deleteAttribute(a);
        if (teint && !g.attributes.color) teindre(g, '#fff');
        g.applyMatrix4(m.matrix); g.clearGroups();
        if (m.matrix.determinant() < 0) { const x = g.index.array; for (let i = 0; i < x.length; i += 3) { const u = x[i]; x[i] = x[i + 1]; x[i + 1] = u; } }
        return g;
      });
      const g = mergeGeometries(gs);
      if (!g) continue;
      const m = new THREE.Mesh(g, l[0].material); m.castShadow = l[0].castShadow;
      l.forEach((x) => { o.remove(x); if (!x.geometry.userData.partage) x.geometry.dispose(); });
      gs.forEach((x) => x.dispose());
      o.add(m);
    }
  }
}

export function jeter(racine) {
  racine.traverse((o) => {
    if (o.geometry && !o.geometry.userData.partage) o.geometry.dispose();
    const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    ms.forEach((m) => { if (m.userData.partage) return; m.map?.dispose(); m.dispose(); });
  });
  racine.removeFromParent();
}

export const ondule = (t, v = 1, d = 0) => Math.sin(t * v + d);
export const lisse = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
export { THREE };
