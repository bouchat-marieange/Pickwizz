// Les chaussures. On mesure d'abord le pied (patte, sabot, griffes…) sur la peau du personnage, puis on
// fabrique la chaussure autour. Une semelle épaisse rehausse vraiment le personnage : rien ne s'enfonce dans le sol.
// Un personnage sans jambes les porte quand même… à sa façon.
import { THREE, geo, detail, fuseau, relief, etoile, eclairForme } from './outils.js';

const { sin: S, cos: C, PI, abs, max, min, sqrt } = Math, TAU = PI * 2;
const CREME = '#FFF3E0', NUIT = '#23274A', OR = '#FFC233', BLANC = '#FFFFFF', MARINE = '#171A42';
const tour = (n, f) => Array.from({ length: n }, (_, i) => f(i / n, i));

// Boîte du pied, dans le repère de la cheville
function mesurer(p) {
  if (!p.jambes) return { w: 0.17, h: 0.11, a: 0.12, z0: -0.12, z1: 0.26, r: 0.12, haut: 0.24 };
  const b = p.jambes[1], { g } = p.tissu, P = g.attributes.position.array, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, k = p.chair.os.indexOf(b.bout), M = b.bout.matrixWorld.clone().invert(), v = new THREE.Vector3(), B = new THREE.Box3();
  for (let i = 0; i < P.length / 3; i++) { let w = 0; for (let j = i * 4; j < i * 4 + 4; j++) if (si[j] === k) w += sw[j]; if (w > 0.55) B.expandByPoint(v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).applyMatrix4(M)); }
  const X = new THREE.Box3(); b.bout.children.forEach((o) => o.userData.revers || o.traverse((x) => { if (!x.isMesh) return; const q = x.geometry.attributes.position; for (let i = 0; i < q.count; i++) X.expandByPoint(v.fromBufferAttribute(q, i).applyMatrix4(x.matrixWorld).applyMatrix4(M)); })); if (!X.isEmpty()) B.union(X); // pattes en métal du robot, serres du perroquet…
  const r = p.c.pattes?.r ?? 0.155; if (B.isEmpty()) return { w: r * 1.1, h: r * 0.66, a: r * 0.5, z0: -r, z1: r * 1.8, r, haut: b.long };
  return { w: max(abs(B.min.x), abs(B.max.x)), wi: abs(B.min.x), h: -B.min.y, a: max(0.045, B.max.y * 0.8), z0: min(B.min.z, -r), /* tyrannosaure, yéti : le talon, c'est le bout de la jambe */ z1: B.max.z, r, haut: b.long };
}
// Dans une chaussure, la peau se resserre autour de la cheville et descend jusque dans le soulier : le pied, lui, ne se voit plus (aucun orteil ne traverse).
// Pied nu dans une tong ou une sandale : on garde tout, on aplatit seulement ce qui passerait sous la semelle
const chausses = new WeakMap(), nus = new WeakMap();
// Rayon de la cheville à la hauteur y : celui de la jambe, plus fin vers le bas pour entrer dans le soulier
const fin = (m, y) => { const t = min(1, max(0, (m.a * 0.7 - y) / (m.a * 0.7 + m.h * 0.45))); return m.r * (1 - 0.3 * t * t * (3 - 2 * t)); };
function dechausser(p, m, nu = false) {
  const os = (o) => p.chair.os.indexOf(o), pied = new Set(p.jambes.map((b) => os(b.bout))), jambe = new Map(p.jambes.flatMap((b) => { const I = b.bout.matrixWorld.clone().invert(); return [...b.os, b.bout].map((o) => [os(o), I]); })), vus = nu ? nus : chausses, a = new THREE.Vector3(), M = new THREE.Matrix4();
  for (const o of [p.peau, p.poils]) {
    if (!o) continue; const g = o.geometry;
    if (!vus.has(g)) {
      const si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, n = si.length / 4, dedans = new Uint8Array(n), pos = g.attributes.position.clone(), nor = g.attributes.normal.clone();
      for (let v = 0; v < n; v++) {
        let w = 0, q = 0, I = null; for (let i = v * 4; i < v * 4 + 4; i++) if (sw[i] > 0 && jambe.has(si[i])) { q += sw[i]; I = jambe.get(si[i]); if (pied.has(si[i])) w += sw[i]; }
        if (!I || (q <= 0.5 && w < 0.02)) continue; a.fromBufferAttribute(pos, v).applyMatrix4(I);
        if (nu) { if (a.y >= -m.h) continue; a.y = -m.h; a.applyMatrix4(M.copy(I).invert()); pos.setXYZ(v, a.x, a.y, a.z); continue; }
        if (a.y < (o === p.poils ? 0 : -m.h * 0.75)) { dedans[v] = 1; continue; } // le poil s'arrête au bord du soulier
        const d = Math.hypot(a.x, a.z), l = fin(m, a.y) + 0.6 * max(0, a.y - m.a * 1.3); if (d <= l) continue;
        const k = l / d; a.x *= k; a.z *= k; M.copy(I).invert(); a.applyMatrix4(M); pos.setXYZ(v, a.x, a.y, a.z); a.fromBufferAttribute(nor, v).transformDirection(I); a.y *= 0.2; a.normalize().transformDirection(M); nor.setXYZ(v, a.x, a.y, a.z);
      }
      const I = g.index.array, idx = []; for (let i = 0; i < I.length; i += 3) if (!dedans[I[i]] && !dedans[I[i + 1]] && !dedans[I[i + 2]]) idx.push(I[i], I[i + 1], I[i + 2]);
      const q = g.isInstancedBufferGeometry ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry(); for (const [k, x] of Object.entries(g.attributes)) q.setAttribute(k, k === 'position' ? pos : k === 'normal' ? nor : x); q.setIndex(idx); if (g.isInstancedBufferGeometry) q.instanceCount = g.instanceCount; q.userData.partage = true; vus.set(g, q);
    }
    o.geometry = vus.get(g);
  }
}
// Dessus de chaussure : un galet à fond plat, plus bas vers la pointe
function coque(p, m, c, { g = 0.022, pointe = 0.35, bec = 0, large = 1, long = 0, haut = 0, mat = 'vinyle', talon = 0 } = {}) {
  const q = new THREE.SphereGeometry(1, detail(36), detail(22, 7)), P = q.attributes.position, L = (m.z1 - m.z0) / 2 + g + long / 2, zc = (m.z1 + m.z0) / 2 + long / 2, W = (m.w + g) * large, B = -m.h, H = m.h + m.a + haut;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), y = max(P.getY(i), -0.45), t = (y + 0.45) / 1.45, av = (z + 1) / 2; P.setXYZ(i, x * W * (1 - 0.12 * (1 - av)) * (1 + 0.08 * (y < 0 ? 1 : 0)), B + t * H * (1 - pointe * av ** 1.5) + bec * max(0, z) ** 4, zc + z * L); }
  q.computeVertexNormals(); void talon; return p.piece(q, c, {}, mat);
}
// Semelle : contour du pied, épaisse de t, posée sous le pied
function semelle(p, m, c, t, { g = 0.03, large = 1, long = 0, mat = 'vinyle', bec = 0, cambre = 0 } = {}) {
  const L = (m.z1 - m.z0) / 2 + g + long / 2, zc = (m.z1 + m.z0) / 2 + long / 2, W = (m.w + g) * large, s = new THREE.Shape(); tour(detail(40, 14), (k, i) => { const a = k * TAU, x = Math.sign(C(a)) * abs(C(a)) ** 0.8 * W * (1 - 0.1 * (1 - S(a)) * 0.5 - cambre * max(0, 1 - ((S(a) + 0.15) / 0.4) ** 2)), y = Math.sign(S(a)) * abs(S(a)) ** 0.85 * L; s[i ? 'lineTo' : 'moveTo'](x, y); }); s.closePath();
  const q = relief(s, max(0.01, t - 0.012), 0.006); q.rotateX(PI / 2); q.translate(0, 0, zc); if (bec) { const P = q.attributes.position; for (let i = 0; i < P.count; i++) { const z = (P.getZ(i) - zc) / L; P.setY(i, P.getY(i) + bec * max(0, z) ** 4); } q.computeVertexNormals(); }
  return p.piece(q, c, { p: [0, -m.h - t / 2 + 0.004, 0] }, mat);
}
// Tige : la partie qui monte autour de la cheville
function tige(p, m, c, h, { g = 0.03, evase = 1.06, mat = 'vinyle2', fond = 0 } = {}) {
  const H = min(h, m.haut * 0.9 + 0.02), r = m.r + g, q = new THREE.CylinderGeometry(r * evase, r * 1.03, H, detail(30), detail(4, 2), true); q.translate(0, H / 2 - 0.03 + fond, 0); const o = new THREE.Group(); o.add(p.piece(q, c, {}, mat)); o.haut = H - 0.03 + fond; o.r = r * evase; return o;
}
const bourrelet = (p, r, y, e, c, mat, o = {}) => p.piece(geo.tore(e / r), c, { p: [0, y, 0], r: [PI / 2, 0, 0], s: [r, r, r * (o.haut || 1)] }, mat);
// Point du dessus du pied, en remontant du bout vers la cheville (k de 0 à 1)
const cou = (m, k, off = 0.022, pointe = 0.35) => { const L = (m.z1 - m.z0) / 2 + 0.022, zc = (m.z1 + m.z0) / 2, z = 0.72 - 0.72 * k, y = -m.h + (m.h + m.a) * ((sqrt(max(0, 1 - z * z)) + 0.45) / 1.45) * (1 - pointe * ((z + 1) / 2) ** 1.5); return [0, y + off * 0.45, zc + z * L]; };
const lacets = (p, g, m, c, n = 3) => { for (let i = 0; i < n; i++) { const [, y, z] = cou(m, 0.35 + (i / n) * 0.62), w = m.w * 0.42; g.add(p.piece(fuseau([[-w, y - 0.012, z], [0, y + 0.014, z + 0.006], [w, y - 0.012, z]], 0.012, 0.012, { seg: 10, cotes: 6 }), c, { ombre: false })); } };

// Vers l'intérieur, une chaussure ne dépasse jamais le pied de plus de 4,5 cm : chaque morceau trop large est resserré de ce côté-là
function serrer(g, m) {
  const lim = (m.wi ?? m.w) + 0.045, M = new THREE.Matrix4(), I = new THREE.Matrix4(), v = new THREE.Vector3(); g.updateMatrixWorld(true); const G = g.matrixWorld.clone().invert();
  g.traverse((o) => { if (!o.isMesh) return; const P = o.geometry.attributes.position; M.copy(G).multiply(o.matrixWorld); let x = 0; for (let i = 0; i < P.count; i++) x = max(x, -v.fromBufferAttribute(P, i).applyMatrix4(M).x); if (x <= lim) return; I.copy(M).invert(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); if (v.x < 0) { v.x *= lim / x; v.applyMatrix4(I); P.setXYZ(i, v.x, v.y, v.z); } } P.needsUpdate = true; });
}
// f(p, groupe, mesures, côté) fabrique une chaussure ; talon : épaisseur de la semelle
export const paire = (nom, talon, f, mode = false) => ({ nom, poser(p) {
  const nu = mode === true, m = mesurer(p), t = typeof talon === 'function' ? talon(m) : talon;
  if (p.jambes) { p.jambes.forEach((b, i) => { if (!nu) b.bout.remove(...b.bout.children.filter((o) => !o.userData.revers)); const g = p.groupe(b.bout); f(p, g, m, i ? 1 : -1, t); serrer(g, m); }); dechausser(p, m, nu); p.rehausse(t); return; }
  // Sans jambes : les chaussures sont là, et elles marchent toutes seules
  const vole = p.corps.position.y > 0.42; [-1, 1].forEach((s) => { const g = p.groupe(p.racine, s * 0.23, vole ? p.jambe - 0.22 : m.h + t, p.f.p === 'pieuvre' ? 0.7 : 0.12); g.scale.setScalar(vole ? 0.82 : 1); f(p, g, m, s, t); const y0 = g.position.y; p.anime((h) => { g.position.y = y0 + 0.05 * max(0, S(h * 3 + (s > 0 ? PI : 0))); g.rotation.x = -0.25 * max(0, S(h * 3 + (s > 0 ? PI : 0))) + (vole ? 0.35 : 0); }); });
} });

export const pieds = {
  baskets: paire('Baskets montantes', 0.045, (p, g, m) => {
    const c = '#E23B4E'; g.add(coque(p, m, c), semelle(p, m, '#FFFDF6', 0.055), semelle(p, m, '#2B4C9E', 0.014, { g: 0.034 })); const t = tige(p, m, c, 0.14); g.add(t, bourrelet(p, t.r, t.haut, 0.018, '#FFFDF6'));
    const [, , z] = cou(m, 0); g.add(p.piece(geo.boule(20), '#FFFDF6', { p: [0, -m.h + 0.012, z - 0.01], s: [m.w * 0.82, m.h * 0.75, (m.z1 - z) + 0.03] })); lacets(p, g, m, '#FFFDF6'); g.add(p.piece(relief(eclairForme(), 0.2, 0.08), OR, { p: [m.w + 0.022, -m.h * 0.1, m.z0 * 0.2], r: [0, PI / 2, 0], s: 0.05 }));
  }),
  // Baskets montantes en toile : bout et bande de caoutchouc blanc, œillets, surpiqûres, écusson rond à la cheville
  toile: paire('Baskets en toile', 0.045, (p, g, m) => {
    const c = '#23232F', B = '#FFFDF6'; g.add(coque(p, m, c, { mat: 'tissu' }), semelle(p, m, B, 0.055), semelle(p, m, '#D8283F', 0.009, { g: 0.0335 })); const t = tige(p, m, c, 0.2, { mat: 'tissu' }), [, , z] = cou(m, 0); g.add(t, bourrelet(p, t.r, t.haut, 0.013, B));
    g.add(p.piece(geo.boule(24), B, { p: [0, -m.h + 0.02, z - 0.005], s: [m.w * 0.9, m.h * 0.86, (m.z1 - z) + 0.04] }), p.piece(geo.boule(20), '#ECE6D8', { p: [0, -m.h - 0.004, z + 0.012], s: [m.w * 0.98, m.h * 0.42, (m.z1 - z) + 0.044] })); lacets(p, g, m, B, 4);
    p.paire((s) => { for (let i = 0; i < 4; i++) { const [, y, q] = cou(m, 0.35 + (i / 4) * 0.62); g.add(p.piece(geo.boule(8), '#D5DBE8', { p: [s * m.w * 0.44, y - 0.008, q], s: 0.013 }, 'metal')); } const e = p.groupe(g, s * (t.r - 0.002), t.haut * 0.55, 0); e.rotation.y = s * PI / 2; e.add(p.piece(geo.cyl(1, 1, 24), B, { r: [PI / 2, 0, 0], s: [0.05, 0.014, 0.05] }), p.piece(relief(etoile(4, 1, 0.36), 0.2, 0.06), '#2B4C9E', { p: [0, 0, 0.008], s: 0.036 })); });
    g.add(p.piece(fuseau([[0, -m.h + 0.02, m.z0 - 0.028], [0, 0, m.z0 - 0.026], [0, t.haut * 0.6, -t.r - 0.004]], 0.013, 0.011), B));
  }),
  lumineuses: paire('Baskets lumineuses', 0.06, (p, g, m, s) => {
    g.add(coque(p, m, '#F4F6FC', { mat: 'soyeux' }), semelle(p, m, '#FFFFFF', 0.03)); const l = semelle(p, m, s > 0 ? '#3FF0D8' : '#FF5DC8', 0.04, { g: 0.034, mat: 'lueur' }); l.position.y -= 0.03; l.userData.libre = true; g.add(l); lacets(p, g, m, s > 0 ? '#3FF0D8' : '#FF5DC8');
    const t0 = tige(p, m, '#F4F6FC', 0.1, { mat: 'tissu' }); g.add(t0, bourrelet(p, t0.r, t0.haut, 0.022, s > 0 ? '#3FF0D8' : '#FF5DC8', 'lueur')); p.anime((t) => { l.scale.setScalar(1 + 0.03 * max(0, S(t * 7 + s))); l.visible = S(t * 5 + s * 1.4) > -0.8; });
  }),
  bottes: paire('Bottes de pluie', 0.04, (p, g, m) => {
    const c = '#2EA36B'; g.add(coque(p, m, c, { mat: 'vernis', g: 0.028 }), semelle(p, m, '#1C5F42', 0.045)); const t = tige(p, m, c, 0.26, { mat: 'vernis', g: 0.045, evase: 1.12 }); g.add(t, bourrelet(p, t.r, t.haut, 0.02, '#F8C21C'));
    p.paire((s) => { const [, y, z] = cou(m, 0.25); g.add(p.piece(geo.boule(14), BLANC, { p: [s * m.w * 0.42, y + 0.025, z], s: 0.034 }), p.piece(geo.boule(10), MARINE, { p: [s * m.w * 0.42, y + 0.032, z + 0.024], s: 0.017 })); }); // une petite grenouille sur chaque pied
  }),
  rangers: paire('Rangers cloutées', 0.07, (p, g, m) => {
    const c = '#24222E'; g.add(coque(p, m, c, { mat: 'blouson', g: 0.028, pointe: 0.25 }), semelle(p, m, '#121118', 0.05), semelle(p, m, '#F2C230', 0.008, { g: 0.036 })); const t = tige(p, m, c, 0.2, { mat: 'blouson', g: 0.034 }); g.add(t, bourrelet(p, t.r, t.haut, 0.02, '#38354A'));
    for (let i = 0; i < 9; i++) { const k = i / 8, z = m.z0 + (m.z1 - m.z0) * k; g.add(p.piece(geo.boite(0.1), '#121118', { p: [0, -m.h - 0.056, z], s: [(m.w + 0.02) * 2 * sqrt(max(0.1, 1 - (k * 2 - 1) ** 2 * 0.75)), 0.03, 0.026] })); } lacets(p, g, m, '#F2C230', 3);
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; g.add(p.piece(geo.cone(8), '#D5DBE8', { p: [S(a) * (t.r + 0.012), t.haut - 0.045, C(a) * (t.r + 0.012)], r: [PI / 2, 0, -a], s: [0.016, 0.034, 0.016] }, 'metal')); }
  }),
  // Bottines de chantier : nubuck jaune foncé, col matelassé brun, semelle épaisse à gros crampons
  chantier: paire('Bottines de chantier', 0.075, (p, g, m) => {
    const c = '#AE7A12', b = '#4A2F1B', n = '#241A14'; g.add(coque(p, m, c, { mat: 'tissu', g: 0.032, pointe: 0.18 }), semelle(p, m, '#C6952F', 0.018, { g: 0.04 }), semelle(p, m, n, 0.05, { g: 0.044 })); const t = tige(p, m, c, 0.2, { mat: 'tissu', g: 0.04, evase: 1.08 }); g.add(t, bourrelet(p, t.r, t.haut - 0.006, 0.034, b, 'blouson'));
    for (let i = 0; i < 6; i++) { const k = i / 5, z = m.z0 + (m.z1 - m.z0) * k; g.add(p.piece(geo.boite(0.15), n, { p: [0, -m.h - 0.056, z], s: [(m.w + 0.035) * 2 * sqrt(max(0.15, 1 - (k * 2 - 1) ** 2 * 0.72)), 0.04, 0.042] })); }
    const [, , zb] = cou(m, 0); g.add(p.piece(geo.boule(22), '#9C6A0E', { p: [0, -m.h + 0.03, zb - 0.012], s: [m.w * 0.98, m.h * 0.95, (m.z1 - zb) + 0.045] }, 'tissu')); lacets(p, g, m, '#F0D9A4', 3);
    p.paire((s) => { for (let i = 0; i < 3; i++) { const [, y, z] = cou(m, 0.35 + (i / 3) * 0.62); g.add(p.piece(geo.boule(8), '#8E97A8', { p: [s * m.w * 0.46, y - 0.004, z], s: 0.016 }, 'metal')); } for (let i = 0; i < 2; i++) g.add(p.piece(geo.boule(8), '#8E97A8', { p: [s * 0.045, t.haut * (0.35 + i * 0.35), t.r + 0.006], s: [0.018, 0.012, 0.014] }, 'metal'), p.piece(fuseau([[-0.045, t.haut * (0.35 + i * 0.35), t.r + 0.004], [0, t.haut * (0.42 + i * 0.35), t.r + 0.016], [0.045, t.haut * (0.35 + i * 0.35), t.r + 0.004]], 0.01, 0.01, { seg: 8, cotes: 6 }), '#F0D9A4', { ombre: false })); g.add(p.piece(geo.boite(0.2), b, { p: [s * (t.r + 0.004), t.haut * 0.5, -0.01], r: [0, s * PI / 2, 0], s: [0.075, 0.04, 0.012] }, 'blouson')); });
    g.add(p.piece(fuseau([[0, t.haut - 0.02, -t.r - 0.004], [0, t.haut + 0.05, -t.r - 0.02], [0, t.haut - 0.005, -t.r + 0.03]], 0.012, 0.012, { cotes: 7 }), b));
  }),
  santiags: paire('Santiags', 0.05, (p, g, m) => {
    const c = '#A2582C'; g.add(coque(p, m, c, { mat: 'blouson', long: 0.09, pointe: 0.5, bec: 0.035 }), semelle(p, m, '#4A2614', 0.03, { long: 0.09, bec: 0.035 }), p.piece(geo.boite(0.2), '#4A2614', { p: [0, -m.h - 0.03, m.z0 + 0.035], s: [m.w * 1.5, 0.05, 0.1] }), p.piece(geo.cone(16), '#D5DBE8', { p: [0, -m.h + 0.03, m.z1 + 0.075], r: [PI / 2, 0, 0], s: [0.035, 0.06, 0.03] }, 'metal'));
    const t = tige(p, m, c, 0.27, { mat: 'blouson', g: 0.045, evase: 1.16 }); g.add(t); g.add(p.piece(fuseau(tour(25, (k) => { const a = k * TAU * (25 / 24); return [S(a) * t.r, t.haut + 0.022 * C(a * 2) - 0.004, C(a) * t.r]; }), 0.016, 0.016, { seg: 48, cotes: 7 }), '#F1D2A0')); p.paire((s) => g.add(p.piece(relief(etoile(5, 1, 0.45), 0.25, 0.1), '#F1D2A0', { p: [s * (t.r - 0.004), t.haut - 0.09, 0], r: [0, s * PI / 2, 0], s: 0.045 })));
    const e = p.groupe(g, 0, -m.h * 0.2, m.z0 - 0.055); e.add(p.piece(relief(etoile(8, 1, 0.5), 0.2, 0.05), OR, { r: [0, PI / 2, 0], s: 0.05 }, 'metal')); p.anime((h) => { e.rotation.x = h * 2; });
  }),
  chaussons: paire('Chaussons lapin', 0.035, (p, g, m) => {
    g.add(coque(p, m, '#F9B9CC', { mat: 'velours', g: 0.05, pointe: 0.15 }), semelle(p, m, '#E58FAA', 0.04, { g: 0.045, mat: 'tissu' }), bourrelet(p, m.r + 0.03, m.a * 0.55, 0.035, '#FFF1F4', 'velours')); const [, y, z] = cou(m, 0.12, 0.09);
    p.paire((s) => { const o = p.groupe(g, s * m.w * 0.4, y - 0.01, z - 0.02); o.add(p.piece(fuseau([[0, 0, 0], [s * 0.02, 0.1, -0.02], [s * 0.05, 0.17, -0.02]], 0.03, 0.014, { milieu: 0.042 }), '#F9B9CC', { s: [1, 1, 0.6] }, 'velours'), p.piece(fuseau([[0, 0.03, 0.018], [s * 0.02, 0.1, 0.0], [s * 0.042, 0.15, 0.0]], 0.012, 0.006, { milieu: 0.022 }), '#FFE3EA', { s: [1, 1, 0.6] })); p.ballant(o, { raideur: 60, amorti: 3, force: 0.8 }); g.add(p.piece(geo.boule(10), MARINE, { p: [s * m.w * 0.36, y - 0.055, z + 0.075], s: 0.018 })); });
    g.add(p.piece(geo.boule(10), '#E4567E', { p: [0, y - 0.085, z + 0.1], s: [0.022, 0.016, 0.014] }), p.piece(geo.boule(14), '#FFF6F8', { p: [0, -m.h * 0.2, m.z0 - 0.06], s: 0.05 }, 'velours'));
  }),
  sabots: paire('Sabots de bois', 0.05, (p, g, m) => { const b = (x, y, z) => (S(z * 60 + y * 25 + x * 8) > 0.55 ? '#D49B5A' : '#E6B477'); g.add(coque(p, m, b, { g: 0.035, long: 0.05, bec: 0.07, pointe: 0.3 }), semelle(p, m, '#C98A48', 0.055, { long: 0.05, bec: 0.07 }), bourrelet(p, m.r + 0.02, m.a * 0.45, 0.02, '#F3CC96')); const [, y, z] = cou(m, 0.1, 0.05); for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; g.add(p.piece(geo.boule(8), '#E23B4E', { p: [S(a) * 0.026, y, z + C(a) * 0.026], s: [0.02, 0.012, 0.02] })); } g.add(p.piece(geo.boule(8), OR, { p: [0, y + 0.008, z], s: 0.015 })); }),
  palmes: paire('Palmes', 0.03, (p, g, m) => {
    const L = 0.34, w = m.w, s = new THREE.Shape(); s.moveTo(-w * 0.95, 0); s.lineTo(-w * 1.9, L); s.quadraticCurveTo(-w * 1.2, L * 0.94, -w * 0.95, L * 1.12); s.quadraticCurveTo(-w * 0.45, L * 0.98, 0, L * 1.18); s.quadraticCurveTo(w * 0.45, L * 0.98, w * 0.95, L * 1.12); s.quadraticCurveTo(w * 1.2, L * 0.94, w * 1.9, L); s.lineTo(w * 0.95, 0);
    const q = relief(s, 0.012, 0.01); q.rotateX(PI / 2); const z0 = (m.z1 + m.z0) / 2 + 0.05, f = p.groupe(g, 0, -m.h + 0.006, z0); f.add(p.piece(q, '#F2822E')); for (const x of [-0.95, 0, 0.95]) f.add(p.piece(fuseau([[x * w * 0.7, 0.02, 0.05], [x * w * 1.0, 0.02, L * 1.02]], 0.02, 0.01), '#C95E14')); const t = tige(p, m, '#1F2A4D', 0.13, { mat: 'vernis', g: 0.022 }); g.add(coque(p, m, '#1F2A4D', { mat: 'vernis' }), semelle(p, m, '#C95E14', 0.03), t, bourrelet(p, t.r, t.haut, 0.02, '#F2822E')); p.ballant(f, { raideur: 70, amorti: 3, force: 0.5 });
  }),
  clown: paire('Chaussures de clown', 0.045, (p, g, m) => { g.add(coque(p, m, '#FFC933', { long: 0.1, large: 1.12, g: 0.03, pointe: 0.1, mat: 'vernis' }), semelle(p, m, '#7A2E12', 0.05, { long: 0.1, large: 1.12 })); const z = m.z1 + 0.035; g.add(p.piece(geo.boule(24), '#E8284F', { p: [0, -m.h * 0.35, z], s: [m.w * 1.15, m.h * 1.0, 0.125] }, 'vernis')); lacets(p, g, m, BLANC, 2); const t = tige(p, m, '#3F8CF0', 0.1, { g: 0.03 }); g.add(t, bourrelet(p, t.r, t.haut, 0.026, BLANC)); }),
  roulettes: paire('Patins à roulettes', 0.13, (p, g, m, s) => {
    g.add(coque(p, m, '#FFF8EE', { mat: 'blouson' }), semelle(p, m, '#E23B8E', 0.028)); const t = tige(p, m, '#FFF8EE', 0.2, { mat: 'blouson', g: 0.034 }); g.add(t, bourrelet(p, t.r, t.haut, 0.022, '#E23B8E')); lacets(p, g, m, '#3FC9D8'); g.add(p.piece(geo.boule(12), '#E23B8E', { p: [0, -m.h - 0.03, m.z1 + 0.03], s: [0.045, 0.045, 0.035] }), p.piece(geo.boite(0.15), '#AEB7C8', { p: [0, -m.h - 0.045, (m.z0 + m.z1) / 2], s: [m.w * 0.9, 0.03, (m.z1 - m.z0) * 0.86] }, 'metal'));
    for (const z of [m.z0 + 0.06, m.z1 - 0.06]) for (const x of [-1, 1]) { const r = p.groupe(g, x * m.w * 0.82, -m.h - 0.08, z); r.add(p.piece(geo.cyl(1, 1, 22), '#FFC933', { r: [0, 0, PI / 2], s: [0.05, 0.055, 0.05] }), p.piece(geo.cyl(1, 1, 5), '#F2822E', { r: [0, 0, PI / 2], s: [0.024, 0.062, 0.024] })); p.anime((h) => { r.rotation.x = h * 3 * (1 + s * 0.1); }); }
  }),
  glace: paire('Patins à glace', 0.1, (p, g, m) => {
    g.add(coque(p, m, '#FBFCFF', { mat: 'blouson' }), semelle(p, m, '#7A4B2A', 0.022)); const t = tige(p, m, '#FBFCFF', 0.22, { mat: 'blouson', g: 0.034 }); g.add(t, bourrelet(p, t.r, t.haut, 0.03, '#E6EEF9', 'velours')); lacets(p, g, m, '#8FC3F0');
    const L = m.z1 - m.z0, sh = new THREE.Shape(); sh.moveTo(-L * 0.52, 0); sh.lineTo(L * 0.5, 0); sh.quadraticCurveTo(L * 0.64, 0.01, L * 0.62, 0.045); sh.lineTo(L * 0.52, 0.03); sh.lineTo(-L * 0.52, 0.03); g.add(p.piece(relief(sh, 0.014, 0.004), '#D8E2F0', { p: [0, -m.h - 0.095, (m.z0 + m.z1) / 2], r: [0, -PI / 2, 0] }, 'metal')); for (const z of [-0.3, 0.3]) g.add(p.piece(geo.cyl(1, 1, 10), '#AEB7C8', { p: [0, -m.h - 0.045, (m.z0 + m.z1) / 2 + z * L], s: [0.02, 0.07, 0.03] }, 'metal'));
  }),
  lunaires: paire('Bottes lunaires', 0.06, (p, g, m) => { const c = '#D9DEEA'; g.add(coque(p, m, c, { mat: 'metal', g: 0.05, pointe: 0.1 }), semelle(p, m, '#F2622E', 0.07, { g: 0.05 })); const t = tige(p, m, c, 0.26, { g: 0.05, mat: 'metal' }); g.add(t); for (let i = 0; i < 3; i++) g.add(bourrelet(p, t.r - 0.006, 0.03 + i * 0.07, 0.04, i % 2 ? '#C6CEDD' : '#E6EAF3', 'metal')); g.add(bourrelet(p, t.r, t.haut + 0.005, 0.02, '#F2622E')); }),
  chaussettes: paire('Chaussettes dépareillées', 0.006, (p, g, m, s) => { const [a, b] = s > 0 ? ['#F2559B', '#FFE27A'] : ['#2FA9C4', '#FFF3E0'], f = (x, y, z) => (s > 0 ? S(y * 95 + z * 30) > 0 : S(x * 55) * S(z * 48 + y * 30) > 0.15) ? a : b; g.add(coque(p, m, (x, y, z) => (z > m.z1 - 0.05 ? a : f(x, y, z)), { mat: 'tricot', g: 0.018, pointe: 0.25 })); const t = tige(p, m, (x, y, z) => f(x, y, z), 0.2, { g: 0.02, mat: 'tricot' }); g.add(t, bourrelet(p, t.r, t.haut, 0.018, a, 'tricot')); if (s < 0) g.add(p.piece(geo.boule(12), '#F9C9B6', { p: [m.w * 0.3, -m.h * 0.2, m.z1 + 0.012], s: [0.035, 0.035, 0.022] })); }),
  ressorts: paire('Chaussures à ressort', 0.17, (p, g, m, s) => { g.add(coque(p, m, '#7B4FE0', { mat: 'vernis' }), semelle(p, m, '#FFC933', 0.026)); lacets(p, g, m, '#FFC933', 2); const r = min(m.w, 0.14) * 0.85, q = p.groupe(g, 0, -m.h - 0.02, (m.z0 + m.z1) / 2 * 0.7); q.add(p.piece(fuseau(tour(41, (k) => { const a = k * TAU * 3.6; return [C(a) * r, -0.13 * k, S(a) * r]; }), 0.014, 0.014, { seg: 110, cotes: 7 }), '#C9D0DE', {}, 'metal'), p.piece(geo.cyl(1, 1, 24), '#E8384F', { p: [0, -0.14, 0], s: [r * 1.25, 0.022, r * 1.25] })); p.anime((t) => { q.scale.y = 1 + 0.03 * S(t * 9 + s); }); }),
};
export { fin, CREME, NUIT, coque, semelle, tige, bourrelet, cou, lacets, mesurer };
