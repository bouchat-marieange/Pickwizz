// Éclairage commun, vue 3D interactive et portraits « photo » des personnages.
import { THREE } from './outils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { creer } from './perso.js';
import { surStyle } from '../style.js';

export function creerRendu(canvas, { ombres = true, alpha = true, conserver = false, ratio = 2 } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, preserveDrawingBuffer: conserver, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(ratio, devicePixelRatio || 1));
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = ombres; r.shadowMap.type = THREE.PCFShadowMap;
  return r;
}
export function eclairer(scene, rendu, { taille = 6, carte = 1024, env = 0.5, cle = 2.6, sol = '#C9B4E8' } = {}) {
  const pm = new THREE.PMREMGenerator(rendu), e = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  scene.environment = e; scene.environmentIntensity = env;
  scene.add(new THREE.HemisphereLight('#FFFFFF', sol, 0.5));
  const l = new THREE.DirectionalLight('#FFF4E0', cle); l.position.set(3.2, 7, 5); l.castShadow = rendu.shadowMap.enabled;
  l.shadow.mapSize.set(carte, carte); l.shadow.radius = 5; l.shadow.bias = -0.0006; l.shadow.normalBias = 0.03;
  Object.assign(l.shadow.camera, { left: -taille, right: taille, top: taille, bottom: -taille, near: 0.5, far: 30 });
  scene.add(l, l.target);
  const c = new THREE.DirectionalLight('#9CC4FF', 0.9); c.position.set(-4, 3, -4); scene.add(c);
  return l;
}

// Vue 3D d'un seul personnage : éditeur du GSM. On le fait tourner du doigt, un petit coup le chatouille.
export class Vitrine {
  constructor(canvas, { ratio = 2, surTape = null } = {}) {
    this.canvas = canvas; this.surTape = surTape; this.rendu = creerRendu(canvas, { ratio });
    this.scene = new THREE.Scene(); eclairer(this.scene, this.rendu, { taille: 2.2, carte: 1024 });
    this.cam = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
const mat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }), sol = new THREE.Mesh(new THREE.CylinderGeometry(0.94, 0.98, 0.16, 64), [mat('#E8384F'), mat('#F7C98A'), mat('#E8384F')]), bord = new THREE.Mesh(new THREE.TorusGeometry(0.925, 0.032, 10, 72), mat('#FFF4E0')); sol.position.y = -0.085; sol.receiveShadow = true; bord.rotation.x = Math.PI / 2; bord.position.y = -0.005; this.scene.add(sol, bord); this.finStyle = surStyle((oui) => { const [a, b, c] = oui ? ['#1B252C', '#27333B', '#B59450'] : ['#E8384F', '#F7C98A', '#FFF4E0']; sol.material[0].color.set(a); sol.material[2].color.set(a); sol.material[1].color.set(b); bord.material.color.set(c); });
    this.pivot = new THREE.Group(); this.scene.add(this.pivot);
    this.angle = 0; this.vAngle = 0; this.but = null; this.recul = 1; let x0 = null, bouge = 0;
    canvas.addEventListener('pointerdown', (e) => { x0 = e.clientX; bouge = 0; try { canvas.setPointerCapture(e.pointerId); } catch { /* */ } });
    canvas.addEventListener('pointermove', (e) => { if (x0 === null) return; const d = e.clientX - x0; x0 = e.clientX; bouge += Math.abs(d); this.but = null; this.angle += d * 0.012; this.vAngle = d * 0.4; this.perso?.def.torsion.pousser(d * 0.12); });
    canvas.addEventListener('pointerup', () => { if (x0 !== null && bouge < 6 && this.perso) { this.perso.def.choc(1); this.perso.faire('touche'); this.surTape?.(this.perso); } x0 = null; });
    canvas.addEventListener('pointercancel', () => { x0 = null; });
    let avant = performance.now();
    const boucle = (t) => { if (this.fini) return; this.raf = requestAnimationFrame(boucle); const dt = Math.min(0.05, (t - avant) / 1000); avant = t; this.image(dt); };
    this.raf = requestAnimationFrame(boucle);
  }
  montrer(fiche, { geste = null } = {}) {
    const ancien = this.perso, p = (this.perso = creer(fiche)); this.pivot.add(p.objet); p.surSon = (...a) => this.surSon?.(p, ...a);
    if (ancien) { p.t = ancien.t; if (ancien.mode !== 'repos') p.mode = ancien.mode, p.faitsMode = new Set(); ancien.detruire(); p.def.etire.v = 0.7; p.def.choc(0.5); }
    if (geste) p.faire(geste);
    return p;
  }
  // Un quart de tour à gauche (-1) ou à droite (1), ou retour de face (0). Rend le côté montré : 0 de face, 1 et 3 de profil, 2 de dos.
  tourner(sens) { const q = Math.PI / 2, tour = Math.PI * 2; if (!sens) { this.angle -= Math.round(this.angle / tour) * tour; this.but = 0; } else { this.but = (Math.round((this.but ?? this.angle) / q) + sens) * q; this.perso?.def.torsion.pousser(sens * 2.4); } this.vAngle = 0; return ((Math.round(this.but / q) % 4) + 4) % 4; }
  image(dt) {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h || !this.perso) return;
    if (this.w !== w || this.h !== h) { this.w = w; this.h = h; this.rendu.setSize(w, h, false); this.cam.aspect = w / h; }
    this.vAngle *= Math.exp(-dt * 4); this.angle += this.vAngle * dt; if (this.but !== null) this.angle += (this.but - this.angle) * Math.min(1, dt * 7); this.pivot.rotation.y = this.angle;
    const f = this.perso.f, H = this.perso.hauteur + (f.tete || f.aura ? 0.72 : 0.42), large = f.aura || f.main ? 1.25 : 1.05;
    const dist = Math.max(H / 2 + 0.14, large / this.cam.aspect) / Math.tan((14 * Math.PI) / 180) * 1.05 * this.recul;
    this.dist = this.dist ? this.dist + (dist - this.dist) * Math.min(1, dt * 6) : dist;
    this.cam.position.set(0, H * 0.52 + 0.45, this.dist); this.cam.lookAt(0, H * 0.48 - 0.12, 0); this.cam.updateProjectionMatrix();
    this.perso.tic(dt); this.rendu.render(this.scene, this.cam);
  }
  detruire() { this.fini = true; this.finStyle?.(); cancelAnimationFrame(this.raf); this.perso?.detruire(); this.rendu.dispose(); this.rendu.forceContextLoss?.(); }
}

// Portraits : une petite photo PNG par personnage, réutilisée partout dans l'interface.
let photo = null; const cache = new Map();
function appareil() {
  if (photo) return photo;
  const canvas = document.createElement('canvas'), rendu = creerRendu(canvas, { ombres: false, conserver: true, ratio: 1 });
  const scene = new THREE.Scene(); eclairer(scene, rendu, { taille: 3 });
  return (photo = { canvas, rendu, scene, cam: new THREE.PerspectiveCamera(24, 1, 0.1, 50) });
}
// cadre : buste (par défaut), tete, pied, ou le nom d'un emplacement d'accessoire à montrer de près
const CADRES = { vedette: [0.68, 0.56], visage_vedette: [0.8, 0.4], pied_vedette: [0.52, 0.66], buste: [0.68, 0.56], tete: [0.86, 0.5], pied: [0.52, 0.72], yeux: [0.62, 0.36], visage: [0.52, 0.38], cou: [0.42, 0.42], main: [0.52, 0.62], aura: [0.55, 0.86], habit: [0.4, 0.52], pieds: [0.13, 0.34], coiffure: [0.8, 0.56], regard: [0.68, 0.3], fard: [0.66, 0.34], bas: [0.24, 0.42], silhouette: [0.5, 0.6] };
export function portrait(fiche, { taille = 256, cadre = 'buste', mode = 'repos', angle = -0.24, mood = '', hd = true, format = 'image/png', instant = 1.2, vise = null, tout = false } = {}) {
  const cle = JSON.stringify([fiche, taille, cadre, mode, angle, mood, hd, format, instant, vise, tout]);
  if (cache.has(cle)) return cache.get(cle);
  const a = appareil(), p = creer(fiche, { hd, tout }); p.calme = true; p.mode = mode; p.faitsMode = new Set();
  p.objet.rotation.y = cadre === 'main' ? 0 : angle; a.scene.add(p.objet);
  p.t = 0; if (mood) p.mood(mood); for (let i = 0; i < instant / 0.03; i++) p.tic(0.03); p.clin = 2; p.tic(0.001);
  const [ky, kd] = (p.pion && [0.5, Math.max(0.6, (0.68 * (p.corps.geometry.boundingBox.max.x - p.corps.geometry.boundingBox.min.x)) / p.hauteur)]) || (fiche.p === 'champignon' && { buste: [0.6, 0.64], tete: [0.56, 0.62] }[cadre]) || CADRES[cadre] || CADRES.buste, H = p.hauteur, haut = p.f.tete && cadre.endsWith('vedette') ? 0.3 : 0, cy = vise ? vise[1] : H * ky + haut * 0.55, demi = vise ? vise[2] : H * kd + haut * 0.6, x = vise ? vise[0] : cadre === 'main' ? 0.34 : 0; // vise : [x, y, demi-hauteur] pour cadrer une scène à la main
  a.rendu.setSize(taille, taille, false);
  a.cam.position.set(x, cy + demi * 0.35, demi / Math.tan((12 * Math.PI) / 180)); a.cam.lookAt(x, cy, 0); a.cam.updateProjectionMatrix();
  a.rendu.render(a.scene, a.cam);
  const url = a.canvas.toDataURL(format, 0.9); p.detruire();
  if (cache.size > 320) cache.delete(cache.keys().next().value);
  cache.set(cle, url); return url;
}
