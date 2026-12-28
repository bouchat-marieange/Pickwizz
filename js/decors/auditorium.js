// L'auditorium : une scène de conférence, un écran immense où glisse un dégradé, deux faisceaux et le noir autour.
import { lieu, poli, filet, mobilier, voile, POLICE, THREE, geo, PI, S, C, TAU } from './sobre.js';
const BLEU = '#2E6F86', NUIT = '#0E1418';
export default lieu({
  brume: ['#0F161B', 28, 58], lisiere: 0.8, lumiere: { soleil: ['#F4F8FA', 1.2, 2.3], ciel: '#CFE0E8', sol: '#1C262D', env: [0.34, 0.6] },
  fond(P) {
    P.rect(-38, 0, 76, 18, ['v', '#080C0F', [0.5, '#11191F'], '#0C1216']); for (let i = 0; i < 30; i++) { const x = -38 + i * 2.6; P.rect(x, 0, 2.5, 13.4, ['h', '#151E24', '#10181D', '#0C1317']); }
    // le cadre de l'écran ; l'image, elle, bouge (voir batir)
    P.halo(0, 7, 22, '#3F8CA6', 0.3, 9); P.rect(-13.3, 1.9, 26.6, 10.4, '#05080A', 0.06); P.rect(-13.1, 2.1, 26.2, 10, ['h', '#0F2B38', '#1D5468', '#123340']); P.rect(-38, 13.4, 76, 4.6, ['v', '#040607', '#0B1013']); for (let x = -30; x <= 30; x += 5) { P.rect(x - 0.35, 13.2, 0.7, 0.5, '#1B242A', 0.08); P.halo(x, 13.1, 1.4, '#DCEFF7', 0.5); }
    P.rect(-38, 0, 76, 0.8, '#070B0D'); P.rect(-38, 0.8, 76, 0.03, voile('#7FB7CC', 0.6)); P.grain(0.02);
  },
  sol(P) { poli(P, '#10171C', '#3F8CA6', { l: 22, force: 0.44 }); for (let x = -20; x < 20; x += 1.1) P.rect(x, -20, 0.02, 40, 'rgba(255,255,255,.025)'); },
  piste(P) { P.rond(0, 0, 6.1, ['r', '#26333B', [0.65, '#1C272E'], '#141D23']); filet(P, 5.6, voile('#7FB7CC', 0.6), 0.03); filet(P, 5.72, voile('#7FB7CC', 0.2), 0.02); for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; P.trait([[C(a) * 5.2, S(a) * 5.2], [C(a) * (i % 5 ? 5.32 : 5.44), S(a) * (i % 5 ? 5.32 : 5.44)]], 'rgba(200,226,236,.4)', 0.018); } P.rond(0, 0, 6.1, ['r', 'rgba(190,226,240,.14)', [0.55, 'rgba(190,226,240,0)'], 'rgba(0,0,0,.2)']); },
  poli: { sol: 0.3, piste: 0.34 }, chant: { bois: '#1A242A', filet: '#5E8FA2', veine: false, rug: 0.35, mini: ['#1A242A', '#24313A'] }, plaque: { nu: true, encre: '#F2F8FA', l: 15, h: 2, y: 5.9, z: -13.6, miniY: 5.6 }, traits: { c: '#D6EEF7', eteinte: '#2B383F', halo: 0.4 }, socle: { corps: '#1A242B', dessus: '#243139', rug: 0.38 }, onde: '#C6E6F2',
  batir(K) {
    // L'écran : trois nappes de couleur très lentes, calculées sur la carte graphique
    const u = { t: { value: 0 }, k: { value: 0 } }, m = K.propre('ecran', () => new THREE.ShaderMaterial({ uniforms: u, fog: false, toneMapped: false, vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform float t, k; varying vec2 v; void main() { vec2 p = v * vec2(2.6, 1.0); float a = sin(p.x * 1.7 + t * 0.10 + 1.6 * sin(p.y * 1.4 + t * 0.07)), b = sin(p.x * 0.9 - p.y * 2.2 - t * 0.08 + 1.3 * sin(p.x * 1.1 + t * 0.05)), c = sin(p.y * 2.6 + p.x * 0.6 + t * 0.06);
        vec3 q = mix(vec3(0.022, 0.075, 0.105), vec3(0.055, 0.225, 0.29), 0.5 + 0.5 * a); q = mix(q, vec3(0.20, 0.42, 0.45), 0.28 * smoothstep(0.1, 1.0, b)); q = mix(q, vec3(0.62, 0.44, 0.22), 0.16 * smoothstep(0.35, 1.0, c * a) + 0.12 * k); q *= 0.72 + 0.42 * smoothstep(0.0, 0.5, v.y); gl_FragColor = vec4(pow(q, vec3(1.0 / 2.2)), 1.0); }` }));
    const g = new THREE.CylinderGeometry(18.6, 18.6, 10, 60, 1, true, PI - 0.704, 1.408), x = g.attributes.uv; for (let i = 0; i < x.count; i++) x.setX(i, 1 - x.getX(i)); m.side = THREE.BackSide; K.maille(g, m, { p: [0, 7.1, 0] });
    const F = [-1, 1].map((s) => { const f = K.faisceau('#CFE9F4', 15, 2.6, 0.13); f.position.set(s * 8.6, 13.6, -6); f.rotation.z = -s * 0.5; f.rotation.x = -0.36; K.g.add(f); return f; });
    mobilier(K, (M) => { M.add(geo.boite(0.03), '#28353C', { p: [-10.4, 1.05, -7.6], r: [0, 0.35, 0], s: [1.15, 2.1, 0.7], bas: 0.3 }); M.add(geo.boite(0.03), '#C9D6DB', { p: [-10.36, 2.16, -7.5], r: [0.16, 0.35, 0], s: [1.34, 0.08, 0.86] }); for (const s of [0, 1]) { const X = 9.6 + s * 2; M.add(geo.cyl(1, 1, 24), '#9FB1B9', { p: [X, 0.62, -7.8], s: [0.045, 1.2, 0.045] }); M.add(geo.cyl(1, 1, 36), '#2E3C44', { p: [X, 1.24, -7.8], s: [0.55, 0.1, 0.55] }); M.add(geo.cyl(1, 1, 36), '#9FB1B9', { p: [X, 0.04, -7.8], s: [0.46, 0.06, 0.46] }); } }, { rug: 0.4, metal: 0.25 });
    return (dt, t, E) => { u.t.value += dt * (E.lent ? 0.2 : 1); u.k.value += ((E.joie ? 1 : 0) - u.k.value) * Math.min(1, dt * 1.5); F.forEach((f, i) => { f.rotation.z = (i ? -1 : 1) * (0.5 + 0.03 * S(t * 0.21 + i)); f.material.opacity = 0.09 + 0.05 * E.f; }); };
  },
});
