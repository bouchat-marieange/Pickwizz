// Les humains : un corps simple et rond dont tout se choisit (silhouette, taille, peau, yeux, cheveux, vêtements).
// Sert au pack « À ton image » et à tous les personnages humains des autres packs : humanoide({ … }) rend une fiche de corps.
import { THREE, geo, fuseau, relief, etoile, coeur, croixForme, maille, toileTexture } from './outils.js';
import { coiffer, mele, eclat, OUVERTS } from './cheveux.js';
import { enfiler, ton } from './garderobe.js';
import { teinteur } from './robes.js';
import { ACCESSOIRES } from './accessoires.js';

const { sin: S, cos: C, PI, abs, max, min, sqrt } = Math, NUIT = '#1B1924', BLANC = '#FFFFFF';
const entre = (a, b, k) => a + (b - a) * k;

// ================= silhouettes =================
// A : demi-largeur du tronc, D : épaisseur, k : évasé vers le bas (<0) ou vers les épaules (>0), taille : galbe
export const SILHOUETTES = {
  menue: { A: 0.27, D: 0.84, k: 0.02, bras: 0.072, jambe: 0.098, tete: -0.02 },
  moyenne: { A: 0.31, D: 0.86, k: -0.02, bras: 0.084, jambe: 0.114 },
  sablier: { A: 0.32, D: 0.86, k: -0.04, bras: 0.08, jambe: 0.12, prof: (t) => 1 - 0.2 * Math.exp(-(((t - 0.12) / 0.34) ** 2)) + 0.06 * Math.exp(-(((t + 0.6) / 0.3) ** 2)) },
  athletique: { A: 0.36, D: 0.8, k: 0.16, m: 2.8, bras: 0.108, jambe: 0.126 },
  ronde: { A: 0.4, D: 0.98, k: -0.12, bras: 0.106, jambe: 0.142, tete: 0.02 },
  tresronde: { A: 0.5, D: 1.0, k: -0.16, m: 2.6, bras: 0.128, jambe: 0.168, tete: 0.035 },
};
// taille : de 0 (haut comme le champignon, le plus petit personnage du jeu) à 4 (deux fois plus haut, jamais davantage)
const TAILLES = [{ j: 0.25, t: 0.37, h: 0.68, w: 0.44 }, { j: 0.3, t: 0.5, h: 0.82, w: 0.49 }, { j: 0.38, t: 0.62, h: 0.92, w: 0.525 }, { j: 0.54, t: 0.74, h: 0.96, w: 0.54 }, { j: 0.73, t: 0.88, h: 0.98, w: 0.545 }];
const mesures = (n) => { const a = TAILLES[Math.floor(max(0, min(4, n)))], b = TAILLES[Math.ceil(max(0, min(4, n)))], k = n - Math.floor(n); return Object.fromEntries(Object.keys(a).map((q) => [q, entre(a[q], b[q], k)])); };

// ================= les yeux =================
// rx, ry : taille ; coin : amande ; penche : coin extérieur vers le haut ; paupiere : à demi baissée ; uni : simple bouton
export const REGARDS = {
  ronds: { rx: 0.098, ry: 0.125 }, grands: { rx: 0.122, ry: 0.158 }, amande: { rx: 0.118, ry: 0.1, coin: 0.5, penche: 0.2 }, felins: { rx: 0.122, ry: 0.092, coin: 0.62, penche: 0.42 },
  etires: { rx: 0.118, ry: 0.074, coin: 0.4, penche: 0.16 }, tombants: { rx: 0.112, ry: 0.108, coin: 0.25, penche: -0.3 }, endormis: { rx: 0.112, ry: 0.122, paupiere: 0.14 }, boutons: { rx: 0.062, ry: 0.082, uni: true },
};
const IRIS = { noir: '#2A2230', brun: '#6B3E1E', noisette: '#A8742E', bleu: '#3E8FE0', vert: '#3FA35A', gris: '#8A97A8', ambre: '#D98E1E', rouge: '#D8263A', violet: '#8E4FD0', rose: '#F0609A' };
const PAIRES = { vaironbv: ['bleu', 'vert'], vaironbb: ['bleu', 'brun'] };
const prunelles = new Map();
function prunelle(id) {
  if (!prunelles.has(id)) {
    const t = toileTexture(256, 256, (c) => {
      const E = (x, y, a, b, k) => { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); }, bete = ['reptile', 'chat', 'chouette', 'alien'].includes(id), coul = { reptile: '#B6C61E', chat: '#5FBF5A', chouette: '#F28A12', alien: '#17131F' }[id] || IRIS[id] || id;
      const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#CFC6DE'); g.addColorStop(0.35, '#FFFFFF'); g.addColorStop(1, '#FFFFFF'); c.fillStyle = bete && id !== 'chat' ? eclat(coul, 0.45) : g; c.fillRect(0, 0, 256, 256);
      if (id === 'alien') { const q = c.createRadialGradient(128, 200, 10, 128, 130, 170); q.addColorStop(0, '#7A4FE0'); q.addColorStop(0.45, '#33205E'); q.addColorStop(1, '#0D0A14'); c.fillStyle = q; c.fillRect(0, 0, 256, 256); E(80, 78, 32, 26, '#FFFFFF'); E(178, 178, 15, 12, '#C9B4FF'); return; }
      const [a, b] = id === 'chouette' ? [116, 116] : id === 'reptile' ? [112, 114] : id === 'chat' ? [98, 104] : [80, 88]; E(128, 132, a, b, eclat(coul, 0.42));
      const q = c.createRadialGradient(128, 190, 8, 128, 130, a * 1.1); q.addColorStop(0, eclat(coul, 1.55)); q.addColorStop(0.55, coul); q.addColorStop(1, eclat(coul, 0.6)); E(128, 133, a - 9, b - 9, q);
      c.globalAlpha = 0.28; c.strokeStyle = eclat(coul, 1.7); c.lineWidth = 3; for (let i = 0; i < 26; i++) { const t2 = (i / 26) * 6.283; c.beginPath(); c.moveTo(128 + C(t2) * a * 0.45, 133 + S(t2) * b * 0.45); c.lineTo(128 + C(t2) * a * 0.8, 133 + S(t2) * b * 0.8); c.stroke(); } c.globalAlpha = 1;
      if (id === 'reptile') E(128, 133, 14, 92, '#120E16'); else if (id === 'chat') E(128, 133, 22, 82, '#120E16'); else if (id === 'chouette') E(128, 133, 62, 62, '#120E16'); else E(128, 134, 38, 43, '#120E16');
      E(94, 92, 25, 23, '#FFFFFF'); E(162, 172, 12, 11, 'rgba(255,255,255,.75)');
    }); t.userData.commun = true; prunelles.set(id, t);
  }
  return prunelles.get(id);
}
function oeil(p, o, etat, R, { iris, cils, fard, liner }) {
  const { rx, ry, s: cote } = o, s = cote || 1, g = new THREE.Group(), rz = rx * 0.46, bord = (x) => 1 - (R.coin || 0) * abs(x) ** 2.4 * 0.5, pente = (x) => (R.penche || 0) * x * s * 0.55, dome = (x, y) => rz * sqrt(max(0, 1 - x * x - y * y));
  const place = (x, y) => [x * rx, (y * bord(x) + pente(x)) * ry, dome(x, y)], trait = (pts, k, c = NUIT) => g.add(p.piece(fuseau(pts.map(([x, y]) => { const q = place(x, y); return [q[0], q[1], q[2] * 0.7 + 0.014]; }), rx * k, rx * k * 0.7, { seg: 16, cotes: 7 }), c, { ombre: false }));
  const relie = (sh, c, k) => g.add(p.piece(relief(sh, 0.3, 0.12), c, { p: [0, 0, rz * 0.55], s: k, ombre: false })), M = max(rx, ry);
  const cilsA = (haut, sens = 1) => { if (!cils) return; const n = { naturels: 3, fournis: 5, longs: 5, papillon: 8, bas: 4 }[cils] || 3, l = { naturels: 0.3, fournis: 0.34, longs: 0.62, papillon: 0.5, bas: 0.36 }[cils] || 0.3; for (let i = 0; i < n; i++) { const t = cils === 'papillon' ? i / (n - 1) : 0.45 + 0.55 * (i / (n - 1)), x = (t * 2 - 1) * s * 0.94, y = haut(x), q = place(x, y), dx = x * 0.7 * l + s * 0.12, dy = (0.55 + 0.45 * (1 - abs(x))) * l * sens; g.add(p.piece(fuseau([[q[0], q[1], q[2] * 0.7 + 0.014], [q[0] + dx * rx * 0.5, q[1] + dy * rx * 0.35, q[2] * 0.7 + 0.026], [q[0] + dx * rx, q[1] + dy * rx, q[2] * 0.7 + 0.03]], rx * 0.075, rx * 0.02, { seg: 6, cotes: 6 }), fard === 'neon' ? '#FF3D9A' : NUIT, { ombre: false })); } };
  if (etat === 'joie') { trait([[-0.95, -0.35], [-0.55, 0.24], [0, 0.44], [0.55, 0.24], [0.95, -0.35]], 0.17); cilsA((x) => 0.44 - 0.8 * x * x); return g; }
  if (etat === 'ferme') { trait([[-0.95, 0.05], [-0.5, -0.28], [0, -0.4], [0.5, -0.28], [0.95, 0.05]], 0.16); cilsA((x) => -0.4 + 0.45 * x * x, -1); return g; }
  if (etat === 'etoile') { relie(etoile(5, 1, 0.5), '#FFC233', M * 1.05); return g; } if (etat === 'coeur') { relie(coeur(), '#F0386B', M * 0.95); return g; } if (etat === 'croix') { relie(croixForme(), NUIT, M * 0.72); return g; }
  const coupe = { mi: () => 0.06, fache: (x) => 0.3 + 0.48 * x * s, triste: (x) => 0.36 - 0.46 * x * s, malin: (x) => 0.12 + 0.22 * x * s }[etat] || (R.paupiere !== undefined ? () => R.paupiere : null);
  const boule = (n) => { const q = geo.boule(n), k = q.userData.partage ? q.clone() : q; k.userData = {}; return k; }, courber = (G, dz = 1, ex = 1) => { const P = G.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); P.setXYZ(i, x * rx * ex, (y * bord(x) + pente(x)) * ry * ex, P.getZ(i) * rz * dz); } G.computeVertexNormals(); return G; };
  const G = boule(28), P = G.attributes.position, uv = new Float32Array(P.count * 2); for (let i = 0; i < P.count; i++) { if (coupe) { const y = coupe(P.getX(i)); if (P.getY(i) > y) P.setY(i, y); } uv[i * 2] = (P.getX(i) + 1) / 2; uv[i * 2 + 1] = (P.getY(i) + 1) / 2; }
  G.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); const id = R.uni ? '#1B1924' : PAIRES[iris]?.[cote > 0 ? 1 : 0] || iris, cle = `oeil.${id}`; const m = p.mats.get(cle) || p.matMap(cle, prunelle(id), { rug: 0.16 }); const E = maille(courber(G), m, { ombre: false }); E.userData.libre = true; g.add(E);
  const peau = p.c.fond, l = boule(26), Q = l.attributes.position, seuil = (x) => (coupe ? coupe(x) - 0.03 : fard || R.paupiere !== undefined ? 0.62 : 0.9); for (let i = 0; i < Q.count; i++) { const y = seuil(Q.getX(i)); if (Q.getY(i) < y) { const e = sqrt(max(0, 1 - y * y)); Q.setXYZ(i, max(-e, min(e, Q.getX(i))), y, max(-e, min(e, Q.getZ(i)))); } }
  const ombre = { rose: '#E87AA8', bleu: '#3F8FE0', dore: '#D9A53A', vert: '#2FA37A', violet: '#8E4FD0', fume: '#3A3440', neon: '#39F0C8', gothique: '#1B1520' }[fard] || eclat(peau, 0.84); if (!R.uni) g.add(p.piece(courber(l, 1.14, 1.05), ombre, { ombre: false }, fard ? 'soyeux' : 'peau'));
  const h = (x) => { const e = sqrt(max(0, 1 - x * x)); return coupe ? min(e, coupe(x)) : min(e, seuil(x) + 0.02); }; if (!R.uni) trait([-0.97, -0.75, -0.4, 0, 0.4, 0.75, 0.97].map((x) => [x, h(x)]), liner || fard === 'gothique' ? 0.17 : 0.1); if (liner) trait([[0.8 * s, h(0.8)], [1.1 * s, h(0.97) + 0.28], [1.42 * s, h(0.97) + 0.62]], 0.13);
  if (cils) { cilsA(h); if (cils === 'bas' || cils === 'papillon') cilsA((x) => -sqrt(max(0, 1 - x * x)), -0.7); }
  return g;
}

// ================= le corps =================
// o : { peau, corpulence, taille, coupe, cheveux, c2, pilosite, poil, regard, iris, cils, fard, liner, sourcils, sourcil (couleur), levres, joues, signe, nez, rides,
//   vetements : [[id, {c…}]…], chaussures : 'baskets' ou ['baskets', {ancienne couleur: nouvelle}], porte : { tete: 'hautdeforme' ou [id, {…}], main…}, bouche, tete : {…}, batir(p), plus(p), cle }
export function humanoide(o) {
  const M = mesures(o.taille ?? 2), s = SILHOUETTES[o.corpulence] || SILHOUETTES.moyenne, peau = o.peau || '#E8B48C', R = REGARDS[o.regard] || REGARDS.ronds, main = o.gants || peau, H = M.t, larg = 0.86 + 0.07 * (M.t / 0.7) * 2;
  const tete = { A: M.w + (s.tete || 0), H: M.h, D: 0.9, m: 2.25, n: 2.05, k: -0.03, ...o.tete }, tronc = { A: s.A * larg, H, D: s.D, m: s.m || 2.5, n: 2.1, k: s.k, prof: s.prof }, chapeau = o.chapeau ?? (o.porte?.tete ? !OUVERTS.has([].concat(o.porte.tete)[0]) : false);
  const c = {
    humain: true, cle: o.cle, matiere: 'peau', fond: peau, tete, tronc, pivot: H * 0.84, cou: 0.74, jambe: M.j - 0.06 + (s.jambe - 0.11) * 0.3, fonte: 0.07,
    yeux: [[(R.rx > 0.11 ? 0.225 : 0.215), 0.47, R.rx, R.ry]], paupiere: eclat(peau, 0.84), bouche: { y: 0.21, l: 0.36, style: 'mince', ...o.bouche }, joues: { x: 0.34, y: 0.29, l: 0.17, c: o.joues || (parseInt(peau.slice(1, 3), 16) < 140 ? '#A8403E' : '#F08A8E') },
    peindreT(t) { if (o.signe === 'vitiligo') { const v = mele(peau, '#FFEFE2', 0.72); for (const [x, y, a, b] of [[0.3, 0.52, 0.17, 0.2], [-0.02, 0.2, 0.17, 0.09], [-0.42, 0.7, 0.12, 0.16], [0.1, 0.86, 0.16, 0.1], [-0.5, 0.3, 0.08, 0.14]]) t.ovale(x, y * tete.H, a, b, v); } o.peindreT?.(t); },
    peindreC(t, V) { t.bande(0, H * 0.9, o.dessous || '#F7F3EC'); o.peindreC?.(t, V); }, // un maillot peint à même le corps : on n'est jamais nu sous une veste ouverte
    bras: { y: 0.76, l: 0.3 + (H - 0.5) * 0.36, r: s.bras * 1.08, r1: s.bras * 0.88, rm: s.bras * 1.05, k: 0.09, rentre: 0.055, main, c: o.manches ? o.manches : undefined, batirMain(p, g, q, br) { const r = s.bras * 1.02; p.chair.boule(g, main, { p: [0, -r * 0.35, 0], s: [r * 0.98, r * 1.16, r * 0.78], br, k: 0.04 }); p.chair.boule(g, main, { p: [-r * 0.72, -r * 0.1, r * 0.42], s: [r * 0.36, r * 0.62, r * 0.36], r: [0.5, 0, -0.5], br, k: 0.035 }); } },
    pattes: { r: s.jambe, x: tronc.A * 0.47, c: o.jambes || peau, pied: o.jambes || peau, k: 0.06 }, chapeau: { r: 0.8, incl: -0.07 }, sousChapeau: { ...tete, A: tete.A + (o.coupe === 'chauve' ? 0.012 : 0.05), H: tete.H + (o.coupe === 'chauve' ? 0.01 : 0.045), r: 0.9, y0: 0 },
    oeil: (p, x, etat) => oeil(p, x, etat, R, { iris: o.iris || 'brun', cils: o.cils, fard: o.fard, liner: o.liner }),
    batir(p) {
      const { chair: ch } = p; for (const q of [-1, 1]) ch.boule(p.tete, peau, { p: [q * p.T.a(p.fy(0.44)) * 1.0, p.fy(0.44), -0.02], s: [0.055, 0.105, 0.075], r: [0, 0, -q * 0.12], br: ch.branche(), k: 0.04 });
      const n = { petit: [0.034, 0.03], rond: [0.05, 0.042], long: [0.04, 0.075], large: [0.07, 0.045], pointu: [0.032, 0.04] }[o.nez || 'rond'], y = p.fy(0.335); ch.boule(p.tete, eclat(peau, 0.96), { p: [0, y + (o.nez === 'long' ? 0.03 : 0), p.T.z(0, y) + 0.004], s: [n[0], n[1], o.nez === 'pointu' ? 0.09 : 0.046], k: 0.03 });
      if (M.t > 0.75) ch.tube(p.corps, [[0, H * 0.86, 0], [0, H * 1.0, 0]], 0.13, 0.12, peau, { k: 0.05 });
      o.batir?.(p);
    },
    habiller(p) { visage(p, o, R, peau); coiffer(p, { coupe: o.coupe, couleur: o.cheveux || '#3A2416', c2: o.c2, pilosite: o.pilosite, poil: o.poil, chapeau }); enfiler(p, o.vetements || []); porter(p, 'pieds', p.f.pieds ? null : o.chaussures); for (const [k, v] of Object.entries(o.porte || {})) if (!p.f[k]) porter(p, k, v); o.plus?.(p); },
  };
  return c;
}
// Pour les packs : personne({ … }) ou personne((v) => ({ … })) ; v vient de la robe choisie ({ id, nom, c, v: { … } })
export const personne = (base) => (f, robe) => humanoide(typeof base === 'function' ? base(robe.v || {}) : { ...base, ...robe.v });
// Un accessoire du catalogue, recoloré au besoin : porter(p, 'tete', ['hautdeforme', { '#ancienne': '#nouvelle' }])
export function porter(p, ou, quoi) { if (!quoi) return; const [id, t] = Array.isArray(quoi) ? quoi : [quoi], garde = p.teinte; if (t) p.teinte = teinteur(t); ACCESSOIRES[ou][id]?.poser(p); p.teinte = garde; }

// Sourcils, lèvres, maquillage et signes particuliers
function visage(p, o, R, peau) {
  const T = p.T, y0 = p.fy(p.c.yeux[0][1]), ex = p.c.yeux[0][0], poil = o.sourcil || (o.cheveux && o.cheveux !== 'arcenciel' ? eclat(o.cheveux, parseInt(o.cheveux.slice(1, 3), 16) > 200 ? 0.72 : 0.8) : '#3A2416'), style = o.sourcils || 'naturels';
  if (style !== 'aucun') { const e = { fins: [0.013, 0.4], naturels: [0.021, 0.3], epais: [0.032, 0.24], arques: [0.018, 0.75], broussailleux: [0.042, 0.2] }[style] || [0.021, 0.3], l = R.rx * 1.02; p.sourcils = p.paire((s) => { const y = y0 + R.ry * 1.42, g = p.surFace(new THREE.Group(), s * ex, y, 0.012); g.add(p.piece(fuseau([[-s * l * 0.96, e[1] * 0.012 - 0.004, 0], [-s * l * 0.5, e[1] * 0.036, 0.008], [s * l * 0.1, e[1] * 0.06, 0.012], [s * l * 0.65, e[1] * 0.034, 0.006], [s * l * 1.05, -0.016, -0.008]], e[0] * 0.3, e[0] * 0.18, { milieu: e[0] * 1.12, seg: 18, cotes: 9 }), poil, { ombre: false }, 'cheveux')); const b = g.position.y, z = g.rotation.z; p.anime((t, dt, q) => { const k = { fache: [-0.03, 0.42], triste: [0.012, -0.36], croix: [0.02, 0], etoile: [0.04, 0], coeur: [0.035, 0], joie: [0.03, 0], malin: [s > 0 ? 0.045 : -0.02, 0.12] }[q.yeux] || [0, 0], h = q.bouche === 'oh' ? 0.045 : 0; g.position.y += (b + k[0] + h - g.position.y) * min(1, dt * 14); g.rotation.z += (z + s * k[1] - g.rotation.z) * min(1, dt * 14); }); return g; }); }
  if (o.levres) p.decal(0, p.yb + 0.004, 0.24, 0.13, (g, W, Q) => { g.fillStyle = o.levres; g.beginPath(); g.moveTo(W * 0.06, Q * 0.45); g.bezierCurveTo(W * 0.24, Q * 0.1, W * 0.42, Q * 0.06, W * 0.5, Q * 0.24); g.bezierCurveTo(W * 0.58, Q * 0.06, W * 0.76, Q * 0.1, W * 0.94, Q * 0.45); g.bezierCurveTo(W * 0.74, Q * 0.98, W * 0.26, Q * 0.98, W * 0.06, Q * 0.45); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(W * 0.5, Q * 0.72, W * 0.13, Q * 0.07, 0, 0, 7); g.fill(); }, 256, 0.005);
  const deux = (f) => p.paire(f), rond = (x, y, l, h, d, r = 128) => p.decal(x, y, l, h, d, r, 0.006), so = eclat(peau, 0.55), bas = p.fy(R.ry > 0.14 ? 0.285 : 0.31); // sous les yeux, même très grands
  const signes = {
    rousseur: () => deux((s) => rond(s * 0.2, bas, 0.3, 0.14, (g, W, Q) => { g.fillStyle = so; for (let i = 0; i < 13; i++) { g.beginPath(); g.arc(W * (0.08 + ((i * 37) % 84) / 100), Q * (0.14 + ((i * 53) % 72) / 100), 7 + (i % 3) * 1.6, 0, 7); g.fill(); } }, 256)),
    grain: () => p.surFace(p.piece(geo.boule(12), eclat(peau, 0.4), { s: [0.02, 0.02, 0.012], ombre: false }), 0.19, p.fy(0.235), 0.001),
    cicatrice: () => rond(-0.25, p.fy(0.21), 0.15, 0.18, (g, W, Q) => { g.strokeStyle = mele(peau, '#B4414A', 0.6); g.lineWidth = 9; g.beginPath(); g.moveTo(W * 0.6, Q * 0.05); g.lineTo(W * 0.36, Q * 0.95); g.stroke(); g.lineWidth = 5; for (const k of [0.14, 0.86]) { g.beginPath(); g.moveTo(W * 0.2, Q * k); g.lineTo(W * 0.8, Q * (k + 0.03)); g.stroke(); } }, 256),
    pansement: () => rond(0, p.fy(0.37), 0.26, 0.1, (g, W, Q) => { g.fillStyle = '#F2C49A'; g.beginPath(); g.roundRect(2, 3, W - 4, Q - 6, Q * 0.42); g.fill(); g.fillStyle = '#E0A878'; g.fillRect(W * 0.34, 5, W * 0.32, Q - 10); g.fillStyle = '#B87E50'; for (const x of [0.14, 0.24, 0.76, 0.86]) for (const y of [0.35, 0.65]) { g.beginPath(); g.arc(W * x, Q * y, 2, 0, 7); g.fill(); } }, 256),
    auditif: () => { const x = -T.a(p.fy(0.44)) - 0.05; p.tete.add(p.piece(geo.capsule(0.03, 0.09), '#3FA8F0', { p: [x + 0.01, p.fy(0.52), -0.08], r: [0.5, 0, -0.1] }, 'vernis'), p.piece(fuseau([[x + 0.01, p.fy(0.57), -0.06], [x - 0.02, p.fy(0.56), 0.02], [x - 0.012, p.fy(0.45), 0.05]], 0.009, 0.009, { cotes: 7 }), '#BFE4FF', {}, 'vernis'), p.piece(geo.boule(10), '#BFE4FF', { p: [x - 0.008, p.fy(0.45), 0.05], s: 0.024 }, 'vernis')); },
    paillettes: () => deux((s) => rond(s * 0.3, bas, 0.32, 0.15, (g, W, Q) => { for (let i = 0; i < 24; i++) { g.fillStyle = ['#FFD93B', '#FF7AC0', '#6FE0FF', '#FFFFFF'][i % 4]; g.beginPath(); g.arc(W * (0.08 + ((i * 41) % 84) / 100), Q * (0.12 + ((i * 59) % 76) / 100), 5 + (i % 3) * 3, 0, 7); g.fill(); } }, 256)),
    etoile: () => rond(0.33, y0 - 0.01, 0.34, 0.4, (g, W, Q) => { g.fillStyle = '#E8384F'; g.beginPath(); g.moveTo(W * 0.62, 0); g.lineTo(W * 0.2, Q * 0.55); g.lineTo(W * 0.5, Q * 0.52); g.lineTo(W * 0.34, Q); g.lineTo(W * 0.86, Q * 0.4); g.lineTo(W * 0.54, Q * 0.44); g.fill(); }, 256),
  };
  signes[o.signe]?.();
  if (o.rides) deux((s) => { rond(s * (ex + R.rx * 1.5), y0 - 0.02, 0.1, 0.14, (g, W, Q) => { g.strokeStyle = eclat(peau, 0.76); g.lineWidth = 5; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(W * (s > 0 ? 0.15 : 0.85), Q * (0.5 + k * 0.1)); g.lineTo(W * (s > 0 ? 0.85 : 0.15), Q * (0.5 + k * 0.3)); g.stroke(); } }); rond(s * 0.2, p.yb + 0.075, 0.07, 0.16, (g, W, Q) => { g.strokeStyle = eclat(peau, 0.8); g.lineWidth = 6; g.beginPath(); g.moveTo(W * (s > 0 ? 0.2 : 0.8), Q * 0.1); g.quadraticCurveTo(W * (s > 0 ? 0.9 : 0.1), Q * 0.5, W * (s > 0 ? 0.7 : 0.3), Q * 0.9); g.stroke(); }); });
  if (o.fard && o.fard !== 'neon') { const k = { rose: '#E87AA8', bleu: '#3F8FE0', dore: '#D9A53A', vert: '#2FA37A', violet: '#8E4FD0', fume: '#3A3440', gothique: '#1B1520' }[o.fard]; if (k) deux((s) => rond(s * ex, y0 + R.ry * 0.62, R.rx * 3, R.ry * 1.6, (g, W, Q) => { const q = g.createRadialGradient(W / 2, Q * 0.7, 2, W / 2, Q * 0.7, W * 0.46); q.addColorStop(0, k); q.addColorStop(0.55, k + 'AA'); q.addColorStop(1, k + '00'); g.fillStyle = q; g.fillRect(0, 0, W, Q); })); }
}
export { ton, eclat, mele };
