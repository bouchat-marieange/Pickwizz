// Les vêtements. Chacun est taillé dans la peau même du personnage : on garde les morceaux de peau à couvrir,
// on coupe net au ras du col, des manches et de l'ourlet, puis on décolle le tissu d'un ou deux centimètres.
// Il est donc cousu sur les mêmes os que le corps : il plie, s'étire et respire avec lui, sans jamais le traverser.
import { THREE, geo, detail, fuseau, relief, etoile, eclairForme, coeur, toileTexture } from './outils.js';
import { Volume } from './volume.js';
import { draper, nouvelle } from './matieres.js';

const { sin: S, cos: C, PI, abs, max, min, sqrt } = Math, TAU = PI * 2;
const CREME = '#FFF3E0', NUIT = '#23274A', OR = '#FFC233', BLANC = '#FFFFFF', FRAMBOISE = '#DB2F56';
const tour = (n, f) => Array.from({ length: n }, (_, i) => f(i / n, i));
const doux = (x) => { const t = min(1, max(0, x)); return t * t * (3 - 2 * t); };

// ================= la coupe =================
const patrons = new Map(), tondus = new Map();
// Hauteur du col : sous le menton, et toujours au-dessus des épaules
// Sans cou (nuage, poisson, frites…), le col plonge sous la bouche et remonte sur les côtés
const montee = (p, d) => (p.c.tronc ? 0 : p.C.H * 0.17 * doux((d - 0.2) / 0.22));
const hautCol = (p, h) => { const c = p.c, V = p.C; if (h.ceinture) return V.H * h.ceinture; return V.H * (c.tronc ? min(0.94, max(c.cou + 0.13, (c.bras?.y ?? 0.6) + (c.bras?.r ?? 0.13) / V.H + 0.06)) : c.cou) + (h.col ?? 0); };
function couper(p, h) {
  const { g } = p.tissu, P = g.attributes.position.array, N3 = g.attributes.normal.array, si = g.attributes.skinIndex.array, sw = g.attributes.skinWeight.array, mb = g.userData.membre, N = P.length / 3, os = p.chair.os, V = p.C;
  const iC = os.indexOf(p.gC), nus = (l) => new Set((l || []).flatMap((b) => b.os.map((o) => os.indexOf(o)))), bras = nus(p.bras), jamb = nus(p.jambes), yc = p.gC.matrixWorld.elements[13], zc = p.gC.matrixWorld.elements[14], col = yc + hautCol(p, h), bas = yc + (p.c.tronc ? V.H : hautCol(p, h) / 0.88) * (h.bas ?? 0.1), lb = p.brasG?.long || 0.4, lj = p.jambes?.[0].long || 0.2, F = new Float32Array(N), loin = 0.5;
  const versBras = (p.bras || []).map((b) => b.groupe.matrixWorld.clone().invert().elements), lelong = (e, x, y, z) => -(e[1] * x + e[5] * y + e[9] * z + e[13]) / lb; // la coupe des emmanchures est un plan net en travers du bras
  const coton = p.matiere === 'nuage' && h.ceinture; // les boules de coton du nuage bougent toutes seules, mais elles portent aussi le pantalon
  for (let v = 0; v < N; v++) {
    const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2] - zc; let wa = 0; for (let i = v * 4; i < v * 4 + 4; i++) if (sw[i] && si[i] !== iC && !bras.has(si[i]) && !jamb.has(si[i])) wa += sw[i];
    const m = mb[v * 2], s = mb[v * 2 + 1], d = abs(Math.atan2(x, z)) / PI; // d : 0 devant, 1 derrière
    if (coton) wa = 0; let f = min(loin, (0.5 - wa) * 0.25, col + (h.droit ? 0 : montee(p, d)) + (h.decollete ? h.decollete(d) : 0) - y); if (m === 1 || m === 2) f = min(f, ((h.manche ?? 0) - lelong(versBras[m - 1], x, y, z + zc)) * lb);
    if (m === 3 || m === 4) f = min(f, h.jambe ? (h.jambe - s) * lj : loin); if (!h.jambe) f = min(f, y - bas); else if (coton && h.jambe < 0.2 && m < 1) f = min(f, y - yc + 0.04);
    if (h.ouvert && z > 0) { const t = (y - bas) / max(0.1, col - bas); f = min(f, abs(x) - h.ouvert(t) * V.A); } F[v] = f;
  }
  // Tri des triangles : entiers, coupés au bord, ou jetés
  const ancien = new Map(), base = [], nor = [], poids = [], f2 = [], s2 = [], tronc = [], idx = [], coupes = new Map(), bords = [];
  const poser = (x, y, z, a, b, c, w, f, s, t) => { base.push(x, y, z); nor.push(a, b, c); poids.push(w); f2.push(f); s2.push(s); tronc.push(t); return f2.length - 1; };
  const lire = (v) => { const w = new Map(); for (let i = v * 4; i < v * 4 + 4; i++) if (sw[i]) w.set(si[i], (w.get(si[i]) || 0) + sw[i]); const m = mb[v * 2]; return { p: [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]], n: [N3[v * 3], N3[v * 3 + 1], N3[v * 3 + 2]], w, s: mb[v * 2 + 1], t: m < 1 ? 1 : m > 2 ? 1 - doux(mb[v * 2 + 1] / 0.3) : 1 - doux(mb[v * 2 + 1] / 0.1) }; };
  const garder = (v) => { if (!ancien.has(v)) { const o = lire(v); ancien.set(v, poser(...o.p, ...o.n, o.w, F[v], o.s, o.t)); } return ancien.get(v); };
  const milieu = (a, b) => { const k = a < b ? a * N + b : b * N + a; if (!coupes.has(k)) { const t = F[a] / (F[a] - F[b]), A = lire(a), B = lire(b), m = (x, y) => x + (y - x) * t, w = new Map(); for (const [o, q] of A.w) w.set(o, q * (1 - t)); for (const [o, q] of B.w) w.set(o, (w.get(o) || 0) + q * t); coupes.set(k, poser(...A.p.map((x, i) => m(x, B.p[i])), ...A.n.map((x, i) => m(x, B.n[i])), w, 0, m(A.s, B.s), m(A.t, B.t))); } return coupes.get(k); };
  const I = g.index.array;
  for (let i = 0; i < I.length; i += 3) {
    const T = [I[i], I[i + 1], I[i + 2]], n = T.filter((v) => F[v] > 0).length; if (!n) continue; if (n === 3) { idx.push(...T.map(garder)); continue; }
    const poly = [], c = []; for (let j = 0; j < 3; j++) { const a = T[j], b = T[(j + 1) % 3]; if (F[a] > 0) poly.push(garder(a)); if (F[a] > 0 !== F[b] > 0) { const m = milieu(a, b); poly.push(m); c.push(m); } }
    for (let j = 1; j < poly.length - 1; j++) idx.push(poly[0], poly[j], poly[j + 1]); if (c.length === 2) bords.push(c);
  }
  // Épaisseur du tissu, puis ourlet : une petite tranche qui rejoint la peau
  const M = f2.length, pos = new Float32Array((M + bords.length * 4) * 3), ep = h.ep ?? 0.024, E = (v) => (typeof ep === 'function' ? ep(f2[v], s2[v], tronc[v], base[v * 3 + 1] - yc) : ep);
  for (let v = 0; v < M; v++) { const e = E(v); for (let k = 0; k < 3; k++) pos[v * 3 + k] = base[v * 3 + k] + nor[v * 3 + k] * e; }
  bords.forEach(([a, b], i) => { [[a, 1], [b, 1], [a, 0], [b, 0]].forEach(([v, e], j) => { const q = M + i * 4 + j; poids[q] = poids[v]; f2[q] = 0; s2[q] = s2[v]; tronc[q] = tronc[v]; for (let k = 0; k < 3; k++) pos[q * 3 + k] = base[v * 3 + k] + nor[v * 3 + k] * (e ? E(v) + 0.003 : 0.002); }); const q = M + i * 4; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); });
  const n = pos.length / 3, G = new THREE.BufferGeometry(), peint = new Float32Array(n * 2), hab = new Float32Array(n * 2), col3 = new Float32Array(n * 3), a = new Uint16Array(n * 4), b = new Float32Array(n * 4), cm = new THREE.Color(h.cManche || h.c), pan = h.peindre ? (p.c.tronc ? 1 : 0) : -1, cc = new THREE.Color(h.c);
  for (let v = 0; v < n; v++) {
    const t = tronc[v]; if (pan >= 0) peint[v * 2 + pan] = t; const k = pan >= 0 ? 1 - t : 1; if (pan >= 0) cm.toArray(col3, v * 3); else { col3[v * 3] = cm.r + (cc.r - cm.r) * t; col3[v * 3 + 1] = cm.g + (cc.g - cm.g) * t; col3[v * 3 + 2] = cm.b + (cc.b - cm.b) * t; } for (let i = 0; i < 3; i++) col3[v * 3 + i] *= k; hab[v * 2] = f2[v]; hab[v * 2 + 1] = s2[v];
    const l = [...poids[v]].sort((x, y) => y[1] - x[1]).slice(0, 4), W = l.reduce((x, y) => x + y[1], 0) || 1; l.forEach(([o, q], i) => { a[v * 4 + i] = o; b[v * 4 + i] = q / W; });
  }
  G.setAttribute('position', new THREE.BufferAttribute(pos, 3)); G.setAttribute('color', new THREE.BufferAttribute(col3, 3)); G.setAttribute('aPeint', new THREE.BufferAttribute(peint, 2)); G.setAttribute('aHabit', new THREE.BufferAttribute(hab, 2)); G.setAttribute('skinIndex', new THREE.BufferAttribute(a, 4)); G.setAttribute('skinWeight', new THREE.BufferAttribute(b, 4)); G.setIndex(idx); G.computeVertexNormals(); G.userData.partage = true;
  return { G, F };
}

const impressions = new Map();
const imprimer = (cle, f) => { if (!impressions.has(cle)) { const t = toileTexture(256, 256, f, { repete: [1, 1] }); t.userData.commun = true; impressions.set(cle, t); } return impressions.get(cle); };

// Enfile un vêtement : la fiche h dit la matière, la coupe et le décor
export function vetir(p, id, h) { // patron : le nom de la coupe, quand la même sert à plusieurs dessins ; droit : taille bien horizontale, même sans cou ; ceinture : hauteur (en part du tronc) où s'arrête un pantalon ou une jupe
  const coupe = h.patron || id, cle = [p.cle, p.f.pieds ? 1 : 0, p.niveau, coupe].join('.'); if (!patrons.has(cle)) patrons.set(cle, couper(p, h)); const { G, F } = patrons.get(cle), ep = h.gonfle ?? (typeof h.ep === 'number' ? h.ep : 0.024);
  const coul = (c) => new THREE.Color(c), hx = (c, w) => { const x = coul(c); return { value: new THREE.Vector4(x.r, x.g, x.b, w) }; }, seul = !p.c.tronc, V = p.C;
  const u = { ...p.uPeau, uChapeau: { value: new THREE.Vector4(99, 0, 99, 99) } }; if (h.peindre) u[seul ? 'uToileT' : 'uToileC'] = { value: p.toileHabit(id, V, h.c, (t) => h.peindre(t, seul ? { H: hautCol(p, h) / 0.88, A: V.A * 0.86, a: (y) => V.a(y) } : V)) };
  const r = h.raies, m = draper(nouvelle(h.m || 'toile', p.hd, { side: THREE.DoubleSide }), h.m || 'toile', { chair: u, fin: p.hd, habit: { uOurlet: hx(h.ourlet || h.c, h.ourlet ? h.large ?? 0.03 : -1), uCouture: hx(h.couture || BLANC, h.couture ? h.point ?? 0.045 : 0), uRaies: { value: new THREE.Vector3(r?.n || 0, r?.l || 0.5, r?.d || 0) }, uRaieC: { value: coul(r?.c || BLANC) }, ...(h.imprime ? { uImprime: { value: imprimer(id, h.imprime) }, uImpF: { value: h.maille ?? 1.6 } } : {}) } });
  p.mats.set(p.mats.has('habit') ? 'habit' + p.mats.size : 'habit', m); const x = new THREE.SkinnedMesh(G, m); x.bind(p.os, new THREE.Matrix4()); x.frustumCulled = false; x.userData.libre = true; x.castShadow = true; p.racine.add(x); p.habit = x;
  // Sous le tissu, plus de poil : on le rase jusqu'au bord, en douceur
  if (p.poils) {
    const k = [p.tissu.cle, coupe].join('.'); if (!tondus.has(k)) { const i = p.poils.geometry, g = new THREE.InstancedBufferGeometry(), a0 = i.attributes.aPoil.array, a = new Float32Array(a0.length); for (let v = 0; v < a.length; v++) a[v] = a0[v] * (1 - doux((F[v] + 0.05) / 0.05)); for (const [n, at] of Object.entries(i.attributes)) g.setAttribute(n, at); g.setAttribute('aPoil', new THREE.BufferAttribute(a, 1)); g.setIndex(i.index); g.instanceCount = i.instanceCount; g.userData.partage = true; tondus.set(k, g); }
    p.poils.geometry = tondus.get(k);
  }
  const c = p.c.tronc || p.c.tete; p.C = Object.assign(new Volume({ ...c, A: c.A + ep, D: ((c.D ?? 0.9) * c.A + ep) / (c.A + ep) }), { bosses: V.bosses, z: seul ? V.z : undefined }); if (!seul) delete p.C.z; // colliers et écharpes passent par-dessus
  h.plus?.(p, atelier(p, ep, h), h);
}

// ================= la mercerie : boutons, coutures, cols, posés sur la vraie surface =================
function atelier(p, ep, h) {
  const { chair, gC } = p; chair.figer(); const e = gC.matrixWorld.elements, L = chair.prims.filter((q) => !q.br && (p.c.tronc ? q.noeud !== p.tete : true)), champ = (x, y, z) => chair.champ(x + e[12], y + e[13], z + e[14], L), V3 = (...a) => new THREE.Vector3(...a);
  const rayon = (dx, dz, y) => { let r = 1.4; for (let i = 0; i < 48; i++) { const d = champ(dx * r, y, dz * r); if (d < 0.002) break; r -= max(0.003, d * 0.85); } return max(0.05, r); };
  const devant = (x, y) => { let z = 1.4; for (let i = 0; i < 48; i++) { const d = champ(x, y, z); if (d < 0.002) break; z -= max(0.003, d * 0.85); if (z < 0) return 0; } return z; };
  const o = {
    e: ep, col: hautCol(p, h), bas: (p.c.tronc ? p.C.H : hautCol(p, h) / 0.88) * (h.bas ?? 0.1), A: p.C.A, H: p.c.tronc ? p.C.H : hautCol(p, h) / 0.88,
    // point du tissu : u = tour (0,5 devant), y = hauteur ; ou vu de face en x
    tour: (u, y, off = 0) => { const a = PI * 1.5 - u * TAU, r = rayon(C(a), S(a), y) + ep + off; return [C(a) * r, y, S(a) * r]; }, face: (x, y, off = 0) => [x, y, devant(x, y) + ep + off],
    poser(m, x, y, off = 0) { const z = devant(x, y), n = V3(-(devant(x + 0.02, y) - devant(x - 0.02, y)) / 0.04, -(devant(x, y + 0.02) - devant(x, y - 0.02)) / 0.04, 1).normalize(); m.position.set(x, y, z).addScaledVector(n, ep + off); m.quaternion.setFromUnitVectors(V3(0, 0, 1), n); gC.add(m); return m; },
    poserTour(m, u, y, off = 0) { const [x, , z] = o.tour(u, y, off), a = Math.atan2(x, z); m.position.set(x, y, z); m.rotation.set(0, a, 0); gC.add(m); return m; },
    bouton(x, y, r, c, mat) { const g = new THREE.Group(); g.add(p.piece(geo.cyl(1, 1, 18), c, { r: [PI / 2, 0, 0], s: [r, r * 0.5, r] }, mat), p.piece(geo.tore(0.16), c, { p: [0, 0, r * 0.25], s: r * 0.86, ombre: false }, mat)); return o.poser(g, x, y, 0.004); },
    trait: (pts, r, c, mat, off = 0.004, aplat = 1) => { const g = fuseau(pts.map(([x, y]) => o.face(x, y, off)), r, r, { seg: pts.length * 6, cotes: 8 }); gC.add(p.piece(g, c, {}, mat)); void aplat; },
    // bourrelet qui fait le tour : col, ceinture, col roulé, capuche rabattue
    anneau(y, r, c, { mat, off = 0, haut = 1, trou = 0, seg: s0 = 60 } = {}) {
      const seg = detail(s0, 22);
      const Y = (u) => (typeof y === 'function' ? y(u) : y > o.col - 0.07 && !h.droit ? y + montee(p, abs(u - 0.5) * 2) : y), R = (u) => (typeof r === 'function' ? r(u) : r), pos = [], idx = [], n = detail(10, 6);
      for (let i = 0; i <= seg; i++) { const u = trou / 2 + (1 - trou) * (i / seg) + (trou ? 0.5 : 0), q = V3(...o.tour(u % 1, Y(u % 1), typeof off === 'function' ? off(u % 1) : off)), t = V3(q.x, 0, q.z).normalize(), k = R(u % 1); for (let j = 0; j <= n; j++) { const a = (j / n) * TAU; pos.push(q.x + t.x * C(a) * k, q.y + S(a) * k * haut, q.z + t.z * C(a) * k); if (i < seg && j < n) { const w = i * (n + 1) + j; idx.push(w, w + 1, w + n + 1, w + 1, w + n + 2, w + n + 1); } } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); const m = p.piece(g, c, {}, mat || 'tissu'); gC.add(m); return m;
    },
    // jupe : part du tissu et s'évase, avec des plis ; elle balance avec les hanches
    jupe(y0, long, evase, c, { plis = 12, creux = 0.03, mat, dents = 0, relever = 0 } = {}) {
      const nu = detail(96, plis * 4), nv = detail(10, 5), pos = [], idx = [], uv = [], sol = -p.corps.position.y + max(0.05, p.jambes ? (p.c.pattes?.r ?? 0.155) * 1.3 : 0), L = min(long, y0 - sol); // même longue, elle laisse voir les pieds
      const R0 = tour(nu + 1, (_, i) => { const q = o.tour((i / nu) % 1, y0, 0.004); return Math.hypot(q[0], q[2]); });
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, t = j / nv, a = PI * 1.5 - u * TAU, w = S(u * TAU * plis), r = R0[i] + evase * t ** 0.8 + creux * t * w, y = -L * t - dents * t * abs(w) + relever * t * t; pos.push(C(a) * r, y, S(a) * r); uv.push(u, t); if (i < nu && j < nv) { const q = j * (nu + 1) + i; idx.push(q, q + nu + 1, q + 1, q + 1, q + nu + 1, q + nu + 2); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const G = p.groupe(gC, 0, y0, 0); G.add(p.piece(g, c, {}, mat || 'tissu')); p.ballant(G, { raideur: 60, amorti: 4, force: 0.35 }); return G;
    },
    capuche(c, dedans) { const y = o.col - 0.015; o.anneau(y, (u) => 0.05 + 0.075 * doux((abs(u - 0.5) - 0.12) / 0.3), c, { off: (u) => 0.01 + 0.03 * doux((abs(u - 0.5) - 0.1) / 0.35), haut: 0.95, mat: h.m }); o.anneau(y + 0.035, (u) => 0.028 + 0.04 * doux((abs(u - 0.5) - 0.12) / 0.3), dedans, { off: -0.005, haut: 0.8 }); },
  };
  return o;
}

// ================= imprimés =================
const fleur = (c, x, y, r, k, n = 5) => { for (const [dx, dy] of [[0, 0], [256, 0], [-256, 0], [0, 256], [0, -256], [256, 256], [-256, -256], [256, -256], [-256, 256]]) { c.save(); c.translate(x + dx, y + dy); c.rotate(x); c.fillStyle = k; for (let i = 0; i < n; i++) { c.rotate(TAU / n); c.beginPath(); c.ellipse(0, -r * 0.6, r * 0.42, r * 0.62, 0, 0, 7); c.fill(); } c.fillStyle = '#FFE27A'; c.beginPath(); c.arc(0, 0, r * 0.26, 0, 7); c.fill(); c.restore(); } };
const palme = (c, x, y, r, a, k) => { c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = k; c.lineCap = 'round'; for (let i = -4; i <= 4; i++) { c.lineWidth = r * 0.13; c.beginPath(); c.moveTo(0, r * 0.1 * abs(i) - r * 0.2); c.quadraticCurveTo(i * r * 0.1, -r * 0.3, i * r * 0.2, -r * (0.9 - 0.12 * abs(i))); c.stroke(); } c.restore(); };
const astre = (c, x, y, r, k) => { c.fillStyle = k; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + (i * PI) / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + C(a) * q, y + S(a) * q); } c.fill(); };
const tartan = (fond, a, b, l) => (c) => { c.fillStyle = fond; c.fillRect(0, 0, 256, 256); for (const [q, w, k, o] of [[0, 64, a, 0.62], [128, 64, a, 0.62], [92, 6, l, 0.9], [220, 6, l, 0.9], [28, 8, b, 0.8], [156, 8, b, 0.8]]) { c.globalAlpha = o; c.fillStyle = k; c.fillRect(q, 0, w, 256); c.fillRect(0, q, 256, w); } c.globalAlpha = 1; };

// Texte et formes à l'échelle, au milieu du ventre (dos = true : au milieu du dos)
const surVentre = (t, V, x, y, f, dos = false) => { const { c, W } = t, a = V.a(y), k = W / (TAU * a), q = abs(t.v(y + 0.05) - t.v(y - 0.05)) / 0.1; for (const X of dos ? [0, W] : [W / 2]) { c.save(); c.translate(X + x * k, t.v(y)); c.scale(k, q); f(c); c.restore(); } };
const texte = (t, V, mot, y, h, k, { bord = null, dos = false, police = 'Shrikhand, "Arial Black", sans-serif', x = 0 } = {}) => surVentre(t, V, x, y, (c) => { c.scale(h / 100, h / 100); c.font = `400 100px ${police}`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (bord) { c.lineWidth = 16; c.lineJoin = 'round'; c.strokeStyle = bord; c.strokeText(mot, 0, 4); } c.fillStyle = k; c.fillText(mot, 0, 4); }, dos);
const poche = (t, x, y, w, h, k, o = {}) => t.forme([[x - w, y + h], [x + w, y + h], [x + w, y - h * 0.6], [x, y - h], [x - w, y - h * 0.6]], k, { rond: false, ...o });

// ================= les patrons =================
const sapin = (t, V, x, y, s, k) => surVentre(t, V, x, y, (c) => { c.fillStyle = '#7A4A2A'; c.fillRect(-0.016 * s, 0.07 * s, 0.032 * s, 0.04 * s); c.fillStyle = k; for (const [q, l] of [[0.07, 0.085], [0.02, 0.066], [-0.03, 0.045]]) { c.beginPath(); c.moveTo(-l * s, q * s); c.lineTo(l * s, q * s); c.lineTo(0, (q - 0.075) * s); c.fill(); } });
export const FICHES = {
  mariniere: { nom: 'Marinière', c: '#FFF6E6', manche: 0.8, bas: 0.06, ourlet: '#FFF6E6', large: 0.05, raies: { n: 5, l: 0.42, c: '#2B4C9E', d: 0.1 }, peindre(t, V) { for (let y = V.H * 0.12; y < V.H * 0.95; y += 0.085) t.bande(y, y + 0.036, '#2B4C9E'); } },
  noel: { nom: 'Pull de Noël', m: 'tricot', c: '#C22B3B', cManche: '#C22B3B', manche: 0.92, bas: 0.04, ep: 0.034, ourlet: '#1F7A54', large: 0.05, raies: { n: 3, l: 0.18, c: '#FFF1DC', d: 0.35 },
    peindre(t, V) {
      const H = V.H, w = '#FFF1DC'; t.bande(H * 0.72, H * 0.745, w).bande(H * 0.66, H * 0.675, w).bande(H * 0.12, H * 0.15, w);
      for (let i = 0; i < 16; i++) { const d = (i / 16) * 2 - 1; t.trait([[d, H * 0.69], [d + 0.03, H * 0.715]], 0.03, '#FFD25E', { tour: true }); t.trait([[d, H * 0.2], [d + 0.035, H * 0.25], [d + 0.07, H * 0.2]], 0.03, w, { tour: true, rond: false }); }
      sapin(t, V, -V.A * 0.62, H * 0.42, 0.95, '#2E9C6C'); sapin(t, V, V.A * 0.62, H * 0.42, 0.95, '#2E9C6C');
      surVentre(t, V, 0, H * 0.42, (c) => { c.lineCap = 'round'; c.strokeStyle = '#6B3F22'; c.lineWidth = 0.02; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 0.04, -0.07); c.quadraticCurveTo(s * 0.1, -0.1, s * 0.12, -0.18); c.moveTo(s * 0.08, -0.095); c.lineTo(s * 0.14, -0.1); c.stroke(); } c.fillStyle = '#B07A4C'; c.beginPath(); c.ellipse(0, 0, 0.085, 0.105, 0, 0, 7); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 0.1, -0.055, 0.04, 0.022, s * 0.5, 0, 7); c.fill(); } c.fillStyle = '#23182A'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 0.034, -0.025, 0.012, 0.017, 0, 0, 7); c.fill(); } });
    },
    plus(p, o) { o.poser(p.piece(geo.boule(14), '#FF3B3B', { s: 0.034 }), 0, p.C.H * 0.42 - 0.045, 0.01); o.anneau(o.col - 0.012, 0.042, '#1F7A54', { off: -0.012, mat: 'tricot', haut: 1.1 }); } },
  capuche: { nom: 'Sweat à capuche', c: '#6C63D9', manche: 0.95, bas: 0.03, ep: 0.036, ourlet: '#5249B8', large: 0.045, couture: '#9A93F0', point: 0.065,
    peindre(t, V) { const H = V.H; t.forme([[-0.23, H * 0.12], [0.23, H * 0.12], [0.23, H * 0.24], [0.13, H * 0.4], [-0.13, H * 0.4], [-0.23, H * 0.24]], '#5A51C4', { rond: false }); texte(t, V, 'PICKWIZZ', H * 0.56, 0.083, '#FFE27A'); },
    plus(p, o) { o.capuche('#6C63D9', '#4B43A8'); p.paire((s) => { o.trait([[s * 0.07, o.col - 0.03], [s * 0.08, o.col - 0.12], [s * 0.075, o.col - 0.2]], 0.011, CREME, 'vinyle', 0.014); o.poser(p.piece(geo.capsule(0.013, 0.03), OR, {}, 'metal'), s * 0.075, o.col - 0.215, 0.016); }); } },
  cuir: { nom: 'Perfecto clouté', m: 'blouson', c: '#24222E', manche: 0.94, bas: 0.12, ep: 0.036, ourlet: '#15141C', large: 0.028, couture: '#5B586E', point: 0.045, ouvert: (t) => 0.1 + 0.34 * max(0, t) ** 1.4,
    plus(p, o) {
      const V = p.C, w = (y) => (0.1 + 0.34 * max(0, (y - o.bas) / max(0.1, o.col - o.bas)) ** 1.4) * (o.A - o.e);
      p.paire((s) => {
        const l = tour(7, (k) => { const y = o.bas + 0.02 + (o.col - o.bas - 0.03) * k * (7 / 6); return [s * (w(y) + 0.012), y]; }); o.trait(l, 0.012, '#C9D0DE', 'metal', 0.006);
        const g = new THREE.Shape(); [[0, 0], [0.12, -0.02], [0.14, -0.12], [0.05, -0.24], [0, -0.16]].forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](s * x, y)); const r = p.piece(relief(g, 0.02, 0.012), '#2C2A38', {}, 'blouson'); o.poser(r, s * (w(o.col - 0.09) + 0.0), o.col - 0.015, 0.016);
        for (let i = 0; i < 4; i++) o.poser(p.piece(geo.cone(8), '#D5DBE8', { r: [PI / 2, 0, 0], s: [0.02, 0.045, 0.02] }, 'metal'), s * min(V.A * 0.86, w(o.col - 0.1) + 0.03 + i * 0.035), o.col - 0.07 - i * 0.018, 0.026);
      });
      o.anneau(o.bas + 0.035, 0.03, '#15141C', { trou: 0.07, mat: 'blouson', haut: 1.2 }); o.poser(p.piece(geo.tore(0.22), '#D5DBE8', { s: [0.042, 0.036, 0.05] }, 'metal'), 0.07, o.bas + 0.035, 0.03);
    } },
  jean: { nom: 'Salopette en jean', c: '#4275BC', cManche: '#4275BC', manche: 0, jambe: 0.72, col: -0.1, ep: 0.028, ourlet: '#6C9BD8', large: 0.02, couture: '#F2A13B', point: 0.04, decollete: (d) => -0.2 * doux((d - 0.2) / 0.12) + 0.06 * doux((d - 0.86) / 0.1),
    peindre(t, V) { const H = V.H; t.fondu(0, H * 0.5, '#36629F'); poche(t, 0, H * 0.44, 0.13, 0.085, '#3A69AC'); t.trait([[-0.13, H * 0.44 + 0.055], [0.13, H * 0.44 + 0.055]], 0.018, '#F2A13B', { rond: false }); poche(t, 0.24, H * 0.2, 0.07, 0.07, '#3A69AC', { miroir: true }); },
    plus(p, o) { p.paire((s) => { const l = [[0.07, -0.05], [0.09, 0.03], [0.14, 0.1], [0.22, 0.13], [0.31, 0.1], [0.38, 0.02], [0.43, -0.1]].map(([u, y]) => o.tour(0.5 + s * u, o.col + y + montee(p, u * 2) * 0.8, 0.01)); p.gC.add(p.piece(fuseau(l, 0.026, 0.026, { seg: 40, cotes: 8 }), '#36629F', {}, 'toile')); o.bouton(s * 0.165, o.col - 0.055, 0.032, OR, 'metal'); }); } },
  smoking: { nom: 'Smoking', c: '#20243F', manche: 0.93, bas: 0.03, ourlet: '#FFFFFF', large: 0.0, ep: 0.028,
    peindre(t, V) { const H = V.H, h = p0(V); t.forme([[-0.17, H], [0.17, H], [0.15, h - 0.02], [0, H * 0.3], [-0.15, h - 0.02]], BLANC, { rond: false }); for (const x of [-0.09, -0.055, 0.055, 0.09]) t.trait([[x, H], [x, H * 0.4]], 0.01, '#D9DEEC', { rond: false }); t.trait([[0, H * 0.3], [0, 0]], 0.018, '#0F1226', { rond: false }); t.forme([[0.2, H * 0.62], [0.3, H * 0.62], [0.29, H * 0.67], [0.25, H * 0.645], [0.22, H * 0.68]], '#E8384F', { rond: false }); },
    plus(p, o) {
      p.paire((s) => { const g = new THREE.Shape(); [[0.09, 0.02], [0.2, -0.02], [0.23, -0.13], [0.17, -0.14], [0.02, -(o.col - o.H * 0.3) + 0.0], [0.07, -0.12]].forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](s * x, y)); g.closePath(); const m = p.piece(relief(g, 0.012, 0.008), '#343A66', {}, 'vernis'), P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const q = o.face(P.getX(i), max(0.02, o.col + P.getY(i)), 0.012 + P.getZ(i)); P.setXYZ(i, ...q); } m.geometry.computeVertexNormals(); p.gC.add(m); });
      for (const y of [0.26, 0.14]) o.bouton(0.035, o.H * y, 0.024, '#0F1226'); for (const k of [0.2, 0.34]) o.bouton(0, o.col - k * o.H, 0.014, '#20243F');
      const g = new THREE.Group(); p.paire((s) => g.add(p.piece(geo.cone(12), '#0F1226', { p: [s * 0.06, 0, 0], r: [0, 0, s * PI / 2], s: [0.052, 0.11, 0.03] }))); g.add(p.piece(geo.boule(12), '#2A3060', { s: 0.024 })); if (!p.f.cou) o.poser(g, 0, o.col - 0.045, 0.028); o.anneau(o.col - 0.008, 0.022, BLANC, { off: -0.006, haut: 1.5 });
    } },
  hawai: { nom: 'Chemise hawaïenne', c: '#17A7B5', manche: 0.48, bas: 0.02, ep: 0.036, ouvert: (t) => (t > 0.55 ? 0.42 * (t - 0.55) / 0.45 : -1), maille: 1.25,
    imprime(c) { c.fillStyle = '#129DAE'; c.fillRect(0, 0, 256, 256); for (const [x, y, r, a] of [[50, 90, 70, 0.4], [180, 60, 74, -0.6], [120, 210, 70, 2.4], [215, 190, 62, 1.2]]) palme(c, x, y, r, a, '#0B7C83'); fleur(c, 60, 60, 40, '#FF5D6E'); fleur(c, 190, 130, 44, '#FFB03B'); fleur(c, 90, 190, 34, '#FFF3E0'); fleur(c, 220, 20, 26, '#FF8FB1'); },
    plus(p, o) { o.anneau(o.col - 0.015, 0.045, '#0F8C9A', { off: -0.006, trou: 0.16, haut: 0.9 }); for (let i = 0; i < 4; i++) o.bouton(0.0, o.bas + 0.06 + i * (o.col - o.bas) * 0.15, 0.019, CREME); } },
  tutu: { nom: 'Tutu de danse', c: '#F7A6C6', manche: 0, col: -0.05, bas: 0.3, ep: 0.02, m: 'soyeux', ourlet: '#FFE3EF', large: 0.018, decollete: (d) => 0.05 * C(d * TAU * 1),
    plus(p, o) { const y = o.H * 0.36; o.jupe(y, 0.12, 0.3, '#FFD3E4', { plis: 22, creux: 0.035, relever: 0.03 }); o.jupe(y - 0.015, 0.17, 0.27, '#F9B4D0', { plis: 19, creux: 0.04 }); o.jupe(y + 0.012, 0.08, 0.27, '#FFE9F2', { plis: 25, creux: 0.03, relever: 0.05 }); o.anneau(y + 0.012, 0.026, '#E56A9C', { mat: 'vernis' }); o.poser(p.piece(relief(coeur(), 0.3, 0.12), '#E56A9C', { s: 0.045 }), 0, y + 0.02, 0.03); } },
  pois: { nom: 'Robe à pois', c: '#E23B4E', manche: 0.2, bas: 0.28, col: -0.02, ep: 0.026, maille: 1.7, ourlet: BLANC, large: 0.02,
    imprime(c) { c.fillStyle = '#DD3349'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#FFF6EA'; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(i * 64 + (j % 2) * 32 + 16, j * 64 + 32, 13, 0, 7); c.fill(); } },
    plus(p, o) { const y = o.H * 0.34, r = (x, Y, z) => { const a = Math.atan2(x, z) * 8, b = Y * 26; return S(a) * S(b) > 0.62 ? '#FFF6EA' : '#DD3349'; }; o.jupe(y, 0.36, 0.2, r, { plis: 11, creux: 0.03 }); o.jupe(y - 0.01, 0.38, 0.185, '#FFF6EA', { plis: 11, creux: 0.03 }); o.anneau(y + 0.005, 0.03, '#23274A', { mat: 'vernis' }); o.bouton(0, y + 0.005, 0.034, OR, 'metal'); } },
  dentelle: { nom: 'Robe gothique', c: '#1C1524', manche: 0.9, bas: 0.28, ep: 0.024, m: 'soyeux', ourlet: '#5B2A6E', large: 0.022,
    peindre(t, V) { const H = V.H; t.forme([[-0.13, H * 0.36], [0.13, H * 0.36], [0.17, H * 0.8], [-0.17, H * 0.8]], '#4A1F5C', { rond: false }); for (let i = 0; i < 5; i++) { const y = H * (0.42 + i * 0.08); t.trait([[-0.12, y], [0.12, y + H * 0.05]], 0.02, '#D9CBE8', { rond: false, miroir: true }); } },
    plus(p, o) { const y = o.H * 0.34; o.jupe(y, 0.4, 0.2, '#1C1524', { plis: 13, creux: 0.035, dents: 0.035 }); o.jupe(y - 0.005, 0.44, 0.17, '#5B2A6E', { plis: 17, creux: 0.03, dents: 0.05 }); o.jupe(y + 0.012, 0.13, 0.15, '#2C2238', { plis: 15, creux: 0.03, dents: 0.03 }); o.anneau(o.col - 0.01, 0.03, '#2C2238', { haut: 1.8, off: -0.006 }); o.poser(p.piece(geo.boule(14), '#B3123A', { s: [0.034, 0.042, 0.02] }, 'vernis'), 0, o.col - 0.03, 0.03); } },
  peignoir: { nom: 'Peignoir de champion', m: 'soyeux', c: '#C9243A', manche: 0.9, bas: -0.12, ep: 0.04, ourlet: OR, large: 0.035, ouvert: (t) => 0.02 + 0.4 * max(0, (t - 0.4) / 0.6) ** 1.2, peindre(t, V) { texte(t, V, 'CHAMPION', V.H * 0.6, 0.085, OR, { dos: true }); surVentre(t, V, 0, V.H * 0.42, (c) => { c.scale(1, 1); astre(c, 0, 0, 0.1, OR); }, true); },
    plus(p, o) { const y = o.H * 0.3; o.jupe(y, 0.3, 0.06, '#C9243A', { plis: 7, creux: 0.02, mat: 'soyeux' }); o.anneau(y, 0.034, OR, { haut: 1.2, mat: 'vernis' }); const g = p.groupe(p.gC, ...o.face(0.05, y, 0.03)); g.add(p.piece(geo.boule(12), '#F2A81D', { s: [0.05, 0.045, 0.035] }, 'vernis')); p.paire((s) => g.add(p.piece(fuseau([[0, 0, 0], [s * 0.03, -0.1, 0.02], [s * 0.05, -0.22, 0.02]], 0.022, 0.018), OR, {}, 'vernis'))); p.ballant(g, { raideur: 50, amorti: 3, force: 0.8 }); } },
  foot: { nom: 'Maillot de foot', m: 'soyeux', c: '#D31F33', manche: 0.42, bas: 0.02, ep: 0.028, ourlet: '#FFC933', large: 0.028, peindre(t, V) { const H = V.H; t.forme([[-1, H * 0.0], [-0.86, H], [-0.78, H], [-0.92, 0]], '#1B1B28', { tour: true, rond: false, miroir: true }); t.trait([[0.5, 0], [0.5, H]], 0.05, '#FFC933', { tour: true, miroir: true, rond: false }); texte(t, V, '10', H * 0.42, 0.24, '#FFC933', { bord: '#1B1B28' }); texte(t, V, '10', H * 0.45, 0.28, '#FFC933', { bord: '#1B1B28', dos: true }); }, plus(p, o) { o.anneau(o.col - 0.008, 0.022, '#1B1B28', { off: -0.006, haut: 1.3 }); } },
  cire: { nom: 'Ciré jaune', m: 'vernis', c: '#F8C21C', manche: 0.93, bas: 0.02, ep: 0.042, ourlet: '#E0A60C', large: 0.03, peindre(t, V) { const H = V.H; t.trait([[0, 0], [0, H]], 0.05, '#E9B212', { rond: false }); poche(t, 0.22, H * 0.24, 0.08, 0.06, '#E9B212', { miroir: true }); }, plus(p, o) { o.capuche('#F8C21C', '#3E6FB8'); o.jupe(o.H * 0.16, 0.22, 0.07, '#F8C21C', { plis: 6, creux: 0.015, mat: 'vernis' }); for (let i = 0; i < 4; i++) o.bouton(0.0, o.col - 0.1 - i * (o.col - 0.12) * 0.24, 0.026, '#F4F7FF', 'metal'); } },
  astro: { nom: 'Combinaison spatiale', c: '#F1F3F8', manche: 0.94, jambe: 0.92, ep: (f, s, t, y) => 0.042 + 0.012 * abs(S((t > 0.5 ? y : s * 0.5) * 34)), gonfle: 0.05, ourlet: '#8E97AC', large: 0.045, raies: { n: 1, l: 0.16, c: '#F2622E', d: 0.55 }, peindre(t, V) { const H = V.H; t.bande(H * 0.18, H * 0.23, '#F2622E'); t.forme([[-0.17, H * 0.34], [0.17, H * 0.34], [0.17, H * 0.58], [-0.17, H * 0.58]], '#C9CFDD', { rond: false }); t.forme([[-0.14, H * 0.47], [0.0, H * 0.47], [0.0, H * 0.55], [-0.14, H * 0.55]], '#1E2B4D', { rond: false }); t.trait([[-0.13, H * 0.5], [-0.09, H * 0.53], [-0.05, H * 0.49], [-0.01, H * 0.52]], 0.018, '#5DF0B0', { rond: false }); },
    plus(p, o) { o.anneau(o.col - 0.005, 0.045, '#AEB7C8', { mat: 'metal', haut: 0.9 }); for (const [x, y, c] of [[0.05, 0.53, '#F03A3A'], [0.11, 0.53, '#FFD23F'], [0.05, 0.43, '#3FA8F0'], [0.11, 0.43, '#46C98B'], [-0.05, 0.4, '#F2622E']]) o.poser(p.piece(geo.boule(12), c, { s: [0.022, 0.022, 0.016] }, 'vernis'), x, o.H * y, 0.004); const [x, , z] = o.tour(0, o.H * 0.5, 0.06); p.gC.add(p.piece(geo.boite(0.2), '#E2E6EF', { p: [x, o.H * 0.5, z], s: [o.A * 1.1, o.H * 0.55, 0.2] })); } },
  carreaux: { nom: 'Chemise à carreaux', c: '#A8242E', manche: 0.72, bas: -0.02, ep: 0.036, maille: 1.5, imprime: tartan('#B52A33', '#2B1D26', '#F3D9B0', '#F3D9B0'), ouvert: (t) => 0.2 + 0.16 * t, ourlet: '#7D1A24', large: 0.024, plus(p, o) { o.anneau(o.col - 0.01, 0.034, '#8E1F2A', { off: -0.004, trou: 0.2, haut: 1.25 }); p.paire((s) => { for (let i = 0; i < 4; i++) { const y = o.bas + 0.08 + i * 0.13; if (y < o.col - 0.08) o.bouton(s * ((0.2 + 0.16 * (y - o.bas) / (o.col - o.bas)) * (o.A - o.e) + 0.03), y, 0.015, CREME); } }); } },
  armure: { nom: 'Armure de chevalier', m: 'metal', c: '#BFC8D8', manche: 0.94, jambe: 0.9, ep: (f, s, t, y) => 0.03 + 0.014 * ((((t > 0.5 ? y * 5.5 : s * 4.2) % 1) + 1) % 1), gonfle: 0.045, ourlet: '#E0B04A', large: 0.026,
    plus(p, o) {
      o.anneau(o.col - 0.005, 0.04, '#D8DFEB', { mat: 'metal', haut: 1.1 }); o.anneau(o.H * 0.26, 0.036, '#7A4B2A', { haut: 1.2 }); o.poser(p.piece(geo.boite(0.2), '#E0B04A', { s: [0.11, 0.09, 0.04] }, 'metal'), 0, o.H * 0.26, 0.035);
      p.bras?.forEach((b) => { const g = new THREE.Group(); b.groupe.add(g); const r = (p.c.bras.r ?? 0.13) + 0.07; for (const [y, k] of [[-0.5, 1], [-0.1, 0.94]]) g.add(p.piece(geo.boule(26), (x, Y) => (Y < -0.42 ? '#E0B04A' : '#D8DFEB'), { p: [0, y * r, 0], s: [r * k, r * 0.62, r * k] }, 'metal')); });
      const e = new THREE.Shape(); e.moveTo(-0.12, 0.11); e.lineTo(0.12, 0.11); e.bezierCurveTo(0.12, -0.03, 0.08, -0.1, 0, -0.15); e.bezierCurveTo(-0.08, -0.1, -0.12, -0.03, -0.12, 0.11); const g = new THREE.Group(); g.add(p.piece(relief(e, 0.02, 0.01), '#C0273D'), p.piece(relief(etoile(5, 0.06, 0.028), 0.03, 0.006), OR, { p: [0, 0.0, 0.016] }, 'metal')); o.poser(g, 0, o.H * 0.55, 0.02);
    } },
  doudoune: { nom: 'Doudoune', m: 'vernis', c: '#2FA9C4', manche: 0.95, bas: 0.02, ep: (f, s, t, y) => 0.034 + 0.044 * sqrt(abs(S((t > 0.5 ? y : s * 0.45) * 22))), gonfle: 0.07, ourlet: '#1B4E7A', large: 0.03, peindre(t, V) { t.trait([[0, 0], [0, V.H]], 0.035, '#1B4E7A', { rond: false }); }, plus(p, o) { o.anneau(o.col - 0.01, 0.07, '#2FA9C4', { mat: 'vernis', haut: 0.9, off: -0.01 }); o.trait(tour(6, (k) => [0, 0.05 + (o.col - 0.1) * k * 1.2]), 0.012, '#D5DBE8', 'metal', 0.03); } },
  labo: { nom: 'Blouse de labo', c: '#FBFCFF', manche: 0.92, bas: -0.04, ep: 0.034, ouvert: (t) => 0.1 + 0.26 * max(0, (t - 0.35) / 0.65), couture: '#C6CDDD', point: 0.028, plus(p, o) { o.jupe(o.H * 0.1, 0.16, 0.06, '#FBFCFF', { plis: 5, creux: 0.02 }); o.poser(p.piece(relief((() => { const s = new THREE.Shape(); s.moveTo(-0.07, 0.07); s.lineTo(0.07, 0.07); s.lineTo(0.07, -0.05); s.lineTo(0, -0.08); s.lineTo(-0.07, -0.05); return s; })(), 0.01, 0.005), '#EEF1F8', {}, 'tissu'), o.A * 0.55, o.H * 0.52, 0.008); [['#E8384F', -0.03], ['#2D8CF0', 0], ['#2EBD6B', 0.03]].forEach(([c, x]) => o.poser(p.piece(geo.capsule(0.009, 0.08), c), o.A * 0.55 + x, o.H * 0.52 + 0.085, 0.018)); o.anneau(o.col - 0.012, 0.03, '#EEF1F8', { trou: 0.2, haut: 1.3, off: -0.004 }); } },
  heros: { nom: 'Costume de super-héros', m: 'soyeux', c: '#2C62DA', manche: 0.9, jambe: 0.9, ep: 0.02, ourlet: '#E8324A', large: 0.06, peindre(t, V) { const H = V.H; t.bande(0, H * 0.2, '#E8324A'); }, plus(p, o) { o.anneau(o.H * 0.22, 0.026, OR, { mat: 'vernis', haut: 1.5 }); o.poser(p.piece(geo.boule(14), OR, { s: [0.06, 0.05, 0.03] }, 'metal'), 0, o.H * 0.22, 0.026); const e = new THREE.Shape(); [[-0.13, 0.08], [-0.08, 0.13], [0.08, 0.13], [0.13, 0.08], [0, -0.14]].forEach(([x, y], i) => e[i ? 'lineTo' : 'moveTo'](x, y)); const g = new THREE.Group(); g.add(p.piece(relief(e, 0.012, 0.01), '#E8324A', { s: 1.18, p: [0, 0, -0.006] }), p.piece(relief(e, 0.014, 0.006), OR), p.piece(relief(eclairForme(), 0.2, 0.08), '#E8324A', { p: [0, 0.01, 0.018], s: 0.085 })); o.poser(g, 0, o.H * 0.52, 0.012); } },
  pyjama: { nom: 'Pyjama étoilé', c: '#4A55A8', manche: 0.92, jambe: 0.88, ep: 0.036, maille: 1.35, ourlet: '#FFE08A', large: 0.03, imprime(c) { c.fillStyle = '#4A55A8'; c.fillRect(0, 0, 256, 256); for (const [x, y, r, k] of [[40, 48, 24, '#FFE08A'], [150, 30, 13, '#FFFFFF'], [214, 96, 24, '#FFE08A'], [92, 128, 15, '#FFFFFF'], [40, 196, 14, '#FFFFFF'], [150, 200, 26, '#FFE08A'], [228, 206, 12, '#FFFFFF']]) astre(c, x, y, r, k); c.fillStyle = '#FFF3C4'; c.beginPath(); c.arc(120, 78, 20, 0, 7); c.fill(); c.fillStyle = '#4A55A8'; c.beginPath(); c.arc(130, 72, 17, 0, 7); c.fill(); }, plus(p, o) { o.anneau(o.col - 0.01, 0.032, '#FFE08A', { trou: 0.12, haut: 1.1, off: -0.004 }); for (let i = 0; i < 4; i++) o.bouton(0, o.col - 0.1 - i * (o.col - 0.1) * 0.24, 0.021, '#FFE08A'); } },
  os: { nom: 'Pyjama squelette', c: '#1B1A26', manche: 0.93, jambe: 0.9, ep: 0.026, m: 'soyeux', raies: { n: 2.4, l: 0.2, c: '#F6EFDC', d: 0.6 }, peindre(t, V) { const H = V.H, k = '#F6EFDC'; t.trait([[0, H * 0.12], [0, H * 0.9]], 0.07, k, { rond: false }); for (const [y, l] of [[0.72, 0.8], [0.6, 0.78], [0.48, 0.66], [0.37, 0.5]]) t.trait([[0.02, H * y], [V.A * l * 0.6, H * (y + 0.045)], [V.A * l, H * (y - 0.02)]], 0.055, k, { miroir: true }); t.ovale(0.09, H * 0.17, 0.09, 0.055, k, { miroir: true }); } },
  gilet: { nom: 'Gilet fluo', c: '#D9F53A', manche: 0.04, bas: 0.03, ep: 0.034, ourlet: '#F2622E', large: 0.022, ouvert: (t) => (t > 0.62 ? 0.5 * (t - 0.62) : -1), peindre(t, V) { const H = V.H; t.bande(H * 0.18, H * 0.28, '#DDE3EE').bande(H * 0.4, H * 0.5, '#DDE3EE'); t.trait([[0.42, H * 0.5], [0.5, H]], 0.11, '#DDE3EE', { tour: true, miroir: true, rond: false }); t.trait([[0, 0], [0, H]], 0.02, '#8FA51E', { rond: false }); } },
  bagnard: { nom: 'Tenue de bagnard', c: '#F4F1E8', manche: 0.92, jambe: 0.9, ep: 0.032, raies: { n: 4.2, l: 0.5, c: '#26242F', d: 0.2 }, peindre(t, V) { for (let y = 0.02; y < V.H; y += 0.13) t.bande(y, y + 0.065, '#26242F'); surVentre(t, V, V.A * 0.45, V.H * 0.62, (c) => { c.fillStyle = '#FFFFFF'; c.fillRect(-0.1, -0.04, 0.2, 0.08); }); texte(t, V, '2B-007', V.H * 0.62, 0.05, '#26242F', { x: V.A * 0.45, police: '"Courier New", monospace' }); } },
};
const p0 = (V) => V.H * 0.7;

export const habit = Object.fromEntries(Object.entries(FICHES).map(([id, h]) => [id, { nom: h.nom, poser: (p) => vetir(p, id, h) }]));
export { FRAMBOISE, NUIT };
