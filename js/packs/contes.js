// Pack « Contes d'enfance » : vingt-sept figures des contes de Perrault, Grimm, Andersen, Collodi, Barrie et des Mille et Une Nuits,
// dessinées d'après les textes du domaine public. Aucun costume, aucune couleur n'est repris d'un film d'animation.
import { THREE, geo, fuseau, relief, forme, eclat, cloche, va, bat, saut, tour, vise, H, hanche, devant, bouche, joue, enLair, luit, surHabit, coupe, tenir, souliers, escarpins, poli, chaque, pas, PENSE, ATTEND, PEINE, SALUT, image, plaque, ruban, parts, verre, boudin, droit, mainG, R, lunettes, ROND, etoile, coeur, registre, jeu, REPOS, JOIE, TIC, geste, prise, bete, livre, besicles, cylindre, boiteA, bouleA, cuir, cotes, OR, NUIT, epais, criniere, plaine, texte, fond, torse, doux } from './vedettes.js';
import { drape, enfiler, coiffe, coupole, bord, ourlet, pointue, oreilles, truffe } from './horreur.js';
import { CORPS as B1, bec, queue, bosse } from '../avatar/corps.js';
import { CORPS2 as B2 } from '../avatar/corps2.js';
import { noeud } from './alice.js';

const { sin: S, cos: C, PI, abs, max, min, floor } = Math, TAU = PI * 2;
export const { CORPS, ROBES, CARACTERES, fiche } = registre();
// Une bête du jeu, habillée : la base, puis ce qu'on lui ajoute
// Un capuchon : il fait le tour de la tête et laisse le visage libre ; c2 : la doublure ; pointe : jusqu'où il se tire
function capuchon(p, c, c2, { off = 0.11, h = 0.86, pointe = 0.3, mat = 'velours', bas = -0.02 } = {}) {
  const V = p.T, y = (u) => V.H * (bas + (h - bas) * doux((0.32 - abs(u - 0.5)) / 0.17)), o = (u, t) => off + 0.05 * (1 - t) * doux((abs(u - 0.5) - 0.2) / 0.2);
  p.tete.add(p.piece(V.peau(y, V.H * 0.999, o, { nu: 72, nv: 20 }), c, {}, mat), p.piece(V.peau(y, V.H * 0.96, (u, t) => o(u, t) - 0.022, { nu: 72, nv: 14 }), c2, {}, mat));
  const n = 40, L = tour(n + 1, (_, i) => { const u = 0.16 + (0.68 * i) / n, q = V.P(u, max(0.02, y(u)), o(u, 0)); return [q.x, max(y(u), V.H * bas), q.z + 0.01]; }); p.tete.add(p.piece(fuseau(L, 0.034, 0.034, { seg: 90, cotes: 9 }), c2, {}, mat));
  if (pointe) { const g = p.groupe(p.tete, 0, V.H * 0.86, -V.A * 0.5); g.add(p.piece(fuseau([[0, 0.02, 0.12], [0, 0.12, -0.12], [0, 0.05, -0.32 - pointe * 0.3], [0, -0.14, -0.44 - pointe * 0.4]], 0.3, 0.03, { milieu: 0.2, cotes: 16, seg: 16 }), c, {}, mat)); p.ballant(g, { raideur: 50, amorti: 4, force: 0.4 }); }
}
const cape = (p, c, c2, { long = 0.62, ouvre = 0.62, mat = 'velours', large = 0.24, plis = 9, haut = 0.93, dents = 0 } = {}) => { const h = p.c.tronc.H, A = p.C.A, g = drape(p, p.gC, { profil: [[h * haut, A * 0.62], [h * (haut - 0.1), A + 0.07], [h * 0.5, A + 0.13], [h * 0.9 - long, A + large]], ouvre: (t) => ouvre * (0.35 + t), c, c2, plis, creux: 0.03, mat, dents }); p.ballant(g, { raideur: 60, amorti: 4, force: 0.3 }); return g; };
const osier = (p, g, { c = '#C98F4A', c2 = '#8A5A2A', r = 0.17, h = 0.16 } = {}) => { g.add(p.piece(geo.cyl(1, 0.78, 24), c, { s: [r, h, r * 0.8] }, 'toile'), p.piece(geo.boule(20), c2, { p: [0, h * 0.42, 0], s: [r * 0.93, 0.02, r * 0.74] })); for (const y of [-0.36, -0.05, 0.28]) g.add(p.piece(geo.tore(0.09), c2, { p: [0, h * y, 0], r: [PI / 2, 0, 0], s: [r * (0.92 + y * 0.12), r * 0.8 * (0.92 + y * 0.12), 0.12] }, 'toile')); g.add(p.piece(geo.tore(0.1), c, { p: [0, h * 0.52, 0], r: [PI / 2, 0, 0], s: [r, r * 0.8, 0.2] }, 'toile'), p.piece(geo.tore(0.09, PI), c2, { p: [0, h * 0.5, 0], s: [r * 0.94, r * 1.35, 0.18] }, 'toile')); };
const semis = (a, b, f, n = 2) => (c, W) => { c.fillStyle = a; c.fillRect(0, 0, W, W); c.fillStyle = b; for (let i = 0; i < n * n; i++) { c.save(); c.translate(((i % n) + 0.5 + 0.25 * ((floor(i / n) % 2) * 2 - 1)) * (W / n), (floor(i / n) + 0.5) * (W / n)); f(c, W / n); c.restore(); } };
const couronne = (p, c = OR, { r = 0.24, h = 0.2, n = 5, perle = '#D3324A', x = 0, incl = 0, dy = 0 } = {}) => { if (p.f.tete) return null; const g = p.groupe(p.tete, x, p.T.H - 0.02 + dy, 0.02); g.rotation.z = incl; g.add(p.piece(geo.cyl(1, 0.92, 30, true), c, { p: [0, h * 0.28, 0], s: [r, h * 0.55, r] }, 'metal'), p.piece(geo.tore(0.09), c, { p: [0, 0.02, 0], r: [PI / 2, 0, 0], s: [r * 0.95, r * 0.95, 0.14] }, 'metal')); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + PI / 2; g.add(p.piece(geo.cone(10), c, { p: [C(a) * r * 0.97, h * 0.72, S(a) * r * 0.97], s: [r * 0.3, h * 0.55, r * 0.14], r: [0, -a + PI / 2, 0] }, 'metal'), p.piece(geo.boule(10), perle, { p: [C(a) * r, h * 1.04, S(a) * r], s: 0.026 }, 'vernis')); } return g; };

// ================= Le Petit Chaperon rouge : la galette, le petit pot de beurre, et un drôle de pressentiment =================
fiche('chaperon', (v) => ({
  peau: '#F9D9C4', corpulence: 'menue', taille: 1.3, coupe: 'tresses', cheveux: v.cheveux || '#7A4A28', c2: v.c, regard: 'grands', iris: 'noisette', cils: 'naturels', sourcils: 'fins', nez: 'petit', signe: 'rousseur', chapeau: true, bouche: { l: 0.3, style: 'sourire' }, jambes: '#FFF8EC',
  vetements: [['robe', { c: v.robe || '#6E5A44', c2: '#FFF6E4', long: 0.34, evase: 0.24, plis: 11, manche: 0.9, jupon: '#FFF8EC', tablier: '#FFF6E4' }]],
  plus(p) {
    cuir(p, '#5A3622', '#F0D9B0'); if (!p.f.tete) capuchon(p, v.c, eclat(v.c, 0.72), { pointe: 0.4 }); cape(p, v.c, eclat(v.c, 0.72), { long: 0.62, large: 0.26 });
    const n = p.groupe(p.gC, 0, p.C.H * 0.88, p.C.z(0, p.C.H * 0.84) + 0.08); noeud(p, n, v.c, 0.8, { pans: 1.2 });
    const g = prise(p, 0, -0.2, 0.05); osier(p, g); g.add(p.piece(geo.boule(18), '#E8A94E', { p: [-0.04, 0.1, 0.02], s: [0.12, 0.035, 0.1] }), p.piece(geo.cyl(1, 0.85, 14), '#FFF1D2', { p: [0.08, 0.12, 0.03], s: [0.05, 0.08, 0.05] }, 'vernis'), p.piece(geo.boule(12), '#FFD968', { p: [0.08, 0.16, 0.03], s: [0.045, 0.025, 0.045] })); for (let i = 0; i < 3; i++) g.add(p.piece(geo.boite(0.1), i % 2 ? '#FFFDF5' : v.c, { p: [-0.12 + i * 0.03, 0.085, 0.09], s: [0.03, 0.07, 0.03] }));
  },
}), 'Rouge #D3263A | Baies des bois #8E1F4A robe=#5A4A6E cheveux=#3A2419 | Coquelicot #F0503A robe=#3F6A8E cheveux=#D9A53A', {
  f: 330, v: 'iaea', vit: 1.2, d: (x) => devant(x, 0.4, 0.86, 0.16, -0.9), repos: REPOS.curieux(1.1), pense: PENSE.doigt('g'), repondu: ATTEND.danse(5), joie: JOIE.tourne('petale', 1), peine: PEINE.larmes(), salut: SALUT.reverence('g'),
  tic: geste(2.8, (e, p, x, k) => { p.g = va(p.g, vise(x, x.w * 0.5, x.c.pivot + x.yb - 0.1, 0.6, -1), e); p.o = 1 + 0.35 * e; p.pz = 0.16 * e; p.tz = 0.18 * e; p.bouche = k > 0.3 && k < 0.7 ? 'oh' : 'repos'; p.gy = 0.5; p.gx = 0.5; p.yeux = 'ouvert'; x.une('o', k > 0.3, () => { x.dire('oh'); x.emettre('hein', 2, { y: x.hauteur + 0.1, large: 0.3 }); }); }), // que tu as de grands yeux…
  bis: TIC.marche(3),
});

// ================= Le grand méchant loup : la chemise de nuit, le bonnet, et pas du tout l'air d'une grand-mère =================
fiche('mechantloup', bete(B2.loup, (v, b) => ({
  bouche: { ...b.bouche, style: 'dents' }, chapeau: { r: 0.86, incl: -0.06 },
  habiller(p) {
    enfiler(p, [['robe', { c: v.c || '#F4EFE2', c2: v.c2 || '#E89BB0', long: 0.34, evase: 0.2, plis: 13, manche: 0.92, motif: 'fleurs', m: 'toile' }]]);
    const y = p.C.H * 0.78; p.gC.add(p.piece(p.C.anneau(y, 0.05, 0.03), v.c2 || '#E89BB0', {}, 'soyeux'));
    if (!p.f.tete) { const c = v.c || '#FFFBF0', V = p.T, B = p.groupe(p.tete); B.add(p.piece(V.peau((u) => V.H * (0.86 - 0.5 * doux((abs(u - 0.5) - 0.16) / 0.2)), V.H * 0.999, (u, t) => 0.09 + 0.09 * S(min(1, t * 1.3) * PI), { nu: 60, nv: 18 }), c, {}, 'toile')); const L = tour(61, (_, i) => { const u = i / 60, y = V.H * (0.86 - 0.5 * doux((abs(u - 0.5) - 0.16) / 0.2)), q = V.P(u, y, 0.12 + 0.03 * S(u * 90)); return [q.x, y, q.z]; }); B.add(p.piece(fuseau(L, 0.045, 0.045, { seg: 160, cotes: 7 }), v.c2 || '#E89BB0', {}, 'soyeux')); const n = p.groupe(p.tete, 0, V.H * 0.9, V.z(0, V.H * 0.88) + 0.13); noeud(p, n, v.c2 || '#E89BB0', 0.9, { pans: 0.6 }); }
    lunettes(p, { forme: ROND, monture: '#C9A14A', verre: '#EAF4FF', ep: 0.1, k: 1.25, metal: true });
  },
})), [R('a', 'Chemise à fleurs', '#F4EFE2', { v: { c: '#F4EFE2', c2: '#E89BB0' } }), R('b', 'Loup noir', '#3A3D4C', { t: { '#7F8896': '#3D4150', '#4C5463': '#23252F', '#EEF1F5': '#C9CCD8' }, v: { c: '#E9E1F2', c2: '#8E6BC0' } }), R('c', 'Loup roux', '#B8683A', { t: { '#7F8896': '#B8683A', '#4C5463': '#7A3F22', '#EEF1F5': '#FBE8D0' }, v: { c: '#E4F0E6', c2: '#5FA878' } })], {
  f: 96, w: 'sawtooth', v: 'aouo', grave: true, vit: 0.9, repos: (t, p, x) => { REPOS.curieux(1)(t, p, x); p.yeux = t % 4 > 2.6 ? 'malin' : 'ouvert'; p.or = 0.16 * S(t * 2.2); }, pense: PENSE.menton('g'), repondu: ATTEND.siffle('g'), joie: JOIE.saute('etoile', 4.6), peine: PEINE.colere('grogne'), salut: SALUT.bisou('g'),
  tic: geste(3, (e, p, x, k, s) => { p.g = va(p.g, devant(x, 0.2, 0.9, 0.5, -1), e); p.d = va(p.d, devant(x, 0.2, 0.9, 0.5, -1), e); p.pz = 0.24 * e; p.tx = 0.08 * e; p.bouche = k > 0.35 ? 'rire' : 'repos'; p.b = 1 + 0.4 * e; p.yeux = 'malin'; p.or = 0.3 * e; p.dx = 0.02 * S(s * 14) * e; x.une('g', k > 0.35, () => x.dire('ricane')); }), // c'est pour mieux t'entendre, mon enfant
  bis: geste(2.8, (e, p, x, k) => { p.tx = -0.46 * e; p.bouche = 'oh'; p.b = 1.2; p.yeux = 'ferme'; p.g = va(p.g, [0.5, 0.3, -0.3, 1], e); p.d = va(p.d, [0.5, 0.3, -0.3, 1], e); p.e = 1 + 0.06 * e; x.une('h', k > 0.22, () => x.dire('cri', 'appel')); }), // hou !
});

// ================= Mère-grand : le châle, les aiguilles, et une ouïe qui se porte bien =================
fiche('meregrand', (v) => ({
  peau: '#F6D3BE', corpulence: 'ronde', taille: 1.35, coupe: 'macarons', cheveux: '#EDEBEE', regard: 'endormis', iris: 'bleu', sourcils: 'fins', nez: 'rond', rides: true, chapeau: true, bouche: { l: 0.32, style: 'sourire' },
  vetements: [['robe', { c: v.c, c2: '#FFF6E8', long: 0.46, evase: 0.24, plis: 12, manche: 0.95, motif: 'pois', col: 0 }]],
  plus(p) {
    besicles(p, '#C9A14A', { metal: true, ep: 0.1, k: 1.05 }); const c = v.chale || '#8E6BB0';
    const g = drape(p, p.gC, { profil: [[p.C.H * 0.94, p.C.A * 0.66], [p.C.H * 0.82, p.C.A + 0.09], [p.C.H * 0.45, p.C.A + 0.17]], ouvre: (t) => 0.1 + 0.55 * t, c, plis: 0, dents: 0.03, mat: 'tricot', ourle: 0.026, cOurle: '#FFF1D8' }); p.ballant(g, { raideur: 80, amorti: 5, force: 0.2 }); bouleA(p, p.gC, OR, [0, p.C.H * 0.8, p.C.z(0, p.C.H * 0.78) + 0.12], [0.035, 0.035, 0.02], {}, 'metal');
    if (!p.f.tete) { const V = p.T, y = (u) => V.H * (0.88 - 0.62 * doux((abs(u - 0.5) - 0.17) / 0.2)); p.tete.add(p.piece(V.peau(y, V.H * 0.999, (u, t) => 0.07 + 0.1 * S(min(1, t * 1.2) * PI), { nu: 60, nv: 18 }), '#FFFBF2', {}, 'toile'), p.piece(fuseau(tour(61, (_, i) => { const u = i / 60, q = V.P(u, y(u), 0.1 + 0.03 * S(u * 96)); return [q.x, y(u), q.z]; }), 0.04, 0.04, { seg: 160, cotes: 7 }), '#FFFBF2', {}, 'toile')); }
    const o = prise(p, 0, 0.06, 0.05), w = v.laine || '#E8707E'; o.add(p.piece(geo.boule(22), (x, y, z) => (S((x + y * 1.4) * 34) > 0.4 ? eclat(w, 0.86) : w), { s: 0.12 }, 'tricot')); cotes((s) => o.add(p.piece(geo.cyl(1, 1, 8), '#B98450', { p: [s * 0.06, 0.12, 0.02], r: [0, 0, -s * 0.6], s: [0.012, 0.36, 0.012] }, 'vernis'), p.piece(geo.boule(8), OR, { p: [s * 0.162, 0.268, 0.02], s: 0.024 }, 'metal'))); // la pelote et ses deux aiguilles
    if (!p.f.pieds) cuir(p, '#7A5A6E');
  },
}), 'Lavande #A9A0D9 | Bleu faïence #6F9BC8 chale=#F0E2C8 laine=#F2B84A | Rose thé #E3A7A0 chale=#6E8A6A laine=#6FB0C8', {
  f: 260, v: 'eoae', vit: 0.75, vib: 0.02, d: 'porte', repos: REPOS.zen(), pense: PENSE.ciel('g'), repondu: ATTEND.siffle('g'), joie: JOIE.applaudit('coeur'), peine: PEINE.front('g'), tic: TIC.ecoute('g'), salut: SALUT.bisou('g'),
  bis: geste(3, (e, p, x, k, s) => { p.g = va(p.g, devant(x, 0.1 + 0.04 * S(s * 14), 0.68, 0.34, -1.1), e); p.d = va(p.d, devant(x, 0.12 + 0.04 * S(s * 14 + 2), 0.7, 0.34, -1.1), e); p.tx = 0.16 * e; p.gy = -0.7; p.yeux = 'mi'; p.bouche = 'sourire'; chaque(x, s, 0.5, () => x.dire('tapote')); p.bouche = 'repos'; }), // une maille à l'endroit
});

// ================= Le Chat botté : le chapeau d'abord, les bottes ensuite, la politesse toujours =================
fiche('chatbotte', bete(B1.chat, (v) => ({
  yeux: [[0.3, 0.5, 0.115, 0.165]], iris: '#5FA85A', pattes: { r: 0.11, c: v.botte || '#6E3F22', batir() {} },
  habiller(p) {
    enfiler(p, [['gilet', { c: v.gilet || '#5A2F52' }]]);
    const c = v.c || '#8E2F3E', h = p.C.H, A = p.C.A, L = drape(p, p.gC, { profil: [[h * 0.86, A * 0.7], [h * 0.76, A + 0.08], [h * 0.1, A + 0.24]], ouvre: (t) => 0.9 + 0.35 * t, c, c2: OR, plis: 7, creux: 0.03, mat: 'velours', mat2: 'soyeux' }); p.ballant(L, { raideur: 60, amorti: 4, force: 0.3 });
    // les bottes à revers, bien trop grandes
    if (!p.f.pieds) p.jambes.forEach((j) => { const g = j.bout; const b = v.botte || '#6E3F22'; g.add(p.piece(geo.boule(20), b, { p: [0, 0.0, 0.08], s: [0.18, 0.115, 0.26] }, 'cuir'), p.piece(geo.cyl(1.1, 0.8, 24, true), b, { p: [0, 0.14, 0], s: [0.19, 0.22, 0.19] }, 'cuir'), p.piece(geo.cyl(1, 0.84, 24), eclat(b, 1.5), { p: [0, 0.23, 0], s: [0.24, 0.09, 0.24] }, 'cuir'), p.piece(geo.boite(0.2), OR, { p: [0, 0.03, 0.29], r: [-0.6, 0, 0], s: [0.09, 0.07, 0.03] }, 'metal'), p.piece(geo.boite(0.2), '#2A1A12', { p: [0, -0.1, 0.06], s: [0.32, 0.04, 0.44] })); });
    if (!p.f.tete) { const o = coiffe(p, { souple: 90, incl: -0.05 }), f = v.chapeau || '#3A2A4A', V = coupole({ ...o, m: 2.8 }, o.A * 0.86, 0.01); o.g.add(p.piece(V.dessus(), f, {}, 'velours'), p.piece(bord(o, o.A * 0.62, { ep: 0.035, onde: (a, t) => 0.26 * t * t * max(0, S(a + 0.5)) - 0.03 * t }), f, {}, 'velours'), p.piece(ourlet(o, 0.045, 0.008, 1.7), OR, { p: [0, 0.07, 0] }, 'soyeux')); const q = p.groupe(o.g, -o.A * 0.7, 0.2, 0.1); for (const [a, l, k] of [[0, 1, c], [0.16, 0.82, eclat(c, 1.3)]]) q.add(p.piece(fuseau([[0, -0.1, 0], [-0.12, 0.26 * l, -0.06], [-0.36, 0.42 * l, -0.2], [-0.62, 0.24 * l, -0.32]], 0.03, 0.02, { milieu: 0.13, cotes: 12, seg: 18 }), k, { s: [1, 1, 0.5], r: [0, a, 0] }, 'plumes')); p.ballant(q, { raideur: 45, amorti: 3, force: 0.5 }); }
    const w = prise(p, 0, 0.02, 0.04); w.add(p.piece(geo.cyl(1, 1, 8), '#E9EDF5', { p: [0, 0.36, 0], s: [0.014, 0.66, 0.008] }, 'metal'), p.piece(geo.cone(8), '#E9EDF5', { p: [0, 0.72, 0], s: [0.014, 0.07, 0.008] }, 'metal'), p.piece(geo.boule(16), OR, { p: [0, 0.03, 0], s: [0.09, 0.024, 0.06] }, 'metal'), p.piece(geo.boule(10), OR, { p: [0, -0.13, 0], s: 0.032 }, 'metal'), p.piece(geo.tore(0.1, PI), OR, { p: [0.04, -0.05, 0], r: [0, 0, -PI / 2], s: [0.085, 0.07, 0.2] }, 'metal'));
  },
})), [R('a', 'Chat du meunier', '#D98A3A', { t: { '#FBC62B': '#D98A3A', '#EDB21E': '#A85F22' }, v: { c: '#2F6E6A', chapeau: '#3E2A20', gilet: '#EFE3C4' } }), R('b', 'Marquis gris', '#8E93A8', { t: { '#FBC62B': '#9BA0B4', '#EDB21E': '#6A6F86' }, v: { c: '#8E2F3E', chapeau: '#2A2C44', gilet: '#E8DDF2', botte: '#3A2A22' } }), R('c', 'Chat de Carabas', '#2E2B3A', { t: { '#FBC62B': '#3A3648', '#EDB21E': '#23202E' }, v: { c: '#D9A53A', chapeau: '#7A2436', gilet: '#FFF3DC', botte: '#8A4A22' } })], {
  f: 210, w: 'sawtooth', v: 'iaou', vit: 1.05, d: 'porte', g: hanche, repos: REPOS.digne(), pense: PENSE.menton('g'), repondu: ATTEND.fier(), joie: JOIE.brandit('etoile', 'cri'), peine: PEINE.dos(), bis: TIC.cheveux('g'),
  tic: geste(2.8, (e, p, x, k, s) => { const a = S(s * 7) * e; p.d = va(p.d, [1.5 + 0.35 * a, 0.2, 0.7 + 0.3 * C(s * 7), 1.2], e); p.pz = 0.16 * bat(s * 3.5) * e; p.jg = [0.12, 0, 0.45 * e, 1]; p.jd = [0.18, 0, -0.35 * e, 1]; p.yeux = 'malin'; p.ry = -0.35 * e; p.g = va(p.g, [2.1, -0.6, -0.4, 1], e); [0.25, 0.45, 0.65].forEach((c) => x.une('c' + c, k > c, () => { x.dire('clic'); x.emettre('eclat', 2, { x: 0.6, y: x.hauteur * 0.7, large: 0.2 }); })); }), // en garde !
  salut: SALUT.reverence('g', 2.8),
});

// ================= Cendrillon : la robe d'or et d'argent, la cendre sur la joue, une pantoufle de verre à la main =================
fiche('cendrillon', (v) => ({
  peau: '#F3CDB2', corpulence: 'sablier', taille: 2.5, coupe: coupe('conte-tresse-couronne', (o) => { const g = o.stries(16, 0.014, 0.4); o.calotte({ ep: 0.045, front: 0.84, creux: 0.14, tempe: 0.3, nuque: 0.08, raie: 0, grain: g }); o.natte(tour(13, (_, i) => { const a = (i / 12 - 0.5) * 3.5; return [S(a) * 0.52, o.H * (0.56 + 0.4 * C(a)), 0.2 - 0.24 * abs(S(a))]; }), 0.082, 15, {}); cotes((s) => o.meche([[s * 0.5, o.H * 0.6, 0.18], [s * 0.57, o.H * 0.34, 0.2], [s * 0.53, o.H * 0.1, 0.24], [s * 0.58, -0.04, 0.26]], 0.045, 0.02)); }), cheveux: v.cheveux || '#9A4A2A', regard: 'grands', iris: 'gris', cils: 'longs', sourcils: 'fins', levres: '#C85A62', nez: 'petit', bouche: { l: 0.28 },
  vetements: [['robe', { c: v.c, c2: v.c2 || '#EEF1F7', long: 0.64, evase: 0.5, plis: 14, jupon: '#FFFDF6', manche: 0.3, col: -0.08, m: 'soyeux' }]],
  plus(p) {
    escarpins(p, '#DDF2FA'); const h = p.C.H; for (let i = 0; i < 9; i++) { const a = -1 + i * 0.25; p.gC.add(p.piece(geo.boule(8), v.c2 || '#EEF1F7', { p: [S(a) * 0.46, h * 0.02 + 0.05 * C(a * 3), C(a) * 0.46], s: 0.022, ombre: false }, 'metal')); } for (let i = 0; i < 4; i++) bouleA(p, p.corps, '#F4F7FF', surHabit(p, 0, 0.44 + i * 0.1, 0.035), [0.026 - i * 0.002, 0.03, 0.016], {}, 'vernis');
    p.decal(0.26, p.fy(0.24), 0.2, 0.13, (q, W, Q) => { q.fillStyle = 'rgba(70,66,74,.42)'; for (const [x, y, r] of [[0.34, 0.5, 0.2], [0.55, 0.4, 0.24], [0.7, 0.6, 0.15]]) { q.beginPath(); q.ellipse(W * x, Q * y, W * r, Q * r * 1.1, 0.3, 0, 7); q.fill(); } }, 128, 0.007); // la cendre
    const g = prise(p, 0, 0.2, 0.08); g.rotation.set(0.25, -0.95, 0); g.scale.setScalar(1.55); const E = '#CDEFFB'; verre(p, g, fuseau([[0, 0.12, -0.13], [0, 0.07, -0.08], [0, 0.0, 0.04], [0, -0.02, 0.17]], 0.075, 0.03, { milieu: 0.07, cotes: 16, seg: 18 }), E, {}, 'vernis'); verre(p, g, geo.cone(10), E, { p: [0, -0.02, -0.12], r: [PI, 0, 0], s: [0.028, 0.17, 0.028] }, 'vernis'); g.add(p.piece(geo.boule(12), '#FFFFFF', { p: [0, 0.05, 0.14], s: [0.03, 0.03, 0.02] }, 'vernis')); luit(p, g, relief(etoile(4, 1, 0.3), 0.2, 0.05), '#FFFFFF', { p: [0.05, 0.12, 0.06], s: 0.05 });
  },
}), 'Or et argent #E3C274 | Gris de cendre #A9AFC0 c2=#E8C46A cheveux=#4A2E22 | Clair de lune #C6CDE8 c2=#FFFFFF cheveux=#D9B25A', {
  f: 300, v: 'aeia', vit: 0.95, d: 'porte', repos: REPOS.calme(1.2, 1.3), pense: PENSE.ciel('g'), repondu: ATTEND.danse(3.4, 0.9), joie: JOIE.tourne('eclat', 2), peine: PEINE.larmes(), tic: TIC.objet('eclat', 'eclat', 2.6), salut: SALUT.reverence('g'),
  bis: geste(3, (e, p, x, k, s) => { p.tx = -0.1 * e; p.gy = 0.8; p.gx = 0.6; p.yeux = 'ouvert'; p.o = 1.2; p.bouche = k > 0.3 ? 'oh' : 'repos'; if (k > 0.6) pas(p, s, 12, 1); p.dx = k > 0.6 ? 0.3 * cloche((k - 0.6) / 0.4) : 0; p.ry = k > 0.6 ? 0.7 : 0; [0.1, 0.22, 0.34].forEach((c) => x.une('m' + c, k > c, () => x.dire('gong'))); }), // minuit !
});

// ================= La marraine la fée : une baguette d'étoile, une citrouille, et beaucoup d'à-propos =================
fiche('marrainefee', (v) => ({
  peau: '#8A5A3E', corpulence: 'ronde', taille: 2, coupe: 'afro', cheveux: v.cheveux || '#E9E6F2', regard: 'grands', iris: 'ambre', cils: 'longs', fard: 'dore', sourcils: 'arques', levres: '#B8405E', nez: 'rond', rides: true, bouche: { l: 0.36, style: 'sourire' },
  vetements: [['robe', { c: v.c, c2: '#FFE08A', long: 0.56, evase: 0.36, plis: 13, manche: 0.9, col: -0.03, m: 'velours', jupon: '#FFE9B0' }]],
  plus(p) {
    escarpins(p, '#FFD25E'); for (let i = 0; i < 9; i++) { const x = [-0.2, 0.17, -0.06, 0.26, -0.27, 0.07, -0.16, 0.2, 0][i], y = [0.76, 0.7, 0.6, 0.52, 0.5, 0.44, 0.38, 0.36, 0.78][i]; const m = luit(p, p.corps, relief(etoile(5), 0.2, 0.05), '#FFE27A', { p: surHabit(p, x, y, 0.04), s: 0.028 + 0.012 * (i % 3) }); m.rotation.z = i; }
    p.paire((s) => { const g = p.groupe(p.gC, s * 0.12, p.C.H * 0.7, -p.C.a(p.C.H * 0.7) * p.C.D - 0.03); for (const [a, l, w] of [[0.95, 0.52, 0.2], [0.25, 0.4, 0.15]]) verre(p, g, geo.boule(18), '#E6F3FF', { p: [s * S(a) * l * 0.55, C(a) * l * 0.6 - 0.08, -0.02], r: [0, 0, -s * a], s: [w * 0.6, l * 0.56, 0.015] }, 'bulle'); p.anime((t, dt, q) => { g.rotation.y = s * (0.35 + 0.28 * S(t * 14) * (0.25 + max(0, q.ai))); }); });
    if (!p.f.tete) { const g = p.groupe(p.tete, 0.2, p.T.H * 0.9, 0.3); luit(p, g, relief(etoile(5), 0.25, 0.08), '#FFE27A', { s: 0.09 }); }
    const w = prise(p, 0, 0.1, 0.05); w.add(p.piece(geo.cyl(1, 1, 10), '#FFF6E0', { p: [0, 0.08, 0], s: [0.016, 0.46, 0.016] }, 'vernis')); const e = p.groupe(w, 0, 0.36, 0); luit(p, e, relief(etoile(5), 0.3, 0.1), '#FFD84A', { s: 0.12 }); p.anime((t, dt, q) => { e.rotation.y = t * 2; e.scale.setScalar(1 + 0.12 * S(t * 5) + 0.4 * max(0, q.ai)); });
    const c = mainG(p, 0.02, -0.02, 0.1); droit(p, c); for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; c.add(p.piece(geo.boule(12), '#F08A2A', { p: [C(a) * 0.06, 0, S(a) * 0.06], s: [0.055, 0.08, 0.055] }, 'vernis')); } c.add(p.piece(fuseau([[0, 0.05, 0], [0.01, 0.11, 0], [0.05, 0.14, 0.01]], 0.02, 0.012), '#5F8A3A')); // la citrouille, au creux de la main
  },
}), 'Nuit d’été #3E3A8E | Myrtille #7A3F8E cheveux=#C9C2E0 | Vert mousse #3F7A5A cheveux=#F6E8C8', {
  f: 240, v: 'oaea', vit: 1, d: 'porte', g: (x) => devant(x, 0.36, 0.6, 0.3, -1), base: (t, p) => { p.ai = 0.1; }, repos: (t, p, x) => { REPOS.calme(1.2, 1.6)(t, p, x); p.dy = 0.03 + 0.03 * S(t * 2); }, pense: PENSE.tempe('g'), repondu: ATTEND.danse(4), joie: JOIE.brandit('etoile', 'eclat'), peine: PEINE.epaules(), salut: SALUT.main('g'),
  tic: geste(3, (e, p, x, k, s) => { const a = s * 6; p.d = va(p.d, vise(x, 0.5 + 0.16 * C(a), x.c.pivot + 0.2 + 0.16 * S(a), 0.6, -0.6), e); p.ai = 1.4 * e; p.yeux = k > 0.6 ? 'joie' : 'malin'; p.bouche = k > 0.6 ? 'rire' : 'parle'; p.dy = 0.08 * e; chaque(x, s, 0.35, () => x.emettre('etoile', 1, { x: 0.4, y: x.hauteur * 0.8, z: 0.4, large: 0.3 }), 0.3); x.une('m', k > 0.2, () => x.dire('chuchote')); x.une('e', k > 0.62, () => { x.dire('eclat'); x.emettre('eclat', 10, { y: x.hauteur * 0.6, z: 0.5, large: 0.6 }); }); }), // un petit tour de baguette
  bis: TIC.montre('g', 2.4),
});

// ================= Blanche-Neige : blanche comme neige, rouge comme sang, noire comme le bois d'ébène (les Grimm, 1812) =================
fiche('blancheneige', (v) => ({
  peau: '#FFF1EA', corpulence: 'menue', taille: 2.1, coupe: coupe('conte-ebene', (o) => { const g = o.stries(17, 0.012, 0.2); o.calotte({ ep: 0.05, front: 0.86, creux: 0.18, tempe: 0.22, nuque: 0, raie: 0, grain: g }).rideau({ bas: -0.4, avant: 0.02, ouvre: 0.04, dents: 0.03, grain: g }); cotes((s) => { o.meche([[s * 0.03, o.H * 0.99, 0.3], [s * 0.3, o.H * 0.86, 0.44], [s * 0.52, o.H * 0.42, 0.28]], 0.05, 0.05, { milieu: 0.08 }); o.pendant([s * 0.5, o.H * 0.3, 0.24], (q) => q.natte([[0, 0, 0], [s * 0.05, -0.18, 0.06], [s * 0.0, -0.44, 0.14], [-s * 0.02, -0.66, 0.14]], 0.07, 9), { force: 0.4 }); }); }), cheveux: '#17131C', regard: 'amande', iris: 'noir', cils: 'longs', sourcils: 'fins', levres: '#C8142E', nez: 'petit', joues: '#F2A0A6', bouche: { l: 0.28 },
  vetements: [['robe', { c: v.c, c2: v.c2 || '#C8142E', long: 0.74, evase: 0.32, plis: 9, manche: 0.95, col: -0.03, m: 'laine' }]],
  plus(p) {
    cuir(p, v.c2 || '#C8142E'); const h = p.C.H, c2 = v.c2 || '#C8142E'; torse(p, 0, 0.56, 0.24, 0.3, (q, W, Q) => { q.strokeStyle = p.teinte(c2); q.lineWidth = 7; for (let i = 0; i < 6; i++) { const y = Q * (0.1 + i * 0.16); q.beginPath(); q.moveTo(W * 0.3, y); q.lineTo(W * 0.7, y + Q * 0.12); q.moveTo(W * 0.7, y); q.lineTo(W * 0.3, y + Q * 0.12); q.stroke(); } }); // le corsage lacé, à l'ancienne
    if (!p.f.tete) { const g = p.groupe(p.tete, 0, p.T.H * 0.9, 0); g.rotation.x = 0.1; for (let i = 0; i < 15; i++) { const a = (i / 15) * TAU; g.add(p.piece(geo.boule(9), i % 3 ? '#FFFFFF' : c2, { p: [C(a) * 0.4, 0, S(a) * 0.37], s: i % 3 ? [0.045, 0.02, 0.045] : 0.032 }), p.piece(geo.boule(8), '#4F7A3A', { p: [C(a + 0.2) * 0.4, -0.01, S(a + 0.2) * 0.37], s: [0.04, 0.014, 0.022], r: [0, -a, 0] })); } } // houx et perce-neige
    const g = prise(p, 0, 0.09, 0.08), P = p.groupe(g); P.rotation.y = 0.5; P.add(p.piece(geo.boule(26), (x) => (x > 0.02 ? '#D3142E' : '#F3F0D2'), { s: [0.115, 0.105, 0.115] }, 'vernis'), p.piece(fuseau([[0, 0.07, 0], [0.01, 0.13, 0], [0.03, 0.17, 0]], 0.014, 0.01), '#5A3A22'), p.piece(geo.boule(10), '#5FA83F', { p: [0.06, 0.14, 0], r: [0, 0, 0.6], s: [0.05, 0.012, 0.028] })); void h; // moitié blanche, moitié rouge : méfiance
  },
}), 'Neige et sang #F7F3EE | Ébène #2E2A3A c2=#E8E2EE | Houx #4E7A56 c2=#F2E8D4', {
  f: 310, v: 'eaia', vit: 0.95, d: 'porte', repos: REPOS.timide(), pense: PENSE.menton('g'), repondu: ATTEND.siffle('g'), joie: JOIE.applaudit('petale'), peine: PEINE.larmes(), salut: SALUT.reverence('g'),
  tic: geste(3.2, (e, p, x, k) => { p.d = va(p.d, bouche(x, -0.06, 0.66, 0.12), e * (k < 0.5 ? 1 : 0.4)); p.yeux = k > 0.5 ? 'ferme' : 'ouvert'; p.bouche = k < 0.45 ? 'oh' : 'repos'; p.tz = k > 0.5 ? 0.35 * e : 0; p.rz = k > 0.5 ? 0.1 * e : 0; x.une('c', k > 0.36, () => x.dire('croque')); x.une('s', k > 0.55, () => x.dire('soupir')); }), // elle croque. Puis elle dort
  bis: TIC.cheveux('g'),
});

// ================= Un nain de la mine : la barbe, la lanterne, la pioche ; il rentre tard, il a mal au dos =================
fiche('nainmineur', (v) => ({
  peau: '#E9B490', corpulence: 'tresronde', taille: 0.5, coupe: 'couronne', cheveux: v.barbe || '#B8562A', pilosite: 'longue', regard: 'boutons', sourcils: 'broussailleux', nez: 'rond', joues: '#E8705A', chapeau: true, bouche: { l: 0.3, style: 'sourire' },
  vetements: [['pantalon', { c: '#5A4632', large: 0.03 }], ['tunique', { c: v.c, c2: '#E8C46A', manche: 0.95, long: 0.14, ceinture: '#4A2E1C' }]],
  plus(p) {
    cuir(p, '#3E2A1C'); if (!p.f.tete) { const c = v.bonnet || eclat(v.c, 0.7); const o = coiffe(p, { souple: 60, incl: -0.06 }), g = p.groupe(o.g); g.add(p.piece(fuseau([[0, -0.02, 0], [0, 0.22, -0.03], [0.06, 0.48, -0.1], [0.22, 0.6, -0.16], [0.36, 0.5, -0.18]], o.A * 1.06, 0.03, { cotes: 26, seg: 24 }), c, {}, 'laine'), p.piece(ourlet(o, 0.07, 0.01, 1.1), eclat(c, 1.35), { p: [0, 0.03, 0] }, 'laine'), p.piece(geo.boule(14), '#FFF1D2', { p: [0.38, 0.47, -0.18], s: 0.07 }, 'laine')); }
    const w = prise(p, 0, 0.1, 0.04); w.add(p.piece(geo.cyl(1, 1, 10), '#9A6A3A', { p: [0, 0.12, 0], s: [0.026, 0.74, 0.026] }, 'cuir'), p.piece(fuseau([[-0.3, 0.38, 0], [-0.14, 0.49, 0], [0, 0.5, 0], [0.14, 0.49, 0], [0.3, 0.38, 0]], 0.012, 0.012, { milieu: 0.045, seg: 20 }), '#8E95A6', {}, 'metal'));
    const l = mainG(p, 0, -0.18, 0.08); droit(p, l); l.add(p.piece(geo.cyl(1, 1, 12), '#4A4E5C', { p: [0, -0.1, 0], s: [0.07, 0.03, 0.07] }, 'metal'), p.piece(geo.cone(12), '#4A4E5C', { p: [0, 0.1, 0], s: [0.08, 0.06, 0.08] }, 'metal'), p.piece(geo.tore(0.12), '#4A4E5C', { p: [0, 0.16, 0], s: [0.04, 0.04, 0.05] }, 'metal')); verre(p, l, geo.cyl(1, 1, 14), '#FFF1C0', { p: [0, 0, 0], s: [0.06, 0.16, 0.06] }, 'verre'); const f = luit(p, l, geo.boule(10), '#FFB83A', { p: [0, -0.02, 0], s: [0.028, 0.05, 0.028] }); p.anime((t) => { f.scale.y = 0.05 + 0.012 * S(t * 11); });
  },
}), 'Vert sapin #4E7A4A | Bleu ardoise #4F6A8E barbe=#E8E4DA | Prune #7A4A6E barbe=#5A3A26', {
  f: 118, w: 'sawtooth', v: 'oaoe', grave: true, vit: 0.95, d: 'porte', g: (x) => devant(x, 0.52, 0.7, 0.1, -0.7), repos: REPOS.calme(1.2, 1), pense: PENSE.tempe('g'), repondu: ATTEND.siffle('g'), joie: JOIE.danse(5, 'note'), peine: PEINE.colere('grommelle'), tic: TIC.barbe('g'),
  bis: geste(3, (e, p, x, k, s) => { const a = bat(s * 4.2); p.d = va(p.d, a > 0.5 ? [2.3, 0.1, 0.4, 1.1] : devant(x, 0.24, 0.5, 0.6, -0.4), e); p.tx = 0.2 * (1 - a) * e; p.rx = 0.08 * (1 - a) * e; p.yeux = 'fache'; p.bouche = 'plat'; chaque(x, s, 0.75, () => { x.dire('clac'); x.emettre('eclat', 3, { x: 0.4, y: 0.3, z: 0.6, large: 0.3 }); }, 0.5); }), // il pioche
});

// ================= Boucle d'or : trop chaud, trop froid, juste bien =================
fiche('boucledor', (v) => ({
  peau: '#FBDCC6', corpulence: 'menue', taille: 1, coupe: 'boucleslongues', cheveux: v.cheveux || '#F2C24A', regard: 'grands', iris: 'bleu', cils: 'naturels', sourcils: 'fins', nez: 'petit', joues: '#F28A8A', bouche: { l: 0.34, style: 'sourire' }, jambes: '#FFF8EE',
  vetements: [['robe', { c: v.c, c2: '#FFFFFF', long: 0.28, evase: 0.24, plis: 10, manche: 0.3, motif: 'carreaux', tablier: '#FFFDF6', jupon: '#FFFDF6' }]],
  plus(p) {
    cuir(p, '#8A4A3A'); if (!p.f.tete) { const n = p.groupe(p.tete, -0.24, p.T.H * 0.98, 0.16); n.rotation.z = 0.3; noeud(p, n, v.c, 1.1, { pans: 0.6 }); }
    const g = prise(p, 0, 0.02, 0.1); g.add(p.piece(geo.boule(26), v.bol || '#3F7FC0', (() => ({ p: [0, 0, 0], s: [0.16, 0.12, 0.16] }))(), 'vernis'), p.piece(geo.cyl(1, 1, 26), v.bol || '#3F7FC0', { p: [0, 0.055, 0], s: [0.165, 0.06, 0.165] }, 'vernis'), p.piece(geo.boule(20), '#F6E2B0', { p: [0, 0.085, 0], s: [0.15, 0.03, 0.15] })); const c = mainG(p, 0, 0.0, 0.05); droit(p, c, [0, 0, -0.35]); c.add(p.piece(geo.cyl(1, 1, 8), '#B98450', { p: [0, 0.1, 0], s: [0.016, 0.32, 0.016] }), p.piece(geo.boule(12), '#B98450', { p: [0, 0.28, 0], s: [0.05, 0.065, 0.025] }));
    let k = 0; p.anime((t, dt) => { k -= dt; if (k < 0) { k = 1.6; if (!p.calme) p.emettre('fumee', 1, { x: 0.3, y: p.hauteur * 0.5, z: 0.4, large: 0.1 }); } });
  },
}), 'Vichy bleu #7FB0E0 | Vichy rose #F09AB0 bol=#E8705A cheveux=#E8B04A | Vichy vert #8CC48A bol=#F0B84A cheveux=#F6D98A', {
  f: 350, v: 'iaie', vit: 1.2, d: (x) => devant(x, 0.3, 0.66, 0.3, -0.9), g: (x) => devant(x, 0.36, 0.72, 0.26, -0.9), repos: REPOS.curieux(1), pense: PENSE.menton('g'), repondu: ATTEND.danse(5.4), joie: JOIE.saute('coeur', 5), peine: PEINE.larmes(), bis: TIC.etire(2.8), salut: SALUT.main('g'),
  tic: geste(4.2, (e, p, x, k) => { const q = floor(k * 3.0), u = (k * 3) % 1; p.g = va(p.g, u < 0.5 ? bouche(x, -0.06, 0.66, 0.1) : devant(x, 0.3, 0.7, 0.36, -0.9), e); p.bouche = u < 0.4 ? 'oh' : ['grimace', 'triste', 'rire'][min(2, q)]; p.yeux = u < 0.4 ? 'ouvert' : ['croix', 'mi', 'joie'][min(2, q)]; p.tz = [0.12, -0.12, 0][min(2, q)] * e; x.une('g' + q, u > 0.3, () => x.dire(['oh', 'hum', 'content'][min(2, q)])); x.une('f', q === 0 && u > 0.4, () => x.emettre('fumee', 4, { y: x.hauteur * 0.8, z: 0.5, large: 0.2 })); }), // trop chaude… trop froide… juste bien
});

// ================= Petit ours : quelqu'un a mangé dans son bol, quelqu'un a cassé sa chaise =================
fiche('petitours', bete(B1.ours, (v, b) => ({
  tete: { ...b.tete, A: b.tete.A * 0.94, H: b.tete.H * 0.95 }, jambe: 0.14,
  habiller(p) {
    enfiler(p, [['salopette', { c: v.c || '#4F7FC0', c3: '#FFE08A' }]]);
    const g = prise(p, 0, 0.0, 0.1); g.rotation.z = 0.5; g.add(p.piece(geo.boule(24), v.bol || '#E8705A', { s: [0.14, 0.105, 0.14] }, 'vernis'), p.piece(geo.cyl(1, 1, 24), v.bol || '#E8705A', { p: [0, 0.05, 0], s: [0.145, 0.05, 0.145] }, 'vernis'), p.piece(geo.boule(18), eclat(v.bol || '#E8705A', 0.6), { p: [0, 0.074, 0], s: [0.13, 0.01, 0.13] })); // vide !
    const c = mainG(p, 0, -0.02, 0.08); droit(p, c, [0, 0, 0.3]); c.add(p.piece(geo.boite(0.15), '#C98F4A', { p: [0, 0.06, 0], s: [0.05, 0.3, 0.05] }, 'cuir'), p.piece(geo.cone(5), '#E8C48A', { p: [0.008, 0.24, 0], s: [0.034, 0.09, 0.034] }), p.piece(geo.cone(5), '#E8C48A', { p: [-0.014, 0.23, 0.01], r: [0, 0, 0.4], s: [0.02, 0.07, 0.02] })); // un pied de chaise
  },
})), [R('a', 'Salopette bleue', '#4F7FC0', { v: { c: '#4F7FC0' } }), R('b', 'Ourson miel', '#E0A24A', { t: Object.fromEntries([]), v: { c: '#C8503E', bol: '#4FA0A8' } }), R('c', 'Salopette verte', '#5F9A5A', { v: { c: '#5F9A5A', bol: '#F0B84A' } })], {
  f: 250, w: 'sawtooth', v: 'uaou', vit: 1.05, d: 'porte', g: (x) => devant(x, 0.4, 0.6, 0.24, -0.9), repos: REPOS.curieux(1.1), pense: PENSE.tempe('g'), repondu: ATTEND.danse(4.6), joie: JOIE.saute('coeur', 4.6), peine: PEINE.larmes(), bis: TIC.etire(2.6), salut: SALUT.main('g'),
  tic: geste(2.8, (e, p, x, k) => { p.d = va(p.d, devant(x, 0.1, 0.86, 0.46, -0.9), e); p.tx = 0.24 * e; p.gy = -0.8; p.o = 1.2; p.yeux = k > 0.5 ? 'triste' : 'ouvert'; p.bouche = k > 0.5 ? 'triste' : 'oh'; p.pz = 0.06; x.une('o', k > 0.3, () => x.dire('oh')); x.une('s', k > 0.6, () => { x.dire('renifle'); x.emettre('hein', 2, { y: x.hauteur + 0.1, large: 0.2 }); }); }), // qui a mangé dans mon bol ?
});

// ================= Les trois petits cochons : la paille, le bois, les briques =================
const cochon = (f) => bete(B1.cochon, (v) => ({ habiller(p) { f(p, v); } })), ROSES = (t) => ({ '#FF9EC4': t, '#F779A6': eclat(t, 0.82) });
fiche('cochonpaille', cochon((p, v) => {
  enfiler(p, [['salopette', { c: v.c || '#E8C65A', jambe: 0.6, c3: '#FFFFFF' }]]);
  if (!p.f.tete) { const o = coiffe(p, { souple: 80, incl: -0.08 }), V = coupole({ ...o, m: 2.8 }, o.A * 0.7, 0.01); o.g.add(p.piece(V.dessus(), (x, y) => (S(y * 60) > 0 ? '#F0D27A' : '#D9B050'), {}, 'toile'), p.piece(bord(o, o.A * 0.6, { ep: 0.03, onde: (a, t) => 0.06 * t * S(a * 3) }), '#E8C65A', {}, 'toile'), p.piece(ourlet(o, 0.045, 0.006, 1.6), '#D3503A', { p: [0, 0.06, 0] })); for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU, r = o.A * 1.6; o.g.add(p.piece(geo.cone(5), '#F0D27A', { p: [C(a) * r, 0.02, S(a) * r * 0.86], r: [0, -a, -PI / 2 + 0.3 * S(i * 5)], s: [0.016, 0.14, 0.016] })); } }
  const g = prise(p, 0, 0.1, 0.05); for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 0.012 * (i % 6); g.add(p.piece(geo.cyl(1, 1, 5), i % 3 ? '#F0D27A' : '#D9AE4A', { p: [C(a) * r * 2, 0.06, S(a) * r * 2], r: [S(a) * 0.32, 0, -C(a) * 0.32], s: [0.012, 0.5, 0.012] })); } g.add(p.piece(geo.tore(0.2), '#B9772F', { p: [0, 0.03, 0], r: [PI / 2, 0, 0], s: 0.07 }));
}), [R('a', 'Rose paille', '#E8C65A', { v: {} }), R('b', 'Salopette corail', '#F08060', { t: ROSES('#FFB6A0'), v: { c: '#F08060' } }), R('c', 'Salopette menthe', '#7FC8A8', { v: { c: '#7FC8A8' } })], {
  f: 290, w: 'square', v: 'ioia', vit: 1.3, d: 'porte', repos: REPOS.presse(5), pense: PENSE.ciel('g'), repondu: ATTEND.danse(6, 1.2), joie: JOIE.danse(7, 'note'), peine: PEINE.larmes(), salut: SALUT.main('g'),
  tic: geste(2.8, (e, p, x, k, s) => { p.g = va(p.g, enLair(x, S(s * 5)), e); p.d = va(p.d, devant(x, 0.3, 0.7, 0.4, -0.7), e); p.dx = 0.1 * S(s * 5) * e; p.rz = 0.1 * S(s * 5) * e; p.yeux = 'joie'; p.bouche = 'oh'; p.b = 0.7; chaque(x, s, 0.9, () => { x.dire('sifflote'); x.emettre('note', 2, { y: x.hauteur, large: 0.3 }); }, 0.3); }),
  bis: geste(2.4, (e, p, x, k) => { const v = k > 0.35 ? e : 0; p.g = va(p.g, [2.3, 0.3, -0.3, 1.1], v); p.d = va(p.d, [2.3, 0.3, -0.3, 1.1], v); p.pz = -0.24 * v; p.rx = -0.12 * v; p.yeux = v > 0.4 ? 'croix' : 'ouvert'; p.bouche = 'oh'; x.une('v', k > 0.3, () => { x.dire('souffle'); x.emettre('sable', 8, { y: x.hauteur * 0.5, large: 0.8 }); }); }), // et le loup souffla
});
fiche('cochonbois', cochon((p, v) => {
  enfiler(p, [['chemise', { c: v.c || '#C8503E', motif: 'carreaux', c2: '#3A2430', manche: 0.6 }], ['short', { c: '#6E4A2E' }]]);
  if (!p.f.tete) { const o = coiffe(p, { souple: 90, incl: -0.08 }), V = coupole({ ...o, m: 2.3 }, o.A * 0.86, 0.02), c = v.bonnet || '#3F6A5A'; o.g.add(p.piece(V.dessus(), c, {}, 'laine'), p.piece(ourlet(o, 0.075, 0.02, 1.2), eclat(c, 1.35), { p: [0, 0.04, 0] }, 'laine'), p.piece(geo.boule(14), eclat(c, 1.5), { p: [0, V.h + 0.03, 0], s: 0.075 }, 'laine')); }
  const g = prise(p, 0, 0.08, 0.04); g.add(p.piece(geo.cyl(1, 1, 10), '#9A6A3A', { p: [0, 0.08, 0], s: [0.026, 0.56, 0.026] }, 'cuir'), p.piece(relief(forme([[0, 0.09], [0.16, 0.15], [0.2, 0.02], [0.17, -0.12], [0, -0.05]]), 0.05, 0.012), '#C9D0DE', { p: [0.0, 0.3, 0] }, 'metal'), p.piece(geo.boite(0.2), '#D3503A', { p: [-0.03, 0.31, 0], s: [0.09, 0.12, 0.07] }, 'metal'));
  const b = mainG(p, 0.02, -0.02, 0.12); droit(p, b, [0, 0.3, 0.15]); for (const [x, y] of [[-0.05, 0], [0.05, 0], [0, 0.085]]) b.add(p.piece(geo.cyl(1, 1, 14), '#A8713E', { p: [x, y, 0], r: [0, 0, PI / 2], s: [0.048, 0.34, 0.048] }, 'cuir'), ...[-1, 1].map((s) => p.piece(geo.cyl(1, 1, 14), '#F0CFA0', { p: [x + s * 0.171, y, 0], r: [0, 0, PI / 2], s: [0.04, 0.006, 0.04], ombre: false })));
}), [R('a', 'Chemise rouge', '#C8503E', { v: {} }), R('b', 'Chemise verte', '#4F8A5A', { t: ROSES('#F7A9B8'), v: { c: '#4F8A5A', bonnet: '#B8562A' } }), R('c', 'Chemise bleue', '#4F7FB0', { v: { c: '#4F7FB0', bonnet: '#E0A83A' } })], {
  f: 240, w: 'square', v: 'oaou', vit: 1.1, d: 'porte', g: (x) => devant(x, 0.34, 0.66, 0.26, -1), repos: REPOS.calme(1.2, 1.4), pense: PENSE.tempe('g'), repondu: ATTEND.bras(), joie: JOIE.saute('confetti', 5.4), peine: PEINE.epaules(), salut: SALUT.doigts('g'), bis: TIC.etire(2.4),
  tic: geste(3, (e, p, x, k, s) => { const a = bat(s * 3.6); p.d = va(p.d, a > 0.45 ? [2.35, 0.1, 0.35, 1.1] : devant(x, 0.2, 0.55, 0.55, -0.5), e); p.tx = 0.18 * (1 - a) * e; p.yeux = 'fache'; p.bouche = 'plat'; chaque(x, s, 0.87, () => { x.dire('clac'); x.emettre('sable', 3, { x: 0.3, y: 0.4, z: 0.6, large: 0.2 }); }, 0.6); }), // il fend du bois
});
fiche('cochonbrique', cochon((p, v) => {
  enfiler(p, [['tshirt', { c: '#FFFFFF' }], ['salopette', { c: v.c || '#3F5A8E', c3: '#F2A13B' }]]);
  if (!p.f.tete) { const o = coiffe(p, { souple: 110, incl: -0.05 }), V = coupole({ ...o, m: 2.4 }, o.A * 0.92, 0.03), c = v.casque || '#F2A73B'; o.g.add(p.piece(V.dessus(), c, {}, 'vernis'), p.piece(bord(o, o.A * 0.2, { ep: 0.04, avant: (a) => 1 + 0.6 * max(0, C(a)) }), c, {}, 'vernis'), p.piece(fuseau(tour(9, (_, i) => { const a = (i / 8 - 0.5) * 2.6; return [0, V.h * C(a) * 0.99 + 0.02, S(a) * o.B * 0.98]; }), 0.035, 0.035, { seg: 24 }), eclat(c, 1.2), {}, 'vernis')); }
  const g = prise(p, 0, 0.08, 0.05); g.add(p.piece(geo.cyl(1, 1, 12), '#B97F3C', { p: [0, 0, 0], s: [0.032, 0.18, 0.032] }, 'cuir'), p.piece(fuseau([[0, 0.09, 0], [0, 0.14, 0.03], [0, 0.18, 0]], 0.014, 0.014), '#AEB6C6', {}, 'metal'), p.piece(relief(forme([[-0.1, 0.16], [0.1, 0.16], [0.02, 0.44], [-0.02, 0.44]]), 0.02, 0.006), '#C9D0DE', {}, 'metal'), p.piece(geo.boule(12), '#D9D4CA', { p: [0, 0.27, 0.02], s: [0.06, 0.07, 0.025] }));
  const b = mainG(p, 0.02, 0.0, 0.12); droit(p, b, [0, 0.35, 0]); for (const y of [-0.06, 0.05]) b.add(p.piece(geo.boite(0.12), y > 0 ? '#C8583A' : '#B84A30', { p: [y * 0.4, y, 0], s: [0.3, 0.1, 0.15] })); b.add(p.piece(geo.boite(0.1), '#E3DED2', { p: [0, -0.005, 0], s: [0.28, 0.02, 0.14] }));
}), [R('a', 'Bleu de travail', '#3F5A8E', { v: {} }), R('b', 'Casque rouge', '#D3443A', { t: ROSES('#F58AAE'), v: { c: '#6A5A4A', casque: '#D3443A' } }), R('c', 'Casque blanc', '#F4F4F0', { v: { c: '#4E7A6A', casque: '#F4F4F0' } })], {
  f: 170, w: 'square', v: 'oeoa', grave: true, vit: 0.9, d: 'porte', g: (x) => devant(x, 0.34, 0.66, 0.26, -1), repos: REPOS.digne(), pense: PENSE.menton('g'), repondu: ATTEND.fier(), joie: JOIE.poing('g'), peine: PEINE.front('g'), salut: SALUT.main('g'), bis: TIC.hoche(),
  tic: geste(3, (e, p, x, k, s) => { p.d = va(p.d, devant(x, 0.16 + 0.16 * S(s * 5), 0.72, 0.46, -0.9), e); p.g = va(p.g, devant(x, 0.18, 0.6, 0.4, -1), e); p.tx = 0.16 * e; p.gy = -0.7; p.yeux = 'mi'; p.bouche = 'repos'; chaque(x, s, 0.62, () => x.dire('tapote')); x.une('t', k > 0.78, () => x.dire('tapote')); }), // une brique, un peu de mortier, une brique
});

// ================= Hansel : la poche pleine de cailloux blancs =================
fiche('hansel', (v) => ({
  peau: '#F6D2B4', corpulence: 'menue', taille: 1.25, coupe: 'bol', cheveux: v.cheveux || '#D9A24A', regard: 'ronds', iris: 'vert', sourcils: 'naturels', nez: 'petit', signe: 'rousseur', bouche: { l: 0.32, style: 'sourire' }, jambes: '#F0E8D8',
  vetements: [['bermuda', { c: v.short || '#5A4A36' }], ['chemise', { c: '#FFFBF0' }], ['gilet', { c: v.c }]],
  plus(p) {
    cuir(p, '#5A3A26', '#D9B98A'); if (!p.f.tete) { const o = coiffe(p, { souple: 100, incl: -0.06 }), V = coupole({ ...o, m: 2.4 }, o.A * 0.62, 0.012), c = eclat(v.c, 0.8); o.g.add(p.piece(V.dessus(), c, {}, 'laine'), p.piece(bord(o, o.A * 0.26, { ep: 0.03, onde: (a, t) => 0.12 * t * t }), c, {}, 'laine'), p.piece(fuseau([[-o.A * 0.8, 0.05, 0.1], [-o.A * 0.95, 0.24, 0.02], [-o.A * 1.1, 0.42, -0.12]], 0.02, 0.008, { milieu: 0.05 }), '#E8705A', { s: [1, 1, 0.5] }, 'plumes')); }
    const g = prise(p, 0, 0.04, 0.09); for (const [x, y, z, r] of [[0, 0, 0, 0.05], [0.06, 0.005, 0.02, 0.04], [-0.055, 0.005, 0.02, 0.042], [0.01, 0.05, 0.01, 0.04], [0.04, 0.03, -0.04, 0.035]]) g.add(p.piece(geo.boule(12), '#FBFAF4', { p: [x, y, z], s: [r, r * 0.8, r * 0.9] }, 'vernis'));
    const B = p.groupe(p.corps, ...surHabit(p, -0.16, 0.34, 0.03)); B.add(p.piece(geo.boite(0.2), eclat(v.short || '#5A4A36', 1.25), { s: [0.15, 0.13, 0.05] }), ...[-0.04, 0, 0.04].map((x) => p.piece(geo.boule(8), '#FBFAF4', { p: [x, 0.07, 0.01], s: 0.028 }, 'vernis')));
  },
}), 'Vert forêt #4F8A4E | Brique #B8563A short=#3F4A5E cheveux=#8A5A32 | Bleu nuit #3F5A8E short=#6E5A42 cheveux=#E8C06A', {
  f: 280, v: 'aoea', vit: 1.1, d: 'porte', repos: REPOS.curieux(1.1), pense: PENSE.marche(1.2), repondu: ATTEND.siffle('g'), joie: JOIE.saute('confetti'), peine: PEINE.epaules(), salut: SALUT.main('g'), bis: TIC.repere('g'),
  tic: geste(2.8, (e, p, x, k, s) => { p.d = va(p.d, k < 0.45 ? devant(x, 0.24, 0.6, 0.4, -0.8) : [1.25, 0.2, -0.5, 1.15], e); p.ry = -0.35 * e; p.tz = -0.12 * e; p.yeux = 'malin'; p.gx = k > 0.45 ? 0.8 : -0.4; pas(p, s, 6, 0.6 * e); [0.5, 0.64, 0.78].forEach((c) => x.une('c' + c, k > c, () => { x.dire('tapote'); x.emettre('sable', 2, { x: 0.5, y: 0.3, large: 0.1 }); })); }), // un caillou, tous les dix pas
});
// ================= Gretel : c'est elle qui a pensé à refermer la porte du four =================
fiche('gretel', (v) => ({
  peau: '#F6D2B4', corpulence: 'menue', taille: 1.15, coupe: 'tresses', cheveux: v.cheveux || '#D9A24A', c2: v.c, regard: 'grands', iris: 'vert', cils: 'naturels', sourcils: 'fins', nez: 'petit', signe: 'rousseur', bouche: { l: 0.32, style: 'sourire' }, jambes: '#FFF6E6',
  vetements: [['robe', { c: v.c, c2: '#FFF6E6', long: 0.32, evase: 0.24, plis: 10, manche: 0.5, tablier: '#FFFBF0', col: -0.03 }]],
  plus(p) {
    cuir(p, '#5A3A26', '#D9B98A'); if (!p.f.tete) { const V = p.T, y = (u) => V.H * (0.9 - 0.7 * doux((abs(u - 0.5) - 0.16) / 0.22)); p.tete.add(p.piece(V.peau(y, V.H * 0.999, 0.08, { nu: 50, nv: 14 }), (x, Y, z) => (S(x * 30) * S(Y * 30 + z * 30) > 0.45 ? '#FFFFFF' : v.c), {}, 'toile')); }
    const g = prise(p, 0, 0.24, 0.06); g.rotation.z = -0.1; g.add(p.piece(geo.cyl(1, 1, 8), '#FFFFFF', { p: [0, -0.1, 0], s: [0.016, 0.34, 0.016] }), p.piece(geo.cyl(1, 1, 30), '#F07A9A', { p: [0, 0.14, 0], r: [PI / 2, 0, 0], s: [0.13, 0.05, 0.13] }, 'vernis'), p.piece(fuseau(tour(44, (k) => { const a = k * 15, r = 0.112 * (1 - k); return [C(a) * r, 0.14 + S(a) * r, 0.032]; }), 0.012, 0.012, { seg: 80, cotes: 6 }), '#FFFFFF', { ombre: false }, 'vernis'));
    const c = mainG(p, 0, -0.04, 0.08); droit(p, c, [0, -0.2, 0.1]); c.add(p.piece(geo.boite(0.2), '#B06A34', { s: [0.17, 0.12, 0.05] })); for (const [x, y, k] of [[-0.05, 0.02, '#FFFFFF'], [0.04, 0.025, '#6FC4E0'], [0, -0.025, '#F2C24A']]) c.add(p.piece(geo.boule(8), k, { p: [x, y, 0.028], s: [0.02, 0.02, 0.012], ombre: false }, 'vernis')); // un morceau de la maison
  },
}), 'Framboise #C8506E | Bleu bleuet #4F78B8 cheveux=#8A5A32 | Vert pomme #7FA84A cheveux=#E8C06A', {
  f: 320, v: 'eaia', vit: 1.15, d: 'porte', g: (x) => devant(x, 0.36, 0.64, 0.2, -1), repos: REPOS.calme(1.2, 1.5), pense: PENSE.menton('g'), repondu: ATTEND.danse(5), joie: JOIE.tourne('etoile', 1), peine: PEINE.front('g'), salut: SALUT.reverence('g'), bis: TIC.cligne(),
  tic: geste(2.6, (e, p, x, k) => { p.g = va(p.g, bouche(x, -0.06, 0.66, 0.06), e); p.bouche = k < 0.4 ? 'oh' : 'parle'; p.yeux = k > 0.4 ? 'joie' : 'ouvert'; p.b = 0.8; p.tz = 0.1 * e; [0.36, 0.52, 0.68].forEach((c) => x.une('c' + c, k > c, () => { x.dire('croque'); x.emettre('sucre', 3, { y: x.hauteur * 0.65, z: 0.5, large: 0.2 }); })); }), // croque, croque, qui grignote ma maison ?
});

// ================= La sorcière de la maison de pain d'épice : myope, gourmande, et pâtissière de talent =================
fiche('sorciereepice', (v) => ({
  peau: v.peau || '#C9BE8E', corpulence: 'moyenne', taille: 1.8, coupe: criniere, cheveux: v.cheveux || '#8A8494', regard: 'endormis', iris: 'rouge', sourcils: 'broussailleux', nez: 'pointu', rides: true, signe: 'grain', joues: '#C8785A', chapeau: true, bouche: { l: 0.4, style: 'sourire' },
  vetements: [['robe', { c: v.c, c2: '#FFFFFF', long: 0.5, evase: 0.3, plis: 9, manche: 0.95, tablier: '#FFF1DE' }]],
  plus(p) {
    cuir(p, '#4A2A1C'); const ch = p.T; p.tete.add(p.piece(fuseau([[0, p.fy(0.38), ch.z(0, p.fy(0.38)) - 0.02], [0, p.fy(0.36), ch.z(0, p.fy(0.36)) + 0.13], [0, p.fy(0.28), ch.z(0, p.fy(0.3)) + 0.19]], 0.06, 0.028, { milieu: 0.052, seg: 14 }), v.peau || '#C9BE8E', {}, 'peau'));
    const h = p.C.H; for (let i = 0; i < 11; i++) { const a = -1.25 + i * 0.25, k = ['#F07A9A', '#6FC4E0', '#F2C24A', '#8CC46A'][i % 4]; bouleA(p, p.gC, k, [S(a) * 0.52, h * 0.36 - 0.44, C(a) * 0.5], 0.036, { ombre: false }, 'vernis'); }
    if (!p.f.tete) { const o = coiffe(p, { souple: 60, incl: -0.06 }), c = '#A8642E'; o.g.add(p.piece(bord(o, o.A * 0.5, { ep: 0.05, onde: (a, t) => 0.05 * t * S(a * 2) }), c, {}, 'tissu'), p.piece(fuseau([[0, 0, 0], [0, 0.26, -0.02], [0.05, 0.52, -0.08], [0.2, 0.7, -0.1]], o.A * 1.02, 0.03, { cotes: 26, seg: 20 }), c, {}, 'tissu')); const L = tour(41, (_, i) => { const a = (i / 40) * TAU, r = o.A * 1.47; return [C(a) * r, 0.05 + 0.02 * S(a * 10), S(a) * r * (o.B / o.A)]; }); o.g.add(p.piece(fuseau(L, 0.03, 0.03, { seg: 120, cotes: 7 }), '#FFFFFF', {}, 'vernis')); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.2; bouleA(p, o.g, ['#F07A9A', '#6FC4E0', '#F2C24A', '#8CC46A'][i % 4], [C(a) * o.A * 1.04, 0.1, S(a) * o.B * 1.04], 0.05, {}, 'vernis'); } } // un chapeau en pain d'épice, bordé de glaçage
    const g = prise(p, 0, 0.24, 0.05); g.add(p.piece(fuseau([[0, -0.4, 0], [0, 0.2, 0], [0.03, 0.36, 0], [0.14, 0.4, 0], [0.19, 0.3, 0], [0.16, 0.22, 0]], 0.032, 0.032, { seg: 40 }), (x, y) => (S((x + y) * 42) > 0 ? '#FFFFFF' : '#D3263A'), {}, 'vernis')); // une canne à sucre d'orge
  },
}), 'Pain d’épice #8A4A6E | Réglisse #3A3246 peau=#B9C49A cheveux=#D8D2DE | Caramel #B8672E peau=#D9C29A cheveux=#6E4A6E', {
  f: 190, w: 'sawtooth', v: 'ieae', vit: 0.95, vib: 0.03, d: 'porte', repos: REPOS.curieux(1.2), pense: PENSE.menton('g'), repondu: ATTEND.siffle('g'), joie: JOIE.danse(4.6, 'sucre'), peine: PEINE.colere('grommelle'), salut: SALUT.doigts('g'), bis: TIC.repere('g'),
  tic: geste(3, (e, p, x, k, s) => { p.g = va(p.g, devant(x, 0.16 + 0.08 * S(s * 8), 0.86, 0.5, -0.7), e); p.pz = 0.18 * e; p.tz = 0.18 * e; p.yeux = 'malin'; p.bouche = 'rire'; p.b = 1 + 0.3 * e; x.une('r', k > 0.2, () => x.dire('ricane')); x.une('p', k > 0.6, () => x.emettre('sucre', 6, { y: x.hauteur * 0.6, z: 0.5, large: 0.5 })); }), // approche, mon petit
});

// ================= Raiponce : une tresse qui fait le tour de la figurine, et sa salade (la raiponce est une mâche) =================
fiche('raiponce', (v) => ({
  peau: '#F9DCC4', corpulence: 'menue', taille: 2.2, coupe: coupe('conte-raiponce', (o) => { const g = o.stries(15, 0.014, 0.4); o.calotte({ ep: 0.055, front: 0.83, creux: 0.14, tempe: 0.28, nuque: 0.02, raie: 0.2, grain: g }); o.meche([[0.12, o.H * 1.0, 0.3], [-0.24, o.H * 0.92, 0.4], [-0.48, o.H * 0.56, 0.3], [-0.54, o.H * 0.3, 0.14]], 0.07, 0.05, { haut: true, milieu: 0.11 }); o.meche([[0.12, o.H * 1.0, 0.3], [0.36, o.H * 0.86, 0.38], [0.52, o.H * 0.5, 0.24]], 0.06, 0.05, { haut: true, milieu: 0.09 }); }), cheveux: v.cheveux || '#F0C24E', regard: 'grands', iris: 'vert', cils: 'longs', sourcils: 'fins', levres: '#D8727E', nez: 'petit', bouche: { l: 0.3, style: 'sourire' },
  vetements: [['robe', { c: v.c, c2: '#F2DDA0', long: 0.7, evase: 0.28, plis: 9, manche: 0.95, col: -0.05, m: 'velours' }]],
  plus(p) {
    escarpins(p, '#8A5A32'); const che = v.cheveux || '#F0C24E', sol = -p.corps.position.y + 0.06, T = p.T, h = p.C.H;
    // la tresse : de la nuque à la hanche, un tour complet par terre, et le bout devant les pieds
    const N = 58, pt = (k) => { if (k < 0.36) { const u = k / 0.36, a = -2.3 + 1.75 * doux(u * 1.6); return [S(a) * (0.36 + 0.26 * u), va(h * 1.04, sol + 0.02, u), C(a) * (0.36 + 0.27 * u)]; } const u = (k - 0.36) / 0.64, a = -0.55 + u * 5.2, r = 0.62 + 0.03 * u; return [S(a) * r, sol, C(a) * r]; }, c2 = eclat(che, 0.84), B = p.groupe(p.corps);
    for (let i = 0; i < N; i++) { const k = i / N, q = pt(k), n = pt(min(0.999, k + 0.012)), d = [n[0] - q[0], n[1] - q[1], n[2] - q[2]], s = i % 2 ? 1 : -1, w = 0.105 * (1 - 0.35 * k), L = Math.hypot(d[0], d[2]) || 1, ox = (-d[2] / L) * s * w * 0.42, oz = (d[0] / L) * s * w * 0.42; const m = p.piece(geo.boule(12), i % 3 ? che : c2, { p: [q[0] + ox, q[1], q[2] + oz], s: [w * 0.78, w * 0.7, w * 1.15] }, 'cheveux'); m.lookAt(n[0] + ox * 0.2, n[1], n[2] + oz * 0.2); B.add(m); if (i % 9 === 5) B.add(p.piece(geo.boule(9), '#FFFFFF', { p: [q[0], q[1] + w * 0.8, q[2]], s: [0.04, 0.022, 0.04], ombre: false }), p.piece(geo.boule(7), '#F2A13B', { p: [q[0], q[1] + w * 0.98, q[2]], s: 0.014, ombre: false })); }
    const e = pt(0.999); B.add(p.piece(geo.tore(0.4), v.c, { p: e, s: 0.06, r: [0, 0.6, 0] }, 'soyeux'), p.piece(fuseau([e, [e[0] - 0.1, e[1], e[2] - 0.02], [e[0] - 0.24, e[1], e[2] - 0.08]], 0.06, 0.01, { milieu: 0.075 }), che, {}, 'cheveux'));
    if (!p.f.tete) { const g = p.groupe(p.tete, 0, T.H * 0.93, 0.02); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.add(p.piece(geo.boule(10), i % 2 ? '#7FB84A' : '#5F9A3A', { p: [C(a) * 0.38, 0, S(a) * 0.36], r: [0, -a, 0.6], s: [0.075, 0.018, 0.045] }, 'feuille')); } }
    const g = prise(p, 0, 0.1, 0.07); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.03 + 0.008 * i; g.add(p.piece(geo.boule(12), i % 2 ? '#7FC04A' : '#5FA83F', { p: [C(a) * r, 0.05 + 0.012 * i, S(a) * r], r: [S(a) * 0.7, 0, -C(a) * 0.7], s: [0.05, 0.11, 0.018] }, 'feuille')); } // un bouquet de raiponces
  },
}), 'Vert mâche #5F8A4A | Bleu de la tour #4F6A9E cheveux=#E8A94A | Rouille #B8623A cheveux=#F6DC8E', {
  f: 320, v: 'aeoa', vit: 0.95, d: 'porte', repos: REPOS.calme(1.1, 1.1), pense: PENSE.ciel('g'), repondu: ATTEND.siffle('g'), joie: JOIE.applaudit('petale'), peine: PEINE.epaules(), tic: TIC.cheveux('g', 2.8), salut: SALUT.main('g'),
  bis: geste(3, (e, p, x, k, s) => { const a = S(s * 6); p.g = va(p.g, devant(x, 0.12, 0.8 + 0.18 * a, 0.42, -0.9), e); p.d = va(p.d, devant(x, 0.12, 0.8 - 0.18 * a, 0.42, -0.9), e); p.tx = 0.2 * e; p.gy = -0.9; p.pz = 0.08 * e; p.yeux = 'ouvert'; p.bouche = 'plat'; x.une('h', k > 0.2, () => x.dire('cri', 'appel')); chaque(x, s, 0.55, () => x.dire('froufrou')); }), // elle lance sa chevelure, puis la remonte
});

// ================= Le prince-grenouille : la couronne, la boule d'or, une promesse à tenir =================
fiche('princegrenouille', bete(B1.grenouille, (v) => ({
  habiller(p) {
    const c = v.c || '#7A2F5E', h = p.C.H, A = p.C.a(h * 0.6); couronne(p, OR, { r: 0.21, h: 0.24, perle: '#5FB8E0', incl: -0.12, dy: 0.04 });
    const g = drape(p, p.gC, { profil: [[h * 0.86, A * 0.8], [h * 0.74, A + 0.07], [h * 0.05, A + 0.26]], ouvre: (t) => 0.95 + 0.4 * t, c, c2: '#FFF6EA', plis: 7, creux: 0.03, mat: 'velours', ourle: 0.045, cOurle: '#FFFBF2' }); p.ballant(g, { raideur: 60, amorti: 4, force: 0.3 }); p.gC.add(p.piece(p.C.anneau(h * 0.82, 0.06, 0.05), '#FFFBF2', {}, 'laine'));
    const o = prise(p, 0, 0.12, 0.08); o.add(p.piece(geo.boule(28), '#F2C24A', { s: 0.13 }, 'metal')); const e = luit(p, o, relief(etoile(4, 1, 0.28), 0.2, 0.05), '#FFFFFF', { p: [0.06, 0.08, 0.1], s: 0.045 }); p.anime((t) => { e.scale.setScalar(0.045 * (0.6 + 0.5 * bat(t * 2))); });
  },
})), [R('a', 'Vert étang', '#6FBF4A', { v: {} }), R('b', 'Bleu royal', '#3F5AA8', { v: { c: '#3F5AA8' } }), R('c', 'Rouge couronne', '#B8303E', { v: { c: '#B8303E' } })], {
  f: 150, w: 'square', v: 'oaoa', vit: 0.95, d: 'porte', repos: REPOS.digne(), pense: PENSE.menton('g'), repondu: ATTEND.fier(), joie: JOIE.saute('coeur', 5), peine: PEINE.larmes(), salut: SALUT.reverence('g'), bis: SALUT.bisou('g', 2.4),
  tic: geste(2.6, (e, p, x, k, s) => { p.d = va(p.d, devant(x, 0.36, 0.7 + 0.24 * bat(s * 3.6), 0.4, -0.8), e); p.gy = 0.8 * bat(s * 3.6); p.gx = 0.6; p.yeux = 'ouvert'; p.bouche = 'oh'; p.dy = 0.04 * bat(s * 3.6) * e; chaque(x, s, 0.87, () => { x.dire('eclat'); x.emettre('eclat', 2, { x: 0.4, y: x.hauteur * 0.7, z: 0.4, large: 0.1 }); }, 0.3); }), // il lance la boule d'or
});

// ================= La petite sirène d'Andersen : une queue de poisson, une couronne de lys blancs, huit huîtres, et pas un mot =================
fiche('petitesirene', (v) => ({
  peau: '#F4E3DC', corpulence: 'menue', taille: 2, coupe: coupe('conte-sirene', (o) => { const g = o.stries(12, 0.02, 1.6); o.calotte({ ep: 0.06, front: 0.84, creux: 0.16, tempe: 0.2, nuque: 0, raie: 0.15, grain: g }).rideau({ bas: -0.66, avant: 0.14, ouvre: 0.12, onde: 0.05, grain: g, dents: 0.1 }); cotes((s) => o.meche([[s * 0.04, o.H * 0.99, 0.3], [s * 0.34, o.H * 0.86, 0.42], [s * 0.55, o.H * 0.42, 0.3], [s * 0.5, -0.04, 0.34], [s * 0.6, -0.34, 0.32], [s * 0.5, -0.56, 0.34]], 0.06, 0.03, { milieu: 0.11 })); }), cheveux: v.cheveux || '#D8E0C8', regard: 'grands', iris: 'bleu', cils: 'longs', sourcils: 'fins', levres: '#D8808A', nez: 'petit', bouche: { l: 0.26 },
  vetements: [['tunique', { c: v.haut || '#EAF2F0', c2: '#FFFFFF', manche: 0.3, long: 0.05 }]],
  plus(p) {
    const c = v.c, c2 = eclat(c, 1.35), h = p.C.H, sol = -p.corps.position.y, A = p.C.A; const ec = (x, y, z) => { const a = Math.atan2(x, z); return S(a * 16 + (floor(y * 17) % 2) * PI) * S(y * 53) > 0.35 ? c2 : c; };
    p.gC.add(p.piece(new THREE.LatheGeometry(tour(17, (k) => { const t = k * (17 / 16); return new THREE.Vector2(max(0.02, va(A + 0.045, 0.13, doux(t)) + 0.035 * S(t * PI)), va(h * 0.36, sol + 0.1, t)); }), parts(p, 40, 18)), ec, {}, 'mouille')); // la queue, à la place des jambes
    const q = p.groupe(p.gC, 0, sol + 0.12, 0.08); cotes((s) => { const g = p.groupe(q); g.add(p.piece(relief(forme([[0, 0.05], [s * 0.18, 0.07], [s * 0.46, 0.2], [s * 0.52, 0.12], [s * 0.42, 0.0], [s * 0.34, -0.07], [s * 0.12, -0.1], [0, -0.07]]), 0.035, 0.016), c2, { r: [-0.35, 0, 0], p: [0, 0, 0.06] }, 'mouille')); p.anime((t, dt, Q) => { g.rotation.y = s * (0.25 + 0.3 * S(t * 2.4 + 0.4) * (0.4 + max(0, Q.ai))); }); });
    p.gC.add(p.piece(fuseau(tour(49, (_, i) => { const a = (i / 48) * TAU; return [S(a) * (A + 0.05), h * 0.35 + 0.02 * S(a * 9), C(a) * (A + 0.05) * p.C.D * 1.06]; }), 0.03, 0.03, { seg: 120, cotes: 7 }), '#FFFFFF', {}, 'vernis')); for (let i = 0; i < 8; i++) { const a = -1.2 + i * 0.34; bouleA(p, p.gC, '#C9C2BC', [S(a) * (A + 0.07), h * 0.26 + 0.02 * S(i * 3), C(a) * (A + 0.05)], [0.05, 0.04, 0.03], { r: [0, a, 0.3] }, 'vernis'); }
    if (!p.f.tete) { const g = p.groupe(p.tete, 0, p.T.H * 0.92, 0.02); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + 0.35, F = p.groupe(g, C(a) * 0.4, 0.02, S(a) * 0.38); F.rotation.set(0, -a + PI / 2, 0); for (let j = 0; j < 5; j++) { const b = (j / 5) * TAU; F.add(p.piece(geo.boule(8), '#FFFFFF', { p: [C(b) * 0.036, S(b) * 0.036, 0.02], r: [0, 0, b], s: [0.045, 0.02, 0.014] })); } F.add(p.piece(geo.boule(8), '#F6E6A0', { p: [0, 0, 0.034], s: 0.018 }, 'vernis')); } } // des lys blancs, une demi-perle dans chaque pétale
    const g = prise(p, 0, 0.12, 0.08); g.add(p.piece(geo.boule(18), '#F6F1EA', { p: [0, -0.02, 0], s: [0.09, 0.03, 0.08] }, 'vernis'), p.piece(geo.boule(16), '#FFFFFF', { p: [0, 0.04, 0], s: 0.05 }, 'vernis')); // la perle
  },
}), 'Bleu du large #3F8AA8 | Vert d’algue #4E9A7A haut=#F6EEDA cheveux=#C8B27A | Mauve des grands fonds #6A5AA8 haut=#E6EEF8 cheveux=#3E5A6E', {
  f: 340, v: 'aeae', vit: 0.8, d: 'porte', base: (t, p) => { p.jg = [0, 0, 0, 0.7]; p.jd = [0, 0, 0, 0.7]; }, repos: (t, p, x) => { p.dy = 0.05 + 0.04 * S(t * 1.5); p.rz = 0.05 * S(t * 1.1); p.tz = 0.1 * S(t * 1.1 + 1); p.ty = 0.2 * S(t * 0.5); p.g = [0.5 + 0.2 * S(t * 1.5), 0.3, 0.2 * S(t * 1.2), 1]; p.ai = 0.4; void x; }, pense: PENSE.ciel('g'), repondu: ATTEND.danse(3, 1), joie: JOIE.tourne('bulle', 2), peine: PEINE.larmes(), salut: SALUT.bisou('g'), bis: TIC.objet('eclat', 'bulle'),
  tic: geste(3, (e, p, x, k) => { p.g = va(p.g, vise(x, 0.1, x.c.pivot - 0.02, 0.5, -1.2), e); p.bouche = k > 0.25 && k < 0.6 ? 'oh' : 'repos'; p.yeux = k > 0.6 ? 'triste' : 'ouvert'; p.tz = 0.12 * e; p.dy = 0.05; x.une('b', k > 0.3, () => x.emettre('bulle', 6, { y: x.hauteur * 0.7, z: 0.5, large: 0.2 })); }), // elle veut parler : rien que des bulles
}, { sansJambes: true });

// ================= Le vilain petit canard : tout gris, tout seul, et déjà un reflet de cygne =================
const DUVET = '#A8A6B0';
fiche('vilaincanard', {
  matiere: 'fourrure', fond: DUVET, tete: { A: 0.6, H: 0.96, D: 0.94, m: 2.15, n: 2 }, tronc: { A: 0.46, H: 0.72, D: 1.02, m: 2.2, k: -0.1 }, pivot: 0.58, cou: 0.7, jambe: 0.14,
  peindreT(t) { t.ovale(0, 0.3, 0.4, 0.26, '#C6C4CC'); t.fondu(0.7, 1, '#8E8C98'); }, peindreC(t) { t.ovale(0, 0.4, 0.3, 0.34, '#CFCDD6'); },
  yeux: [[0.27, 0.55, 0.1, 0.145]], bouche: { bec: true, y: 0.3 }, joues: { x: 0.42, y: 0.36, l: 0.15, c: '#C99AA8' },
  bras: { y: 0.62, l: 0.26, r: 0.14, r1: 0.12, plat: 0.5, batirMain(p, g, s, br) { [-0.08, 0, 0.08].forEach((x, i) => p.chair.boule(g, i % 2 ? '#9C9AA6' : '#8E8C98', { p: [x, -0.05 - (i === 1 ? 0.04 : 0), 0], s: [0.055, 0.12, 0.05], r: [0, 0, x * 2.4], br, k: 0.05 })); } },
  pattes: { r: 0.07, c: '#5E5A6A', x: 0.17, batir(p, g) { for (const a of [-0.5, 0, 0.5]) g.add(p.piece(geo.boule(12), '#5E5A6A', { p: [S(a) * 0.12, -0.01, 0.05 + C(a) * 0.1], s: [0.06, 0.03, 0.12], r: [0, a, 0] })); g.add(p.piece(geo.boule(12), '#5E5A6A', { p: [0, -0.012, 0.1], s: [0.13, 0.022, 0.11] })); } }, chapeau: { r: 0.72, incl: -0.05 },
  batir(p) {
    bec(p, 0.35, 0.27, 0.2, 0.4, '#E3A24E', '#C47E34'); p.paire((s) => p.nez.add(p.piece(geo.boule(8), '#2E2B38', { p: [s * 0.05, p.fy(0.4), p.T.z(0, p.fy(0.38)) + 0.17], s: [0.016, 0.02, 0.012], ombre: false })));
    if (!p.f.tete) { const g = p.groupe(p.tete, 0, p.T.H - 0.02, 0); for (const [a, l] of [[-0.5, 0.18], [0, 0.26], [0.45, 0.2]]) p.chair.tube(g, [[0, -0.06, 0], [S(a) * l * 0.5, l * 0.6, 0], [S(a) * l * 1.2, l, 0.03]], 0.05, 0.016, '#8E8C98', { br: p.chair.branche(), k: 0.06, poil: 0.15 }); p.ballant(g, { force: 0.5 }); }
    queue(p, [[0, 0.02, 0.05], [0, 0.08, -0.1], [0, 0.22, -0.2]], 0.14, 0.03, '#8E8C98', { y: 0.3 });
  },
  habiller(p) { // la flaque, et le cygne qu'il y voit
    const g = p.groupe(p.objet, 0, 0.012, 0.5); g.add(p.piece(geo.cyl(1, 1, 36), '#8FC8E8', { s: [0.42, 0.012, 0.24] }, 'vernis')); image(p, g, 0.44, 0.3, (q, W, Q) => { q.fillStyle = '#8FC8E8'; q.fillRect(0, 0, W, Q); q.strokeStyle = '#FFFFFF'; q.fillStyle = '#FFFFFF'; q.lineWidth = 20; q.beginPath(); q.moveTo(W * 0.42, Q * 0.62); q.bezierCurveTo(W * 0.28, Q * 0.42, W * 0.5, Q * 0.36, W * 0.4, Q * 0.18); q.stroke(); q.beginPath(); q.ellipse(W * 0.58, Q * 0.66, W * 0.23, Q * 0.18, -0.15, 0, 7); q.fill(); q.beginPath(); q.arc(W * 0.38, Q * 0.18, 16, 0, 7); q.fill(); q.fillStyle = '#F2913B'; q.beginPath(); q.moveTo(W * 0.33, Q * 0.16); q.lineTo(W * 0.22, Q * 0.23); q.lineTo(W * 0.33, Q * 0.25); q.fill(); }, { p: [0, 0.009, 0], r: [-PI / 2, 0, 0] });
  },
}, [R('a', 'Duvet gris', DUVET), R('b', 'Duvet d’orage', '#6E7488', { t: { [DUVET]: '#6E7488', '#8E8C98': '#565C70', '#9C9AA6': '#626880', '#C6C4CC': '#A4AABC', '#CFCDD6': '#B0B6C8' } }), R('c', 'Presque cygne', '#F1F2F6', { t: { [DUVET]: '#F1F2F6', '#8E8C98': '#D8DAE4', '#9C9AA6': '#E4E6EE', '#C6C4CC': '#FFFFFF', '#CFCDD6': '#FFFFFF', '#E3A24E': '#F2913B', '#C47E34': '#D9732A' } })], {
  f: 300, w: 'square', v: 'oeoe', vit: 1, repos: REPOS.timide(), pense: PENSE.ciel('g'), repondu: ATTEND.danse(4.6, 1.2), peine: PEINE.larmes(), salut: SALUT.main('g'),
  joie: (t, p, x) => { const s = S(t * 13), k = doux(t / 0.5); p.dy = 0.22 * k + 0.06 * S(t * 6.5); p.g = [1.7 + 0.6 * s, 0.1, 0.1, 1.3]; p.d = [1.7 + 0.6 * s, 0.1, 0.1, 1.3]; p.tx = -0.16; p.yeux = 'joie'; p.bouche = 'rire'; p.jg = [0.1, 0, -0.5, 1]; p.jd = [0.1, 0, -0.5, 1]; p.ry = 0.3 * S(t * 1.6); x.une('c', t > 0.1, () => x.dire('cri', 'content')); chaque(x, t, 0.7, () => x.emettre('plume', 3, { y: x.hauteur * 0.7, large: 0.8 })); }, // il déploie ses ailes : il vole !
  tic: geste(3, (e, p, x, k) => { p.tx = 0.4 * e; p.pz = 0.12 * e; p.gy = -1; p.o = k > 0.45 ? 1.3 : 1; p.yeux = k > 0.45 ? 'etoile' : 'triste'; p.bouche = k > 0.45 ? 'oh' : 'repos'; p.g = va(p.g, [0.7, 0.2, -0.4, 1], e); p.d = va(p.d, [0.7, 0.2, -0.4, 1], e); x.une('o', k > 0.45, () => { x.dire('wahou'); x.emettre('eclat', 5, { y: 0.4, z: 0.7, large: 0.5 }); }); }), // il se regarde dans la flaque
  bis: geste(1.8, (e, p, x, k, s) => { p.rz = 0.14 * S(s * 22) * e; p.tz = -0.18 * S(s * 22) * e; p.yeux = 'ferme'; p.g = va(p.g, [0.8 + 0.2 * S(s * 24), 0.2, 0, 1], e); p.d = va(p.d, [0.8 + 0.2 * S(s * 24), 0.2, 0, 1], e); x.une('f', k > 0.15, () => { x.dire('froufrou'); x.emettre('goutte', 6, { y: x.hauteur * 0.7, large: 0.7 }); }); }),
});

// ================= Le stoïque soldat de plomb : une seule jambe, faute de plomb, et il tient quand même debout =================
fiche('soldatplomb', (v) => ({
  peau: '#EFC9AE', corpulence: 'menue', taille: 2.1, coupe: 'rase', cheveux: '#3A2A22', regard: 'boutons', sourcils: 'naturels', nez: 'petit', joues: '#E8606A', pilosite: 'guidon', chapeau: true, bouche: { l: 0.24, style: 'mince' },
  vetements: [['pantalon', { c: v.pantalon || '#2F4A8E' }], ['veste', { c: v.c, c2: '#F2C24A', c3: OR }]],
  plus(p) {
    const h = p.C.H, b = '#FFFFFF'; if (!p.f.pieds) cuir(p, '#1E1B26'); // sa jambe unique : l'autre est cachée dans le socle
    p.jambes?.[0]?.g && (p.jambes[0].g.visible = true); const s = p.groupe(p.objet, 0, 0.02, 0); s.add(p.piece(geo.cyl(1, 1.06, 40), '#8E95A6', { p: [0, -0.005, 0], s: [0.46, 0.04, 0.36] }, 'metal'));
    cotes((k) => p.corps.add(p.piece(fuseau([[k * 0.2, h * 0.9, p.C.z(0.2, h * 0.88) + 0.03], [0, h * 0.6, p.C.z(0, h * 0.6) + 0.055], [-k * 0.24, h * 0.32, p.C.z(0.22, h * 0.32) + 0.05]], 0.026, 0.026, { seg: 20 }), b, { s: [1, 1, 1] }, 'tissu'))); bouleA(p, p.corps, OR, surHabit(p, 0, 0.6, 0.06), [0.045, 0.05, 0.02], {}, 'metal');
    p.paire((k) => { const g = p.groupe(p.corps, k * p.C.a(h * 0.84) * 1.02, h * 0.9, 0); g.add(p.piece(geo.boule(16), OR, { s: [0.11, 0.035, 0.09] }, 'metal')); for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 3; g.add(p.piece(geo.cyl(1, 1, 6), OR, { p: [k * C(a) * 0.09, -0.05, S(a) * 0.08], s: [0.012, 0.08, 0.012] }, 'metal')); } });
    if (!p.f.tete) { const o = coiffe(p, { souple: 140 }), c = '#23202C'; o.g.add(p.piece(geo.cyl(1.08, 0.94, 34), c, { p: [0, 0.24, 0], s: [o.A * 1.0, 0.46, o.B * 1.0] }, 'velours'), p.piece(ourlet(o, 0.045, 0.012, 1.4), OR, { p: [0, 0.03, 0] }, 'metal'), p.piece(geo.tore(0.07), v.c, { p: [0, 0.45, 0], r: [PI / 2, 0, 0], s: [o.A * 1.06, o.B * 1.06, 0.3] }), p.piece(relief(etoile(8, 1, 0.6), 0.2, 0.06), OR, { p: [0, 0.24, o.B * 1.02], s: 0.1 }, 'metal'), p.piece(bord(o, o.A * 0.34, { ep: 0.03, ang: [-0.9, 0.9], onde: (a, t) => -0.12 * t }), c, { p: [0, 0.03, 0] }, 'vernis'), p.piece(fuseau([[0, 0.46, o.B * 0.7], [0, 0.62, o.B * 0.72], [0, 0.8, o.B * 0.66]], 0.05, 0.03, { milieu: 0.085 }), '#FFFFFF', {}, 'plumes')); }
    const g = prise(p, 0, 0.12, 0.04); g.add(p.piece(geo.boite(0.1), '#7A4A28', { p: [0, -0.12, 0], s: [0.07, 0.34, 0.05] }, 'cuir'), p.piece(geo.cyl(1, 1, 10), '#8E95A6', { p: [0, 0.3, 0], s: [0.02, 0.66, 0.02] }, 'metal'), p.piece(geo.cone(6), '#C9D0DE', { p: [0, 0.72, 0], s: [0.018, 0.2, 0.01] }, 'metal'), p.piece(geo.cyl(1, 1, 10), OR, { p: [0, 0.1, 0], s: [0.03, 0.03, 0.03] }, 'metal'));
    p.fixe = true;
  },
}), 'Rouge et bleu #C8283A | Bleu de garde #2F5AA8 pantalon=#F0F0F4 | Vert de chasseur #3A7A56 pantalon=#D8C8A0', {
  f: 150, w: 'square', v: 'aeoa', vit: 1, d: 'porte', g: 'pend', base: (t, p) => { p.jg = [0.02, 0, -1.25, 0.72]; p.jd = [-0.16, 0, 0, 1]; }, // debout sur une jambe, toujours
  repos: (t, p) => { p.tx = -0.06; p.e = 1.02; p.ty = [0, 0.35, -0.35][floor(t / 1.6) % 3]; p.gx = [0, 0.7, -0.7][floor(t / 1.6) % 3]; p.rz = 0.018 * S(t * 2.4); }, pense: PENSE.tempe('g'), repondu: (t, p) => { p.g = [0.12, 0, 0, 1]; p.tx = -0.1; p.yeux = t % 3 > 2.4 ? 'ferme' : 'ouvert'; p.rz = 0.03 * S(t * 2); }, joie: JOIE.poing('g', 'coeur'),
  peine: (t, p, x) => { const k = doux((t - 0.4) / 0.6); p.rz = 0.3 * k * (1 - doux((t - 2.2) / 0.5)); p.dx = 0.12 * k * (1 - doux((t - 2.2) / 0.5)); p.g = va(p.g, [1.9, 0.2, 0, 1.1], k); p.yeux = 'triste'; p.bouche = 'plat'; x.une('c', t > 0.5, () => x.dire('oh')); x.une('d', t > 2.4, () => x.dire('soupir')); }, // il penche, mais il ne tombe pas
  tic: geste(2.6, (e, p, x, k) => { p.g = va(p.g, vise(x, x.w * 0.62, x.c.pivot + x.T.H * 0.74, 0.5, -1.1), e); p.tx = -0.12 * e; p.yeux = 'ouvert'; p.bouche = 'plat'; p.e = 1 + 0.03 * e; x.une('c', k > 0.2, () => x.dire('clac')); x.une('d', k > 0.8, () => x.dire('clac')); }), // au garde-à-vous
  bis: TIC.coeur(2.6), salut: geste(2, (e, p, x, k) => { p.g = va(p.g, vise(x, x.w * 0.62, x.c.pivot + x.T.H * 0.74, 0.5, -1.1), e); p.yeux = k > 0.5 ? 'joie' : 'ouvert'; x.une('c', k > 0.2, () => x.dire('cri', 'appel')); }),
});

// ================= La princesse au petit pois : vingt matelas, vingt édredons, et une très mauvaise nuit =================
fiche('princessepois', (v) => ({
  peau: '#F7D3C2', corpulence: 'menue', taille: 1.7, coupe: 'herisse', cheveux: v.cheveux || '#C8743A', regard: 'endormis', iris: 'violet', cils: 'longs', sourcils: 'fins', nez: 'petit', joues: '#EFA0A0', bouche: { l: 0.3, style: 'mince' },
  vetements: [['robe', { c: v.c, c2: '#FFFFFF', long: 0.5, evase: 0.2, plis: 11, manche: 0.92, motif: 'pois', col: 0 }]],
  plus(p) {
    cotes((s) => p.decal(s * p.c.yeux[0][0], p.fy(0.3), 0.24, 0.08, (q, W, Q) => { const g = q.createRadialGradient(W / 2, Q / 2, 2, W / 2, Q / 2, W * 0.46); g.addColorStop(0, 'rgba(120,80,130,.6)'); g.addColorStop(1, 'rgba(120,80,130,0)'); q.fillStyle = g; q.fillRect(0, 0, W, Q); }, 128, 0.006)); // des cernes
    couronne(p, OR, { r: 0.2, h: 0.2, perle: '#7FC04A', incl: -0.36, x: 0.14, dy: 0.05 });
    // la pile de matelas : elle y est encore montée
    const M = p.groupe(p.objet, 0, 0, -0.52), K = ['#F2A0B4', '#8FC8E8', '#F6D98A', '#A8D89A', '#C8B0E8', '#F6B48A', '#FFFFFF']; for (let i = 0; i < 12; i++) { const y = 0.05 + i * 0.098, r = 0.02 * S(i * 4.1); M.add(p.piece(geo.boite(0.3), K[i % 7], { p: [r, y, 0], r: [0, r * 1.5, 0.012 * S(i * 2)], s: [1.02, 0.1, 0.4] }, 'tissu')); } M.add(p.piece(geo.boule(10), '#6FBF3A', { p: [0.4, 0.012, 0.24], s: 0.03 }, 'vernis'));
    const g = prise(p, 0, 0.14, 0.09); g.add(p.piece(geo.boule(20), '#7FC83F', { s: 0.058 }, 'vernis')); luit(p, g, relief(etoile(4, 1, 0.28), 0.2, 0.05), '#FFFFFF', { p: [0.03, 0.05, 0.05], s: 0.025 }); // le coupable
    const o = mainG(p, 0.06, -0.12, 0.06); droit(p, o, [0, 0.4, 0.35]); o.add(p.piece(geo.boite(0.45), '#FFFDF6', { s: [0.34, 0.24, 0.13] }, 'tissu')); if (!p.f.pieds) cuir(p, '#F2A0B4');
  },
}), 'Pois verts #DDEBC8 | Pois roses #F9D6DE cheveux=#5A3A2A | Pois bleus #CFE2F4 cheveux=#F0D08A', {
  f: 310, v: 'eaeo', vit: 0.85, d: 'porte', g: (x) => devant(x, 0.4, 0.62, 0.14, -1), repos: REPOS.zen(), pense: PENSE.menton('g'), repondu: ATTEND.bras(), joie: JOIE.saute('etoile', 4.4), peine: PEINE.colere('grommelle'), salut: SALUT.reverence('g'), bis: TIC.etire(3),
  tic: geste(3, (e, p, x, k, s) => { p.g = va(p.g, [0.7, -1.4, -0.7, 1], e); p.tx = -0.16 * e; p.rx = -0.08 * e; p.yeux = 'croix'; p.bouche = 'grimace'; p.rz = 0.05 * S(s * 8) * e; p.d = va(p.d, devant(x, 0.4, 0.95, 0.4, -0.8), e); x.une('a', k > 0.2, () => { x.dire('oh'); x.emettre('eclair', 3, { y: x.hauteur * 0.5, large: 0.6 }); }); x.une('b', k > 0.7, () => x.dire('soupir')); }), // aïe, le dos : elle l'a senti à travers vingt matelas
});

// ================= Pinocchio, d'après Collodi (1883) : habit de papier à fleurs, souliers d'écorce, bonnet de mie de pain =================
fiche('pinocchio', (v) => ({
  peau: v.bois || '#D9A868', corpulence: 'menue', taille: 1.35, coupe: 'degrade', cheveux: v.cheveux || '#6E3F22', regard: 'boutons', sourcils: 'arques', nez: 'petit', joues: '#D8684A', bouche: { l: 0.44, style: 'large' }, chapeau: true,
  peindreT(t) { const c = eclat(v.bois || '#D9A868', 0.86); for (const y of [0.16, 0.3, 0.72, 0.84]) t.trait([[-1, y], [-0.4, y + 0.03], [0.1, y - 0.02], [0.6, y + 0.02], [1, y]], 0.012, c, { tour: true }); t.ovale(0.42, 0.74, 0.07, 0.05, c); },
  vetements: [['bermuda', { c: v.short || '#E8D9B0', motif: 'fleurs' }], ['chemise', { c: v.c, motif: 'fleurs', c2: '#D3503A', manche: 0.6 }]],
  plus(p) {
    const b = v.bois || '#D9A868', d = eclat(b, 0.78); if (!p.f.pieds) souliers(p, { c: '#7A5232', sem: '#4A2E1A' });
    p.bras.forEach((k) => k.os?.slice(1, 3).forEach((o) => o.add(p.piece(geo.boule(14), d, { s: p.c.bras.r * 1.25 }, 'cuir')))); // les rotules
    // le nez : il s'allonge avec le canal « ai »
    const y = p.fy(0.37), g = p.groupe(p.tete, 0, y, p.T.z(0, y) - 0.02); g.rotation.x = -0.08; const n = p.piece(geo.cyl(0.72, 1, 16), b, { r: [PI / 2, 0, 0] }, 'cuir'), e = p.piece(geo.boule(12), eclat(b, 1.08), {}, 'cuir'), F = p.groupe(g); n.userData.libre = e.userData.libre = true; F.add(p.piece(geo.boule(10), '#6FA84A', { p: [0.05, 0.06, 0], r: [0, 0, -0.7], s: [0.06, 0.014, 0.034], ombre: false }, 'feuille'), p.piece(fuseau([[0, 0, 0], [0.01, 0.03, 0], [0.03, 0.055, 0]], 0.01, 0.008), d)); g.add(n, e); let l = 0.2;
    p.anime((t, dt, q) => { l += (0.2 + 0.62 * max(0, q.ai) - l) * min(1, dt * 7); n.scale.set(0.045, l, 0.045); n.position.z = l / 2; e.position.z = l; e.scale.setScalar(0.036); F.position.set(0, 0.03, l * 0.72); F.scale.setScalar(max(0.001, doux((l - 0.4) / 0.3))); });
    if (!p.f.tete) { const o = coiffe(p, { souple: 80, incl: -0.08 }), c = '#F2E2BC'; o.g.add(p.piece(fuseau([[0, -0.03, 0], [0, 0.2, 0], [0.02, 0.42, -0.02], [0.04, 0.56, -0.03]], o.A * 1.04, 0.04, { cotes: 24, seg: 14 }), (x, y, z) => (S(x * 40) * S(y * 37) * S(z * 41) > 0.3 ? '#E0C48E' : c), {}, 'pate'), p.piece(ourlet(o, 0.055, 0.012, 1), '#C98F4A', { p: [0, 0.02, 0] }, 'pate')); }
    const L = prise(p, 0, 0.14, 0.06); L.rotation.y = -0.2; livre(p, ['A B C'], '#C8503E', { w: 0.24, h: 0.3, ep: 0.05, t: 60, g: L });
  },
}), 'Papier fleuri #7FA8C8 | Papier vert #8CB88A bois=#C8905A cheveux=#2E221C | Papier mauve #C8A8D8 bois=#E8C08A cheveux=#A8562A', {
  f: 320, w: 'square', v: 'iaia', vit: 1.25, d: 'porte', repos: (t, p, x) => { REPOS.curieux(1.1)(t, p, x); p.rz = 0.03 * S(t * 3); }, pense: PENSE.tempe('g'), repondu: ATTEND.siffle('g'), joie: JOIE.robot(), peine: PEINE.larmes(), salut: SALUT.main('g'),
  tic: geste(3.6, (e, p, x, k) => { const q = floor(k * 4); p.ai = min(1, max(0, (k - 0.12) * 1.5)) * (k < 0.86 ? 1 : 0); p.bouche = (k * 14) % 1 > 0.5 && k < 0.6 ? 'parle' : 'plat'; p.gx = 0; p.gy = k > 0.35 ? -0.2 : 0.4; p.yeux = k > 0.55 ? 'croix' : 'ouvert'; p.g = va(p.g, coeurDroit(x), e * (k < 0.6 ? 1 : 0)); p.tx = -0.1 * e; [0.2, 0.36, 0.52].forEach((c) => x.une('n' + c, k > c, () => x.dire('boing', 0.8 + c))); void q; }), // promis juré, c'est la vérité
  bis: geste(2.4, (e, p, x, k, s) => { const q = floor(s * 5); p.g = va(p.g, q % 2 ? [1.6, -1.4, 0.2, 1] : [1.6, 1.2, 0.2, 1], e); p.d = va(p.d, q % 2 ? [1.6, 1.2, 0.2, 1] : [1.6, -1.4, 0.2, 1], e); p.jg = [0.1, 0, q % 2 ? 0.7 : 0, 1]; p.jd = [0.1, 0, q % 2 ? 0 : 0.7, 1]; p.dy = 0.05; p.yeux = 'joie'; p.bouche = 'rire'; x.une('c' + q, true, () => x.dire('clic')); }), // une marionnette sans fils
});
function coeurDroit(x) { return vise(x, -0.02, H(x) * 0.66, x.c.tronc.A * 0.86 + 0.14, -1.5); }

// ================= Peter Pan, d'après Barrie : vêtu de feuilles mortes et de résine, toutes ses dents de lait, et une ombre recousue =================
fiche('peterpan', (v) => ({
  peau: '#F2C8A2', corpulence: 'menue', taille: 1.4, coupe: 'boucle', cheveux: v.cheveux || '#B8702E', regard: 'grands', iris: 'gris', sourcils: 'arques', nez: 'petit', signe: 'rousseur', bouche: { l: 0.46, style: 'large' },
  vetements: [['legging', { c: v.bas || '#7A5A36' }], ['tunique', { c: v.c, c2: eclat(v.c, 0.7), manche: 0.3, long: 0.14 }]],
  plus(p) {
    const K = [v.c, eclat(v.c, 1.3), '#C8752E', '#E0A83A', '#8A9A3E'], h = p.C.H; if (!p.f.pieds) cuir(p, '#6E4A2A'); const feuille = (g, x, y, z, a, l, c, rx = 0) => g.add(p.piece(geo.boule(10), c, { p: [x, y, z], r: [rx, 0, a], s: [l * 0.42, l, 0.012] }, 'feuille'), p.piece(geo.cyl(1, 1, 5), eclat(c, 0.7), { p: [x, y, z + 0.012], r: [rx, 0, a], s: [0.004, l * 1.8, 0.004], ombre: false }));
    for (let r = 0; r < 4; r++) for (let i = 0; i < 11; i++) { const a = ((i + (r % 2) * 0.5) / 11) * TAU, y = h * (0.8 - r * 0.2), q = p.C.P(0.5 + a / TAU, y, 0.035 + 0.012 * r), n = p.piece(geo.boule(10), K[(i * 3 + r * 2) % 5], { p: [q.x, y, q.z], s: [0.07, 0.11, 0.014] }, 'feuille'); n.rotation.set(0.22, Math.atan2(q.x, q.z), 0.3 * S(i * 5 + r), 'YXZ'); p.corps.add(n); }
    if (!p.f.tete) { const g = p.groupe(p.tete, 0, p.T.H * 0.94, 0.04); [[-0.3, 0.02, 0.2, 0.7], [-0.36, 0.06, 0.05, 1.0], [0.3, 0.02, 0.22, -0.6]].forEach(([x, y, z, a], i) => feuille(g, x, y, z, a, 0.11, K[i + 1])); }
    const f = prise(p, 0, 0.12, 0.08); for (let i = 0; i < 6; i++) f.add(p.piece(geo.cyl(1, 1, 10), i % 2 ? '#D9B06A' : '#C8984E', { p: [-0.11 + i * 0.044, 0.06 - i * 0.022, 0], s: [0.022, 0.26 - i * 0.034, 0.022] }, 'cuir')); f.add(p.piece(geo.boite(0.1), '#8A4A2A', { p: [0, 0.09, 0.004], s: [0.27, 0.035, 0.05] })); // la flûte de Pan
    // la petite lumière qui le suit partout
    const l = p.groupe(p.objet); luit(p, l, geo.boule(14), '#FFF1A0', { s: 0.045 }); const H0 = luit(p, l, geo.boule(14), '#FFE27A', { s: 0.08 }); H0.material = H0.material.clone(); H0.material.transparent = true; H0.material.opacity = 0.35; p.anime((t) => { l.position.set(0.72 * S(t * 1.3), p.hauteur * (0.72 + 0.16 * S(t * 2.1)), 0.55 * C(t * 1.3)); });
  },
}), 'Feuilles vertes #7A9A3E | Feuilles d’automne #C8662E bas=#5A3E2A cheveux=#7A4422 | Feuilles d’hiver #8A9A8E bas=#4A5260 cheveux=#E0BE7A', {
  f: 330, w: 'triangle', v: 'iaoa', vit: 1.25, d: 'porte', g: hanche, repos: (t, p, x) => { REPOS.digne()(t, p, x); p.dy = 0.09 + 0.05 * S(t * 1.8); p.jg = [0.16, -0.3, 0.3, 1]; }, pense: PENSE.ciel('g'), repondu: ATTEND.bras(0), peine: PEINE.colere('grogne'), salut: SALUT.reverence('g'), bis: geste(3, (e, p, x, k, s) => { p.d = va(p.d, bouche(x, -0.04, 0.66, 0.1), e); p.g = va(p.g, bouche(x, -0.04, 0.66, 0.1), e); p.bouche = 'oh'; p.b = 0.5; p.yeux = 'mi'; p.dy = 0.09; p.tz = 0.1 * S(s * 4) * e; chaque(x, s, 0.9, () => { x.dire('sifflote'); x.emettre('note', 2, { y: x.hauteur, large: 0.3 }); }, 0.3); }),
  joie: (t, p, x) => { const k = doux(t / 0.6); p.dy = (0.5 + 0.12 * S(t * 3)) * k; p.dx = 0.26 * S(t * 2) * k; p.rz = -0.36 * C(t * 2) * k; p.g = [1.8, 0.1, 0.4, 1.25]; p.d = [1.8, 0.1, 0.4, 1.25]; p.jg = [0.1, 0, -0.5, 1]; p.jd = [0.2, 0, -0.8, 1]; p.yeux = 'joie'; p.bouche = 'rire'; x.une('c', t > 0.1, () => x.dire('cri', 'content')); chaque(x, t, 0.5, () => x.emettre('eclat', 3, { y: x.hauteur * 0.5, large: 0.6 })); }, // il suffit d'une pensée heureuse
  tic: geste(2.6, (e, p, x, k) => { const u = cloche(k, 0.3, 0.7); p.g = va(p.g, hanche(x), 1); p.d = va(p.d, [1.6, -0.6, -0.4, 1], e); p.tx = -0.3 * u; p.bouche = 'oh'; p.yeux = 'ferme'; p.dy = 0.1 + 0.1 * u; p.e = 1 + 0.05 * u; x.une('c', k > 0.28, () => { x.dire('cri', 'content'); x.emettre('note', 3, { y: x.hauteur + 0.1, large: 0.4 }); }); }), // il chante comme un coq
});

// ================= Le Petit Poucet : pas plus grand que le pouce, et les bottes de sept lieues =================
fiche('petitpoucet', (v) => ({
  peau: '#F4CBA8', corpulence: 'menue', taille: 0.4, tete: { A: 0.5 }, coupe: 'court', cheveux: v.cheveux || '#8A5230', regard: 'ronds', iris: 'noisette', sourcils: 'naturels', nez: 'rond', signe: 'rousseur', bouche: { l: 0.36, style: 'sourire' },
  vetements: [['short', { c: v.short || '#6E5A42' }], ['chemise', { c: '#F6EBD2' }], ['gilet', { c: v.c }]],
  plus(p) {
    const b = v.botte || '#8A4A22'; if (!p.f.pieds) p.jambes.forEach((j) => { const g = j.bout; const o = p.groupe(g, 0, 0.02, 0.05); o.add(p.piece(geo.boule(22), b, { p: [0, 0, 0.1], s: [0.17, 0.11, 0.27] }, 'cuir'), p.piece(geo.cyl(1.1, 0.8, 26, true), b, { p: [0, 0.14, -0.04], s: [0.17, 0.22, 0.17] }, 'cuir'), p.piece(geo.cyl(1, 0.9, 26), eclat(b, 1.45), { p: [0, 0.25, -0.04], s: [0.215, 0.07, 0.215] }, 'cuir'), p.piece(geo.boite(0.2), '#2E1C12', { p: [0, -0.1, 0.07], s: [0.34, 0.05, 0.52] })); image(p, o, 0.13, 0.13, (q, W, Q) => { fond(p.teinte(b))(q, W, Q); texte(q, '7', W / 2, Q * 0.54, 210, '#FFE08A', { police: 'Georgia, serif' }); }, { p: [0, 0.15, 0.158] }); });
    const g = prise(p, 0, 0.1, 0.09); g.add(p.piece(geo.boule(14), '#E8B45E', { s: [0.09, 0.07, 0.08] }, 'pate'), p.piece(geo.boule(10), '#FFF1D2', { p: [0.05, 0.02, 0.04], s: [0.05, 0.05, 0.04] }, 'pate')); // le croûton, et ses miettes
    const m = p.groupe(p.objet); for (let i = 0; i < 7; i++) m.add(p.piece(geo.boule(10), '#FBFAF4', { p: [0.3 + i * 0.05 - 0.16 * S(i * 1.7), 0.02, 0.34 - i * 0.17], s: [0.034, 0.024, 0.03] }, 'vernis')); // les cailloux
  },
}), 'Vert bouteille #4A7A56 | Moutarde #D9A03A short=#4A4A5E cheveux=#3A2A22 botte=#5A3A2E | Bleu lavande #6E82C0 short=#7A5A42 cheveux=#E8C06A', {
  f: 370, v: 'iaia', vit: 1.3, d: 'porte', repos: REPOS.curieux(1.2), pense: PENSE.menton('g'), repondu: ATTEND.fier(), joie: JOIE.saute('confetti', 5.6), peine: PEINE.larmes(), salut: SALUT.main('g'), bis: TIC.repere('g'),
  tic: geste(3, (e, p, x, k) => { const u = k < 0.5 ? cloche(k * 2, 0.3, 0.7) : cloche((k - 0.5) * 2, 0.3, 0.7), s = k < 0.5 ? 1 : -1; p.dx = s * 0.5 * u; p.dy = 0.34 * u; p.rz = -s * 0.12 * u; p.jg = [0.2, 0, 0.9 * u, 1]; p.jd = [0.2, 0, -0.7 * u, 1]; p.g = va(p.g, [1.7, 0.2, 0, 1.1], u); p.yeux = 'joie'; p.bouche = 'rire'; x.une('a', k > 0.12, () => x.dire('boing')); x.une('b', k > 0.62, () => x.dire('boing')); }), // sept lieues, et sept lieues
});

// ================= L'ogre : la fourchette, la serviette, et la chair fraîche… de légumes =================
fiche('ogre', (v) => ({
  peau: v.peau || '#D8A07A', corpulence: 'tresronde', taille: 3.2, coupe: 'herisse', cheveux: v.cheveux || '#3A2A22', pilosite: 'fournie', regard: 'boutons', sourcils: 'broussailleux', nez: 'large', joues: '#D8604A', bouche: { l: 0.5, style: 'dents' },
  vetements: [['pantalon', { c: v.pantalon || '#5A4636', large: 0.03 }], ['tunique', { c: v.c, c2: '#8A6A3A', manche: 0.55, long: 0.18, ceinture: '#4A2A18' }]],
  plus(p) {
    cuir(p, '#4A2E1E'); const h = p.C.H; torse(p, 0, 0.62, 0.42, 0.42, (q, W, Q) => { q.fillStyle = '#FFFDF6'; q.beginPath(); q.moveTo(W * 0.1, 0); q.lineTo(W * 0.9, 0); q.quadraticCurveTo(W * 0.98, Q * 0.6, W * 0.5, Q); q.quadraticCurveTo(W * 0.02, Q * 0.6, W * 0.1, 0); q.fill(); q.fillStyle = '#D3503A'; for (const [x, y, r] of [[0.4, 0.4, 12], [0.6, 0.56, 16], [0.46, 0.7, 9]]) { q.beginPath(); q.arc(W * x, Q * y, r, 0, 7); q.fill(); } }, { off: 0.07 }); p.gC.add(p.piece(p.C.anneau(h * 0.84, 0.05, 0.04), '#FFFDF6', {}, 'tissu')); // la serviette, tachée
    const g = prise(p, 0.05, -0.04, 0.08); g.rotation.z = -0.35; g.add(p.piece(geo.cyl(1, 1, 12), '#9A6A3A', { p: [0, -0.02, 0], s: [0.034, 0.44, 0.034] }, 'cuir'), p.piece(geo.boite(0.2), '#C9D0DE', { p: [0, 0.27, 0], s: [0.22, 0.06, 0.03] }, 'metal'), ...[-0.09, 0, 0.09].map((x) => p.piece(geo.cone(8), '#C9D0DE', { p: [x, 0.42, 0], s: [0.024, 0.26, 0.018] }, 'metal'))); g.add(p.piece(geo.cone(12), '#F2913B', { p: [0, 0.5, 0.02], r: [0, 0, PI / 2 + 0.2], s: [0.06, 0.34, 0.06] }, 'vernis'), p.piece(geo.boule(8), '#6FAF3A', { p: [0.19, 0.54, 0.02], s: [0.09, 0.04, 0.03] }, 'feuille')); // une carotte : il s'est mis aux légumes
  },
}), 'Ogre des bois #6E8A4A | Ogre de pierre #7A7482 peau=#B8B0A8 cheveux=#8A3A22 | Ogre vert #8A5A3A peau=#9AB878 cheveux=#2E3A22', {
  f: 78, w: 'sawtooth', v: 'oaou', grave: true, vit: 0.75, d: 'porte', g: 'ventre', repos: REPOS.calme(1.1, 0.8), pense: PENSE.tempe('g'), repondu: ATTEND.bras(), joie: JOIE.poing('g'), peine: PEINE.colere('grogne'), salut: SALUT.main('g', 2.4),
  tic: geste(3.2, (e, p, x, k, s) => { p.tx = -0.2 * e; p.gx = S(s * 3); p.yeux = 'mi'; p.nez = 1; p.pz = 0.1 * e; p.tz = 0.16 * S(s * 3) * e; p.g = va(p.g, devant(x, 0.3, 0.9, 0.5, -0.8), e); x.une('r', k > 0.15, () => x.dire('renifle')); x.une('t', k > 0.5, () => x.dire('renifle')); x.une('h', k > 0.78, () => { x.dire('grogne'); x.emettre('hop', 1, { y: x.hauteur + 0.1, large: 0.1 }); }); }), // ça sent la chair fraîche
  bis: geste(2.6, (e, p, x, k, s) => { p.g = va(p.g, devant(x, 0.02 + 0.08 * S(s * 7), 0.4 + 0.05 * C(s * 7), 0.12, -1.4), e); p.yeux = 'joie'; p.bouche = 'langue'; p.tx = -0.06 * e; x.une('g', k > 0.3, () => x.dire('gargouille')); }), // il a faim
});

// ================= Le génie de la lampe : trois souhaits, conditions générales au dos =================
fiche('genielampe', (v) => ({
  peau: v.c, corpulence: 'athletique', taille: 2.6, coupe: coupe('conte-genie', (o) => { o.calotte({ ep: 0.012, front: 0.96, tempe: 0.62, nuque: 0.5, grain: () => 0 }); o.natte([[0, o.H * 1.0, -0.04], [0, o.H * 1.2, -0.12], [0.02, o.H * 1.2, -0.34], [0.08, o.H * 0.96, -0.52]], 0.075, 8, { fin: 0.4 }); }), cheveux: '#2A1E34', pilosite: 'bouc', regard: 'amande', iris: 'ambre', liner: true, sourcils: 'arques', nez: 'long', joues: eclat(v.c, 0.8), bouche: { l: 0.4, style: 'sourire' },
  vetements: [['gilet', { c: v.gilet || '#8E2F5E' }]], dessous: v.c,
  plus(p) {
    const h = p.C.H, sol = -p.corps.position.y, A = p.C.A, c = v.fumee || '#F2C46A';
    // en bas, plus de jambes : une volute de fumée qui sort de la lampe
    const L = [[0, h * 0.34, 0], [0.0, h * 0.04, 0.02], [-0.12, va(h * 0.04, sol, 0.4), 0.05], [0.1, va(h * 0.04, sol, 0.72), 0.12], [0.24, sol + 0.2, 0.22]]; p.gC.add(p.piece(fuseau(L, A * 0.98, 0.035, { seg: 34, cotes: 22 }), (x, y) => (S(y * 16 + x * 5) > 0.35 ? eclat(c, 1.18) : c), {}, 'velours'), p.piece(geo.tore(0.16), OR, { p: [0, h * 0.34, 0], r: [PI / 2, 0, 0], s: [A * 1.02, A * 0.92, 0.3] }, 'metal'));
    const l = p.groupe(p.gC, 0.34, sol + 0.1, 0.26); l.rotation.y = -0.3; l.add(p.piece(geo.boule(24), OR, { s: [0.2, 0.085, 0.12] }, 'metal'), p.piece(fuseau([[-0.14, 0.0, 0], [-0.27, 0.05, 0], [-0.34, 0.11, 0]], 0.055, 0.022, { seg: 14 }), OR, {}, 'metal'), p.piece(geo.tore(0.14), OR, { p: [0.23, 0.02, 0], s: [0.075, 0.075, 0.09] }, 'metal'), p.piece(geo.cone(16), OR, { p: [0, 0.1, 0], s: [0.09, 0.06, 0.08] }, 'metal'), p.piece(geo.boule(10), OR, { p: [0, 0.145, 0], s: 0.022 }, 'metal'), p.piece(geo.cyl(0.8, 1, 18), OR, { p: [0, -0.085, 0], s: [0.09, 0.035, 0.07] }, 'metal'));
    p.bras.forEach((b) => b.os[2]?.add(p.piece(geo.cyl(1, 1, 20), OR, { p: [0, -0.03, 0], s: [p.c.bras.r * 1.3, 0.09, p.c.bras.r * 1.3] }, 'metal'))); p.paire((s) => p.tete.add(p.piece(geo.tore(0.16), OR, { p: [s * (p.T.a(p.fy(0.4)) + 0.05), p.fy(0.31), 0.02], s: 0.055, r: [0, PI / 2, 0] }, 'metal')));
    if (!p.f.tete) p.tete.add(p.piece(geo.cyl(1, 1, 20), OR, { p: [0, p.T.H * 1.02, -0.05], s: [0.1, 0.07, 0.1] }, 'metal'));
  },
}), 'Violet d’Orient #9A7AD0 | Cuivre #D08A5A gilet=#2F5A6E fumee=#F6E2B0 | Vert de jade #6FB89A gilet=#8E3A2E fumee=#D8C0F0', {
  f: 100, w: 'sawtooth', v: 'aoao', grave: true, vit: 0.95, g: 'croise', d: (x) => devant(x, -0.05, 0.6, 0.18, -1.9), base: (t, p) => { p.jg = [0, 0, 0, 0.4]; p.jd = [0, 0, 0, 0.4]; }, repos: (t, p, x) => { REPOS.digne()(t, p, x); p.dy = 0.05 * S(t * 1.5); p.rz = 0.03 * S(t * 1.1); }, pense: PENSE.menton('g'), repondu: ATTEND.bras(0), joie: JOIE.tourne('etoile', 3), peine: PEINE.epaules(), salut: SALUT.reverence('g'),
  tic: geste(3, (e, p, x, k) => { const q = min(2, floor(k * 3.4)); p.g = va(p.g, vise(x, 0.44, x.c.pivot + x.T.H * (0.5 + 0.14 * q), 0.46, -0.6), e); p.bouche = 'parle'; p.yeux = q === 2 ? 'malin' : 'ouvert'; p.tz = 0.08 * (q - 1); [0, 1, 2].forEach((i) => x.une('v' + i, k > 0.1 + i * 0.28, () => { x.dire('bip', i); x.emettre('etoile', 1, { x: -0.4, y: x.hauteur * (0.7 + 0.1 * i), z: 0.4, large: 0.05 }); })); }), // un, deux, trois souhaits
  bis: geste(2.2, (e, p, x, k) => { p.d = va(p.d, vise(x, 0.4, x.c.pivot + 0.3, 0.56, -0.8), e); p.yeux = k > 0.45 ? 'joie' : 'malin'; p.sx = 1 + 0.06 * cloche(k, 0.45, 0.6); x.une('c', k > 0.45, () => { x.dire('clic'); x.dire('pouf'); x.emettre('fumee', 8, { y: x.hauteur * 0.6, large: 0.8 }); x.emettre('etoile', 5, { y: x.hauteur * 0.8, large: 0.7 }); }); }), // d'un claquement de doigts
}, { sansJambes: true });

poli(CARACTERES);
