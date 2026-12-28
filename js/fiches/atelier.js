// L'atelier des fiches : à gauche les questions, au milieu les blocs qu'on écrit, à droite la fiche telle que la classe la verra et la palette de symboles.
// Il prend la place de l'éditeur le temps d'écrire, puis la lui rend. Tout s'enregistre au fur et à mesure par « toucher », comme le reste du questionnaire.
import { h, ico, bouton, confirmer, choix, typo, avis } from '../ui.js';
import { jouer } from '../son.js';
import { tiroir, blocIllustration, retenir, recevoir } from '../medias.js';
import { BLOCS, COULEURS, LIMITES, media, plein, blocNu, nouvelleCle, couperTexte, dureeLecture, vide, porteeVierge, lireSource, ecrireSource } from './modele.js';
import { rendreFiche, titreDe } from './rendu.js';
import { formule, lireFormule } from './formules.js';
import { PALETTE, chercher } from './symboles.js';
import { editeurSchema } from './schema-atelier.js';
import { editeurPortee } from './portee-atelier.js';
import { taire } from './portee.js';

const T = (texte, indice) => ({ t: 'texte', texte, indice }), R = (indice, texte = '') => ({ t: 'retenir', texte, indice }), S = (texte) => ({ t: 'titre', texte }), G = (...lignes) => ({ t: 'tableau', entete: true, lignes });
// Des points de départ : des blocs vides avec une consigne dedans. Ce qui reste vide ne s'affiche jamais.
const MODELES = [
  { nom: 'Définition', i: 'texte', aide: 'Un mot, son sens, un exemple', faire: () => [T('', 'Le mot en gras, puis sa définition en une phrase : **photosynthèse** : …'), T('', 'Un exemple concret, tiré du cours ou de la vie de tous les jours'), R('La phrase à garder si on n’en garde qu’une')] },
  { nom: 'Règle et exemple', i: 'retenir', aide: 'Une règle, un cas, un piège', faire: () => [S('La règle'), T('', 'La règle, en une ou deux phrases'), S('Un exemple'), T('', 'Un exemple qui applique la règle'), R('L’exception ou le piège à éviter')] },
  { nom: 'Formule', i: 'formule', aide: 'La formule et ses grandeurs', faire: () => [{ t: 'formule', texte: '', indice: 'v = d/t' }, G(['Symbole', 'Grandeur', 'Unité'], ['', '', ''], ['', '', ''], ['', '', '']), T('', 'Quand s’en sert-on ? Un calcul rapide avec de vrais nombres')] },
  { nom: 'Vocabulaire et prononciation', i: 'voix', aide: 'Mot, sons, traduction', faire: () => [G(['Mot', 'Prononciation', 'Traduction'], ['', '', ''], ['', '', ''], ['', '', '']), R('Le son qui n’existe pas en français, ou l’accent à ne pas oublier')] },
  { nom: 'Date et contexte', i: 'sablier', aide: 'Quand, où, qui, pourquoi', faire: () => [G(['Quand ?', 'Où ?', 'Qui ?'], ['', '', '']), T('', 'Ce qui se passe à ce moment-là, en deux ou trois phrases'), R('Ce que cela a changé')] },
  { nom: 'Comparaison', i: 'tableau', aide: 'Deux notions côte à côte', faire: () => [G(['', 'Première notion', 'Deuxième notion'], ['Point commun', '', ''], ['Différence', '', ''], ['Exemple', '', '']), R('Le moyen simple de ne plus les confondre')] },
];
const SENS = { courte: { nom: 'Fiche courte', ou: 'pendant le jeu', aide: 'Elle s’affiche juste après la bonne réponse, sur un seul écran.' }, longue: { nom: 'Fiche longue', ou: 'dans le PDF', aide: 'Elle ne passe jamais pendant le jeu. Ici, prends la place qu’il te faut.' } };

// Ce que la question sait déjà : son anecdote, et sa bonne réponse à retenir
function depuisQuestion(q) {
  const C = q.choix.filter((c) => c.trim()), bonnes = (q.bonnes || []).map((k) => q.choix[k]?.trim()).filter(Boolean), L = []; if (q.info?.trim()) L.push(T(q.info.trim()));
  if (q.type === 'ordre' && C.length) L.push(R('', C.map((c, i) => `${i + 1}. ${c.trim()}`).join('\n'))); else if (bonnes.length > 1) L.push(R('', bonnes.map((b) => `- ${b}`).join('\n'))); else if (bonnes[0]) L.push(R('', `${q.texte.trim()} **${bonnes[0]}**`)); return L;
}

// ---------- écrire dans un champ, avec « annuler » du navigateur ----------
const ecrire = (e, texte, a = e.selectionStart, b = e.selectionEnd) => { e.focus(); e.setSelectionRange(a, b); let ok = false; try { ok = !!texte && document.execCommand('insertText', false, texte); } catch { /* navigateur sans cette commande */ } if (!ok) { e.setRangeText(texte, a, b, 'end'); e.dispatchEvent(new Event('input', { bubbles: true })); } };
const PUCE = /^(\s*)(?:[-•–]|(\d{1,3})[.)])\s+/;
function entourer(e, av, ap) {
  const s = e.value, a = e.selectionStart, b = e.selectionEnd, teinte = av[0] === '{' && /\{[a-z]+\|$/.exec(s.slice(0, a)); // une couleur en remplace une autre
  if (teinte && s[b] === '}') { const d = a - teinte[0].length, meme = teinte[0] === av, x = s.slice(a, b); ecrire(e, meme ? x : av + x + ap, d, b + 1); e.setSelectionRange(d + (meme ? 0 : av.length), d + (meme ? 0 : av.length) + x.length); return; }
  if (s.slice(a - av.length, a) === av && s.slice(b, b + ap.length) === ap && !(av === '*' && s[a - 2] === '*' && s[a - 3] !== '*')) { const x = s.slice(a, b), d = a - av.length; ecrire(e, x, d, b + ap.length); e.setSelectionRange(d, d + x.length); return; }
  if (a === b) { ecrire(e, av + ap); e.setSelectionRange(a + av.length, a + av.length); return; }
  const x = s.slice(a, b).split('\n').map((l) => { const p = PUCE.exec(l)?.[0] || '', m = l.slice(p.length), t = m.trim(); return t ? p + m.replace(t, () => av + t + ap) : l; }).join('\n'); ecrire(e, x, a, b); const seul = !s.slice(a, b).includes('\n') && x.startsWith(av) && x.endsWith(ap); e.setSelectionRange(a + (seul ? av.length : 0), a + x.length - (seul ? ap.length : 0));
}
function lister(e, numeros) {
  const s = e.value, a = s.lastIndexOf('\n', e.selectionStart - 1) + 1; let b = s.indexOf('\n', e.selectionEnd); if (b < 0) b = s.length; const L = s.slice(a, b).split('\n'), deja = L.every((l) => { const m = PUCE.exec(l); return m && !!m[2] === numeros; }); let n = 1;
  ecrire(e, L.map((l) => { const nu = l.replace(PUCE, ''); return deja ? nu : numeros ? `${n++}. ${nu}` : `- ${nu}`; }).join('\n'), a, b);
}
// Entrée dans une liste : la ligne suivante reçoit sa puce ; sur une puce vide, la liste s'arrête
function suivre(e, x) { if (x.key !== 'Enter' || x.shiftKey || x.isComposing) return; const s = e.value, i = e.selectionStart, a = s.lastIndexOf('\n', i - 1) + 1, m = PUCE.exec(`${s.slice(a, i)} `); if (!m) return; x.preventDefault(); if (!s.slice(a + m[0].length, i).trim()) ecrire(e, '', a, i); else ecrire(e, `\n${m[2] ? `${+m[2] + 1}. ` : '- '}`, i, e.selectionEnd); }

// ================= l'atelier =================
// z : le questionnaire en cours ; i : la question ouverte ; hote : la scène ; surFin(i) rend la main à l'éditeur
export function ouvrirFiches(z, { i = 0, hote, toucher, surFin }) {
  z.fiches ||= []; let ou = { g: 'q', i }, sens = 'courte', cible = null, F = null, attente = 0, jete = null, tour = 0; const jetes = [], cartes = new Map(), q = () => z.questions[ou.i];
  const fiche = () => (ou.g === 'l' ? (z.fiches[ou.i].courte = [], z.fiches[ou.i]) : (q().fiche ||= { titre: '', courte: [], longue: [] })), blocs = () => fiche()[sens], nomAuto = () => (ou.g === 'l' ? 'Fiche libre' : titreDe({ ...q(), fiche: null }, ou.i));

  // ---------- les morceaux de l'écran ----------
  const rail = h('ol.ed-liste'), titre = h('input.at-titre', { type: 'text', maxlength: LIMITES.titre, 'aria-label': 'Titre de la fiche', oninput: () => { fiche().titre = titre.value; F?.titrer(titre.value || nomAuto()); change(true); } }), onglets = h('div.at-sens'), liste = h('ol.at-blocs'), depart = h('div.at-depart'), barre = h('div.at-barre', { role: 'toolbar', 'aria-label': 'Mise en forme' }), ajouts = h('div.at-ajouts', { role: 'group', 'aria-label': 'Ajouter un bloc' });
  const vue = h('div.at-vue'), niveau = h('i'), mesure = h('b'), detail = h('span'), surplus = bouton('Basculer le surplus dans la fiche longue', basculer, { icone: 'fiche' }), jauge = h('div.at-jauge', { 'aria-live': 'polite' }, h('div.at-niveau', {}, niveau), h('p', {}, mesure, detail), surplus), palette = h('section.at-palette', { 'aria-label': 'Symboles' });

  // ---------- à gauche : les fiches ----------
  const etats = (f) => h('span.at-etats', {}, plein(f?.courte).length > 0 && h('i.courte', {}, 'courte'), plein(f?.longue).length > 0 && h('i.longue', {}, 'longue')), nomDe = (g, n) => (g === 'q' ? z.questions[n].texte.trim() || 'Question à écrire' : z.fiches[n].titre?.trim() || 'Sans titre');
  // Une corbeille sur chaque fiche écrite. La question, elle, reste toujours dans le quiz.
  const laFiche = (g, n) => (g === 'q' ? z.questions[n].fiche : z.fiches[n]), ecrite = (g, n) => { const f = laFiche(g, n); return !!f && !!(f.titre?.trim() || f.courte?.length || f.longue?.length); }, jetable = (g, n) => g === 'l' || ecrite(g, n);
  async function jeterFiche(g, n) {
    const f = laFiche(g, n), nom = g === 'q' ? `la question ${n + 1}` : `« ${typo(f.titre?.trim() || 'Sans titre')} »`;
    if (ecrite(g, n) && !(await confirmer(g === 'q' ? `Supprimer la fiche de ${nom} ?` : 'Supprimer cette fiche ?', g === 'q' ? 'La fiche courte et la fiche longue seront effacées, avec leurs images. La question reste dans le quiz.' : `${nom} sera effacée, avec ses images.`, 'Supprimer'))) return;
    jouer('pschit'); jetes.push(...(f.courte || []), ...(f.longue || [])); const ici = ou.g === g && ou.i === n; if (g === 'q') delete z.questions[n].fiche; else { z.fiches.splice(n, 1); if (ou.g === 'l' && n < ou.i) ou.i--; } toucher(); avis('Fiche supprimée.', { icone: 'poubelle' });
    if (!ici) return majRail(); if (g === 'q') ouvrir('q', n); else if (z.fiches.length) ouvrir('l', Math.min(n, z.fiches.length - 1)); else ouvrir('q', Math.min(i, z.questions.length - 1));
  }
  const vignette = (g, n) => h('li', { class: jetable(g, n) ? 'jetable' : '' }, jetable(g, n) && h('button.at-jeter', { type: 'button', title: 'Supprimer cette fiche', 'aria-label': `Supprimer la fiche : ${nomDe(g, n)}`, onclick: () => { jouer('clic'); jeterFiche(g, n); } }, ico('poubelle')), h('button.ed-v.at-v', { type: 'button', 'aria-current': String(ou.g === g && ou.i === n), 'aria-label': `${g === 'q' ? `Question ${n + 1}` : 'Fiche libre'} : ${nomDe(g, n)}`, onclick: () => { jouer('clic'); ouvrir(g, n); } }, g === 'q' ? h('b', {}, n + 1) : h('b', {}, ico('fiche')), h('span.ed-v-t', {}, typo(nomDe(g, n))), etats(g === 'q' ? z.questions[n].fiche : z.fiches[n])));
  const majRail = () => { rail.replaceChildren(...z.questions.map((_, n) => vignette('q', n)), ...z.fiches.map((_, n) => vignette('l', n))); }, monEntree = () => rail.children[ou.g === 'q' ? ou.i : z.questions.length + ou.i], majEntree = () => monEntree()?.replaceWith(vignette(ou.g, ou.i));
  const ouvrir = (g, n) => { ou = { g, i: n }; sens = g === 'l' ? 'longue' : plein(q().fiche?.courte).length || !plein(q().fiche?.longue).length ? 'courte' : 'longue'; jete = null; majRail(); monEntree()?.scrollIntoView({ block: 'nearest' }); dessiner(); };
  const libre = () => { z.fiches.push({ k: nouvelleCle(), titre: '', longue: [] }); ouvrir('l', z.fiches.length - 1); toucher(); titre.focus(); };

  // ---------- au milieu : les blocs ----------
  const change = (sansApercu) => { toucher(); majEntree(); oter.hidden = !jetable(ou.g, ou.i); if (!sansApercu) bientot(); else if (sens === 'longue') bientot(); };
  // Un champ relié à une donnée. « type » dit à la palette et à la barre ce qu'il accepte : texte riche, ligne ou formule
  const champ = (o, k, b, { lignes = 1, type = 'ligne', max, nom, indice, apres, classe = '' } = {}) => {
    const e = h('textarea.at-champ', { rows: lignes, maxlength: max, 'aria-label': nom, placeholder: indice, 'data-type': type, class: classe, spellcheck: type !== 'formule', oninput: () => { o[k] = type === 'texte' ? e.value : e.value.replace(/\n/g, ' '); haut(); apres?.(); if (F && !media(b)) F.maj(b); change(!media(b)); } }), haut = () => { e.style.height = 'auto'; e.style.height = `${e.scrollHeight + 4}px`; };
    e.value = o[k] || ''; e.addEventListener('focus', () => { cible = e; majBarre(); }); e.addEventListener('keydown', (x) => { if ((x.ctrlKey || x.metaKey) && !x.altKey && (x.key === 'b' || x.key === 'i') && type !== 'formule') { x.preventDefault(); entourer(e, ...(x.key === 'b' ? ['**', '**'] : ['*', '*'])); return; } if (type === 'texte') suivre(e, x); else if (x.key === 'Enter') x.preventDefault(); }); requestAnimationFrame(haut); return e;
  };
  // La source tient dans un seul champ : le texte d'abord, l'adresse ensuite. Une image venue du web sans source se signale, sans rien bloquer.
  const dehors = (b) => /^https?:/.test(b.reserve ? b.reserve.src || '' : b.image || b.video?.src || '');
  const vues = new Map(), oublier = (b) => { const a = b.reserve?.src || (b.reserve ? 'fichier' : b.image || b.video?.src || ''), v = vues.get(b.k); vues.set(b.k, a); if (v && v !== a && b.credit) { b.credit = b.lien = ''; cartes.get(b)?.querySelector('.source')?.replaceWith(provient(b)); } }; // une autre image : la source d'avant ne vaut plus
  const provient = (b) => { const o = { get s() { return ecrireSource(b); }, set s(v) { const x = lireSource(v); b.credit = x.texte.slice(0, 200); b.lien = x.lien; e.classList.toggle('manque', dehors(b) && !b.credit); } }, e = champ(o, 's', b, { max: 700, nom: 'Source', indice: 'Source : auteur ou autrice, licence, adresse de la page', classe: `fin source ${dehors(b) && !b.credit ? 'manque' : ''}` }); return e; };
  const sources = () => { const f = fiche(), e = h('textarea.at-champ.fin', { rows: 2, 'data-type': 'formule', 'aria-label': 'Sources de la fiche', placeholder: 'Une source par ligne : auteur ou autrice, titre, année, adresse', spellcheck: 'false', oninput: () => { const L = e.value.split('\n').filter((x) => x.trim()).slice(0, LIMITES.sources).map(lireSource).filter((x) => x.texte || x.lien).map((x) => ({ texte: x.texte, ...(x.lien && { lien: x.lien }) })); if (L.length) f.sources = L; else delete f.sources; haut(); change(true); } }), haut = () => { e.style.height = 'auto'; e.style.height = `${e.scrollHeight + 4}px`; }; e.value = (f.sources || []).map(ecrireSource).join('\n'); requestAnimationFrame(haut); return h('details.at-sources', { open: !!f.sources?.length, ontoggle: haut }, h('summary', {}, 'Sources des textes de cette fiche'), e, h('p.aide', {}, 'Elles forment la bibliographie du PDF, avec celles des images, des vidéos et des sons.')); };
  function corps(b) {
    if (b.t === 'titre') return champ(b, 'texte', b, { max: 160, nom: 'Sous-titre', indice: b.indice || 'Un sous-titre' });
    if (b.t === 'formule') { const vu = h('div.at-formule', { 'aria-live': 'polite' }), voir = () => { const s = b.texte?.trim(), f = s && lireFormule(s); vu.replaceChildren(...(s ? [formule(s, { bloc: true }), f.souci && h('p', {}, f.souci)].filter(Boolean) : [h('span', {}, 'x^2, H_2O, racine(x), a/b, (a+b)/(c+d), pi, >=, ->. L’écriture LaTeX marche aussi : \\frac{a}{b}')])); vu.classList.toggle('vide', !s); }; voir(); return [champ(b, 'texte', b, { type: 'formule', max: 600, nom: 'Formule', indice: b.indice || 'x = (-b +- racine(b^2 - 4ac))/(2a)', apres: voir, classe: 'code' }), vu, champ(b, 'legende', b, { max: 200, nom: 'Légende de la formule', indice: 'Légende, facultative', classe: 'fin' })]; }
    if (b.t === 'portee') return [...editeurPortee(b, { change: () => { F?.maj(b); change(true); } }), champ(b, 'legende', b, { max: 200, nom: 'Légende de la portée', indice: 'Légende : le titre du morceau, ce qu’il faut entendre…', classe: 'fin' })];
    if (media(b) && !vues.has(b.k)) oublier(b); const dessous = () => [champ(b, 'legende', b, { max: 200, nom: 'Légende', indice: b.t === 'schema' ? 'Titre du schéma, affiché dessous' : 'Légende, affichée sous le média', classe: 'fin' }), provient(b), champ(b, 'alt', b, { max: 250, nom: 'Description pour qui ne voit pas l’image', indice: 'Ce qu’on y voit, pour qui ne voit pas l’image', classe: 'fin' })];
    if (b.t === 'schema') return [...editeurSchema(z, b, { champ, change: () => { oublier(b); change(); } }), ...dessous()];
    if (b.t === 'tableau') return tableau(b); if (media(b)) { const e = blocIllustration(z, b, { change: () => { oublier(b); b.t = b.video ? (b.video.son ? 'son' : 'video') : b.image ? 'image' : b.t; change(); const c = cartes.get(b); c?.querySelector('header b').replaceChildren(BLOCS[b.t].nom); } }); return [e, ...dessous()]; }
    return champ(b, 'texte', b, { type: 'texte', lignes: 2, max: LIMITES[sens].texte, nom: BLOCS[b.t].nom, indice: b.indice || (b.t === 'retenir' ? 'La phrase à garder' : 'Écris ici. Une ligne qui commence par « - » devient une liste.') });
  }
  function tableau(b) {
    const refaire = (l, c) => { change(); cartes.get(b)?.querySelector('.at-corps').replaceChildren(...tableau(b)); if (l !== undefined) cartes.get(b)?.querySelector(`[data-l="${l}"][data-c="${c}"]`)?.focus(); }, n = b.lignes[0].length;
    const grille = h('div.at-tableau', { style: { '--n': n } }, b.lignes.map((ligne, l) => ligne.map((_, c) => { const e = champ(ligne, c, b, { max: LIMITES.cellule, nom: `Ligne ${l + 1}, colonne ${c + 1}` }); e.dataset.l = l; e.dataset.c = c; return h('div', { class: l === 0 && b.entete !== false ? 'tete' : '', onclick: () => e.focus() }, e); })));
    // Un tableau copié depuis Excel ou Word se répartit dans les cases
    grille.addEventListener('paste', (x) => { const t = x.clipboardData?.getData('text/plain') || ''; if (!/\t|\n./.test(t.trim()) || !x.target.dataset.l) return; x.preventDefault(); const L = t.replace(/\r/g, '').replace(/\n+$/, '').split('\n').map((s) => s.split('\t')), l0 = +x.target.dataset.l, c0 = +x.target.dataset.c, C = Math.min(LIMITES.colonnes, Math.max(n, c0 + Math.max(...L.map((s) => s.length)))); b.lignes = b.lignes.map((s) => [...s, ...Array(C - s.length).fill('')]); L.forEach((s, i) => { const l = l0 + i; if (l >= LIMITES.lignes) return; b.lignes[l] ||= Array(C).fill(''); s.forEach((v, j) => { if (c0 + j < C) b.lignes[l][c0 + j] = v.trim().slice(0, LIMITES.cellule); }); }); refaire(l0, c0); });
    const geste = (t, i, f, non) => bouton(t, f, { icone: i, classe: 'discret', disabled: non }), entete = h('input', { type: 'checkbox', onchange: () => { b.entete = entete.checked; refaire(); } }); entete.checked = b.entete !== false;
    return [grille, h('div.at-outils', {}, geste('Ligne', 'plus', () => { b.lignes.push(Array(n).fill('')); refaire(b.lignes.length - 1, 0); }, b.lignes.length >= LIMITES.lignes), geste('Ligne', 'moins', () => { b.lignes.pop(); refaire(); }, b.lignes.length < 2), geste('Colonne', 'plus', () => { b.lignes.forEach((l) => l.push('')); refaire(0, n); }, n >= LIMITES.colonnes), geste('Colonne', 'moins', () => { b.lignes.forEach((l) => l.pop()); refaire(); }, n < 2), h('label', {}, entete, 'Ligne de titres'))];
  }
  function carte(b, n) {
    const L = blocs(), autre = sens === 'courte' ? 'longue' : 'courte', geste = (i, t, f, non) => h('button', { type: 'button', title: t, 'aria-label': `${t} (bloc ${n + 1})`, disabled: non, 'data-g': i, onclick: () => { jouer('clic'); f(); } }, ico(i)), bouger = (d, g) => { L.splice(n, 1); L.splice(n + d, 0, b); majBlocs(); change(); (cartes.get(b).querySelector(`[data-g=${g}]:not([disabled])`) || cartes.get(b).querySelector('[data-g]:not([disabled])')).focus(); };
    const e = h('li.at-bloc', { 'data-t': b.t }, h('header', {}, ico(BLOCS[b.t].icone), h('b', {}, BLOCS[b.t].nom), h('span.at-dehors', {}, 'Dépasse de l’écran'), h('span.at-gestes', {}, geste('haut', 'Monter', () => bouger(-1, 'haut'), n === 0), geste('bas', 'Descendre', () => bouger(1, 'bas'), n === L.length - 1), geste('dupliquer', 'Dupliquer', () => dupliquer(b, n), L.length >= LIMITES[sens].blocs),
      ou.g === 'q' && geste('fiche', sens === 'courte' ? 'Passer dans la fiche longue' : 'Passer dans la fiche courte', () => { L.splice(n, 1); fiche()[autre].push(b); jete = { texte: `Bloc passé dans la fiche ${autre}.` }; majBlocs(); change(); }, fiche()[autre].length >= LIMITES[autre].blocs), geste('poubelle', 'Supprimer', () => { L.splice(n, 1); jetes.push(b); jete = { b, n, L, texte: 'Bloc supprimé.' }; majBlocs(); change(); liste.querySelector('.at-remettre button')?.focus(); }))), h('div.at-corps', {}, corps(b))); cartes.set(b, e); return e;
  }
  async function dupliquer(b, n) { const c = blocNu(b); if (media(b)) { c.k = nouvelleCle(); if (b.reserve) await retenir(z, c, b.reserve); } blocs().splice(n + 1, 0, c); majBlocs(); change(); viser(c); }
  const viser = (b) => { const c = cartes.get(b), e = c?.querySelector('textarea'); c?.scrollIntoView({ block: 'nearest' }); (e || c?.querySelector('button'))?.focus({ preventScroll: true }); if (e) { cible = e; majBarre(); } };
  const neuf = (t) => (t === 'tableau' ? G(['', ''], ['', ''], ['', '']) : t === 'portee' ? porteeVierge() : MODELE_MEDIA.includes(t) ? { t, k: nouvelleCle(), image: null, video: null, legende: '', alt: '', ...(t === 'schema' && { reperes: [] }) } : { t, texte: '' }), MODELE_MEDIA = ['image', 'schema', 'video', 'son'];
  const poser = (l, ici) => { const L = blocs(), place = LIMITES[sens].blocs - L.length, x = l.slice(0, place); L.splice(ici ?? L.length, 0, ...x); jete = null; majBlocs(); change(); if (x[0]) viser(x[0]); return x; };
  function majBlocs() {
    cartes.clear(); const L = blocs(); liste.replaceChildren(...L.map(carte)); if (jete) { const { b, n, L: d, texte } = jete; liste.insertBefore(h('li.at-remettre', { role: 'status' }, texte, b && bouton('Remettre', () => { d.splice(n, 0, b); jetes.splice(jetes.indexOf(b), 1); jete = null; majBlocs(); change(); viser(b); }, { icone: 'annuler', classe: 'discret' })), b ? liste.children[n] || null : null); }
    ajouts.querySelectorAll('button').forEach((x) => { x.disabled = L.length >= LIMITES[sens].blocs; }); depart.hidden = L.length > 0 && !depart.classList.contains('ouvert'); majDepart();
  }
  const majDepart = () => { const deQ = ou.g === 'q' ? depuisQuestion(q()) : [], fermer = () => depart.classList.remove('ouvert'); depart.replaceChildren(h('h3', {}, blocs().length ? 'Ajouter un modèle' : 'Par où commencer ?'), h('div', {}, deQ.length > 0 && h('button.at-modele.vif', { type: 'button', onclick: () => { jouer('pop'); fermer(); poser(deQ); } }, ico('questions'), h('span', {}, h('b', {}, 'Partir de la question'), 'Sa bonne réponse et son anecdote')), MODELES.map((m) => h('button.at-modele', { type: 'button', onclick: () => { jouer('pop'); fermer(); poser(m.faire()); } }, ico(m.i), h('span', {}, h('b', {}, m.nom), m.aide))))); };

  // ---------- la barre de mise en forme ----------
  const garder = (e) => e.addEventListener('mousedown', (x) => x.preventDefault()); // le champ garde son curseur
  const outil = (i, nom, f, riche, texte) => { const e = h('button', { type: 'button', title: nom, 'aria-label': nom, 'data-riche': riche, onclick: () => { if (cible?.isConnected) f(cible); } }, texte || ico(i)); garder(e); return e; };
  barre.append(outil('', 'Gras (Ctrl + B)', (e) => entourer(e, '**', '**'), 1, h('b', {}, 'G')), outil('', 'Italique (Ctrl + I)', (e) => entourer(e, '*', '*'), 1, h('i', {}, 'I')), outil('', 'Surligner', (e) => entourer(e, '==', '=='), 1, h('mark', {}, 'S')), ...Object.keys(COULEURS).map((c) => outil('', `Écrire en ${c}`, (e) => entourer(e, `{${c}|`, '}'), 1, h('span.at-teinte', { 'data-teinte': c }, 'A'))),
    outil('puces', 'Liste à puces', (e) => lister(e, false), 2), outil('numeros', 'Liste numérotée', (e) => lister(e, true), 2), outil('', 'Exposant', () => inserer('^{¦}'), 0, h('span', {}, 'x', h('sup', {}, '2'))), outil('', 'Indice', () => inserer('_{¦}'), 0, h('span', {}, 'x', h('sub', {}, '2'))), outil('formule', 'Formule dans le texte', () => inserer('$¦$'), 1));
  const majBarre = () => { const t = cible?.isConnected ? cible.dataset.type : ''; barre.querySelectorAll('button').forEach((b) => { const r = +b.dataset.riche; b.disabled = !t || (r === 1 && t === 'formule') || (r === 2 && t !== 'texte'); }); };
  ajouts.append(...Object.entries(BLOCS).map(([t, b]) => bouton(b.nom, () => poser([neuf(t)]), { icone: b.icone, titre: `Ajouter : ${b.nom.toLowerCase()}`, classe: 'papier' })), bouton('Modèle', () => { depart.classList.toggle('ouvert'); depart.hidden = !depart.classList.contains('ouvert') && blocs().length > 0; if (!depart.hidden) { depart.scrollIntoView({ block: 'nearest' }); depart.querySelector('button').focus(); } }, { icone: 'plus', classe: 'papier' }));

  // ---------- la palette ----------
  // Un signe s'écrit dans le dernier champ touché. Dans une formule, une structure perd ses dollars.
  function inserer(x) {
    if (!cible?.isConnected) { const b = blocs().findLast((y) => !media(y) && y.t !== 'tableau' && y.t !== 'portee') || poser([neuf('texte')])[0]; cible = cartes.get(b)?.querySelector('textarea'); if (!cible) return; cible.setSelectionRange(cible.value.length, cible.value.length); }
    const e = cible, s = e.value, a = e.selectionStart, ligne = s.slice(s.lastIndexOf('\n', a - 1) + 1, a), dedans = e.dataset.type === 'formule' || (ligne.match(/(?<!\\)\$/g) || []).length % 2 === 1; let t = dedans ? x.replace(/^\$|\$$/g, '') : x; const p = t.indexOf('¦'), choisi = s.slice(a, e.selectionEnd); if (p < 0) return ecrire(e, t); t = t.replace('¦', () => choisi); ecrire(e, t); e.setSelectionRange(a + p + choisi.length, a + p + choisi.length);
  }
  let onglet = 'maths'; try { onglet = localStorage.getItem('kwizz-symboles') || onglet; } catch { /* navigation privée */ }
  const grille = h('div.at-signes'), dire = h('p.at-dire', { 'aria-live': 'polite' }, 'Passe sur un signe pour lire son nom.'), rideau = h('div.at-onglets', { role: 'tablist', 'aria-label': 'Familles de symboles' }), recherche = h('input.champ', { type: 'search', placeholder: 'Chercher un signe : racine, sch, delta…', 'aria-label': 'Chercher un signe', oninput: () => majPalette() });
  const signe = (v, nom, i = v) => { const e = h('button', { type: 'button', 'aria-label': nom, title: nom, tabindex: -1, class: [...v].length > 3 ? 'long' : '', onclick: () => { jouer('clic'); inserer(i); } }, /^\p{M}/u.test(v) ? `◌${v}` : v); garder(e); const lire = () => { dire.replaceChildren(h('b', {}, e.textContent), ` ${nom}`); }; e.addEventListener('pointerenter', lire); e.addEventListener('focus', lire); return e; };
  const majPalette = () => {
    const t = recherche.value.trim(), o = PALETTE.find((x) => x.id === onglet) || PALETTE[0]; rideau.replaceChildren(...PALETTE.map((x) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(!t && x === o), onclick: () => { jouer('clic'); onglet = x.id; recherche.value = ''; try { localStorage.setItem('kwizz-symboles', onglet); } catch { /* navigation privée */ } majPalette(); } }, x.nom)));
    const L = t ? chercher(t) : null; grille.replaceChildren(...(L ? (L.length ? [h('div', {}, L.map((s) => signe(s.v, `${s.nom} (${s.groupe})`, s.i)))] : [h('p', {}, `Aucun signe pour « ${t} ». Essaie un mot plus court.`)]) : [o.aide && h('p', {}, o.aide), ...o.groupes.flatMap((g) => [h('h4', {}, g.nom), h('div', {}, g.l.map((s) => signe(...s)))])].filter(Boolean))); grille.scrollTop = 0; grille.querySelector('button')?.setAttribute('tabindex', '0');
  };
  // Un seul arrêt de tabulation pour toute la grille : on s'y déplace aux flèches
  grille.addEventListener('keydown', (x) => { const B = [...grille.querySelectorAll('button')], n = B.indexOf(document.activeElement), haut = B[n]?.offsetTop, l = B.findIndex((b, k) => k > n && b.offsetTop > haut); const m = { ArrowRight: n + 1, ArrowLeft: n - 1, ArrowDown: l < 0 ? n : Math.min(B.length - 1, l + B.slice(l).findIndex((b, k, S) => b.offsetLeft >= B[n].offsetLeft || S[k + 1]?.offsetTop !== b.offsetTop)), ArrowUp: B.findLastIndex((b, k) => k < n && b.offsetTop < haut && b.offsetLeft <= B[n].offsetLeft + 2), Home: 0, End: B.length - 1 }[x.key]; if (n < 0 || m === undefined || !B[m]) return; x.preventDefault(); B[n].tabIndex = -1; B[m].tabIndex = 0; B[m].focus(); });
  palette.append(h('header', {}, h('h3', {}, 'Symboles'), recherche), rideau, grille, dire); majPalette();

  // ---------- à droite : l'aperçu et la place ----------
  const bientot = () => { clearTimeout(attente); attente = setTimeout(apercu, sens === 'longue' ? 700 : 60); };
  function apercu() {
    clearTimeout(attente); const f = fiche(); jauge.classList.toggle('longue', sens === 'longue'); const moi = ++tour;
    if (sens === 'courte') { F?.fermer(); F = rendreFiche(f, { titre: f.titre || nomAuto(), numero: `Question ${ou.i + 1}`, apercu: true, surTaille: mesurer }); vue.classList.remove('pages'); vue.replaceChildren(F.el); F.regler(); return; }
    F?.fermer(); F = null; vue.classList.add('pages'); surplus.hidden = true; if (!plein(f.longue).length) { vue.replaceChildren(h('p', {}, 'La page du PDF apparaîtra ici.')); mesure.textContent = ''; detail.textContent = SENS.longue.aide; return; }
    const c = h('iframe', { title: 'Aperçu de la page du PDF', class: 'arrive' }), k = vue.clientWidth / 834, ancien = vue.querySelector('iframe'); Object.assign(c.style, { width: '834px', height: `${vue.clientHeight / k}px`, transform: `scale(${k})` }); vue.append(c);
    import('./pdf.js').then(({ composerPages }) => composerPages(c, z, { contenu: 'longue', pages: 'suite', sens: 'portrait', question: true }, new Set([`${ou.g}${ou.i}`]))).then((n) => { if (moi !== tour) return c.remove(); const y = ancien?.contentWindow?.scrollY || 0; [...vue.children].forEach((x) => x !== c && x.remove()); c.classList.remove('arrive'); c.contentWindow.scrollTo(0, y); mesure.textContent = n > 1 ? `${n} pages` : '1 page'; detail.textContent = 'en A4. Seul le PDF la montre.'; }).catch((e) => { console.error(e); c.remove(); });
  }
  function mesurer(e) {
    if (sens !== 'courte') return; const p = Math.round(e.plein * 100), etat = e.deborde ? 'trop' : e.e < 0.76 ? 'juste' : 'bien', rien = !plein(fiche().courte).length, s = Math.round(dureeLecture(fiche().courte) / 5) * 5, lire = s > 40 ? `Environ ${s} s de lecture : c’est long pendant un jeu.` : `Environ ${s} s de lecture.`; jauge.dataset.etat = etat; niveau.style.width = `${Math.min(100, p)}%`; surplus.hidden = !e.deborde; mesure.textContent = rien ? '' : e.deborde ? 'Ça dépasse de l’écran.' : e.e < 0.76 ? 'Presque pleine, texte au plus petit.' : e.e < 0.94 ? 'Texte un peu réduit.' : 'Se lit de loin.'; detail.textContent = rien ? SENS.courte.aide : e.deborde ? 'La fin ne se verra pas pendant le jeu.' : lire; for (const [b, c] of cartes) c.classList.toggle('dehors', e.dehors.includes(b));
  }
  // Ce qui ne tient pas passe en tête de la fiche longue : la fin du dernier texte d'abord, puis des blocs entiers. « À retenir » reste le plus longtemps possible.
  function basculer() {
    const f = fiche(), sortis = []; let n = 0; const mesureMaintenant = () => { F.fermer(); F = rendreFiche(f, { titre: f.titre || nomAuto(), numero: ' ', apercu: true }); vue.replaceChildren(F.el); return F.regler().deborde; };
    while (n++ < 80 && mesureMaintenant()) { const L = f.courte.filter((b) => !media(b) && !vide(b)), b = L.filter((x) => x.t !== 'retenir').at(-1) || L.at(-1); if (!b) break; const x = (b.t === 'texte' || b.t === 'retenir') && couperTexte(b.texte); if (x) { b.texte = x[0]; const p = sortis[0]; if (p?.de === b) p.texte = `${x[1]}${PUCE.test(p.texte) || PUCE.test(x[1]) || b.texte.includes('\n') ? '\n' : ' '}${p.texte}`; else sortis.unshift({ t: b.t, texte: x[1], de: b }); } else { f.courte.splice(f.courte.indexOf(b), 1); const p = sortis[0]; if (p?.de === b) { b.texte = `${b.texte}${PUCE.test(p.texte) ? '\n' : ' '}${p.texte}`; sortis.shift(); } sortis.unshift(b); } }
    for (let t = f.courte.at(-1); t?.t === 'titre'; t = f.courte.at(-1)) sortis.unshift(f.courte.pop()); // un sous-titre ne reste pas seul en bas
    f.longue.unshift(...sortis.map(({ de, ...b }) => b)); jete = { texte: 'Le surplus est passé au début de la fiche longue.' }; majBlocs(); majSens(); change(); apercu();
  }

  // ---------- tout dessiner ----------
  const majSens = () => { onglets.replaceChildren(ou.g === 'l' ? h('p', {}, h('b', {}, 'Fiche libre'), ' pour la matière sans question, dans le PDF seulement.') : choix(Object.entries(SENS).map(([v, s]) => ({ v, t: `${s.nom}, ${s.ou}` })), sens, (v) => { sens = v; jete = null; depart.classList.remove('ouvert'); majBlocs(); apercu(); }, { nom: 'Sorte de fiche' })); };
  const dessiner = () => { const f = fiche(); cible = null; depart.classList.remove('ouvert'); titre.value = f.titre || ''; titre.placeholder = ou.g === 'l' ? 'Titre de la fiche' : `${nomAuto()} (titre automatique)`; oter.hidden = !jetable(ou.g, ou.i); majSens(); majBlocs(); majBarre(); apercu(); pied.replaceChildren(sources()); };
  const pied = h('div.at-pied');
  const oter = bouton('Supprimer', () => jeterFiche(ou.g, ou.i), { icone: 'poubelle', classe: 'discret' });
  async function terminer() { taire(); F?.fermer(); F = null; clearTimeout(attente); tour++; const gardes = new Set(); for (const x of [...z.questions.flatMap((y) => [...(y.fiche?.courte || []), ...(y.fiche?.longue || [])]), ...z.fiches.flatMap((y) => y.longue)]) gardes.add(x.k); for (const b of jetes) if (media(b) && !gardes.has(b.k)) tiroir.oter(`${z.id}|#${b.k}`).catch(() => {}); removeEventListener('resize', bientot); toile.remove(); surFin(ou.g === 'q' ? ou.i : i); }
  const pdf = async () => (await import('./pdf.js')).panneauFiches(z), toile = h('div.at', {}, h('header', {}, bouton('Revenir aux questions', terminer, { icone: 'retour', classe: 'papier' }), h('h1', {}, 'Fiches de matière'), bouton('Fiches en PDF', pdf, { icone: 'pdf' })), h('nav.ed-rail', { 'aria-label': 'Fiches' }, rail, bouton('Fiche libre', libre, { icone: 'plus', titre: 'Ajouter une fiche sans question' })),
    h('main.at-bureau', {}, h('div.at-tete', {}, titre, oter), onglets, barre, h('div.at-defile', {}, liste, depart, pied), ajouts), h('aside.at-cote', {}, vue, jauge, palette));
  // Une image copiée se colle directement dans la fiche
  toile.addEventListener('paste', async (x) => { const d = [...(x.clipboardData?.files || [])][0]; if (!d || !/^(image|video|audio)\//.test(d.type) || x.clipboardData.getData('text/plain')) return; x.preventDefault(); const r = await recevoir(d); if (!r) return; const b = neuf('image'); await retenir(z, b, r); b.t = b.video ? (b.video.son ? 'son' : 'video') : 'image'; poser([b]); });
  addEventListener('resize', bientot); hote.append(toile); ouvrir('q', i); titre.focus({ preventScroll: true }); return { fermer: terminer };
}
