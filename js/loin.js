// Jouer sans voir le grand écran, chez soi ou au fond de la salle : l'image, l'extrait, la fiche et le classement viennent sur ce GSM.
// Le GSM demande ce qui lui manque (« montre ») et redemande tant que rien n'arrive ; le grand écran ne donne que ce qui est déjà à l'écran.
import { h, ico, pastille, pluriel } from './ui.js';
import { image, video } from './medias.js';
import { caches } from './partie.js';
import { rendreBloc, texteCourt } from './fiches/rendu.js';

// Une adresse venue du grand écran : une page sûre, ce même site, ou une image déjà dans le message
export const sure = (s, { film = false } = {}) => { if (typeof s !== 'string') return ''; if (!film && /^data:image\/(webp|jpeg|png);base64,[\w+/=]+$/.test(s)) return s; try { const u = new URL(s); return u.protocol === 'https:' || u.origin === globalThis.location?.origin ? u.href : ''; } catch { return ''; } };

const recus = new Map(); let demander = () => {};
export const brancher = (f) => { demander = f; }, oublier = () => { recus.clear(); figure.a = null; };
export function recu(m) { if (!Number.isInteger(m.i) || !['ill', 'fiche'].includes(m.quoi)) return; const k = `${m.i}|${m.quoi}`, attente = recus.get(k); if (attente?.poser) attente.poser(m); }
function chercher(i, quoi, encore) {
  const k = `${i}|${quoi}`; if (recus.has(k)) return recus.get(k).promesse; const a = {}; a.promesse = new Promise((r) => { a.poser = (m) => { a.poser = null; clearInterval(a.bis); r(m); }; }); recus.set(k, a); let n = 0;
  const dire = () => { if (n++ > 10 || !encore()) { clearInterval(a.bis); if (a.poser) recus.delete(k); return; } demander({ t: 'montre', i, quoi }); }; a.bis = setInterval(dire, 2500); dire(); return a.promesse;
}

// ================= l'illustration de la question =================
// Une seule figure par question : elle passe de l'annonce aux réponses sans se recharger.
export function figure(v, encore) {
  if (figure.a?.i === v.i) return figure.a.el; figure.a?.l?.fermer(); const film = v.ill !== 'image', el = h('figure.loin-ill', { class: film ? 'film' : '' }, h('p.loin-mot', {}, ico(film ? (v.ill === 'son' ? 'note' : 'film') : 'image'), film ? 'L’extrait arrive…' : 'L’image arrive…')), a = (figure.a = { i: v.i, el, l: null, veut: false });
  const rate = (t) => { a.l?.fermer(); a.l = null; el.classList.add('vide'); el.replaceChildren(h('p.loin-mot', {}, ico(film ? 'film' : 'image'), t)); }, forme = (r) => el.style.setProperty('--ra', Math.min(2.4, Math.max(0.6, r)));
  const grand = pastille('loupe', 'Agrandir ou réduire', (e) => { e.stopPropagation(); el.classList.toggle('grand'); });
  chercher(v.i, 'ill', encore).then((m) => {
    if (figure.a !== a) return; const src = sure(m.src, { film }); if (!src) return rate(m.reste ? 'Cet extrait n’est que sur l’écran de qui anime la partie.' : 'Cette image n’est pas arrivée.');
    if (!film) { a.l = image(src, { surRatio: forme, surRate: rate, caches: caches(m.caches) }); (a.l.img || a.l.el).alt = 'Illustration de la question'; el.replaceChildren(h('div.loin-c', {}, a.l.el, grand)); el.onclick = () => el.classList.toggle('grand'); return; }
    const lancer = h('button.btn.loin-lire', { type: 'button', onclick: () => { el.classList.remove('a-lancer'); a.l.lire(); } }, ico('lecture'), h('span', {}, v.ill === 'son' ? 'Écouter' : 'Lire l’extrait'));
    a.l = video({ src, debut: +m.debut || 0, fin: +m.fin || 0, son: v.ill === 'son', ...(m.rideau === true && { rideau: true }), ...(m.muet === true && { muet: true }) }, { surRatio: forme, surRate: rate, surFin: () => {}, surGeste: () => el.classList.add('a-lancer') }); forme(a.l.ratio); el.replaceChildren(h('div.loin-c', {}, a.l.el, lancer, pastille('rejouer', 'Revoir l’extrait', () => { el.classList.remove('a-lancer'); a.l.rejouer(); }), grand)); if (a.veut) a.l.lire();
  }); return el;
}
// Le grand écran lance l'extrait : ici aussi, dès qu'il est là
export const lireExtrait = (i) => { const a = figure.a; if (!a || a.i !== i || a.veut) return; a.veut = true; a.l?.lire?.(); };
// La question suivante, ou la réponse : tout s'arrête
export const ranger = () => { const a = figure.a; if (!a) return; a.l?.fermer(); figure.a = null; };

// ================= la fiche de matière =================
// Sur un GSM, la bristol devient une feuille lignée qu'on fait défiler du pouce
export function fiche(i, encore) {
  const F = { lecteurs: [] }, e = h('article.loin-fiche', { lang: 'fr' }, h('p.loin-mot', {}, ico('fiche'), 'La fiche arrive…')); fiche.fermer(); fiche.a = F;
  chercher(i, 'fiche', encore).then((m) => { if (fiche.a !== F) return; e.replaceChildren(h('h2', {}, texteCourt(String(m.titre || ''))), ...(Array.isArray(m.blocs) ? m.blocs : []).map((b) => { if (b.image) b = { ...b, image: sure(b.image) }; if (b.video) b = { ...b, video: { ...b.video, src: sure(b.video.src, { film: true }) } }; if (b.reste || (b.image === '' && !b.video) || b.video?.src === '') return h('p.loin-mot', {}, ico('film'), 'Cet extrait est sur l’écran de qui anime la partie.'); return rendreBloc(b, { lecteurs: true, F, large: 34 }); })); });
  return e;
}
fiche.fermer = () => { fiche.a?.lecteurs.forEach((l) => l.fermer()); fiche.a = null; };

// ================= le classement =================
export const tableau = (v) => (v.table?.length > 1 ? h('ol.loin-table', {}, v.table.map((x) => h('li', { class: x.moi ? 'moi' : '' }, h('b', {}, x.rang), h('span', {}, x.nom), h('small', {}, pluriel(x.score, 'point'))))) : null);
