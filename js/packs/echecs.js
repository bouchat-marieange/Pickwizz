// Les pièces d'échecs, dans l'esprit du dessin Staunton de 1849, épuré.
import { THREE, detail } from '../avatar/outils.js';
import { collection, tour, arc, courbe, forme, extruder, place } from '../avatar/pions.js';

const { PI, cos, sin, abs, exp } = Math;
// Le même pied pour toutes : c'est ce qui fait une famille
const pied = (r = 0.44, h = 0.95, haut = 0.17) => [[0, 0], [r, 0, 0.025], [r, 0.09, 0.03], [r * 0.93, 0.115, 0.012], [r * 0.93, 0.16, 0.03], [r * 0.76, 0.23, 0.03], ...courbe([[r * 0.7, 0.25], [r * 0.5, 0.4], [haut * 1.08, 0.68 * h], [haut, h]], 20)];
const collier = (y, r = 0.27) => [[r, y + 0.015, 0.02], [r, y + 0.07, 0.02], [r * 0.72, y + 0.09, 0.015], [r * 0.78, y + 0.13, 0.015], [r * 0.55, y + 0.16, 0.02]];
// Une mitre fendue de biais : la fente est creusée dans la masse
const fendre = (g, y0) => { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), q = (y - y0) * 0.62 - x * 0.78 - 0.03, r = Math.hypot(x, z); if (y < y0 - 0.2 || x < -0.03 || r < 0.02) continue; const k = 1 - 0.42 * exp(-((q / 0.026) ** 2)); P.setXYZ(i, x * k, y, z * k); } g.computeVertexNormals(); return g; };
const creneaux = (n, r0, r1, y, h) => Array.from({ length: n }, (_, i) => { const a = (i / n) * PI * 2, d = (PI / n) * 0.66, L = []; for (let k = 0; k <= 6; k++) L.push([cos(a - d + (2 * d * k) / 6) * r1, sin(a - d + (2 * d * k) / 6) * r1]); for (let k = 6; k >= 0; k--) L.push([cos(a - d + (2 * d * k) / 6) * r0, sin(a - d + (2 * d * k) / 6) * r0]); return place(extruder(forme(L), h, 0.018), { r: [-PI / 2, 0, 0], p: [0, y + h / 2, 0] }); });
// Le cheval : un profil sculpté, plus mince vers les naseaux et la crinière
const TETE = [[-0.3, 0], [0.27, 0], [0.265, 0.1], [0.2, 0.24], [0.19, 0.36], [0.27, 0.42], [0.4, 0.4], [0.455, 0.45], [0.46, 0.53], [0.42, 0.6], [0.31, 0.7], [0.2, 0.82], [0.13, 0.95], [0.085, 1.08], [0.03, 0.95], [-0.08, 0.93], [-0.2, 0.84], [-0.3, 0.68], [-0.355, 0.48], [-0.36, 0.26]];
function cheval() {
  const s = new THREE.Shape(new THREE.CatmullRomCurve3(TETE.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'catmullrom', 0.35).getPoints(detail(110, 40)).map((v) => new THREE.Vector2(v.x, v.y))), g = extruder(s, 0.4, 0.12), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), k = 1 - 0.38 * Math.max(0, (x - 0.12) / 0.34) - 0.34 * Math.max(0, (y - 0.5) / 0.6); P.setZ(i, P.getZ(i) * Math.max(0.35, k)); } g.computeVertexNormals();
  const oeil = (z) => place(new THREE.SphereGeometry(0.034, detail(16), detail(12)), { p: [0.2, 0.655, z * 0.142], s: [1, 1, 0.5] }), oreille = (z) => place(new THREE.ConeGeometry(0.05, 0.17, detail(12)), { p: [0.07, 1.05, z * 0.075], r: [z * 0.12, 0, 0.1], s: [1, 1, 0.7] });
  return place(mergeTout([g, oeil(1), oeil(-1), oreille(1), oreille(-1)]), { p: [0, 0.3, 0], r: [0, -0.55, 0] });
}
const mergeTout = (L) => { const pos = [], nor = []; for (const g of L) { const x = g.index ? g.toNonIndexed() : g; pos.push(...x.attributes.position.array); nor.push(...x.attributes.normal.array); } const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return r; };

export const { CORPS, ROBES, CARACTERES } = collection({
  echec_pion: () => tour([...pied(0.4, 0.78, 0.135), ...collier(0.78, 0.235).slice(0, 2), [0.13, 0.875, 0.01], ...arc(0, 1.06, 0.225, -56, 90, 26)]),
  echec_tour: () => [tour([...pied(0.45, 0.88, 0.235), [0.33, 0.93, 0.03], [0.36, 1.05, 0.02], [0.36, 1.2, 0.015], [0.24, 1.2, 0.01], [0.23, 1.09, 0.02], [0, 1.08]]), ...creneaux(6, 0.235, 0.355, 1.19, 0.12)],
  echec_fou: () => [fendre(tour([...pied(0.43, 0.95, 0.15), ...collier(0.95, 0.265), ...courbe([[0.13, 1.12], [0.215, 1.24], [0.2, 1.4], [0.1, 1.56], [0.045, 1.62]], 60)], 120), 1.4), new THREE.SphereGeometry(0.062, detail(24), detail(18)).translate(0, 1.665, 0)],
  echec_cavalier: () => [tour([[0, 0], [0.44, 0, 0.025], [0.44, 0.09, 0.03], [0.41, 0.115, 0.012], [0.41, 0.16, 0.03], [0.36, 0.25, 0.04], [0.34, 0.33, 0.03], [0, 0.33]]), cheval()],
  echec_dame: () => [tour([...pied(0.46, 1.12, 0.155), ...collier(1.12, 0.3), ...courbe([[0.15, 1.29], [0.2, 1.42], [0.275, 1.58]], 14), [0.245, 1.6, 0.01], [0.15, 1.56, 0.02], ...arc(0, 1.55, 0.15, 20, 90, 12)]), ...Array.from({ length: 9 }, (_, i) => new THREE.SphereGeometry(0.043, detail(16), detail(12)).translate(cos((i / 9) * PI * 2) * 0.258, 1.605, sin((i / 9) * PI * 2) * 0.258)), new THREE.SphereGeometry(0.066, detail(20), detail(16)).translate(0, 1.745, 0)],
  echec_roi: () => [tour([...pied(0.47, 1.18, 0.165), ...collier(1.18, 0.31), ...courbe([[0.16, 1.35], [0.2, 1.48], [0.265, 1.64]], 14), [0.25, 1.67, 0.02], ...courbe([[0.2, 1.69], [0.1, 1.745], [0.055, 1.77]], 8), [0, 1.775]]), extruder(forme([[-0.032, 0], [0.032, 0], [0.026, 0.085], [0.105, 0.075], [0.105, 0.145], [0.026, 0.135], [0.036, 0.23], [-0.036, 0.23], [-0.026, 0.135], [-0.105, 0.145], [-0.105, 0.075], [-0.026, 0.085]]), 0.07, 0.012).translate(0, 1.76, 0)],
});
