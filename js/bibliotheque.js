// La bibliothèque : « Mes quiz » et « Communauté », deux étagères et la même façon de chercher, de filtrer et de classer.
import { h, ico, bouton, feuillet, pluriel, typo } from './ui.js';
import { jouer } from './son.js';
import { THEMES, NIVEAUX, AGES, CLASSER, theme, publicDe, trouver, ranger, manqueIdentite, enPhrase, dureeDe } from './identite.js';
import { affiche, etoiles } from './affiche.js';

const ONGLETS = { miens: 'Mes quiz', communaute: 'Communauté' };
// Ce qu'on a réglé reste réglé tant que la page est ouverte
const vu = { onglet: '', texte: '', theme: '', niveau: 0, age: 0, miens: 'recent', communaute: 'theme' };
const net = () => Object.assign(vu, { texte: '', theme: '', niveau: 0, age: 0 }), filtre = () => !!(vu.theme || vu.niveau || vu.age);

// Un bouton qui déroule ses choix. Un seul est retenu ; le premier de la liste ne filtre rien.
function menu(nom, options, { valeur, change, compte }) {
  const texte = h('span'), m = h('div.bq-menu', { popover: 'auto', role: 'menu', 'aria-label': nom }), b = h('button.bq-filtre', { type: 'button', 'aria-haspopup': 'menu' }, texte, ico('chevron')); b.popoverTargetElement = m;
  const maj = () => { const v = valeur(), o = options.find((x) => x.v === v); b.classList.toggle('actif', !!v && !o.neutre); texte.replaceChildren(o.neutre || !v ? nom : o.court || o.t); };
  m.addEventListener('beforetoggle', (e) => { if (e.newState !== 'open') return; jouer('clic'); m.replaceChildren(...options.map((o) => { const n = compte?.(o.v), x = h('button', { type: 'button', role: 'menuitemradio', 'aria-checked': String(o.v === valeur()), disabled: n === 0 && o.v !== valeur(), onclick: () => { jouer('choix'); m.hidePopover(); change(o.v); maj(); b.focus(); } }, o.vue?.() || null, h('span', {}, o.t), n !== undefined && h('small', {}, n)); return x; })); });
  m.addEventListener('toggle', (e) => { if (e.newState !== 'open') return; (m.querySelector('[aria-checked=true]') || m.firstChild).focus(); });
  // Placé sous son bouton, sans sortir de l'écran
  m.addEventListener('beforetoggle', (e) => { if (e.newState !== 'open') return; const r = b.getBoundingClientRect(); m.style.top = `${r.bottom + 6}px`; m.style.left = `${Math.max(8, Math.min(r.left, innerWidth - 300))}px`; m.style.maxHeight = `${innerHeight - r.bottom - 20}px`; });
  m.addEventListener('keydown', (e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const l = [...m.querySelectorAll('button:not(:disabled)')], i = l.indexOf(document.activeElement); l[(i + d + l.length) % l.length].focus(); });
  maj(); return { b, m, maj };
}

// o : montrer, portraitDe, miens, communaute, onglet, retour, creer, importer, convertir, voir(q)
export function bibliotheque(o) {
  const listes = { miens: o.miens, communaute: o.communaute }; if (o.onglet) { if (o.onglet !== vu.onglet) net(); vu.onglet = o.onglet; } if (!vu.onglet) vu.onglet = o.miens.length ? 'miens' : 'communaute';
  const zone = h('div.bq-zone', { tabindex: -1 }), etat = h('p.bq-etat', { role: 'status' }), champ = h('input', { type: 'search', placeholder: 'Chercher un titre, un sujet, un thème…', 'aria-label': 'Chercher un quiz', autocomplete: 'off', spellcheck: 'false', value: vu.texte, oninput: () => { vu.texte = champ.value; montrer(); } });
  const liste = () => listes[vu.onglet], reglages = () => ({ texte: vu.texte, theme: vu.theme, niveau: vu.niveau, age: vu.age }), compter = (k) => (v) => trouver(liste(), { ...reglages(), [k]: v }).length;
  const f = (nom, k, options) => menu(nom, [{ v: typeof vu[k] === 'number' ? 0 : '', t: 'Tous', neutre: true }, ...options], { valeur: () => vu[k], compte: compter(k), change: (v) => { vu[k] = v; montrer(); } });
  const F = [f('Thème', 'theme', THEMES.map((t) => ({ v: t.id, t: t.nom, vue: () => h('i.bq-rond', { style: { '--c': t.c } }, ico(t.i)) }))), f('Difficulté', 'niveau', NIVEAUX.slice(1).map((n, i) => ({ v: i + 1, t: n.nom, vue: () => etoiles(i + 1) }))), f('Âge', 'age', AGES.map((a) => ({ v: a.v, t: a.t })))];
  const tri = menu('Classer', [{ v: 'recent', t: 'Les derniers modifiés', court: 'Classés par date' }, ...Object.entries(CLASSER).map(([v, t]) => ({ v, t: `Par ${t.toLowerCase()}`, court: `Classés par ${t.toLowerCase()}` }))], { valeur: () => vu[vu.onglet], change: (v) => { vu[vu.onglet] = v; montrer(); } });
  tri.b.classList.add('tri'); const effacer = bouton('Tout afficher', () => { net(); champ.value = ''; F.forEach((x) => x.maj()); montrer(); champ.focus(); }, { classe: 'discret clair' });
  const onglets = Object.entries(ONGLETS).map(([k, t]) => h('button', { type: 'button', role: 'tab', 'data-k': k, onclick: () => { if (vu.onglet === k) return; jouer('clic'); vu.onglet = k; net(); champ.value = ''; F.forEach((x) => x.maj()); montrer(); } }, h('span', {}, t), h('small', {}, listes[k].length)));
  const outils = h('div.bq-outils', {}, bouton('Créer', o.creer, { icone: 'plus', titre: 'Créer un quiz' }), bouton('Importer', o.importer, { icone: 'dossier', classe: 'papier', titre: 'Importer un quiz existant' }), bouton('Convertir', o.convertir, { icone: 'changer', classe: 'papier', titre: 'Convertir un document en quiz' }));

  // Un rayon par ligne : son étiquette, à la couleur du thème, puis ses affiches
  const carte = (q) => h('button.bq-carte', { type: 'button', onclick: () => { jouer('choix'); o.voir(q); } }, affiche(q, o.portraitDe)),
    titreDe = (r, par) => { const t = par === 'theme' && theme(r.cle); return h('h2', { style: t ? { '--c': t.c } : {} }, h('span.bq-nom', {}, t ? h('i', {}, ico(t.i)) : par === 'niveau' && r.cle ? etoiles(r.cle) : null, r.nom), h('small', {}, pluriel(r.quiz.length, 'quiz', 'quiz'))); };
  const placer = () => { const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), n = Math.max(1, Math.floor((zone.clientWidth / rem + 1.3) / 17.3)); zone.style.setProperty('--cols', n); };
  function montrer() {
    const L = trouver(liste(), reglages()), par = vu.texte.trim() ? '' : vu[vu.onglet], actif = filtre() || !!vu.texte.trim(); zone.scrollTop = 0; onglets.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.k === vu.onglet))); effacer.hidden = !actif; tri.maj();
    etat.textContent = actif && L.length ? `${pluriel(L.length, 'quiz', 'quiz')} sur ${liste().length}` : '';
    if (!liste().length) zone.replaceChildren(vu.onglet === 'miens' ? h('div.bq-vide', {}, h('h2', {}, 'Ton étagère est encore vide'), h('p', {}, 'Crée ton premier quiz, ou ouvre un quiz de la communauté et fais-en ta version.'), h('div.rang.debut', {}, bouton('Créer un quiz', o.creer, { icone: 'plus' }), bouton('Voir la communauté', () => onglets[1].click(), { classe: 'papier' }))) : h('div.bq-vide', {}, h('h2', {}, 'La liste est introuvable'), h('p', {}, 'Vérifie que le dossier « quiz » accompagne bien cette page, ou importe un fichier.')));
    else if (!L.length) zone.replaceChildren(h('div.bq-vide', {}, h('h2', {}, 'Aucun quiz ne correspond'), h('p', {}, vu.texte.trim() ? `Rien pour « ${vu.texte.trim()} »${filtre() ? ' avec ces filtres' : ''}. Essaie un mot plus court.` : 'Retire un filtre pour élargir la recherche.'), h('div.rang.debut', {}, bouton('Tout afficher', () => effacer.click(), { classe: 'papier' }))));
    else zone.replaceChildren(h('div.bq-rayons', {}, ranger(L, par in CLASSER ? par : '').map((r) => h('section.bq-rayon', {}, par in CLASSER ? titreDe(r, par) : null, r.quiz.map(carte)))));
    placer();
  }
  const racine = h('div.bq', {}, h('header.bq-haut', {}, bouton('Accueil', o.retour, { icone: 'maison', classe: 'papier' }), h('div.bq-onglets', { role: 'tablist', 'aria-label': 'Étagères' }, onglets)), h('div.bq-haut2', {}, h('label.recherche', {}, ico('chercher'), champ), outils), h('div.bq-barre', { role: 'group', 'aria-label': 'Filtrer et classer' }, F.map((x) => [x.b, x.m]), tri.b, tri.m, etat, effacer), zone);
  champ.addEventListener('keydown', (e) => { if (e.key === 'Escape' && champ.value) { e.stopPropagation(); champ.value = vu.texte = ''; montrer(); } else if (e.key === 'Enter' && vu.texte.trim()) zone.querySelector('.bq-carte')?.click(); });
  o.montrer('biblio', racine); montrer(); new ResizeObserver(placer).observe(zone);
}

// ================= l'aperçu =================
// Une affiche en grand, ce qu'il faut savoir, un seul gros bouton. actions : [{ t, i, f }] ; questions() : les questions, lues seulement si on les demande
export function apercu(q, { portraitDe, lancer, actions, questions }) {
  const m = manqueIdentite(q), n = NIVEAUX[q.niveau], ligne = (nom, ...v) => [h('dt', {}, nom), h('dd', {}, v)], faire = (f) => () => { d.fermer(); setTimeout(f, 170); };
  const L = h('ol.ap-questions'), voir = h('details', { ontoggle: async () => { if (!voir.open || L.childElementCount) return; L.replaceChildren(h('li', {}, 'Un instant…')); try { L.replaceChildren(...(await questions()).map((x) => h('li', {}, h('b', {}, typo(x.texte)), h('span', {}, x.type === 'sondage' ? 'Sondage, sans bonne réponse' : x.type === 'ordre' ? x.choix.filter(Boolean).map(typo).join(', puis ') : (x.bonnes || []).map((k) => typo(x.choix[k])).join(', '))))); } catch { L.replaceChildren(h('li', {}, 'Les questions sont introuvables.')); } } }, h('summary', {}, 'Voir les questions et les réponses'), L);
  const d = feuillet(typo(q.titre), [h('div.ap-affiche', { 'aria-hidden': 'true' }, affiche(q, portraitDe)), h('div.ap-corps', {}, q.sujet && h('p.ap-sujet', {}, typo(q.sujet)),
    h('dl', {}, ligne('Difficulté', etoiles(q.niveau), n ? h('span', {}, h('b', {}, n.nom), ` ${n.aide}`) : 'À préciser'), ligne('Public', publicDe(q.ages) || 'À préciser'), ligne('Durée', `${pluriel(q.n, 'question')}, environ ${dureeDe(q)} min`), q.fiches && ligne('Fiches', `${pluriel(q.fiches, 'fiche')} à lire en classe. Dans « Règles du jeu », au salon, coupe la question suivante automatique pour garder ton rythme.`), q.auteur && ligne('Créé par', q.auteur)),
    m.length > 0 && !q.manque && h('p.ap-note', {}, `Il manque ${enPhrase(m)} : la fiche aide à retrouver ce quiz.`),
    h('div.ap-lancer', {}, bouton(q.manque ? 'Compléter' : 'Lancer ce quiz', faire(lancer), { icone: q.manque ? 'ecrire' : 'lecture', classe: 'grand' })), h('div.ap-actions', {}, actions.filter(Boolean).map((a) => bouton(a.t, faire(a.f), { icone: a.i, classe: 'discret' }))), voir)], { classe: 'ap-fen' });
  d.querySelector('.ap-lancer .btn').focus({ preventScroll: true }); return d;
}
