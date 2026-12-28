// Silhouettes : des personnes réduites à l'essentiel, une tête et une ligne.
import { THREE, detail } from '../avatar/outils.js';
import { collection, tour, arc, courbe, forme, extruder, place, socle } from '../avatar/pions.js';

const tete = (y, r = 0.2, x = 0) => new THREE.SphereGeometry(r, detail(48, 16), detail(32, 12)).translate(x, y, 0), aplatir = (g, z) => place(g, { s: [1, 1, z] });
const corps = (h, bas, haut, e = 0.09) => tour([[0, 0], [bas, 0, 0.03], [haut, h, e], [0, h]]);
export const { CORPS, ROBES, CARACTERES } = collection({
  figure_droite: () => [tour([[0, 0], [0.3, 0, 0.03], ...courbe([[0.3, 0.05], [0.25, 0.4], [0.24, 0.75], [0.27, 0.92]], 20), ...arc(0, 0.94, 0.27, 6, 90, 16, 0.45)]), tete(1.31, 0.205)],
  figure_epaules: () => [aplatir(tour([[0, 0], [0.4, 0, 0.03], [0.4, 0.07, 0.03], [0.3, 0.12, 0.03], ...courbe([[0.29, 0.16], [0.33, 0.42], [0.44, 0.68]], 18), ...arc(0, 0.68, 0.44, 4, 76, 18, 0.62), [0.1, 0.98, 0.03], [0.1, 1.04]]), 0.72), tete(1.22, 0.225)],
  figure_robe: () => [tour([[0, 0], [0.43, 0, 0.03], ...courbe([[0.42, 0.05], [0.29, 0.4], [0.165, 0.72], [0.2, 0.9]], 24), ...arc(0, 0.92, 0.2, 6, 90, 14, 0.55)]), tete(1.26, 0.2)],
  figure_carrure: () => [tour([...socle(0.36, 0.07, 0.04), [0, 0.07]]), extruder(forme([[-0.17, 0.05], [0.17, 0.05], [0.4, 0.94], [0.3, 1.03], [-0.3, 1.03], [-0.4, 0.94]]), 0.3, 0.06), tete(1.29, 0.2)],
  figure_arche: () => { const s = new THREE.Shape(); s.moveTo(-0.36, 0); s.lineTo(-0.36, 0.62); s.absarc(0, 0.62, 0.36, Math.PI, 0, true); s.lineTo(0.36, 0); s.lineTo(0.15, 0); s.lineTo(0.15, 0.4); s.absarc(0, 0.4, 0.15, 0, Math.PI, false); s.lineTo(-0.15, 0); s.closePath(); return [extruder(s, 0.36, 0.05, 40), tete(1.21, 0.205)]; },
  figure_duo: () => [tour([...socle(0.5, 0.07, 0.04), [0, 0.07]]), corps(0.86, 0.21, 0.16).translate(-0.2, 0.05, -0.02), tete(1.09, 0.165, -0.2), corps(0.66, 0.2, 0.15).translate(0.22, 0.05, 0.05), tete(0.88, 0.15, 0.22).translate(0, 0, 0.05)],
});
