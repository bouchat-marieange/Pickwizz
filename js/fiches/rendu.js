// Le dessin des fiches. rendreFiche(fiche, options) fabrique une fiche bristol qui se suffit à elle-même : elle marche au grand écran, dans l'éditeur ou sur un GSM.
// Tout se mesure par rapport à la fiche, jamais à la page : grande ou petite, elle a exactement la même mise en page. Il suffit de charger css/fiches.css.
import { h, ico, typo } from '../ui.js';
import { image, video } from '../medias.js';
import { youtube } from '../partie.js';
import { enBlocs, enLigne, media, plein, vide } from './modele.js';
import { formule } from './formules.js';

export const adresse = (s) => (/^(https?:|data:|blob:)/.test(s) ? s : `quiz/images/${encodeURIComponent(s)}`);
// Le titre d'une fiche sans titre : la bonne réponse, sinon la question
export const titreDe = (q, i) => q.fiche?.titre || (q.type === 'quiz' && q.choix[q.bonnes?.[0]] ? q.choix[q.bonnes[0]].replace(/^./, (c) => c.toLocaleUpperCase('fr')) : '') || (q.texte ? (q.texte.length > 70 ? `${q.texte.slice(0, 68).replace(/\s+\S*$/, '')}…` : q.texte) : `Fiche ${i + 1}`);

// ---------- textes ----------
const BALISES = { gras: 'b', italique: 'i', marque: 'mark', haut: 'sup', bas: 'sub' };
export const ligne = (l) => l.map((x) => (typeof x === 'string' ? typo(x) : x.g === 'formule' ? formule(x.t) : x.g === 'api' ? h('span.fi-api', {}, x.t) : x.g === 'couleur' ? h('span', { 'data-teinte': x.teinte }, ligne(x.c)) : h(BALISES[x.g], {}, ligne(x.c))));
export const texteCourt = (t) => ligne(enLigne(t || ''));
const paragraphe = (l) => h('p', {}, l.flatMap((x, i) => [i > 0 && h('br'), ...ligne(x)]));
export const paragraphes = (t) => enBlocs(t).map((b) => (b.p ? paragraphe(b.p) : h(b.l, b.l === 'ol' && b.debut !== 1 ? { start: b.debut } : {}, b.items.map((x) => h('li', {}, ligne(x))))));

// ---------- images, vidéos et sons ----------
const attente = (t, i) => h('div.fi-attente', {}, ico(i), h('span', {}, t));
export const vignette = (b) => { const id = b.video && youtube(b.video.src); return id ? h('img', { src: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, alt: '' }) : null; };
// Un média dans un cadre blanc, comme une photo collée. « lecteurs » : on peut l'écouter ou le regarder ici ; sinon, une vignette
function cadre(b, { lecteurs, surSouci, F }) {
  const c = h('div.fi-cadre'), fig = h('figure.fi-media', { 'data-genre': b.video ? (b.video.son ? 'son' : 'video') : 'image' }, h('div.fi-zone', {}, c, b.legende && h('figcaption', {}, texteCourt(b.legende)))), rate = (t) => { c.replaceChildren(attente(t, b.video ? 'film' : 'image')); surSouci?.(t); }, forme = (r) => fig.style.setProperty('--ra', Math.min(3, Math.max(0.5, r)));
  if (vide(b)) { c.append(attente(b.t === 'son' ? 'Son à choisir' : b.t === 'video' ? 'Vidéo à choisir' : 'Image à choisir', b.t === 'son' ? 'note' : b.t === 'video' ? 'film' : 'image')); return fig; }
  if (b.image) { const l = image(b.image, { surRatio: (r) => { forme(r); F.surTaille?.(); }, surRate: rate }); l.el.alt = b.alt || b.legende || ''; c.append(l.el); }
  else {
    forme(b.video.son ? 1.5 : 16 / 9); let l = null; const jouer = h('button.fi-lire', { type: 'button', 'aria-label': b.video.son ? 'Écouter' : 'Lire la vidéo' }, ico('lecture')), poser = () => { l = video(b.video, { surRatio: forme, surRate: rate, surFin: () => { fig.classList.remove('joue'); F.surFin?.(b); }, surGeste: () => fig.classList.remove('joue') }); F.lecteurs.push(l); c.replaceChildren(l.el, jouer); };
    const basculer = (e) => { e.stopPropagation(); if (!lecteurs) return; F.lecteurs.forEach((x) => x !== l && x.arreter()); fig.parentElement?.querySelectorAll('.joue').forEach((x) => x !== fig && x.classList.remove('joue')); if (!l) poser(); if (fig.classList.toggle('joue')) l.lire(); else l.pause(); F.surLecture?.(fig.classList.contains('joue')); };
    const v = vignette(b); if (v || !lecteurs) c.append(v || (b.video.son ? attente('Son', 'note') : h('video', { src: `${adresse(b.video.src)}${b.video.debut ? `#t=${b.video.debut}` : ''}`, muted: true, preload: 'metadata', playsinline: true })), jouer); else poser();
    if (lecteurs) { jouer.addEventListener('click', basculer); c.addEventListener('click', basculer); } else jouer.disabled = true;
  }
  if (lecteurs && b.image) { const g = h('button.fi-loupe', { type: 'button', 'aria-label': 'Agrandir ou réduire l’image', title: 'Agrandir ou réduire', onclick: (e) => { e.stopPropagation(); fig.classList.toggle('grand'); } }, ico('loupe')); c.append(g); c.addEventListener('click', () => fig.classList.toggle('grand')); }
  return fig;
}

// ---------- un bloc ----------
export function rendreBloc(b, o) {
  if (media(b)) return cadre(b, o); if (b.t === 'titre') return h('h2.fi-b.fi-titre', {}, texteCourt(b.texte));
  if (b.t === 'formule') return h('div.fi-b.fi-formule', {}, h('div', {}, formule(b.texte, { bloc: true })), b.legende && h('p', {}, texteCourt(b.legende)));
  if (b.t === 'tableau') { const [tete, ...tout] = b.entete === false ? [null, ...b.lignes] : b.lignes, reste = tout.filter((l) => l.some((c) => c.trim())); return h('div.fi-b.fi-tableau', {}, h('table', {}, tete && h('thead', {}, h('tr', {}, tete.map((c) => h('th', { scope: 'col' }, texteCourt(c))))), h('tbody', {}, reste.map((l) => h('tr', {}, l.map((c) => h('td', {}, texteCourt(c)))))))); }
  return b.t === 'retenir' ? h('div.fi-b.fi-retenir', {}, h('b.fi-etiquette', {}, 'À retenir'), paragraphes(b.texte).map((p) => { p.querySelectorAll('li').forEach((x) => { const s = h('span'); s.append(...x.childNodes); x.append(s); }); if (p.tagName === 'P') { const s = h('span'); s.append(...p.childNodes); p.append(s); } return p; })) : h('div.fi-b.fi-texte', {}, paragraphes(b.texte));
}

// ---------- la fiche bristol ----------
export const PLANCHER = 0.64; // en dessous, on ne lit plus depuis le fond de la classe
const PALIERS = [[1, 1], [0.94, 1], [0.88, 1], [0.82, 1], [0.82, 0], [0.76, 0], [0.7, 0], [PLANCHER, 0]];
// options : titre et numero (en-tête), lecteurs (vidéos et sons jouables), blocs (la fiche courte si rien n'est dit), apercu (l'éditeur montre ce qui dépasse au lieu de le cacher)
// Rend { el, regler(), fermer(), etat, blocs } ; regler() est rappelé seul quand la fiche change de taille
export function rendreFiche(fiche, { titre = fiche?.titre || '', numero = '', lecteurs = true, blocs = fiche?.courte || [], apercu = false, surSouci, surTaille, surLecture, surFin } = {}) {
  const F = { lecteurs: [], surLecture, surFin }, L = apercu ? blocs : plein(blocs), textes = L.filter((b) => !media(b)), medias = L.filter(media), elements = new Map();
  const dessiner = (b) => { const e = rendreBloc(b, { F }); if (vide(b)) e.classList.add('vide'); elements.set(b, e); return e; }, T = h('div.br-texte', {}, textes.map(dessiner)), C = medias.length > 0 && h('div.br-cote', { style: { '--n': medias.length } }, medias.map((b) => { const e = rendreBloc(b, { lecteurs, surSouci, F }); elements.set(b, e); return e; })), suite = h('p.br-suite', { hidden: true }, 'La suite est dans les fiches en PDF.');
  const el = h('article.bristol', { lang: 'fr', class: `${medias.length ? 'a-medias' : ''} ${textes.length ? '' : 'sans-texte'} ${apercu ? 'apercu' : ''}` }, h('header.br-tete', {}, h('div.br-titre', {}, h('h1', {}, texteCourt(titre))), numero && h('p.br-numero', {}, numero)), h('div.br-corps', {}, T, C), suite);
  const boite = h('div.br-boite', {}, el), H = el.querySelector('h1'), etat = { e: 1, serre: false, plein: 0, deborde: false, dehors: [] };

  // Chaque bloc finit sur une ligne bleue, et une formule trop large se réduit
  const caler = () => { const pas = parseFloat(getComputedStyle(T).lineHeight), l = T.clientWidth; for (const e of T.children) { e.style.minHeight = ''; const m = e.classList.contains('fi-formule') && e.querySelector('math'); if (m) { m.style.fontSize = ''; const w = m.getBoundingClientRect().width / zoom(); if (w > l) m.style.fontSize = `${Math.max(0.45, (l / w) * 0.98)}em`; } if (e.matches('.fi-formule, .fi-tableau, :has(math)')) e.style.minHeight = `${Math.ceil(e.offsetHeight / pas - 0.06) * pas}px`; } };
  const zoom = () => { const w = el.offsetWidth; return w ? el.getBoundingClientRect().width / w : 1; };
  const dernier = () => [...T.children].filter((e) => !e.matches('.vide, .cache')).at(-1); // le dernier bloc visible
  const poser = ([e, air]) => { el.style.setProperty('--e', e); el.classList.toggle('serre', !air); caler(); const f = dernier(); return !f || f.offsetTop + f.offsetHeight <= T.clientHeight + 2; };
  // Le titre prend la plus grande taille qui tient dans l'en-tête
  const tailler = () => { for (let k = 60; k > 26; k -= 2) { H.style.fontSize = `${k / 10}cqh`; if (H.scrollHeight <= H.parentElement.clientHeight + 1 && H.scrollWidth <= H.parentElement.clientWidth + 1) break; } };
  function regler() {
    if (!textes.length) { Object.assign(etat, { e: 1, serre: false, plein: 0, deborde: false, dehors: [] }); surTaille?.(etat); } if (!T.clientHeight) return textes.length ? etat : (tailler(), etat); T.querySelectorAll('.cache').forEach((x) => x.classList.remove('cache')); suite.hidden = true;
    tailler(); if (medias.length > 2 && textes.length) { el.classList.add('en-bas'); if (!PALIERS.slice(0, 5).some(poser)) el.classList.remove('en-bas'); } // trois médias et peu de texte : ils passent dessous, côte à côte, donc en plus grand
    const bas = poser(PALIERS.at(-1)), f = dernier(); etat.plein = f ? (f.offsetTop + f.offsetHeight) / T.clientHeight : 0; etat.deborde = !bas; etat.dehors = bas ? [] : textes.filter((b) => { const e = elements.get(b); return e.offsetTop + e.offsetHeight > T.clientHeight + 2; });
    let p = PALIERS.at(-1); if (bas) p = PALIERS.find(poser) || p; etat.e = p[0]; etat.serre = !p[1];
    // En jeu, jamais d'ascenseur : une fiche trop remplie (elle vient d'ailleurs) se réduit encore un peu, puis s'arrête proprement au dernier bloc entier
    if (!bas && !apercu) { if (!poser([0.5, 0])) { suite.hidden = false; for (let der = dernier(); der; der = dernier()) { if (der.offsetTop + der.offsetHeight <= T.clientHeight + 2 || der === T.firstElementChild) break; der.classList.add('cache'); } } etat.e = 0.5; }
    if (apercu) { for (const [b, e] of elements) e.classList.toggle('dehors', etat.dehors.includes(b)); el.classList.toggle('deborde', etat.deborde); } surTaille?.(etat); return etat;
  }
  F.surTaille = () => {}; const guet = new ResizeObserver(() => regler()); guet.observe(el); document.fonts?.ready.then(() => el.isConnected && regler());
  return { el: boite, fiche: el, blocs: elements, etat, regler, titrer(t) { H.replaceChildren(...texteCourt(t)); regler(); }, maj(b) { const e = elements.get(b); if (!e || media(b)) return; e.replaceWith(dessiner(b)); regler(); }, arreter() { const J = el.querySelectorAll('.joue'); F.lecteurs.forEach((l) => l.arreter()); J.forEach((x) => x.classList.remove('joue')); el.querySelectorAll('.lue').forEach((x) => x.classList.remove('lue')); if (J.length) surLecture?.(false); }, fermer() { guet.disconnect(); F.lecteurs.splice(0).forEach((l) => l.fermer()); } };
}
