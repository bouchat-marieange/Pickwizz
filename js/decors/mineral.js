// Le jardin minéral : un mur de terre battue, une grande ouverture ronde, du sable ratissé et trois pierres.
import { lieu, filet, mobilier, voile, teinte, THREE, geo, PI, S, C, TAU, alea } from './sobre.js';
const TERRE = ['#A98A6B', '#B0926F', '#9E7F61', '#B79B7B', '#A28467', '#94765A'];
export default lieu({
  brume: ['#B9A78F', 30, 62], lisiere: 0.55, lumiere: { soleil: ['#FFF0DC', 1.25, 2.1], ciel: '#EEF1F2', sol: '#A58F74', env: [0.34, 0.56] },
  fond(P) {
    const r = P.r; let y = 0; while (y < 14) { const h = 0.24 + r() * 0.62, t = TERRE[Math.floor(r() * TERRE.length)], L = []; for (let i = 0; i <= 38; i++) L.push([-38 + i * 2, y + h + 0.09 * S(i * 0.7 + y * 3) + 0.05 * S(i * 1.9 + y)]); P.poly([[-38, y - 0.2], ...L, [38, y - 0.2]], t, true); y += h; }
    if (P.q > 0.3) P.semis(900, (q) => { const x = -38 + q() * 76, Y = q() * 13; P.avec(0.1 + q() * 0.16, () => P.rond(x, Y, 0.02 + q() * 0.05, q() > 0.5 ? '#5E4632' : '#E2CFB2')); });
    // la porte ronde, et le jour qui passe
    P.ombre(0.5, 6.4, 7, 0.35, 7, '#3A2A1C'); P.rond(0, 6.6, 5.35, '#7C634B'); P.rond(0.12, 6.5, 5.1, ['v', '#C9D8DE', [0.45, '#DFE3DE'], [0.7, '#E6D9C2'], '#D2BC9C']); P.c.save(); P.c.beginPath(); P.c.arc(0.12, -6.5, 5.1, 0, TAU); P.c.clip(); P.halo(1.4, 6.2, 4.6, '#FFF3DC', 0.6); for (const [c, h, z] of [['#B4B9B2', 4.6, 0.4], ['#98A198', 3.7, 1.9], ['#7B877E', 2.8, 3.4]]) P.poly([[-6, 0], ...Array.from({ length: 13 }, (_, i) => [-6 + i, h + 0.75 * S(i * 0.62 + z) + 0.3 * S(i * 1.5 + z)]), [6.4, 0]], ['v', c, teinte(c, 0.09)], true); P.c.restore(); P.anneau(0, 6.6, 5.22, 'rgba(60,42,28,.45)', 0.14);
    P.rect(-38, 13.4, 76, 4.6, ['v', '#4B3A2C', '#6A5340']); P.rect(-38, 13.3, 76, 0.22, '#3B2D21'); P.rect(-38, 0, 76, 13.4, ['v', 'rgba(40,26,14,.4)', [0.3, 'rgba(40,26,14,.04)'], [0.8, 'rgba(40,26,14,0)'], 'rgba(40,26,14,.3)']); for (const x of [-26, -14, 14, 26]) P.halo(x, 0.4, 5, '#FFDCA8', 0.32, 4.4); P.grain(0.03);
  },
  sol(P) { P.rect(-20, -20, 40, 40, '#BDB09A'); for (let q = 6.6; q < 27; q += 0.34) { filet(P, q, 'rgba(120,98,70,.26)', 0.11); filet(P, q + 0.13, 'rgba(255,246,226,.3)', 0.07); } P.semis(500, (r) => P.avec(0.12, () => P.rond(-20 + r() * 40, -20 + r() * 40, 0.03 + r() * 0.04, '#7A6246'))); P.grain(0.04); },
  piste(P) { P.rond(0, 0, 6.1, ['r', '#C9BFAB', [0.75, '#C0B59F'], '#AFA28B']); for (let q = 0.5; q < 5.6; q += 0.3) { filet(P, q, 'rgba(120,98,70,.2)', 0.09); filet(P, q + 0.11, 'rgba(255,248,232,.34)', 0.06); } filet(P, 5.8, '#6A5A48', 0.16); P.grain(0.035); },
  poli: { sol: 0.95, piste: 0.9 }, chant: { bois: '#5D5245', filet: null, veine: true, rug: 0.75, mini: ['#5D5245', '#6B5F51'] }, plaque: { nu: true, encre: '#3B322A', y: 7.3, h: 1.5, l: 9 }, traits: { c: '#FFE3B4', eteinte: '#75654F' }, socle: { corps: '#4A4238', dessus: '#5A5146', rug: 0.72, lueur: 0.24 },
  batir(K) {
    const galet = (x, y, z, sx, sy, sz, c, g) => { const q = new THREE.SphereGeometry(1, 40, 28), P = q.attributes.position, a = alea(g), n = [a() * 6, a() * 6, a() * 6]; for (let i = 0; i < P.count; i++) { const X = P.getX(i), Y = P.getY(i), Z = P.getZ(i), k = 1 + 0.07 * S(X * 2.3 + n[0]) + 0.06 * S(Y * 2.9 + n[1]) + 0.07 * S(Z * 2.5 + n[2]); P.setXYZ(i, X * k, Y * k, Z * k); } q.computeVertexNormals(); return [q, c, { p: [x, y, z], s: [sx, sy, sz], bas: 0.45 }]; };
    mobilier(K, (M) => { for (const g of [[-9.8, 0.75, -8.2, 1.7, 1.15, 1.25, '#5F6163', 3], [-7.7, 0.4, -7.7, 0.85, 0.55, 0.7, '#77787A', 8], [9.4, 1.35, -8.6, 1.05, 1.85, 0.95, '#66686A', 5], [11.3, 0.45, -7.7, 1.1, 0.62, 0.9, '#525456', 11], [13.6, 0.3, -5.2, 0.7, 0.4, 0.6, '#7F7F7D', 14], [-14.2, 0.36, -5.4, 0.95, 0.46, 0.7, '#6B6D6E', 17]]) M.add(...galet(...g)); }, { rug: 0.85 });
    // Une branche de pin, taillée en nuages
    mobilier(K, (M) => { M.add(geo.cyl(0.6, 1, 12), '#4A3A2C', { p: [-12.6, 1.6, -8.9], r: [0, 0, -0.22], s: [0.17, 3.4, 0.17] }); M.add(geo.cyl(0.6, 1, 10), '#4A3A2C', { p: [-11.4, 3.5, -8.9], r: [0, 0, -1.05], s: [0.1, 2, 0.1] }); for (const [x, y, z, a, b] of [[-12.2, 4, -8.9, 1.5, 0.5], [-10.3, 4.2, -8.7, 1.15, 0.4], [-13.8, 3.1, -8.8, 1.05, 0.38], [-11.9, 4.9, -9, 0.9, 0.34]]) M.add(geo.boule(32), '#4E6350', { p: [x, y, z], s: [a, b, a * 0.72], bas: 0.5 }); }, { rug: 0.9 });
  },
});
