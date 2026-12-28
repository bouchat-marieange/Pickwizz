// Le studio blanc : un fond sans fin, trois volumes de plâtre et une lumière de prise de vue. Rien pour distraire.
import { lieu, filet, mobilier, voile, THREE, geo, PI, S, C } from './sobre.js';
import { mergeGeometries } from './outils.js';
const TON = '#5E8288';
export default lieu({
  brume: ['#DDE1E3', 26, 58], lisiere: 0.96, lumiere: { soleil: ['#FFFDF8', 1.2, 2.05], ciel: '#FFFFFF', sol: '#B9BEC1', env: [0.36, 0.56] },
  fond(P) { P.rect(-38, 0, 76, 18, ['v', '#C5CBCF', [0.42, '#DDE2E4'], [0.72, '#E9ECED'], '#DDE1E3']); P.halo(-3, 7.6, 17, '#FFFFFF', 0.55, 7.4); P.avec(0.22, () => P.rond(13, 6.2, 5.4, ['v', '#7FA0A5', '#A9C0C3'])); P.avec(0.35, () => P.rond(13.6, 5.4, 5.2, ['r', 'rgba(233,236,237,1)', [0.86, 'rgba(233,236,237,.9)'], 'rgba(233,236,237,0)'])); P.rect(-38, 0, 76, 3, ['v', 'rgba(221,225,227,0)', '#DDE1E3']); P.grain(0.014); },
  sol(P) { P.rect(-20, -20, 40, 40, '#CDD2D5'); P.rond(0, -3, 19, ['r', 'rgba(255,255,255,.55)', [0.6, 'rgba(255,255,255,.12)'], 'rgba(255,255,255,0)']); P.grain(0.012); },
  piste(P) { P.rond(0, 0, 6.1, ['r', '#E4E7E8', [0.7, '#DCE0E2'], '#CFD4D7']); filet(P, 5.5, voile(TON, 0.5), 0.025); filet(P, 0.42, voile(TON, 0.5), 0.02); },
  poli: { sol: 0.7, piste: 0.36 }, chant: { bois: '#E9ECED', filet: null, veine: false, rug: 0.4, mini: ['#D3D8DA', '#E9ECED'] }, plaque: { nu: true, encre: '#2A3A40', l: 9.4, h: 1.5, y: 7.1 }, traits: { c: '#5E8288', eteinte: '#C3CACD', halo: 0 }, socle: { corps: '#F1F3F3', dessus: '#FAFBFB', rug: 0.5, lueur: 0.3 }, onde: '#FFFFFF',
  batir(K) {
    const s = new THREE.Shape(); s.moveTo(-1.9, 0); s.lineTo(-1.9, 2.9); s.absarc(0, 2.9, 1.9, PI, 0, true); s.lineTo(1.9, 0); s.lineTo(1.12, 0); s.lineTo(1.12, 2.9); s.absarc(0, 2.9, 1.12, 0, PI, false); s.lineTo(-1.12, 0); s.closePath(); const arche = new THREE.ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 40 });
    mobilier(K, (M) => { M.add(arche, TON, { p: [-9.6, 0, -9.2], r: [0, 0.3, 0], bas: 0.12 }); M.add(geo.boule(56), '#EEF0F0', { p: [-6.5, 1.02, -8.3], s: 1.02, bas: 0.12 }); [[0, 0.5, 3.4], [0.42, 1, 2.5], [0.84, 1.5, 1.6]].forEach(([d, h, l]) => M.add(geo.boite(0.02), '#E6E9EA', { p: [9.4 + d, h - 0.25, -8.6], s: [l, 0.5, 2.2], bas: 0.08 })); M.add(geo.cyl(1, 1, 48), '#D9C2A0', { p: [10.2, 2.25, -8.6], s: [0.42, 1.5, 0.42], bas: 0.12 }); M.add(geo.boule(40), TON, { p: [8.5, 0.86, -8.5], s: 0.36, bas: 0.12 }); }, { rug: 0.78 });
  },
});
