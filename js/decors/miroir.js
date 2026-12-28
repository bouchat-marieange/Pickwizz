// Un sol qui reflète vraiment la salle. La scène est dessinée une seconde fois, vue de dessous, dans une petite image ; le sol la relit, floutée et adoucie selon son poli.
// Réservé aux lieux « nobles » : sur une machine qui peine, scene.js le coupe en premier.
import { THREE } from './outils.js';

export class Miroir {
  constructor() {
    /* échantillons : 2 suffisent, le sol floute de toute façon */ this.cible = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, samples: 2 });
    this.oeil = new THREE.PerspectiveCamera(); this.u = { uMir: { value: this.cible.texture }, uMirM: { value: new THREE.Matrix4() }, uMirOn: { value: 1 }, uMirT: { value: 0 } }; this.cache = [];
  }
  // force : part de lumière renvoyée ; flou : 0 = glace, 3 = pierre adoucie ; onde : rides de l'eau ; file : traînée verticale d'un sol ciré ; vernis : teinte du reflet
  equiper(m, { force = 0.4, flou = 1, onde = 0, file = 0.012, vernis = '#FFFFFF', bord = 0.45 } = {}) {
    const u = { ...this.u, uMirQ: { value: new THREE.Vector4(force, flou, onde, file) }, uMirC: { value: new THREE.Color(vernis) }, uMirB: { value: bord } }, avant = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
      avant?.call(m, s, r); Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vMir; varying vec3 vMirP; uniform mat4 uMirM;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 mirP = modelMatrix * vec4(transformed, 1.0); vMirP = mirP.xyz; vMir = uMirM * mirP;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vMir; varying vec3 vMirP; uniform sampler2D uMir; uniform vec4 uMirQ; uniform vec3 uMirC; uniform float uMirB; uniform float uMirOn; uniform float uMirT;')
        .replace('#include <opaque_fragment>', /* glsl */ `if (uMirOn > 0.0) {
          vec2 q = vMir.xy / vMir.w; float loin = clamp(length(vViewPosition) / 60.0, 0.15, 1.0);
          if (uMirQ.z > 0.0) { vec2 p = vMirP.xz; float t = uMirT; vec2 r = vec2(sin(p.x * 1.7 + p.y * 0.6 + t * 0.9) + 0.6 * sin(p.x * 3.9 - p.y * 2.3 - t * 1.3) + 0.4 * sin(p.y * 7.1 + t * 1.7), sin(p.y * 2.1 - p.x * 0.5 + t * 0.7) + 0.6 * sin(p.y * 4.7 + p.x * 1.9 + t * 1.1) + 0.4 * sin(p.x * 8.3 - t * 1.9)); q += r * uMirQ.z * vec2(0.5, 1.0) * (0.35 + loin); }
          vec3 m = textureLod(uMir, q, uMirQ.y).rgb * 0.4; for (int i = 1; i <= 2; i++) { float d = float(i) * uMirQ.w; m += textureLod(uMir, q + vec2(0.0, d * 1.3), uMirQ.y + 0.6 * float(i)).rgb * 0.18 + textureLod(uMir, q - vec2(0.0, d * 0.8), uMirQ.y + 0.6 * float(i)).rgb * 0.12; }
          float rase = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), 2.2); outgoingLight += min(m, vec3(2.5)) * uMirC * uMirQ.x * mix(uMirB, 1.0, rase) * uMirOn; }
          #include <opaque_fragment>`);
    };
    const cle = m.customProgramCacheKey?.bind(m); m.customProgramCacheKey = () => `${cle && m.userData.cleBase !== false ? cle() : ''}.miroir`; return m;
  }
  rendre(rendu, scene, cam, sols, W, H) {
    const l = Math.max(64, Math.round(W)), h = Math.max(64, Math.round(H)); if (this.cible.width !== l || this.cible.height !== h) this.cible.setSize(l, h);
    // Un plan horizontal : on retourne la hauteur, et l'image se retrouve à l'endroit une fois relue
    const o = this.oeil; cam.updateMatrixWorld(); const e = cam.matrixWorld.elements, p = new THREE.Vector3().setFromMatrixPosition(cam.matrixWorld), v = new THREE.Vector3(-e[8], -e[9], -e[10]), haut = new THREE.Vector3(e[4], e[5], e[6]); p.y *= -1; v.y *= -1; haut.y *= -1;
    o.position.copy(p); o.up.copy(haut); o.lookAt(p.clone().add(v)); o.far = cam.far; o.updateMatrixWorld(); o.projectionMatrix.copy(cam.projectionMatrix); o.projectionMatrix.elements[8] *= -1; o.projectionMatrix.elements[12] *= -1;
    this.u.uMirM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(o.projectionMatrix).multiply(o.matrixWorldInverse);
    // Rien de ce qui est sous le sol ne doit passer dans le reflet : le plan de coupe avant de l'œil devient le sol lui-même (méthode de Lengyel)
    const P = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0).applyMatrix4(o.matrixWorldInverse), k = new THREE.Vector4(P.normal.x, P.normal.y, P.normal.z, P.constant), E = o.projectionMatrix.elements, z = new THREE.Vector4((Math.sign(k.x) + E[8]) / E[0], (Math.sign(k.y) + E[9]) / E[5], -1, (1 + E[10]) / E[14]); k.multiplyScalar(2 / k.dot(z)); E[2] = k.x; E[6] = k.y; E[10] = k.z + 1; E[14] = k.w;
    const vus = sols.map((x) => x.visible), ombres = rendu.shadowMap.autoUpdate; sols.forEach((x) => { x.visible = false; }); rendu.shadowMap.autoUpdate = false; rendu.setRenderTarget(this.cible); rendu.clear(); rendu.render(scene, o); rendu.setRenderTarget(null); rendu.shadowMap.autoUpdate = ombres; sols.forEach((x, i) => { x.visible = vus[i]; });
  }
  detruire() { this.cible.dispose(); }
}
