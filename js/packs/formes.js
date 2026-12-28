// Formes pures : de la géométrie, et rien d'autre.
import { THREE, geo, detail } from '../avatar/outils.js';
import { collection, tour, facettes, arc, courbe, forme, extruder, place, socle } from '../avatar/pions.js';

const { PI, cos, sin } = Math, regulier = (n, r, a = 0) => Array.from({ length: n }, (_, i) => [cos((i / n) * PI * 2 + a) * r, sin((i / n) * PI * 2 + a) * r]);
const pied = (r = 0.36, h = 0.07) => tour([...socle(r, h, 0.04), [0, h]]);
export const { CORPS, ROBES, CARACTERES } = collection({
  forme_sphere: () => [tour([[0, 0], [0.34, 0, 0.02], [0.34, 0.06, 0.02], [0.24, 0.12, 0.03], [0, 0.12]]), new THREE.SphereGeometry(0.52, detail(72, 20), detail(48, 14)).translate(0, 0.61, 0)],
  forme_cube: () => [pied(0.3, 0.06), place(geo.bloc(0.84, 0.84, 0.84, 0.07), { p: [0, 0.48, 0], r: [0, PI / 4 - 0.25, 0] })],
  forme_pyramide: () => facettes([[0, 0], [0.62, 0], [0.62, 0.07], [0.6, 0.1], [0.03, 1.2], [0, 1.22]], 4, PI / 4 - 0.25),
  forme_hexagone: () => [pied(0.36, 0.06), place(extruder(forme(regulier(6, 0.54, PI / 6)), 0.34, 0.045), { p: [0, 0.6, 0] })],
  forme_anneau: () => [tour([...socle(0.34, 0.1, 0.05), [0, 0.1]]), new THREE.TorusGeometry(0.42, 0.13, detail(32, 10), detail(84, 26)).translate(0, 0.62, 0)],
  forme_goutte: () => tour([[0, 0], [0.26, 0, 0.02], ...courbe([[0.3, 0.02], [0.45, 0.2], [0.47, 0.42], [0.36, 0.7], [0.19, 0.98], [0.07, 1.24], [0.012, 1.4]], 44), [0, 1.41]]),
  forme_monolithe: () => [pied(0.4, 0.05), place(geo.bloc(0.62, 1.34, 0.2, 0.035), { p: [0, 0.71, 0], r: [0, -0.12, 0] })],
  forme_gemme: () => [tour([[0, 0], [0.32, 0, 0.02], [0.32, 0.05, 0.02], [0.12, 0.1, 0.03], [0.1, 0.18, 0.02], [0, 0.18]]), facettes([[0, 0.14], [0.05, 0.14], [0.56, 0.78], [0.56, 0.84], [0.36, 1.08], [0, 1.08]], 8, 0.2)],
});
