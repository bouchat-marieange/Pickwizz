// Chapiteau
import { THREE, geo, forme, PI, TAU, S, C, R, abs, min, floor, lerp, teinte, voile, pastille, cube, tour, flanc, cuire, velours } from './outils.js';

const chapiteau = {
  brume: ['#141B4D', 34, 62], lumiere: { soleil: ['#FFF4E0', 1.35, 2.5], sol: '#C58A6A', env: [0.2, 0.42] }, bruits: { faux: 'trappe', juste: 'fanfare' }, depart: 'trappe',
  fond(P) {
    const n = 32, l = 76 / n; for (let i = 0; i < n; i++) { const x = -38 + i * l, f = i % 2 ? '#3560DA' : '#2946AE'; P.rect(x, 0, l + 0.02, 12, ['h', teinte(f, -0.09), f, teinte(f, 0.035), f, teinte(f, -0.09)]); P.poly([[x, 11.4], [x + l + 0.02, 11.4], [(x + l) * 0.62, 18.1], [x * 0.62, 18.1]], ['v', teinte(f, -0.2), teinte(f, -0.06)]); }
    P.rect(-38, 0, 76, 7, ['v', 'rgba(18,20,80,0)', 'rgba(18,16,70,.55)', 'rgba(12,10,48,.95)']);
    for (const x of [-26, -13, 13, 26]) { P.rect(x - 0.22, 0, 0.44, 13, ['h', '#A8672B', '#FFD98A', '#C98A3E', '#7A4518']); for (let y = 0.6; y < 11; y += 1.5) P.poly([[x - 0.22, y], [x + 0.22, y + 0.5], [x + 0.22, y + 1], [x - 0.22, y + 0.5]], 'rgba(200,37,62,.85)'); P.halo(x, 9.6, 3.4, '#FFC979', 0.34); }
    for (const [x, c] of [[-19, '#FFB45E'], [-7.5, '#FF8FB5'], [7.5, '#8FC0FF'], [19, '#FFB45E']]) P.halo(x, 6.5, 6.5, c, 0.26);
    // gradins de bois et lampions
    for (let k = 0; k < 3; k++) { P.rect(-38, 1.2 + k * 1.05, 76, 0.16, ['v', '#5A4AA8', '#2B2470']); P.rect(-38, 0.4 + k * 1.05, 76, 0.8, 'rgba(14,12,52,.62)'); }
    P.foule(-38, 4.5, 76, 78, ['#232B78', '#2C2F86', '#1D2468'], { t: 0.46, lisere: 'rgba(140,160,255,.28)' });
    for (let i = 0; i < 6; i++) P.guirlande([-38 + i * 12.67, 9.9], [-25.33 + i * 12.67, 9.9], 0.55, 11, ['#FFD66B', '#FF8C9E', '#8FE3C0', '#9CC6FF'], { t: 0.13 });
    // lambrequin festonné
    P.rect(-38, 10.2, 76, 0.9, ['v', 'rgba(8,10,50,.55)', 'rgba(8,10,50,0)']); for (let i = 0; i < 48; i++) { const w = 76 / 48, x = -38 + i * w, f = i % 2 ? '#E8384F' : '#FFF4E0'; P.rect(x, 11, w + 0.01, 0.95, ['v', teinte(f, -0.12), f]); P.rond(x + w / 2, 11, w / 2, f, 0.5); P.anneau(x + w / 2, 11, w / 2 - 0.05, '#FFC233', 0.07, 0.45, 0, PI); } P.rect(-38, 11.85, 76, 0.24, ['v', '#FFE08A', '#E8A020']); P.grain(0.05);
  },
  sol(P) {
    P.rond(0, 0, 19.2, ['r', '#6A84EC', [0.36, '#4562CE'], [0.7, '#2B3E9C'], '#161E5C']); for (let r = 8; r < 19; r += 1.7) P.anneau(0, 0, r, 'rgba(255,255,255,.055)', 0.5);
    P.semis(520, (r, i) => { const a = r() * TAU, d = 7.4 + r() * 11; P.tourne(C(a) * d, S(a) * d, r() * 6, () => P.avec(0.8, () => P.rect(-0.12, -0.07, 0.24, 0.14, ['#FFC233', '#E8384F', '#2EBD6B', '#FFF4E0', '#F06AB5'][i % 5]))); });
  },
  piste(P) {
    P.rond(0, 0, 6.2, ['r', '#FFE2AE', [0.7, '#F5C27C'], '#D9985A']); const L = []; for (let i = 0; i < 16; i++) { const a = -PI / 2 + (i * PI) / 8, r = i % 2 ? 1.75 : 3.9; L.push([C(a) * r, S(a) * r]); } P.poly(L, 'rgba(232,56,79,.17)'); for (const r of [4.6, 4.87]) P.anneau(0, 0, r, 'rgba(232,56,79,.2)', 0.12);
    P.semis(2600, (r, i) => { P.tourne((r() - 0.5) * 12, (r() - 0.5) * 12, r() * 6, () => P.rect(0, 0, 0.04 + r() * 0.08, 0.02, i % 2 ? 'rgba(255,240,205,.5)' : 'rgba(150,92,40,.22)')); });
  },
  banc: { tuiles: 24, mini: ['#E8384F', '#FFF4E0'], peindre(P, l, h) { P.rect(0, 0, l / 2, h, '#E8384F'); P.rect(l / 2, 0, l / 2, h, '#FFF4E0'); P.rect(0, 0, l, 0.12, 'rgba(255,194,51,1)'); } },
  ampoule: { g: () => cuire([[geo.boule(12), '#FFFFFF', { s: 0.17 }], [geo.cyl(1, 1, 8), '#8A6A3A', { p: [0, -0.15, 0], s: [0.09, 0.08, 0.09] }]]), couleurs: ['#FFE08A', '#FFC1DC', '#BDEBFF'], eteinte: '#5B3450' },
  enseigne: { peindre(P, t) { P.rect(-3.97, 0.03, 7.94, 2.19, ['v', '#FFE08A', '#FFC233', '#D98E1C'], 0.7); P.rect(-3.8, 0.2, 7.6, 1.85, ['v', '#F2506A', '#E8384F', '#B91F3B'], 0.55); P.rect(-3.6, 1.2, 7.2, 0.72, 'rgba(255,255,255,.12)', 0.4); for (let i = 0; i < 22; i++) { const x = -3.45 + i * 0.328; for (const y of [0.11, 2.13]) P.rond(x, y, 0.055, '#FFF9E0'); } P.txt(t, 0, 1.06, 1.18, '#FFF4E0', { large: 6.9, contour: 'rgba(110,10,40,.35)', ep: 0.09 }); } },
  entree(K) {
    const M = K.montage(); for (const k of [-1, 1]) { M.add(geo.cyl(1, 1, 24), '#FFC233', { p: [k * 3.6, 0.2, -9.9], s: [0.56, 0.4, 0.56] }); M.add(geo.boule(24), '#FFC233', { p: [k * 3.6, 6, -9.9], s: 0.42 }); M.add(geo.cyl(1, 1, 24), '#FFC233', { p: [k * 3.6, 5.5, -9.9], s: [0.42, 0.18, 0.42] }); } M.fin(K.g, { ombre: true });
    const t = K.toile(1, 5.8, 64, (P) => { P.rect(-0.5, 0, 1, 5.8, '#FFF4E0'); for (let i = -2; i < 8; i++) P.poly([[-0.5, i * 1.1], [0.5, i * 1.1 + 0.9], [0.5, i * 1.1 + 1.45], [-0.5, i * 1.1 + 0.55]], '#E8384F'); });
    for (const k of [-1, 1]) K.maille(new THREE.CylinderGeometry(0.28, 0.34, 5.8, 20), new THREE.MeshStandardMaterial({ map: t, roughness: 0.35 }), { p: [k * 3.6, 2.9, -9.9], ombre: true });
    K.maille(new THREE.PlaneGeometry(7, 5.2), new THREE.MeshBasicMaterial({ color: '#0C1030' }), { p: [0, 2.6, -10.9] }); return velours(K, '#C9253E', '#FFC233');
  },
  batir(K, L) {
    const rang = (r, y, c, h, lis) => { const t = K.toile(48, h, 42, (P) => { P.rect(-24, 0, 48, h * 0.4, c[0]); P.foule(-24, h * 0.62, 48, 62, c, { t: 0.5, lisere: lis }); }), m = K.maille(new THREE.CylinderGeometry(r, r, h, 72, 1, true, PI - 24 / r, 48 / r), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, transparent: true, alphaTest: 0.35, fog: false }), { p: [0, y, 0] }); m.userData.y = y; return m; };
    const publics = [rang(17.7, 1.75, ['#1B2468', '#222C7A', '#2A2A72'], 3.1, 'rgba(255,190,120,.3)'), rang(16.3, 0.95, ['#111946', '#161F56', '#1C1B52'], 2.6, 'rgba(255,205,140,.4)')];
    const tri = new THREE.ShapeGeometry(forme([[-0.3, 0], [0.3, 0], [0, -0.62]])), cou = ['#FFC233', '#E8384F', '#2EBD6B', '#FFF4E0', '#F06AB5', '#22B8CF'], F = K.essaim(tri, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), 96, cou); let n = 0;
    for (const [ax, az, bx, bz] of [[-17, -7, 0, -9], [17, -7, 0, -9], [-18, 2, -6, -10], [18, 2, 6, -10]]) for (let i = 0; i < 24; i++) { const k = (i + 0.5) / 24; F.poser(n++, lerp(ax, bx, k), lerp(10.4, 12.6, k) - 7.2 * k * (1 - k), lerp(az, bz, k), 1, 0, 0, (R() - 0.5) * 0.3); }
    // tabourets d'acrobate et ballons, de part et d'autre du rideau
    const M = K.montage(); for (const [x, z, s, a, b] of [[-7.4, -9.2, 1, '#2D6CDF', '#FFF4E0'], [7.6, -9.4, 1.1, '#2EBD6B', '#FFC233'], [-12.6, -7.6, 1.2, '#FFC233', '#E8384F']]) { M.add(tour([[1.05, 0], [0.98, 0.1], [0.78, 0.95], [0.9, 1.05], [0.9, 1.15], [0, 1.15]], 28), a, { p: [x, 0, z], s }); for (let i = 0; i < 8; i++) { const q = (i / 8) * TAU; M.add(geo.boule(10), b, { p: [x + S(q) * 0.9 * s, 0.5 * s, z + C(q) * 0.9 * s], s: 0.13 * s }); } }
    M.add(geo.boule(28), (x, y) => (floor((Math.atan2(y, x) / TAU + 0.5) * 8 + 0.02) % 2 ? '#E8384F' : '#FFF4E0'), { p: [-7.4, 1.85, -9.2], r: [0.5, 0.4, 0.2], s: 0.7 }); M.add(geo.boule(28), (x, y) => (floor((Math.atan2(y, x) / TAU + 0.5) * 6 + 0.02) % 2 ? '#22B8CF' : '#FFF4E0'), { p: [10.4, 0.8, -8.6], r: [1, 0.4, 0.6], s: 0.8 }); M.fin();
    const pj = [['#FFE7A8', -9, 0], ['#FFD0E6', 9, 2], ['#BFE6FF', -4, 4], ['#FFE7A8', 5, 5]].map(([c, x, ph]) => { const m = K.faisceau(c); m.position.set(x, 13.6, -6); m.userData.ph = ph; return m; }), G = K.gerbe(cube(), { n: 160, coul: ['#E8384F', '#2D6CDF', '#FFC233', '#2EBD6B', '#F06AB5', '#FFF4E0'], s: 0.12, pes: 5, d: 2.4, tourne: 9, air: 1.1, v: [4, 9, 3] }); L.gerbe = G;
    return (dt, t, E) => {
      pj.forEach((m) => { const v = E.lent ? 0 : 1 + E.fete * 1.6, p = m.userData.ph += dt * (v - 1); m.rotation.set(0.42 + 0.14 * S(t * 0.7 * min(1, v) + p), 0, (m.position.x > 0 ? -1 : 1) * 0.42 + 0.22 * S(t * 0.53 * min(1, v) + p * 1.7)); m.material.opacity = 0.24 * E.f * (1 - E.k * 0.5); });
      publics.forEach((m, i) => { m.position.y = m.userData.y + (E.joie ? abs(S(t * 6 + i * 1.6)) * 0.28 : S(t * 1.1 + i) * 0.03); });
    };
  },
  support(K, { r, h, c, marque, g, haut }) {
    flanc(K, { r, h, g, matiere: (t) => new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.35, clearcoat: 0.8, side: THREE.DoubleSide }), peindre: (P, l) => { P.rect(-l / 2, 0, l, h, ['v', teinte(c, 0.05), c, teinte(c, -0.08)]); const n = 10, w = l / n; for (let i = 0; i < n; i++) { const x = -l / 2 + (i + 0.5) * w; P.trait([[x - w / 2, h - 0.1], [x, 0.14], [x + w / 2, h - 0.1]], 'rgba(255,255,255,.92)', 0.055); P.rond(x, 0.14, 0.06, '#FFC233'); } if (marque) pastille(P, 0, h * 0.53, h * 0.78, marque, c); } });
    const or = K.propre('or', () => new THREE.MeshStandardMaterial({ color: '#FFC233', roughness: 0.3, metalness: 0.35 })); for (const [y, q] of [[0.07, 1.02], [h - 0.075, 1.01]]) { const a = new THREE.Mesh(new THREE.TorusGeometry(r * q, 0.075, 10, 56), or); a.rotation.x = PI / 2; a.position.y = y; a.castShadow = true; g.add(a); }
    const peau = K.toile(2 * r, 2 * r, 420 / (2 * r), (P) => { P.rond(0, 0, r, '#FFF4E0'); P.anneau(0, 0, r * 0.8, c, 0.1); if (marque) P.txt(marque, 0, 0.05, r, voile(c, 0.85)); }, { sens: 1, garder: false }), mp = new THREE.MeshStandardMaterial({ map: peau, roughness: 0.6, side: THREE.DoubleSide });
    const portes = [-1, 1].map((k) => { const pv = new THREE.Group(); pv.position.set(k * r, h, 0); const f = new THREE.Mesh(new THREE.CircleGeometry(r, 40, k < 0 ? PI / 2 : -PI / 2, PI), mp); f.rotation.x = -PI / 2; f.position.x = -k * r; f.receiveShadow = true; pv.add(f); g.add(pv); return pv; });
    const trou = new THREE.Mesh(new THREE.CircleGeometry(r * 0.98, 40), new THREE.MeshBasicMaterial({ color: '#14102B' })); trou.rotation.x = -PI / 2; trou.position.y = 0.04; g.add(trou); let k = 0, v = 0;
    return { tic(dt, t, o) { if (!haut || o.tf === undefined) return; const but = o.tf < 2 ? 1 : 0; for (let i = 0; i < 3; i++) { v += ((but - k) * 90 - v * 7) * (dt / 3); k += (v * dt) / 3; } portes[0].rotation.z = -k * 1.75; portes[1].rotation.z = k * 1.75; } };
  },
  fete(L, x, y, z, f) { L.gerbe.lancer(floor(46 * f), { x, y, z }); },
  mini(P) { for (const k of [-1, 1]) { P.rect(k * 3.6 - 0.3, 0, 0.6, 5.6, ['h', '#E8384F', '#FFF4E0', '#E8384F']); P.rond(k * 3.6, 5.8, 0.45, '#FFC233'); } P.rect(-3.3, 0, 6.6, 5.2, ['h', '#8E1730', '#D92B48', '#A31A35', '#E03350', '#A31A35', '#D92B48', '#8E1730']); for (const [x, c] of [[-8, '#FFE7A8'], [8, '#FFD0E6']]) P.avec(0.3, () => P.poly([[x, 9], [x * 0.5 - 1.6, 0], [x * 0.5 + 1.6, 0]], ['v', c, voile(c, 0)]), 'screen'); },
};

export default chapiteau;
