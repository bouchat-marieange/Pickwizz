// La salle du conseil : le jour baisse sur la ville, la table est en noyer, un anneau de lumière la tient au centre.
import { lieu, lames, ville, lecheur, poli, rayons, filet, mobilier, THREE, geo, PI, S, C, TAU } from './sobre.js';
const LAITON = '#C6A052';
export default lieu({
  brume: ['#1D242B', 30, 60], lisiere: 0.7, lumiere: { soleil: ['#FFE9CC', 1.3, 2.3], ciel: '#DCE6F0', sol: '#4A3A2E', env: [0.32, 0.58] },
  fond(P) {
    P.rect(-38, 0, 76, 18, '#15191D'); lames(P, -38, 0.35, 23.2, 11.6); lames(P, 14.8, 0.35, 23.2, 11.6);
    P.decoupe(-14.4, 0.7, 28.8, 10.9, () => {
      P.rect(-14.4, 0.7, 28.8, 10.9, ['v', '#1E3247', [0.34, '#41607B'], [0.62, '#8FA3AE'], [0.8, '#DDBE98'], '#D8A77C']); P.halo(4.5, 3.6, 7, '#FFD3A0', 0.35, 3.2); for (let i = 0; i < 7; i++) P.avec(0.1, () => P.rond(-12 + i * 4.2, 7.4 + S(i * 2.1) * 1.4, 3.4, '#E9D8C4', 0.22));
      ville(P, { x: -15, w: 30, y: 0.7, allume: 0.3, plans: [{ c: '#8E9AA2', h: 4.4, l: 1.5, f: 0 }, { c: '#5E6E7B', h: 5.4, l: 1.9, f: 0.7 }, { c: '#2E3C48', h: 4.6, l: 2.6, f: 1 }] }); P.rect(-14.4, 0.7, 28.8, 3, ['v', 'rgba(216,190,160,0)', 'rgba(216,190,160,.28)']);
    });
    for (const x of [-14.4, -9.6, -4.8, 0, 4.8, 9.6, 14.4]) P.rect(x - 0.07, 0.5, 0.14, 11.3, ['h', '#0D1114', '#2A3238', '#0D1114']); P.rect(-14.5, 0.5, 29, 0.2, '#0D1114'); P.rect(-14.5, 11.5, 29, 0.24, '#0D1114');
    P.avec(0.05, () => { for (const x of [-11, -1.5, 8]) P.poly([[x, 0.7], [x + 1.8, 0.7], [x + 5.4, 11.5], [x + 3.6, 11.5]], '#FFFFFF'); });
    P.rect(-38, 11.95, 76, 6.05, ['v', '#0E1114', '#1D2328']); P.rect(-38, 11.93, 76, 0.05, LAITON); for (const x of [-34, -29.4, -24.8, -20.2, 20.2, 24.8, 29.4, 34]) lecheur(P, x, 11.9, 2.3, 10.5, '#FFD9A6', 0.42);
    P.rect(-38, 0, 76, 0.36, '#0B0E10'); P.rect(-38, 0.36, 76, 0.03, LAITON); P.grain(0.025);
  },
  sol(P) { poli(P, '#262C31', '#8C8C86', { l: 22, force: 0.34 }); P.avec(0.5, () => { for (let i = 0; i < 90; i++) { const a = i * 2.4, r = 7.4 + (i % 13); P.rond(C(a) * r, S(a) * r, 1.6, i % 2 ? 'rgba(255,255,255,.012)' : 'rgba(0,0,0,.03)', 0.7, a); } }); },
  piste(P) { P.rond(0, 0, 6.1, '#3A2417'); rayons(P, 2.6, 5.9, 24, ['#6E472E', '#754C32', '#67412A']); P.rond(0, 0, 2.6, ['r', '#2B3238', [0.8, '#262C32'], '#1E2429']); filet(P, 2.6, LAITON, 0.045); filet(P, 5.55, LAITON, 0.03); filet(P, 5.95, '#1B120C', 0.1); P.rond(0, 0, 6.1, ['r', 'rgba(255,236,206,.16)', [0.5, 'rgba(255,236,206,.03)'], 'rgba(10,5,2,.3)']); },
  poli: { sol: 0.62, piste: 0.3 }, chant: { bois: '#4A2F20', filet: LAITON, mini: ['#4A2F20', '#5A3B28'] }, plaque: { fond: '#101519', bord: LAITON, encre: '#F2E7CF' }, traits: { c: '#FFE1AE', eteinte: '#4B4032' }, socle: { corps: '#1F262C', dessus: '#2A3239' },
  batir(K) {
    const a = K.maille(new THREE.TorusGeometry(4.3, 0.07, 12, 120), new THREE.MeshBasicMaterial({ color: '#FFE7C0', toneMapped: false, fog: false }), { p: [0, 9.6, -1.5], r: [PI / 2, 0, 0] }), b = K.maille(new THREE.TorusGeometry(4.3, 0.12, 12, 120), K.propre('laitonF', () => new THREE.MeshStandardMaterial({ color: '#8A6A2E', roughness: 0.3, metalness: 1 })), { p: [0, 9.72, -1.5], r: [PI / 2, 0, 0] }); K.lueur(0, 9.6, -1.5, 13, '#FFD9A0', 0.12);
    // Six fauteuils attendent autour, dos à la fenêtre
    mobilier(K, (M) => { for (const x of [-10.6, -7.3, -4, 4, 7.3, 10.6]) { const z = -9.6 + Math.abs(x) * 0.12, r = -x * 0.05, q = (g, c, dx, y, dz, s) => M.add(g, c, { p: [x + dx * C(r) + dz * S(r), y, z - dx * S(r) + dz * C(r)], r: [0, r, 0], s, bas: 0.25 }); q(geo.boite(0.16), '#3B4248', 0, 1.62, -0.32, [1.36, 1.5, 0.24]); q(geo.boite(0.16), '#454D54', 0, 0.94, 0.12, [1.34, 0.26, 1.1]); for (const s of [-1, 1]) q(geo.boite(0.2), '#33393F', s * 0.72, 1.18, 0.08, [0.14, 0.2, 0.98]); q(geo.cyl(1, 1, 14), '#9A7B3C', 0, 0.46, 0.1, [0.06, 0.8, 0.06]); q(geo.cyl(1, 1, 28), '#9A7B3C', 0, 0.05, 0.1, [0.52, 0.06, 0.52]); } }, { rug: 0.62 });
    return (dt, t, E) => { const k = 0.82 + 0.18 * E.f; a.material.color.setRGB(k, k * 0.9, k * 0.74); b.rotation.z = t * 0.02; };
  },
});
