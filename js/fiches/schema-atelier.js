// L'outil pour légender un schéma : on clique sur l'image pour poser un repère, on le fait glisser, on écrit son nom à côté.
import { h, ico, avis } from '../ui.js';
import { jouer } from '../son.js';
import { blocIllustration } from '../medias.js';
import { adresse } from './rendu.js';
import { REPERES } from './modele.js';

const borner = (x) => Math.round(Math.min(100, Math.max(0, x)) * 10) / 10;
// champ(objet, clé, bloc, options) vient de l'atelier : un champ relié à la fiche, avec sa barre de mise en forme
export function editeurSchema(z, b, { change, champ }) {
  b.reperes ||= []; const plan = h('div.sc-plan'), liste = h('ol.sc-liste'), aide = h('p.sc-aide'), zone = h('div.sc-zone', {}, plan, h('div.sc-droite', {}, aide, liste)), choisir = blocIllustration(z, b, { seul: 'image', change: () => { change(); dessiner(); } });
  const points = () => [...plan.querySelectorAll('.sc-point')], champs = () => [...liste.querySelectorAll('textarea')];
  const viser = (i) => { points().forEach((p, k) => p.classList.toggle('vise', k === i)); [...liste.children].forEach((l, k) => l.classList.toggle('vise', k === i)); };
  const oter = (i) => { b.reperes.splice(i, 1); jouer('clic'); change(); dessiner(); (points()[Math.min(i, b.reperes.length - 1)] || plan).focus({ preventScroll: true }); };
  const placer = (i, x, y) => { const r = b.reperes[i], p = points()[i]; r.x = borner(x); r.y = borner(y); p.style.left = `${r.x}%`; p.style.top = `${r.y}%`; };
  const lieu = (e) => { const c = plan.getBoundingClientRect(); return [((e.clientX - c.left) / c.width) * 100, ((e.clientY - c.top) / c.height) * 100]; };
  const ajouter = (x, y) => { if (b.reperes.length >= REPERES) return avis(`Un schéma compte au plus ${REPERES} repères.`, { icone: 'schema' }); b.reperes.push({ x: borner(x), y: borner(y), t: '' }); jouer('pop'); change(); dessiner(); champs().at(-1)?.focus({ preventScroll: true }); viser(b.reperes.length - 1); };
  // Un repère se déplace à la souris, au doigt ou aux flèches (Maj pour aller plus vite)
  function point(r, i) {
    let tire = false; return h('button.sc-point', { type: 'button', style: { left: `${r.x}%`, top: `${r.y}%` }, 'aria-label': `Repère ${i + 1}${r.t ? `, ${r.t}` : ''}. Flèches pour le déplacer, Suppr pour l’enlever.`, onfocus: () => viser(i),
      onpointerdown: (e) => { if (e.button) return; tire = false; e.target.setPointerCapture(e.pointerId); viser(i); }, onpointermove: (e) => { if (!e.target.hasPointerCapture(e.pointerId)) return; tire = true; placer(i, ...lieu(e)); }, onpointerup: (e) => { e.target.releasePointerCapture(e.pointerId); if (tire) change(); },
      onclick: (e) => { e.stopPropagation(); if (!tire) champs()[i]?.focus({ preventScroll: true }); tire = false; },
      onkeydown: (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], k = e.shiftKey ? 5 : 1; if (d) { e.preventDefault(); placer(i, r.x + d[0] * k, r.y + d[1] * k); change(); } else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); oter(i); } } }, i + 1);
  }
  function dessiner() {
    zone.hidden = !b.image; if (!b.image) return; const n = b.reperes.length;
    plan.replaceChildren(h('img', { src: adresse(b.image), alt: '', draggable: 'false', onload: (e) => plan.style.setProperty('--ra', Math.min(3, Math.max(0.5, e.target.naturalWidth / e.target.naturalHeight || 1.6))) }), ...b.reperes.map(point));
    aide.textContent = n ? 'Un nom laissé vide donne une ligne à compléter.' : 'Clique sur l’image à chaque endroit à nommer. Un numéro s’y pose, et tu écris son nom ici.';
    liste.replaceChildren(...b.reperes.map((r, i) => { const e = champ(r, 't', b, { max: 120, nom: `Nom du repère ${i + 1}`, indice: 'Nom de cette partie', classe: 'fin' }); e.addEventListener('focus', () => viser(i)); e.addEventListener('keydown', (x) => { if (x.key === 'Enter') champs()[i + 1]?.focus(); }); return h('li', {}, h('b', { 'aria-hidden': 'true' }, i + 1), e, h('button', { type: 'button', title: 'Enlever ce repère', 'aria-label': `Enlever le repère ${i + 1}`, onclick: () => oter(i) }, ico('poubelle'))); }));
  }
  Object.assign(plan, { tabIndex: 0 }); plan.setAttribute('role', 'group'); plan.setAttribute('aria-label', 'Image du schéma. Entrée pose un repère au milieu.');
  plan.addEventListener('click', (e) => ajouter(...lieu(e))); plan.addEventListener('keydown', (e) => { if (e.target === plan && e.key === 'Enter') { e.preventDefault(); ajouter(50, 50); points().at(-1)?.focus({ preventScroll: true }); } });
  dessiner(); return [choisir, zone];
}
