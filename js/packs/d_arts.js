// Pack « Arts » : l'aquarelle, la polychromie, la gouache, Van Gogh et un tube qui éclabousse.
import { geo, fuseau, eclat, va, bat, tour, discipline, PENSE, ATTEND, PEINE, SALUT, REPOS, JOIE, TIC, geste, devant, enLair, chaque, prise, souliers, chapeau, feutre, COSTUME, enMainG, MR, MP, MA, MJ, MT, MS, manie, deux, surSoi, suivre, jailli, libre, mot, HAUT, TON } from './disciplines.js';
const { sin: S, cos: C, PI, max, floor } = Math, TAU = PI * 2, D = discipline(); export const { CORPS, ROBES, CARACTERES, DEPARTS, TRAITS, PROPRES } = D;

D.gens('ar_aqua', 'robe=p2 taille=t3 corpulence=moyenne coupe=chignon cheveux=roux regard=amande iris=vert signe=rousseur sourcils=fins habit=peintre bas=pattes pieds=sabotscuir tete=beret cou=foulard main=palettepeintre', {
  f: 248, v: 'aoae', vit: 1, repos: REPOS.curieux(0.9), pense: PENSE.menton('g'), repondu: ATTEND.siffle('g'), joie: JOIE.tourne('goutte'), peine: PEINE.front('g'), bis: TIC.cligne(), salut: SALUT.main('g'),
  tic: geste(3.2, (e, p, x, k, s) => { const r = k > 0.65; p.g = va(p.g, r ? [1.9, -0.4, 0.5, 1.1] : devant(x, 0.4 + 0.12 * S(s * 5), 0.85 + 0.12 * C(s * 5), 0.65, -0.4), e); p.pz = r ? -0.12 * e : 0.05 * e; p.tz = r ? 0.18 * e : 0; p.yeux = r ? 'mi' : 'ouvert'; p.gx = -0.5; p.bouche = r ? 'malin' : 'repos'; chaque(x, s, 0.5, () => k < 0.6 && x.dire('froufrou')); x.une('h', r, () => x.dire('hum')); }), // un pas en arrière, un œil fermé… oui, c'est droit
});
D.gens('ar_paul', 'robe=p7 taille=t2 corpulence=athletique coupe=locks cheveux=arcenciel regard=ronds iris=brun habit=hawai bas=salocourte pieds=toile main=planchedessin', {
  f: 175, v: 'oieo', vit: 1.1, repos: REPOS.calme(1.3, 1.3), pense: PENSE.tempe('g'), repondu: ATTEND.danse(4.2), joie: JOIE.poing('g', 'confetti'), peine: PEINE.epaules(), tic: TIC.ecrit('g', 3), bis: TIC.pouce('g'), salut: SALUT.doigts('g'),
});
D.gens('ar_gloria', 'robe=p4 taille=t0 corpulence=ronde coupe=puffs cheveux=rose regard=grands iris=noir signe=paillettes habit=peintre bas=jogging pieds=bottesjaunes main=palette', {
  f: 355, v: 'ouao', vit: 1.3, repos: REPOS.presse(3.4), pense: PENSE.doigt('g'), repondu: ATTEND.bras(), joie: JOIE.saute('confetti', 5.6), peine: PEINE.larmes(), bis: TIC.coeur(), salut: SALUT.main('g', 1.5),
  tic: geste(2.8, (e, p, x, k, s) => { const j = k > 0.42; p.g = va(p.g, j ? devant(x, 0.5, 1.2, 0.75, -0.1) : [2.1, -1.1, -0.3, 1.1], e); p.ry = j ? 0.3 * e : -0.4 * e; p.dy = j ? 0.08 * bat(s * 6) * e : 0; p.yeux = j ? 'joie' : 'fache'; p.bouche = j ? 'rire' : 'plat'; void s; x.une('s', j, () => { x.dire('splotch'); x.emettre('confetti', 6, { x: -0.5, y: x.hauteur * 0.7 }); }); x.une('c', k > 0.55, () => x.dire('rire')); }), // et splotch !
});
// ================= Van Gogh : le chapeau de paille, la barbe rousse, la veste bleue et un tournesol =================
D.fiche('ar_vangogh', (v) => ({
  peau: '#F3CDB0', corpulence: 'menue', taille: 2.8, coupe: 'degarni', cheveux: '#C96A2E', pilosite: 'courte', poil: '#D9742E', regard: 'tombants', iris: 'vert', sourcils: 'epais', nez: 'long', bouche: { l: 0.26 }, vetements: COSTUME(v.c, { pantalon: '#5A5E6E', chemise: '#F2EBD6', gilet: v.gilet || '#7A6A4A', noeud: '#3E5A3E' }),
  plus(p) {
    souliers(p, { c: '#4A3426', sem: '#241812', lacet: '#C9A878' }); chapeau(p, feutre(v.paille || '#E8C45A', v.ruban || '#2F4A8E', { l: 0.4, h: 0.66, pli: 0, mat: 'toile', m: 2.6 }), 0.7); const g = prise(p, 0.02, 0.3, 0.05); g.rotation.z = -0.1; g.add(p.piece(fuseau([[0, -0.34, 0], [0.01, -0.12, 0], [-0.01, 0.06, 0]], 0.02, 0.016, { seg: 10, cotes: 8 }), '#5F9A48'), p.piece(geo.boule(12), '#6FAE52', { p: [0.08, -0.16, 0], r: [0, 0, -1], s: [0.036, 0.09, 0.014] }, 'feuille'), p.piece(geo.boule(12), '#6FAE52', { p: [-0.07, -0.22, 0], r: [0, 0, 1.1], s: [0.034, 0.08, 0.014] }, 'feuille'));
    const f = p.groupe(g, 0, 0.12, 0.03); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = 0.135; f.add(p.piece(geo.boule(10), i % 2 ? '#FFC233' : '#F2A62A', { p: [r * S(a), r * C(a), -0.008 * (i % 2)], r: [0, 0, -a], s: [0.028, 0.07, 0.012] }, 'feuille')); } f.add(p.piece(geo.boule(20), '#6A3E22', { s: [0.09, 0.09, 0.035] }, 'laine')); suivre(p, 'ai', (k, t) => { f.rotation.z = 0.12 * S(t * 1.2) + t * 0; f.scale.setScalar(1 + 0.25 * max(0, k)); });
  },
}), 'Bleu de travail #3F6AA8 | Vert olive #6A7A4A paille=#F2D27A ruban=#8E3A2E | Bleu nuit étoilée #2A3A72 paille=#F2C14A ruban=#F2784A', {
  f: 142, v: 'ioeo', vit: 0.95, repos: REPOS.timide(), pense: PENSE.ciel('g'), repondu: ATTEND.siffle('g'), joie: JOIE.brandit('petale', 'eclat'), peine: PEINE.epaules(), bis: TIC.barbe('g'), salut: SALUT.main('g', 2.1),
  tic: geste(3.4, (e, p, x, k, s) => { const a = s * 4; p.ai = 1.1 * e; p.g = va(p.g, enLair(x, 0.45 + 0.16 * C(a), 1.35 + 0.12 * S(a)), e); p.gy = 0.8; p.gx = -0.5 + 0.3 * C(a); p.tx = -0.12 * e; p.yeux = k > 0.7 ? 'etoile' : 'ouvert'; p.bouche = 'oh'; chaque(x, s, 0.7, () => { x.dire('souffle'); x.emettre('etoile', 1, { x: -0.4, y: x.hauteur * 1.05 }); }); }), // des tourbillons dans le ciel, du bout du doigt
});
// ================= Tubi : l'étiquette, le pli du bas, le bouchon en chapeau, et la peinture qui sort quand il rit =================
D.chose('ar_tube', (v) => ({
  fond: '#F2F0F4', matiere: 'vernis', tete: { A: 0.5, H: 1.06, D: 0.72, m: 5, n: 2.4, k: 0.06 }, yeux: [[0.2, 0.52, 0.096, 0.138]], paupiere: eclat(v.c, 0.9), bouche: { y: 0.35, l: 0.4 }, joues: { x: 0.34, y: 0.39, l: 0.15, c: '#FF9A9A' }, bras: { y: 0.38, c: '#F2F0F4', main: v.c }, pattes: { c: v.c, x: 0.2 },
  peindreT(t) { t.bande(0.22, 0.74, v.c); t.bande(0.76, 0.785, v.c).bande(0.175, 0.2, v.c); t.ovale(-0.3, 0.9, 0.05, 0.05, v.c2); t.ovale(-0.17, 0.91, 0.05, 0.05, TON.jaune); t.ovale(-0.04, 0.9, 0.05, 0.05, TON.menthe); },
  batir(p) {
    const H = p.T.H, M = '#D3D7E0'; p.tete.add(p.piece(geo.boite(0.12), M, { p: [0, 0.015, 0], s: [0.98, 0.13, 0.2] }, 'metal')); for (let i = 0; i < 9; i++) p.tete.add(p.piece(geo.boite(0.2), '#AEB4C2', { p: [-0.4 + i * 0.1, 0.015, 0.102], s: [0.016, 0.12, 0.008], ombre: false }));
    p.tete.add(p.piece(geo.cyl(0.52, 1, 30), M, { p: [0, H + 0.02, 0], s: [0.36, 0.1, 0.32] }, 'metal'), p.piece(geo.cyl(1, 1, 24), M, { p: [0, H + 0.1, 0], s: [0.16, 0.09, 0.16] }, 'metal'));
    const b = p.groupe(p.tete, 0, H + 0.15, 0); b.add(p.piece(geo.cyl(0.8, 1, 24), v.c2, { p: [0, 0.09, 0], s: [0.21, 0.19, 0.21] }, 'vernis')); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; b.add(p.piece(geo.capsule(0.013, 0.14), eclat(v.c2, 0.84), { p: [0.196 * S(a), 0.08, 0.196 * C(a)], r: [0.18 * C(a) * -1, 0, 0.18 * S(a)], ombre: false })); }
    const s = p.groupe(p.tete, 0, H + 0.12, 0), P = tour(5, (u, i) => { const m = libre(p.piece(geo.boule(18), i % 2 ? eclat(v.c, 1.12) : v.c, {}, 'vernis')); s.add(m); return m; }), g = libre(p.piece(geo.boule(14), v.c, {}, 'vernis')); p.tete.add(g);
    suivre(p, 'ai', (k, t) => { const u = max(0, Math.min(1.2, k)); P.forEach((m, i) => { const h = max(0, u * 1.3 - i * 0.16), r = 0.15 - i * 0.022; m.visible = h > 0.03; m.position.set(0.05 * S(i * 1.9 + t * 3) * u, 0.05 + i * 0.075 * Math.min(1, h * 2), 0.05 * C(i * 1.9 + t * 3) * u); m.scale.set(r * Math.min(1, h * 2), 0.06, r * Math.min(1, h * 2)); }); b.position.set(0.12 * u, H + 0.15 + 0.42 * u, 0); b.rotation.z = -0.35 * u; const q = max(0, u - 0.25); g.visible = q > 0.02; g.position.set(0.24, H - 0.02 - 0.24 * q, 0.2); g.scale.set(0.055, 0.06 + 0.12 * q, 0.045); });
  },
}), 'Bleu outremer #2F56D0 c2=#E8384F | Rouge vermillon #E8482F c2=#2446B8 | Vert émeraude #1FA874 c2=#FFC233', {
  f: 262, v: 'uouo', vit: 1.15, repos: MR.balance(1.6), pense: MP.menton(), repondu: MA.danse(4.6), joie: MJ.bondit('splotch', 'confetti'), peine: MT.fond(), salut: MS.main(),
  tic: manie(3, (e, p, x, k, s) => { const c = k < 0.5; deux(p, c ? surSoi(x, 0.24, 0.28, 0.08, -1.1) : HAUT); p.e = c ? 1 - 0.13 * e : 1.05; p.ai = c ? 0.2 : 1.4 * e; p.yeux = c ? 'ferme' : 'joie'; p.bouche = c ? 'grimace' : 'rire'; p.dx = c ? 0.012 * S(s * 32) * e : 0; x.une('g', k > 0.1, () => x.dire('gargouille')); x.une('s', !c, () => { x.dire('splotch'); jailli(x, 'confetti', 8); }); }), // il se serre… splotch !
  bis: manie(2, (e, p, x, k, s) => { p.ai = 0.5 * e; p.g = va(p.g, HAUT, e * bat(s * 5)); p.yeux = 'mi'; p.gx = 0.6 * S(s * 3); x.une('p', k > 0.3, () => x.dire('pop')); }),
});
void enMainG; void mot; void floor;
