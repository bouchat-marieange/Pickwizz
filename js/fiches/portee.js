// Les portées de musique : ce qu'on garde, le dessin, le nom des notes et l'écoute. Ni police ni bibliothèque : tout est tracé ici, en « espaces » (l'écart entre deux lignes).
//   bloc = { t: 'portee', cle, armure, mesure, tempo, noms, notes: [temps], legende }
//   temps = { d: durée, pt: pointée, n: [{ p, a }] }     n vide : un silence     { b: 'simple' | 'fin' } : une barre
// « p » compte les degrés depuis la ligne du milieu : 0 sur la ligne, 1 dans l'interligne au-dessus, -1 en dessous. Changer de clé ne déplace donc aucune note, seulement son nom.
export const CLES = { sol: { nom: 'Clé de sol', milieu: 34, decale: 0 }, fa: { nom: 'Clé de fa', milieu: 22, decale: -2 }, ut: { nom: 'Clé d’ut', milieu: 28, decale: -1 } }; // milieu : le degré de la ligne centrale, en partant du do le plus grave
export const DUREES = { ronde: { nom: 'Ronde', silence: 'Pause', v: 4, l: 4.6 }, blanche: { nom: 'Blanche', silence: 'Demi-pause', v: 2, l: 3.8 }, noire: { nom: 'Noire', silence: 'Soupir', v: 1, l: 3 }, croche: { nom: 'Croche', silence: 'Demi-soupir', v: 0.5, l: 2.5 }, double: { nom: 'Double croche', silence: 'Quart de soupir', v: 0.25, l: 2 } };
export const MESURES = ['', '2/4', '3/4', '4/4', '6/8'], ALTERATIONS = { d: { nom: 'Dièse', dit: 'dièse', t: 1 }, b: { nom: 'Bémol', dit: 'bémol', t: -1 }, n: { nom: 'Bécarre', dit: 'bécarre', t: 0 } }, BARRES = ['simple', 'fin'];
export const TEMPOS = [{ v: 60, t: 'Lent' }, { v: 90, t: 'Modéré' }, { v: 120, t: 'Vif' }], HAUT = 9, MAX_NOTES = 96, MAX_ACCORD = 5;
const NOMS = ['do', 'ré', 'mi', 'fa', 'sol', 'la', 'si'], TONS = [0, 2, 4, 5, 7, 9, 11], DIESES = [3, 0, 4, 1, 5, 2, 6], PLACE_D = [4, 1, 5, 2, -1, 3, 0], PLACE_B = [0, 3, -1, 2, -2, 1, -3];
const entier = (x, min, max, defaut) => (Number.isFinite(+x) ? Math.min(max, Math.max(min, Math.round(+x))) : defaut);

export const porteeVierge = () => ({ t: 'portee', cle: 'sol', armure: 0, mesure: '4/4', tempo: 90, noms: false, notes: [], legende: '' });
export function nettoyerTemps(x) {
  if (!x || typeof x !== 'object') return null; if (x.b) return { b: BARRES.includes(x.b) ? x.b : 'simple' };
  const vues = new Set(), n = (Array.isArray(x.n) ? x.n : []).filter((y) => y && Number.isFinite(+y.p)).map((y) => ({ p: entier(y.p, -HAUT, HAUT, 0), ...(Object.hasOwn(ALTERATIONS, y.a ?? '') && { a: y.a }) })).filter((y) => !vues.has(y.p) && vues.add(y.p)).slice(0, MAX_ACCORD).sort((a, b) => a.p - b.p);
  return { d: Object.hasOwn(DUREES, x.d ?? '') ? x.d : 'noire', ...(x.pt === true && { pt: true }), n };
}
export const nettoyerPortee = (b) => ({ t: 'portee', cle: Object.hasOwn(CLES, b.cle ?? '') ? b.cle : 'sol', armure: entier(b.armure, -7, 7, 0), mesure: MESURES.includes(b.mesure) ? b.mesure : '', tempo: entier(b.tempo, 40, 200, 90), noms: b.noms === true, notes: (Array.isArray(b.notes) ? b.notes : []).slice(0, MAX_NOTES).map(nettoyerTemps).filter(Boolean) });

// ---------- le sens ----------
const degre = (b, p) => CLES[b.cle].milieu + p, armee = (b, d) => { const r = DIESES.indexOf(((d % 7) + 7) % 7); return b.armure > 0 ? (r < b.armure ? 1 : 0) : r >= 7 + b.armure ? -1 : 0; };
export const nomNote = (b, { p, a }) => { const d = degre(b, p), t = a ? ALTERATIONS[a].t : armee(b, d); return `${NOMS[((d % 7) + 7) % 7]}${t > 0 ? ' dièse' : t < 0 ? ' bémol' : ''}`; };
export const direTemps = (b, x) => (x.b ? (x.b === 'fin' ? 'double barre' : 'barre de mesure') : x.n.length ? `${x.n.map((y) => nomNote(b, y)).join(', ')}, ${DUREES[x.d].nom.toLowerCase()}${x.pt ? ' pointée' : ''}` : `${DUREES[x.d].silence.toLowerCase()}${x.pt ? ' pointé' : ''}`);
export const decrire = (b) => `Portée en ${CLES[b.cle].nom.toLowerCase()}${b.mesure ? `, mesure à ${b.mesure.replace('/', ' ')}` : ''} : ${b.notes.map((x) => direTemps(b, x)).join(' ; ') || 'aucune note'}.`;
const valeur = (x) => (x.b ? 0 : DUREES[x.d].v * (x.pt ? 1.5 : 1)), longueur = (b) => { const [n, m] = (b.mesure || '0/4').split('/').map(Number); return (n * 4) / m; }, unite = (b) => (b.mesure === '6/8' ? 1.5 : 1);
// Quand la mesure est connue, ses barres se posent seules. Rend, pour chaque temps, son moment dans la mesure et s'il est suivi d'une barre
export function mesurer(b) { const M = longueur(b); let t = 0; return b.notes.map((x, i) => { if (x.b) { t = 0; return { t: 0, barre: false }; } const debut = t; t += valeur(x); const pleine = M > 0 && t >= M - 1e-6; if (pleine) t = 0; return { t: debut, barre: pleine && !b.notes[i + 1]?.b && i < b.notes.length - 1 }; }); }
// Ce qu'on entend : une altération vaut jusqu'à la barre suivante, comme en vrai
export function aJouer(b) {
  const M = mesurer(b), L = []; let t = 0, vues = {}; b.notes.forEach((x, i) => { if (x.b) { vues = {}; return; } const d = valeur(x); L.push({ i, t, d, midi: x.n.map((y) => { const g = degre(b, y.p); if (y.a) vues[g] = ALTERATIONS[y.a].t; return 12 * (Math.floor(g / 7) + 1) + TONS[g % 7] + (vues[g] ?? armee(b, g)); }) }); t += d; if (M[i].barre) vues = {}; }); return L;
}

// ---------- le dessin ----------
// Les clés se tracent d'un seul trait arrondi, comme les icônes du jeu ; l'origine est sur la ligne qu'elles nomment
const SIGNES = {
  sol: '<g fill="none" stroke="currentColor" stroke-width=".3" stroke-linecap="round" stroke-linejoin="round"><path d="M.12 .52C-.62 .42-.62-.62 .2-.68C1.3-.74 1.5 .98 .2 1.02C-1.5 1.05-1.85-.75-.75-1.75C.1-2.52 .72-3 .72-3.95C.72-4.75 .2-4.95-.08-4.2C-.3-3.6-.12-2.9 .02-2.1L.52 1.55C.68 2.62-.2 2.85-.62 2.4"/></g><circle cx="-.5" cy="2.08" r=".36"/>',
  fa: '<path d="M-1.1 .05C-1.15-.75-.5-1.05 .1-1.02C1.55-.9 1.3 1.6-1.25 2.55" fill="none" stroke="currentColor" stroke-width=".34" stroke-linecap="round"/><circle cx="-.8" cy=".02" r=".42"/><circle cx="1.5" cy="-.5" r=".2"/><circle cx="1.5" cy=".5" r=".2"/>',
  ut: '<path d="M-1.15-2H-.65V2H-1.15zM-.4-2H-.22V2H-.4z"/><path d="M-.2 0C.25-.15 .3-.45 .32-.75C.45-.1 1.35-.2 1.35-1.05C1.35-1.95 .35-2.05 .1-1.45M-.2 0C.25 .15 .3 .45 .32 .75C.45 .1 1.35 .2 1.35 1.05C1.35 1.95 .35 2.05 .1 1.45" fill="none" stroke="currentColor" stroke-width=".26" stroke-linecap="round" stroke-linejoin="round"/>',
  d: '<path d="M-.2-1.25V1.4M.2-1.4V1.25" fill="none" stroke="currentColor" stroke-width=".13"/><path d="M-.46-.28L.46-.58M-.46 .58L.46 .28" fill="none" stroke="currentColor" stroke-width=".26"/>',
  b: '<path d="M-.32-1.75V.68C.1 .4 .5 .1 .5-.25C.5-.62 .02-.62-.32-.22" fill="none" stroke="currentColor" stroke-width=".17" stroke-linejoin="round" stroke-linecap="round"/>',
  n: '<path d="M-.27-1.35V.6M.27-.6V1.35" fill="none" stroke="currentColor" stroke-width=".13"/><path d="M-.27-.42L.27-.6M-.27 .6L.27 .42" fill="none" stroke="currentColor" stroke-width=".25"/>',
  noire: '<ellipse rx=".66" ry=".45" transform="rotate(-22)"/>', blanche: '<path fill-rule="evenodd" transform="rotate(-24)" d="M-.68 0A.68 .46 0 1 1 .68 0A.68 .46 0 1 1-.68 0ZM-.55 .02A.55 .22 0 1 0 .55-.02A.55 .22 0 1 0-.55 .02Z"/>', ronde: '<path fill-rule="evenodd" d="M-.86 0A.86 .5 0 1 1 .86 0A.86 .5 0 1 1-.86 0ZM-.28-.32A.36 .42 0 1 0 .28 .32A.36 .42 0 1 0-.28-.32Z"/>',
  crochet: '<path d="M0 0C.08 .95 1.35 1.25 .78 2.75C.95 1.75 .3 1.45 0 1.3Z"/>',
  s_ronde: '<path d="M-.65-1H.65V-.45H-.65z"/>', s_blanche: '<path d="M-.65-.55H.65V0H-.65z"/>',
  s_noire: '<path d="M-.32-1.5L.42-.62C-.02-.22 .02 .08 .46 .58C-.02 .38-.5 .62-.06 1.32C-.72 .92-.62 .18-.02 .22L-.5-.38C.02-.78-.02-1.02-.32-1.5Z" stroke="currentColor" stroke-width=".1" stroke-linejoin="round"/>',
  s_croche: '<circle cx="-.32" cy="-.52" r=".28"/><path d="M-.32-.34C.05-.2 .35-.35 .5-.62L0 1.02" fill="none" stroke="currentColor" stroke-width=".16" stroke-linecap="round" stroke-linejoin="round"/>',
  s_double: '<circle cx="-.16" cy="-.52" r=".26"/><circle cx="-.44" cy=".46" r=".26"/><path d="M-.16-.36C.2-.22 .48-.36 .62-.62L-.02 1.98M-.44 .62C-.1 .76 .16 .62 .3 .36" fill="none" stroke="currentColor" stroke-width=".16" stroke-linecap="round" stroke-linejoin="round"/>',
};
const avant = (x) => (x.n?.some((y) => y.a) ? 1 : 0) + (x.n?.length > 1 && x.n[0].p + x.n.at(-1).p >= 0 && x.n.some((y, k) => x.n[k + 1]?.p === y.p + 1) ? 1.1 : 0); // ce qui se dessine à gauche de la note
const n2 = (x) => Math.round(x * 100) / 100, poser = (nom, x, y, plus = '') => `<g transform="translate(${n2(x)} ${n2(y)})"${plus}>${SIGNES[nom]}</g>`, trait = (x1, y1, x2, y2, e = 0.12) => `<path d="M${n2(x1)} ${n2(y1)}L${n2(x2)} ${n2(y2)}" stroke="currentColor" stroke-width="${e}"/>`, CLE_Y = { sol: 1, fa: -1, ut: 0 };
// Rend { svg, l, h, lieux } : le dessin, sa taille en espaces, et où se trouve chaque temps ({ i, x, s }) et chaque portée ({ y, x0, x1 }) pour l'atelier
export function tracer(b, { large = 54, actif = null, reserve = 0, mince = false } = {}) {
  const M = mesurer(b), portees = [[]], avantNotes = (s) => 3.7 + Math.abs(b.armure) * 0.92 + (b.armure ? 0.8 : 0) + (s === 0 && b.mesure ? 2.5 : 0), nom = (x) => (b.noms ? Math.max(0, ...x.n.map((y) => nomNote(b, y).replace(' dièse', '♯').replace(' bémol', '♭').length)) * 0.62 + 0.7 : 0);
  const large_ = b.notes.map((x, i) => (x.b ? 1.3 : Math.max(DUREES[x.d].l, nom(x)) + avant(x) + (x.pt ? 0.6 : 0)) + (M[i].barre ? 1.2 : 0)); let x = avantNotes(0);
  // On passe à la ligne après une barre si la ligne est assez remplie, sinon là où la place manque
  b.notes.forEach((_, i) => { let P = portees.at(-1); if (P.length && x + large_[i] > large - reserve) { let k = P.length; const der = P.findLastIndex((j) => b.notes[j].b || M[j].barre); if (der >= P.length * 0.4) k = der + 1; portees.push(P.splice(k)); P = portees.at(-1); x = avantNotes(portees.length - 1) + P.reduce((s, j) => s + large_[j], 0); } P.push(i); x += large_[i]; });
  const lieux = { temps: [], portees: [] }; let S = '', y0 = 0, L = 0; const fins = [];
  // Une portée pleine s'étire jusqu'au bord, comme dans une partition
  portees.forEach((P, s) => {
    let e = '', haut = -3.9, bas = 3.9, xx = avantNotes(s); const place = {}, dernierePortee = s === portees.length - 1; if (!dernierePortee) { const pris = P.reduce((t, i) => t + large_[i], 0), k = Math.min(1.7, (large - 0.4 - xx) / pris); for (const i of P) large_[i] *= k; } for (const i of P) { place[i] = xx + avant(b.notes[i]); xx += large_[i]; } const fin = Math.max(xx + 0.4 + (dernierePortee ? reserve : 0), mince ? 0 : large); fins.push(fin); L = Math.max(L, fin); const G = [], marque = (y) => { haut = Math.min(haut, y); bas = Math.max(bas, y); };
    // Les croches d'un même temps partagent une barre
    let g = null; for (const i of P) { const t = b.notes[i], bref = !t.b && t.n.length && DUREES[t.d].v < 1, u = Math.floor(M[i].t / unite(b) + 1e-6); if (bref && g && g.u === u && !g.clos) g.l.push(i); else { g = bref ? { u, l: [i] } : null; if (g) G.push(g); } if (g && M[i].barre) g.clos = true; }
    const groupe = {}; for (const x_ of G) if (x_.l.length > 1) { const p = x_.l.flatMap((i) => b.notes[i].n.map((y) => y.p)), bout = Math.max(...p) + Math.min(...p) >= 0 ? 1 : -1, ys = x_.l.map((i) => b.notes[i].n.map((y) => -y.p / 2)).flat(); x_.sens = bout; x_.y = bout > 0 ? Math.max(...ys) + 3 : Math.min(...ys) - 3; for (const i of x_.l) groupe[i] = x_; }
    for (const i of P) {
      const t = b.notes[i], cx = place[i] + 0.7; lieux.temps.push({ i, x: cx, s }); let d = '';
      if (t.b) d = t.b === 'fin' ? trait(cx - 0.35, -2, cx - 0.35, 2, 0.14) + trait(cx + 0.1, -2, cx + 0.1, 2, 0.45) : trait(cx - 0.2, -2, cx - 0.2, 2, 0.14);
      else if (!t.n.length) { d = poser(`s_${t.d}`, cx, 0) + (t.pt ? `<circle cx="${n2(cx + 0.95)}" cy="-.5" r=".19"/>` : ''); if (t.d === 'double') marque(2.2); }
      else {
        const ys = t.n.map((y) => -y.p / 2), hautN = Math.min(...ys), basN = Math.max(...ys), gr = groupe[i], sens = gr ? gr.sens : t.n[0].p + t.n.at(-1).p >= 0 ? 1 : -1, tige = t.d !== 'ronde', plein = tige && t.d !== 'blanche', tx = cx + (sens > 0 ? -0.6 : 0.6); let decale = null;
        for (const [k, y] of (sens > 0 ? [...t.n.entries()].reverse() : [...t.n.entries()])) { const voisin = t.n[k + (sens > 0 ? 1 : -1)], ecart = voisin && Math.abs(voisin.p - y.p) === 1 && decale !== k + (sens > 0 ? 1 : -1), hx = cx + (ecart ? (sens > 0 ? -1.2 : 1.2) : 0), hy = -y.p / 2; if (ecart) decale = k; d += poser(plein ? 'noire' : t.d, hx, hy, ` data-p="${y.p}"`); if (y.a) d += poser(y.a, cx - 1.25 - (ecart && sens > 0 ? 1.2 : 0), hy); if (t.pt) d += `<circle cx="${n2(cx + 1.15)}" cy="${n2(y.p % 2 ? hy : hy - 0.5)}" r=".19"/>`; }
        const W = t.d === 'ronde' ? 1.25 : 1.05; for (let k = 6; k <= Math.max(...t.n.map((y) => y.p)); k += 2) d += trait(cx - W, -k / 2, cx + W, -k / 2, 0.13); for (let k = -6; k >= Math.min(...t.n.map((y) => y.p)); k -= 2) d += trait(cx - W, -k / 2, cx + W, -k / 2, 0.13);
        marque(hautN - 0.7); marque(basN + 0.7);
        if (tige) { let bout = gr ? gr.y : sens > 0 ? basN + 3.4 : hautN - 3.4; if (!gr) bout = sens > 0 ? Math.max(bout, 0) : Math.min(bout, 0); d += trait(tx, sens > 0 ? hautN + 0.15 : basN - 0.15, tx, bout, 0.14); marque(bout); if (!gr && plein && t.d !== 'noire') for (let k = 0; k < (t.d === 'double' ? 2 : 1); k++) d += `<g transform="translate(${n2(tx)} ${n2(bout - sens * k * 0.85)}) scale(1 ${-sens})">${SIGNES.crochet}</g>`; }
      }
      e += `<g class="po-t${i === actif ? ' actif' : ''}" data-i="${i}">${d}</g>`; if (M[i].barre) { const xb = place[i] + large_[i] - avant(t) - 0.55; e += trait(xb, -2, xb, 2, 0.14); }
    }
    for (const { l, y, sens } of G.filter((q) => q.l.length > 1)) { const X = l.map((i) => place[i] + 0.7 + (sens > 0 ? -0.6 : 0.6)), poutre = (a, c, k) => `<path d="M${n2(a - 0.07)} ${n2(y - sens * k * 0.75 - 0.25)}H${n2(c + 0.07)}V${n2(y - sens * k * 0.75 + 0.25)}H${n2(a - 0.07)}z"/>`; e += poutre(X[0], X.at(-1), 0); l.forEach((i, k) => { if (b.notes[i].d !== 'double') return; if (b.notes[l[k + 1]]?.d === 'double') e += poutre(X[k], X[k + 1], 1); else if (b.notes[l[k - 1]]?.d !== 'double') e += k ? poutre(X[k] - 1, X[k], 1) : poutre(X[k], X[k] + 1, 1); }); }
    if (b.noms) { bas += 1.75; for (const i of P) if (b.notes[i].n?.length) e += `<text x="${n2(place[i] + 0.7)}" y="${n2(bas - 0.25)}" text-anchor="middle" class="po-nom">${b.notes[i].n.map((y) => nomNote(b, y).replace(' dièse', '♯').replace(' bémol', '♭')).join(' ')}</text>`; }
    let tete = poser(b.cle, 1.9, CLE_Y[b.cle]); const A = b.armure > 0 ? PLACE_D : PLACE_B; for (let k = 0; k < Math.abs(b.armure); k++) { let p = A[k] + CLES[b.cle].decale; tete += poser(b.armure > 0 ? 'd' : 'b', 4.3 + k * 0.92, -p / 2); }
    if (s === 0 && b.mesure) { const mx = 4.6 + Math.abs(b.armure) * 0.92 + (b.armure ? 0.6 : 0), [h1, h2] = b.mesure.split('/'); tete += `<text x="${n2(mx)}" y="-.12" text-anchor="middle" class="po-mesure">${h1}</text><text x="${n2(mx)}" y="1.88" text-anchor="middle" class="po-mesure">${h2}</text>`; }
    const y = y0 - haut + 0.2; lieux.portees.push({ y, x0: avantNotes(s), x1: fin, debut: P[0] ?? 0, fin: (P.at(-1) ?? -1) + 1 }); S += `<g transform="translate(0 ${n2(y)})"><g class="po-lignes">${[-2, -1, 0, 1, 2].map((k) => `<path d="M.3 ${k}H§${s}§" stroke="currentColor" stroke-width=".1"/>`).join('')}</g>${tete}${e}</g>`; y0 = y + bas + 0.9;
  });
  portees.forEach((_, s) => { S = S.replaceAll(`§${s}§`, n2(L)); }); const H = n2(y0 - 0.5), l = n2(L + 0.3); return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${l} ${H}" fill="currentColor" style="--l:${l}" class="po">${S}</svg>`, l, h: H, lieux };
}

// Un signe seul, pour les boutons de l'atelier
const HAMPE = '<path d="M.6-.15V-3.3" stroke="currentColor" stroke-width=".18"/>', CROCHET = (y) => `<g transform="translate(.6 ${y})">${SIGNES.crochet}</g>`;
export function glyphe(x, { silence = false, pt = false } = {}) {
  const d = silence ? SIGNES[`s_${x}`] : x === 'barre' ? '<path d="M0-1.8V1.8" stroke="currentColor" stroke-width=".22"/>' : x === 'fin' ? '<path d="M-.45-1.8V1.8" stroke="currentColor" stroke-width=".18"/><path d="M.2-1.8V1.8" stroke="currentColor" stroke-width=".55"/>' : ALTERATIONS[x] ? SIGNES[x] : x === 'ronde' ? SIGNES.ronde : `${SIGNES[x === 'blanche' ? 'blanche' : 'noire']}${HAMPE}${x === 'croche' || x === 'double' ? CROCHET(-3.3) : ''}${x === 'double' ? CROCHET(-2.45) : ''}${pt ? '<circle cx="1.25" cy="-.1" r=".24"/>' : ''}`;
  return `<svg viewBox="-2.1 ${silence || ALTERATIONS[x] || x === 'barre' || x === 'fin' || x === 'ronde' ? '-2.1' : '-3.6'} 4.2 4.2" fill="currentColor" aria-hidden="true">${d}</svg>`;
}
// La note qu'on va poser, dessinée autour de sa portée
export function fantome({ d, pt, a, silence }, p, nom) {
  if (silence) return SIGNES[`s_${d}`]; const y = -p / 2, tige = d === 'ronde' ? '' : p >= 0 ? trait(-0.6, y + 0.15, -0.6, y + 3.4, 0.14) : trait(0.6, y - 0.15, 0.6, y - 3.4, 0.14); let s = ''; for (let k = 6; k <= p; k += 2) s += trait(-1.05, -k / 2, 1.05, -k / 2, 0.13); for (let k = -6; k >= p; k -= 2) s += trait(-1.05, -k / 2, 1.05, -k / 2, 0.13);
  return `${s}${poser(d === 'ronde' || d === 'blanche' ? d : 'noire', 0, y)}${tige}${a ? poser(a, -1.25, y) : ''}${pt ? `<circle cx="1.15" cy="${n2(p % 2 ? y : y - 0.5)}" r=".19"/>` : ''}<text x="${p >= 0 ? 1.1 : 1.3}" y="${n2(p >= 0 ? y - 0.9 : y + 1.6)}" class="po-nom">${nom}</text>`;
}

// ---------- l'écoute ----------
let ctx = null, enCours = null;
export function taire() { enCours?.(); }
function touche(midi, t, d, sortie) { // une corde douce : quelques harmoniques, qui s'éteignent d'autant plus vite qu'elles sont aiguës
  const f = 440 * 2 ** ((midi - 69) / 12), tenue = Math.max(0.35, d) + 0.5; for (const [k, v, s] of [[1, 0.5, 1], [2, 0.2, 0.6], [3, 0.09, 0.42], [4.02, 0.045, 0.3], [1.003, 0.2, 0.9]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.007); g.gain.setTargetAtTime(v * 0.32, t + 0.02, 0.32 * s); g.gain.setTargetAtTime(0, t + Math.max(0.08, d * 0.94), 0.09); o.connect(g).connect(sortie); o.start(t); o.stop(t + tenue); }
}
// surTemps(i) suit la note entendue. Rend une fonction qui arrête tout.
export function ecouter(b, { volume = 1, surTemps, surFin } = {}) {
  taire(); ctx ||= new AudioContext(); ctx.resume?.(); const L = aJouer(b), k = 60 / b.tempo, g = ctx.createGain(), f = ctx.createBiquadFilter(), t0 = ctx.currentTime + 0.08; f.type = 'lowpass'; f.frequency.value = 5200; g.gain.value = 0.5 * volume; g.connect(f).connect(ctx.destination);
  for (const x of L) for (const m of x.midi) touche(m, t0 + x.t * k, x.d * k, g); const minuteries = L.map((x) => setTimeout(() => surTemps?.(x.i), (0.08 + x.t * k) * 1000)), der = L.at(-1), fin = () => { if (enCours !== arreter) return; enCours = null; minuteries.forEach(clearTimeout); g.gain.setTargetAtTime(0, ctx.currentTime, 0.04); setTimeout(() => g.disconnect(), 400); surFin?.(); }, arreter = fin; enCours = arreter; minuteries.push(setTimeout(fin, (der ? (der.t + der.d) * k + 0.5 : 0) * 1000)); return arreter;
}
export const dureePortee = (b) => { const d = aJouer(b).at(-1); return d ? ((d.t + d.d) * 60) / b.tempo : 0; };
