// La boîte à outils des lieux sobres (rayon « Corporate »). Mêmes règles que les autres lieux, mais tout y est posé :
// une table basse à chant fin, soixante traits de lumière pour le chrono, des socles qui descendent ou se lèvent sans bruit, aucune mascotte.
import { THREE, geo, Montage, PI, TAU, S, C, R, abs, max, min, floor, hypot, borne, lerp, lisse, teinte, melange, voile, tour, alea, teindre } from './outils.js';
export { THREE, geo, PI, TAU, S, C, R, abs, max, min, floor, hypot, borne, lerp, lisse, teinte, melange, voile, tour, alea };

export const POLICE = '"Instrument Sans", "Segoe UI", system-ui, sans-serif';
const HAUT = 0.2; // la table affleure : les pièces sont les vraies vedettes

// ================= peinture =================
// Lames de bois verticales, éclairées d'en haut
export function lames(P, x, y, w, h, { l = 0.34, creux = 0.07, tons = ['#5A3B28', '#63422D', '#523523', '#6A4730'], fond = '#17100C' } = {}) {
  P.rect(x, y, w, h, fond); const r = P.r; for (let a = x; a < x + w - 0.01; a += l) {
    const W = min(l - creux, x + w - a), t = tons[floor(r() * tons.length)]; P.rect(a, y, W, h, ['h', teinte(t, -0.05), [0.18, teinte(t, 0.04)], [0.8, t], teinte(t, -0.09)]);
    if (P.q > 0.4) for (let k = 0; k < 3; k++) { const q = (0.15 + r() * 0.7) * W, z = r() * 9; P.trait(Array.from({ length: 7 }, (_, i) => [a + q + S(i * 1.7 + z) * 0.018, y + (i / 6) * h]), `rgba(20,8,2,${0.1 + r() * 0.12})`, 0.012 + r() * 0.014, true); }
  } return P;
}
// Dalles de marbre : un nuage de veines par dalle, jamais deux fois le même
export function marbre(P, x, y, w, h, { l = 4, e = 3, fond = '#E7E5E0', veine = '#8E9296', joint = 'rgba(70,72,76,.28)', force = 1, n = 5 } = {}) {
  const r = P.r; for (let b = y; b < y + h - 0.01; b += e) for (let a = x; a < x + w - 0.01; a += l) {
    const W = min(l, x + w - a), H = min(e, y + h - b); P.rect(a, b, W, H, ['h', teinte(fond, (r() - 0.5) * 0.03), teinte(fond, (r() - 0.5) * 0.03)]);
    if (P.q > 0.3) P.decoupe(a, b, W, H, () => { for (let k = 0; k < n; k++) { let X = a + (r() * 1.4 - 0.4) * W, Y = b - 0.2; const L = [[X, Y]], pente = 0.35 + r() * 0.8; while (Y < b + H + 0.3) { X += (pente + (r() - 0.5) * 1.3) * 0.34; Y += 0.2 + r() * 0.24; L.push([X, Y]); } const g = r(); P.avec(force * (0.05 + 0.1 * g), () => P.trait(L, veine, 0.22 + 0.3 * g, true)); P.avec(force * (0.16 + 0.34 * g), () => P.trait(L, veine, 0.012 + 0.028 * g, true)); } });
    if (joint) P.bord(a, b, W, H, joint, 0.025);
  } return P;
}
// Une ville au loin : plusieurs plans qui se fondent dans la brume, avec leurs fenêtres allumées
export function ville(P, { x = -38, w = 76, y = 0, plans, lumieres = ['#FFD9A0', '#FFE9C8', '#CFE0F2'], allume = 0.4 }) {
  const r = P.r; for (const { c, h, l = 2, f = 1, bas = y } of plans) { let a = x - r() * l; while (a < x + w) {
    const W = l * (0.55 + r() * 1.1), q = r(), H = h * (0.42 + 0.58 * q * q + 0.12 * S(a * 0.33)), haut = teinte(c, 0.035); P.rect(a, bas, W, H, ['v', haut, c]); if (r() > 0.72) P.rect(a + W * 0.3, bas + H, W * 0.4, h * 0.06, c); if (r() > 0.88) P.rect(a + W * 0.48, bas + H, 0.05, h * 0.2, c);
    if (f && P.q > 0.12) { const p = 0.3 * f, t = 0.12 * f; for (let v = bas + 0.3; v < bas + H - 0.25; v += p * 1.25) { const etage = r(); for (let u = a + 0.16; u < a + W - 0.18; u += p) { const z = r(); if (z < allume * (etage > 0.7 ? 1.5 : 0.7)) P.avec(0.25 + 0.65 * r(), () => P.rect(u, v, t, t * 1.25, lumieres[floor(r() * lumieres.length)])); } } }
    a += W + (r() < 0.3 ? 0.12 : 0);
  } } return P;
}
// Une lumière qui lèche le mur, de haut en bas
export const lecheur = (P, x, y, w, h, c = '#FFE2B8', a = 0.4) => P.avec(a, () => { const k = P.c, g = k.createRadialGradient(x, -y, 0, x, -y, h); g.addColorStop(0, c); g.addColorStop(0.25, voile(c, 0.5)); g.addColorStop(1, voile(c, 0)); k.save(); k.globalCompositeOperation = 'screen'; k.translate(x, -y); k.scale(w / h, 1); k.translate(-x, y); k.fillStyle = g; k.fillRect(x - h, -y, 2 * h, h); k.restore(); });
// Un sol poli : le bas du décor s'y reflète, étiré et flou
export const poli = (P, base, reflet, { l = 24, force = 0.5, dalle = 0, joint = 'rgba(0,0,0,.16)' } = {}) => { P.rect(-20, -20, 40, 40, base); if (dalle) for (let i = -20; i <= 20; i += dalle) { P.rect(i, -20, 0.03, 40, joint); P.rect(-20, i, 40, 0.03, joint); } P.avec(force, () => { const c = P.c, g = c.createRadialGradient(0, -17, 1, 0, -17, l); g.addColorStop(0, reflet); g.addColorStop(0.45, voile(reflet, 0.42)); g.addColorStop(1, voile(reflet, 0)); c.fillStyle = g; c.fillRect(-20, -20, 40, 40); }); P.grain(0.03); return P; };
// Des secteurs plaqués autour du centre, comme un plateau de marqueterie
export function rayons(P, r0, r1, n, tons, trait = 'rgba(0,0,0,.22)') {
  const c = P.c, h = alea(11); for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU, m = (a + b) / 2, t = tons[i % tons.length], g = c.createLinearGradient(C(a) * r1, S(a) * r1, C(b) * r1, S(b) * r1); g.addColorStop(0, teinte(t, -0.05)); g.addColorStop(0.5, teinte(t, 0.04)); g.addColorStop(1, teinte(t, -0.04)); c.beginPath(); c.arc(0, 0, r1, a, b); c.arc(0, 0, r0, b, a, true); c.closePath(); c.fillStyle = g; c.fill();
    if (P.q > 0.4) { c.save(); c.clip(); for (let k = 0; k < 12; k++) { const d = (h() - 0.5) * r1 * (TAU / n), z = h() * 6; c.beginPath(); for (let q = 0; q <= 6; q++) { const R0 = r0 + ((r1 - r0) * q) / 6, X = C(m) * R0 - S(m) * (d + 0.03 * S(q + z)), Y = S(m) * R0 + C(m) * (d + 0.03 * S(q + z)); if (q) c.lineTo(X, Y); else c.moveTo(X, Y); } c.strokeStyle = k % 3 ? 'rgba(20,8,2,.12)' : 'rgba(255,220,180,.1)'; c.lineWidth = 0.014 + h() * 0.02; c.stroke(); } c.restore(); }
    c.strokeStyle = trait; c.lineWidth = 0.018; c.beginPath(); c.moveTo(C(a) * r0, S(a) * r0); c.lineTo(C(a) * r1, S(a) * r1); c.stroke(); } return P;
}
export const filet = (P, r, c, e = 0.05) => P.anneau(0, 0, r, c, e);

// ================= pièces communes =================
const barre = () => (barre.g ||= Object.assign(teindre(geo.bloc(0.47, 0.035, 0.075, 0.014).clone(), '#FFFFFF'), { userData: { partage: true } }));
const POLIES = new Map(); // les lettres des socles, communes à toute la partie
// Le panneau : une plaque mince, un filet, une ligne de texte. Rien ne bouge, rien ne clignote.
export const plaque = ({ fond = '#12181D', bord = '#C6A052', encre = '#F4F1EA', l = 7.6, h = 1.42, y = 7.2, z = -9.9, r = 0.05, nu = false, ...o } = {}) => ({ l, h, y, z, balance: 0, sobre: true, miniY: 5.6, ...o,
  peindre(P, t) { if (!nu) { P.rect(-l / 2 + 0.06, 0.06, l - 0.12, h - 0.12, fond, r); if (bord) P.bord(-l / 2 + 0.12, 0.12, l - 0.24, h - 0.24, bord, 0.022, r * 0.7); } if (!P.nomme(t, 0, h / 2 - 0.02, h * 0.8)) P.txt(t, 0, h / 2 - 0.02, h * (nu ? 0.66 : 0.48), encre, { police: POLICE, gras: '600', large: l - 0.9 }); } });
export const traits = ({ c = '#FFE6BC', eteinte = '#4A443C', halo = 0.32 } = {}) => ({ g: barre, couleurs: [c], eteinte, halo, y: 0.03, sobre: true });
export const chant = ({ bois = '#4A2F20', filet: f = '#C6A052', mini = [bois], rug = 0.42, veine = true, metal = 0 } = {}) => ({ haut: HAUT, tuiles: 12, rug, metal, mini, profil: [[6.9, 0], [6.9, 0.13], [6.87, 0.17], [6.8, HAUT], [6.06, HAUT], [6.02, HAUT - 0.02], [6.0, 0.02], [6.0, 0]],
  peindre(P, l, h) { P.rect(0, 0, l, h, bois); if (veine) { const r = P.r; for (let i = 0; i < 26; i++) P.avec(0.1 + r() * 0.12, () => P.rect(0, r() * h, l, 0.006 + r() * 0.012, r() > 0.5 ? '#000000' : '#FFFFFF')); } if (f) { P.rect(0, h * 0.2, l, 0.022, f); P.rect(0, h * 0.86, l, 0.03, f); } } });

const COURSE = 1.15; // secondes pour descendre ou se lever
export const enfonce = (t, h) => lerp(h, 0.07, lisse(borne(t / COURSE))); // hauteur du socle d'une mauvaise réponse : scene.js fait descendre les pièces avec lui
// Un socle de réponse : un bloc net, une bande à la couleur de la réponse, sa lettre gravée face à la salle
export const socle = ({ corps = '#22292F', dessus = '#2C343B', lettre = '#FFFFFF', rug = 0.42, metal = 0, lueur: eclat = 0.5, massif = null } = {}) => (K, { r, h, c, marque, g, L }) => {
  const mC = massif ? massif() : K.propre('socle', () => new THREE.MeshStandardMaterial({ color: corps, roughness: rug, metalness: metal })), mD = massif ? massif() : K.propre('dessus', () => new THREE.MeshStandardMaterial({ color: dessus, roughness: rug * 0.9, metalness: metal }));
  const bloc = new THREE.Group(); g.add(bloc); const fut = K.maille(tour([[r, 0], [r, h - 0.035], [r - 0.035, h]], 72), mC, { parent: bloc, ombre: true }); fut.receiveShadow = true; const plat = K.maille(new THREE.CircleGeometry(r - 0.034, 72), mD, { parent: bloc, p: [0, h, 0], r: [-PI / 2, 0, 0] }); plat.receiveShadow = true;
  const teint = new THREE.MeshBasicMaterial({ color: c, toneMapped: false }), bande = K.maille(tour([[r + 0.004, h - 0.13], [r + 0.012, h - 0.12], [r + 0.012, h - 0.07], [r + 0.004, h - 0.06]], 72), teint, { parent: bloc }), clair = new THREE.Color(c), vif = new THREE.Color(c).lerp(new THREE.Color('#FFFFFF'), 0.45);
  if (marque) { const t = min(0.62, h * 0.56), cle = `${marque}.${c}`; if (!POLIES.has(cle)) { const x = K.toile(1, 1, 160, (P) => { P.rond(0, 0.5, 0.47, c); P.anneau(0, 0.5, 0.455, 'rgba(255,255,255,.5)', 0.014); P.txt(marque, 0, 0.485, 0.62, lettre, { police: POLICE, gras: '600' }); }, { garder: false }); x.userData.commun = true; POLIES.set(cle, x); } const m = new THREE.MeshBasicMaterial({ map: POLIES.get(cle), transparent: true, toneMapped: false }); m.userData.partage = true; const e = K.maille(new THREE.CircleGeometry(t / 2, 48), m, { parent: bloc, p: [S(K.cap) * (r + 0.02), h > 1.4 ? h - 0.62 : h * 0.46, C(K.cap) * (r + 0.02)], r: [0, K.cap, 0] }); e.renderOrder = 2; }
  // La lumière au pied des bonnes réponses
  const lueur = K.maille(new THREE.RingGeometry(r * 1.02, r * 1.2, 72), new THREE.MeshBasicMaterial({ color: '#F0D9A8', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), { parent: g, p: [0, 0.015, 0], r: [-PI / 2, 0, 0] });
  return { angle: 0, tic(dt, t, o) { if (o.tf !== undefined) { const k = enfonce(o.tf, h) / h; bloc.scale.y = k; teint.color.copy(clair).multiplyScalar(lerp(1, 0.45, lisse(borne(o.tf / COURSE)))); } if (o.tj !== undefined) { const k = lisse(borne(o.tj / 0.8)); teint.color.copy(clair).lerp(vif, k); lueur.material.opacity = eclat * k * (0.86 + 0.14 * S(o.tj * 2)); } } };
};
// Une bonne réponse : un cercle de lumière s'ouvre au sol, une fois, puis s'efface
export const onde = (K, c = '#F3DDB0') => { const O = Array.from({ length: 4 }, () => { const m = K.maille(new THREE.RingGeometry(0.965, 1, 96), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), { p: [0, 0.03, 0], r: [-PI / 2, 0, 0] }); m.visible = false; m.userData.t = 9; return m; }); let k = 0;
  return { lancer(x, z, force) { const m = O[k++ % O.length]; m.position.set(x, 0.03, z); m.userData.t = 0; m.userData.f = force; m.visible = true; }, tic(dt) { for (const m of O) { if (!m.visible) continue; const t = (m.userData.t += dt), q = borne(t / 2.2); m.scale.setScalar(1.2 + 4.2 * (1 - (1 - q) ** 3)); m.material.opacity = 0.7 * (1 - q) ** 1.6 * min(1, m.userData.f || 1); m.visible = q < 1; } } }; };

// Un lieu sobre : ce qui lui est propre, le reste est commun
export const lieu = ({ batir, plaque: p = {}, traits: tr = {}, chant: ch = {}, socle: so = {}, lumiere, onde: on, ...D }) => ({
  sobre: true, depart: 'descend', bruits: { faux: 'sobre_faux', juste: 'sobre_juste' }, lisiere: 0.6, lumiere: { sol: '#8C8C90', env: [0.34, 0.6], ...lumiere }, enseigne: plaque(p), ampoule: traits(tr), banc: chant(ch), support: socle(so),
  batir(K, L) { L.onde = onde(K, on); const f = batir?.(K, L); return (dt, t, E) => { L.onde.tic(dt); f?.(dt, t, E); }; }, fete(L, x, y, z, force) { L.onde.lancer(x, z, force); }, mini() {}, ...D,
});
// Un objet du décor, soudé par matière : bloc(M) ajoute ses pièces
export const mobilier = (K, bloc, { rug = 0.55, metal = 0, nom = `m${rug}.${metal}`, ombre = true } = {}) => { const M = new Montage(K); bloc(M); const g = M.geometrie(), m = K.propre(nom, () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rug, metalness: metal })), x = K.maille(g, m, { ombre }); x.receiveShadow = true; return x; };
