// L'outil pour écrire une portée : on choisit une durée, puis on clique où on veut sur la portée. Une note se saisit, se fait glisser, se change ou s'enlève. Tout marche aussi au clavier.
import { h, ico, bouton } from '../ui.js';
import { jouer, son } from '../son.js';
import { CLES, DUREES, MESURES, ALTERATIONS, TEMPOS, HAUT, MAX_NOTES, MAX_ACCORD, tracer, decrire, direTemps, nomNote, ecouter, taire, glyphe, fantome } from './portee.js';

const MAJEURS = ['do bémol', 'sol bémol', 'ré bémol', 'la bémol', 'mi bémol', 'si bémol', 'fa', 'do', 'sol', 'ré', 'la', 'mi', 'si', 'fa dièse', 'do dièse'];
const armures = Array.from({ length: 15 }, (_, i) => i - 7).sort((a, b) => Math.abs(a) - Math.abs(b) || b - a).map((n) => [n, `${n ? `${Math.abs(n)} ${n > 0 ? 'dièse' : 'bémol'}${Math.abs(n) > 1 ? 's' : ''}` : 'Rien à la clé'} (${MAJEURS[n + 7]} majeur)`]);
const ESPACE = 0.62; // taille d'un interligne, en rem : assez grand pour viser juste au doigt

export function editeurPortee(b, { change }) {
  let sel = -1, rang = 0, large = 40, D = null, saisie = null; const outil = { d: 'noire', pt: false, silence: false, a: null }, passe = [];
  const feuille = h('div.pt-feuille', { tabindex: 0, role: 'group' }), dire = h('p.pt-dire', { 'aria-live': 'polite' }), choisi = () => b.notes[sel], dessin = h('div.pt-dessin'); feuille.append(dessin);
  const memoire = () => { const s = JSON.stringify(b.notes); if (passe.at(-1) !== s) passe.push(s); if (passe.length > 60) passe.shift(); }, annuler = () => { const s = passe.pop(); if (!s) return; b.notes = JSON.parse(s); sel = -1; fini(); };
  const fini = () => { dessiner(); majOutils(); change(); }, entendre = (x) => { if (x && !x.b && x.n.length) ecouter({ ...b, tempo: 120, notes: [{ ...x, d: 'noire', pt: false }] }, { volume: Math.max(0.35, son.jeu) }); };

  // ---------- la feuille ----------
  function dessiner() {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), l = feuille.clientWidth - 0.6 * rem; if (l > 60) large = Math.max(18, Math.floor(l / (ESPACE * rem)));
    D = tracer(b, { large, actif: sel < 0 ? null : sel, reserve: b.notes.length < MAX_NOTES ? 3.4 : 0 }); dessin.innerHTML = D.svg; feuille.setAttribute('aria-label', `${decrire(b)} Flèches gauche et droite pour choisir une note, haut et bas pour la déplacer, Entrée pour en ajouter une.`);
    const x = choisi(); if (x && x.n?.length > 1) dessin.querySelector(`.po-t[data-i="${sel}"] [data-p="${x.n[rang]?.p}"]`)?.classList.add('vise');
    dire.textContent = x ? `Choisie : ${direTemps(b, x)}. Fais-la glisser, ou change-la avec les boutons.` : b.notes.length ? '' : `Clique sur la portée pour poser une ${DUREES[outil.d].nom.toLowerCase()}.`;
  }
  // Où tombe le doigt : la portée, la hauteur, et la note qui s'y trouve déjà
  function lieu(e) {
    const c = dessin.firstElementChild.getBoundingClientRect(), x = ((e.clientX - c.left) / c.width) * D.l, y = ((e.clientY - c.top) / c.height) * D.h, P = D.lieux.portees, s = P.reduce((m, p, i) => (Math.abs(p.y - y) < Math.abs(P[m].y - y) ? i : m), 0), p = Math.min(HAUT, Math.max(-HAUT, Math.round((P[s].y - y) * 2)));
    const T = D.lieux.temps.filter((t) => t.s === s), pres = T.filter((t) => Math.abs(t.x - x) < 1).sort((a, z) => Math.abs(a.x - x) - Math.abs(z.x - x))[0], i = pres ? pres.i : P[s].debut + T.filter((t) => t.x < x).length; return { x: pres ? pres.x : Math.max(P[s].x0, x), s, p, i, pres: !!pres, y: P[s].y };
  }
  const neuf = (p) => ({ d: outil.d, ...(outil.pt && { pt: true }), n: outil.silence ? [] : [{ p, ...(outil.a && { a: outil.a }) }] });
  feuille.addEventListener('pointerdown', (e) => {
    if (e.button) return; e.preventDefault(); feuille.focus({ preventScroll: true }); feuille.setPointerCapture(e.pointerId); const L = lieu(e), x = L.pres && b.notes[L.i]; memoire(); ombre();
    if (x) { const k = x.b || !x.n.length ? 0 : x.n.findIndex((y) => Math.abs(y.p - L.p) <= (x.n.length > 1 ? 0 : 1)); if (k >= 0) { sel = L.i; rang = k; saisie = { neuve: false }; } else if (x.n.length < MAX_ACCORD && !outil.silence) { x.n.push({ p: L.p, ...(outil.a && { a: outil.a }) }); x.n.sort((a, z) => a.p - z.p); sel = L.i; rang = x.n.findIndex((y) => y.p === L.p); saisie = { neuve: true }; entendre(x); } }
    else if (b.notes.length < MAX_NOTES) { b.notes.splice(L.i, 0, neuf(L.p)); sel = L.i; rang = 0; saisie = { neuve: true }; jouer('clic'); entendre(b.notes[L.i]); }
    fini();
  });
  feuille.addEventListener('pointermove', (e) => { const L = lieu(e); if (!saisie) return ombre(L); const x = choisi(); if (!x || x.b || !x.n.length || x.n[rang].p === L.p || x.n.some((y) => y.p === L.p)) return; x.n[rang].p = L.p; const n = x.n[rang]; x.n.sort((a, z) => a.p - z.p); rang = x.n.indexOf(n); entendre(x); fini(); });
  const lacher = () => { if (!saisie) return; if (saisie.neuve) sel = -1; saisie = null; if (passe.at(-1) === JSON.stringify(b.notes)) passe.pop(); dessiner(); majOutils(); }; feuille.addEventListener('pointerup', lacher); feuille.addEventListener('pointercancel', lacher); feuille.addEventListener('pointerleave', () => ombre());
  // La note qu'on s'apprête à poser se montre en transparence, avec son nom
  function ombre(L) { dessin.querySelector('.po-ombre')?.remove(); feuille.style.cursor = ''; if (!L) return; const x = L.pres && b.notes[L.i]; if (x && (x.b || !x.n.length || x.n.some((y) => Math.abs(y.p - L.p) <= (x.n.length > 1 ? 0 : 1)))) { feuille.style.cursor = 'grab'; return; } const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'po-ombre'); g.setAttribute('transform', `translate(${L.x} ${L.y})`); g.innerHTML = fantome(outil, L.p, outil.silence ? '' : nomNote(b, { p: L.p, a: outil.a })); dessin.firstElementChild.append(g); }

  // ---------- les gestes ----------
  const appliquer = (f) => { const x = choisi(); if (x) { memoire(); f(x, true); fini(); entendre(x); } else { f(outil, false); jouer('clic'); majOutils(); dessiner(); } };
  const duree = (d) => appliquer((x) => { if (x.b) return; x.d = d; }), pointer = () => appliquer((x) => { if (x.b) return; if (x.pt) delete x.pt; else x.pt = true; }), alterer = (a) => appliquer((x, note) => { const y = note ? x.n?.[rang] : x; if (!y) return; if (y.a === a) delete y.a; else y.a = a; if (!note) x.silence = false; });
  const taireNote = () => appliquer((x, note) => { if (note) { if (!x.b) { x.n = x.n.length ? [] : [{ p: 0 }]; rang = 0; } } else x.silence = !x.silence; });
  const barre = (genre) => { const i = sel < 0 ? b.notes.length : sel + 1; if (b.notes.length >= MAX_NOTES || (genre === 'simple' && !b.notes.length)) return; memoire(); jouer('clic'); if (b.notes[i - 1]?.b) b.notes[i - 1].b = genre; else b.notes.splice(i, 0, { b: genre }); fini(); };
  const enlever = () => { const i = sel < 0 ? b.notes.length - 1 : sel, x = b.notes[i]; if (!x) return; memoire(); jouer('clic'); if (x.n?.length > 1 && sel >= 0) { x.n.splice(rang, 1); rang = Math.min(rang, x.n.length - 1); } else { b.notes.splice(i, 1); sel = sel < 0 ? -1 : Math.min(i, b.notes.length - 1); rang = 0; } fini(); };
  const jouerTout = () => { if (lire.classList.contains('joue')) return taire(); if (!b.notes.length) return; sel = -1; dessiner(); const fin = () => { lire.classList.remove('joue'); lire.querySelector('span:last-child').textContent = 'Écouter'; dessin.querySelectorAll('.joue').forEach((x) => x.classList.remove('joue')); }; ecouter(b, { volume: Math.max(0.35, son.jeu), surTemps: (i) => dessin.querySelectorAll('.po-t').forEach((x) => x.classList.toggle('joue', +x.dataset.i === i)), surFin: fin }); lire.classList.add('joue'); lire.querySelector('span:last-child').textContent = 'Arrêter'; };
  feuille.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); return annuler(); } if (e.ctrlKey || e.metaKey || e.altKey) return; const x = choisi(), n = b.notes.length, D_ = Object.keys(DUREES);
    const faire = { ArrowLeft: () => { sel = sel < 0 ? n - 1 : Math.max(0, sel - 1); rang = 0; dessiner(); majOutils(); }, ArrowRight: () => { sel = Math.min(n - 1, sel + 1); rang = 0; dessiner(); majOutils(); }, Escape: () => { sel = -1; dessiner(); majOutils(); }, Enter: () => { if (n >= MAX_NOTES) return; memoire(); const avant = b.notes.slice(0, sel < 0 ? n : sel + 1).findLast((y) => y.n?.length), i = sel < 0 ? n : sel + 1; b.notes.splice(i, 0, { ...neuf(avant ? avant.n[0].p : -2) }); sel = i; rang = 0; fini(); entendre(choisi()); }, Delete: enlever, Backspace: enlever, ' ': jouerTout, '.': pointer, '#': () => alterer('d'), b: () => alterer('b'), n: () => alterer('n'), s: taireNote, '|': () => barre('simple') }[e.key];
    const monter = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (monter && x?.n?.length) { e.preventDefault(); const y = x.n[rang], p = y.p + monter; if (Math.abs(p) <= HAUT && !x.n.some((v) => v.p === p)) { memoire(); y.p = p; fini(); entendre(x); } return; } if (/^[1-5]$/.test(e.key)) { e.preventDefault(); return duree(D_[e.key - 1]); } if (faire) { if (e.key === 'Escape' && sel < 0) return; e.preventDefault(); e.stopPropagation(); faire(); }
  });

  // ---------- les boutons ----------
  const geste = (nom, f, contenu, cle) => h('button', { type: 'button', title: nom, 'aria-label': nom, 'data-k': cle, onclick: f }, contenu), dessine = (svg) => { const e = h('span.pt-g'); e.innerHTML = svg; return e; };
  const outils = h('div.pt-outils', { role: 'toolbar', 'aria-label': 'Notes' }, h('div', {}, Object.entries(DUREES).map(([d, x], i) => geste(`${x.nom} (${i + 1})`, () => duree(d), dessine(glyphe(d)), d))), h('div', {}, geste('Pointée (.)', pointer, dessine(glyphe('noire', { pt: true })), 'pt'), geste('Silence (s)', taireNote, dessine(glyphe('noire', { silence: true })), 'silence')), h('div', {}, Object.entries(ALTERATIONS).map(([a, x]) => geste(x.nom, () => alterer(a), dessine(glyphe(a)), a))), h('div', {}, geste('Barre de mesure ( | )', () => barre('simple'), dessine(glyphe('barre')), 'barre'), geste('Double barre de fin', () => barre('fin'), dessine(glyphe('fin')), 'fin')), h('div', {}, geste('Annuler (Ctrl + Z)', annuler, ico('annuler'), 'annuler'), geste('Enlever la note choisie, ou la dernière', enlever, ico('poubelle'), 'oter')));
  function majOutils() { const x = choisi(), o = x || outil; outils.querySelectorAll('button').forEach((e) => { const k = e.dataset.k, on = Object.hasOwn(DUREES, k) ? o.d === k : k === 'pt' ? !!o.pt : k === 'silence' ? (x ? !x.b && !x.n.length : outil.silence) : Object.hasOwn(ALTERATIONS, k) ? (x ? x.n?.[rang]?.a : outil.a) === k : null; if (on !== null) e.setAttribute('aria-pressed', String(on)); e.disabled = k === 'annuler' ? !passe.length : k === 'oter' ? !b.notes.length : !!x?.b && on !== null; }); }
  const liste = (nom, options, cle, versValeur = (v) => v) => { const s = h('select', { 'aria-label': nom, onchange: () => { b[cle] = versValeur(s.value); sel = -1; fini(); } }, options.map(([v, t]) => h('option', { value: v }, t))); s.value = String(b[cle]); return s; };
  const noms = h('input', { type: 'checkbox', onchange: () => { b.noms = noms.checked; fini(); } }); noms.checked = !!b.noms; const lire = bouton('Écouter', jouerTout, { icone: 'lecture', classe: 'papier', son: null });
  const reglages = h('div.pt-reglages', {}, liste('Clé', Object.entries(CLES).map(([k, c]) => [k, c.nom]), 'cle'), liste('Mesure', MESURES.map((m) => [m, m ? `Mesure ${m}` : 'Sans mesure']), 'mesure'), liste('Armure', armures, 'armure', Number)), pied = h('div.pt-pied', {}, dire, h('label', {}, noms, 'Nom des notes'), liste('Vitesse', [...TEMPOS.map((t) => [t.v, t.t]), ...(TEMPOS.some((t) => t.v === b.tempo) ? [] : [[b.tempo, `${b.tempo} à la noire`]])], 'tempo', Number), lire);
  majOutils(); const guet = new ResizeObserver(() => { if (!feuille.isConnected) return guet.disconnect(); dessiner(); }); requestAnimationFrame(() => { dessiner(); guet.observe(feuille); }); dessiner(); return [reglages, outils, feuille, pied];
}
