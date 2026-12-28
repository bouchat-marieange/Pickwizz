// La foule. Jusqu'à une vingtaine de joueurs, tout le monde est en vraie 3D. Au-delà, chacun devient une petite image animée :
// quelques personnages sont redessinés à chaque image dans une grande planche, à tour de rôle, et la piste ne pose plus que des vignettes tournées vers la caméra.
// Restent en vraie 3D celles et ceux qu'on voit de près, et qui jouent un mood.
import { THREE } from './avatar/outils.js';

const CASE = 256, COLS = 11, PLACES = COLS * COLS; // 121 places : cent joueurs, plus ceux qui arrivent pendant qu'on part
export const SEUIL = 22, PEINE = 12; // au-delà, la foule ; sur une machine qui peine, dès la douzaine
const PIEDS = 0.42; // marge sous les pieds, en mètres
const cote = (p) => Math.max(2.9, p.hauteur * 1.25 + 0.75); // côté de la case, en mètres : le personnage, ses bras et ses petits sauts

export class Foule {
  constructor(piste) {
    this.piste = piste; this.libres = Array.from({ length: PLACES }, (_, i) => PLACES - 1 - i); this.active = false; this.tChoix = 0; this.lot = 8;
  }
  // La planche ne se fabrique qu'au premier grand groupe : une classe de quinze n'en a pas besoin
  ouvrir() {
    const P = this.piste, T = CASE * COLS;
    this.planche = new THREE.WebGLRenderTarget(T, T, { colorSpace: THREE.SRGBColorSpace, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, depthBuffer: true }); this.planche.scissorTest = true;
    this.coulisse = new THREE.Scene(); this.coulisse.environment = P.scene.environment; this.lampes = P.scene.children.filter((x) => x.isLight).map((x) => { const l = x.clone(false); l.castShadow = false; if (l.target) { l.target = new THREE.Object3D(); l.target.position.copy(x.target.position); this.coulisse.add(l.target); } this.coulisse.add(l); return [x, l]; });
    this.oeil = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 40);
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.ou = new THREE.InstancedBufferAttribute(new Float32Array(PLACES * 4), 4).setUsage(THREE.DynamicDrawUsage); this.quoi = new THREE.InstancedBufferAttribute(new Float32Array(PLACES * 2), 2).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aOu', this.ou); g.setAttribute('aCase', this.quoi); g.instanceCount = 0;
    const m = new THREE.ShaderMaterial({
      uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), planche: { value: this.planche.texture } }, fog: true, transparent: true, depthWrite: false, defines: { COLS: COLS.toFixed(1) },
      // l'image se tourne vers l'œil comme au moment du dessin ; sa profondeur est un peu avancée, sinon le sol couperait le bout des pieds
      vertexShader: `attribute vec4 aOu; attribute vec2 aCase; varying vec2 vUv2;
        #include <fog_pars_vertex>
        void main() { vec3 c = (viewMatrix * vec4(aOu.xyz, 1.)).xyz, f = normalize(-c), r = normalize(cross((viewMatrix * vec4(0., 1., 0., 0.)).xyz, f)), h = cross(f, r); vec4 mvPosition = vec4(c + (r * position.x + h * position.y) * aOu.w, 1.);
          vUv2 = (aCase + position.xy + .5) / COLS; gl_Position = projectionMatrix * mvPosition; vec4 q = projectionMatrix * vec4(mvPosition.xy, mvPosition.z + aOu.w * .17, 1.); gl_Position.z = q.z / q.w * gl_Position.w;
          #include <fog_vertex>
        }`,
      fragmentShader: `uniform sampler2D planche; varying vec2 vUv2;
        #include <common>
        #include <fog_pars_fragment>
        void main() { vec4 t = texture2D(planche, vUv2); if (t.a < .02) discard; gl_FragColor = vec4(t.rgb / t.a, t.a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          #include <fog_fragment>
        }`,
    });
    this.images = new THREE.Mesh(g, m); this.images.frustumCulled = false; this.images.renderOrder = 2; P.scene.add(this.images);
  }
  // Ce personnage est-il une image ? (sinon, il est dans la scène)
  poser(a) { if (a.plat) return; this.piste.scene.add(a.p.objet); }
  // Le personnage vient d'être refait : son image est périmée
  perimer(a) { a.age = 99; a.pret = false; }
  oublier(a) { if (a.place !== undefined) { this.libres.push(a.place); a.place = undefined; } a.plat = false; }

  choisir() {
    const P = this.piste, n = P.acteurs.size; if ([...P.acteurs.values()].every((a) => a.p.pion)) { P.acteurs.forEach((a) => this.enVrai(a)); this.active = false; return; } /* une pièce de jeu est légère : cent d'entre elles restent en vraie 3D */ this.active = this.active ? n > PEINE - 2 : n > SEUIL || (n > PEINE && P.t > 6 && P.moy > 27); const L = [...P.acteurs.values()]; if (!this.active) { L.forEach((a) => this.enVrai(a)); return; } if (!this.planche) this.ouvrir();
    const k = (P.H * P.ratio) / (2 * Math.tan((P.cam.fov * Math.PI) / 360)); // pixels par mètre, à un mètre
    for (const a of L) a.gros = a.p.objet.visible ? ((a.p.hauteur * a.s) / P.cam.position.distanceTo(a.p.objet.position)) * k : 0;
    const plusGros = (x, y) => y.gros - x.gros + (y.plat ? 0 : 6) - (x.plat ? 0 : 6), vrais = new Set([...L.filter((a) => a.p.humeur && a.gros).sort(plusGros).slice(0, 6), ...L.filter((a) => a.gros > CASE * (a.plat ? 0.85 : 0.75)).sort(plusGros).slice(0, n > 50 ? 4 : 7)]); for (const a of L) if (vrais.has(a)) this.enVrai(a); else this.enImage(a);
  }
  enVrai(a) { if (!a.plat) return; a.plat = false; this.piste.scene.add(a.p.objet); }
  enImage(a) { if (a.plat) return; if (a.place === undefined) { if (!this.libres.length) return; a.place = this.libres.pop(); } a.plat = true; a.pret = false; a.age = 99; a.retard = 0; } // il quitte la scène quand son image est prête

  // Le temps passe pour tout le monde, mais une image ne vieillit que lorsqu'on la redessine
  tic(a, dt) { if (!a.plat) { a.p.tic(dt); return; } a.retard = Math.min(0.5, (a.retard || 0) + dt); a.age += dt * (a.saut || a.depart || a.p.enAction ? 2.4 : 1); }
  image(dt) {
    if ((this.tChoix -= dt) <= 0) { this.tChoix = 0.2; this.choisir(); } if (!this.planche) return; const P = this.piste, L = [], g = this.images.geometry; for (const a of P.acteurs.values()) if (a.plat && a.p.objet.visible && a.s > 0.01) L.push(a);
    if (L.length) {
      this.lot = P.moy > 34 ? 4 : P.moy > 22 ? 6 : 9; const R = P.rendu, c = R.getClearColor(new THREE.Color()), al = R.getClearAlpha(); for (const [x, l] of this.lampes) { l.color.copy(x.color); l.groundColor?.copy(x.groundColor); l.intensity = x.intensity; l.position.copy(x.position); } this.coulisse.environmentIntensity = P.scene.environmentIntensity;
      R.setClearColor(0x000000, 0); L.filter((a) => a.age > 0.05).sort((a, b) => b.age - a.age).slice(0, this.lot).forEach((a) => this.dessiner(a)); R.setRenderTarget(null); R.setClearColor(c, al);
    }
    const v = P.cam.position; for (const a of L) { const e = (a.cote || 3) * a.s; a.cy = a.y + (e / 2 - PIEDS * a.s); a.loin = (a.x - v.x) ** 2 + (a.cy - v.y) ** 2 + (a.z - v.z) ** 2; } L.sort((a, b) => b.loin - a.loin); let i = 0;
    for (const a of L) if (a.pret) { this.ou.setXYZW(i, a.x, a.cy, a.z, a.cote * a.s); this.quoi.setXY(i++, a.place % COLS, Math.floor(a.place / COLS)); } g.instanceCount = i; this.images.visible = i > 0; this.ou.needsUpdate = this.quoi.needsUpdate = true;
  }
  dessiner(a) {
    const P = this.piste, p = a.p, o = p.objet, n = Math.max(1, Math.ceil(a.retard / 0.045)); for (let k = 0; k < n; k++) p.tic(a.retard / n || 0.001); a.retard = 0; a.age = 0;
    const e = (a.cote = cote(p)), cy = e / 2 - PIEDS, d = new THREE.Vector3(a.x, a.y + cy * a.s, a.z).sub(P.cam.position).negate().normalize(), x = (a.place % COLS) * CASE, y = Math.floor(a.place / COLS) * CASE, T = this.planche;
    P.poser({ p, x: 0, y: 0, z: 0, s: 1, ry: a.ry, rx: a.rx, rz: a.rz }); this.oeil.left = this.oeil.bottom = -e / 2; this.oeil.right = this.oeil.top = e / 2; this.oeil.updateProjectionMatrix(); this.oeil.position.set(0, cy, 0).addScaledVector(d, 20); this.oeil.lookAt(0, cy, 0);
    T.viewport.set(x, y, CASE, CASE); T.scissor.set(x, y, CASE, CASE); P.rendu.setRenderTarget(T); this.coulisse.add(o); P.rendu.render(this.coulisse, this.oeil); this.coulisse.remove(o); P.poser(a); a.pret = true;
  }
}
