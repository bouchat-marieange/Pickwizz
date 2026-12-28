// Le dernier étage, la nuit : la ville entière derrière la vitre, un sol noir poli et un plateau de verre fumé.
import { lieu, ville, poli, filet, mobilier, voile, THREE, geo, PI, S, C, TAU, alea } from './sobre.js';
const FROID = '#9FC3DB';
export default lieu({
  brume: ['#0B1420', 30, 62], lisiere: 0.7, lumiere: { soleil: ['#DCE9F7', 1.1, 2.1], ciel: '#BFD2E6', sol: '#1B2633', env: [0.36, 0.62] },
  fond(P) {
    P.rect(-38, 0, 76, 18, ['v', '#050A12', [0.4, '#0B1A2B'], [0.66, '#1B3850'], [0.76, '#39566A'], '#1A2A38']); P.etoiles(90, -38, 9, 76, 9, ['#DCE8F5', '#FFFFFF']); P.halo(-9, 4.6, 16, '#5F88A6', 0.28, 4); P.halo(15, 4.4, 14, '#7E8FA0', 0.2, 3.4);
    ville(P, { y: 1.2, allume: 0.34, lumieres: ['#FFDDA8', '#FFE8C6', '#BFD9EE', '#FFD08A'], plans: [{ c: '#2B4356', h: 4.2, l: 1.3, f: 0.55 }, { c: '#182B3B', h: 5.8, l: 1.7, f: 0.75 }, { c: '#0C1824', h: 6, l: 2.4, f: 1 }, { c: '#070E16', h: 3.4, l: 3.2, f: 1.25 }] });
    const r = alea(23); for (let i = 0; i < 60; i++) { const x = -38 + r() * 76, y = 0.9 + r() * 2.4, t = 0.07 + r() * 0.2; P.avec(0.12 + r() * 0.22, () => P.rond(x, y, t, ['#FFC987', '#FFE4BE', '#A9CDE6', '#FF9F7A'][i % 4])); }
    for (let x = -38; x <= 38; x += 6.33) P.rect(x - 0.045, 0.6, 0.09, 13.4, '#04080D'); P.rect(-38, 13.4, 76, 4.6, ['v', '#04070B', '#0A1119']); P.rect(-38, 13.38, 76, 0.045, voile(FROID, 0.8)); P.halo(0, 13.4, 24, FROID, 0.14, 1.6); P.rect(-38, 0, 76, 0.7, '#060B11'); P.rect(-38, 0.7, 76, 0.03, voile(FROID, 0.55));
    P.avec(0.035, () => { for (const x of [-22, -7, 9, 24]) P.poly([[x, 0.7], [x + 2.6, 0.7], [x + 7, 13.4], [x + 4.4, 13.4]], '#FFFFFF'); }); P.grain(0.02);
  },
  sol(P) { poli(P, '#0E161F', '#5B7F9A', { l: 24, force: 0.42, dalle: 4, joint: 'rgba(160,196,220,.07)' }); const r = alea(9); for (let i = 0; i < 46; i++) { const x = -19 + r() * 38, y = -18 + r() * 9; P.avec(0.05 + r() * 0.09, () => P.rond(x, y, 0.1 + r() * 0.14, ['#FFD9A6', '#BFDDF2'][i % 2], 1.2 + r() * 1.6)); } },
  piste(P) { P.rond(0, 0, 6.1, ['r', '#22323F', [0.55, '#182530'], '#0F1922']); for (const [q, a] of [[5.6, 0.5], [4.3, 0.12], [3, 0.12], [1.7, 0.3]]) filet(P, q, voile(FROID, a), q > 5 ? 0.035 : 0.02); P.avec(0.09, () => P.poly([[-5.6, 2.2], [-1.2, -5.8], [1.6, -5.9], [-3.6, 4.6]], '#FFFFFF')); P.avec(0.05, () => P.poly([[0.8, 5.8], [5.2, -2.6], [5.8, -1.4], [2.4, 5.4]], '#FFFFFF')); },
  poli: { sol: 0.24, piste: 0.14 }, chant: { bois: '#131D27', filet: '#5F7F95', veine: false, rug: 0.2, mini: ['#131D27', '#1C2935'] }, plaque: { fond: 'rgba(8,14,21,.86)', bord: '#5F7F95', encre: '#EAF3FA' }, traits: { c: '#CDE6F7', eteinte: '#2A3843', halo: 0.4 }, socle: { corps: '#16212B', dessus: '#1E2C38', rug: 0.24 }, onde: '#BFE0F5',
  batir(K) {
    // Un garde-corps de verre et quatre lanternes basses
    const v = K.propre('gardecorps', () => new THREE.MeshStandardMaterial({ color: '#7FA2B8', roughness: 0.08, transparent: true, opacity: 0.13, depthWrite: false })); for (let i = -4; i <= 4; i++) { const a = i * 0.2; K.maille(geo.bloc(2.9, 1.5, 0.05, 0.01), v, { p: [S(a) * 15, 0.85, -C(a) * 15], r: [0, -a, 0] }); }
    mobilier(K, (M) => { for (let i = -4; i <= 4; i++) { const a = i * 0.2; M.add(geo.bloc(3, 0.05, 0.08, 0.01), '#6F8798', { p: [S(a) * 15, 1.64, -C(a) * 15], r: [0, -a, 0] }); } for (const x of [-10.2, 10.2]) { M.add(geo.boite(0.04), '#1A2530', { p: [x, 0.4, -8.4], s: [3.6, 0.5, 1.2] }); M.add(geo.boite(0.1), '#33434F', { p: [x, 0.78, -8.4], s: [3.5, 0.3, 1.14] }); } }, { rug: 0.35, metal: 0.4 });
    const L = [-13, -7.6, 7.6, 13].map((x) => { const z = -6.9 - (Math.abs(x) < 10 ? 2 : 0); K.maille(geo.cyl(1, 1, 32), K.propre('lanterne', () => new THREE.MeshBasicMaterial({ color: '#FFDDAE', toneMapped: false, fog: false })), { p: [x, 0.62, z], s: [0.2, 0.86, 0.2] }); return K.lueur(x, 0.7, z, 3.4, '#FFC98A', 0.3); });
    return (dt, t) => L.forEach((l, i) => { l.material.opacity = 0.28 + 0.03 * S(t * 0.7 + i * 1.9); });
  },
});
