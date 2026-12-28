// La fenêtre de choix du décor : les lieux rangés par catégorie, avec une recherche qui ne craint ni les accents ni les fautes de majuscules.
import { h, ico, bouton, feuillet, pluriel } from './ui.js';
import { jouer } from './son.js';
import { sansAccent } from './identite.js';
import { NOMS_DECORS, CATEGORIES, MOTS_CLES } from './decors-liste.js';
import { lieux, categories } from './version.js';
import { selon } from './style.js';

export { sansAccent };
const parmi = (id) => CATEGORIES.filter((c) => c.lieux.includes(id)), INDEX = new Map();
const texteDe = (id) => INDEX.get(id) || INDEX.set(id, sansAccent([NOMS_DECORS[id].nom, NOMS_DECORS[id].phrase, MOTS_CLES[id] || '', ...parmi(id).map((c) => `${c.nom} ${c.mots || ''}`)].join(' '))).get(id);
// Chaque mot tapé doit commencer un mot du lieu ; un lieu dont le nom correspond passe devant
export function chercher(texte) {
  const M = sansAccent(texte).split(/\s+/).filter(Boolean), dans = (t, m) => (` ${t}`).includes(` ${m}`) || (m.length > 4 && t.includes(m)); if (!M.length) return lieux();
  return lieux().filter((id) => M.every((m) => dans(texteDe(id), m))).map((id, i) => [id, M.every((m) => dans(sansAccent(NOMS_DECORS[id].nom), m)) ? i : 1e3 + i]).sort((a, b) => a[1] - b[1]).map(([id]) => id);
}
let rayon = ''; // la dernière catégorie ouverte
// choisi : l'identifiant réglé ('' = celui du questionnaire) ; prevu : celui que demande le questionnaire ; choisir(id)
export function panneauDecors({ choisi, prevu, choisir }) {
  const LIEUX = lieux(), RAYONS = categories(); if (!RAYONS.some((c) => c.id === rayon)) rayon = '';
  const vue = (id) => h('img', { src: `img/decors/${id}.webp`, alt: '', width: 440, height: 248, loading: 'lazy', decoding: 'async', onerror: (e) => e.target.remove() });
  const carte = (id, nom, phrase, image) => h('button.lieu', { type: 'button', role: 'radio', 'aria-checked': String(id === choisi), style: { '--c': NOMS_DECORS[id]?.c || 'var(--roi)' }, onclick: () => { jouer('choix'); choisir(id); f.fermer(); } }, h('span.lieu-vue', {}, image), h('b', {}, nom), h('small', {}, phrase));
  const lieu = (id) => carte(id, NOMS_DECORS[id].nom, NOMS_DECORS[id].phrase, vue(id)), grille = (L, classe = '') => h('div.lieux', { class: classe, role: 'radiogroup', 'aria-label': 'Décor' }, L);
  const speciaux = () => [prevu && LIEUX.includes(prevu) && carte('', 'Celui du questionnaire', NOMS_DECORS[prevu].nom, vue(prevu)), carte('surprise', 'Surprise', prevu ? 'Un lieu tiré au sort pour cette partie' : 'Un lieu tiré au sort à chaque partie', ico('de'))].filter(Boolean);
  const champ = h('input', { type: 'search', placeholder: selon('Chercher un décor : mer, chimie, foot…', 'Chercher un décor : marbre, ville, gala…'), 'aria-label': 'Chercher un décor', autocomplete: 'off', spellcheck: 'false' }), etat = h('p.decors-etat', { role: 'status' }), zone = h('div.decors-zone', { tabindex: -1 });
  const total = h('button', { type: 'button', onclick: () => ouvrir('') }, h('span', {}, 'Tous les décors'), h('small', {}, LIEUX.length));
  const onglets = new Map([['', total], ...(RAYONS.length > 1 ? RAYONS : []).map((c) => [c.id, h('button', { type: 'button', style: { '--c': c.c }, onclick: () => ouvrir(c.id) }, h('span', {}, c.nom), h('small', {}, c.lieux.length))])]);
  function montrer() {
    const t = champ.value.trim(); let vide = false; zone.scrollTop = 0;
    if (t) { const L = chercher(t); vide = !L.length; etat.textContent = vide ? `Aucun décor pour « ${t} ».` : `${pluriel(L.length, 'décor')} pour « ${t} »`; zone.replaceChildren(vide ? h('div.decors-vide', {}, h('p', {}, 'Essaie un mot plus court, ou choisis une catégorie à gauche.'), bouton('Tout afficher', () => { champ.value = ''; ouvrir(''); champ.focus(); }, { classe: 'papier' })) : grille(L.map(lieu))); }
    else if (rayon) { const c = RAYONS.find((x) => x.id === rayon); etat.textContent = ''; zone.replaceChildren(h('h3', {}, c.nom), grille(c.lieux.map(lieu))); }
    else { etat.textContent = ''; const vus = new Set(); zone.replaceChildren(grille(speciaux(), 'rapides'), ...RAYONS.flatMap((c) => { const L = c.lieux.filter((id) => !vus.has(id)); L.forEach((id) => vus.add(id)); return L.length ? [...(RAYONS.length > 1 ? [h('h3', {}, c.nom)] : []), grille(L.map(lieu))] : []; })); }
    for (const [id, b] of onglets) b.toggleAttribute('aria-current', !t && id === rayon);
  }
  function ouvrir(id) { jouer('clic'); rayon = id; champ.value = ''; montrer(); onglets.get(id).scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  champ.addEventListener('input', montrer); champ.addEventListener('keydown', (e) => { if (e.key === 'Escape' && champ.value) { e.preventDefault(); e.stopPropagation(); champ.value = ''; montrer(); } else if (e.key === 'Enter') { const b = zone.querySelectorAll('.lieu'); if (champ.value.trim() && b.length) b[0].click(); } });
  montrer(); const f = feuillet('Décor', [...(RAYONS.length > 1 ? [h('nav.decors-rayons', { 'aria-label': 'Catégories de décors' }, ...onglets.values())] : []), h('div.decors-corps', {}, etat, zone)], { classe: `decors-fen${RAYONS.length > 1 ? '' : ' seul'}` });
  f.querySelector('h2').after(h('label.recherche', {}, ico('loupe'), champ)); champ.focus({ preventScroll: true });
  if (choisi) { const b = zone.querySelector(`[aria-checked=true]`); if (b) zone.scrollTop = Math.max(0, b.offsetTop - zone.offsetTop - zone.clientHeight / 3); }
  return f;
}
