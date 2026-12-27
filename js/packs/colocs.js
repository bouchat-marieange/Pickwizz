// Pack « Les colocs du quatrième » : quatre savant·es, une neurobiologiste, une voisine normale et une place attitrée.
import { S, C, PI, TAU, abs, max, min, floor, doux, cloche, va, bat, tour, vise, hanche, menton, joue, bouche, coeurMain, devantSoi, LEVE, PEND, boudin, THREE, geo, fuseau, relief, etoile, plaque, image, luit, ruban, surHabit, surBras, boutonne, personne, enMain } from './cafe.js';
import { lunettes, RECT } from '../avatar/accessoires.js';

const ventre = (x) => x.c.tronc.A * (x.c.tronc.D ?? 0.86);
// Un vrai coussin : carré, pincé aux coins, gonflé au milieu
const coussin = () => { const g = new THREE.SphereGeometry(1, 36, 24), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), r = Math.hypot(x, y) || 1e-6, c = abs(x / r), s = abs(y / r), f = (c ** 7 + s ** 7) ** (-1 / 7) * (1 - 0.07 * (1 - abs(c - s)) * 0 - 0.09 * (1 - 2 * c * s)); P.setXYZ(i, x * f, y * f, z * (0.42 + 0.12 * (1 - r))); } g.computeVertexNormals(); return g; };

function coussinAttitre(p, v) {
  const g = p.groupe(enMain(p), 0.03, 0.17, 0.05), c = v.coussin || '#2F7F8C'; g.rotation.z = -0.12; g.add(p.piece(coussin(), c, { s: [0.235, 0.235, 0.24] }, 'tissu')); p.paire((s) => { for (const k of [-1, 1]) g.add(p.piece(geo.boule(10), v.pompon || '#F2C230', { p: [s * 0.235, k * 0.235, 0], s: 0.034 }, 'laine')); });
  image(p, g, 0.3, 0.17, (q, W, H) => { q.fillStyle = '#FFF6E2'; q.beginPath(); q.roundRect(4, 4, W - 8, H - 8, 26); q.fill(); q.strokeStyle = '#E8384F'; q.lineWidth = 7; q.setLineDash([16, 10]); q.stroke(); q.fillStyle = '#23222B'; q.textAlign = 'center'; q.font = '900 50px system-ui'; q.fillText('MA', W / 2, H * 0.44); q.fillText('PLACE', W / 2, H * 0.82); }, { p: [0, 0, 0.133] });
}
function montre(p, c) { const b = p.brasG.os?.[4]; if (!b) return; const r = p.c.bras.r; b.add(p.piece(geo.tore(0.22), '#2B2430', { p: [0, 0.03, 0], r: [PI / 2, 0, 0], s: r * 1.1 }), p.piece(geo.cyl(1, 1, 20), c, { p: [0, 0.03, r * 1.2], r: [PI / 2, 0, 0], s: [0.055, 0.03, 0.055] }, 'metal'), p.piece(geo.cyl(1, 1, 18), '#FFFFFF', { p: [0, 0.03, r * 1.2 + 0.014], r: [PI / 2, 0, 0], s: [0.043, 0.01, 0.043] })); }
function inhalateur(p, c) {
  const g = p.groupe(enMain(p), 0, 0.06, 0.02); g.add(p.piece(geo.capsule(0.07, 0.13), c, { p: [0, 0.07, 0], s: [1, 1, 0.9] }, 'vernis'), p.piece(geo.cyl(1, 1, 22), '#D5DBE8', { p: [0, 0.21, 0], s: [0.05, 0.12, 0.05] }, 'metal'), p.piece(geo.boite(0.3), c, { p: [0, -0.0, 0.09], r: [0.25, 0, 0], s: [0.1, 0.075, 0.13] }, 'vernis'), p.piece(geo.boite(0.3), '#FFFFFF', { p: [0, -0.018, 0.16], r: [0.25, 0, 0], s: [0.112, 0.088, 0.045] }), p.piece(geo.brique(0.2), '#FFFFFF', { p: [0, 0.1, 0.066], s: [0.085, 0.07, 0.012] }));
  for (const r of [0, PI / 2]) g.add(p.piece(geo.brique(0.2), '#2F9E62', { p: [0, 0.1, 0.074], r: [0, 0, r], s: [0.05, 0.015, 0.012] }));
}
function nebuleuse(p, v) { // un petit bout de ciel personnel, qui gonfle quand il ose
  const G = p.groupe(p.tete, 0.0, p.T.H + 0.31, -0.05), n = p.groupe(G), e = p.groupe(G), [a, b, c] = v.ciel || ['#7A5BC0', '#D86FC0', '#FFC9E0'];
  for (const [x, y, z, r, q] of [[0, 0, 0, 0.17, a], [-0.17, -0.02, 0.02, 0.125, b], [0.18, 0.0, 0.0, 0.12, a], [0.07, 0.09, 0.04, 0.12, b], [-0.07, 0.085, 0.0, 0.115, a], [0.02, -0.04, 0.12, 0.1, c], [0.28, -0.04, 0.02, 0.07, c], [-0.27, -0.045, 0, 0.075, c]]) n.add(p.piece(geo.boule(20), q, { p: [x, y, z], s: [r, r * 0.86, r * 0.86], ombre: false }, 'nuage'));
  const f = tour(7, (k, i) => luit(p, e, relief(etoile(i % 2 ? 5 : 4, 1, i % 2 ? 0.48 : 0.3), 0.3, 0.1), i % 3 ? '#FFE9A8' : '#FFFFFF', { p: [S(k * TAU) * 0.4, 0.07 * S(i * 2.1), C(k * TAU) * 0.3], s: i % 2 ? 0.034 : 0.044 }));
  p.anime((t, dt, k) => { const s = 1 + 0.03 * S(t * 1.6) + 0.35 * max(0, k.qu); G.scale.setScalar(s); n.rotation.y = 0.5 * S(t * 0.5); e.rotation.y = t * 0.6; G.position.y = p.T.H + 0.31 + 0.03 * S(t * 1.2); f.forEach((m, i) => m.scale.setScalar((i % 2 ? 0.034 : 0.044) * (0.8 + 0.35 * S(t * 3 + i * 1.7)))); });
}
function grosseEcharpe(p, c, c2) { // remonte jusqu'au nez avec le canal « ai »
  const y0 = p.c.tronc.H * 0.87, R = p.C.a(p.c.tronc.H * 0.8) * 0.98, g = p.groupe(p.corps, 0, y0, 0.03), rayé = (x, y, z) => (S(Math.atan2(x, z) * 9) > 0.35 ? c2 : c);
  g.add(p.piece(geo.tore(0.3), rayé, { p: [0, -0.01, 0], r: [PI / 2 + 0.1, 0, 0], s: [R, R * 0.92, R * 0.95] }, 'tricot'), p.piece(geo.tore(0.28), rayé, { p: [0, 0.085, 0.0], r: [PI / 2 - 0.05, 0, 0.2], s: [R * 0.92, R * 0.85, R * 0.95] }, 'tricot'));
  const q = p.groupe(p.corps), z = (x, k) => surHabit(p, x, k, 0.05); ruban(p, q, [z(0.12, 0.8), z(0.14, 0.62), z(0.15, 0.42), z(0.16, 0.2)], 0.075, (x, y) => (abs(((y * 7 + 9) % 1) - 0.5) < 0.2 ? c2 : c), { mat: 'tricot', ep: 0.022 }); for (let i = 0; i < 5; i++) { const a = surHabit(p, 0.1 + i * 0.03, 0.17, 0.05); q.add(p.piece(geo.capsule(0.012, 0.06), c2, { p: a })); }
  p.anime((t, dt, k) => { const a = max(0, k.ai); g.position.y += (y0 + 0.15 * a - g.position.y) * min(1, dt * 9); g.scale.setScalar(1 + 0.16 * a); });
}
function bulleMuette(p) { // « … » : sort avec le canal « or »
  const g = p.groupe(p.tete, -0.56, p.fy(0.72), 0.3); g.add(p.piece(geo.boule(28), '#FFFFFF', { s: [0.23, 0.15, 0.06], ombre: false }), p.piece(geo.cone(14), '#FFFFFF', { p: [0.15, -0.13, 0], r: [0, 0, PI - 0.7], s: [0.045, 0.12, 0.035], ombre: false })); const o = [-1, 0, 1].map((i) => { const m = p.piece(geo.boule(12), '#3B2A66', { p: [i * 0.095, 0, 0.06], s: 0.03, ombre: false }); m.userData.libre = true; g.add(m); return m; });
  g.scale.setScalar(0.001); let k0 = 0; p.anime((t, dt, k) => { k0 += (max(0, k.or) - k0) * min(1, dt * 10); g.scale.setScalar(max(0.001, k0)); g.visible = k0 > 0.02; o.forEach((m, i) => { m.position.y = 0.022 * max(0, S(t * 5 - i * 0.8)); }); });
}
function lunetteAstro(p) { const g = p.groupe(enMain(p), 0, 0.05, 0.03); g.rotation.set(-0.35, 0, -0.42); g.add(p.piece(geo.cyl(1, 0.92, 24), '#8E4A2A', { p: [0, 0.32, 0], s: [0.085, 0.22, 0.085] }, 'cuir'), p.piece(geo.cyl(1, 1, 22), '#E0B04A', { p: [0, 0.14, 0], s: [0.066, 0.18, 0.066] }, 'metal'), p.piece(geo.cyl(1, 1, 20), '#C8923E', { p: [0, 0.01, 0], s: [0.05, 0.12, 0.05] }, 'metal')); for (const [y, r] of [[0.43, 0.092], [0.22, 0.082], [0.06, 0.062], [-0.05, 0.056]]) g.add(p.piece(geo.tore(0.16), '#F2CE6A', { p: [0, y, 0], r: [PI / 2, 0, 0], s: r }, 'metal')); g.add(p.piece(geo.boule(18), '#BFE6FF', { p: [0, 0.425, 0], s: [0.08, 0.02, 0.08] }, 'vernis')); }
function robotDePoche(p, c) { // le seul public conquis
  const g = p.groupe(enMain(p), 0.01, 0.05, 0.05), b = p.groupe(g), t = p.groupe(b, 0, 0.23, 0); b.add(p.piece(geo.brique(0.25), '#D5DBE8', { p: [0, 0.07, 0], s: [0.17, 0.15, 0.13] }, 'vernis'), p.piece(geo.brique(0.3), c, { p: [0, 0.075, 0.062], s: [0.1, 0.07, 0.02] })); p.paire((s) => { b.add(p.piece(geo.cyl(1, 1, 16), '#3A3F55', { p: [s * 0.075, 0.0, 0], r: [0, 0, PI / 2], s: [0.052, 0.045, 0.052] })); });
  t.add(p.piece(geo.brique(0.3), '#EEF2F8', { s: [0.25, 0.18, 0.17] }, 'vernis'), p.piece(geo.brique(0.3), '#23263F', { p: [0, 0.0, 0.078], s: [0.2, 0.13, 0.025] }, 'vernis'), p.piece(geo.cyl(1, 1, 8), '#3A3F55', { p: [0, 0.12, 0], s: [0.009, 0.08, 0.009] }), p.piece(geo.boule(12), c, { p: [0, 0.17, 0], s: 0.026 }, 'vernis')); p.paire((s) => luit(p, t, geo.tore(0.28, PI), '#7CF5E6', { p: [s * 0.052, -0.005, 0.094], s: [0.026, 0.026, 0.02] })); luit(p, t, geo.tore(0.22, PI), '#7CF5E6', { p: [0, -0.03, 0.094], r: [0, 0, PI], s: [0.032, 0.022, 0.02] });
  const br = p.paire((s) => { const q = p.groupe(b, s * 0.1, 0.11, 0); q.add(p.piece(geo.capsule(0.017, 0.07), '#8A93A8', { p: [s * 0.03, -0.03, 0], r: [0, 0, s * 0.6] }), p.piece(geo.boule(10), c, { p: [s * 0.055, -0.068, 0], s: 0.026 })); return q; });
  p.anime((T, dt, k) => { const a = max(0, k.ai); b.position.y = 0.012 * S(T * 3) + 0.05 * a * bat(T * 9); t.rotation.z = 0.12 * S(T * 1.7) + 0.2 * a * S(T * 13); t.rotation.y = 0.35 * S(T * 0.8); br.forEach((q, i) => { q.rotation.z = (i ? 1 : -1) * (0.2 + 0.2 * S(T * 2.3 + i) + 2 * a * (0.7 + 0.3 * S(T * 15))); }); });
}
function panier(p, v) { // un panier de linge contre le ventre ; le linge saute avec « ai », une chaussette orpheline sort avec « or »
  const H = p.c.tronc.H, y = H * 0.3, g = p.groupe(p.corps, 0, y, p.C.z(0, y) + 0.2), W = 0.33, D = 0.2, osier = (x, Y, z) => ((floor(Y * 34 + 60) + floor(Math.atan2(x / W, z / D) * 7 + 60)) % 2 ? '#D9A45E' : '#B97F3C');
  const q = new THREE.CylinderGeometry(1.06, 0.84, 0.25, 44, 6, true); g.add(p.piece(q.clone().scale(W, 1, D), osier, {}, 'mat'), p.piece(new THREE.CylinderGeometry(1.03, 0.8, 0.24, 44, 1, false).scale(W * 0.97, 1, D * 0.97), '#8A5A2A', { p: [0, -0.012, 0] })); g.add(p.piece(geo.tore(0.07), '#C98E48', { p: [0, 0.125, 0], r: [PI / 2, 0, 0], s: [W * 1.06, D * 1.06, W] })); p.paire((s) => g.add(p.piece(geo.tore(0.2, PI), '#C98E48', { p: [s * W * 1.04, 0.13, 0], r: [0, PI / 2, 0], s: [0.075, 0.075, 0.08] })));
  const c = v.linge || ['#7FC8F0', '#FFF6E2', '#F2C230', '#9A7BE0', '#F0787E', '#7BC98A'], L = p.groupe(g, 0, 0.12, 0); [[-0.17, 0.02, 0.0, 0.13], [0.0, 0.05, -0.03, 0.15], [0.17, 0.02, 0.0, 0.13], [-0.08, 0.03, 0.09, 0.1], [0.1, 0.03, 0.09, 0.105]].forEach(([x, Y, z, r], i) => L.add(p.piece(geo.boule(18), (a, b, e) => (i % 2 && S(b * 60) > 0.2 ? '#FFFFFF' : c[i]), { p: [x, Y, z], r: [i, i * 2, 0], s: [r, r * 0.6, r * 0.85] }, 'tissu')));
  const chaussette = (G, a, b, o) => { const m = p.groupe(G, ...o.p); if (o.r) m.rotation.set(...o.r); m.add(p.piece(fuseau([[0, 0.14, 0], [0, 0.02, 0], [0.005, -0.06, 0], [0.05, -0.1, 0], [0.11, -0.105, 0]], 0.042, 0.04, { milieu: 0.047, seg: 20 }), (x, Y) => (S(Y * 95) > 0.1 ? a : b), {}, 'tissu'), p.piece(geo.tore(0.25), a, { p: [0, 0.14, 0], r: [PI / 2, 0, 0], s: 0.042 }, 'tissu')); return m; };
  chaussette(g, '#E8384F', '#FFFFFF', { p: [-0.2, 0.0, 0.19], r: [0.2, 0.2, 0.1] }); const seule = chaussette(p.brasG.main, '#2FA9C4', '#F2C230', { p: [0, -0.2, 0.03] }); seule.scale.setScalar(0.001); let o = 0;
  p.anime((t, dt, k) => { L.position.y = 0.12 + 0.55 * max(0, k.ai); L.rotation.y = 2.4 * max(0, k.ai); L.scale.setScalar(1 + 0.25 * max(0, k.ai)); o += (max(0, k.or) - o) * min(1, dt * 12); seule.scale.setScalar(max(0.001, o * 1.2)); seule.visible = o > 0.02; g.rotation.z = 0.03 * S(t * 1.8); });
}
const tient = (x, s = 0) => vise(x, 0.35, x.c.tronc.H * 0.38 + s, ventre(x) + 0.2, -0.9); // une anse du panier
function cerveau(p, v) { // mou, rose, électrique : il s'écrase avec « ai »
  const g = p.groupe(enMain(p), 0, 0.0, 0.03), b = p.groupe(g, 0, 0.17, 0), c = v.cerveau || '#F29AB0'; g.add(p.piece(geo.cyl(0.7, 1, 24), '#3A3F55', { p: [0, 0.015, 0], s: [0.1, 0.05, 0.1] }, 'vernis'), p.piece(geo.cyl(1, 1, 10), '#D5DBE8', { p: [0, 0.06, 0], s: [0.018, 0.08, 0.018] }, 'metal'));
  p.paire((s) => { b.add(p.piece(geo.boule(22), c, { p: [s * 0.068, 0.02, 0], s: [0.082, 0.115, 0.15] }, 'pate')); const n = p.fin < 0.5 ? 3 : 5; for (let i = 0; i < n; i++) { const a = -0.9 + (i * 2) / (n - 1), pts = tour(7, (k) => { const u = (k * 7) / 6, y = 0.02 + 0.118 * C(a + 0.18 * S(u * 9)) * (0.35 + 0.65 * S(0.45 + u * 2.2)), z = 0.155 * S(a + 0.18 * S(u * 9)); return [s * (0.03 + 0.118 * u), y * (1 - 0.35 * u * u), z * (1 - 0.25 * u * u)]; }); b.add(p.piece(fuseau(pts, 0.02, 0.018, { milieu: 0.025, seg: 16, cotes: 8 }), i % 2 ? c : v.pli || '#E87F9B', {}, 'pate')); } });
  b.add(p.piece(geo.boule(14), v.pli || '#E87F9B', { p: [0, -0.07, -0.08], s: [0.07, 0.045, 0.05] }, 'pate')); const f = tour(5, (k, i) => luit(p, b, relief(etoile(4, 1, 0.28), 0.25, 0.1), '#FFE76A', { p: [0.15 * S(k * TAU), 0.05 + 0.09 * C(k * TAU * 2), 0.12 + 0.04 * C(k * TAU)], s: 0.03 }));
  p.anime((t, dt, k) => { const a = max(0, k.ai), s = 1 + 0.03 * S(t * 5); b.scale.set(s * (1 + 0.32 * a), s * (1 - 0.45 * a), s * (1 + 0.2 * a)); f.forEach((m, i) => { const q = max(0, S(t * 2.6 - i * 1.3)) ** 6; m.scale.setScalar(0.001 + 0.045 * q); }); });
}

export const CORPS = {
  // Virgule Neuf : échalas en t-shirt sur manches longues, montre, coussin nominatif
  theoricien: personne((v) => ({
    peau: '#F9DCC6', corpulence: 'menue', taille: 4, coupe: 'raie', cheveux: v.cheveux || '#6B4429', regard: 'ronds', iris: 'bleu', sourcils: 'arques', nez: 'long', bouche: { l: 0.26 },
    vetements: [['pantalon', { c: v.pantalon || '#8A7F9E' }], ['tshirt', { c: v.manches || '#F2C230', manche: 0.95 }], ['tshirt', { c: v.c || '#D8323A', c2: v.c2 || '#A81F2A', manche: 0.4, bas: 0.04, dessin(p, q) { image(p, (() => { const g = p.groupe(p.corps, 0, q.H * 0.55, q.face(0, q.H * 0.55, 0.04)[2]); g.rotation.x = -0.05; return g; })(), 0.3, 0.2, (k, W, H) => { k.fillStyle = v.c2 || '#A81F2A'; k.fillRect(0, 0, W, H); k.strokeStyle = '#FFF6E2'; k.lineWidth = 9; k.strokeRect(12, 12, W - 24, H - 24); k.fillStyle = v.lettre || '#FFF6E2'; k.textAlign = 'center'; k.font = '900 112px system-ui'; k.fillText('0,9', W / 2, H * 0.74); }, {}); } }]], chaussures: ['toile', { '#23232F': v.semelles || '#5A3A22', '#D8283F': '#F6EFD9' }],
    plus(p) { montre(p, '#E0B04A'); coussinAttitre(p, v); },
  })),
  // Labo-Hoodie : minuscule, bouclé, noyé dans son sweat, culs de bouteille et inhalateur
  laserman: personne((v) => ({
    peau: '#F6CDAE', corpulence: 'menue', taille: 0.7, coupe: 'boucle', cheveux: v.cheveux || '#3A2519', regard: 'grands', iris: 'brun', sourcils: 'epais', nez: 'rond', joues: '#EE8A80', bouche: { l: 0.28 }, signe: 'pansement',
    vetements: [['jean', { c: v.jean || '#4A6FA5' }], ['capuche', { c: v.c || '#5E7A4A', c2: v.c2 || '#F2A81D', c3: '#FFF6E2', dessin(p, q) { const g = p.groupe(p.corps, ...surHabit(p, p.C.A * 0.42, 0.5, 0.045)); g.rotation.y = 0.3; g.add(p.piece(geo.brique(0.2), '#FFFFFF', { s: [0.11, 0.14, 0.014] }), p.piece(geo.brique(0.2), '#3FA8F0', { p: [0, 0.055, 0.003], s: [0.11, 0.03, 0.014] }), p.piece(geo.boule(12), '#F6CDAE', { p: [0, 0.008, 0.009], s: [0.025, 0.028, 0.006] }), p.piece(geo.brique(0.2), '#8A93A8', { p: [0, -0.045, 0.006], s: [0.07, 0.012, 0.008] })); void q; } }]], chaussures: ['baskets', { '#E23B4E': v.c2 || '#F2A81D', '#2B4C9E': v.c || '#5E7A4A' }], porte: { yeux: ['loupes', { '#7A3B22': v.monture || '#23222B' }] },
    plus(p) { inhalateur(p, v.inhalateur || '#3FA8F0'); },
  })),
  // Nébuleux : tout en rondeur, enfoui dans son écharpe, une nébuleuse au-dessus de la tête
  astrologue: personne((v) => ({
    peau: '#8C5A3C', corpulence: 'tresronde', taille: 1.9, coupe: 'locks', cheveux: v.cheveux || '#241812', pilosite: 'bouc', regard: 'tombants', iris: 'brun', sourcils: 'naturels', nez: 'rond', bouche: { l: 0.24 },
    vetements: [['pantalon', { c: v.pantalon || '#3E3A5E', large: 0.03 }], ['pull', { motif: 'etoiles', c: v.c || '#7A5BC0', c2: v.etoile || '#FFE08A', c3: '#FFFFFF', maille: 1.7 }]], chaussures: ['chaussettes', { '#F2559B': v.c || '#7A5BC0', '#FFE27A': '#FFF6E2', '#2FA9C4': v.echarpe2 || '#F2A81D' }],
    plus(p) { grosseEcharpe(p, v.echarpe || '#F2A81D', v.echarpe2 || '#FFE9B8'); nebuleuse(p, v); bulleMuette(p); lunetteAstro(p); },
  })),
  // Col Roulé : cheveux plaqués, moustache fine, tout trop serré, robot de compagnie
  ingenieur: personne((v) => ({
    peau: '#EDBE96', corpulence: 'sablier', taille: 1.6, coupe: 'undercut', cheveux: v.cheveux || '#1B1520', pilosite: 'guidon', regard: 'endormis', iris: 'vert', sourcils: 'arques', nez: 'pointu', bouche: { l: 0.36 },
    vetements: [['legging', { motif: 'pied', c: v.pantalon || '#F2ECDD', c2: v.pantalon2 || '#3A3140', maille: 4 }], ['colroule', { c: v.c || '#C2456B', c2: v.c2 || '#A8325A' }]], chaussures: ['escarpins', { '#D3203F': v.bottes || '#2B2430', '#FFD25E': '#F2CE6A' }], porte: { cou: 'chaine' },
    plus(p) {
      const H = p.c.tronc.H, y = H * 0.24, z = p.C.z(0, y); p.corps.add(p.piece(boudin(p, p.C, y, 0.026, 0.02), '#2B2430', {}, 'cuir')); const g = p.groupe(p.corps, 0, y, z + 0.05); g.add(p.piece(geo.boule(24), '#F2CE6A', { s: [0.105, 0.078, 0.022] }, 'metal'), p.piece(geo.tore(0.12), '#C8923E', { p: [0, 0, 0.008], s: [0.092, 0.066, 0.06] }, 'metal')); const e = p.groupe(g, 0, 0, 0.022); e.add(p.piece(geo.tore(0.4), '#8A5A1E', { s: 0.026 }, 'metal')); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; e.add(p.piece(geo.brique(0.1), '#8A5A1E', { p: [C(a) * 0.04, S(a) * 0.04, 0], r: [0, 0, a], s: [0.018, 0.014, 0.012] }, 'metal')); }
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.corps.add(p.piece(fuseau([surHabit(p, s * 0.02, 0.44 + i * 0.13, 0.026), surHabit(p, s * 0.13, 0.47 + i * 0.13, 0.03), surHabit(p, s * 0.22, 0.45 + i * 0.13, 0.024)], 0.004, 0.003, { milieu: 0.011 }), v.c2 || '#A8325A', {}, 'tricot')); // les plis de tension
      robotDePoche(p, v.robot || '#F2C230');
    },
  })),
  // Palier Quatre : queue-de-cheval haute, salopette de week-end, panier de linge et bon sens
  voisine: personne((v) => ({
    peau: '#FBD9BC', corpulence: 'sablier', taille: 2.4, coupe: 'queue', cheveux: v.cheveux || '#EFCB77', sourcil: v.sourcil || '#B8893A', regard: 'amande', iris: 'bleu', cils: 'fournis', sourcils: 'naturels', levres: '#E8707E', signe: 'grain', nez: 'petit', bouche: { l: 0.44 },
    vetements: [['short', { c: v.short || '#4F86C6', c2: '#E8F0F8' }], ['debardeur', { c: v.c || '#F0A6B8', c2: v.c2 || '#FFFFFF' }]], chaussures: ['tongs', {}],
    plus(p) {
      const V = p.T, y = V.H * 0.5, A = V.a(y) + 0.045, B = V.H * 0.5 + 0.06, g = p.groupe(p.tete, 0, y, 0); g.rotation.x = 0.16; g.add(p.piece(geo.tore(0.085, PI), v.bandeau || '#E8384F', { s: [A, B, 0.62] }, 'tissu')); p.paire((s) => g.add(p.piece(geo.boule(14), v.bandeau || '#E8384F', { p: [0.12 + s * 0.085, B + 0.05, 0.02], r: [0, 0, s * 0.55 - 0.1], s: [0.095, 0.055, 0.04] }, 'tissu'))); // foulard noué de ménage
      panier(p, v);
    },
  })),
  // Synapse : carré strict, petites lunettes, cardigan boutonné, jupe au genou, cerveau de bureau
  neurologue: personne((v) => ({
    peau: '#F3CDAE', corpulence: 'moyenne', taille: 2.9, coupe: 'carre', cheveux: v.cheveux || '#5E3B28', regard: 'amande', iris: 'noisette', cils: 'naturels', sourcils: 'fins', levres: '#C07068', nez: 'petit', bouche: { l: 0.22, style: 'plat' }, jambes: v.collants || '#D9C6A8',
    vetements: [['crayon', { c: v.jupe || '#6B5A74', long: 0.46, evase: 0.06, dessin: (x, y) => (y < -0.37 && y > -0.42 ? v.jupe2 || '#D9A86B' : v.jupe || '#6B5A74') }], ['chemise', { c: v.chemise || '#FFF1D6', bas: 0.1 }], ['cardigan', { c: v.c || '#6F9A8D', c2: v.c2 || '#4F7A6E' }]], chaussures: ['toile', { '#23232F': v.souliers || '#6B3F2A', '#D8283F': '#E8DCC0' }],
    plus(p) { lunettes(p, { forme: RECT(1.05, 0.66, 0.24), monture: v.monture || '#8E2F4A', verre: '#EAF4F2', ep: 0.12, k: 1.45 }); p.corps.add(p.piece(geo.boule(12), '#E0B04A', { p: surHabit(p, -p.C.A * 0.42, 0.74, 0.045), s: [0.04, 0.03, 0.016] }, 'metal')); cerveau(p, v); },
  })),
};

export const ROBES = {
  theoricien: [
    { id: 'rouge', nom: 'Mardi, c’est rouge', c: '#D8323A', v: {} },
    { id: 'vert', nom: 'Jeudi, c’est vert', c: '#3E9C5A', v: { c: '#3E9C5A', c2: '#2A7040', manches: '#7A5BC0', pantalon: '#B99A6B', coussin: '#E8703A', cheveux: '#3A2A22' } },
    { id: 'bleu', nom: 'Dimanche lessive', c: '#2D6CDF', v: { c: '#2D6CDF', c2: '#1F4CA8', manches: '#FF8A3D', pantalon: '#5A6478', coussin: '#C2456B', cheveux: '#C98A48' } },
  ],
  laserman: [
    { id: 'mousse', nom: 'Vert pollen', c: '#5E7A4A', v: {} },
    { id: 'brique', nom: 'Rouge éternuement', c: '#B5452E', v: { c: '#B5452E', c2: '#3FA8F0', jean: '#5A4A3E', inhalateur: '#8E5BD0', cheveux: '#8A4A22' } },
    { id: 'nuit', nom: 'Bleu labo', c: '#34568E', v: { c: '#34568E', c2: '#E8384F', jean: '#8A7A5E', inhalateur: '#2FB88A', cheveux: '#1E1A22', monture: '#A8472E' } },
  ],
  astrologue: [
    { id: 'orion', nom: 'Violet d’Orion', c: '#7A5BC0', v: {} },
    { id: 'aurore', nom: 'Aurore timide', c: '#2F8F8A', v: { c: '#2F8F8A', etoile: '#D8FFF0', pantalon: '#26404A', echarpe: '#E86FA0', echarpe2: '#FFD9E8', ciel: ['#2FB8A0', '#6FE0B0', '#D8FFF0'] } },
    { id: 'eclipse', nom: 'Éclipse totale', c: '#2E2A44', v: { c: '#2E2A44', etoile: '#F2A81D', pantalon: '#5A4A6E', echarpe: '#D8323A', echarpe2: '#FFC9A0', ciel: ['#E8703A', '#F2C230', '#FFF0C0'] } },
  ],
  ingenieur: [
    { id: 'framboise', nom: 'Framboise écrasée', c: '#C2456B', v: {} },
    { id: 'turquoise', nom: 'Turquoise irrésistible', c: '#1FA8A8', v: { c: '#1FA8A8', c2: '#14807F', pantalon: '#F6E0B8', pantalon2: '#8E4A2A', bottes: '#A2582C', robot: '#FF6FB0', cheveux: '#5A3420' } },
    { id: 'citron', nom: 'Citron pressé', c: '#E0BE2A', v: { c: '#E8C62E', c2: '#C09A18', pantalon: '#E8E4F4', pantalon2: '#5A3E9A', bottes: '#5A3E9A', robot: '#3FA8F0', cheveux: '#A8502A' } },
  ],
  voisine: [
    { id: 'rose', nom: 'Rose adoucissant', c: '#F0A6B8', v: {} },
    { id: 'menthe', nom: 'Fraîcheur menthe', c: '#6FC9B0', v: { c: '#6FC9B0', bandeau: '#F2A81D', short: '#7A5A3E', cheveux: '#9A4A26', sourcil: '#7A3A1E' } },
    { id: 'soleil', nom: 'Jaune séchoir', c: '#F2C230', v: { c: '#F2C230', bandeau: '#2D6CDF', short: '#3A3F5E', cheveux: '#3A2620', sourcil: '#2A1A16' } },
  ],
  neurologue: [
    { id: 'sauge', nom: 'Sauge objective', c: '#6F9A8D', v: {} },
    { id: 'prune', nom: 'Prune statistique', c: '#7A4A6E', v: { c: '#7A4A6E', c2: '#5A3250', jupe: '#4A5A6E', jupe2: '#E8B84A', monture: '#2C3E66', cheveux: '#A8A09A', cerveau: '#A8C8F0', pli: '#86ACDE' } },
    { id: 'moutarde', nom: 'Moutarde médiane', c: '#C9982E', v: { c: '#C9982E', c2: '#9A7018', jupe: '#5A3E34', jupe2: '#F2D9A0', monture: '#2F6E62', cheveux: '#241C24', cerveau: '#F2B08A', pli: '#E0906A' } },
  ],
};

export const CARACTERES = {
  // ---------------------------------------------------------------- Virgule Neuf : raide, minuté, territorial
  theoricien: {
    voix: { f: 205, w: 'square', v: 'ieai', vit: 1.4, chute: -0.08 }, rythme: 6,
    repos(t, p, x) { const m = cloche((t % 6.5) / 6.5, 0.05, 0.28), q = floor(t / 1.7) % 3; p.e = 1.02; p.tz = [0, 0.12, -0.08][q] * (1 - m); p.ty = [0, -0.3, 0.25][q] * (1 - m); p.g = va([0.1, 0.02, 0, 1], vise(x, 0.1, x.c.tronc.H * 0.72, 0.5, -1.3), m); if (m > 0.4) { p.tx = 0.2 * m; p.gy = -0.9; p.gx = -0.2; } p.jg = [0.02, 0, 0, 1]; },
    pense(t, p, x) { p.g = vise(x, x.w * 0.66, x.c.pivot + x.yb + 0.28 + 0.02 * S(t * 9), 0.46, -1.1); p.tz = -0.1; p.gx = 0.6 * S(t * 1.6); p.gy = 1; p.yeux = t % 4 > 3 ? 'mi' : 'ouvert'; p.px = 0.03 * S(t * 2.2); p.pz = 0.05 * S(t * 2.2 + 1); x.une('n' + floor(t / 2.6), t > 1, () => x.emettre('hein', 1, { y: x.hauteur + 0.2 })); },
    repondu(t, p, x) { p.g = vise(x, 0.08, x.c.tronc.H * 0.72, 0.5, -1.3); p.tx = 0.16; p.gy = -0.8; p.yeux = 'mi'; p.jd = [0.02, 0, 0.18 * max(0, S(t * 7)), 1]; p.bouche = 'plat'; x.une('t' + floor(t / 1.8), t > 0.5, () => x.dire('tapote')); },
    joie(t, p, x) { // un rire sans son, puis trois bonds calculés au rapporteur
      const T = t % 3.4; if (T < 1.1) { p.yeux = 'joie'; p.bouche = 'grimace'; p.dy = 0.025 * bat(T * 26); p.tx = -0.12; p.tz = 0.06 * S(T * 26); p.g = vise(x, 0.04, x.c.tronc.H * 0.6, 0.4, -1.5); } else { const q = min(3, floor((T - 1.1) / 0.55)), k = min(1, ((T - 1.1) % 0.55) / 0.42), h = [1, -1, 0, 0][q]; p.yeux = 'joie'; p.bouche = q === 3 ? 'repos' : 'rire'; p.dy = q < 3 ? 0.42 * 4 * k * (1 - k) : 0; p.dx = 0.12 * h * S(k * PI); p.g = [[1.57, 0, 0, 1.1], [1.57, 1.57, 0, 1.05], [2.9, 0, 0, 1.1], [0.1, 0, 0, 1]][q]; p.d = [[1.57, 0.1, 0.2, 1.2], [1.57, 1.3, 0.2, 1.1], [2.7, 0, 0, 1.2], [1.4, 0.45, 0.6, 1.2]][q]; p.jg = q < 3 ? [0.35 * S(k * PI), 0, 0, 1] : [0, 0, 0, 1]; p.jd = [...p.jg]; p.tx = q === 3 ? 0.12 : 0; x.une('b' + floor(t / 3.4) + q, q < 3, () => { x.dire('boing'); x.emettre('etoile', 4, { x: h * 0.4, y: x.hauteur }); }); } x.une('r', t > 0.15, () => x.dire('cri', 'rire')); },
    peine(t, p, x) { const k = doux((t - 0.9) / 0.6); p.yeux = t < 0.9 ? (S(t * 40) > 0.3 ? 'mi' : 'ouvert') : 'triste'; p.bouche = t < 0.9 ? 'plat' : 'triste'; p.tz = 0.05 * S(t * 38) * (1 - k) + 0.12 * k; p.d = va([1.4, 0.45, 0.6, 1.3], vise(x, 0.22, x.c.tronc.H * 0.5, 0.5, -1.3), k); p.g = va(PEND, vise(x, 0.1, x.c.tronc.H * 0.6, 0.62, -1.2), k); p.dy = -0.52 * k; p.jg = [0.08, 0, 1.4 * k, 1]; p.jd = [0.08, 0, 1.4 * k, 1]; p.tx = 0.2 * k; p.rz = 0.05 * S(t * 1.8) * k; x.une('o', t > 0.2, () => x.dire('oh')); x.une('p', t > 1.4, () => { x.dire('pouf'); x.emettre('fumee', 3, { y: 0.15 }); }); x.une('s', t > 2, () => x.dire('snif')); }, // assis par terre, coussin serré : ce n'est pas sa place
    gestes: {
      tic: [2.6, (k, p, x, s) => { const e = cloche(k, 0.14, 0.86), j = max(0, S(s * 9)); p.g = va(p.g, vise(x, 0.1, x.c.tronc.H * (0.55 - 0.12 * j), 0.95, 0.2), e); p.pz = 0.22 * e; p.tx = 0.1 * e; p.yeux = 'fache'; p.bouche = S(s * 14) > 0 ? 'parle' : 'plat'; p.d = va(p.d, [1.75, 0.5, 0.3, 1.2], e); x.une('v', k > 0.15, () => x.dire('parle', 4)); }], // tu es assis·e à ma place
      bis: [3, (k, p, x) => { const e = cloche(k, 0.25, 0.8); p.dy = -0.4 * e; p.jg = [0.05, 0, 1.3 * e, 1]; p.jd = [0.05, 0, 1.3 * e, 1]; p.g = va(p.g, vise(x, 0.3, 0.02, 0.62, -0.5), e); p.yeux = e > 0.7 ? 'ferme' : 'ouvert'; p.tx = -0.08 * e; p.tz = 0; x.une('c', k > 0.3, () => x.dire('content')); }], // s'assoit sur une place que lui seul voit
      salut: [2, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [0.95 + 0.16 * S(s * 11), -2.3, 0.35, 1], e); p.px = -0.14 * e; p.yeux = 'mi'; p.gx = -0.8; p.bouche = 'plat'; x.une('c', k > 0.15, () => x.dire('cri', 'appel')); }], // le coude, jamais la main
    },
  },
  // ---------------------------------------------------------------- Labo-Hoodie : gentil, essoufflé, éternue sur la réponse
  laserman: {
    voix: { f: 300, w: 'triangle', v: 'eueo', vit: 1.2, vib: 0.03 }, rythme: 4.5,
    repos(t, p, x) { const m = cloche((t % 4.6) / 4.6, 0.06, 0.3); p.e = 1 + 0.02 * S(t * 2.6); p.g = va([0.3, 0.3, 0.1, 0.95], vise(x, 0.07, x.c.pivot + x.yb + 0.17, 0.62, -1), m); p.tx = 0.1 - 0.14 * m; p.rz = 0.04 * S(t * 1.3); p.ty = 0.2 * S(t * 0.6); p.d = [1.05, 0.5, 0.6, 1.1]; p.jg = [-0.03, 0, 0, 1]; p.jd = [-0.03, 0, 0, 1]; }, // remonte ses lunettes
    pense(t, p, x) { p.g = vise(x, 0.02, x.c.tronc.H * 0.78, 0.42, -1.5); p.d = vise(x, 0.1, x.c.tronc.H * 0.7, 0.5, -1.3); p.tz = 0.16 * S(t * 1.1); p.gx = 0.7 * S(t * 0.9); p.gy = 0.8; p.dx = 0.03 * S(t * 2.2); p.bouche = t % 3 > 2 ? 'oh' : 'repos'; x.une('r' + floor(t / 3), t > 1.6, () => x.dire('renifle')); },
    repondu(t, p, x) { p.yeux = 'joie'; p.g = vise(x, 0.04, x.c.tronc.H * 0.86, 0.44, -1.4); p.d = vise(x, 0.12, x.c.tronc.H * 0.82, 0.5, -1.2); p.dy = 0.05 * bat(t * 5); p.tz = 0.1 * S(t * 2.5); },
    joie(t, p, x) { // bondit partout, puis à bout de souffle, puis repart
      const T = t % 3.3; if (T < 1.9) { p.yeux = 'joie'; p.bouche = 'rire'; p.dy = 0.42 * bat(T * 6.6); p.ry = 0.5 * S(T * 3.3); p.g = [1.6 + 0.6 * S(T * 24), 0.4, 0.2, 1.1]; p.d = [1.6 - 0.6 * S(T * 24), 0.4, 0.2, 1.1]; p.e = 1 + 0.08 * S(T * 13); p.jg = [0.3 * bat(T * 6.6), 0, 0, 1]; p.jd = [...p.jg]; } else { const k = doux((T - 1.9) / 0.3); p.yeux = T < 2.7 ? 'croix' : 'ouvert'; p.bouche = 'oh'; p.d = va([1.6, 0.4, 0.2, 1.1], bouche(x, -0.05, 0.62, 0.02), k); p.g = va([1.6, 0.4, 0.2, 1.1], coeurMain(x), k); p.pz = 0.14 * k; p.e = 1 + (T > 2.6 ? 0.1 : -0.07) * k; } x.une('j' + floor(t / 3.3), true, () => x.dire('cri', 'content')); x.une('p' + floor(t / 3.3), T > 2.6, () => { x.dire('pschit'); x.emettre('fumee', 2, { y: x.hauteur * 0.6, z: 0.5 }); }); x.une('e' + floor(t / 0.5), T < 1.9, () => x.emettre('etoile', 2, { y: x.hauteur })); },
    peine(t, p, x) { const T = t % 1.05, a = t < 3.1, k = T / 1.05; p.yeux = a ? (k < 0.55 ? 'mi' : 'ferme') : 'triste'; p.bouche = a ? (k < 0.55 ? 'oh' : 'grimace') : 'triste'; const m = k < 0.55 ? doux(k / 0.55) : 0, c = k >= 0.55 ? cloche((k - 0.55) / 0.45, 0.12, 0.4) : 0; if (a) { p.tx = -0.32 * m + 0.42 * c; p.pz = -0.1 * m + 0.4 * c; p.dy = 0.14 * c; p.e = 1 + 0.07 * m - 0.12 * c; } p.g = vise(x, 0.03, x.c.pivot + x.yb - 0.04, 0.6, -1); p.d = [0.9, 0.5, 0.5, 1.05]; if (!a) { p.tx = 0.2; p.e = 0.95; } x.une('a' + floor(t / 1.05), a && k > 0.56, () => { x.dire('renifle'); x.dire('pschit'); x.emettre('goutte', 5, { y: x.hauteur * 0.62, z: 0.7, large: 0.15 }); }); }, // trois éternuements de déception
    gestes: {
      tic: [2.4, (k, p, x, s) => { const m = k < 0.6 ? doux(k / 0.55) : 0, c = k >= 0.6 ? cloche((k - 0.6) / 0.4, 0.1, 0.35) : 0; p.tx = -0.4 * m + 0.5 * c; p.pz = -0.14 * m + 0.45 * c; p.e = 1 + 0.12 * m - 0.14 * c; p.dy = 0.22 * c; p.tz = 0.05 * S(s * 15) * m; p.yeux = k < 0.6 ? 'mi' : k < 0.85 ? 'ferme' : 'ouvert'; p.bouche = k < 0.6 ? 'oh' : k < 0.85 ? 'grimace' : 'repos'; p.g = va(p.g, vise(x, 0.02, x.c.pivot + x.yb + 0.02, 0.62, -1), max(m, c)); x.une('i', k > 0.12, () => x.dire('inspire')); x.une('t', k > 0.61, () => { x.dire('boum'); x.emettre('goutte', 9, { y: x.hauteur * 0.62, z: 0.7, large: 0.2 }); }); }], // a… a… atchoum
      bis: [2.4, (k, p, x) => { const e = cloche(k, 0.22, 0.62); p.d = va(p.d, bouche(x, -0.05, 0.6, 0.02), e); p.tx = -0.12 * e; p.yeux = k > 0.4 && k < 0.6 ? 'ferme' : 'ouvert'; p.o = k > 0.6 ? 1.3 : 1; p.bouche = k < 0.6 ? 'oh' : 'rire'; p.e = 1 + 0.12 * cloche(k, 0.5, 0.75); x.une('p', k > 0.38, () => { x.dire('pschit'); x.dire('inspire'); }); x.une('f', k > 0.66, () => { x.dire('soupir'); x.emettre('fumee', 3, { y: x.hauteur * 0.62, z: 0.6 }); }); }],
      salut: [1.9, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [1.35 + 0.18 * S(s * 18), 1.5, 0.35, 1], e); p.d = va(p.d, [1.35 - 0.18 * S(s * 18), 1.1, 0.35, 1], e); p.yeux = 'joie'; p.bouche = 'rire'; p.dy = 0.04 * bat(s * 9) * e; p.tz = 0.14 * e; x.une('c', k > 0.1, () => x.dire('cri', 'appel')); }],
    },
  },
  // ---------------------------------------------------------------- Nébuleux : muet, rentre la tête dans l'écharpe, s'épanouit vers le ciel
  astrologue: {
    voix: { f: 165, w: 'sine', v: 'ouou', vit: 0.75, chute: -0.1 }, rythme: 5.5,
    repos(t, p, x) { p.ai = 0.35 + 0.15 * S(t * 0.7); p.tx = 0.1; p.gx = t % 6 < 3 ? 0.8 : -0.8; p.gy = -0.4; p.ty = 0.2 * (t % 6 < 3 ? 1 : -1); p.g = vise(x, 0.26, x.c.tronc.H * 0.34, 0.5, -1.2); p.d = [1.0, 0.45, 0.45, 1.05]; p.dx = 0.03 * S(t * 0.8); p.jd = [0.05 + 0.07 * S(t * 2), 0, 0.12 + 0.07 * C(t * 2), 1]; p.e = 1 + 0.015 * S(t * 1.5); }, // le bout du pied dessine des ronds
    pense(t, p, x) { p.qu = 0.4 + 0.2 * S(t * 1.5); p.tx = -0.3; p.gy = 1; p.gx = 0.4 * S(t * 1.4); p.g = [2.35 + 0.16 * S(t * 1.4), 0.35 + 0.2 * C(t * 1.4), 0.35, 1.15]; p.yeux = t % 5 > 4 ? 'etoile' : 'ouvert'; p.rz = 0.03 * S(t); x.une('e' + floor(t / 1.6), t > 0.6, () => x.emettre('etoile', 1, { x: -0.5, y: x.hauteur + 0.3, large: 0.2 })); }, // relie les étoiles
    repondu(t, p, x) { const k = cloche((t % 3.6) / 3.6, 0.2, 0.6); p.ai = 1 - 0.7 * k; p.yeux = 'ouvert'; p.o = 0.9 + 0.2 * k; p.tx = 0.16 - 0.14 * k; p.g = vise(x, 0.2, x.c.pivot + x.yb + 0.1 - 0.2 * k, 0.66, -1.1); p.gx = 0.5 * k; p.or = k > 0.5 ? 1 : 0; },
    joie(t, p, x) { // s'ouvre comme une fleur, tourne sous ses étoiles… puis s'aperçoit qu'on regarde
      const T = t % 3.6, k = doux(T / 0.6) * (1 - doux((T - 2.6) / 0.25)); p.qu = 1.6 * k; p.ai = T > 2.6 ? 1.2 : 0; p.ry = TAU * doux((T - 0.3) / 2.2); p.g = va(PEND, [2.1, 0.3, 0.1, 1.2], k); p.d = va([1, 0.45, 0.45, 1.05], [2.1, 0.3, 0.1, 1.2], k); p.dy = 0.1 * k * (1 + S(T * 4)); p.tx = -0.28 * k + (T > 2.6 ? 0.2 : 0); p.yeux = T < 2.5 ? 'etoile' : 'ouvert'; p.bouche = T < 2.5 ? 'rire' : 'plat'; if (T > 2.6) { p.o = 1.25; p.e = 0.92; p.gx = S(T * 9); p.g = vise(x, 0.12, x.c.tronc.H * 0.6, 0.6, -1.3); } x.une('w' + floor(t / 3.6), T > 0.4, () => x.dire('wahou')); x.une('s' + floor(t / 0.35), T < 2.4, () => x.emettre('etoile', 3, { y: x.hauteur + 0.3, large: 0.8 })); x.une('g' + floor(t / 3.6), T > 2.65, () => x.dire('gloup')); },
    peine(t, p, x) { const k = doux((t - 0.3) / 0.7); p.ai = 1.5 * k; p.qu = -0.5; p.tx = 0.3 * k; p.yeux = 'triste'; p.bouche = 'triste'; p.e = 1 - 0.14 * k; p.g = vise(x, 0.12, x.c.tronc.H * 0.6, 0.62, -1.3); p.d = va([1, 0.45, 0.45, 1.05], [0.75, 0.5, 0.3, 1], k); p.rz = 0.04 * S(t * 1.6); p.or = t > 1.5 ? 1 : 0; x.une('p', t > 0.5, () => x.emettre('pluie', 6, { y: x.hauteur + 0.3, large: 0.4 })); x.une('s', t > 1.2, () => x.dire('soupir')); }, // il pleut sous sa nébuleuse
    gestes: {
      tic: [3, (k, p, x) => { const e = cloche(k, 0.15, 0.85); p.or = k > 0.14 && k < 0.86 ? 1.15 : 0; p.ai = 0.7 * e; p.bouche = 'plat'; p.yeux = 'ouvert'; p.o = 1.2; p.gx = k < 0.5 ? 0.9 : -0.2; p.ty = k < 0.5 ? 0.3 : 0; p.tz = 0.1 * e; p.e = 1 - 0.04 * e; x.une('p', k > 0.15, () => x.dire('pop')); }], // « … »
      bis: [2.9, (k, p, x) => { const e = cloche(k, 0.2, 0.82); p.d = va(p.d, vise(x, 0.24, x.c.pivot + x.yb + 0.2, 0.74, -0.9), e); p.g = va(p.g, vise(x, 0.05, x.c.pivot + x.yb + 0.02, 0.86, -0.9), e); p.tx = -0.24 * e; p.yeux = e > 0.6 ? 'malin' : 'ouvert'; p.ry = 0.4 * S(k * 6) * e; p.qu = e; x.une('e', k > 0.45, () => { x.dire('wahou'); x.emettre('etoile', 6, { y: x.hauteur + 0.3, large: 0.4 }); }); }], // lunette à l'œil
      salut: [2.2, (k, p, x, s) => { const e = cloche(k); p.g = va(p.g, [0.75, 1.5 + 0.2 * S(s * 13), 0.45, 0.95], e); p.ai = e; p.gx = 0.9; p.ty = 0.35 * e; p.tz = 0.12 * e; p.yeux = 'ouvert'; x.une('c', k > 0.3, () => x.dire('chuchote')); }], // salue sans regarder
    },
  },
  // ---------------------------------------------------------------- Col Roulé : charmeur sans public
  ingenieur: {
    voix: { f: 190, w: 'sawtooth', v: 'aoeo', vit: 0.95, vib: 0.03, chute: 0.1 }, rythme: 5,
    repos(t, p, x) { const s = S(t * 1.3), l = cloche((t % 5.5) / 5.5, 0.08, 0.34); p.dx = 0.05 * s; p.px = -0.1 * s; p.rz = 0.03 * s; p.tz = 0.08 * s; p.g = va(hanche(x), vise(x, x.w * 0.6, x.c.pivot + x.yb + 0.5, 0.36, -1.2), l); p.yeux = t % 5.5 > 4 ? 'malin' : 'ouvert'; p.gx = 0.5; p.e = 1.02; p.jd = [0.1, 0, 0, 1]; }, // lisse sa mèche
    pense(t, p, x) { p.d = vise(x, x.w + 0.16, x.c.pivot + x.yb + 0.02, 0.24, -0.7); p.tz = -0.18; p.ty = -0.15; p.gx = -0.9; p.gy = 0.2; p.g = menton(x); p.ai = t % 2.6 > 1.5 ? 0.5 : 0; p.yeux = t % 2.6 > 2 ? 'mi' : 'ouvert'; x.une('b' + floor(t / 2.6), t % 2.6 > 1.5, () => x.dire('bip', 1)); }, // le robot lui souffle
    repondu(t, p, x) { p.yeux = 'malin'; p.g = hanche(x); p.px = -0.14; p.rz = 0.05; p.tz = 0.1 + 0.05 * S(t * 2); p.ai = 0.4; p.d = [1.6, 0.5, 0.35, 1.15]; p.jd = [0.18, 0, 0, 1]; p.jg = [-0.05, 0, 0, 1]; x.une('c' + floor(t / 3), t > 0.8, () => x.emettre('coeur', 1, { y: x.hauteur, large: 0.3 })); },
    joie(t, p, x) { // la danse du robot, en duo avec le vrai
      const q = floor(t * 3.4), k = doux(((t * 3.4) % 1) / 0.3), P = [[1.57, 1.57, 0], [1.57, -1.4, 0.2], [0.5, 1.2, 0.6], [1.57, 0, 0], [1.2, -1.5, 0.9]], a = P[q % 5], b = P[(q + 1) % 5]; p.g = [...va(a, b, k), 1.05]; p.d = [...va([1.57, 1.1, 0.3], [1.4, 0.2, 0.6], (q % 2 ? 1 - k : k)), 1.15]; const s = q % 2 ? 1 : -1; p.ty = va(-s, s, k) * 0.45; p.tz = va(s, -s, k) * 0.12; p.dx = va(-s, s, k) * 0.07; p.ry = va(-s, s, k) * 0.3; p.dy = 0.05 * S(k * PI); p.yeux = q % 4 < 2 ? 'joie' : 'malin'; p.bouche = 'rire'; p.ai = 1; x.une('b' + q, true, () => x.dire(q % 2 ? 'bip' : 'clic', 1)); x.une('n' + floor(q / 3), true, () => x.emettre('note', 2, { y: x.hauteur, large: 0.5 })); },
    peine(t, p, x) { const k = doux((t - 0.35) / 0.3); p.yeux = t < 1.4 ? 'ouvert' : 'triste'; p.o = 1.35 - 0.3 * doux((t - 1.2) / 0.4); p.bouche = t < 1.4 ? 'oh' : 'grimace'; p.pz = 0.3 * (t < 0.35 ? doux(t / 0.3) : 1 - 0.6 * k); p.g = va(PEND, [0.55, -1.1, -1.1, 0.95], k); p.d = va([1.4, 0.45, 0.6, 1.2], [1.0, 0.5, 0.5, 1.1], k); p.jg = [-0.09 * k, 0, 0, 1]; p.jd = [-0.09 * k, 0, 0.1 * k, 1]; p.ty = 0.55 * S(t * 2.2) * k; p.dx = 0.06 * S(t * 3) * k; p.ai = t > 1.2 ? 1 : 0; x.une('c', t > 0.33, () => { x.dire('clac'); x.emettre('confetti', 3, { y: x.hauteur * 0.3, z: -0.3 }); }); x.une('r', t > 1.3, () => x.dire('ricane')); }, // le pantalon a cédé ; le robot, lui, rit
    gestes: {
      tic: [2.5, (k, p, x) => { const e = cloche(k, 0.15, 0.82), j = cloche((k - 0.35) / 0.2, 0.2, 0.4) + cloche((k - 0.58) / 0.2, 0.2, 0.4); p.g = va(p.g, vise(x, 0.24, x.c.tronc.H * (0.72 + 0.12 * j), 0.85, 0.3), e); p.px = -0.16 * e; p.tz = 0.16 * e; p.yeux = k > 0.3 ? 'malin' : 'ouvert'; p.ai = k > 0.6 ? 1 : 0; [0.36, 0.59].forEach((c) => x.une('p' + c, k > c, () => { x.dire('clic'); x.emettre('coeur', 1, { x: -0.3, y: x.hauteur * 0.5, z: 0.8 }); })); x.une('r', k > 0.7, () => x.dire('bip', 2)); }], // pan, pan, œillade
      bis: [2.7, (k, p, x, s) => { const e = cloche(k, 0.15, 0.8); p.g = va(p.g, vise(x, 0.08 + 0.05 * S(s * 16), x.c.tronc.H * 0.96, 0.42, -1.2), e); p.tx = -0.2 * e; p.tz = 0.13 * S(s * 8) * e; p.yeux = 'ferme'; p.bouche = 'grimace'; p.e = 1 + 0.08 * e; p.to = 0.1 * S(s * 8) * e; x.une('g', k > 0.2, () => x.dire('gloup')); x.une('p', k > 0.78, () => { x.dire('pop'); x.emettre('goutte', 3, { y: x.hauteur }); }); }], // le col est vraiment très serré
      salut: [2.1, (k, p, x) => { const a = k < 0.45, e = cloche(k, 0.2, 0.8); p.g = va(p.g, a ? bouche(x, -0.02, 0.6, 0.02) : [1.6, 0.3, 0.9, 1.2], e); p.pz = 0.12 * e; p.yeux = a ? 'ferme' : 'malin'; p.tz = a ? 0 : 0.15; x.une('b', k > 0.42, () => { x.dire('bisou'); x.emettre('coeur', 3, { y: x.hauteur * 0.65, z: 0.7 }); }); }],
    },
  },
  // ---------------------------------------------------------------- Palier Quatre : naturelle, posée, un peu fatiguée de vous
  voisine: {
    voix: { f: 275, w: 'triangle', v: 'aeao', vit: 1, chute: 0.05 }, rythme: 5.5,
    repos(t, p, x) { const s = S(t * 0.85); p.g = tient(x); p.d = tient(x); p.dx = 0.05 * s; p.px = -0.08 * s; p.rz = 0.03 * s; p.tz = 0.1 * S(t * 0.85 + 0.6); p.ty = 0.18 * S(t * 0.5); p.gx = 0.5 * S(t * 0.5); p.yeux = t % 6.2 > 5.4 ? 'mi' : 'ouvert'; p.jd = [0.06, 0, 0, 1]; },
    pense(t, p, x) { p.g = tient(x); p.d = menton(x); p.tz = 0.14; p.gx = 0.7 * S(t * 0.8); p.gy = 0.7; p.px = 0.06; p.yeux = t % 4 > 3 ? 'mi' : 'ouvert'; p.bouche = t % 4 > 3 ? 'plat' : 'repos'; p.jd = [0.05, 0, 0.1 * max(0, S(t * 5)), 1]; },
    repondu(t, p, x) { p.g = tient(x); p.d = tient(x); p.tx = 0.08 * S(t * 3); p.yeux = 'joie'; p.dy = 0.02 * bat(t * 3); p.tz = 0.08; },
    joie(t, p, x) { // le linge s'envole, une pirouette, tout retombe plié (ou presque)
      const T = t % 2.7, h = T < 1.5 ? 4 * (T / 1.5) * (1 - T / 1.5) : 0; p.ai = 1.5 * h; p.yeux = 'joie'; p.bouche = 'rire'; if (T < 1.5) { p.g = va(tient(x), [2.3, 0.3, 0.3, 1.2], cloche(T / 1.5, 0.15, 0.7)); p.d = [...p.g]; p.tx = -0.25 * h; p.dy = 0.18 * h; p.e = 1 + 0.06 * h; } else { p.g = tient(x); p.d = tient(x); const q = S((T - 1.5) * 10.5); p.px = 0.16 * q; p.dx = 0.08 * q; p.tz = -0.12 * q; p.dy = 0.05 * bat((T - 1.5) * 10.5); } x.une('c' + floor(t / 2.7), true, () => { x.dire('cri', 'content'); x.dire('froufrou'); }); x.une('v' + floor(t / 2.7), T > 0.3, () => x.emettre('confetti', 8, { y: x.hauteur * 0.8 })); x.une('p' + floor(t / 2.7), T > 1.5, () => x.dire('pouf')); },
    peine(t, p, x) { const k = doux((t - 0.2) / 0.5), h = cloche((t - 0.5) / 1.4, 0.2, 0.7); p.yeux = t < 1.9 ? 'mi' : 'triste'; p.bouche = t < 1.9 ? 'plat' : 'triste'; p.g = va(tient(x), [0.95, 1.0, 0.5, 1], h); p.d = va(tient(x), [0.95, 1.0, 0.5, 1], h); p.e = 1 + 0.05 * h - 0.04 * k; p.tz = 0.2 * h; p.tx = 0.12 * k; p.ty = -0.3 * S(t * 3.4) * k; x.une('s', t > 0.5, () => x.dire('soupir')); x.une('g', t > 2.1, () => x.emettre('goutte', 2, { y: x.hauteur * 0.9 })); }, // hausse les épaules : ça arrive
    gestes: {
      tic: [2.8, (k, p, x) => { const e = cloche(k, 0.15, 0.85), j = cloche((k - 0.25) / 0.16, 0.3, 0.6) + cloche((k - 0.45) / 0.16, 0.3, 0.6); p.g = va(p.g, vise(x, 0.44, x.c.tronc.H * 1.0, 0.72 + 0.2 * j, 0.1), e); p.tz = k > 0.65 ? -0.2 : 0.06; p.yeux = k > 0.65 ? 'mi' : 'ouvert'; p.bouche = k > 0.65 ? 'plat' : 'repos'; p.pz = 0.06 * e; [[0.27, 3], [0.47, 0]].forEach(([c, n]) => x.une('d' + c, k > c, () => { x.dire('bip', n ? 1 : 2); x.emettre('note', 1, { x: -0.3, y: x.hauteur * 0.62, z: 0.8 }); })); }], // ding, dong : tout simplement
      bis: [3, (k, p, x, s) => { const e = cloche(k, 0.15, 0.85); p.or = k > 0.12 && k < 0.88 ? 1 : 0; p.g = va(p.g, vise(x, 0.3, x.c.tronc.H * 1.12 + 0.02 * S(s * 5), 0.55, -0.6), e); p.gx = -0.6; p.gy = 0.2; p.ty = -0.3 * e; p.tz = (k > 0.5 ? 0.24 : -0.14) * e; p.yeux = k > 0.6 ? 'mi' : 'ouvert'; p.bouche = k > 0.6 ? 'plat' : 'oh'; x.une('h', k > 0.5, () => x.emettre('hein', 1, { y: x.hauteur + 0.15 })); }], // la chaussette orpheline
      salut: [2, (k, p, x, s) => { const e = cloche(k); p.d = va(p.d, [1.95, 0.3 + 0.4 * S(s * 10), 0.3, 1.35], e); p.tz = -0.14 * e; p.px = -0.06 * e; p.yeux = 'joie'; p.bouche = 'rire'; x.une('c', k > 0.1, () => x.dire('cri', 'appel')); }],
    },
  },
  // ---------------------------------------------------------------- Synapse : impassible, exacte, joyeuse par intermittence
  neurologue: {
    voix: { f: 245, w: 'square', v: 'eaea', vit: 1.05, chute: -0.12 }, rythme: 6.5,
    repos(t, p, x) { const q = floor(t / 2.8) % 3; p.e = 1 + 0.006 * S(t * 1.6); p.tz = [0, 0.1, 0][q]; p.ty = [0, 0, 0.22][q]; p.g = vise(x, 0.02, x.c.tronc.H * 0.42, 0.46, -1.4); p.d = [1.05, 0.5, 0.65, 1.1]; p.o = 1.05; p.jg = [-0.02, 0, 0, 1]; p.jd = [-0.02, 0, 0, 1]; },
    pense(t, p, x) { const q = floor(t * 1.4) % 4; p.g = vise(x, 0.24, x.c.tronc.H * (0.82 + 0.07 * (q % 2)), 0.6 + 0.04 * q, -0.8); p.gx = [-0.7, 0.7, -0.7, 0][q]; p.gy = [0.7, 0.7, 0.1, -0.2][q]; p.tz = 0.06; p.ai = 0.12 * bat(t * 4); p.bouche = 'plat'; x.une('c' + floor(t * 1.4), q !== 3, () => x.dire('clic')); }, // aligne des chiffres dans l'air
    repondu(t, p, x) { p.g = vise(x, 0.0, x.c.tronc.H * 0.42, 0.46, -1.4); p.tx = 0.14 * cloche((t % 3) / 3, 0.1, 0.25); p.yeux = 'ouvert'; p.bouche = 'plat'; p.gx = 0; p.d = [1.05, 0.5, 0.65, 1.1]; },
    joie(t, p, x) { // rien. Rien. Puis un poing levé, une demi-seconde de fête, et plus rien
      const T = t % 3.2, f = T > 1 && T < 2.4, k = cloche((T - 1) / 1.4, 0.08, 0.86); if (!f) { p.bouche = 'plat'; p.g = PEND; p.o = 1.1; p.tz = 0; p.gx = T < 1 ? 0.6 * S(T * 6) : 0; } else { p.yeux = 'joie'; p.bouche = 'rire'; p.g = va(PEND, [2.75, 0.1, 0.1, 1.25], k); p.d = va([1.05, 0.5, 0.65, 1.1], [2.5, 0.25, 0.1, 1.25], k); p.dy = 0.34 * bat((T - 1) * 6.7) * k; p.ry = 0.25 * S((T - 1) * 9) * k; p.jd = [0.45 * k, -0.8 * k, 0, 1]; p.ai = 0.4 * bat((T - 1) * 6.7); } x.une('y' + floor(t / 3.2), T > 1, () => { x.dire('cri', 'content'); x.emettre('confetti', 10, { y: x.hauteur }); x.emettre('eclair', 3, { x: 0.6, y: x.hauteur }); }); x.une('c' + floor(t / 3.2), T > 2.4, () => x.dire('clic')); },
    peine(t, p, x) { const k = doux(t / 0.5), m = cloche((t - 0.6) / 1.3, 0.2, 0.75); p.yeux = t < 2.1 ? 'mi' : 'triste'; p.bouche = 'plat'; p.g = va(PEND, vise(x, 0.08, x.c.pivot + x.yb + 0.24, 0.6, -1), m); p.tx = 0.12 * k + 0.08 * S(t * 3) * m; p.ai = 0.85 * k; p.d = va([1.05, 0.5, 0.65, 1.1], [0.9, 0.45, 0.5, 1.05], k); p.e = 1 - 0.03 * k; x.une('h', t > 0.4, () => x.dire('soupir')); x.une('d', t > 0.2, () => x.dire('boing', 0.5)); }, // remonte ses lunettes : c'était dans la marge d'erreur
    gestes: {
      tic: [2.8, (k, p, x, s) => { const e = cloche(k, 0.12, 0.86); p.g = va(p.g, vise(x, 0.24, x.c.pivot + 0.08 + 0.03 * S(s * 8), 0.62, -0.8), e); p.ty = -0.26 * S(s * 5.5) * e; p.bouche = S(s * 13) > 0 ? 'parle' : 'plat'; p.pz = 0.08 * e; p.o = 1.15; x.une('v', k > 0.12, () => x.dire('parle', 6)); }], // statistiquement, tu vas te tromper
      bis: [2.6, (k, p, x, s) => { const e = cloche(k, 0.18, 0.84), q = bat(s * 4.6); p.d = va(p.d, vise(x, 0.2, x.c.tronc.H * 0.62, 0.62, -1), e); p.g = va(p.g, vise(x, -0.08, x.c.tronc.H * 0.7 + 0.03 * q, 0.66, -1.2), e); p.ai = q * e; p.yeux = q > 0.6 ? 'ferme' : 'ouvert'; p.tx = 0.12 * e; [0.22, 0.44, 0.66].forEach((c, i) => x.une('c' + c, k > c, () => x.dire('pop', i))); }], // le cerveau antistress
      salut: [1.9, (k, p, x, s) => { const e = cloche(k, 0.2, 0.75); p.g = va(p.g, vise(x, 0.12, x.c.tronc.H * (0.55 + 0.1 * (k > 0.3 && k < 0.7 ? S(s * 13) : 0)), 0.92, 0.25), e); p.tx = 0.08 * e; p.bouche = 'plat'; p.yeux = 'ouvert'; x.une('c', k > 0.12, () => x.dire('cri', 'appel')); }], // deux secousses de main réglementaires
    },
  },
};
void [devantSoi, LEVE, joue, plaque, surBras, boutonne];
