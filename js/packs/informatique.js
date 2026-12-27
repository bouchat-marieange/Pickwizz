// Pack « Les géants de l'informatique » : de la règle des signes d'Al-Khwârizmî aux programmeuses de l'ENIAC.
// Des figurines affectueuses ; les répliques sont des clins d'œil, pas des citations. Les personnes d'aujourd'hui sont à part, dans informatique-vivants.js.
import { THREE, geo, fuseau, relief, forme, eclat, cloche, va, bat, saut, tour, vise, hanche, devant, bouche, enLair, luit, surHabit, coupe, tenir, souliers, escarpins, poli, chaque, pas, PENSE, ATTEND, PEINE, SALUT, basques, enMainG, image, plaque, parts, verre, droit, mainG, etoile, registre, REPOS, JOIE, TIC, geste, prise, panneau, ardoise, livre, papiers, puce, besicles, boiteA, bouleA, cuir, cotes, OR, NUIT, COSTUME, TOILES, texte, fond, MONO, SERIF, arriere, hautFront, gonfle, crans, crop, plaine, tempes, doux } from './vedettes.js';
import { coiffe, coupole, bord, ourlet } from '../avatar/accessoires.js';
import { drape } from './horreur.js';

const { sin: S, cos: C, PI, abs, max, min, floor } = Math, TAU = PI * 2;
export const { CORPS, ROBES, CARACTERES, fiche } = registre();
// Une roue dentée, qui tourne plus vite quand le canal « ai » monte
export function rouage(p, g, r, n, c, { pos = [0, 0, 0], v = 0.8, ep = 0.045 } = {}) { const R = p.groupe(g, ...pos), P = tour(n * 4, (k, i) => { const a = k * TAU, q = i % 4 < 2 ? 1 : 0.82; return [C(a) * q, S(a) * q]; }); R.add(p.piece(relief(forme(P), ep / r, 0.02), c, { s: r }, 'metal'), p.piece(geo.cyl(1, 1, 16), eclat(c, 0.62), { r: [PI / 2, 0, 0], s: [r * 0.52, ep * 1.7, r * 0.52] }, 'metal'), p.piece(geo.cyl(1, 1, 12), '#F2E3B4', { r: [PI / 2, 0, 0], s: [r * 0.16, ep * 2.4, r * 0.16] }, 'metal')); let a = 0; p.anime((t, dt, q) => { a += dt * v * (1 + 7 * max(0, q.ai)); R.rotation.z = a; }); return R; }
// Une image ronde : un disque percé dans la toile
const disque = (p, g, r, dessin, o) => { const m = image(p, g, r * 2, r * 2, dessin, o); m.geometry.dispose(); m.geometry = new THREE.CircleGeometry(r, 48); return m; };
const jabot = (p, c = '#FFFFFF', k = 1) => { const y = p.C.H * 0.9, g = p.groupe(p.gC, 0, y, p.C.z(0, y - 0.04) + 0.035); g.add(p.piece(geo.boule(14), c, { s: [0.075 * k, 0.05 * k, 0.045] }, 'soyeux')); cotes((s) => g.add(p.piece(geo.boule(12), c, { p: [s * 0.075 * k, 0.0, 0.005], r: [0, 0, s * 0.4], s: [0.075 * k, 0.045 * k, 0.03] }, 'soyeux'))); for (let i = 0; i < 3; i++) g.add(p.piece(geo.boule(12), c, { p: [0, -0.07 - i * 0.055, 0.0], s: [(0.075 + i * 0.012) * k, 0.045, 0.028] }, 'soyeux')); p.gC.add(p.piece(p.C.anneau(p.C.H * 0.93, 0.05, 0.02), c, {}, 'soyeux')); };

// ================= Charles Babbage : la machine à différences, jamais finie, toujours fier =================
fiche('babbage', (v) => ({
  peau: '#F3CDB6', corpulence: 'ronde', taille: 2.6, coupe: arriere, cheveux: v.cheveux || '#8E8A8E', pilosite: 'favoris', regard: 'etires', iris: 'gris', sourcils: 'epais', nez: 'long', rides: true, bouche: { l: 0.28 }, vetements: COSTUME(v.c, { gilet: v.gilet || '#C9A860', pantalon: '#6E6A72', long: true }),
  plus(p) { cuir(p); basques(p, v.c); jabot(p, '#FFFFFF', 0.8); const g = prise(p, 0, 0.22, 0.08); rouage(p, g, 0.17, 14, '#D9A83E', { v: 0.7 }); rouage(p, g, 0.1, 9, '#B8BECC', { pos: [0.2, -0.16, 0.02], v: -1.2 }); },
}), 'Redingote noire #33313E | Redingote prune #5E3A56 gilet=#D8C8A8 | Redingote verte #3E5A4A gilet=#C8783E cheveux=#5A4A40', {
  f: 120, w: 'sawtooth', v: 'oaoe', grave: true, vit: 0.95, d: 'porte', repos: REPOS.digne(), pense: PENSE.marche(1), repondu: ATTEND.fier(), joie: JOIE.brandit('etoile', 'mood_robotise'), peine: PEINE.colere('grommelle'), bis: TIC.doigt('g'), salut: SALUT.reverence('g'),
  tic: geste(2.8, (e, p, x, k, s) => { p.d = va(p.d, devant(x, 0.3, 0.86, 0.48, -0.9), e); p.g = va(p.g, devant(x, -0.1 + 0.05 * C(s * 9), 0.96 + 0.05 * S(s * 9), 0.62, -0.9), e); p.ai = 1.6 * e; p.gx = 0.5; p.gy = -0.3; p.yeux = 'mi'; p.bouche = 'plat'; chaque(x, s, 0.4, () => x.dire('clic')); }), // un tour de manivelle, et la table de logarithmes avance
});

// ================= George Boole : vrai ou faux, et rien entre les deux =================
fiche('boole', (v) => ({
  peau: '#F3CFB8', corpulence: 'moyenne', taille: 2.6, coupe: 'raie', cheveux: v.cheveux || '#3A2A24', pilosite: 'favoris', regard: 'amande', iris: 'brun', sourcils: 'epais', nez: 'long', bouche: { l: 0.28 }, vetements: COSTUME(v.c, { gilet: v.gilet || '#E9E2CC', noeud: '#2A2730', pantalon: '#6A6470', long: true }),
  plus(p) {
    cuir(p); basques(p, v.c); const g = prise(p, 0, 0.24, 0.07), P = p.groupe(g), f = (s, c) => (q, W, Q) => { fond(p.teinte('#FFF6E0'))(q, W, Q); q.fillStyle = c; q.beginPath(); q.arc(W / 2, Q / 2, W * 0.49, 0, 7); q.fill(); texte(q, s, W / 2, Q * 0.55, 210, '#FFFFFF', { police: SERIF }); }; g.add(p.piece(geo.cyl(1, 1, 10), '#8A5A32', { p: [0, -0.18, 0], s: [0.02, 0.36, 0.02] }, 'cuir')); P.add(p.piece(geo.cyl(1, 1, 34), '#FFF6E0', { r: [PI / 2, 0, 0], s: [0.2, 0.04, 0.2] }, 'vernis')); image(p, P, 0.27, 0.27, f('1', v.vrai || '#3E8A5A'), { p: [0, 0, 0.024] }); image(p, P, 0.27, 0.27, f('0', '#C8424A'), { p: [0, 0, -0.024], r: [0, PI, 0] }); let a = 0; p.anime((t, dt, q) => { const b = q.ai > 0.5 ? PI : 0; a += (b - a) * min(1, dt * 9); P.rotation.y = -0.1 + a; }); // un côté vrai, un côté faux
  },
}), 'Brun de Cork #6A4E3E | Noir logique #33323C gilet=#8E3A4A | Bleu binaire #3E527A gilet=#D9C27A cheveux=#6E4A2E', {
  f: 165, v: 'oeoa', vit: 0.95, d: 'porte', base: (t, p) => { p.ai = 0; }, repos: (t, p, x) => { REPOS.calme(1, 1)(t, p, x); p.ai = t % 5 > 3 ? 1 : 0; }, pense: (t, p, x) => { PENSE.menton('g')(t, p, x); p.ai = t % 2 > 1 ? 1 : 0; }, repondu: ATTEND.bras(), joie: JOIE.saute('etoile'), peine: PEINE.front('g'), bis: TIC.doigt('g'), salut: SALUT.reverence('g'),
  tic: geste(3, (e, p, x, k) => { const q = floor(k * 4) % 2; p.d = va(p.d, devant(x, 0.34, 0.9, 0.5, -0.9), e); p.ai = q; p.yeux = q ? 'croix' : 'joie'; p.tx = q ? 0 : 0.08 * e; p.tz = 0.1 * (q ? 1 : -1) * e; p.bouche = q ? 'triste' : 'rire'; for (let i = 0; i < 4; i++) x.une('q' + i, k > i * 0.25 + 0.03, () => x.dire('bip', i % 2)); }), // oui, non, oui, non
});

// ================= Blaise Pascal : à dix-neuf ans, une machine à calculer pour aider son père =================
fiche('pascal', (v) => ({
  peau: '#F6D6C2', corpulence: 'menue', taille: 2.5, coupe: 'milong', cheveux: v.cheveux || '#4A3024', pilosite: 'moustache', poil: '#4A3024', regard: 'grands', iris: 'brun', sourcils: 'arques', nez: 'pointu', bouche: { l: 0.24 }, vetements: [['bermuda', { c: v.c }], ['veste', { c: v.c, c2: eclat(v.c, 0.8), c3: OR, bas: 0.02 }]], jambes: '#F4F0E8',
  plus(p) {
    souliers(p, { c: '#2A2228', sem: '#C8424A' }); basques(p, v.c, { long: 0.36 }); const h = p.C.H; p.gC.add(p.piece(p.C.anneau(h * 0.92, 0.055, 0.03), '#FFFFFF', {}, 'tissu')); cotes((s) => p.gC.add(p.piece(relief(forme([[0.005, 0.1], [0.19, 0.12], [0.24, -0.02], [0.15, -0.12], [0.012, -0.13]].map(([x, y]) => [x * s, y])), 0.02, 0.012), '#FFFFFF', { p: [0, h * 0.84, p.C.z(0.08, h * 0.8) + 0.035], r: [-0.18, s * 0.2, 0] }, 'tissu'))); // le grand rabat blanc
    const g = prise(p, 0, 0.0, 0.12), B = p.groupe(g); B.rotation.set(0.45, -0.1, 0); B.add(p.piece(geo.boite(0.1), '#A8743A', { s: [0.5, 0.1, 0.22] }, 'cuir'), p.piece(geo.boite(0.08), '#D9B25A', { p: [0, 0.045, 0], s: [0.46, 0.03, 0.19] }, 'metal')); for (let i = 0; i < 5; i++) { const W = p.groupe(B, -0.17 + i * 0.085, 0.07, 0.03); W.add(p.piece(geo.tore(0.2), '#8A6A2E', { r: [PI / 2, 0, 0], s: [0.034, 0.034, 0.05] }, 'metal'), ...[0, 1, 2].map((j) => p.piece(geo.boite(0.1), '#8A6A2E', { r: [0, (j * PI) / 3, 0], s: [0.06, 0.008, 0.008], ombre: false }, 'metal'))); B.add(p.piece(geo.boite(0.1), '#FFFBEF', { p: [-0.17 + i * 0.085, 0.063, -0.055], s: [0.036, 0.008, 0.032], ombre: false })); p.anime((t, dt, q) => { W.rotation.y -= dt * (0.2 + 6 * max(0, q.ai)) / (1 + i * 1.6); }); } // la Pascaline
  },
}), 'Noir de Port-Royal #33303A | Bleu d’Auvergne #46618E | Lie-de-vin #7A3444 cheveux=#2A1E1A', {
  f: 220, v: 'eaeo', vit: 1, d: (x) => devant(x, 0.24, 0.66, 0.3, -1), g: 'pend', repos: REPOS.zen(), pense: PENSE.ciel('g'), repondu: ATTEND.siffle('g'), joie: JOIE.applaudit('etoile'), peine: PEINE.larmes(), bis: TIC.hausse(), salut: SALUT.reverence('g'),
  tic: geste(2.8, (e, p, x, k, s) => { p.g = va(p.g, devant(x, 0.04 - 0.2 * k + 0.03 * S(s * 9), 0.76, 0.5, -1), e); p.ai = e; p.tx = 0.18 * e; p.gy = -0.8; p.yeux = 'mi'; p.bouche = 'repos'; chaque(x, s, 0.36, () => x.dire('clic')); x.une('f', k > 0.8, () => x.dire('eclat')); }), // un cran, deux crans, et la retenue passe toute seule
});

// ================= Al-Khwârizmî : l'algèbre, l'astrolabe, et son nom devenu « algorithme » (Bagdad, vers 820) =================
fiche('khwarizmi', (v) => ({
  peau: '#C99468', corpulence: 'moyenne', taille: 2.6, coupe: 'turban', cheveux: v.turban || '#F6EEDC', sourcil: '#2A1E1A', poil: v.barbe || '#3A2A24', pilosite: 'longue', regard: 'amande', iris: 'brun', sourcils: 'epais', nez: 'long', rides: true, bouche: { l: 0.28 }, vetements: [['robe', { c: v.c, c2: OR, long: 0.72, evase: 0.2, plis: 9, manche: 0.95, col: -0.02, m: 'laine' }]],
  plus(p) {
    cuir(p, '#8A5A32'); const h = p.C.H, g0 = drape(p, p.gC, { profil: [[h * 0.92, p.C.A * 0.7], [h * 0.8, p.C.A + 0.07], [h * 0.3, p.C.A + 0.14], [h * 0.2 - 0.5, p.C.A + 0.22]], ouvre: (t) => 0.3 + 0.35 * t, c: v.manteau || '#7A3444', c2: OR, plis: 7, creux: 0.025, mat: 'velours', ourle: 0.02, cOurle: OR }); p.ballant(g0, { raideur: 70, amorti: 4, force: 0.25 });
    const g = prise(p, 0, 0.16, 0.08); g.add(p.piece(geo.tore(0.1), OR, { p: [0, 0.27, 0], s: 0.045 }, 'metal'), p.piece(geo.cyl(1, 1, 40), '#D9A83E', { p: [0, 0.06, 0], r: [PI / 2, 0, 0], s: [0.18, 0.03, 0.18] }, 'metal')); disque(p, g, 0.176, (q, W) => { q.fillStyle = p.teinte('#D9A83E'); q.fillRect(0, 0, W, W); q.strokeStyle = '#7A5418'; q.lineWidth = 5; for (const r of [0.47, 0.38, 0.2]) { q.beginPath(); q.arc(W / 2, W / 2, W * r, 0, 7); q.stroke(); } q.lineWidth = 3; for (let i = 0; i < 36; i++) { const a = (i / 36) * TAU; q.beginPath(); q.moveTo(W / 2 + C(a) * W * 0.38, W / 2 + S(a) * W * 0.38); q.lineTo(W / 2 + C(a) * W * 0.47, W / 2 + S(a) * W * 0.47); q.stroke(); } q.beginPath(); q.arc(W * 0.5, W * 0.62, W * 0.26, 0, 7); q.stroke(); q.beginPath(); q.arc(W * 0.5, W * 0.76, W * 0.3, 3.5, 5.9); q.stroke(); }, { p: [0, 0.06, 0.018] }); const R = p.groupe(g, 0, 0.06, 0.03); R.add(p.piece(geo.boite(0.1), '#8A5A1E', { s: [0.33, 0.022, 0.012] }, 'metal'), p.piece(geo.boule(10), '#F6E6B0', { s: 0.022 }, 'metal')); p.anime((t, dt, q) => { R.rotation.z = 0.5 * S(t * 0.5) + max(0, q.ai) * S(t * 3); });
    livre(p, ['الجبر'], v.livre || '#2F5A6E', { t: 90, w: 0.24, h: 0.32, ep: 0.08, police: SERIF, g: enMainG(p, 0, 0.12, 0.1) });
  },
}), 'Bleu de Bagdad #3E6E8E | Safran #D9983A manteau=#3E5A4A turban=#FFFFFF | Émeraude #3E8A6A manteau=#5A3A5E barbe=#D8D3CC', {
  f: 130, v: 'aoae', vit: 0.85, d: 'porte', g: (x) => devant(x, 0.4, 0.62, 0.2, -1), repos: REPOS.zen(), pense: PENSE.ciel('g'), repondu: ATTEND.bras(0), joie: JOIE.brandit('etoile', 'eclat'), peine: PEINE.epaules(), bis: TIC.barbe('g'), salut: SALUT.reverence('g'),
  tic: geste(3, (e, p, x, k) => { p.d = va(p.d, vise(x, 0.24, x.c.pivot + x.T.H * 0.52, 0.72, -1), e); p.tx = -0.16 * e; p.gx = 0.6; p.gy = 0.6; p.ai = e; p.yeux = 'malin'; p.tz = -0.08 * e; x.une('e', k > 0.45, () => { x.dire('eclat'); x.emettre('etoile', 4, { y: x.hauteur + 0.1, large: 0.6 }); }); }), // il mesure la hauteur d'une étoile
});

// ================= Grace Hopper : contre-amirale, un fil d'une nanoseconde à la main, un papillon de nuit scotché au cahier =================
fiche('hopper', (v) => ({
  peau: '#F4D2BE', corpulence: 'menue', taille: 2.1, coupe: crop, cheveux: '#E4E1E4', regard: 'etires', iris: 'bleu', sourcils: 'fins', nez: 'pointu', rides: true, chapeau: true, bouche: { l: 0.32, style: 'sourire' }, vetements: [['jupe', { c: v.c, long: 0.32, evase: 0.06, plis: 5 }], ['chemise', { c: '#FFFFFF', cravate: '#1B1924' }], ['veste', { c: v.c, c2: v.c, c3: OR }]],
  plus(p) {
    cuir(p); besicles(p, '#3A3440', { f: 'rect', k: 1.12, ep: 0.17 }); const K = ['#C8424A', '#F2C24A', '#3E7A5A', '#4FA0E0', '#FFFFFF', '#E87A3A']; for (let i = 0; i < 9; i++) p.corps.add(p.piece(geo.boite(0.1), K[(i * 2) % 6], { p: surHabit(p, -0.24 + (i % 3) * 0.058, 0.68 + floor(i / 3) * 0.05, 0.055), r: [0, -0.35, 0], s: [0.052, 0.03, 0.012], ombre: false })); // les barrettes
    p.bras.forEach((b) => { for (let i = 0; i < 2; i++) b.os[2]?.add(p.piece(geo.tore(0.1), OR, { p: [0, -0.0 + i * 0.045, 0], r: [PI / 2, 0, 0], s: [p.c.bras.r * 1.32, p.c.bras.r * 1.32, 0.12] }, 'metal')); });
    if (!p.f.tete) { const o = coiffe(p, { souple: 130, incl: -0.04 }), V = coupole({ ...o, m: 3 }, o.A * 0.46, 0.01); o.g.add(p.piece(V.dessus(), '#FFFFFF', {}, 'tissu'), p.piece(bord(o, o.A * 0.26, { ep: 0.05, onde: (a, t) => 0.13 * t * abs(S(a)) }), v.c, {}, 'tissu'), p.piece(ourlet(o, 0.05, 0.01, 1.5), v.c, { p: [0, 0.05, 0] }), p.piece(relief(etoile(5), 0.2, 0.06), OR, { p: [0, 0.14, o.B * 1.0], s: 0.075 }, 'metal')); }
    const g = prise(p, 0, 0.14, 0.05); g.add(p.piece(fuseau([[0, -0.2, 0], [0.012, 0, 0.004], [-0.008, 0.2, 0], [0.006, 0.36, 0]], 0.013, 0.013, { seg: 20 }), v.fil || '#E8384F', {}, 'vernis')); // trente centimètres de fil : une nanoseconde
    const m = enMainG(p, 0, 0.12, 0.1); m.add(p.piece(geo.boite(0.04), '#FFFBEF', { s: [0.26, 0.32, 0.03] })); image(p, m, 0.25, 0.31, (q, W, Q) => { fond('#FFFBEF')(q, W, Q); q.strokeStyle = '#B9CBE8'; q.lineWidth = 3; for (let i = 1; i < 9; i++) { q.beginPath(); q.moveTo(0, (i * Q) / 9); q.lineTo(W, (i * Q) / 9); q.stroke(); } texte(q, '1947', W * 0.28, Q * 0.13, 40, NUIT, { police: SERIF }); q.fillStyle = '#7A6248'; cotes((s) => { q.beginPath(); q.ellipse(W * (0.5 + s * 0.15), Q * 0.55, W * 0.17, Q * 0.1, s * -0.5, 0, 7); q.fill(); }); q.fillStyle = '#4A3828'; q.beginPath(); q.ellipse(W * 0.5, Q * 0.56, W * 0.045, Q * 0.13, 0, 0, 7); q.fill(); q.fillStyle = 'rgba(255,233,150,.55)'; q.fillRect(W * 0.12, Q * 0.5, W * 0.76, Q * 0.11); }, { p: [0, 0, 0.018] }); // le premier « bug »
  },
}), 'Bleu marine #232C4E | Blanc d’été #F4F4F0 fil=#3E7FC0 | Kaki de service #A8946A fil=#F2C24A', {
  f: 210, w: 'sawtooth', v: 'aeoa', vit: 1.1, d: 'porte', g: (x) => devant(x, 0.36, 0.64, 0.22, -1), repos: REPOS.raide(), pense: PENSE.tempe('g'), repondu: ATTEND.bras(), joie: JOIE.poing('g'), peine: PEINE.front('g'), tic: TIC.objet('clic', 'eclat', 2.6),
  bis: geste(2.6, (e, p, x, k) => { p.g = va(p.g, devant(x, 0.12, 0.96, 0.52, -1), e); p.tx = 0.14 * e; p.gy = -0.6; p.o = 1.25; p.yeux = 'ouvert'; p.bouche = k > 0.4 ? 'rire' : 'oh'; x.une('b', k > 0.35, () => { x.dire('oh'); x.emettre('mouche', 3, { y: x.hauteur * 0.8, z: 0.5, large: 0.3 }); }); }), // elle a trouvé la petite bête
  salut: geste(2, (e, p, x, k) => { p.g = va(p.g, vise(x, x.w * 0.66, x.c.pivot + x.T.H * 0.7, 0.5, -1.1), e); p.yeux = k > 0.6 ? 'joie' : 'ouvert'; p.tx = -0.08 * e; x.une('c', k > 0.2, () => x.dire('cri', 'appel')); }),
});

// ================= John von Neumann : toujours en costume, même à dos d'âne ; la mémoire et le programme dans la même boîte =================
fiche('neumann', (v) => ({
  peau: '#F3CBB2', corpulence: 'ronde', taille: 2.6, coupe: hautFront, cheveux: '#2E2624', regard: 'ronds', iris: 'brun', sourcils: 'epais', nez: 'rond', bouche: { l: 0.4, style: 'sourire' }, vetements: COSTUME(v.c, { gilet: true, cravate: v.cravate || '#8E3A4A' }),
  plus(p) {
    cuir(p); bouleA(p, p.corps, '#FFFFFF', surHabit(p, -0.19, 0.72, 0.06), [0.05, 0.022, 0.014]); ardoise(p, (q, W, Q) => { fond('#FFFBEF')(q, W, Q); const B = (s, x, y, w, h, c) => { q.fillStyle = c; q.beginPath(); q.roundRect(W * x, Q * y, W * w, Q * h, 10); q.fill(); texte(q, s, W * (x + w / 2), Q * (y + h / 2), 27, '#FFFFFF', { l: W * w * 0.9 }); }; B('CONTRÔLE', 0.06, 0.1, 0.4, 0.26, '#3E5A8E'); B('CALCUL', 0.54, 0.1, 0.4, 0.26, '#C8503E'); B('MÉMOIRE', 0.2, 0.62, 0.6, 0.28, '#3E8A5A'); q.strokeStyle = NUIT; q.lineWidth = 6; for (const x of [0.27, 0.73]) { q.beginPath(); q.moveTo(W * x, Q * 0.37); q.lineTo(W * x, Q * 0.6); q.stroke(); } }, { cadre: '#4A3A3E' });
  },
}), 'Rayé gris #5A5E70 | Rayé marine #33446A cravate=#D9A53A | Rayé brun #6A5046 cravate=#3E7A6A', {
  f: 135, w: 'sawtooth', v: 'oaeo', vit: 1.25, d: 'porte', repos: REPOS.calme(1.2, 1.8), pense: PENSE.tempe('g'), repondu: ATTEND.danse(4.6), joie: JOIE.danse(5.6, 'confetti'), peine: PEINE.epaules(), tic: TIC.tempe('g', 1.8), bis: TIC.compte('g', 2), salut: SALUT.doigts('g'),
});

// ================= Konrad Zuse : le premier ordinateur programmable, monté dans le salon de ses parents =================
fiche('zuse', (v) => ({
  peau: '#F2CBB2', corpulence: 'moyenne', taille: 2.8, coupe: 'raie', cheveux: v.cheveux || '#6A5648', regard: 'amande', iris: 'bleu', sourcils: 'epais', nez: 'long', rides: true, bouche: { l: 0.34, style: 'sourire' }, vetements: [['pantalon', { c: '#4E4A54' }], ['chemise', { c: '#FFFFFF', cravate: v.cravate || '#3E5A8E' }], ['blouse', { c: v.c }]],
  plus(p) {
    cuir(p, '#4A3426'); const g = prise(p, 0, 0.18, 0.06); g.rotation.y = -0.12; panneau(p, g, 0.36, 0.3, (q, W, Q) => { fond('#4E5A54')(q, W, Q); for (let i = 0; i < 40; i++) { q.fillStyle = (i * 7) % 5 < 2 ? '#FFD25E' : '#2A322E'; q.beginPath(); q.arc(W * (0.1 + (i % 8) * 0.115), Q * (0.16 + floor(i / 8) * 0.17), 9, 0, 7); q.fill(); } }, { cadre: '#8A8E86', mat: 'metal', ep: 0.09 });
    const F = p.groupe(g, 0, 0.24, 0.04); F.add(p.piece(geo.cyl(1, 1, 20), '#2E2A33', { p: [-0.13, 0, 0], r: [PI / 2, 0, 0], s: [0.075, 0.04, 0.075] }, 'vernis'), p.piece(geo.cyl(1, 1, 20), '#2E2A33', { p: [0.13, 0, 0], r: [PI / 2, 0, 0], s: [0.055, 0.04, 0.055] }, 'vernis')); image(p, F, 0.26, 0.05, (q, W, Q) => { fond('#5A4438')(q, W, Q); q.fillStyle = '#F6E7C8'; for (let i = 0; i < 18; i++) if ((i * 5) % 4) q.fillRect(W * (0.02 + i * 0.055), Q * 0.3, W * 0.024, Q * 0.4); }, { p: [0, 0.055, 0.022] }); // le film perforé
  },
}), 'Blouse grise #A9AEB8 | Blouse sable #D0BE98 cravate=#8E3A4A | Blouse bleue #6E8EB0 cravate=#D9A53A cheveux=#C9C4C2', {
  f: 140, v: 'uoea', vit: 0.95, d: 'porte', repos: REPOS.calme(1, 1), pense: PENSE.menton('g'), repondu: ATTEND.siffle('g'), joie: JOIE.robot(), peine: PEINE.front('g'), tic: TIC.objet('clic', 'eclair'), bis: TIC.signe('g', 2.6), salut: SALUT.main('g'),
});

// ================= Hedy Lamarr : une affiche de cinéma, et un brevet de saut de fréquence (1942) =================
fiche('lamarr', (v) => ({
  peau: '#F9DDCF', corpulence: 'sablier', taille: 2.8, coupe: crans, cheveux: '#231A1E', regard: 'amande', iris: 'vert', cils: 'longs', fard: 'fume', liner: true, sourcils: 'arques', levres: '#B8203A', nez: 'petit', signe: 'grain', bouche: { l: 0.28 }, vetements: [['robe', { c: v.c, c2: v.c2 || '#F2D27A', long: 0.78, evase: 0.22, plis: 9, manche: 0.95, col: -0.04, m: 'velours' }]],
  plus(p) {
    escarpins(p, v.c2 || '#F2D27A'); cotes((s) => p.tete.add(p.piece(relief(etoile(5), 0.25, 0.08), '#FFFFFF', { p: [s * (p.T.a(p.fy(0.36)) + 0.035), p.fy(0.24), 0.08], s: 0.045, r: [0, s * 0.5, 0] }, 'metal')));
    const g = prise(p, 0, 0.2, 0.07); g.rotation.y = -0.1; panneau(p, g, 0.42, 0.28, (q, W, Q) => { fond('#1D2A4A')(q, W, Q); q.strokeStyle = '#33467A'; q.lineWidth = 2; for (let i = 1; i < 8; i++) { q.beginPath(); q.moveTo(0, (i * Q) / 8); q.lineTo(W, (i * Q) / 8); q.stroke(); } const N = [5, 2, 6, 1, 4, 7, 3, 5, 1, 6]; N.forEach((n, i) => { q.fillStyle = ['#FFC233', '#F59AC0', '#7FD8FF'][i % 3]; q.fillRect(W * (0.03 + i * 0.097), Q * ((n - 0.4) / 8), W * 0.08, Q * 0.1); }); }, { cadre: '#C9A860', mat: 'metal' }); const a = p.groupe(g, 0.2, 0.17, 0); a.add(p.piece(geo.cyl(1, 1, 8), '#C9CED8', { p: [0, 0.1, 0], s: [0.01, 0.24, 0.01] }, 'metal')); luit(p, a, geo.boule(10), '#FF6B7A', { p: [0, 0.23, 0], s: 0.026 }); // la fréquence saute de touche en touche
  },
}), 'Bleu nuit #2E3560 | Rouge avant-première #A8263A c2=#F4E6D2 | Émeraude #2F6E5A c2=#E8DCC0', {
  f: 230, v: 'eaoa', vit: 0.85, d: 'porte', repos: REPOS.digne(), pense: PENSE.ciel('g'), repondu: ATTEND.fier(), joie: JOIE.tourne('etoile', 1), peine: PEINE.epaules(), bis: TIC.cheveux('g'), salut: SALUT.bisou('g'),
  tic: geste(3, (e, p, x, k, s) => { const q = floor(s * 3); p.d = va(p.d, devant(x, 0.34, 0.92, 0.46, -0.9), e); p.g = va(p.g, vise(x, 0.4 - 0.12 * (q % 4), x.c.pivot + 0.05 + 0.13 * ((q * 3) % 4), 0.62, -0.7), e); p.yeux = 'malin'; p.gx = -0.4 + 0.3 * (q % 4); chaque(x, s, 0.33, (n) => { x.dire('bip', (n * 3) % 5); x.emettre('note', 1, { x: -0.3 + 0.1 * (n % 5), y: x.hauteur * 0.8, z: 0.4, large: 0.1 }); }); }),
});

// ================= Joan Clarke : la meilleure cryptanalyste de la baraque huit =================
fiche('clarke', (v) => ({
  peau: '#F6D8C6', corpulence: 'menue', taille: 2.2, coupe: crop, cheveux: v.cheveux || '#6A4632', regard: 'grands', iris: 'bleu', cils: 'naturels', sourcils: 'naturels', nez: 'long', levres: '#C8707A', bouche: { l: 0.3, style: 'sourire' }, vetements: [['jupe', { c: '#5E5648', long: 0.32, evase: 0.14, plis: 9 }], ['chemise', { c: '#FFFDF4' }], ['cardigan', { c: v.c, c2: eclat(v.c, 0.8) }]],
  plus(p) {
    cuir(p, '#6A4630'); besicles(p, '#5A4036', { k: 1.14, ep: 0.15 }); const g = prise(p, 0, 0.02, 0.1), B = p.groupe(g); B.rotation.set(0.3, -0.12, 0); B.add(p.piece(geo.boite(0.08), '#7A5230', { s: [0.4, 0.13, 0.32] }, 'cuir'), p.piece(geo.boite(0.06), '#23222A', { p: [0, 0.055, 0], s: [0.36, 0.04, 0.28] }, 'metal')); for (let r = 0; r < 3; r++) for (let i = 0; i < 8 - (r % 2); i++) B.add(p.piece(geo.cyl(1, 1, 10), '#E9E2CC', { p: [-0.145 + i * 0.041 + (r % 2) * 0.02, 0.085, 0.02 + r * 0.043], s: [0.015, 0.016, 0.015], ombre: false }, 'vernis')); for (let i = 0; i < 3; i++) { const W = p.groupe(B, -0.07 + i * 0.07, 0.085, -0.08); W.add(p.piece(geo.cyl(1, 1, 14), '#B9BECC', { r: [0, 0, PI / 2], s: [0.05, 0.03, 0.05] }, 'metal')); p.anime((t, dt, q) => { W.rotation.x += dt * (0.3 + 5 * max(0, q.ai)) / (1 + i * 1.8); }); } const L = luit(p, B, geo.boule(8), '#FFE27A', { p: [0.1, 0.09, -0.02], s: 0.016 }); p.anime((t, dt, q) => { L.position.x = -0.12 + 0.04 * (floor(t * (1 + 4 * max(0, q.ai))) * 3 % 7); }); // la machine à rotors
  },
}), 'Cardigan vert bouteille #4E7058 | Cardigan bordeaux #7A3A4A cheveux=#3A2A24 | Cardigan bleu brume #7A92B0 cheveux=#A8703E', {
  f: 270, v: 'eieo', vit: 1, d: (x) => devant(x, 0.26, 0.62, 0.32, -1), repos: REPOS.timide(), pense: PENSE.tempe('g'), repondu: ATTEND.siffle('g'), joie: JOIE.applaudit('etoile'), peine: PEINE.front('g'), bis: TIC.lunettes('g'), salut: SALUT.main('g'),
  tic: geste(3, (e, p, x, k, s) => { p.g = va(p.g, devant(x, 0.04 + 0.06 * S(s * 11), 0.72, 0.5, -1), e); p.ai = e; p.tx = 0.16 * e; p.gy = -0.8; p.yeux = k > 0.78 ? 'joie' : 'mi'; p.bouche = k > 0.78 ? 'oh' : 'plat'; chaque(x, s, 0.3, () => x.dire('tapote')); x.une('t', k > 0.78, () => { x.dire('oh'); x.emettre('hop', 1, { y: x.hauteur + 0.1, large: 0.1 }); }); }), // le message se décode
});

// ================= Kathleen Antonelli : l'ENIAC, trente tonnes, et pas de mode d'emploi =================
const CABLES = ['#E8384F', '#FFC233', '#4FA0E0', '#6FC86A', '#F59AC0', '#FFFFFF'];
fiche('antonelli', (v) => ({
  peau: '#F6D4C0', corpulence: 'moyenne', taille: 2.3, coupe: crans, cheveux: v.cheveux || '#5A3626', regard: 'grands', iris: 'noisette', cils: 'longs', sourcils: 'arques', nez: 'petit', levres: '#C83A4A', bouche: { l: 0.34, style: 'sourire' }, vetements: [['jupe', { c: v.jupe || '#46506E', long: 0.32, evase: 0.12, plis: 8 }], ['chemise', { c: v.c, manche: 0.5, motif: 'pois', c2: '#FFFFFF' }]],
  plus(p) {
    cuir(p, '#5A3626'); const y = p.C.H * 0.8; for (let i = 0; i < 3; i++) { const c = CABLES[i], A = 0.36 + i * 0.045; p.gC.add(p.piece(fuseau([[-0.24, y + 0.05, 0.05], [-0.23 + i * 0.02, y - 0.16, p.C.z(0.18, y - 0.16) + 0.07], [0.0, y - A - 0.06, p.C.z(0, y - A) + 0.1], [0.23 - i * 0.02, y - 0.16, p.C.z(0.18, y - 0.16) + 0.07], [0.24, y + 0.05, 0.05]], 0.02, 0.02, { seg: 40, cotes: 8 }), c, {}, 'vernis')); } // les câbles autour du cou
    const g = prise(p, 0, 0.14, 0.07); g.rotation.y = -0.12; panneau(p, g, 0.34, 0.36, (q, W, Q) => { fond('#2B2F3A')(q, W, Q); for (let i = 0; i < 25; i++) { q.fillStyle = '#B9BECC'; q.beginPath(); q.arc(W * (0.16 + (i % 5) * 0.17), Q * (0.14 + floor(i / 5) * 0.18), 14, 0, 7); q.fill(); q.fillStyle = '#14161C'; q.beginPath(); q.arc(W * (0.16 + (i % 5) * 0.17), Q * (0.14 + floor(i / 5) * 0.18), 7, 0, 7); q.fill(); } }, { cadre: '#4A5060', mat: 'metal', ep: 0.07 }); for (let i = 0; i < 4; i++) g.add(p.piece(fuseau([[-0.1 + i * 0.06, 0.12 - i * 0.05, 0.05], [-0.06 + i * 0.05, 0.02 - i * 0.04, 0.14], [0.1 - i * 0.05, -0.1, 0.05]], 0.011, 0.011, { seg: 14, cotes: 6 }), CABLES[i], {}, 'vernis'));
  },
}), 'Pois rouges #C8424A | Pois bleus #4E78B0 jupe=#5A4A46 | Pois verts #5E8E6A jupe=#33344A cheveux=#2E211E', {
  f: 260, v: 'aeia', vit: 1.15, d: 'porte', repos: REPOS.presse(3.4), pense: PENSE.doigt('g'), repondu: ATTEND.fier(), joie: JOIE.saute('eclair'), peine: PEINE.colere('grommelle'), bis: TIC.signe('g'), salut: SALUT.main('g'),
  tic: geste(2.8, (e, p, x, k, s) => { const q = floor(s * 2.4) % 3; p.g = va(p.g, devant(x, 0.02 - 0.1 * q, 0.7 + 0.18 * (q % 2), 0.54, -0.9), e); p.d = va(p.d, devant(x, 0.32, 0.78, 0.44, -0.9), e); p.tx = 0.1 * e; p.gx = 0.5; p.gy = -0.4; p.yeux = 'mi'; p.bouche = 'plat'; chaque(x, s, 0.42, () => { x.dire('clic'); x.emettre('eclat', 1, { x: 0.3, y: x.hauteur * 0.6, z: 0.5, large: 0.2 }); }); }), // elle rebranche tout, câble par câble
});

// ================= Betty Holberton : le point d'arrêt, le tri, et le clavier numérique =================
fiche('holberton', (v) => ({
  peau: '#F5D2BC', corpulence: 'moyenne', taille: 2.2, coupe: gonfle, cheveux: v.cheveux || '#A8703E', regard: 'amande', iris: 'bleu', cils: 'naturels', sourcils: 'fins', nez: 'rond', signe: 'rousseur', levres: '#C85A5E', bouche: { l: 0.34, style: 'sourire' }, vetements: [['robe', { c: v.c, c2: '#FFFDF4', long: 0.34, evase: 0.22, plis: 10, manche: 0.4 }]],
  plus(p) {
    cuir(p, '#4A3A46'); const g = prise(p, 0, 0.26, 0.06), h8 = tour(8, (k) => [C(k * TAU + PI / 8), S(k * TAU + PI / 8)]); g.add(p.piece(geo.cyl(1, 1, 10), '#E9E9EE', { p: [0, -0.2, 0], s: [0.018, 0.34, 0.018] }), p.piece(relief(forme(h8), 0.16, 0.05), '#FFFFFF', { s: 0.185 }, 'vernis'), p.piece(relief(forme(h8), 0.18, 0.05), '#D3263A', { p: [0, 0, 0.004], s: 0.168 }, 'vernis')); image(p, g, 0.25, 0.1, (q, W, Q) => { fond(p.teinte('#D3263A'))(q, W, Q); texte(q, 'STOP', W / 2, Q * 0.56, 96, '#FFFFFF', { l: W * 0.94 }); }, { p: [0, 0, 0.032] }); // le point d'arrêt
    const m = enMainG(p, 0, 0.1, 0.1); m.add(p.piece(geo.boite(0.12), '#8E96AC', { s: [0.2, 0.25, 0.04] }, 'vernis')); for (let i = 0; i < 12; i++) m.add(p.piece(geo.boite(0.2), i === 11 ? '#E8705A' : '#FFFDF4', { p: [-0.056 + (i % 3) * 0.056, 0.08 - floor(i / 3) * 0.054, 0.024], s: [0.044, 0.042, 0.022], ombre: false }, 'vernis')); // le pavé numérique
  },
}), 'Robe turquoise #4FA0A0 | Robe moutarde #D9A03A cheveux=#6A4430 | Robe lilas #9A86C8 cheveux=#3A2A26', {
  f: 250, v: 'oaea', vit: 1.05, d: 'porte', g: (x) => devant(x, 0.38, 0.62, 0.22, -1), repos: REPOS.calme(1.2, 1.5), pense: PENSE.tempe('g'), repondu: ATTEND.bras(), joie: JOIE.saute('confetti'), peine: PEINE.epaules(), bis: TIC.tape(2.6), salut: SALUT.main('g'),
  tic: geste(2.4, (e, p, x, k) => { p.d = va(p.d, devant(x, 0.24, 1.05, 0.66, -0.5), e); p.tx = -0.06 * e; p.pz = 0.08 * e; p.yeux = k > 0.3 ? 'fache' : 'ouvert'; p.bouche = k > 0.3 && k < 0.6 ? 'oh' : 'plat'; p.sy = 1; x.une('s', k > 0.3, () => { x.dire('mood_sifflet'); x.emettre('hop', 2, { y: x.hauteur + 0.1, large: 0.2 }); }); }), // stop ! on regarde ce qui se passe
});

// ================= Edsger Dijkstra : le plus court chemin, trouvé en vingt minutes à une terrasse d'Amsterdam =================
fiche('dijkstra', (v) => ({
  peau: '#F1CBB2', corpulence: 'moyenne', taille: 2.9, coupe: 'degarni', cheveux: v.cheveux || '#A8A09A', pilosite: 'courte', regard: 'amande', iris: 'bleu', sourcils: 'epais', nez: 'long', rides: true, bouche: { l: 0.28 }, vetements: [['pantalon', { c: '#7A6A52' }], ['chemise', { c: v.c }], ['cardigan', { c: v.gilet || '#7A5A46', c2: eclat(v.gilet || '#7A5A46', 0.8) }]],
  plus(p) {
    cuir(p, '#6A4A30'); besicles(p, '#33262A', { f: 'rect', k: 1.16, ep: 0.2 }); papiers(p, (q, W, Q) => { fond('#FFFDF4')(q, W, Q); const P = [[0.14, 0.2], [0.5, 0.14], [0.84, 0.26], [0.2, 0.52], [0.56, 0.46], [0.86, 0.6], [0.3, 0.84], [0.72, 0.88]], L = [[0, 1], [1, 2], [0, 3], [1, 4], [3, 4], [4, 5], [2, 5], [3, 6], [6, 7], [5, 7], [4, 7]], K = ['0-3', '3-4', '4-7']; for (const [a, b] of L) { const k = K.includes(a + '-' + b); q.strokeStyle = k ? '#D3263A' : '#9AA2B4'; q.lineWidth = k ? 14 : 5; q.beginPath(); q.moveTo(W * P[a][0], Q * P[a][1]); q.lineTo(W * P[b][0], Q * P[b][1]); q.stroke(); } P.forEach(([x, y], i) => { q.fillStyle = i === 0 || i === 7 ? '#D3263A' : '#3E5A8E'; q.beginPath(); q.arc(W * x, Q * y, 17, 0, 7); q.fill(); }); }, { w: 0.36, h: 0.36 }); const m = p.groupe(mainG(p, 0, 0, 0.08)); droit(p, m, [0.3, 0, -0.4]); m.add(p.piece(geo.cyl(0.9, 1, 12), '#23222B', { p: [0, 0.06, 0], s: [0.02, 0.24, 0.02] }, 'vernis'), p.piece(geo.cone(10), OR, { p: [0, -0.09, 0], r: [PI, 0, 0], s: [0.016, 0.08, 0.01] }, 'metal'), p.piece(geo.cyl(1, 1, 12), OR, { p: [0, 0.03, 0], s: [0.022, 0.014, 0.022] }, 'metal')); // tout au stylo à plume
  },
}), 'Gilet brun #EDE6D2 | Gilet vert #F4F0E4 gilet=#5A7250 | Gilet bleu #E4ECF4 gilet=#4E648E cheveux=#5E4A3C', {
  f: 130, v: 'aeuo', vit: 0.85, d: 'porte', g: (x) => devant(x, 0.34, 0.6, 0.24, -1), repos: REPOS.digne(), pense: PENSE.marche(0.9), repondu: ATTEND.bras(), joie: JOIE.poing('g'), peine: PEINE.front('g', 'grommelle'), tic: TIC.signe('g', 2.8), bis: TIC.lunettes('g'), salut: SALUT.main('g', 1.8),
});

// ================= Sœur Mary Kenneth Keller : première docteure en informatique des États-Unis (1965), et le BASIC pour tout le monde =================
fiche('keller', (v) => ({
  peau: '#F5D4C2', corpulence: 'moyenne', taille: 2.2, coupe: 'rase', cheveux: '#5A463A', regard: 'amande', iris: 'bleu', sourcils: 'fins', nez: 'rond', rides: true, chapeau: true, joues: '#F09A9A', bouche: { l: 0.36, style: 'sourire' }, vetements: [['robe', { c: v.c, c2: v.c, long: 0.72, evase: 0.24, plis: 11, manche: 0.95, col: 0, m: 'laine' }]],
  plus(p) {
    cuir(p); const V = p.T, h = p.C.H, c = v.voile || v.c, y = (u, a, b) => V.H * (a - b * doux((abs(u - 0.5) - 0.15) / 0.17));
    p.tete.add(p.piece(V.peau((u) => y(u, 0.83, 0.86), V.H * 0.99, 0.065, { nu: 60, nv: 14 }), '#FFFFFF', {}, 'tissu'), p.piece(V.peau((u) => y(u, 0.9, 0.93), V.H * 0.999, 0.1, { nu: 60, nv: 14 }), c, {}, 'tissu')); const L = drape(p, p.tete, { profil: [[V.H * 0.7, V.A + 0.1, V.A * V.D + 0.08], [V.H * 0.3, V.A + 0.12, V.A * V.D + 0.12], [-0.2, V.A + 0.06, V.A * V.D + 0.12]], ouvre: () => 1.35, c, plis: 6, creux: 0.02 }); p.ballant(L, { raideur: 60, amorti: 4, force: 0.25 });
    p.gC.add(p.piece(p.C.anneau(h * 0.92, 0.075, 0.03), '#FFFFFF', {}, 'tissu')); p.gC.add(p.piece(geo.boite(0.1), OR, { p: [0, h * 0.66, p.C.z(0, h * 0.66) + 0.05], s: [0.022, 0.12, 0.016] }, 'metal'), p.piece(geo.boite(0.1), OR, { p: [0, h * 0.68, p.C.z(0, h * 0.66) + 0.05], s: [0.075, 0.022, 0.016] }, 'metal'));
    livre(p, ['10 PRINT', '20 GOTO 10'], '#1D3A2E', { dessin: (q, W, Q) => { fond('#F6F1E2')(q, W, Q); q.fillStyle = p.teinte(v.livre || '#C8503E'); q.fillRect(0, 0, W, Q * 0.3); texte(q, 'BASIC', W / 2, Q * 0.16, 62, '#FFFFFF', { l: W * 0.86 }); ['10 PRINT', '"BONJOUR"', '20 GOTO 10'].forEach((s, i) => texte(q, s, W * 0.1, Q * (0.44 + i * 0.17), 34, NUIT, { police: MONO, a: 'left', l: W * 0.84 })); } });
  },
}), 'Habit noir #2C2A36 | Habit bleu #4A6490 livre=#D9A53A | Habit gris perle #8E93A2 voile=#5E6474 livre=#3E8A6A', {
  f: 280, v: 'eaeo', vit: 0.95, d: 'porte', repos: REPOS.zen(), pense: PENSE.ciel('g'), repondu: ATTEND.siffle('g'), joie: JOIE.applaudit('etoile'), peine: PEINE.epaules(), bis: TIC.tape(2.8), salut: SALUT.main('g'),
  tic: geste(3, (e, p, x, k, s) => { const q = floor(s * 1.6) % 2; p.g = va(p.g, devant(x, q ? 0.5 : 0.1, 0.9, 0.5, -0.8), e); p.ty = (q ? 0.2 : -0.2) * e; p.bouche = 'parle'; p.yeux = 'joie'; chaque(x, s, 0.62, (n) => x.dire('bip', n % 2)); }), // ligne 10, ligne 20, ligne 10, ligne 20…
});

poli(CARACTERES);
