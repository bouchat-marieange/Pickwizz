// Pack « Acteurs et actrices » : dix légendes du cinéma en figurines, avec beaucoup d'affection.
// On les reconnaît à la silhouette, à la coiffure, à la tenue et à la gestuelle ; le visage reste un visage de jouet.
import { THREE, geo, fuseau, relief, forme, personne, eclat, COUPES, vetir, revers, boutons, ceinture, coiffe, ourlet, bord, doux, cloche, va, bat, saut, tour, vise, H, A, ventre, hanche, menton, joue, bouche, coeurMain, devant, enLair, croiser, auChapeau, surHabit, coupe, surCrane, tenir, chapeau, melon, beret, rampe, emmanchure, plastron, foulard, pellicule, sourcils, souliers, escarpins, perles, jupeAuVent, plume, grandesLunettes, canne, sacAMain, diademe, projecteur, poli } from './atelier.js';

const { sin: S, cos: C, PI, abs, max, min, floor, sqrt, atan2, hypot } = Math, TAU = PI * 2;

// ================= les objets =================
function moustacheBrosse(p, c) { // elle frétille avec le canal « or »
  const g = p.surFace(new THREE.Group(), 0, p.yb + 0.092, 0.004), b = p.groupe(g); b.add(p.piece(relief(forme([[-0.052, 0.036], [0.052, 0.036], [0.07, -0.036], [-0.07, -0.036]]), 0.02, 0.012), c, { p: [0, 0, 0.018] }, 'cheveux')); for (let i = -3; i <= 3; i++) b.add(p.piece(geo.capsule(0.0105, 0.05), eclat(c, i % 2 ? 1.5 : 1.1), { p: [i * 0.019, -0.002, 0.036], r: [0, 0, i * 0.06] }, 'cheveux'));
  p.anime((_, dt, q) => { b.rotation.z += (0.22 * q.or - b.rotation.z) * min(1, dt * 20); b.position.x += (0.018 * q.or - b.position.x) * min(1, dt * 20); });
}
function croissant(p) { // entamé d'un côté, évidemment
  const g = tenir(p, -0.08); if (!g) return; g.add(p.piece(fuseau([[-0.17, 0.03, 0.05], [-0.13, 0.13, 0.03], [0, 0.18, 0.02], [0.12, 0.14, 0.03], [0.165, 0.05, 0.05]], 0.026, 0.02, { milieu: 0.086, seg: 26, cotes: 12 }), (x, y) => (S(atan2(x, y + 0.02) * 15) > 0.3 ? '#B8702A' : '#E3A552'), {}, 'pate'), p.piece(geo.boule(14), '#F6DCA6', { p: [0.158, 0.05, 0.052], s: [0.036, 0.034, 0.034] }, 'pate'));
  g.add(p.piece(relief(forme([[-0.075, 0.05], [0.075, 0.05], [0.05, -0.09], [-0.05, -0.09]]), 0.05, 0.01), '#FFFFFF', { p: [0, 0.05, 0.03] }, 'tissu')); // une petite serviette, par élégance
}
function nunchaku(p, v) { // le second bâton tourne avec le canal « qu »
  const g = tenir(p, -0.06); if (!g) return; const c = v.baton || '#26252D', o = v.bague || '#F2C21E', baton = (q, y) => q.add(p.piece(geo.cyl(1, 1, 14), c, { p: [0, y, 0], s: [0.034, 0.31, 0.034] }, 'vernis'), ...[-0.13, 0.13].map((d) => p.piece(geo.cyl(1, 1, 14), o, { p: [0, y + d, 0], s: [0.037, 0.03, 0.037] }, 'vernis')));
  baton(g, 0.03); const b = p.groupe(g, 0, 0.2, 0.02); for (let i = 0; i < 4; i++) b.add(p.piece(geo.tore(0.3), '#C9D0DE', { p: [0, -0.02 - i * 0.03, 0], r: [0, i % 2 ? PI / 2 : 0, 0], s: [0.017, 0.022, 0.017] }, 'metal')); baton(b, -0.29);
  p.anime((t, _, q) => { b.rotation.z = -0.42 - q.qu + 0.09 * S(t * 2.3); });
}
const PEIGNE = '#2A2A33';
function peigne(p) { // il sort de la poche avec le canal « ai »
  const g = tenir(p, -0.07); if (!g) return; const b = p.groupe(g, 0, 0.06, 0.02); b.rotation.z = PI / 2 - 0.3; b.add(p.piece(geo.boite(0.2), PEIGNE, { p: [0, 0.03, 0], s: [0.3, 0.035, 0.028] }, 'vernis')); for (let i = 0; i < 11; i++) b.add(p.piece(geo.brique(0.2), PEIGNE, { p: [-0.135 + i * 0.027, -0.015, 0], s: [0.012, 0.075, 0.016] }));
  let k = 0; p.anime((_, dt, q) => { k += (max(0, q.ai) - k) * min(1, dt * 12); g.scale.setScalar(max(0.001, k)); g.visible = k > 0.03; });
}
// Un accordéon sur le ventre : le soufflet s'ouvre avec le canal « ai » ; x.soufflet dit aux mains où se poser
function accordeon(p, v) {
  const y = p.c.tronc.H * 0.4, G = p.groupe(p.corps, 0, y, p.C.z(0, y) + 0.15), c = v.accordeon || '#B3242E', cr = '#FFF3DC', h = 0.36, d = 0.2; G.rotation.x = -0.06;
  const caisses = p.paire((s) => { const g = p.groupe(G); g.add(p.piece(geo.boite(0.16), c, { p: [s * 0.055, 0, 0], s: [0.12, h, d] }, 'vernis'), p.piece(geo.boite(0.1), '#F2C14A', { p: [s * 0.0, 0, 0], s: [0.016, h * 1.03, d * 1.04] }, 'metal'));
    if (s > 0) { g.add(p.piece(geo.boite(0.1), cr, { p: [0.125, 0, d * 0.32], s: [0.045, h * 0.92, 0.1] }, 'vernis')); for (let i = 0; i < 7; i++) if (i % 7 !== 2) g.add(p.piece(geo.brique(0.1), '#23222B', { p: [0.13, h * (0.38 - i * 0.126), d * 0.32 + 0.048], s: [0.036, 0.022, 0.02] })); for (let i = 0; i < 8; i++) g.add(p.piece(geo.brique(0.05), '#C9B68E', { p: [0.15, h * (0.42 - i * 0.12), d * 0.32 + 0.045], s: [0.03, 0.004, 0.012], ombre: false })); }
    else for (let i = 0; i < 12; i++) g.add(p.piece(geo.boule(8), cr, { p: [-0.09 + (i % 3) * 0.032, h * (0.3 - floor(i / 3) * 0.2), d * 0.5 + 0.012], s: 0.013, ombre: false }));
    g.add(p.piece(geo.boite(0.2), '#F2C14A', { p: [s * 0.055, h * 0.33 * (s > 0 ? -1 : 1), d * 0.5 + 0.004], s: [0.07, 0.03, 0.01] }, 'metal')); return g; });
  const n = 17, pos = [], idx = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= 8; j++) { const a = (j / 8) * TAU + PI / 8, e = i % 2 ? 0.86 : 1.02, X = Math.sign(C(a)) * min(1, abs(C(a)) * 1.3), Y = Math.sign(S(a)) * min(1, abs(S(a)) * 1.3); pos.push((i / n) * 2 - 1, X * h * 0.5 * e, Y * d * 0.5 * e); if (i < n && j < 8) { const q = i * 9 + j; idx.push(q, q + 9, q + 1, q + 1, q + 9, q + 10); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx); const plat = g.toNonIndexed(); plat.computeVertexNormals(); const b = p.piece(plat, (x) => (floor((x + 1) * n * 0.5 + 0.02) % 2 ? cr : v.soufflet || '#8E1A24'), {}, 'tissu'); b.userData.libre = true; G.add(b);
  let w = 0.12; p.soufflet = w; p.anime((t, dt, q) => { w += (0.1 + 0.2 * max(0, q.ai) - w) * min(1, dt * 12); p.soufflet = w; b.scale.x = w; caisses.forEach((o, i) => { const s = i ? 1 : -1; o.position.x = s * w; o.rotation.z = -s * 0.32 * max(0, q.ai - 0.25); }); });
  for (const s of [-1, 1]) p.corps.add(p.piece(fuseau([surHabit(p, s * 0.2, 0.55, 0.014), surHabit(p, s * 0.2, 0.74, 0.014), [s * 0.22, p.c.tronc.H * 0.97, 0.02], [s * 0.2, p.c.tronc.H * 0.7, -p.C.z(0.2, p.c.tronc.H * 0.7) - 0.012]], 0.024, 0.024, { seg: 20, cotes: 8 }), v.bretelle || '#5A3A24'));
}
const mainSoufflet = (x, dy = 0) => vise(x, (x.soufflet || 0.12) + 0.14, H(x) * 0.36 + dy, ventre(x) + 0.17, -1.5);

// ================= les coiffures =================
const cotes = (f) => [-1, 1].forEach(f);
const COIFFES = {
  // Boucles noires qui débordent du melon
  vagabond: (o) => { const g = o.boucles(23, 0.024); o.calotte({ ep: 0.055, front: 0.8, tempe: 0.42, nuque: 0.12, grain: g }); cotes((s) => { for (const [x, y, z, r] of [[0.5, 0.6, 0.16, 0.12], [0.545, 0.48, 0.02, 0.13], [0.52, 0.36, -0.14, 0.13], [0.4, 0.27, -0.3, 0.13], [0.52, 0.64, -0.08, 0.12], [0.18, 0.25, -0.42, 0.13], [0.4, 0.52, -0.32, 0.13]]) o.boule([s * x, o.H * y, z], r, { grain: g }); }); for (const x of [-0.24, -0.1, 0.06, 0.22]) o.boule(surCrane(o, x, o.H * (0.78 - 0.25 * x * x), 0.0), 0.075, { grain: g }); },
  // Platine : court, gonflé, roulé en grosses boucles souples autour d'une raie
  platine: (o) => {
    const g = o.stries(9, 0.02, 2.4); o.calotte({ ep: 0.085, front: 0.83, creux: 0.13, tempe: 0.34, nuque: 0.03, dessus: 0.07, raie: -0.36, grain: g });
    cotes((s) => { for (const [x, y, z, r] of [[0.53, 0.74, 0.22, 0.13], [0.6, 0.56, 0.17, 0.135], [0.585, 0.36, 0.16, 0.14], [0.52, 0.18, 0.12, 0.13], [0.6, 0.62, -0.1, 0.16], [0.6, 0.38, -0.12, 0.16], [0.5, 0.16, -0.16, 0.15]]) o.boule([s * x, o.H * y, z], [r, r * 1.04, r], { grain: o.stries(3, 0.013, 7) }); });
    for (const [x, y] of [[-0.3, 0.2], [0, 0.17], [0.3, 0.2], [-0.24, 0.5], [0.24, 0.5]]) o.boule([x, o.H * y, -0.47 - 0.06 * (y > 0.4)], 0.17, { grain: o.stries(3, 0.013, 7) });
    o.meche([[-0.2, o.H * 0.98, 0.26], [0.02, o.H * 1.07, 0.42], [0.3, o.H * 0.96, 0.44], [0.5, o.H * 0.76, 0.34]], 0.08, 0.06, { haut: true, milieu: 0.135 }).meche([[-0.22, o.H * 0.97, 0.26], [-0.38, o.H * 0.93, 0.36], [-0.5, o.H * 0.76, 0.32]], 0.06, 0.06, { haut: true, milieu: 0.105 });
  },
  // Chignon ruche très haut, mèche lissée sur le front
  ruche: (o) => { o.calotte({ ep: 0.035, front: 0.83, creux: 0.13, tempe: 0.36, nuque: 0.15, dessus: 0.05, grain: o.stries(24, 0.007, 0) }).boule([0, o.H * 1.07, -0.12], [0.33, 0.24, 0.31], { haut: true, grain: o.stries(12, 0.012, 1.5) }).boule([0, o.H * 1.27, -0.14], [0.225, 0.17, 0.215], { haut: true, grain: o.stries(7, 0.016, 5) }); o.meche([[0.14, o.H * 0.98, 0.3], [-0.04, o.H * 0.93, 0.46], [-0.28, o.H * 0.8, 0.45], [-0.47, o.H * 0.6, 0.27]], 0.07, 0.03, { milieu: 0.085 }).meche([[0.16, o.H * 0.97, 0.3], [0.34, o.H * 0.86, 0.38], [0.48, o.H * 0.64, 0.26]], 0.06, 0.03, { milieu: 0.07 }); },
  // Crâne dégarni et quatre cheveux qui font de leur mieux
  quatrecheveux: (o) => { COUPES.degarni.faire(o); cotes((s) => o.boule([s * 0.53, o.H * 0.5, -0.02], [0.07, 0.13, 0.13], { grain: o.stries(9, 0.014, 1) })); for (let i = 0; i < 4; i++) o.meche(tour(5, (k) => { const x = 0.42 - k * 1.0, z = 0.12 - i * 0.12; return [x, o.H * (0.5 + 0.515 * sqrt(max(0.02, 1 - (abs(x) / 0.53) ** 2.3 - (z / 0.5) ** 2 * 0.5))), z]; }), 0.02, 0.008, { haut: true, milieu: 0.022 }); },
  // Années septante : épais, sur les oreilles, frange balayée
  dragon: (o) => { o.calotte({ ep: 0.075, front: 0.76, creux: 0.05, tempe: 0.36, nuque: 0.05, z: -0.02, dessus: 0.05, grain: o.stries(17, 0.016, 0.3) }); [[-0.34, 0.68], [-0.2, 0.7], [-0.05, 0.71], [0.1, 0.72], [0.25, 0.7], [0.38, 0.66]].forEach(([x, y], i) => o.meche([[x * 0.5 + 0.1, o.H * 1.03, 0.16], [x * 0.85 + 0.05, o.H * 0.93, 0.42], [x - 0.04, o.H * (y - 0.02 * (i % 2)), surCrane(o, x, o.H * y, 0.05)[2]]], 0.085, 0.03, { haut: i % 2 > 0, milieu: 0.09 })); cotes((s) => o.meche([[s * 0.42, o.H * 0.85, 0.24], [s * 0.55, o.H * 0.6, 0.16], [s * 0.56, o.H * 0.32, 0.12]], 0.08, 0.035, { milieu: 0.09 })); },
  // Laqué au plus près du crâne, accroche-cœurs dessinés au doigt
  laque: (o) => {
    o.calotte({ ep: 0.028, front: 0.8, creux: 0.08, tempe: 0.34, nuque: 0.16, raie: -0.4, grain: (x, y, z) => 0.006 * abs(S(y * 24 + 3 * S(x * 5) + z * 5)) });
    const boucle = (cx, cy, r, s, n = 1.35) => o.meche(tour(13, (k) => { const a = k * TAU * n + 1.2, q = r * (1 - 0.74 * k); return surCrane(o, cx + s * C(a) * q, cy + S(a) * q, 0.022); }), 0.032, 0.014, { seg: 18, k: 0.012 });
    boucle(-0.03, o.H * 0.745, 0.085, -1); cotes((s) => { boucle(s * 0.27, o.H * 0.74, 0.07, s); o.meche([[s * 0.5, o.H * 0.5, 0.12], [s * 0.5, o.H * 0.36, 0.2], [s * 0.43, o.H * 0.29, 0.31], [s * 0.38, o.H * 0.35, 0.37]], 0.05, 0.016, { seg: 10 }); });
  },
  // La banane du rebelle, relevée d'un coup de peigne
  rebelle: (o) => { o.calotte({ ep: 0.045, front: 0.81, tempe: 0.36, nuque: 0.13, dessus: 0.03 }); [[-0.34, 1.02], [-0.2, 1.13], [-0.05, 1.2], [0.11, 1.21], [0.26, 1.13], [0.38, 1.0]].forEach(([x, h], i) => { const f = surCrane(o, x * 0.86, o.H * 0.83, 0.03); o.meche([[f[0], f[1], f[2] - 0.02], [x * 0.98, o.H * (h * 0.5 + 0.47), f[2] + 0.1], [x * 1.0 + 0.02, o.H * h, f[2] - 0.05], [x * 0.95 + 0.05, o.H * (h + 0.015), 0.12], [x * 0.8 + 0.05, o.H * 0.99, -0.16]], 0.075, 0.05, { haut: true, milieu: 0.125, seg: 12, k: 0.035 }); void i; }); o.meche([[0.02, o.H * 1.0, 0.52], [0.1, o.H * 0.9, 0.56], [0.09, o.H * 0.795, 0.5]], 0.032, 0.01, { haut: true, milieu: 0.036, k: 0.015 }); cotes((s) => o.meche([[s * 0.4, o.H * 0.9, 0.24], [s * 0.53, o.H * 0.76, 0], [s * 0.46, o.H * 0.64, -0.26]], 0.07, 0.05, { milieu: 0.1 })); },
  // Ondulations blondes sous le haut-de-forme
  cabaret: (o) => { o.calotte({ ep: 0.045, front: 0.82, creux: 0.14, tempe: 0.24, nuque: 0.04, grain: o.stries(15, 0.013, 2.5), raie: -0.3 }); cotes((s) => { o.meche([[s * 0.42, o.H * 0.77, 0.3], [s * 0.53, o.H * 0.68, 0.24], [s * 0.5, o.H * 0.54, 0.3], [s * 0.565, o.H * 0.36, 0.22], [s * 0.52, o.H * 0.2, 0.27], [s * 0.6, o.H * 0.08, 0.19]], 0.07, 0.04, { milieu: 0.1, seg: 14 }); o.meche([[s * 0.53, o.H * 0.66, 0.0], [s * 0.59, o.H * 0.4, 0.02], [s * 0.56, o.H * 0.12, -0.02]], 0.09, 0.06, { milieu: 0.11 }); }); o.meche([[-0.36, o.H * 0.2, -0.36], [0, o.H * 0.14, -0.5], [0.36, o.H * 0.2, -0.36]], 0.11, 0.11, { milieu: 0.13 }); },
  // Blond sage, chignon bas ; sert aussi sous le foulard
  princesse: (o) => { const g = o.stries(13, 0.012, 1.2); o.calotte({ ep: 0.055, front: 0.83, creux: 0.12, tempe: 0.32, nuque: 0.08, dessus: 0.035, raie: -0.34, grain: g }).boule([0, o.H * 0.3, -o.A * o.D - 0.12], [0.25, 0.2, 0.16], { grain: o.stries(7, 0.02, 4) }); vagueSage(o); },
  // Frange plate, collée par le béret
  candide: (o) => { const g = o.stries(21, 0.011, 0); o.calotte({ ep: 0.035, front: 0.8, creux: 0.04, tempe: 0.42, nuque: 0.15, grain: g }); for (let i = 0; i < 9; i++) { const x = -0.34 + i * 0.085; o.meche([surCrane(o, x * 0.92, o.H * 0.9, 0.015), surCrane(o, x, o.H * 0.81, 0.028), surCrane(o, x * 1.02, o.H * (0.655 - 0.012 * (i % 2)), 0.022)], 0.05, 0.038, { plat: [1, 1, 0.75], seg: 5, k: 0.02 }); } },
};
COIFFES.sousfoulard = (o) => { const f = (x, y, e) => surCrane(o, x, o.H * y, e); o.calotte({ ep: 0.045, front: 0.83, creux: 0.12, tempe: 0.36, nuque: 0.3, grain: o.stries(13, 0.01, 1.2) }).meche([f(-0.17, 0.93, 0.03), f(0.04, 0.91, 0.05), f(0.27, 0.83, 0.05), f(0.44, 0.62, 0.03)], 0.05, 0.035, { milieu: 0.075 }).meche([f(-0.17, 0.92, 0.03), f(-0.32, 0.83, 0.04), f(-0.45, 0.62, 0.03)], 0.045, 0.035, { milieu: 0.065 }); };
const vagueSage = (o) => o.meche([[-0.17, o.H * 0.98, 0.28], [0.06, o.H * 0.99, 0.44], [0.33, o.H * 0.85, 0.42], [0.5, o.H * 0.62, 0.25]], 0.06, 0.045, { milieu: 0.1 }).meche([[-0.19, o.H * 0.97, 0.28], [-0.36, o.H * 0.87, 0.36], [-0.5, o.H * 0.64, 0.24]], 0.055, 0.045, { milieu: 0.085 });
const acteur = (id, matiere) => coupe('acteurs-' + id, COIFFES[id], matiere);

// ================= les dix =================
export const CORPS = {
  // Le vagabond : melon, moustache brosse, veste trop petite, pantalon trop grand, souliers en canard
  chaplin: personne((v) => ({
    peau: '#F3D5BF', corpulence: 'menue', taille: 1.75, coupe: acteur('vagabond'), cheveux: '#1D1A20', regard: 'grands', iris: '#4F86C9', sourcils: 'epais', nez: 'rond', chapeau: true, bouche: { l: 0.28 },
    vetements: [['pantalon', { c: v.pantalon || '#8F867C', large: 0.055 }], ['veste', { c: v.c || '#2C2C35', c2: v.c2 || '#3E3E4A', c3: '#121217', bas: 0.16 }]],
    plus(p) {
      souliers(p, { c: v.souliers || '#2A2024', sem: '#15110F', long: 0.13, bec: 0.05, ouvre: 0.62, lacet: '#8A7C6C' }); moustacheBrosse(p, '#1A171D'); canne(p, '#C99A58');
      plastron(p, { c: '#F7F2E6', cravate: v.cravate || '#5A5A68', gilet: v.gilet || '#B8AB98' }); chapeau(p, melon(v.melon || '#26262D', v.ruban || '#4B4B58'), null, { haut: 0.24, bascule: 0.3, x: -0.05 });
      if (v.fleur) { const g = p.groupe(p.corps, ...surHabit(p, 0.17, 0.72, 0.03)); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; g.add(p.piece(geo.boule(10), v.fleur, { p: [C(a) * 0.032, S(a) * 0.032, 0], s: [0.026, 0.026, 0.014] })); } g.add(p.piece(geo.boule(10), '#FFD25E', { p: [0, 0, 0.012], s: 0.018 })); }
      if (v.nb) pellicule(p);
    },
  })),
  // La robe blanche, les boucles platine, le grain de beauté, et un courant d'air très bien élevé
  monroe: personne((v) => ({
    peau: '#FBDAC4', corpulence: 'sablier', taille: 2.35, coupe: acteur('platine'), cheveux: '#F6E7C0', sourcil: '#8E6A44', regard: 'endormis', iris: 'bleu', cils: 'longs', liner: true, sourcils: 'arques', levres: '#D41F30', joues: '#F59AA0', signe: 'grain', nez: 'petit', bouche: { l: 0.36, style: 'sourire' }, dessous: '#FBDAC4',
    vetements: [['short', { c: v.dessous || '#FFFFFF', c2: v.dessous || '#FFFFFF' }]],
    plus(p) {
      const c = v.c || '#FFFDF6', c2 = v.c2 || '#E4DCCB', y = p.c.tronc.H * 0.38; escarpins(p, v.souliers || '#FFFFFF', '#C9B8A0');
      vetir(p, 'acteurs-monroe' + c, { c, m: 'soyeux', manche: 0.22, col: -0.05, bas: 0.25, ep: 0.028, ourlet: c2, large: 0.012, decollete: (d) => -0.2 * max(0, 1 - d * 6.5) - 0.3 * rampe((d - 0.15) / 0.18), plus(q, o) { q.paire((s) => { for (let i = 0; i < 3; i++) o.trait([[s * (0.06 + i * 0.055), o.H * 0.4], [s * (0.08 + i * 0.05), o.H * 0.6], [s * (0.1 + i * 0.025), o.col - 0.02]], 0.009, c2, 'soyeux', 0.003); }); o.anneau(y, 0.034, c, { haut: 1.5, mat: 'soyeux' }); q.paire((s) => o.poser(q.piece(geo.boule(14), c, { r: [0, 0, s * 0.5], s: [0.06, 0.036, 0.022] }, 'soyeux'), s * 0.06, y, 0.034)); o.poser(q.piece(geo.boule(12), c2, { s: 0.028 }, 'soyeux'), 0, y, 0.045); } });
      jupeAuVent(p, { y0: y - 0.01, long: 0.33, evase: 0.115, c: v.jupon || '#FFF7F3', plis: 16, creux: 0.02, vent: 0.75, devant: 0.6, jeu: 0.012 }); jupeAuVent(p, { y0: y, long: 0.4, evase: 0.2, c, c2, plis: 16, creux: 0.024, vent: 1.72, devant: 0.3 });
      p.paire((s) => { const g = p.groupe(p.tete, s * (p.T.a(p.fy(0.36)) + 0.06), p.fy(0.3), 0.14); g.add(p.piece(geo.boule(10), '#F4F7FF', { s: 0.024 }, 'vernis'), p.piece(geo.boule(12), v.bijou || '#E4F1FF', { p: [0, -0.065, 0], s: [0.024, 0.045, 0.02] }, 'vernis')); p.ballant(g, { raideur: 45, amorti: 2.4, force: 0.9 }); });
      if (v.nb) pellicule(p, 1.6);
    },
  })),
  // Fourreau noir, longs gants, perles, lunettes relevées, chignon ruche et croissant
  hepburn: personne((v) => ({
    peau: '#F8D8C2', corpulence: 'menue', taille: 3.35, coupe: acteur('ruche'), cheveux: '#3B2217', regard: 'grands', iris: 'brun', cils: 'longs', liner: true, sourcils: 'epais', levres: '#D2606A', nez: 'petit', bouche: { l: 0.3, style: 'sourire' }, dessous: '#F8D8C2', gants: v.gants || '#1D1C24', manches: (s) => (s > 0.3 ? v.gants || '#1D1C24' : '#F8D8C2'),
    plus(p) {
      const c = v.c || '#22212B', o2 = eclat(c, 1.35); escarpins(p, v.souliers || c); vetir(p, 'acteurs-hepburn' + c, { c, m: 'soyeux', manche: 0.22, col: -0.05, bas: 0.25, ep: 0.024, ourlet: o2, large: 0.012, decollete: (d) => emmanchure(d), plus(q, o) { const y = o.H * 0.36; o.jupe(y, 0.56, 0.045, c, { plis: 2, creux: 0.006, mat: 'soyeux' }); o.anneau(y + 0.006, 0.014, o2, { mat: 'soyeux' }); } });
      perles(p, { k: 0.92, off: 0.035, r: 0.028, n: 24, tombe: 0.07 }); perles(p, { k: 0.89, off: 0.04, r: 0.028, n: 26, tombe: 0.115 }); perles(p, { k: 0.86, off: 0.04, r: 0.03, n: 28, tombe: 0.165 }); if (!p.f.cou) p.corps.add(p.piece(geo.boule(14), v.bijou || '#CFE6FF', { p: surHabit(p, 0, 0.5, 0.03), s: [0.042, 0.052, 0.024] }, 'vernis'));
      p.brasG.os[1].add(p.piece(geo.tore(0.16), eclat(v.gants || '#1D1C24', 1.5), { p: [0, -p.brasG.long * 0.05, 0], r: [PI / 2, 0, 0], s: p.c.bras.r * 1.06 })); p.brasD.os[1].add(p.piece(geo.tore(0.16), eclat(v.gants || '#1D1C24', 1.5), { p: [0, -p.brasG.long * 0.05, 0], r: [PI / 2, 0, 0], s: p.c.bras.r * 1.06 }));
      grandesLunettes(p, { monture: v.monture || '#8A4A22', verre: '#2B2438' }); croissant(p); if (v.nb) pellicule(p);
    },
  })),
  // Petit, survolté, costume croisé (ou képi), sourcils montés sur ressorts
  defunes: personne((v) => ({
    cle: v.kepi ? 'defunes-kepi' : undefined, peau: '#F2C8A8', corpulence: 'moyenne', taille: 1.3, coupe: acteur('quatrecheveux'), cheveux: '#5A534E', sourcil: '#3A342F', regard: 'grands', iris: 'bleu', sourcils: 'broussailleux', nez: 'long', rides: true, joues: '#EF8A80', chapeau: !!v.kepi, bouche: { l: 0.44 },
    vetements: [['pantalon', { c: v.pantalon || v.c || '#5B6B8C' }]],
    plus(p) {
      plastron(p, { c: v.chemise || '#FFFFFF', cravate: v.cravate || '#B3303A' }); const c = v.c || '#5B6B8C', c2 = v.c2 || eclat(c, 0.8), or = v.boutons || '#E9E1CF'; souliers(p, { c: v.souliers || '#2B2023', lacet: '#5A4A44' });
      vetir(p, 'acteurs-croise' + c + c2 + or, { c, m: 'toile', manche: 0.95, bas: -0.04, ep: 0.044, ouvert: (t) => 0.62 * max(0, t - 0.52) ** 0.95 - 0.004, ourlet: eclat(c, 0.78), large: 0.014, plus(q, o) {
        revers(q, o, c2, { w: 0.17, bas: 0.42 }); q.paire((s) => { for (let i = 0; i < 3; i++) o.bouton(s * 0.105, o.H * (0.12 + i * 0.13), 0.024, or, v.kepi ? 'metal' : 'vernis'); o.trait([[s * 0.17, o.H * 0.17], [s * 0.27, o.H * 0.19]], 0.014, c2, 'tissu', 0.004); });
        if (v.kepi) { ceinture(q, o, o.H * 0.27, '#2A2430'); q.paire((s) => { const g = q.groupe(q.corps, s * (q.C.a(o.H * 0.76) * 0.86), o.H * 0.86, 0); g.rotation.z = -s * 0.5; g.add(q.piece(geo.boite(0.25), '#2A3052', { s: [0.16, 0.035, 0.11] }), q.piece(geo.boite(0.2), '#E8C15A', { p: [0, 0.02, 0], s: [0.13, 0.012, 0.03] }, 'metal')); }); }
        else o.poser(q.piece(relief(forme([[-0.05, -0.02], [0.05, -0.02], [0.045, 0.035], [0.015, 0.015], [-0.012, 0.045], [-0.04, 0.02]]), 0.012, 0.006), v.pochette || '#FFFFFF', {}, 'tissu'), 0.2, o.H * 0.63, 0.012);
      } });
      sourcils(p, (t, q, s) => [0.02 + 0.055 * max(0, q.or) * S(t * 13 + (s > 0 ? PI : 0)) + (q.bouche === 'oh' ? 0.03 : 0), 0.25 * max(0, q.or) * S(t * 13 + (s > 0 ? PI : 0))]);
      if (v.kepi) chapeau(p, (q) => {
        const o = coiffe(q, { souple: 170 }), h = max(0.36, o.toit + 0.05), k = o.B / o.A, tube = (r0, r1, a, b, k2) => o.g.add(q.piece(new THREE.CylinderGeometry(r1, r0, b - a, 44, 1, true), k2, { p: [0, (a + b) / 2, 0], s: [1, 1, k] }, 'tissu')); tube(o.A * 1.03, o.A * 0.95, 0, h, '#2A3052'); tube(o.A * 1.05, o.A * 1.03, 0.0, 0.11, '#1C2140'); o.g.add(q.piece(geo.cyl(1, 1, 40), '#2A3052', { p: [0, h - 0.008, 0], s: [o.A * 0.95, 0.024, o.B * 0.95] }, 'tissu'), q.piece(geo.tore(0.03), '#E8C15A', { p: [0, h, 0], r: [PI / 2, 0, 0], s: [o.A * 0.955, o.B * 0.955, 0.5] }, 'metal'), q.piece(geo.tore(0.03), '#E8C15A', { p: [0, 0.115, 0], r: [PI / 2, 0, 0], s: [o.A * 1.035, o.B * 1.035, 0.6] }, 'metal'));
        o.g.add(q.piece(bord(o, 0.2, { ep: 0.035, ang: [-1.05, 1.05], avant: (a) => max(0, C(a * 1.45)) ** 0.6, onde: (a, t) => -0.09 * t * max(0, C(a)) }), '#15151C', { p: [0, 0.01, 0] }, 'vernis')); q.paire((s) => o.g.add(q.piece(geo.boule(10), '#E8C15A', { p: [s * o.A * 0.92, 0.06, o.B * 0.52], s: 0.028 }, 'metal'))); o.g.add(q.piece(geo.boule(14), '#E8C15A', { p: [0, 0.23, o.B * 1.0], s: [0.04, 0.05, 0.02] }, 'metal'));
      }, null, { haut: 0.16, bascule: -0.12 });
    },
  })),
  // La combinaison jaune à bandes noires, le nunchaku, la mèche au vent
  brucelee: personne((v) => ({
    peau: '#E2B088', corpulence: 'moyenne', taille: 2.5, coupe: acteur('dragon'), cheveux: '#17141C', regard: 'amande', iris: 'brun', sourcils: 'epais', nez: 'rond', bouche: { l: 0.3 }, dessous: v.c || '#F6C71E', chaussures: ['baskets', { '#E23B4E': v.c || '#F6C71E', '#2B4C9E': v.c2 || '#1D1C24' }],
    plus(p) {
      const c = v.c || '#F6C71E', n = v.c2 || '#1D1C24', B = p.c.bras, r = p.c.pattes.r;
      vetir(p, 'acteurs-dragon' + c + n, { c, m: 'soyeux', manche: 0.93, jambe: 0.93, col: -0.03, ep: 0.026, ourlet: n, large: 0.022, peindre(t, V) { t.trait([[0.5, 0], [0.5, V.H]], 0.29, n, { tour: true, rond: false, miroir: true }); }, plus(q, o) { o.trait([[0, 0.03], [0, o.col - 0.03]], 0.009, '#D5DBE8', 'metal', 0.005); o.anneau(o.col - 0.028, 0.026, n, { haut: 1.3, off: 0.006, mat: 'soyeux' }); o.poser(q.piece(geo.boite(0.2), '#D5DBE8', { s: [0.02, 0.05, 0.014] }, 'metal'), 0, o.col - 0.07, 0.016); } });
      p.bras.forEach((b) => { const l = b.long / 4; for (let i = 0; i < 4; i++) { const q = B.r + (B.r1 - B.r) * ((i + 0.5) / 4); b.os[i].add(p.piece(geo.boite(0.3), n, { p: [q + 0.022, -l * 0.5, 0], s: [0.03, l * (i === 3 ? 0.85 : 1.35), q * 0.72] }, 'soyeux')); } });
      p.jambes.forEach((b) => { const l = b.long / 2; for (let i = 0; i < 2; i++) b.os[i].add(p.piece(geo.boite(0.3), n, { p: [r + 0.021, -l * 0.48 + (i ? 0.02 : -0.01), 0], s: [0.03, l * (i ? 0.86 : 1.25), r * 0.72] }, 'soyeux')); });
      nunchaku(p, v);
    },
  })),
  // Reine de la revue : cheveux laqués, paillettes d'or, plumes, sautoir, et une petite cocarde de résistante
  baker: personne((v) => ({
    peau: '#9B6241', corpulence: 'moyenne', taille: 2.8, coupe: acteur('laque', 'vernis'), cheveux: '#17131A', regard: 'grands', iris: 'brun', cils: 'longs', liner: true, sourcils: 'arques', sourcil: '#1C1418', levres: '#BE1E36', joues: '#C0504A', nez: 'rond', bouche: { l: 0.46, style: 'ravi' }, dessous: '#9B6241', fard: 'dore',
    plus(p) {
      const c = v.c || '#E2AE3C', c2 = v.c2 || '#F7D77A', pl = v.plume || '#FFF4DE', pl2 = v.plume2 || '#F2C879', T = p.c.tronc; escarpins(p, v.souliers || c); const J = [];
      vetir(p, 'acteurs-baker' + c + c2, { c, m: 'ecailles', manche: 0.22, col: -0.1, bas: 0.2, ep: 0.028, ourlet: c2, large: 0.024, decollete: (d) => -0.05 * max(0, 1 - d * 9) - 0.2 * rampe((d - 0.17) / 0.17), plus(q, o) {
        for (const [y, l, e, k, n] of [[0.36, 0.2, 0.09, c, 24], [0.24, 0.26, 0.13, c2, 28]]) J.push(o.jupe(o.H * y, l, e, (x, Y, z) => (S(atan2(x, z) * n) > 0.1 ? k : eclat(k, 0.78)), { plis: n, creux: 0.014, mat: 'metal', dents: 0.035 })); o.anneau(o.H * 0.37, 0.022, c2, { mat: 'metal', haut: 1.4 });
        q.paire((s) => o.trait([[s * 0.17, o.col - 0.02], [s * 0.2, o.col + 0.08], [s * 0.21, o.H * 0.93]], 0.02, c2, 'metal', 0.0)); for (let i = 0; i < 3; i++) o.trait(tour(7, (k) => { const x = (k * (7 / 6) - 0.5) * 0.44; return [x, o.H * (0.47 + i * 0.075) - 0.05 * C(x * 7)]; }), 0.009, c2, 'metal', 0.006);
      } });
      const tete = p.f.tete ? null : p.groupe(p.tete, 0, p.fy(0.66), 0); if (tete) { const R = p.T.a(p.fy(0.8)) + 0.05, z = R * p.T.D; tete.rotation.x = -0.1; tete.add(p.piece(geo.tore(0.05), c2, { p: [0, 0.14, 0], r: [PI / 2, 0, 0], s: [R, z, R * 1.0] }, 'metal'), p.piece(geo.boule(16), v.bijou || '#E8384F', { p: [0.2, 0.15, z * 0.93], s: [0.05, 0.06, 0.03] }, 'vernis')); }
      const eventail = (g, n, l, w, ouv, x) => tour(n, (k, i) => { const a = (n > 1 ? i / (n - 1) - 0.5 : 0) * ouv, m = p.groupe(g); m.rotation.set(x, 0, -a); const q = plume(p, l * (1 - 0.16 * abs(a)), w, pl, pl2, 0.22); q.userData.libre = true; m.add(q); return [m, a, x]; });
      const P = []; if (tete) { const g = p.groupe(tete, 0.2, 0.17, p.T.a(p.fy(0.8)) * p.T.D * 0.86); g.rotation.z = -0.22; P.push(...eventail(g, 3, 0.52, 0.105, 0.95, 0.02)); }
      const q = p.groupe(p.corps, 0, T.H * 0.3, -p.C.a(T.H * 0.3) * p.C.D - 0.05); P.push(...eventail(q, 7, 0.68, 0.135, 2.9, -0.16));
      p.anime((t, dt, k) => P.forEach(([m, a, x], i) => { const f = max(0, k.ai); m.rotation.z += (-a * (1 + 0.12 * k.or + 0.25 * f) + 0.035 * S(t * 2.1 + i) - m.rotation.z) * min(1, dt * 7); m.rotation.x += (x + (i > 2 || !tete ? -0.55 : 1.15) * f - m.rotation.x) * min(1, dt * 5); }));
      if (!p.f.cou) { const g = p.groupe(p.corps, 0, T.H * 0.8, 0), n = p.niveau === 2 ? 14 : 24; for (let i = 0; i < n; i++) { const a = (i / (n - 1)) * PI, x = 0.15 * C(a), y = -0.31 * S(a) ** 0.8, Y = T.H * 0.8 + y; g.add(p.piece(geo.boule(p.niveau === 2 ? 6 : 10), '#FFF8EC', { p: [x, y, p.C.z(x, Y) + 0.03], s: p.niveau === 2 ? 0.026 : 0.02 }, 'vernis')); } p.ballant(g, { raideur: 40, amorti: 2.2, force: 0.7 }); }
      const g = p.groupe(p.corps, ...surHabit(p, -0.2, 0.58, 0.03)); [['#2E56B0', 0.046], ['#FFFFFF', 0.032], ['#E23B4E', 0.018]].forEach(([k, r], i) => g.add(p.piece(geo.cyl(1, 1, 18), k, { p: [0, 0, i * 0.008], r: [PI / 2, 0, 0], s: [r, 0.016, r] }))); g.add(p.piece(relief(forme([[-0.02, 0], [0.02, 0], [0.026, -0.085], [0, -0.066], [-0.026, -0.085]]), 0.006, 0.003), '#2E56B0', { p: [0, -0.035, -0.006] }));
      p.paire((s) => { const b = p.groupe(p.tete, s * (p.T.a(p.fy(0.36)) + 0.055), p.fy(0.3), 0.05); b.add(p.piece(geo.boule(10), c2, { s: 0.022 }, 'metal'), p.piece(geo.boule(12), v.bijou || '#E8384F', { p: [0, -0.08, 0], s: [0.022, 0.055, 0.02] }, 'vernis')); p.ballant(b, { raideur: 40, amorti: 2, force: 1 }); }); [2, 3].forEach((i) => p.bras.forEach((b) => i === 3 && b.os[i].add(p.piece(geo.tore(0.28), c2, { p: [0, -0.03, 0], r: [PI / 2, 0, 0], s: p.c.bras.r1 * 1.12 }, 'metal'), p.piece(geo.tore(0.2), v.bijou || '#E8384F', { p: [0, 0.01, 0], r: [PI / 2, 0, 0], s: p.c.bras.r1 * 1.12 }, 'vernis'))));
      if (v.nb) pellicule(p);
    },
  })),
  // Blouson rouge, tee-shirt blanc, jean retroussé, banane et un peigne qui n'est jamais loin
  dean: personne((v) => ({
    peau: '#F4CFB0', corpulence: 'moyenne', taille: 2.8, coupe: acteur('rebelle'), cheveux: '#B0814A', sourcil: '#7A5430', regard: 'endormis', iris: 'bleu', sourcils: 'epais', nez: 'rond', bouche: { l: 0.32 },
    vetements: [['jean', { c: v.jean || '#3D5C92' }], ['blouson', { c: v.c || '#C9242F', c2: v.c2 || '#A31A26', m: v.m || 'toile' }]],
    plus(p) {
      plastron(p, { c: v.haut || '#FFFFFF', col: false, manchettes: false }); const c = v.c || '#C9242F', h = p.c.tronc.H; souliers(p, { c: '#4A2E22', sem: '#1E1714', bout: '#5C3A2A' });
      p.paire((s) => p.corps.add(p.piece(relief(forme([[0, 0], [s * 0.15, 0.05], [s * 0.2, 0.17], [s * 0.05, 0.1]]), 0.02, 0.012), c, { p: [s * 0.1, h * 0.78, p.C.z(s * 0.17, h * 0.8) + 0.035], r: [-0.25, s * 0.55, 0] }, 'tissu'), p.piece(geo.boite(0.2), v.c2 || '#A31A26', { p: surHabit(p, s * 0.21, 0.32, 0.012), r: [0, s * 0.55, s * 0.5], s: [0.022, 0.12, 0.014] }, 'tissu'))); // col relevé, poches en biais
      p.jambes.forEach((b) => b.os[1].add(p.piece(geo.tore(0.2), v.revers || '#A9C2E8', { p: [0, -b.long * 0.36, 0], r: [PI / 2, 0, 0], s: [p.c.pattes.r * 1.08, p.c.pattes.r * 1.08, 0.19] }, 'toile'))); peigne(p); if (v.nb) pellicule(p);
    },
  })),
  // Smoking, haut-de-forme, et le sourcil le plus autoritaire de Berlin
  dietrich: personne((v) => ({
    peau: '#F9DFCB', corpulence: 'menue', taille: 3.25, coupe: acteur('cabaret'), cheveux: v.cheveux || '#E6BE74', sourcil: '#8A6030', regard: 'endormis', iris: '#5E93C9', cils: 'longs', liner: true, fard: 'fume', sourcils: 'arques', levres: '#A81E32', joues: '#EFA79A', nez: 'petit', chapeau: true, bouche: { l: 0.27 },
    vetements: [['pantalon', { c: v.c || '#232733', large: 0.012 }], ['veste', { c: v.c || '#232733', c2: v.c2 || '#3A4056', c3: '#0F1118' }]],
    plus(p) {
      const c = v.c || '#232733', dos = p.c.tronc.H * 0.2; plastron(p, { noeud: v.noeud || '#17181F', gilet: v.gilet || '#F6F2E8', bg: v.c || '#232733' });
      p.paire((s) => { const g = p.groupe(p.corps, s * 0.015, dos, -p.C.z(0.1, dos) - 0.03); g.rotation.x = 0.06; g.add(p.piece(relief(forme([[0, 0.03], [s * 0.24, 0.03], [s * 0.19, -0.24], [s * 0.13, -0.5], [s * 0.05, -0.5]]), 0.03, 0.014), c, {}, 'tissu'), p.piece(geo.boule(10), v.c2 || '#3A4056', { p: [s * 0.08, 0.02, -0.03], s: [0.024, 0.024, 0.012] }, 'vernis')); p.ballant(g, { raideur: 55, amorti: 3.5, force: 0.5 }); }); // la queue-de-pie
      souliers(p, { c: v.souliers || '#17181F', sem: '#0E0E13' }); chapeau(p, 'hautdeforme', { '#2A3563': v.chapeau || c, '#DB2F56': v.ruban || '#474E68', '#3A4880': v.c2 || '#3A4056', '#1E2750': c }, { haut: 0.42, bascule: 0.5, x: 0.02 });
      sourcils(p, (t, q, s) => (s > 0 ? [0.085 * max(0, q.sourcil || 0), 0.2 * max(0, q.sourcil || 0)] : [-0.012 * max(0, q.sourcil || 0), -0.12 * max(0, q.sourcil || 0)])); p.anime((t, dt, q) => { q.sourcil = 0; });
      const g = p.groupe(p.corps, ...surHabit(p, 0.18, 0.66, 0.026)); for (let i = 0; i < 7; i++) { const a = i * 0.9; g.add(p.piece(geo.boule(10), v.fleur || (i % 2 ? '#FFFFFF' : '#F1ECF6'), { p: [C(a) * 0.028, S(a) * 0.028, 0.008 + 0.008 * (i % 2)], r: [0, 0, a], s: [0.026, 0.02, 0.014] })); } // l'œillet à la boutonnière
      projecteur(p, v.nb ? '#FFFFFF' : '#FFE7A0'); if (v.nb) pellicule(p);
    },
  })),
  // Foulard sur chignon blond, lunettes de soleil, robe bleu glacier, petits gants (ou diadème, les jours officiels)
  kelly: personne((v) => ({
    cle: v.diademe ? 'kelly-diademe' : undefined, peau: '#FBE0CD', corpulence: 'sablier', taille: 3.0, coupe: acteur(v.diademe ? 'princesse' : 'sousfoulard'), cheveux: '#EBC987', sourcil: '#A87E46', regard: 'amande', iris: 'bleu', cils: 'longs', sourcils: 'arques', levres: '#D9566A', joues: '#F5A9A4', nez: 'petit', bouche: { l: 0.31, style: 'sourire' }, gants: '#FFFFFF', manches: (s) => (s > 0.78 ? '#FFFFFF' : '#FBE0CD'),
    vetements: [['robe', { c: v.c || '#A9C9E8', c2: v.c2 || '#7FA9D6', manche: 0.3, long: 0.47, evase: 0.25, plis: 11, m: 'soyeux', jupon: '#FFFFFF' }]],
    plus(p) {
      escarpins(p, v.souliers || '#F4F1EA', '#C9B8A0'); if (v.diademe) diademe(p); else foulard(p, v.foulard || '#FBF8F0', v.bord || '#6C9BD1'); if (!v.diademe) grandesLunettes(p, { chat: 0.13, monture: v.monture || '#FFFFFF', verre: v.verre || '#35506E', opaque: false, repos: 0, autre: -1 });
      perles(p, { k: 0.8, off: 0.04, r: 0.026, n: 26, tombe: 0.05 }); sacAMain(p, v.sac || '#FFFFFF'); if (v.diademe) p.paire((s) => p.tete.add(p.piece(geo.boule(12), '#FFFFFF', { p: [s * (p.T.a(p.fy(0.36)) + 0.055), p.fy(0.32), 0.05], s: 0.036 }, 'vernis')));
      if (v.diademe) { const y0 = p.c.tronc.H, m = p.C; p.corps.add(p.piece(fuseau([[-m.a(y0 * 0.72) * 0.86, y0 * 0.8, 0.1], surHabit(p, -0.1, 0.62, 0.02), surHabit(p, 0.12, 0.42, 0.02), [m.a(y0 * 0.36) + 0.01, y0 * 0.36, 0.1]], 0.036, 0.036, { seg: 26, cotes: 8 }), v.echarpe || '#C9303E', {}, 'soyeux'), p.piece(geo.boule(12), '#F2C14A', { p: surHabit(p, 0.12, 0.43, 0.055), s: [0.045, 0.045, 0.018] }, 'metal')); }
    },
  })),
  // Béret, gilet, frange plate, accordéon, et le sourire de quelqu'un qui croit au monde
  bourvil: personne((v) => ({
    peau: '#F4C6A4', corpulence: 'ronde', taille: 2.95, coupe: acteur('candide'), cheveux: '#5B3E28', regard: 'ronds', iris: '#6E8FA8', sourcils: 'arques', sourcil: '#5B3E28', nez: 'large', joues: '#F27E78', chapeau: true, bouche: { l: 0.52, style: 'large' },
    vetements: [['pantalon', { c: v.pantalon || '#6B5038' }]],
    plus(p) {
      const ch = v.chemise || '#FBF3E0', gi = v.c || '#7D8F5A', fonce = eclat(gi, 0.72); vetir(p, 'acteurs-chemise' + ch, { c: ch, manche: 0.62, bas: 0.02, ep: 0.022, ourlet: eclat(ch, 0.93), large: 0.03 }); vetir(p, 'acteurs-gilet' + ch + gi, { c: gi, m: 'toile', manche: 0.22, bas: 0.06, ep: 0.046, col: -0.03, ouvert: (t) => 0.5 * max(0, t - 0.36), decollete: (d) => emmanchure(d, 0.36, 0.25, 0.62), ourlet: fonce, large: 0.014,
        plus(q, o) { q.paire((s) => o.poser(q.piece(relief(forme([[0, 0.035], [s * 0.15, 0.03], [s * 0.115, -0.085]]), 0.014, 0.012), ch, {}, 'tissu'), s * 0.022, o.col, 0.012)); o.trait([[0, o.H * 0.4], [0, o.H * 0.07]], 0.007, fonce); q.paire((s) => o.trait([[s * 0.16, o.H * 0.24], [s * 0.26, o.H * 0.255]], 0.011, fonce)); for (let i = 0; i < 3; i++) o.bouton(0, o.H * (0.12 + i * 0.1), 0.018, '#F2D9A0'); } });
     
      souliers(p, { c: '#6A452C', sem: '#2E2018', lacet: '#F3DFB4', bout: '#7A5236' }); chapeau(p, beret(v.beret || '#2B2E3E', v.beret2 || '#1B1D28'), null, { haut: 0.28, bascule: -0.35, x: 0.04, canal: 'beret' });
      accordeon(p, v); sourcils(p, (t, q) => [0.022 + 0.03 * max(0, q.or), -0.12]); if (v.nb) pellicule(p);
    },
  })),
};

export const ROBES = {
  chaplin: [{ id: 'vagabond', nom: 'Vagabond en tenue', c: '#2C2C35', v: {} }, { id: 'muet', nom: 'Muet, noir et blanc', c: '#9A9AA2', v: { nb: true } }, { id: 'dimanche', nom: 'Dimanche au parc', c: '#7A5236', v: { c: '#7A5236', c2: '#5C3C26', gilet: '#E3C48A', pantalon: '#6E7F94', cravate: '#B3303A', melon: '#5C3C26', ruban: '#C98A3E', fleur: '#FFFFFF', souliers: '#4A2C1C' } }],
  monroe: [{ id: 'courantdair', nom: 'Courant d’air', c: '#FFFDF6', v: {} }, { id: 'rosebonbon', nom: 'Rose à croquer', c: '#F2559B', v: { c: '#F4609F', c2: '#C9337A', dessous: '#FFE3EF', jupon: '#FFD3E6', souliers: '#F4609F', bijou: '#FFFFFF' } }, { id: 'pellicule', nom: 'Pellicule argentée', c: '#C9C9CF', v: { nb: true } }],
  hepburn: [{ id: 'petitnoir', nom: 'Petit noir, croissant', c: '#22212B', v: {} }, { id: 'griotte', nom: 'Griotte de Bruxelles', c: '#B51E36', v: { c: '#B51E36', gants: '#FBF6EA', monture: '#FBF6EA', bijou: '#FFE7A0' } }, { id: 'cineclub', nom: 'Séance de ciné-club', c: '#8E8E98', v: { nb: true } }],
  defunes: [{ id: 'patron', nom: 'Costume de patron', c: '#5B6B8C', v: {} }, { id: 'kepi', nom: 'Képi réglementaire', c: '#2A3052', v: { kepi: true, c: '#C8B48A', c2: '#A8946A', pantalon: '#B8A47A', chemise: '#F4ECD6', cravate: '#2A3052', boutons: '#E8C15A' } }, { id: 'cramoisi', nom: 'Rouge de colère', c: '#A32638', v: { c: '#A32638', c2: '#7A1828', pantalon: '#3A2A34', cravate: '#F2C14A', pochette: '#F2C14A' } }],
  brucelee: [{ id: 'eclair', nom: 'Jaune éclair', c: '#F6C71E', v: {} }, { id: 'ombre', nom: 'Ombre du dragon', c: '#25242E', v: { c: '#2A2934', c2: '#F6C71E', baton: '#8A4A22', bague: '#F6C71E' } }, { id: 'braise', nom: 'Rouge braise', c: '#D42A2A', v: { c: '#D42A2A', c2: '#FBF3E0', baton: '#26252D', bague: '#FBF3E0' } }],
  baker: [{ id: 'minuit', nom: 'Or de minuit', c: '#E2AE3C', v: {} }, { id: 'paon', nom: 'Paon de Paname', c: '#159A8C', v: { c: '#159A8C', c2: '#7FE3CE', plume: '#2F6FD0', plume2: '#7FE3CE', bijou: '#FFC93C', souliers: '#0F6E66' } }, { id: 'revue', nom: 'Revue de 1927', c: '#B9B9C0', v: { nb: true } }],
  dean: [{ id: 'rebelle', nom: 'Rouge sans cause', c: '#C9242F', v: {} }, { id: 'garage', nom: 'Bleu garage', c: '#3F6C9E', v: { c: '#4C78A8', c2: '#33557C', jean: '#2B2D3A', revers: '#5A5D70' } }, { id: 'photo', nom: 'Photo froissée', c: '#8A8A93', v: { nb: true } }],
  dietrich: [{ id: 'minuit', nom: 'Smoking minuit', c: '#232733', v: {} }, { id: 'ivoire', nom: 'Smoking ivoire', c: '#F4EEDF', v: { c: '#F1EADA', c2: '#FFFFFF', gilet: '#2A2E3C', noeud: '#2A2E3C', ruban: '#2A2E3C', chapeau: '#F1EADA', souliers: '#2A2E3C', fleur: '#D41F30' } }, { id: 'argentique', nom: 'Cabaret argentique', c: '#7E7E88', v: { nb: true } }],
  kelly: [{ id: 'glacier', nom: 'Bleu glacier', c: '#A9C9E8', v: {} }, { id: 'palais', nom: 'Jour de palais', c: '#F0E2BE', v: { diademe: true, c: '#F3E6C6', c2: '#D9B55E', sac: '#D9B55E', souliers: '#D9B55E' } }, { id: 'corniche', nom: 'Corail de corniche', c: '#F2836B', v: { c: '#F58D74', c2: '#D9604A', foulard: '#FFF1D6', bord: '#F2A81D', verre: '#5A3A2A', monture: '#7A4326', sac: '#F2A81D' } }],
  bourvil: [{ id: 'campagne', nom: 'Dimanche au village', c: '#7D8F5A', v: {} }, { id: 'bal', nom: 'Bal des pompiers', c: '#B3303A', v: { c: '#A82E38', pantalon: '#3A4666', chemise: '#C9DCF2', beret: '#2C3E72', beret2: '#1F2C54', accordeon: '#2F7F6E', soufflet: '#1E564A' } }, { id: 'cinema', nom: 'Vieux film, grand cœur', c: '#8C8C94', v: { nb: true } }],
};

// ================= la gestuelle =================
const canard = (p, t, v = 7, k = 1) => { const q = S(t * v); p.rz += 0.17 * q * k; p.dx += 0.05 * q * k; p.tz = -0.16 * q * k; p.jg = [0.25, 0, 0.75 * max(0, q) * k, 1]; p.jd = [0.25, 0, 0.75 * max(0, -q) * k, 1]; p.dy += 0.05 * bat(t * v) * k; };
const appui = (x) => vise(x, A(x) + 0.2, H(x) * 0.36, 0.22, -0.5); // la main sur le pommeau de la canne

export const CARACTERES = {
  // ---------------------------------------------------------------- Chaplin : muet, digne, trahi par ses accessoires (bruitages seulement)
  chaplin: {
    voix: { f: 330, w: 'sine', v: 'ouou', vit: 1.6, chute: 0.1 }, rythme: 5.5,
    repos(t, p, x) { const s = S(t * 1.7); p.rz = 0.05 * s; p.dx = 0.04 * s; p.tz = -0.09 * s; p.jg = [0.16, 0, 0.12 * max(0, s), 1]; p.jd = [0.16, 0, 0.12 * max(0, -s), 1]; p.d = appui(x); p.g = hanche(x); p.or = t % 3.6 > 2.9 ? S(t * 24) : 0; p.gx = 0.8 * S(t * 0.6); p.gy = 0.15; p.e = 1 + 0.012 * S(t * 3.4); },
    pense(t, p, x) { const q = floor(t / 1.1) % 4; p.g = menton(x); p.d = appui(x); p.tz = [0.2, 0.2, -0.16, 0][q]; p.tx = -0.1; p.gx = [0.9, 0.9, -0.9, 0][q]; p.gy = 0.7; p.or = q === 1 ? S(t * 22) : 0; p.yeux = q === 3 ? 'malin' : 'ouvert'; p.jd = [0.3, 0, 0.18 * bat(t * 5), 1]; x.une('t' + floor(t / 1.1), q === 3, () => x.dire('tapote')); },
    repondu(t, p, x) { p.yeux = 'joie'; p.d = devant(x, 0.5, 0.75, 0.2, -0.4); p.qu = -t * 9; p.g = hanche(x); p.tx = -0.1; p.e = 1.03 + 0.02 * bat(t * 3); p.jg = [0.25, 0, 0.4 * max(0, S(t * 3)), 1]; p.jd = [0.25, 0, 0.4 * max(0, -S(t * 3)), 1]; p.or = 0.6 * S(t * 6); },
    joie(t, p, x) { // il part en canard, la canne en moulinet, claque des talons en l'air, puis salue du melon
      const T = t % 3.6; p.yeux = 'joie'; p.bouche = 'rire'; p.or = S(t * 14);
      if (T < 1.7) { const a = T / 1.7; p.dx = 0.3 * S(a * TAU); p.ry = 0.95 * C(a * TAU) * (a < 0.06 ? a / 0.06 : 1); canard(p, T, 11); p.d = devant(x, 0.55, 0.85, 0.15, -0.3); p.qu = -T * 14; p.g = [0.95, 0.5, 0.1, 1.05]; }
      else if (T < 2.6) { const k = (T - 1.7) / 0.9, j = S(k * PI), c = k > 0.3 && k < 0.7 ? bat((k - 0.3) * 24) * 0.12 : 0; p.dy = 0.62 * saut(k); p.rz = -0.42 * j; p.jg = [-0.35 * j + c, 0.5 * j, 0.1, 1]; p.jd = [1.05 * j - c, -0.7 * j, 0.1, 1]; p.g = enLair(x, 0.4); p.d = [1.7, 0.2, 0.2, 1.1]; p.qu = -1.1 * j; }
      else { const k = cloche((T - 2.6) / 1.0, 0.25, 0.75); p.ai = 1.25 * k; p.g = va(hanche(x), auChapeau(x, 0.2, 1.24), k); p.d = appui(x); p.pz = 0.2 * k; p.tx = 0.12 * k; p.jd = [0.35, 0, -0.35 * k, 1]; }
      const n = floor(t / 3.6); x.une('s' + n, t > 0.05, () => x.dire('sifflote')); [2.05, 2.25].forEach((c) => x.une('k' + n + c, T > c, () => { x.dire('clac'); x.emettre('eclat', 4, { x: 0.35, y: 0.55, large: 0.2 }); })); x.une('h' + n, T > 2.75, () => { x.dire('pop'); x.emettre('etoile', 6, { y: x.hauteur + 0.2, large: 0.5 }); });
    },
    peine(t, p, x) { // il tourne le dos, s'éloigne sur la route, hausse les épaules… et repart d'un petit bond
      const f = doux((t - 3.3) / 0.6), k = doux((t - 0.3) / 0.7) * (1 - f), b = (t - 2.5) / 0.45; p.ry = PI * 0.94 * k; p.yeux = 'triste'; p.bouche = t < 0.4 ? 'oh' : 'triste'; p.tx = 0.3 * k; p.e = 1 - 0.07 * k; p.pz = 0.1 * k; p.d = appui(x); p.g = va(hanche(x), [0.2, 0.15, 0, 1], k);
      if (t > 1 && t < 2.5) { canard(p, t - 1, 4.4, 0.7); p.ty = 0.3 * S((t - 1) * 2); } if (t >= 2.5) { p.tx = 0; p.ty = 0.75; p.e = 1.04; p.yeux = 'ouvert'; p.bouche = 'repos'; p.dy = 0.3 * saut(b); p.jd = [0.9 * S(min(1, max(0, b)) * PI), -0.6, 0, 1]; p.qu = -TAU * doux(b); p.or = S(t * 18) * (t < 3.2 ? 1 : 0); } if (t > 3.3) { p.ty = 0.75 * (1 - f); p.tz = 0.14 * f; p.tx = 0.1 * f; p.yeux = 'triste'; p.bouche = 'repos'; p.or = t % 2.4 > 1.8 ? S(t * 20) : 0; p.jd = [0.16, 0, 0, 1]; }
      x.une('f', t > 0.35, () => x.dire('soupir')); x.une('l', t > 0.9, () => x.emettre('larme', 2)); x.une('b', t > 2.52, () => x.dire('clac'));
    },
    gestes: {
      tic: [3.4, (k, p, x, s) => { // il s'appuie, l'air important. La canne n'était pas d'accord.
        const a = doux(k / 0.25), g = doux((k - 0.36) / 0.07), r = doux((k - 0.56) / 0.12), c = g * (1 - r); p.rz = -0.16 * a * (1 - g) - 0.62 * c; p.dx = 0.05 * a; p.tz = 0.1 * a - 0.2 * c; p.d = va(appui(x), [0.75, 0.2, 0.2, 1.25], c); p.qu = 0.12 * a - 1.05 * c; p.g = va(hanche(x), [2.0 + 0.5 * S(s * 26), 0.4, 0.2, 1.1], c); p.jg = [0.16 + 0.75 * c, 0, 0, 1]; p.o = c > 0.3 ? 1.3 : 1; p.bouche = c > 0.3 ? 'oh' : 'repos'; p.yeux = !g ? 'malin' : r > 0.9 ? 'mi' : 'ouvert';
        if (k > 0.7) { const e = cloche((k - 0.7) / 0.3); p.ai = 0.8 * e; p.g = va(hanche(x), auChapeau(x, 0.12, 1.24), e); p.tx = 0.1 * e; p.or = S(s * 20) * e; } x.une('g', k > 0.37, () => { x.dire('toupie'); x.emettre('hop', 1, { y: x.hauteur }); }); x.une('c', k > 0.6, () => x.dire('clac')); x.une('p', k > 0.75, () => x.dire('pop')); }],
      bis: [2.8, (k, p, x, s) => { // le chapeau a le hoquet
        const q = [0.14, 0.34, 0.54].findIndex((c) => k > c && k < c + 0.14), j = q < 0 ? 0 : saut((k - [0.14, 0.34, 0.54][q]) / 0.14); p.ai = 0.95 * j * (1 + q * 0.3); p.gy = 1; p.gx = 0; p.tx = -0.12; p.o = 1 + 0.35 * j; p.dy = 0.05 * j; p.bouche = j > 0.2 ? 'oh' : 'plat'; p.d = appui(x); if (k > 0.72) { const e = cloche((k - 0.72) / 0.28, 0.3, 0.7); p.g = va(hanche(x), auChapeau(x, -0.02), e); p.e = 1 - 0.05 * e; p.yeux = 'mi'; p.or = S(s * 22) * e; } [0.15, 0.35, 0.55].forEach((c) => x.une('h' + c, k > c, () => { x.dire('boing', 0.6 + c); x.emettre('hop', 1, { y: x.hauteur + 0.2 }); })); x.une('t', k > 0.8, () => x.dire('tapote')); }],
      salut: [2.2, (k, p, x) => { const e = cloche(k, 0.22, 0.72); p.ai = 1.15 * e; p.g = va(hanche(x), auChapeau(x, 0.17, 1.24), e); p.d = appui(x); p.pz = 0.16 * e; p.tx = 0.1 * e; p.tz = 0.12 * e; p.yeux = e > 0.5 ? 'joie' : 'ouvert'; p.jd = [0.3, 0, -0.4 * e, 1]; x.une('p', k > 0.2, () => { x.dire('pop'); x.emettre('etoile', 3, { y: x.hauteur + 0.15, large: 0.3 }); }); }],
    },
  },
  // ---------------------------------------------------------------- Monroe : ondule, éclate de rire, le vent fait le reste
  monroe: {
    voix: { f: 330, w: 'sine', v: 'ouaou', vit: 0.95, vib: 0.05, chute: 0.25 }, rythme: 5.5,
    repos(t, p, x) { const s = S(t * 1.25); p.rz = 0.055 * s; p.px = -0.09 * s; p.dx = 0.035 * s; p.tz = 0.13 * S(t * 1.25 + 0.7); p.to = 0.1 * S(t * 1.25); p.g = hanche(x); p.d = [0.42 + 0.06 * s, 0.75, 0.1, 1]; p.ai = 0.09 + 0.07 * S(t * 2.1); p.jd = [0.06, -0.12, 0.14 * max(0, s), 1]; p.gx = 0.5 * S(t * 0.5); p.gy = 0.2; p.e = 1 + 0.012 * S(t * 2.5); },
    pense(t, p, x) { p.d = joue(x, 0.4, -0.1); p.g = coeurMain(x); p.gx = 0.8 * S(t * 0.7); p.gy = 0.9; p.tz = 0.2; p.tx = -0.1; p.ai = 0.1; p.yeux = t % 3.4 > 2.6 ? 'mi' : 'ouvert'; p.bouche = t % 3.4 > 2.6 ? 'oh' : 'repos'; p.to = 0.12 * S(t); x.une('e' + floor(t / 3.4), t % 3.4 > 2.6, () => x.emettre('eclat', 2, { y: x.hauteur, large: 0.4 })); },
    repondu(t, p, x) { p.yeux = t % 2.6 > 1.9 ? 'mi' : 'joie'; p.bouche = 'rire'; p.g = hanche(x); p.d = enLair(x, 0.5 * S(t * 4), 1.62, 0.3, 0.42); p.px = 0.12 * S(t * 2.4); p.rz = -0.06 * S(t * 2.4); p.tz = -0.16 * S(t * 2.4 + 0.4); p.ai = 0.2 + 0.1 * S(t * 3); },
    joie(t, p, x) { // la bouche d'aération : la robe s'envole, les deux mains devant, et ce rire
      const T = t % 3.5, k = cloche(T / 3.5, 0.12, 0.8), tr = 1 + 0.08 * S(t * 17); p.ai = k * tr; p.yeux = T > 0.5 ? 'joie' : 'ouvert'; p.o = 1.2; p.bouche = T < 0.45 ? 'oh' : 'rire'; const m = (d) => vise(x, 0.07 + d, H(x) * 0.12, ventre(x) + 0.24, -0.9); p.g = va(hanche(x), m(0.02 * S(t * 11)), k); p.d = va([0.42, 0.75, 0.1, 1], m(0.02 * S(t * 11 + 1)), k);
      p.pz = 0.13 * k; p.rz = 0.12 * S(T * 3.2) * k; p.tz = -0.2 * S(T * 3.2) * k; p.tx = -0.22 * k + 0.06 * S(t * 15) * k; p.jg = [-0.08 * k, 0.35 * k, 0.1 * k, 1]; p.jd = [-0.08 * k, 0.35 * k, 0.1 * k, 1]; p.dy = 0.05 * bat(t * 6.4) * k; p.ry = 0.35 * S(T * 1.6) * k;
      const n = floor(t / 3.5); x.une('v' + n, t > 0.03, () => { x.dire('inspire'); x.dire('froufrou'); }); x.une('r' + n, T > 0.5, () => x.dire('rire')); [0.1, 0.5, 0.9, 1.4, 1.9, 2.4].forEach((c, i) => x.une('p' + n + i, T > c, () => x.emettre(i % 2 ? 'etoile' : 'coeur', 3, { y: 0.35, large: 0.6 })));
    },
    peine(t, p, x) { // évanouissement de grande production, avec un œil ouvert pour vérifier l'effet
      const k = doux((t - 0.35) / 0.8), r = doux((t - 2.3) / 0.5); p.bouche = t < 0.5 ? 'oh' : r > 0.5 ? 'repos' : 'triste'; p.yeux = t < 0.6 ? 'ouvert' : r > 0.5 ? 'malin' : t < 2.1 ? 'ferme' : 'mi'; p.d = va(p.d, vise(x, 0.24, x.c.pivot + x.T.H * 0.66, 0.6, -1), k * (1 - r)); p.g = va(hanche(x), [1.25, 0.3, -0.2, 1.05], k * (1 - r)); p.px = 0.34 * k * (1 - 0.8 * r) + 0.02 * S(t * 3); p.rz = -0.14 * k * (1 - r); p.tx = -0.3 * k * (1 - r); p.tz = -0.24 * k + 0.4 * r; p.jd = [0.1, -0.3 * k, 0.1, 1]; p.ai = 0.06; p.e = 1 - 0.04 * k; if (r > 0.5) p.g = joue(x, 0.4, -0.1);
      x.une('o', t > 0.3, () => x.dire('oh')); x.une('s', t > 1.1, () => x.dire('soupir')); x.une('l', t > 1.2, () => x.emettre('larme', 2)); x.une('b', t > 2.75, () => { x.dire('bisou'); x.emettre('coeur', 2, { y: x.hauteur * 0.75 }); });
    },
    gestes: {
      tic: [3.2, (k, p, x, s) => { const e = cloche(k, 0.14, 0.74); p.ai = max(0.08, e * (0.72 + 0.1 * S(s * 14))); const m = vise(x, 0.08, H(x) * 0.14, ventre(x) + 0.24, -0.9); p.g = va(hanche(x), m, e); p.d = va([0.42, 0.75, 0.1, 1], m, doux((k - 0.08) / 0.1) * (1 - doux((k - 0.7) / 0.2))); p.pz = 0.12 * e; p.tz = 0.2 * S(s * 3) * e; p.jg = [-0.06, 0.3 * e, 0, 1]; p.jd = [-0.06, 0.3 * e, 0, 1]; p.o = 1 + 0.25 * e; p.yeux = k > 0.4 && k < 0.85 ? 'joie' : 'ouvert'; p.bouche = k < 0.4 ? 'oh' : 'rire'; x.une('f', k > 0.06, () => { x.dire('froufrou'); x.emettre('fumee', 4, { y: 0.1, large: 0.4 }); }); x.une('r', k > 0.4, () => x.dire('rire')); }], // Oh ! Une bouche d'aération.
      bis: [2.4, (k, p, x) => { const a = doux(k / 0.25), b = doux((k - 0.4) / 0.2), f = 1 - doux((k - 0.82) / 0.18); p.d = va(p.d, va(bouche(x, -0.05), devant(x, 0.5, 1.15, 0.5, -0.3), b), a * f); p.yeux = k > 0.36 && k < 0.6 ? 'ferme' : 'mi'; p.bouche = k > 0.2 && k < 0.6 ? 'oh' : 'rire'; p.b = 0.8; p.tz = 0.16 * a * f; p.pz = 0.12 * b * f; p.g = hanche(x); x.une('b', k > 0.42, () => { x.dire('bisou'); x.emettre('coeur', 7, { y: x.hauteur * 0.72, z: 0.6, large: 0.25 }); }); }], // un baiser pour le fond de la salle
      salut: [2, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, enLair(x, 0.8 * S(s * 9), 1.68, 0.36, 0.42), e); p.g = hanche(x); p.px = -0.14 * e; p.tz = 0.2 * e; p.yeux = 'joie'; p.bouche = 'rire'; p.ai = 0.2 * e; x.une('c', k > 0.12, () => x.dire('cri', 'content')); }],
    },
  },
  // ---------------------------------------------------------------- Hepburn : port de danseuse, croissant compris
  hepburn: {
    voix: { f: 300, w: 'triangle', v: 'eaoe', vit: 0.95, vib: 0.02, chute: 0.08 }, rythme: 6,
    repos(t, p, x) { const s = S(t * 0.9); p.rz = 0.022 * s; p.tz = 0.12 * S(t * 0.6); p.ty = 0.28 * S(t * 0.4); p.gx = 0.8 * S(t * 0.4); p.gy = 0.4; p.e = 1.02 + 0.008 * S(t * 2); p.g = hanche(x); p.d = devant(x, 0.44, 0.72, 0.24, -1.1); p.jd = [0.02, 0, 0.07 * max(0, s), 1]; },
    pense(t, p, x) { const c = cloche((t % 3) / 3, 0.2, 0.55); p.d = va(devant(x, 0.4, 0.8, 0.3, -1), bouche(x, -0.12, 0.6, 0.1), c); p.g = vise(x, 0.1, H(x) * 0.62, ventre(x) + 0.2, -1.9); p.tz = 0.14; p.ty = 0.25 * (1 - c); p.gx = 0.8 * (1 - c); p.gy = 0.8 * (1 - c); p.yeux = c > 0.8 ? 'ferme' : 'ouvert'; p.bouche = c > 0.6 ? 'oh' : t % 3 > 1.9 && t % 3 < 2.7 && S(t * 16) > 0 ? 'parle' : 'repos'; p.b = 0.75; x.une('m' + floor(t / 3), t % 3 > 1.7, () => { x.dire('croustille'); x.emettre('sucre', 3, { y: x.hauteur * 0.66, z: 0.5, large: 0.15 }); }); },
    repondu(t, p, x) { p.yeux = t % 3 > 2.2 ? 'joie' : 'ouvert'; p.d = devant(x, 0.52, 1.0 + 0.04 * S(t * 2.4), 0.24, -0.8); p.g = hanche(x); p.tz = 0.13 * S(t * 1.4); p.e = 1.03; p.tx = -0.08; p.rz = 0.03 * S(t * 1.4); },
    joie(t, p, x) { // révérence de ballerine, pirouette, et le croissant retombe pile au bon endroit
      const T = t % 3.6; p.bouche = 'rire'; p.yeux = 'joie'; const rond = [2.35, -1.3, 0.25, 1.2], seconde = [1.35, -0.45, 0.15, 1.15];
      if (T < 0.7) { const k = doux(T / 0.6); p.g = va(hanche(x), seconde, k); p.d = va(devant(x, 0.44, 0.72, 0.24, -1.1), seconde, k); p.e = 1 - 0.07 * S(k * PI); p.tx = -0.06; }
      else if (T < 2.4) { const k = (T - 0.7) / 1.7; p.ry = TAU * 2 * doux(k); p.dy = 0.09 * S(min(1, k * 1.2) * PI); p.g = rond; p.d = rond; p.e = 1.06; p.tz = 0.05; p.yeux = 'ferme'; p.jd = [0.05, -0.3, 0.1, 1]; }
      else { const k = cloche((T - 2.4) / 1.2, 0.25, 0.75); p.e = 1 - 0.1 * k; p.pz = 0.2 * k; p.tx = 0.2 * k; p.tz = 0.1 * k; p.g = va(seconde, [1.1, -0.4, -0.35, 1.15], k); p.d = va(seconde, devant(x, 0.36, 0.9, 0.36, -1), k); }
      const n = floor(t / 3.6); x.une('t' + n, T > 0.75, () => x.dire('froufrou')); x.une('e' + n, T > 1.2, () => x.emettre('eclat', 8, { y: x.hauteur * 0.9, large: 0.8 })); x.une('b' + n, T > 2.5, () => { x.dire('cri', 'content'); x.emettre('etoile', 9, { y: x.hauteur * 1.05, large: 0.8 }); });
    },
    peine(t, p, x) { // les lunettes tombent toutes seules : personne ne verra rien
      const k = doux((t - 0.6) / 0.5); p.ai = t > 0.6 ? 1 : 0; p.d = va(devant(x, 0.44, 0.72, 0.24, -1.1), [0.55, 0.3, 0.15, 1.05], k); p.g = va(hanche(x), joue(x, 0.5, -0.12), doux((t - 1.1) / 0.4)); p.yeux = 'triste'; p.bouche = t < 0.55 ? 'oh' : 'triste'; p.tx = 0.24 * k; p.tz = 0.14 * k; p.ty = -0.2 * k; p.e = 1 - 0.03 * k; p.rz = 0.015 * S(t * 2.2);
      x.une('c', t > 0.62, () => x.dire('clac')); x.une('s', t > 1.3, () => x.dire('soupir')); x.une('l', t > 1.5, () => x.emettre('larme', 2)); x.une('m', t > 2.4, () => { x.dire('croustille'); x.emettre('sucre', 2, { x: 0.4, y: x.hauteur * 0.4 }); });
    },
    gestes: {
      tic: [3.2, (k, p, x) => { const e = cloche(k, 0.12, 0.82), m = cloche((k - 0.3) / 0.4, 0.2, 0.7); p.ai = e; p.ry = 0.5 * e; p.ty = -0.25 * e; p.pz = 0.14 * e; p.tz = 0.1 * e; p.d = va(devant(x, 0.4, 0.8, 0.3, -1), bouche(x, -0.12, 0.6, 0.1), m); p.g = va(hanche(x), joue(x, 0.85, 0.12), cloche(k, 0.1, 0.24)); p.bouche = m > 0.7 ? 'oh' : 'repos'; p.b = 0.75; x.une('c', k > 0.1, () => x.dire('clic')); x.une('m', k > 0.5, () => { x.dire('croustille'); x.emettre('sucre', 4, { y: x.hauteur * 0.62, z: 0.5, large: 0.15 }); }); x.une('e', k > 0.62, () => x.emettre('eclat', 3, { y: x.hauteur * 0.8, large: 0.5 })); }], // petit-déjeuner devant la vitrine
      bis: [2.6, (k, p, x) => { const e = cloche(k, 0.2, 0.8); p.ry = TAU * doux((k - 0.2) / 0.5); p.e = 1 + 0.05 * e; p.dy = 0.06 * e; p.g = va(hanche(x), [2.4, -1.35, 0.25, 1.2], e); p.d = va(devant(x, 0.44, 0.72, 0.24, -1.1), [1.35, -0.4, 0.15, 1.15], e); p.yeux = e > 0.6 ? 'ferme' : 'ouvert'; x.une('f', k > 0.22, () => x.dire('froufrou')); x.une('e', k > 0.7, () => x.emettre('eclat', 5, { y: x.hauteur, large: 0.5 })); }],
      salut: [2, (k, p, x, s) => { const e = cloche(k); p.g = va(hanche(x), vise(x, x.w * 0.9, x.c.pivot + 0.12, 0.42, -0.7), e); p.g[0] += 0.07 * S(s * 16) * e; p.tz = -0.18 * e; p.tx = 0.08 * e; p.yeux = 'joie'; x.une('c', k > 0.15, () => x.dire('cri', 'appel')); }],
    },
  },
  // ---------------------------------------------------------------- De Funès : une cocotte-minute avec des sourcils
  defunes: {
    voix: { f: 235, w: 'sawtooth', v: 'iaeia', vit: 2.1, nez: true, chute: -0.2 }, rythme: 3.8,
    repos(t, p, x) { const c = t % 4.6, r = c > 3.4; p.g = hanche(x); p.d = hanche(x); p.jd = [0.08, 0, 0.35 * max(0, S(t * 11)), 1]; p.ty = [0, 0.5, -0.45, 0][floor(t / 1.15) % 4]; p.gx = p.ty * 1.7; p.gy = 0; p.tx = 0.05; p.rz = 0.025 * S(t * 3); p.e = 1 + 0.015 * S(t * 7); p.or = r ? 1 : 0.12; p.yeux = r ? 'malin' : 'ouvert'; p.bouche = r ? 'plat' : 'repos'; },
    pense(t, p, x) { const q = floor(t / 0.75) % 4, e = 0.08 * S(t * 20); p.or = 0.7; p.dx = 0.12 * S(t * 2.6); p.ry = 0.55 * C(t * 2.6); p.jg = [0.05, 0, 0.6 * max(0, S(t * 9)), 1]; p.jd = [0.05, 0, 0.6 * max(0, -S(t * 9)), 1]; p.g = q < 2 ? menton(x) : [0.3, 0.8, -0.25, 1]; p.d = q % 2 ? vise(x, 0.35 + e, x.c.pivot + 0.25, 0.5, -0.8) : [0.3, 0.8, -0.25, 1]; p.gx = S(t * 2.6); p.gy = 0.4; p.yeux = q === 3 ? 'malin' : 'mi'; p.bouche = S(t * 17) > 0.2 ? 'parle' : 'plat'; x.une('g' + floor(t / 2.2), t > 0.5, () => x.dire('grommelle')); },
    repondu(t, p, x) { const m = 0.05 * S(t * 15); p.g = vise(x, 0.03 + m, H(x) * 0.62, ventre(x) + 0.2, -1.6); p.d = vise(x, 0.03 - m, H(x) * 0.62, ventre(x) + 0.2, -1.6); p.yeux = 'malin'; p.bouche = 'rire'; p.b = 0.8; p.pz = 0.12; p.or = 1; p.e = 0.97 + 0.02 * S(t * 15); p.tz = 0.1 * S(t * 3); },
    joie(t, p, x) { // la danse : bras en l'air, genoux qui montent, un tour, et recommencer
      const T = t % 3.4, q = S(T * 9.2), t2 = doux((T - 1.6) / 0.6); p.yeux = T > 2.5 ? 'malin' : 'joie'; p.bouche = 'rire'; p.or = 1; p.dy = 0.13 * bat(T * 9.2); p.jg = [0.15, -0.7 * max(0, q), 0.95 * max(0, q), 1]; p.jd = [0.15, -0.7 * max(0, -q), 0.95 * max(0, -q), 1]; p.ry = 0.25 * S(T * 4.6) + TAU * t2; p.rz = 0.1 * S(T * 4.6); p.tz = -0.18 * S(T * 4.6); p.g = enLair(x, 0.7 * q, 1.22, 0.7); p.d = enLair(x, -0.7 * q, 1.22, 0.7);
      if (T > 2.6) { const m = 0.05 * S(t * 18); p.g = vise(x, 0.02 + m, H(x) * 0.65, ventre(x) + 0.22, -1.6); p.d = vise(x, 0.02 - m, H(x) * 0.65, ventre(x) + 0.22, -1.6); p.jg = p.jd = [0.05, 0, 0, 1]; p.dy = 0; p.pz = 0.16; } const n = floor(t / 3.4); x.une('r' + n, t > 0.05, () => x.dire('cri', 'rire')); [0.35, 1.05, 1.75].forEach((c) => x.une('c' + n + c, T > c, () => { x.dire('castagnette'); x.emettre('confetti', 5, { y: x.hauteur, large: 0.6 }); }));
    },
    peine(t, p, x) { // il se retient… se retient… et explose
      const m = min(1, t / 1.3), b = t > 1.35, s = S(t * 27); if (!b) { p.yeux = 'fache'; p.bouche = 'grimace'; p.or = m; p.e = 1 + 0.1 * m; p.to = 0.05 * S(t * 34) * m; p.tz = 0.05 * S(t * 41) * m; p.g = vise(x, 0.42, H(x) * 0.3, 0.2, -0.8); p.d = vise(x, 0.42, H(x) * 0.3, 0.2, -0.8); p.o = 1 + 0.2 * m; }
      else if (t < 2.6) { p.yeux = t < 1.7 ? 'croix' : 'fache'; p.bouche = 'rire'; p.b = 1.35; p.or = 1; p.dy = 0.26 * bat(t * 10); p.jg = [0.2, -0.5 * max(0, s), 0.7 * max(0, s), 1]; p.jd = [0.2, -0.5 * max(0, -s), 0.7 * max(0, -s), 1]; p.g = enLair(x, s, 1.2, 0.6, 0.45); p.d = enLair(x, -s, 1.2, 0.6, 0.45); p.tz = 0.12 * S(t * 19); p.ry = 0.3 * S(t * 7); }
      else { const k = doux((t - 2.6) / 0.4); p.e = 1 - 0.12 * k + 0.03 * S(t * 8); p.pz = 0.08 * k; p.tx = 0.08 * k + 0.05 * S(t * 8); p.yeux = 'mi'; p.bouche = S(t * 8) > 0 ? 'langue' : 'oh'; p.g = [0.2, 0.2, 0.15, 1.05]; p.d = [0.2, 0.2, 0.15, 1.05]; p.or = 0; }
      x.une('g', t > 0.25, () => x.dire('grogne')); x.une('f', t > 0.7, () => x.emettre('fumee', 4, { y: x.hauteur, large: 0.5 })); x.une('b', b, () => { x.dire('boum'); x.dire('cri', 'surpris'); x.emettre('fumee', 9, { y: x.hauteur, large: 0.6 }); x.emettre('eclair', 5, { y: x.hauteur, large: 0.7 }); }); x.une('h', t > 2.7, () => x.dire('halete'));
    },
    gestes: {
      tic: [2.8, (k, p, x, s) => { // Ma question ! Ma question à moi !
        const e = cloche(k, 0.1, 0.86), q = S(s * 24), d = floor(s * 4.5) % 2; p.jg = [0.12, -0.6 * max(0, q) * e, 0.7 * max(0, q) * e, 1]; p.jd = [0.12, -0.6 * max(0, -q) * e, 0.7 * max(0, -q) * e, 1]; p.dy = 0.07 * bat(s * 24) * e; p.g = va(hanche(x), d ? coeurMain(x) : devant(x, 0.2, 0.95, 0.42, -0.7), e); p.d = va(hanche(x), d ? devant(x, 0.2, 0.95, 0.42, -0.7) : coeurMain(x), e); p.yeux = 'fache'; p.bouche = S(s * 19) > 0 ? 'parle' : 'grimace'; p.b = 1.2; p.or = 1; p.tz = 0.13 * S(s * 14) * e; p.pz = 0.1 * e; x.une('c', k > 0.08, () => x.dire('cri', 'surpris')); x.une('p', k > 0.45, () => x.dire('parle', 5)); [0.2, 0.5, 0.75].forEach((c) => x.une('f' + c, k > c, () => x.emettre('fumee', 2, { y: x.hauteur, large: 0.4 }))); }],
      bis: [2.8, (k, p, x) => { // je t'ai à l'œil. Là. Là. Et toi aussi.
        const a = cloche(k, 0.12, 0.88), q = floor(k * 5) % 2, o = vise(x, 0.2, x.c.pivot + x.T.H * 0.4, 0.66, -0.8), v = devant(x, 0.1, 1.05, 0.62, -0.4); p.d = va(hanche(x), q ? v : o, a); p.g = [0.3, 0.8, -0.25, 1]; p.pz = (q ? 0.22 : 0.06) * a; p.tx = 0.08; p.ty = q ? [0.4, -0.4][floor(k * 2.4) % 2] * a : 0; p.yeux = q ? 'malin' : 'ouvert'; p.o = q ? 1 : 1.25; p.or = q; p.bouche = 'plat'; [0.12, 0.42, 0.8].forEach((c) => x.une('c' + c, k > c, () => x.dire('clic'))); }],
      salut: [2.2, (k, p, x, s) => { const e = cloche(k, 0.15, 0.8), m = 0.05 * S(s * 16); p.pz = 0.3 * e + 0.05 * S(s * 9) * e; p.g = va(hanche(x), vise(x, 0.03 + m, H(x) * 0.6, ventre(x) + 0.22, -1.6), e); p.d = va(hanche(x), vise(x, 0.03 - m, H(x) * 0.6, ventre(x) + 0.22, -1.6), e); p.ai = 0.8 * e; p.yeux = 'joie'; p.bouche = 'rire'; p.or = 1; p.tz = 0.16 * S(s * 5) * e; x.une('r', k > 0.12, () => x.dire('cri', 'appel')); }], // courbettes au client important
    },
  },
  // ---------------------------------------------------------------- Bruce Lee : immobile, puis déjà revenu à sa place
  brucelee: {
    voix: { f: 255, w: 'square', v: 'ouaou', vit: 1.5, chute: 0.3 }, rythme: 4.6,
    repos(t, p, x) { const b = bat(t * 4.6); p.dy = 0.045 * b; p.ry = 0.42; p.ty = -0.32; p.dx = 0.05 * S(t * 2.3); p.g = devant(x, 0.24 + 0.03 * S(t * 4.6), 0.92, 0.42, -0.9); p.d = devant(x, 0.4, 0.55, 0.22, -1.1); p.jg = [0.3, 0, 0.2, 1]; p.jd = [0.3, 0, -0.25, 1]; p.e = 1 - 0.02 * b; p.yeux = t % 4 > 3.3 ? 'mi' : 'ouvert'; p.gx = 0.1; p.gy = 0; p.pz = 0.04; },
    pense(t, p, x) { const s = S(t * 1.2), c = C(t * 1.2); p.yeux = 'ferme'; p.g = devant(x, 0.3 + 0.14 * s, 0.8 + 0.25 * c, 0.4, -0.7); p.d = devant(x, 0.3 - 0.14 * s, 0.8 - 0.25 * c, 0.4, -0.7); p.px = 0.12 * s; p.rz = -0.05 * s; p.tz = -0.08 * s; p.tx = 0.05; p.jg = [0.35, 0, 0, 1]; p.jd = [0.35, 0, 0, 1]; p.e = 0.97 + 0.02 * c; x.une('b' + floor(t / 2), t > 0.6, () => x.emettre('goutte', 2, { y: x.hauteur * 0.6, large: 0.6 })); }, // sois comme l'eau
    repondu(t, p, x) { p.g = [0.35, 0.95, -0.25, 1]; p.d = devant(x, 0.42, 0.75, 0.25, -0.9); p.qu = t * 13; p.yeux = 'ouvert'; p.tx = -0.06; p.e = 1.03 + 0.01 * S(t * 2); p.jg = [0.3, 0, 0, 1]; p.jd = [0.3, 0, 0, 1]; },
    joie(t, p, x) { // droite, gauche, coup de pied sauté, et la pose. Le tout avant la fin de la musique
      const T = t % 3.4; p.jg = [0.35, 0, 0.1, 1]; p.jd = [0.35, 0, -0.2, 1]; p.yeux = 'fache'; p.bouche = 'oh';
      if (T < 1.15) { const q = floor(T / 0.23), k = 1 - ((T / 0.23) % 1) ** 2, g = q % 2; const loin = (h) => devant(x, 0.12, h, 0.95, -0.12), pres = devant(x, 0.36, 0.6, 0.2, -1.5); p.g = g ? va(pres, loin(1.0), k) : pres; p.d = g ? pres : va(pres, loin(0.8), k); p.to = (g ? -0.4 : 0.4) * k; p.pz = 0.16 * k; p.dx = 0.04 * (g ? 1 : -1); p.qu = g ? 0 : 1.4 * k; x.une('p' + floor(t / 3.4) + q, true, () => { x.dire('clac'); x.emettre('eclat', 3, { z: 1, y: x.hauteur * (g ? 0.6 : 0.5), large: 0.15 }); }); }
      else if (T < 2.2) { const k = (T - 1.15) / 1.05, j = S(k * PI); p.dy = 0.75 * saut(k); p.ry = TAU * doux(k * 1.1); p.rz = 0.35 * j; p.jd = [1.45 * doux(k * 3) * (1 - doux((k - 0.75) / 0.2)) + 0.3, 0, 0.1, 1.25]; p.jg = [-0.2, -1.1 * j, 0.2, 0.9]; p.g = [1.7, -0.3, 0.2, 1.15]; p.d = [0.7, -1.2, 0.4, 1]; p.qu = T * 20; }
      else { const k = doux((T - 2.2) / 0.12); p.e = 1 - 0.08 * k; p.jg = [0.6 * k, 0, 0, 1]; p.jd = [0.6 * k, 0, 0, 1]; p.g = devant(x, 0.16, 1.02, 0.85, -0.2); p.d = enLair(x, 0, 1.3, 0.35, 0.05); p.qu = 0.8; p.ry = 0.3; p.ty = -0.25; p.yeux = 'mi'; p.bouche = T > 2.9 ? 'repos' : 'oh'; p.g[0] += 0.02 * S(t * 40) * (T < 2.8 ? 1 : 0); }
      const n = floor(t / 3.4); x.une('w' + n, t > 0.02, () => x.dire('cri', 'content')); x.une('k' + n, T > 1.3, () => { x.dire('ouhou'); x.dire('toupie'); }); x.une('g' + n, T > 2.24, () => { x.dire('gong'); x.emettre('etoile', 8, { y: x.hauteur * 0.6, large: 0.9 }); });
    },
    peine(t, p, x) { // le nunchaku revient. Vite. Trop vite. Puis la philosophie reprend le dessus
      p.jg = [0.3, 0, 0, 1]; p.jd = [0.3, 0, 0, 1]; const r = doux((t - 2.1) / 0.4); if (t < 0.6) { p.d = enLair(x, 0, 1.25, 0.4, 0.4); p.qu = t * 24; p.yeux = 'malin'; p.g = [0.35, 0.95, -0.25, 1]; } else if (t < 2.1) { const k = t - 0.6; p.d = vise(x, 0.42, x.c.pivot + 0.5, 0.42, -0.9); p.qu = 0.9; p.yeux = 'croix'; p.bouche = 'langue'; p.tz = 0.35 * C(k * 9) * Math.exp(-k * 1.4); p.rz = 0.13 * S(k * 5); p.dx = 0.07 * S(k * 5); p.g = va([0.35, 0.95, -0.25, 1], vise(x, 0.3, x.c.pivot + x.T.H * 0.8, 0.4, -0.8), doux(k / 0.4)); }
      else { p.g = va(vise(x, 0.3, x.c.pivot + x.T.H * 0.8, 0.4, -0.8), devant(x, 0.02, 0.72, 0.24, -1.5), r); p.d = va(vise(x, 0.42, x.c.pivot + 0.5, 0.42, -0.9), devant(x, 0.04, 0.68, 0.26, -1.5), r); p.pz = 0.32 * r; p.tx = 0.22 * r; p.yeux = 'ferme'; p.bouche = 'plat'; }
      x.une('t', t > 0.02, () => x.dire('toupie')); x.une('b', t > 0.6, () => { x.dire('boing', 0.7); x.emettre('etoile', 6, { y: x.hauteur, large: 0.5 }); x.emettre('hop', 1, { y: x.hauteur + 0.1 }); }); x.une('o', t > 0.75, () => x.dire('oh')); x.une('g', t > 2.4, () => x.dire('gong'));
    },
    gestes: {
      tic: [2.8, (k, p, x, s) => { // moulinet, sous le bras, et plus rien ne bouge
        const e = cloche(k, 0.08, 0.66), q = floor(s / 0.42) % 3; p.ry = 0.42 - 0.3 * e; p.d = va(p.d, [[1.5, 0.3, 0.5, 1.2], enLair(x, 0, 1.25, 0.5, 0.4), [0.9, 0.2, 0.6, 1.2]][q], e); p.qu = k < 0.66 ? s * 21 : 0.9; p.g = va(p.g, [0.8, 1.2, 0.2, 1], e); p.to = 0.2 * S(s * 7) * e; p.yeux = e > 0.3 ? 'fache' : 'mi'; p.bouche = k < 0.2 ? 'oh' : 'plat'; if (k > 0.68) { p.d = devant(x, 0.5, 0.62, 0.05, -1.4); p.g = devant(x, 0.16, 1.0, 0.8, -0.2); p.e = 0.95; p.dy = 0; p.jg = [0.5, 0, 0, 1]; p.jd = [0.5, 0, 0, 1]; } x.une('c', k > 0.03, () => x.dire('cri', 'surpris')); [0.08, 0.3, 0.5].forEach((c) => x.une('t' + c, k > c, () => x.dire('froufrou'))); x.une('k', k > 0.68, () => { x.dire('clac'); x.emettre('eclat', 5, { z: 0.8, y: x.hauteur * 0.5, large: 0.2 }); }); }],
      bis: [2.4, (k, p, x, s) => { const e = cloche(k, 0.15, 0.7), f = doux((k - 0.42) / 0.08); p.g = va(p.g, vise(x, 0.1 + 0.2 * f, x.c.pivot + x.yb + 0.14, 0.6, -0.9), e); p.ty = -0.32 + 0.4 * f * e; p.tz = 0.14 * f * e; p.yeux = 'mi'; p.bouche = 'plat'; p.dy = 0.02 * bat(s * 5); x.une('f', k > 0.44, () => { x.dire('renifle'); x.emettre('eclat', 2, { x: -0.2, y: x.hauteur * 0.6, z: 0.6, large: 0.05 }); }); if (k > 0.72) { const a = cloche((k - 0.72) / 0.28, 0.3, 0.7); p.g = va(p.g, [1.45, 0.2 + 0.7 * bat(s * 6), 0.95, 1.1], a); } }], // un coup de pouce sur le nez, et « viens »
      salut: [2.2, (k, p, x) => { const e = cloche(k, 0.2, 0.75); p.ry = 0.42 * (1 - e); p.ty = -0.32 * (1 - e); p.g = va(p.g, devant(x, 0.02, 0.72, 0.24, -1.5), e); p.d = va(p.d, devant(x, 0.04, 0.68, 0.26, -1.5), e); p.pz = 0.3 * e; p.tx = 0.2 * e; p.yeux = e > 0.4 ? 'ferme' : 'ouvert'; p.jg = [0.1, 0, 0, 1]; p.jd = [0.1, 0, 0, 1]; p.dy *= 1 - e; x.une('g', k > 0.2, () => x.dire('gong')); }],
    },
  },
  // ---------------------------------------------------------------- Baker : le charleston est une façon de respirer
  baker: {
    voix: { f: 385, w: 'triangle', v: 'aiaou', vit: 1.3, vib: 0.05, chute: 0.3 }, rythme: 4.6,
    repos(t, p, x) { const s = S(t * 3.2); p.dy = 0.03 * bat(t * 3.2); p.px = 0.07 * s; p.rz = -0.045 * s; p.tz = 0.11 * S(t * 3.2 + 0.6); p.to = 0.09 * s; p.g = hanche(x); p.d = [1.35 + 0.08 * s, -0.55, 0.2, 1.1]; p.jg = [0.1, 0.35 * max(0, s), 0.1, 1]; p.jd = [0.1, 0.35 * max(0, -s), 0.1, 1]; p.or = s; p.gx = 0.5 * S(t * 0.7); p.gy = 0.3; p.yeux = t % 5 > 4.2 ? 'joie' : 'ouvert'; },
    pense(t, p, x) { const s = S(t * 0.9); p.d = vise(x, x.w * 1.14, x.c.pivot + x.T.H * 0.4, 0.24, -1); p.g = hanche(x); p.pz = 0.1; p.ty = 0.5 * s; p.gx = 0.9 * s; p.gy = 0.4; p.dx = 0.05 * s; p.yeux = 'mi'; p.jd = [0.05, 0, 0.2 * bat(t * 4), 1]; p.or = 0.5 * S(t * 2); x.une('m' + floor(t / 1.6), t > 0.6, () => x.dire('maracas')); }, // la main en cornet : on m'appelle, là-bas ?
    repondu(t, p, x) { const s = S(t * 5); p.yeux = 'joie'; p.bouche = 'rire'; p.g = [1.5 + 0.25 * s, -0.5, 0.2, 1.15]; p.d = [1.5 - 0.25 * s, -0.5, 0.2, 1.15]; p.px = 0.1 * s; p.dy = 0.05 * bat(t * 5); p.tz = -0.12 * s; p.or = s; void x; },
    joie(t, p, x) { // charleston : genoux dedans, genoux dehors, les mains qui se croisent, et le grand final en éventail
      const T = t % 3.6; p.yeux = 'joie'; p.bouche = 'rire';
      if (T < 2.6) { const w = T * 11, q = S(w), c = 0.5 + 0.5 * C(w), tr = T > 1.3; p.dy = 0.09 * bat(w); p.e = 1 - 0.05 * bat(w + 0.6); p.jg = [0.42 * q, -0.9 * max(0, -q), 0.55 * max(0, q) * (tr ? 1 : 0.3), 1]; p.jd = [0.42 * q, -0.9 * max(0, -q), 0.55 * max(0, -q) * (tr ? 1 : 0.3), 1]; const bas = (d) => vise(x, d, H(x) * 0.02, ventre(x) + 0.2, -0.5); if (tr) { p.g = [1.3 + 0.75 * q, 0.6, 0.25, 1.15]; p.d = [1.3 - 0.75 * q, 0.6, 0.25, 1.15]; p.ry = 0.5 * S(T * 5.5); } else { p.g = bas(0.26 - 0.42 * c); p.d = bas(0.26 - 0.42 * c); p.pz = 0.16; } p.tz = 0.16 * S(w * 0.5); p.rz = 0.07 * S(w * 0.5); p.or = 1.4 * S(w * 0.5); }
      else { const k = doux((T - 2.6) / 0.2); p.g = va([0.4, 0.2, 0.3, 1.1], enLair(x, 0.2, 1.34, 0.45, 0.25), k); p.d = va([0.4, 0.2, 0.3, 1.1], enLair(x, 0.2, 1.34, 0.45, 0.25), k); p.jd = [0.5 * k, 0, 0.2, 1]; p.rz = 0.09 * k; p.tx = -0.2 * k; p.e = 1.05; p.or = 1.6; p.bouche = 'rire'; }
      const n = floor(t / 3.6); for (let i = 0; i < 6; i++) x.une('m' + n + i, T > 0.05 + i * 0.42, () => x.dire(i % 2 ? 'castagnette' : 'maracas')); x.une('c' + n, T > 0.1, () => x.dire('cri', 'content')); x.une('f' + n, T > 2.65, () => { x.dire('cymbale'); x.emettre('confetti', 14, { y: x.hauteur, large: 0.9 }); x.emettre('plume', 5, { y: x.hauteur, large: 0.7 }); });
    },
    peine(t, p, x) { // les plumes retombent une à une… et la dernière chatouille
      const k = doux((t - 0.2) / 0.8), a = t > 1.7 && t < 2.3, z = t >= 2.3 ? Math.exp(-(t - 2.3) * 3.4) : 0; p.ai = k * (1 - (t > 2.3 ? doux((t - 2.3) / 0.12) : 0)); p.yeux = t < 0.4 ? 'ouvert' : a ? 'ferme' : t >= 2.3 && z > 0.3 ? 'croix' : t > 2.9 ? 'joie' : 'triste'; p.bouche = a ? 'oh' : z > 0.3 ? 'rire' : t > 2.9 ? 'rire' : 'triste'; p.tx = 0.24 * k * (t < 1.7 ? 1 : 0) - (a ? 0.35 * doux((t - 1.7) / 0.5) : 0) + 0.5 * z; p.pz = 0.1 * k * (t < 1.7 ? 1 : 0) + 0.35 * z; p.e = 1 - 0.05 * k + (a ? 0.12 * doux((t - 1.7) / 0.5) : 0) - 0.18 * z; p.g = va(hanche(x), [0.2, 0.2, 0.1, 1.05], k); p.d = a ? bouche(x, 0.06, 0.62, 0.05) : va([1.35, -0.55, 0.2, 1.1], [0.2, 0.2, 0.1, 1.05], k); if (t > 2.7) { const f = doux((t - 2.7) / 0.3); p.g = va(p.g, hanche(x), f); p.d = va(p.d, [1.9, -0.6, 0.2, 1.15], f); }
      x.une('s', t > 0.5, () => { x.dire('soupir'); x.emettre('plume', 3, { y: x.hauteur, large: 0.5 }); }); x.une('p', t > 1.2, () => x.emettre('plume', 2, { y: x.hauteur, large: 0.3 })); x.une('i', a, () => x.dire('inspire')); x.une('a', t > 2.3, () => { x.dire('cri', 'surpris'); x.dire('pouf'); x.emettre('plume', 9, { y: x.hauteur * 0.7, z: 0.5, large: 0.5 }); });
    },
    gestes: {
      tic: [2.8, (k, p, x, s) => { const e = cloche(k, 0.12, 0.84), w = s * 10.5, q = S(w); p.jg = [0.38 * q * e, -0.7 * max(0, -q) * e, 0.7 * max(0, S(w * 0.5)) * e, 1]; p.jd = [0.38 * q * e, -0.7 * max(0, -q) * e, 0.7 * max(0, -S(w * 0.5)) * e, 1]; p.dy = 0.08 * bat(w) * e; p.g = va(hanche(x), [1.2 + 0.7 * S(w * 0.5), 0.5, 0.25, 1.1], e); p.d = va([1.35, -0.55, 0.2, 1.1], [1.2 - 0.7 * S(w * 0.5), 0.5, 0.25, 1.1], e); p.or = 1.3 * q * e; p.tz = 0.13 * S(w * 0.5) * e; p.yeux = 'joie'; p.bouche = 'rire'; for (let i = 0; i < 4; i++) x.une('m' + i, k > 0.1 + i * 0.18, () => x.dire(i % 2 ? 'castagnette' : 'maracas')); x.une('e', k > 0.8, () => x.emettre('eclat', 6, { y: x.hauteur, large: 0.7 })); }], // charleston de poche
      bis: [2.4, (k, p, x) => { const a = doux(k / 0.22), b = doux((k - 0.38) / 0.16), f = 1 - doux((k - 0.82) / 0.18); const m = va(bouche(x, -0.04, 0.6, 0.06), [1.55, -0.4, 0.45, 1.3], b); p.g = va(hanche(x), m, a * f); p.d = va([1.35, -0.55, 0.2, 1.1], m, a * f); p.yeux = b < 0.5 ? 'ferme' : 'joie'; p.bouche = b < 0.5 ? 'oh' : 'rire'; p.pz = 0.14 * (1 - b) * a; p.tx = -0.14 * b * f; p.or = 1.5 * b * f; x.une('b', k > 0.4, () => { x.dire('bisou'); x.emettre('coeur', 9, { y: x.hauteur * 0.7, z: 0.5, large: 0.7 }); }); }], // deux amours, un baiser à deux mains
      salut: [2.4, (k, p, x) => { const e = cloche(k, 0.22, 0.72); p.g = va(hanche(x), [1.5, -0.35, -0.2, 1.2], e); p.d = va([1.35, -0.55, 0.2, 1.1], vise(x, 0.05, H(x) * 0.3, ventre(x) + 0.26, -1.2), e); p.pz = 0.36 * e; p.tx = 0.12 * e; p.e = 1 - 0.07 * e; p.jd = [0.2, 0, -0.5 * e, 1]; p.or = 1.5 * e; p.yeux = 'joie'; x.une('c', k > 0.15, () => { x.dire('cri', 'appel'); x.emettre('plume', 2, { y: x.hauteur }); }); }],
    },
  },
  // ---------------------------------------------------------------- Dean : économie totale de mouvement, sauf pour la mèche
  dean: {
    voix: { f: 165, w: 'triangle', v: 'ouaeu', vit: 0.7, chute: -0.2 }, rythme: 6.5,
    repos(t, p, x) { const po = vise(x, A(x) * 0.98, H(x) * 0.1, 0.16, -1.1), s = S(t * 0.55); p.g = po; p.d = [...po]; p.rz = 0.045 + 0.012 * s; p.px = -0.1; p.tz = 0.13 + 0.03 * s; p.ty = -0.25 + 0.3 * S(t * 0.31); p.tx = 0.1; p.jg = [0.05, 0, 0, 1]; p.jd = [0.24, 0, 0.16, 1]; p.gx = -0.6 * S(t * 0.31); p.gy = 0.1; p.e = 0.985 + 0.01 * S(t * 1.4); p.bouche = t % 7 > 5.4 ? 'plat' : 'repos'; },
    pense(t, p, x) { p.g = vise(x, A(x) * 0.98, H(x) * 0.1, 0.16, -1.1); p.d = vise(x, 0.42, x.c.pivot + 0.12, -0.12, -1.6); p.tz = -0.16; p.tx = -0.08; p.gx = 0.8; p.gy = 0.9; p.yeux = t % 4 > 2.8 ? 'ferme' : 'mi'; p.px = 0.1; p.jd = [0.24, 0, 0.16 + 0.14 * max(0, S(t * 3.4)), 1]; p.rz = -0.03; x.une('s' + floor(t / 4), t > 1, () => x.dire('soupir')); },
    repondu(t, p, x) { p.g = croiser(x, 0.05); p.d = croiser(x, -0.05); p.yeux = 'mi'; p.tz = 0.12; p.tx = -0.08; p.px = -0.1; p.rz = 0.05; p.jd = [0.24, 0, 0.12 + 0.14 * max(0, S(t * 2.6)), 1]; p.bouche = t % 3 > 2 ? 'plat' : 'repos'; },
    joie(t, p, x) { // il glisse, se penche à quarante-cinq degrés, pointe deux doigts : voilà, c'était la joie
      const T = t % 3.6; p.yeux = 'malin'; p.bouche = 'repos'; const poche = vise(x, A(x) * 0.98, H(x) * 0.1, 0.16, -1.1); if (T < 1.1) { const k = doux(T / 1.0); p.dx = -0.42 + 0.84 * k; p.rz = 0.34 * S(k * PI); p.g = [1.0, 0.3, -0.1, 1.1]; p.d = [1.25, 0.3, 0.1, 1.1]; p.jg = [0.35, 0, 0.1, 1]; p.jd = [0.35, 0, -0.1, 1]; p.ry = 0.5 * S(k * PI); p.tz = -0.2 * S(k * PI); }
      else if (T < 2.0) { const k = doux((T - 1.1) / 0.7); p.dx = 0.42 * (1 - k); p.ry = TAU * k; p.e = 1.04; p.g = poche; p.d = [...poche]; } else { const k = doux((T - 2.0) / 0.25), b = 0.14 * Math.exp(-(((T - 2.35) * 7) ** 2) * 0.3); p.rz = 0.36 * k; p.tz = -0.24 * k; p.jd = [-0.12, 0, 0, 1]; p.jg = [0.5 * k, 0, 0, 1]; p.g = va(poche, devant(x, 0.34, 1.0 + b, 0.7, -0.2), k); p.d = va(poche, devant(x, 0.34, 1.0 + b, 0.7, -0.2), k); p.yeux = T > 2.7 && T < 3.1 ? 'mi' : 'malin'; }
      const n = floor(t / 3.6); x.une('g' + n, T > 0.05, () => { x.dire('riff'); x.emettre('fumee', 3, { x: -0.4, y: 0.1, large: 0.2 }); }); x.une('c' + n, T > 2.25, () => { x.dire('clac'); x.emettre('etoile', 6, { z: 0.8, y: x.hauteur * 0.6, large: 0.6 }); });
    },
    peine(t, p, x) { // il trébuche. Il ne s'est rien passé. Tu n'as rien vu.
      const a = cloche((t - 0.1) / 0.7, 0.25, 0.6), k = doux((t - 0.9) / 0.4), m = t > 1.5; p.dx = 0.28 * a; p.pz = 0.5 * a; p.rz = -0.2 * a + 0.2 * k; p.tx = 0.25 * a - 0.06 * k; p.g = va(vise(x, A(x) * 0.98, H(x) * 0.1, 0.16, -1.1), [1.7 + 0.5 * S(t * 24), 0.4, 0.4, 1.1], a); p.d = va(p.g, vise(x, x.w * 1.12, x.c.pivot + x.T.H * 0.52, 0.3, -0.8), k); if (k < 0.05) p.d = va(vise(x, A(x) * 0.98, H(x) * 0.1, 0.16, -1.1), [1.7 - 0.5 * S(t * 24), 0.4, 0.4, 1.1], a); p.jd = [0.2, -0.9 * a, 0.9 * a, 1]; p.jg = [0.1 + 0.25 * k, 0, 0, 1]; p.yeux = t < 0.75 ? 'ouvert' : m ? 'mi' : 'ouvert'; p.o = t < 0.75 ? 1.3 : 1; p.bouche = t < 0.75 ? 'oh' : m ? (S(t * 5) > 0 ? 'oh' : 'plat') : 'plat'; p.b = m ? 0.6 : 1; p.gx = m ? -1 : 0; p.gy = m ? 0.8 : 0; p.ty = -0.35 * k; p.tz = -0.1 * k;
      x.une('b', t > 0.15, () => { x.dire('badaboum'); x.emettre('fumee', 4, { y: 0.1, large: 0.4 }); }); x.une('s', t > 1.55, () => { x.dire('sifflote'); x.emettre('note', 2, { y: x.hauteur, large: 0.3 }); }); x.une('g', t > 2.3, () => x.emettre('goutte', 2, { x: 0.35, y: x.hauteur * 0.92, large: 0.1 }));
    },
    gestes: {
      tic: [3.4, (k, p, x) => { // la mèche d'abord, la question ensuite
        const e = cloche(k, 0.14, 0.84), c = (k * 3.2) % 1, w = max(0, min(1, (k - 0.16) / 0.62)) * 3 % 1; p.ai = k > 0.08 && k < 0.92 ? 1 : 0; p.d = va(p.d, vise(x, x.w * (0.62 + 0.3 * w), x.c.pivot + x.T.H * (0.98 + 0.1 * S(w * PI) - 0.12 * w), 0.68 - 0.42 * w, -0.6), e); p.tx = -0.1 * e + 0.05 * S(w * PI) * e; p.tz = 0.18 * e; p.ty = -0.3 * e; p.yeux = e > 0.5 ? 'mi' : 'ouvert'; p.gx = 0.7; p.gy = 0.4; void c; [0.2, 0.4, 0.6].forEach((q) => x.une('f' + q, k > q, () => x.dire('froufrou'))); x.une('e', k > 0.8, () => { x.dire('eclat'); x.emettre('eclat', 4, { y: x.hauteur + 0.1, large: 0.3 }); }); }],
      bis: [2.4, (k, p, x) => { const e = cloche(k, 0.2, 0.75), h = cloche((k - 0.3) / 0.25); const col = vise(x, 0.24, H(x) * 0.92, ventre(x) + 0.12, -1.7); p.g = va(p.g, col, e); p.d = va(p.d, col, e); p.e = 1 + 0.05 * h; p.dy = 0.02 * h; p.tz = 0.02; p.ty = 0.5 * doux((k - 0.55) / 0.15) * (1 - doux((k - 0.85) / 0.15)); p.yeux = k > 0.55 ? 'malin' : 'ferme'; x.une('c', k > 0.36, () => x.dire('froufrou')); }], // il remonte son col, au cas où il pleuvrait
      salut: [1.8, (k, p, x) => { const e = cloche(k, 0.2, 0.7), f = doux((k - 0.35) / 0.12); p.d = va(p.d, va(vise(x, 0.3, x.c.pivot + x.T.H * 0.62, 0.5, -0.9), [1.75, 0.2, 0.4, 1.2], f), e); p.tz = -0.12 * e; p.tx = -0.06 * e; p.yeux = f > 0.3 ? 'malin' : 'ouvert'; x.une('c', k > 0.36, () => x.dire('clic')); }],
    },
  },
  // ---------------------------------------------------------------- Dietrich : elle ne bouge presque pas. C'est la salle qui bouge
  dietrich: {
    voix: { f: 150, w: 'triangle', v: 'aouao', vit: 0.6, vib: 0.03, chute: -0.15 }, rythme: 6,
    repos(t, p, x) { const s = S(t * 0.5), q = t % 8 > 5.8 ? 1 : 0; p.g = vise(x, A(x) * 0.98, H(x) * 0.12, 0.17, -1.1); p.d = hanche(x); p.ry = 0.16; p.ty = -0.14 + 0.24 * s; p.tz = 0.08; p.tx = -0.05; p.rz = 0.03; p.px = -0.05; p.gx = 0.5 * s; p.gy = -0.1; p.jd = [0.16, 0, 0.12, 1]; p.e = 1.01 + 0.006 * S(t * 1.6); p.sourcil = q; p.yeux = 'ouvert'; },
    pense(t, p, x) { p.g = vise(x, 0.1, H(x) * 0.62, ventre(x) + 0.2, -1.9); p.d = menton(x); p.tz = -0.1; p.tx = -0.06; p.sourcil = t % 3 > 1.2 ? 1 : 0; p.gx = 0.8 * S(t * 0.5); p.gy = 0.5; p.yeux = t % 3 > 2.5 ? 'ferme' : 'mi'; p.ry = 0.16; void x; },
    repondu(t, p, x) { p.d = va(hanche(x), auChapeau(x, -0.12), 0.0); p.g = croiser(x, 0.05); p.d = croiser(x, -0.05); p.sourcil = 1; p.yeux = 'mi'; p.tx = -0.1; p.tz = 0.06; p.ry = 0.2; p.e = 1.02; },
    joie(t, p, x) { // elle claque des doigts : lumière. Le chapeau fait un saut périlleux. Elle, non
      const T = t % 3.8, on = T > 0.45 && T < 3.5; p.qu = on ? 1 : 0; p.or = 0; p.sourcil = T > 1.2 ? 1 : 0; p.yeux = T > 2.6 && T < 3.1 ? 'mi' : 'malin'; p.bouche = 'repos'; p.g = vise(x, A(x) * 0.98, H(x) * 0.12, 0.17, -1.1); p.d = T < 0.7 ? va(hanche(x), enLair(x, 0, 1.3, 0.5), cloche(T / 0.7, 0.3, 0.75)) : hanche(x);
      if (T > 0.75 && T < 1.7) { const k = doux((T - 0.75) / 0.9); p.ry = 0.16 + TAU * k; } else p.ry = 0.16; if (T > 1.75 && T < 2.7) { const k = (T - 1.75) / 0.95; p.saut = saut(k) * 0.72; p.tour = TAU * doux(k); p.d = va(hanche(x), enLair(x, 0, 1.3, 0.62), cloche(k, 0.15, 0.85)); p.gy = 1; } if (T >= 2.7) { const k = cloche((T - 2.7) / 1.1, 0.2, 0.7); p.d = va(hanche(x), auChapeau(x, -0.1), k); p.tx = 0.16 * k; p.tz = 0.12 * k; p.px = -0.08 * k; }
      const n = floor(t / 3.8); x.une('c' + n, T > 0.42, () => { x.dire('clac'); }); x.une('e' + n, T > 0.55, () => x.emettre('eclat', 7, { y: x.hauteur, large: 0.6 })); x.une('t' + n, T > 1.78, () => x.dire('toupie')); x.une('p' + n, T > 2.68, () => { x.dire('pop'); x.emettre('etoile', 8, { y: x.hauteur + 0.2, large: 0.6 }); });
    },
    peine(t, p, x) { // la lumière grésille, s'éteint, puis éclaire quelqu'un d'autre. Quelqu'un va changer de métier
      p.qu = t < 1.1 ? (S(t * 31) + S(t * 47) > -0.2 ? 1 : 0.15) : t < 1.7 ? 0 : 1; p.or = t < 1.5 ? 0 : 1; const k = doux((t - 1.9) / 0.35); p.sourcil = t > 0.7 ? 1 : 0; p.gy = t < 1.7 ? 1 : 0; p.gx = t < 1.7 ? 0 : 1; p.tx = t < 1.7 ? -0.2 : 0.02; p.ty = 0.6 * k; p.yeux = t < 1.7 ? 'mi' : t < 2.7 ? 'fache' : 'ferme'; p.bouche = 'plat'; p.g = va(vise(x, A(x) * 0.98, H(x) * 0.12, 0.17, -1.1), croiser(x, 0.05), k); p.d = va(hanche(x), croiser(x, -0.05), k); p.jd = [0.16, 0, 0.1 + 0.2 * k * bat(t * 6), 1]; if (t > 2.7) { p.ty = -0.5 * doux((t - 2.7) / 0.3); p.tx = -0.16; }
      x.une('g', t > 0.05, () => x.dire('clic')); [0.3, 0.6, 0.9].forEach((c) => x.une('g' + c, t > c, () => x.dire('clic'))); x.une('e', t > 1.1, () => x.dire('clac')); x.une('r', t > 1.7, () => x.dire('clac')); x.une('s', t > 2.75, () => x.dire('soupir'));
    },
    gestes: {
      tic: [3.2, (k, p, x) => { const e = cloche(k, 0.12, 0.86); p.sourcil = doux((k - 0.12) / 0.06) * (1 - doux((k - 0.86) / 0.1)); p.tz = 0.08 - 0.14 * e; p.ty = -0.2 * e; p.ry = 0.16 + 0.12 * e; p.gx = 0; p.gy = 0; p.qu = k > 0.42 && k < 0.88 ? (k < 0.5 && S(k * 160) < 0 ? 0.3 : 1) : 0; p.yeux = k > 0.42 ? 'mi' : 'ouvert'; p.bouche = 'plat'; x.une('l', k > 0.42, () => { x.dire('clac'); x.emettre('eclat', 4, { y: x.hauteur, large: 0.5 }); }); x.une('e', k > 0.88, () => x.dire('clic')); }], // elle lève un sourcil : la régie comprend
      bis: [2.6, (k, p, x) => { const e = cloche(k, 0.2, 0.78), g = cloche((k - 0.25) / 0.6, 0.2, 0.75); p.d = va(hanche(x), auChapeau(x, -0.1), e); p.penche = 0.17 * g; p.tz = 0.2 * g; p.tx = 0.1 * g; p.yeux = k > 0.5 && k < 0.66 ? 'ferme' : 'mi'; p.px = -0.1 * e; p.sourcil = k > 0.66 ? 1 : 0; x.une('f', k > 0.25, () => x.dire('froufrou')); }], // le bord du chapeau, d'un doigt
      salut: [2.2, (k, p, x) => { const e = cloche(k, 0.22, 0.74); p.ai = 0.62 * e; p.d = va(hanche(x), auChapeau(x, 0.2, 1.22), e); p.tx = 0.12 * e; p.pz = 0.1 * e; p.sourcil = e; p.yeux = e > 0.5 ? 'mi' : 'ouvert'; x.une('c', k > 0.2, () => x.dire('cri', 'appel')); }],
    },
  },
  // ---------------------------------------------------------------- Kelly : rien ne dépasse, sauf quand personne ne regarde
  kelly: {
    voix: { f: 280, w: 'sine', v: 'eaieo', vit: 0.85, vib: 0.02, chute: 0.05 }, rythme: 6.5,
    repos(t, p, x) { const s = S(t * 0.8); p.g = vise(x, 0.06, H(x) * 0.42, ventre(x) + 0.17, -1.5); p.d = vise(x, 0.02, H(x) * 0.46, ventre(x) + 0.21, -1.5); p.tz = 0.07 * s; p.ty = 0.25 * S(t * 0.45); p.rz = 0.015 * s; p.e = 1.02 + 0.007 * S(t * 1.8); p.gx = 0.6 * S(t * 0.45); p.gy = 0.2; p.jd = [0.03, 0, 0.08, 1]; },
    pense(t, p, x) { p.g = vise(x, 0.06, H(x) * 0.42, ventre(x) + 0.17, -1.5); p.d = joue(x, 0.5, -0.06); p.ai = t % 4 > 1.6 && t % 4 < 3 ? 1 : 0; p.gx = 0.7 * S(t * 0.7); p.gy = p.ai ? 0.2 : 0.8; p.tz = -0.12; p.tx = p.ai ? 0.1 : -0.06; p.yeux = t % 4 > 3.4 ? 'ferme' : 'ouvert'; },
    repondu(t, p, x) { const m = 0.02 * bat(t * 7); p.g = vise(x, 0.05 + m, H(x) * 0.66, ventre(x) + 0.22, -1.5); p.d = vise(x, 0.05 + m, H(x) * 0.68, ventre(x) + 0.22, -1.5); p.yeux = 'joie'; p.tz = 0.08; p.tx = 0.05; p.e = 1.02; }, // applaudissements du bout des doigts
    joie(t, p, x) { // un coup d'œil à gauche, un à droite… et le grand défoulement. Puis plus rien
      const T = t % 3.8, sage = vise(x, 0.06, H(x) * 0.42, ventre(x) + 0.17, -1.5); if (T < 0.75) { const q = T < 0.38 ? 1 : -1; p.ty = 0.6 * q; p.gx = q; p.gy = 0; p.yeux = 'malin'; p.g = sage; p.d = [...sage]; p.e = 0.98; }
      else if (T < 2.55) { const w = (T - 0.75) * 10.5, q = S(w); p.yeux = 'joie'; p.bouche = 'rire'; p.dy = 0.3 * bat(w * 0.5); p.g = enLair(x, 0.8 * q, 1.3, 0.58); p.d = enLair(x, -0.8 * q, 1.3, 0.58); p.ry = 0.5 * S(w * 0.5); p.tz = 0.2 * q; p.rz = 0.09 * S(w * 0.5); p.jg = [0.3 * bat(w * 0.5), -0.4 * bat(w * 0.5), 0.2, 1]; p.jd = [0.3 * bat(w * 0.5), -0.4 * bat(w * 0.5), -0.1, 1]; p.ai = 0.4 * bat(w); }
      else { const k = doux((T - 2.55) / 0.22), r = cloche((T - 2.85) / 0.5); p.g = va(enLair(x, 0, 1.3, 0.58), sage, k); p.d = va(enLair(x, 0, 1.3, 0.58), va(sage, vise(x, x.w * 0.8, x.c.pivot + x.T.H * 0.7, 0.3, -1), r), k); p.yeux = T < 3 ? 'ouvert' : 'ferme'; p.bouche = 'repos'; p.e = 1.03; p.tx = -0.05; p.tz = 0.05; }
      const n = floor(t / 3.8); x.une('y' + n, T > 0.78, () => { x.dire('ouhou'); x.emettre('confetti', 10, { y: x.hauteur, large: 0.8 }); }); x.une('c' + n, T > 1.5, () => { x.dire('bravo'); x.emettre('etoile', 8, { y: x.hauteur, large: 0.8 }); }); x.une('f' + n, T > 2.9, () => x.dire('tapote'));
    },
    peine(t, p, x) { // tout va bien. Très bien. Un cil, sans doute
      const k = doux((t - 0.5) / 0.4), tr = 0.012 * S(t * 38) * (t < 2.4 ? 1 : 0); p.e = 1.02 - 0.03 * k; p.rz = tr; p.tz = 0.1 * k + tr; p.tx = 0.12 * k; p.ai = t > 0.5 && t < 2.5 ? 1 : 0; p.g = vise(x, 0.06, H(x) * 0.42, ventre(x) + 0.17, -1.5); p.d = va(vise(x, 0.02, H(x) * 0.46, ventre(x) + 0.21, -1.5), vise(x, 0.26, x.c.pivot + x.T.H * 0.36 + 0.02 * S(t * 9), 0.6, -0.9), k * (1 - doux((t - 2.4) / 0.3))); p.yeux = t < 0.4 ? 'ouvert' : t < 2.5 ? 'triste' : 'ferme'; p.bouche = t < 2.5 ? (S(t * 11) > 0.4 ? 'triste' : 'plat') : 'repos';
      x.une('s', t > 0.8, () => x.dire('snif')); x.une('l', t > 1, () => x.emettre('larme', 2)); x.une('m', t > 1.7, () => x.dire('snif')); x.une('c', t > 2.6, () => x.emettre('eclat', 3, { y: x.hauteur * 0.9, large: 0.4 }));
    },
    gestes: {
      tic: [3, (k, p, x, s) => { const e = cloche(k, 0.15, 0.82); p.d = va(p.d, vise(x, x.w * 0.98, x.c.pivot + 0.16, 0.34, -1), e); p.d[1] += 0.28 * S(s * 5.2) * e; p.ty = 0.32 * S(s * 1.7) * e; p.tz = 0.06; p.e = 1.03; p.yeux = k > 0.55 && k < 0.75 ? 'joie' : 'ouvert'; x.une('e', k > 0.4, () => x.emettre('eclat', 3, { y: x.hauteur, large: 0.4 })); }], // le salut du balcon : que le poignet
      bis: [2.8, (k, p, x) => { const e = cloche(k, 0.16, 0.8); p.ai = e; p.d = va(p.d, joue(x, 0.72, 0.16), cloche(k, 0.12, 0.3)); p.tx = 0.14 * e; p.pz = 0.06 * e; p.gy = 0.6 * e; p.gx = k > 0.45 && k < 0.7 ? 0.7 : 0; p.yeux = k > 0.55 && k < 0.7 ? 'malin' : 'ouvert'; p.sourcil = 0; x.une('c', k > 0.12, () => x.dire('clic')); }], // par-dessus les lunettes
      salut: [2.2, (k, p) => { const e = cloche(k, 0.24, 0.72); p.e = 1.02 - 0.12 * e; p.g = va(p.g, [0.85, 0.35, -0.1, 1.05], e); p.d = va(p.d, [0.85, 0.35, -0.1, 1.05], e); p.jd = [0.15, 0, -0.45 * e, 1]; p.tx = 0.18 * e; p.tz = 0.08 * e; p.yeux = e > 0.4 ? 'ferme' : 'ouvert'; }],
    },
  },
  // ---------------------------------------------------------------- Bourvil : un cœur gros comme ça, et une valse dedans
  bourvil: {
    voix: { f: 200, w: 'triangle', v: 'oaeoa', vit: 0.95, nez: true, vib: 0.03, chute: 0.15 }, rythme: 5.5,
    repos(t, p, x) { const s = S(t * 1.5); p.ai = 0.32 + 0.3 * s; p.g = mainSoufflet(x, 0.01 * s); p.d = mainSoufflet(x, -0.01 * s); p.rz = 0.05 * S(t * 0.75); p.dx = 0.035 * S(t * 0.75); p.tz = 0.13 * S(t * 0.75 + 0.6); p.gx = 0.5 * S(t * 0.6); p.gy = 0.45; p.e = 1 + 0.012 * s; p.jd = [0.06, 0, 0.13 * max(0, S(t * 4.5)), 1]; p.or = t % 6 > 4.8 ? 1 : 0; },
    pense(t, p, x) { p.ai = 0.1; p.g = mainSoufflet(x); p.d = vise(x, 0.4, x.c.pivot + x.T.H * 0.62 + 0.02 * S(t * 11), 0.12, -1.1); p.tz = -0.18; p.gx = 0.7 * S(t * 0.8); p.gy = 0.9; p.or = 1; p.bouche = t % 3 > 2 ? 'oh' : 'plat'; p.tx = -0.06; p.rz = 0.03 * S(t * 1.2); x.une('h' + floor(t / 3), t % 3 > 2, () => x.emettre('hein', 1, { y: x.hauteur + 0.2 })); }, // il se gratte l'oreille : ça aide
    repondu(t, p, x) { const s = S(t * 3.1); p.ai = 0.4 + 0.35 * s; p.g = mainSoufflet(x); p.d = mainSoufflet(x); p.yeux = 'joie'; p.bouche = 'rire'; p.tz = 0.16 * S(t * 1.55); p.rz = 0.07 * S(t * 1.55); p.dy = 0.03 * bat(t * 3.1); x.une('n' + floor(t / 1.4), true, () => x.emettre('note', 2, { y: x.hauteur * 0.9, large: 0.6 })); },
    joie(t, p, x) { // valse musette : un, deux, trois, tourne, et le béret suit comme il peut
      const T = t % 3.7, w = T * 5.1, s = S(w); p.yeux = 'joie'; p.bouche = 'rire'; p.g = mainSoufflet(x, 0.03 * s); p.d = mainSoufflet(x, -0.03 * s);
      if (T < 2.5) { p.ai = 0.6 + 0.5 * s; p.ry = TAU * doux(T / 2.5) * 2; p.rz = 0.12 * S(w * 0.5); p.dx = 0.12 * S(w * 0.5); p.dy = 0.09 * bat(w); p.tz = 0.18 * S(w * 0.5 + 0.7); p.jg = [0.15, -0.3 * max(0, s), 0.4 * max(0, s), 1]; p.jd = [0.15, -0.3 * max(0, -s), 0.4 * max(0, -s), 1]; p.beret = 0.3 * bat(w); }
      else { const k = cloche((T - 2.5) / 1.2, 0.18, 0.75); p.ai = 0.3 + 1.05 * k; p.tx = -0.24 * k; p.e = 1 + 0.06 * k; p.pz = -0.08 * k; p.dy = 0.05 * bat(T * 9) * k; p.beret = 0.9 * k; p.or = 1; }
      const n = floor(t / 3.7); for (let i = 0; i < 4; i++) x.une('n' + n + i, T > 0.1 + i * 0.6, () => x.emettre('note', 4, { y: x.hauteur * 0.8, large: 0.7 })); x.une('r' + n, T > 0.1, () => x.dire('cri', 'rire')); x.une('f' + n, T > 2.6, () => { x.dire('fanfare'); x.emettre('coeur', 7, { y: x.hauteur, large: 0.6 }); });
    },
    peine(t, p, x) { // l'accordéon rend l'âme dans un soupir ; lui, il l'avait presque
      const k = doux((t - 0.15) / 1.0), r = doux((t - 2.2) / 0.4); p.ai = 1.05 * k * (1 - r); p.g = mainSoufflet(x, -0.07 * k * (1 - r)); p.d = mainSoufflet(x, -0.07 * k * (1 - r)); p.yeux = r > 0.5 ? 'ouvert' : 'triste'; p.bouche = r > 0.5 ? 'repos' : t < 0.5 ? 'oh' : 'triste'; p.tx = 0.26 * k * (1 - r); p.tz = 0.12 * k - 0.24 * r; p.e = 1 - 0.07 * k + 0.08 * r; p.pz = 0.14 * k * (1 - r); p.or = 1; if (r > 0) { const h = cloche((t - 2.3) / 0.9, 0.25, 0.8); p.d = va(p.d, [1.05, -0.9, 0.35, 1.05], h); p.g = va(p.g, [1.05, -0.9, 0.35, 1.05], h); p.dy = 0.03 * h; }
      x.une('p', t > 0.2, () => { x.dire('pschit'); x.emettre('fumee', 3, { y: x.hauteur * 0.35, z: 0.4, large: 0.4 }); }); x.une('n', t > 0.6, () => x.dire('cri', 'triste')); x.une('l', t > 1.2, () => x.emettre('larme', 3)); x.une('b', t > 2.4, () => x.dire('parle', 5));
    },
    gestes: {
      tic: [3.2, (k, p, x, s) => { const e = cloche(k, 0.18, 0.85), q = S(s * 3.4); p.ai = 0.4 + 0.45 * q * e; p.g = mainSoufflet(x); p.d = mainSoufflet(x); p.tx = -0.24 * e; p.yeux = 'ferme'; p.bouche = S(s * 7) > -0.3 ? 'oh' : 'parle'; p.b = 1.2; p.tz = 0.2 * S(s * 1.7) * e; p.rz = 0.08 * S(s * 1.7) * e; p.e = 1 + 0.04 * e; p.or = e; x.une('c', k > 0.12, () => x.dire('cri', 'appel')); [0.2, 0.4, 0.6].forEach((c) => x.une('n' + c, k > c, () => x.emettre('note', 3, { y: x.hauteur, large: 0.5 }))); }], // le refrain, la main sur le cœur (l'autre joue)
      bis: [2.6, (k, p, x, s) => { const e = cloche(k, 0.16, 0.8); p.d = va(mainSoufflet(x), bouche(x, 0.0, 0.62, 0.07), e); p.g = mainSoufflet(x); p.ai = 0.15 + 0.06 * S(s * 17) * e; p.e = 1 + 0.03 * S(s * 17) * e; p.tz = 0.15 * e; p.tx = 0.1 * e; p.pz = 0.08 * e; p.yeux = 'joie'; p.bouche = 'rire'; p.dy = 0.02 * bat(s * 17) * e; x.une('r', k > 0.15, () => x.dire('rire')); }], // un fou rire derrière la main
      salut: [2.2, (k, p, x) => { const e = cloche(k, 0.2, 0.76); p.beret = 1.1 * e; p.d = va(mainSoufflet(x), auChapeau(x, 0.3, 1.2), e); p.g = mainSoufflet(x); p.pz = 0.16 * e; p.tz = -0.12 * e; p.yeux = 'joie'; p.bouche = 'rire'; p.ai = 0.2; x.une('c', k > 0.15, () => x.dire('cri', 'appel')); }],
    },
  },
};

poli(CARACTERES);
