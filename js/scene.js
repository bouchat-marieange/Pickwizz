// Le chapiteau : piste, rideau, tambours à trappe, podium, projecteurs… et tous les avatars.
// La guirlande d'ampoules du banc de piste EST le chrono : elle s'éteint ampoule par ampoule.
import { THREE, geo, maille, etoile, relief, toileTexture, jeter, lisse } from './avatar/outils.js';
import { creerRendu, eclairer } from './avatar/studio.js';
import { Perso } from './avatar/perso.js';
import { Ressort } from './avatar/elastique.js';
import { REPONSES } from './partie.js';
import { calme } from './ui.js';

const PI = Math.PI, TAU = PI * 2, S = Math.sin, R = Math.random, borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = THREE.MathUtils.lerp;
export const N_AMPOULES = 60;
const RAYON = 6.2, FOV = 30;

// Range n personnages dans un cercle, aussi grands que possible, en quinconce.
export function places(n, r = 5, max = 1.3, cw = 2.05, cd = 1.95) {
  if (!n) return [];
  for (let s = max; ; s -= 0.03) for (let rangs = 1; rangs <= 9; rangs++) {
    const prof = (rangs - 1) * cd * s; if (prof / 2 > r * 0.8) break; const L = [];
    for (let i = 0; i < rangs; i++) { const z = -prof / 2 + i * cd * s, demi = Math.sqrt(Math.max(0, r * r - z * z)) - s * 0.62; L.push({ z, cap: demi < 0 ? 0 : Math.floor((2 * demi) / (cw * s)) + 1 }); }
    let total = L.reduce((a, l) => a + l.cap, 0); if (total < n && s > 0.24) continue;
    for (let k = 0; total > n; k++) { const l = L.reduce((a, b) => (b.cap > a.cap || (b.cap === a.cap && k % 2) ? b : a)); l.cap--; total--; }
    const out = []; L.forEach((l, i) => { for (let j = 0; j < l.cap; j++) out.push({ x: (j - (l.cap - 1) / 2) * cw * s + (l.cap % 2 === (L[i - 1]?.cap ?? 1) % 2 && i % 2 ? cw * s * 0.25 : 0), z: l.z, s }); });
    while (out.length < n) out.push({ x: (R() - 0.5) * r, z: (R() - 0.5) * r, s }); return out;
  }
}

// Une chorale d'acrobates : les rangs du fond montent sur les épaules des premiers, pour que tout un groupe tienne sur un tambour.
export function chorale(n, large, haut = 3, max = 1.05) {
  if (!n) return []; let s = max, cap, rangs;
  for (; s > 0.16; s -= 0.02) { cap = Math.max(1, Math.floor((large - 0.35 * s) / (1.42 * s))); rangs = Math.ceil(n / cap); if ((rangs - 1) * 0.82 * s + 2.2 * s <= haut && (n > 4 || rangs <= cap)) break; }
  const out = []; for (let i = 0; i < rangs; i++) { const m = Math.min(cap, n - i * cap); for (let j = 0; j < m; j++) out.push({ x: (j - (m - 1) / 2) * 1.42 * s, y: i * 0.82 * s, z: 0.5 * s * Math.min(1, rangs - 1) - i * 0.42 * s, s }); }
  return out;
}

// Le public du podium s'installe devant, au bord de la piste.
function parterre(n) {
  for (let s = 0.8; ; s -= 0.03) { const L = []; for (let z = 2.8; z <= 4.6; z += 1.15 * s) { const demi = Math.sqrt(5.75 * 5.75 - z * z) - s * 0.6; L.push({ z, cap: Math.floor((2 * demi) / (1.5 * s)) + 1 }); } const total = L.reduce((a, l) => a + l.cap, 0); if (total < n && s > 0.25) continue;
    const out = []; let reste = n; for (const l of L.reverse()) { const m = Math.min(l.cap, reste); reste -= m; for (let j = 0; j < m; j++) out.push({ x: (j - (m - 1) / 2) * 1.5 * s, z: l.z, s }); } return out; }
}

export class Piste {
  constructor(canvas, etiquettes, { surSon = () => {}, ratio = 2 } = {}) {
    this.canvas = canvas; this.zone = etiquettes; this.surSon = surSon; this.acteurs = new Map(); this.t = 0; this.minuteurs = []; this.k = 0;
    this.rendu = creerRendu(canvas, { alpha: false, ratio }); this.ratio = Math.min(ratio, devicePixelRatio || 1);
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#141B4D'); this.scene.fog = new THREE.Fog('#141B4D', 34, 62);
    this.soleil = eclairer(this.scene, this.rendu, { taille: 8.5, carte: 2048, env: 0.42, cle: 2.5, sol: '#C58A6A' }); this.soleil.position.set(5, 13, 9);
    this.hemi = this.scene.children.find((x) => x.isHemisphereLight);
    this.cam = new THREE.PerspectiveCamera(FOV, 16 / 9, 0.5, 120);
    this.C = { l: new Ressort(24, 26, 9.5), x: new Ressort(0, 26, 9.5), y: new Ressort(1, 26, 9.5), z: new Ressort(0, 26, 9.5), e: new Ressort(0.36, 26, 9.5), a: new Ressort(0, 26, 9.5), dx: new Ressort(0.2, 26, 9.5), dy: new Ressort(0, 26, 9.5) }; this.balance = 0.05;
    this.batir(); this.tambours = []; this.lentes = 0; this.moy = 16;
    let avant = performance.now(); const boucle = (t) => { requestAnimationFrame(boucle); const vrai = t - avant, dt = Math.min(0.05, vrai / 1000); avant = t; this.image(dt, vrai); }; requestAnimationFrame(boucle);
  }

  // ---------- le décor ----------
  batir() {
    const s = this.scene, D = (this.decor = new THREE.Group()); s.add(D); const L = (o) => new THREE.MeshLambertMaterial(o), std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.45, ...o });
    // toile rayée : parois et toit
    const raies = (n, a, b, h = 8) => toileTexture(1024, h, (c) => { for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect((i * 1024) / n, 0, 1024 / n + 1, h); } });
    const paroi = new THREE.Mesh(new THREE.CylinderGeometry(19, 19, 12, 72, 1, true), L({ map: raies(32, '#3259D2', '#2643A6'), side: THREE.BackSide })); paroi.position.y = 6; paroi.rotation.y = PI / 32; D.add(paroi);
    const toit = new THREE.Mesh(new THREE.ConeGeometry(19.2, 9, 72, 1, true), L({ map: raies(32, '#2C50C2', '#223C98'), side: THREE.BackSide })); toit.position.y = 16.4; toit.rotation.y = PI / 32; D.add(toit);
    // lambrequin festonné
    const lam = toileTexture(2048, 128, (c, w, h) => { const n = 32; for (let i = 0; i < n; i++) { const x = (i * w) / n, l = w / n; c.fillStyle = i % 2 ? '#E8384F' : '#FFF4E0'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + l, 0); c.lineTo(x + l, h * 0.5); c.arc(x + l / 2, h * 0.5, l / 2, 0, PI); c.lineTo(x, 0); c.fill(); } c.fillStyle = '#FFC233'; c.fillRect(0, 0, w, 12); });
    const frise = new THREE.Mesh(new THREE.CylinderGeometry(18.8, 18.8, 1.5, 72, 1, true), new THREE.MeshLambertMaterial({ map: lam, side: THREE.BackSide, transparent: true, alphaTest: 0.5 })); frise.position.y = 11.3; D.add(frise);
    // gradins et public en ombres chinoises
    this.public = [[17.6, 2.6, '#16205E', 5], [16.2, 1.5, '#111946', 4]].map(([r, y, c, h], q) => {
      const t = toileTexture(2048, 160, (x, w, hh) => { x.fillStyle = c; x.fillRect(0, hh * 0.6, w, hh); for (let i = 0; i < 74; i++) { const px = ((i + 0.5) / 74) * w, g = 13 + ((i * 7) % 5); x.beginPath(); x.arc(px, hh * 0.45 + ((i * 13) % 7) * 2, g, 0, TAU); x.fill(); x.beginPath(); x.ellipse(px, hh * 0.72, g * 1.45, 34, 0, 0, TAU); x.fill(); } });
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h * 0.55, 72, 1, true), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, transparent: true, alphaTest: 0.4, fog: false })); m.position.y = y; m.userData.y = y; m.rotation.y = q * 0.4; D.add(m); return m;
    });
    // sol
    const dehors = new THREE.Mesh(new THREE.CircleGeometry(19, 64), L({ map: toileTexture(1024, 1024, (c, w) => {
      const m = w / 2, g = c.createRadialGradient(m, m, 150, m, m, m); g.addColorStop(0, '#5B77E0'); g.addColorStop(0.35, '#3A55BE'); g.addColorStop(1, '#1E2C78'); c.fillStyle = g; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(255,255,255,.055)'; c.lineWidth = 14; for (let r = 214; r < 520; r += 44) { c.beginPath(); c.arc(m, m, r, 0, TAU); c.stroke(); }
      for (let i = 0; i < 420; i++) { const a = R() * TAU, r = 200 + R() * 300; c.save(); c.translate(m + Math.cos(a) * r, m + S(a) * r); c.rotate(R() * 6); c.fillStyle = ['#FFC233', '#E8384F', '#2EBD6B', '#FFF4E0', '#F06AB5'][i % 5]; c.globalAlpha = 0.75; c.fillRect(-3, -2, 7, 4); c.restore(); }
    }) })); dehors.rotation.x = -PI / 2; dehors.position.y = -0.02; dehors.receiveShadow = true; D.add(dehors);
    const sable = toileTexture(1024, 1024, (c, w) => {
      const m = w / 2, g = c.createRadialGradient(m, m, 40, m, m, m); g.addColorStop(0, '#FFDFA6'); g.addColorStop(0.7, '#F5C27C'); g.addColorStop(1, '#D9985A'); c.fillStyle = g; c.fillRect(0, 0, w, w);
      c.save(); c.translate(m, m); c.fillStyle = 'rgba(232,56,79,.17)'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = -PI / 2 + (i * PI) / 8, r = i % 2 ? 150 : 330; c.lineTo(Math.cos(a) * r, S(a) * r); } c.closePath(); c.fill(); c.strokeStyle = 'rgba(232,56,79,.2)'; c.lineWidth = 10; for (const r of [390, 412]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); } c.restore();
      for (let i = 0; i < 2600; i++) { c.fillStyle = i % 2 ? 'rgba(255,240,205,.5)' : 'rgba(150,92,40,.22)'; c.save(); c.translate(R() * w, R() * w); c.rotate(R() * 6); c.fillRect(0, 0, 3 + R() * 7, 1.6); c.restore(); }
    });
    const sol = new THREE.Mesh(new THREE.CircleGeometry(RAYON - 0.15, 72), new THREE.MeshStandardMaterial({ map: sable, roughness: 0.95 })); sol.rotation.x = -PI / 2; sol.receiveShadow = true; D.add(sol);
    // banc de piste
    const profil = [[RAYON - 0.32, 0], [RAYON - 0.32, 0.4], [RAYON - 0.26, 0.5], [RAYON - 0.12, 0.55], [RAYON + 0.5, 0.55], [RAYON + 0.64, 0.48], [RAYON + 0.7, 0.36], [RAYON + 0.7, 0]].map(([a, b]) => new THREE.Vector2(a, b));
    const banc = new THREE.Mesh(new THREE.LatheGeometry(profil.reverse(), 120), new THREE.MeshPhysicalMaterial({ map: raies(48, '#E8384F', '#FFF4E0'), roughness: 0.35, clearcoat: 0.7 })); banc.castShadow = banc.receiveShadow = true; D.add(banc);
    // les 60 ampoules : la première s'éteint au fond, puis dans le sens des aiguilles d'une montre
    this.ampoules = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 14, 10), new THREE.MeshBasicMaterial({ toneMapped: false }), N_AMPOULES); this.ampoules.frustumCulled = false;
    const halo = toileTexture(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.36)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
    const pos = [], col = []; this.A = Array.from({ length: N_AMPOULES }, (_, i) => { const a = -PI / 2 + ((i + 0.5) / N_AMPOULES) * TAU, x = Math.cos(a) * (RAYON + 0.2), z = S(a) * (RAYON + 0.2); pos.push(x, 0.68, z); col.push(1, 1, 1); return { x, z, v: 1, r: new Ressort(1, 300, 8) }; });
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    this.halos = new THREE.Points(hg, new THREE.PointsMaterial({ map: halo, size: 4.2, opacity: 0.55, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false })); D.add(this.ampoules, this.halos); this.allumees = N_AMPOULES; this.regime = 'fete';
    // rideau
    const velours = (l, c) => { const g = new THREE.PlaneGeometry(l, 5.2, 60, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, S(p.getX(i) * 5.2) * 0.16); g.computeVertexNormals(); const m = new THREE.Mesh(g, std({ color: c, roughness: 0.7, side: THREE.DoubleSide })); m.receiveShadow = true; return m; };
    this.rideaux = [-1, 1].map((k) => { const m = velours(3.4, '#C9253E'); m.position.set(k * 1.62, 2.6, -10.2); D.add(m); return m; }); this.ouverture = new Ressort(0, 60, 11);
    const fond = new THREE.Mesh(new THREE.PlaneGeometry(7, 5.2), new THREE.MeshBasicMaterial({ color: '#0C1030' })); fond.position.set(0, 2.6, -10.9); D.add(fond);
    for (const k of [-1, 1]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 5.8, 20), new THREE.MeshPhysicalMaterial({ map: (() => { const t = toileTexture(64, 256, (c, w, h) => { c.fillStyle = '#FFF4E0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#E8384F'; c.lineWidth = 22; for (let i = -2; i < 8; i++) { c.beginPath(); c.moveTo(-10, i * 48); c.lineTo(74, i * 48 + 84 - 36); c.stroke(); } }); return t; })(), roughness: 0.35, clearcoat: 0.7 })); m.position.set(k * 3.6, 2.9, -9.9); const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16), std({ color: '#FFC233', roughness: 0.25, metalness: 0.4 })); b.position.y = 3.1; m.add(b); m.castShadow = true; D.add(m); }
    // fronton
    this.titre = 'Kwizz en piste !'; const peindre = (this.peindre = () => toileTexture(1024, 288, (c, w, h) => { c.fillStyle = '#FFC233'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 90); c.fill(); c.fillStyle = '#E8384F'; c.beginPath(); c.roundRect(26, 26, w - 52, h - 52, 70); c.fill(); c.fillStyle = '#FFF4E0'; c.font = '150px Shrikhand, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(this.titre, w / 2, h / 2 + 8, w - 110); }));
    const enseigne = new THREE.Mesh(new THREE.PlaneGeometry(8, 2.25), new THREE.MeshBasicMaterial({ map: peindre(), transparent: true, alphaTest: 0.5, fog: false, toneMapped: false })); enseigne.position.set(0, 6.55, -9.7); D.add(enseigne); this.enseigne = enseigne;
    document.fonts?.load('150px Shrikhand').then(() => { enseigne.material.map.dispose(); enseigne.material.map = peindre(); }).catch(() => {});
    // fanions entre le mât et les côtés
    const tri = new THREE.Shape(); tri.moveTo(-0.3, 0); tri.lineTo(0.3, 0); tri.lineTo(0, -0.62); tri.closePath(); const tg = new THREE.ShapeGeometry(tri), cou = ['#FFC233', '#E8384F', '#2EBD6B', '#FFF4E0', '#F06AB5', '#22B8CF'], fan = new THREE.InstancedMesh(tg, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), 96), M = new THREE.Matrix4(), q = new THREE.Quaternion(); let n = 0;
    for (const [ax, az, bx, bz] of [[-17, -7, 0, -9], [17, -7, 0, -9], [-18, 2, -6, -10], [18, 2, 6, -10]]) for (let i = 0; i < 24; i++) { const k = (i + 0.5) / 24, y = lerp(10.4, 12.6, k) - 4 * k * (1 - k) * 1.8; M.compose(new THREE.Vector3(lerp(ax, bx, k), y, lerp(az, bz, k)), q.setFromEuler(new THREE.Euler(0, 0, (R() - 0.5) * 0.3)), new THREE.Vector3(1, 1, 1)); fan.setMatrixAt(n, M); fan.setColorAt(n++, new THREE.Color(cou[i % 6])); }
    D.add(fan);
    // projecteurs : cônes de lumière
    const degrade = toileTexture(4, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 4, 128); });
    this.projos = [['#FFE7A8', -9, 0], ['#FFD0E6', 9, 2], ['#BFE6FF', -4, 4], ['#FFE7A8', 5, 5]].map(([c, x, ph]) => { const g = new THREE.CylinderGeometry(0.12, 1.9, 15, 28, 1, true); g.translate(0, -7.5, 0); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: degrade, color: c, transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); m.position.set(x, 13.6, -6); m.userData.ph = ph; D.add(m); return m; }); this.feux = new Ressort(1, 12, 7);
    // ombres « taches » au sol
    const tache = toileTexture(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, 'rgba(60,20,50,.55)'); g.addColorStop(1, 'rgba(60,20,50,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
    this.taches = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: tache, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }), 72); this.taches.frustumCulled = false; this.taches.renderOrder = 1; D.add(this.taches);
  }

  // Le fronton du rideau annonce la suite : le code, la question en cours, le bravo final
  annoncer(texte) { if (texte === this.titre) return; this.titre = texte; const m = this.enseigne.material; m.map.dispose(); m.map = this.peindre(); this.sursaut = 1; }

  // ---------- caméra ----------
  // l : largeur visible (en mètres de piste) ; e : hauteur de l'œil (angle) ; dx, dy : où tombe la cible à l'écran
  vue(nom, o = {}, net = false) {
    const V = { accueil: { l: 30, y: 2.7, e: 0.25, dx: 0.245, dy: 0.0 }, salon: { l: 24, y: 2.4, e: 0.3, dx: 0.19, dy: 0.03 }, intro: { l: 21, y: 1.6, e: 0.24, dx: 0, dy: -0.23 }, question: { l: 26.5, y: 1, e: 0.44, dx: 0.23, dy: 0.06 }, large: { l: 25, y: 1, e: 0.42, dx: 0, dy: 0.06 }, resultat: { l: 12.1, y: 1.9, e: 0.2, dx: 0, dy: 0.02 }, classement: { l: 26.5, y: 1.4, e: 0.33, dx: 0.215, dy: 0.02 }, podium: { l: 18, y: 2.7, e: 0.2, dx: 0, dy: 0.0 }, atelier: { l: 26, y: 1, e: 0.4, dx: 0, dy: -0.12 } }[nom];
    this.vueNom = nom; this.enseigne.visible = nom !== 'atelier'; const v = { x: 0, z: 0, a: 0, ...V, ...o }; for (const k in this.C) { this.C[k].cible = v[k]; if (net) this.C[k].poser?.(v[k]); } this.balance = ['accueil', 'salon', 'podium'].includes(nom) ? 0.07 : 0.015;
  }
  apres(s, f) { const m = { t: s, f }; this.minuteurs.push(m); return m; }
  oublier() { this.minuteurs = []; }

  // ---------- acteurs ----------
  get hd() { return this.acteurs.size <= 10; }
  ajouter(id, fiche, nom = '', { entree = true, place } = {}) {
    let a = this.acteurs.get(id); if (a) { this.changer(id, fiche, nom); return a; }
    const p = new Perso(fiche, { hd: this.hd }); a = { id, p, nom, x: 0, y: 0, z: -10.6, s: 1, ry: 0, etage: 0, saut: null, file: [], etat: 'sol', vy: 0 }; p.surSon = (...q) => this.surSon(p.voix, ...q); this.scene.add(p.objet);
    a.e = document.createElement('div'); a.e.className = 'nom3d'; a.e.textContent = nom; this.zone.append(a.e); this.acteurs.set(id, a); this.ombrer(a); this.fige = false;
    if (entree) { this.ouverture.cible = 1; clearTimeout(this.ferme); this.ferme = setTimeout(() => { this.ouverture.cible = 0; }, 1500); a.neuf = true; } else Object.assign(a, place || { x: (R() - 0.5) * 6, z: (R() - 0.5) * 4 });
    p.objet.position.set(a.x, a.y, a.z); return a;
  }
  changer(id, fiche, nom) {
    const a = this.acteurs.get(id); if (!a) return; if (nom !== undefined && a.nom !== nom) { a.nom = nom; a.e.textContent = nom; } if (JSON.stringify(a.p.f) === JSON.stringify(fiche)) return;
    const v = a.p, p = new Perso(fiche, { hd: this.hd }); p.surSon = v.surSon; p.t = v.t; p.mode = v.mode; p.faitsMode = new Set(); this.scene.remove(v.objet); v.detruire(); a.p = p; this.scene.add(p.objet); this.poser(a); this.ombrer(a); p.def.etire.v = 0.6; p.def.choc(0.8); p.emettre('etoile', 6, { r: 0.8, v: 1.6 });
  }
  ombrer() { this.soleil.castShadow = this.ombres !== false && this.acteurs.size <= 14; } // à partir de quinze, les taches au sol suffisent
  retirer(id) { const a = this.acteurs.get(id); if (!a) return; this.acteurs.delete(id); a.e.remove(); a.p.emettre('fumee', 5); this.scene.remove(a.p.objet); a.p.detruire(); }
  vider() { [...this.acteurs.keys()].forEach((k) => this.retirer(k)); }
  poser(a) { a.p.objet.position.set(a.x, a.y, a.z); a.p.objet.scale.setScalar(a.s); a.p.objet.rotation.y = a.ry; }
  // Un bond vers une place : { x, y, z, s, ry }
  sauter(a, c, { d = 0.62, h = 1.3, retard = 0, fin, net = false } = {}) {
    if (net) { Object.assign(a, { y: 0, ry: 0, ...c, saut: null, file: [], etat: 'sol' }); fin?.(a); return; }
    a.file = a.file || []; a.file.push({ c: { y: 0, ry: 0, ...c }, d, h, retard, fin });
  }
  // Tout le monde dans la piste
  ronde(ids = [...this.acteurs.keys()], { r = 5, max = 1.3, net = false, etale = 0.5, mode = 'repos', z = 0 } = {}) {
    const L = places(ids.length, r, max);
    // le plus proche prend la place la plus proche : personne ne traverse toute la piste
    const reste = [...L]; ids.map((id) => this.acteurs.get(id)).filter(Boolean).forEach((a, i) => {
      let k = 0, m = 1e9; reste.forEach((q, j) => { const d = (q.x - a.x) ** 2 + (q.z - a.z) ** 2 + (a.neuf ? R() * 30 : 0); if (d < m) { m = d; k = j; } }); const c = reste.splice(k, 1)[0]; c.z += z; c.ry = -c.x * 0.035 + (R() - 0.5) * 0.16;
      const bouge = Math.hypot(c.x - a.x, c.z - a.z) > 0.25 || Math.abs(c.s - a.s) > 0.05 || a.y || a.saut || a.file.length || a.etat !== 'sol'; a.p.objet.visible = true; a.file = []; // un nouvel ordre remplace les bonds en attente
     
      if (a.neuf && !net) { a.neuf = false; Object.assign(a, { x: (R() - 0.5) * 1.2, y: 0, z: -10.4, s: c.s, etat: 'sol' }); a.p.passer(mode); this.sauter(a, { x: c.x * 0.4, z: -7.6, y: 0, s: c.s, ry: 0 }, { d: 0.5, h: 1.2, retard: 0.25 }); this.sauter(a, c, { d: 0.62, h: 1.9, fin: () => { a.p.faire('salut'); a.p.dire('content'); } }); return; }
      if (a.etat === 'chute' || a.etat === 'cache') { Object.assign(a, { x: c.x, z: c.z, y: -4, s: c.s, etat: 'sol' }); a.p.passer(mode); this.sauter(a, c, { d: 0.75, h: 5.2, retard: R() * etale, fin: () => a.p.emettre('fumee', 3, { y: 0.2 }) }); return; }
      if (bouge) this.sauter(a, c, { net, retard: R() * etale, d: 0.5, h: 0.9 + R() * 0.5 }); if (a.p.mode !== mode) this.apres(net ? 0 : R() * 0.4, () => a.p.passer(mode));
    });
  }
  mode(id, m) { this.acteurs.get(id)?.p.passer(m); }
  tous(f) { [...this.acteurs.values()].forEach(f); }
  geste(id, g) { this.acteurs.get(id)?.p.faire(g); }
  noms(oui) { this.zone.classList.toggle('montre', !!oui); this.avecNoms = !!oui; this.acteurs.forEach((a) => { a.muet = false; }); }

  // ---------- tambours à trappe ----------
  tambour({ x, r, h, c, marque, y0 = -h - 0.3 }) {
    const g = new THREE.Group(), t = toileTexture(512, 128, (k, w, hh) => { k.fillStyle = c; k.fillRect(0, 0, w, hh); k.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 8; i++) { const a = (i * w) / 8; k.beginPath(); k.moveTo(a, 0); k.lineTo(a + w / 16, hh); k.lineTo(a + w / 8, 0); k.lineTo(a + w / 8 - 10, 0); k.lineTo(a + w / 16, hh - 24); k.lineTo(a + 10, 0); k.fill(); } });
    const flanc = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.03, h, 56, 1, true), new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.35, clearcoat: 0.8, side: THREE.DoubleSide })); flanc.position.y = h / 2; flanc.castShadow = flanc.receiveShadow = true; g.add(flanc);
    const or = new THREE.MeshStandardMaterial({ color: '#FFC233', roughness: 0.3, metalness: 0.35 }); for (const y of [0.08, h]) { const a = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, 0.09, 12, 64), or); a.rotation.x = PI / 2; a.position.y = y; a.castShadow = true; g.add(a); }
    const peau = toileTexture(512, 512, (k, w) => { k.fillStyle = '#FFF4E0'; k.fillRect(0, 0, w, w); k.strokeStyle = c; k.lineWidth = 26; k.beginPath(); k.arc(w / 2, w / 2, w * 0.4, 0, TAU); k.stroke(); if (marque) { k.fillStyle = c; k.font = '250px Shrikhand, Georgia, serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(marque, w / 2, w / 2 + 16); } });
    const portes = [-1, 1].map((k) => { const pv = new THREE.Group(); pv.position.set(k * r, h + 0.02, 0); const f = new THREE.Mesh(new THREE.CircleGeometry(r, 40, k < 0 ? PI / 2 : -PI / 2, PI), new THREE.MeshStandardMaterial({ map: peau, roughness: 0.6, side: THREE.DoubleSide })); f.rotation.x = -PI / 2; f.position.x = -k * r; f.receiveShadow = true; pv.add(f); g.add(pv); return pv; });
    const trou = new THREE.Mesh(new THREE.CircleGeometry(r * 0.98, 40), new THREE.MeshBasicMaterial({ color: '#14102B' })); trou.rotation.x = -PI / 2; trou.position.y = 0.04; g.add(trou);
    g.position.set(x, y0, 0); this.scene.add(g); const o = { g, r, h, x, portes, y: new Ressort(y0, 70, 9), porte: new Ressort(0, 90, 7), ids: [] }; o.y.cible = 0; this.tambours.push(o); return o;
  }
  ranger() { this.tambours.forEach((t) => { t.sort = true; t.y.cible = -t.h - 1.4; }); }

  // Chaque groupe saute sur son tambour ; puis les trappes s'ouvrent sous les mauvaises réponses.
  // groupes : [{ ids, bon: true|false|null, c, marque }]
  verdict(groupes, absents = [], { surTrappe, surBon } = {}) {
    this.oublier(); this.tambours.forEach((t) => { this.scene.remove(t.g); jeter(t.g); }); this.tambours = [];
    const n = groupes.length, pas = 11.6 / n, r = Math.min(1.95, pas * 0.44); this.vue('resultat'); this.noms(Math.max(0, ...groupes.map((q) => q.ids.length)) <= 8); this.feux.cible = 0.35;
    groupes.forEach((q, i) => {
      const t = this.tambour({ x: (i - (n - 1) / 2) * pas, r, h: 1.05, c: q.c, marque: q.marque }); t.ids = q.ids; t.bon = q.bon; const L = chorale(q.ids.length, Math.min(pas * 0.98, r * 2.2));
      q.ids.forEach((id, k) => { const a = this.acteurs.get(id); if (!a) return; a.tambour = t; a.file = []; a.p.passer('repos'); a.etage = L[k].y; this.sauter(a, { x: t.x + L[k].x, z: L[k].z, y: 1.07 + L[k].y, s: L[k].s }, { d: 0.6, h: 2, retard: 0.45 + R() * 0.3 + L[k].y * 0.25 }); });
    });
    const la = Math.min(1.7, 9 / absents.length); absents.forEach((id, k) => { const ax = (k - (absents.length - 1) / 2) * la, az = -Math.sqrt(6.4 * 6.4 - ax * ax); const a = this.acteurs.get(id); if (!a) return; a.muet = absents.length > 8; a.file = []; a.p.passer('repos'); this.sauter(a, { x: ax, z: az, y: 0.55, s: borne(la * 0.6, 0.4, 0.95) }, { d: 0.6, h: 1, retard: R() * 0.4, fin: () => a.p.emettre('zzz', 2) }); });
    const juge = groupes.some((q) => q.bon !== null); if (!juge) { this.apres(1.6, () => { this.feux.cible = 1; surBon?.(); this.tous((a) => a.p.faire('bis')); }); return; }
    this.apres(1.4, () => groupes.forEach((q) => q.ids.forEach((id) => { const a = this.acteurs.get(id); if (a) a.p.passer('pense'); })));
    this.apres(2.5, () => {
      surTrappe?.(); this.tambours.forEach((t) => { if (t.bon !== false) return; t.porte.cible = 1; t.ids.forEach((id) => { const a = this.acteurs.get(id); if (!a) return; a.p.passer('repos'); a.p.faire('chute'); if (R() < 0.4) a.p.dire('oh'); this.apres(0.32 + R() * 0.16, () => { a.etat = 'chute'; a.vy = 1.5; a.file = []; a.saut = null; }); }); });
    });
    this.apres(3.4, () => { this.feux.cible = 1; surBon?.(); this.tambours.forEach((t) => { if (t.bon) { t.y.cible = 0.55; t.ids.forEach((id, k) => { const a = this.acteurs.get(id); a?.p.passer('joie'); if (k < 6) a?.p.emettre('confetti', 6, { v: 2.4 }); }); } }); });
    this.apres(4.6, () => this.tambours.forEach((t) => { if (t.bon === false) t.porte.cible = 0; }));
  }
  // Podium : le troisième, puis le deuxième, puis le premier
  podium(ids, autres, { surMontee, surFin } = {}) {
    this.oublier(); this.acteurs.forEach((a) => { a.etage = 0; }); this.tambours.forEach((t) => { this.scene.remove(t.g); jeter(t.g); }); this.tambours = []; this.vue('podium'); this.noms(false); this.feux.cible = 0.3;
    const L = parterre(autres.length); autres.forEach((id, k) => { const a = this.acteurs.get(id); if (!a) return; a.p.passer('repos'); a.p.objet.visible = true; if (a.etat !== 'sol') { a.y = 0; a.etat = 'sol'; } this.sauter(a, { ...L[k], ry: PI * 0.86 * Math.sign(L[k].x || 1) }, { retard: R() * 0.6, fin: () => { if (R() < 0.5) this.apres(R() * 6, () => a.p.faire('bis')); } }); });
    const H = [3, 2, 1.25], X = [0, -3.35, 3.35], Cc = ['#FFC233', '#9FB4D8', '#D98A4B'], ordre = ids.map((_, i) => i).reverse();
    ids.forEach((id) => { const a = this.acteurs.get(id); if (a) { a.etat = 'cache'; a.file = []; a.saut = null; a.p.objet.visible = false; } });
    ordre.forEach((i, k) => this.apres(1 + k * 2.1, () => {
      const t = this.tambour({ x: X[i], r: 1.4, h: H[i], c: Cc[i], marque: String(i + 1) }); t.y.k = 30; const a = this.acteurs.get(ids[i]); surMontee?.(i);
      this.apres(0.9, () => { if (!a) return; Object.assign(a, { x: X[i], z: 0.05, y: 9, s: 1.05, etat: 'sol', ry: 0 }); a.p.objet.visible = true; a.p.passer('repos'); this.sauter(a, { x: X[i], z: 0.05, y: H[i] + 0.02, s: i ? 1.05 : 1.25 }, { d: 0.55, h: 0.2, fin: () => { a.p.passer('joie'); a.p.emettre('confetti', 14, { v: 3 }); if (!i) { this.feux.cible = 1.3; this.tous((q) => { if (q.p.mode !== 'joie') { q.p.passer('joie'); this.sauter(q, { x: q.x, z: q.z, s: q.s, ry: -q.x * 0.04 }, { d: 0.5, h: 0.9, retard: R() * 0.5 }); } }); surFin?.(); } } }); });
    }));
  }

  // ---------- la guirlande-chrono ----------
  // k : part de temps restante (0 à 1). regime : 'fete' (chenillard), 'chrono', 'veille'
  chrono(k, { alerte = false, regime = 'chrono' } = {}) {
    this.regime = regime; const n = regime === 'chrono' ? Math.ceil(k * N_AMPOULES - 1e-6) : N_AMPOULES; if (n < this.allumees) for (let i = N_AMPOULES - this.allumees; i < N_AMPOULES - n; i++) if (this.A[i]) { this.A[i].r.pousser(9); } this.allumees = n; this.alerte = alerte;
  }
  tendre(k) { this.k = k; }

  // ---------- à chaque image ----------
  image(dt, vrai) {
    const W = this.canvas.clientWidth, H = this.canvas.clientHeight; if (!W || !H) return; this.t += dt; const t = this.t, lent = calme();
    if (this.W !== W || this.H !== H || this.sale) { this.W = W; this.H = H; this.sale = false; this.rendu.setPixelRatio(this.ratio); this.rendu.setSize(W, H, false); this.cam.aspect = W / H; }
    for (let i = this.minuteurs.length - 1; i >= 0; i--) { const m = this.minuteurs[i]; if ((m.t -= dt) <= 0) { this.minuteurs.splice(i, 1); m.f(); } }
    this.cadrer(dt, t, lent); this.allumer(dt, t); this.tambours = this.tambours.filter((o) => { o.g.position.y = o.y.tic(dt); const k = o.porte.tic(dt); o.portes[0].rotation.z = -k * 1.75; o.portes[1].rotation.z = k * 1.75; if (o.sort && o.y.v < 0.4 && o.g.position.y < -o.h - 0.9) { this.scene.remove(o.g); jeter(o.g); return false; } return true; });
    const M = new THREE.Matrix4(), v = new THREE.Vector3(), Q = new THREE.Quaternion(), noms = this.avecNoms; let i = 0;
    for (const a of this.acteurs.values()) {
      this.bouger(a, dt); a.p.tic(dt); const sol = a.tambour && !a.tambour.sort && a.y > 0.5 ? a.tambour.h : 0, haut = Math.max(0, a.y - sol + (a.p.racine.position.y || 0)), g = a.p.objet.visible && a.y > -0.5 ? a.s * 1.75 * (1 - Math.min(0.7, haut * 0.16)) : 0.0001;
      if (i < 72) this.taches.setMatrixAt(i++, M.compose(v.set(a.x, sol + (a.tambour ? a.tambour.g.position.y * (sol ? 1 : 0) : 0) + 0.03, a.z), Q, new THREE.Vector3(g, 1, g * 0.8)));
      if (noms) { v.set(a.x, a.y + (a.p.hauteur + 0.28) * a.s + a.p.racine.position.y * a.s, a.z).project(this.cam); const vu = !a.muet && a.p.objet.visible && a.y > -0.4 && Math.abs(v.x) < 1.05; a.e.style.transform = vu ? `translate(-50%,-100%) translate(${((v.x + 1) / 2) * W}px,${((1 - v.y) / 2) * H}px) scale(${borne(0.62 + a.s * 0.36, 0.7, 1.15)})` : 'translate(-200vw,0)'; a.e.style.zIndex = Math.round((a.z + 12) * 10); }
    }
    this.taches.count = i; this.taches.instanceMatrix.needsUpdate = true; this.rendu.render(this.scene, this.cam);
    if (vrai < 400 && !document.hidden) { this.moy += (vrai - this.moy) * 0.03; this.alleger(vrai); }
  }
  // Machine un peu juste : on allège par paliers, et on revient en arrière si le palier ne change rien
  // (certains navigateurs plafonnent simplement à 30 images par seconde).
  alleger(ms) {
    if (this.fige || this.t < 5) return; this.lentes = this.moy > 36 || this.palier ? (this.lentes || 0) + ms : 0; if (this.lentes < 2600) return; this.lentes = 0; const n = this.acteurs.size;
    if (this.palier && this.moy > this.palier.moy * 0.92) { Object.assign(this, this.palier.avant); this.sale = true; this.ombrer(); this.palier = null; this.fige = true; return; }
    this.palier = null; if (this.moy <= 36) return; const avant = { ombres: this.ombres, ratio: this.ratio };
    if (this.ombres !== false && n <= 14) this.ombres = false; else if (this.ratio > 0.7) this.ratio = Math.max(0.7, this.ratio * 0.78); else { this.fige = true; return; }
    this.palier = { moy: this.moy, avant }; this.sale = true; this.ombrer();
  }
  cadrer(dt, t, lent) {
    const C = this.C, v = {}; for (const k in C) v[k] = C[k].tic(lent ? 0.05 : dt); const a = v.a + (lent ? 0 : S(t * 0.13) * this.balance), W = this.W, H = this.H, asp = W / H, d = v.l / (2 * Math.tan((FOV * PI) / 360) * Math.max(1.35, asp)) , e = v.e + (lent ? 0 : S(t * 0.19) * 0.008) - this.k * 0.02;
    this.cam.position.set(v.x + S(a) * Math.cos(e) * d, Math.max(0.6, v.y + S(e) * d), v.z + Math.cos(a) * Math.cos(e) * d); this.cam.lookAt(v.x, v.y, v.z); if (this.k > 0.75 && !lent) this.cam.rotation.z += S(t * 26) * 0.0011 * (this.k - 0.75) * 4; this.cam.setViewOffset(W, H, -v.dx * W, v.dy * H, W, H);
  }
  allumer(dt, t) {
    const c = new THREE.Color(), M = new THREE.Matrix4(), cp = this.halos.geometry.attributes.color, battement = this.alerte && S(t * 14) > 0;
    this.A.forEach((a, i) => {
      const vie = i >= N_AMPOULES - this.allumees; let v = vie ? 1 : 0; if (this.regime === 'fete') v = 0.45 + 0.55 * Math.max(0, S(t * 4 - i * 0.52)) ** 2; if (this.regime === 'veille') v = 0.35 + 0.1 * S(t * 1.5 + i); a.v += (v - a.v) * Math.min(1, dt * 9); a.r.cible = v > 0.2 ? 1 : 0.82;
      if (this.regime === 'chrono' && vie) c.set(this.alerte ? (battement ? '#FF5A4E' : '#FFD9A0') : this.k > 0.02 ? '#FFB347' : '#FFE08A'); else c.set(this.regime === 'fete' ? ['#FFE08A', '#FFC1DC', '#BDEBFF'][i % 3] : '#FFE08A');
      cp.setXYZ(i, c.r * a.v * 0.85, c.g * a.v * 0.85, c.b * a.v * 0.85); c.lerp(new THREE.Color('#5B3450'), 1 - a.v); this.ampoules.setColorAt(i, c); const s = Math.max(0.4, a.r.tic(dt)); this.ampoules.setMatrixAt(i, M.makeScale(s, s, s).setPosition(a.x, 0.68, a.z));
    });
    cp.needsUpdate = true; this.ampoules.instanceColor.needsUpdate = true; this.ampoules.instanceMatrix.needsUpdate = true;
    const f = this.feux.tic(dt), k = this.k, o = this.ouverture.tic(dt); this.rideaux.forEach((m, i) => { const s = i ? 1 : -1; m.position.x = s * (1.62 + o * 1.35); m.scale.x = 1 - o * 0.42; });
    this.projos.forEach((m, i) => { m.rotation.set(0.42 + 0.14 * S(t * 0.7 + m.userData.ph), 0, (m.position.x > 0 ? -1 : 1) * 0.42 + 0.22 * S(t * 0.53 + m.userData.ph * 1.7)); m.material.opacity = 0.24 * f * (1 - k * 0.5); });
    this.soleil.intensity = lerp(1.35, 2.5, borne(f)) * (1 - k * 0.12); this.hemi.color.set('#FFFFFF').lerp(new THREE.Color('#FF9A7A'), k * 0.75); this.scene.environmentIntensity = lerp(0.2, 0.42, borne(f)) * (1 - k * 0.2); const joie = f > 0.9 && ['podium', 'resultat'].includes(this.vueNom);
    this.public.forEach((m, i) => { m.position.y = m.userData.y + (joie && !calme() ? Math.abs(S(t * 6 + i * 1.6)) * 0.28 : S(t * 1.1 + i) * 0.03); }); this.sursaut = Math.max(0, (this.sursaut || 0) - dt * 1.4); this.enseigne.rotation.z = S(t * 0.8) * 0.012 + S(t * 22) * 0.05 * this.sursaut; this.enseigne.scale.setScalar(1 + 0.12 * this.sursaut * Math.abs(S(t * 9)));
  }
  bouger(a, dt) {
    if (a.etat === 'chute') { a.vy -= 26 * dt; a.y += a.vy * dt; a.ry += dt * 5; if (a.y < -6) { a.etat = 'cache'; a.p.objet.visible = false; } this.poser(a); return; }
    if (!a.saut && a.file.length) { const n = a.file[0]; if ((n.retard -= dt) <= 0) { a.file.shift(); a.saut = { ...n, t: 0, de: { x: a.x, y: a.y, z: a.z, s: a.s, ry: a.ry } }; a.p.def.elan(0.9); } }
    if (a.saut) { const q = a.saut; q.t += dt; const k = borne(q.t / q.d), b = q.de, c = q.c; a.x = lerp(b.x, c.x, k); a.z = lerp(b.z, c.z, k); a.y = lerp(b.y, c.y, k) + 4 * q.h * k * (1 - k); a.s = lerp(b.s, c.s, lisse(k)); a.ry = lerp(b.ry, c.ry, k); if (k >= 1) { a.saut = null; a.p.def.choc(1); a.surTambour = c.y > 0.5; q.fin?.(a); } }
    else if (a.tambour && a.surTambour && !a.file.length) { if (a.tambour.g.parent && !a.tambour.sort) a.y = a.tambour.h + a.tambour.g.position.y + 0.02 + (a.etage || 0); }
    if (a.y < 0.3 && !a.saut) a.tambour = null; this.poser(a);
  }
}
export { REPONSES };
