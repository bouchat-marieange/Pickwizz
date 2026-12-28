// La bibliothèque musicale : les styles à gauche, les morceaux à droite, une recherche et un filtre de rythme. Un clic fait entendre et choisit à la fois.
import { h, ico, bouton, feuillet, choix, curseur, pluriel } from './ui.js';
import { son, regler, jouer, choisirPiste, pisteChoisie, pisteEnCours, lancerMusique, arreterMusique, morceauEnCours, morceauSuivant, musiqueEnPanne, musiqueImposee, imposer, surReglage } from './son.js';
import { PISTES } from './musique.js';
import { AMBIANCES } from './ambiances.js';
import { STYLES, RYTHMES, SPECIAUX, airsDe, airDe, styleDe, direMusique, permis } from './phonotheque.js';
import { NOMS_DECORS } from './decors-liste.js';
import { sansAccent } from './identite.js';
import { enSobre } from './style.js';

// Une carte : un morceau (f) ou une sélection de plusieurs (n). Le rythme d'une sélection est celui de la plupart de ses morceaux.
const moyen = (L) => Math.round(L.reduce((s, m) => s + airDe(m[0]).rythme, 0) / L.length), capitale = (t) => t[0].toUpperCase() + t.slice(1);
const CARTES = STYLES.flatMap((s) => [...(s.listes || []).map((id) => ({ id, style: s.id, nom: PISTES[id].nom, phrase: capitale(`${PISTES[id].ambiance}, ${pluriel(PISTES[id].morceaux.length, 'morceau', 'morceaux').replace(' ', ' ')}`), n: PISTES[id].morceaux.length, rythme: moyen(PISTES[id].morceaux) })), ...airsDe(s.id).map((a) => ({ id: `air:${a.f}`, f: a.f, style: s.id, nom: a.titre, phrase: a.phrase, rythme: a.rythme }))]);
const lieuxDe = new Map(); for (const [id, A] of Object.entries(AMBIANCES)) for (const m of A.musiques.morceaux) lieuxDe.set(m[0], `${lieuxDe.get(m[0]) || ''} ${NOMS_DECORS[id]?.nom || ''}`);
const INDEX = new Map(CARTES.map((c) => { const s = styleDe(c.style), P = PISTES[c.id]; return [c.id, [sansAccent(`${c.nom} ${c.phrase}`), sansAccent([c.nom, c.phrase, P ? `${P.style} ${P.qui} ${P.oeuvre || ''}` : airDe(c.f).qui, s.nom, s.mots, RYTHMES[c.rythme].nom, lieuxDe.get(c.f) || ''].join(' '))]]; }));
// Une carte se propose si la version du jeu l'accepte ; une sélection, si tous ses morceaux passent
const offerte = (c) => (c.f ? permis(c.f) : PISTES[c.id].morceaux.every((m) => permis(m[0])));
// Chaque mot tapé doit commencer un mot de la fiche ; ce qui correspond par son titre ou sa description passe devant ce qui correspond par son style ou ses décors
export function chercherMusique(texte, rythme = 0) {
  const M = sansAccent(texte).split(/\s+/).filter(Boolean), dans = (t, m) => (` ${t}`).replace(/['’(,]/g, ' ').includes(` ${m}`) || (m.length > 4 && t.includes(m)), L = CARTES.filter(offerte).filter((c) => !rythme || c.rythme === rythme);
  return L.filter((c) => M.every((m) => dans(INDEX.get(c.id)[1], m))).map((c, i) => [c, M.every((m) => dans(INDEX.get(c.id)[0], m)) ? i : 1e3 + i]).sort((a, b) => a[1] - b[1]).map(([c]) => c);
}

const pct = (v) => (v ? `${v} %` : 'Coupée'); let rayon = '', rythme = 0; // le dernier style ouvert, le dernier rythme demandé
// Sans argument : la musique de cet appareil, ou celle de la partie en cours. Avec quiz : la musique que ce questionnaire emportera avec lui ; change() après chaque choix.
export function panneauMusique({ quiz, change, surFermer } = {}) {
  const calme = enSobre(); if (calme) rythme = 0; if (rayon && !airsDe(rayon, rythme).length) rayon = ''; // en version Corporate, tout est déjà calme
  const avant = { imposee: musiqueImposee(), jouait: !!pisteEnCours() }, choisi = () => (quiz ? quiz.musique || '' : pisteChoisie());
  const prendre = (id) => { if (quiz) { if (id) quiz.musique = id; else delete quiz.musique; imposer(id || null); change?.(); } else choisirPiste(id); if (pisteChoisie() !== 'aucune') lancerMusique(); maj(); };
  // ---------- les cartes ----------
  const barres = (r) => h('span.rythme', { role: 'img', 'aria-label': `Rythme ${RYTHMES[r].nom.toLowerCase()}`, title: RYTHMES[r].nom, 'data-n': r }, h('i', {}), h('i', {}), h('i', {}));
  const carte = ({ id, nom, phrase, f, n, rythme: r, icone }) => h('button.piste.mus', { type: 'button', role: 'radio', class: n ? 'pile' : '', 'data-id': id, 'data-f': f || '', onclick: () => prendre(id) }, icone ? h('span.mus-i', {}, ico(icone)) : h('span.disque', {}, h('i', {})), h('span.mus-t', {}, h('b', {}, nom), h('small', {}, phrase)), r ? barres(r) : null);
  const grille = (L, nom, classe = '') => h('div.pistes', { class: classe, role: 'radiogroup', 'aria-label': nom }, L.map(carte));
  const tout = (style, r) => { const id = `liste:${style}:${r}`, n = airsDe(style, r).length, d = direMusique(id); return n > 1 && { id, n, nom: style === 'tout' ? d.nom : r ? `Tous les ${RYTHMES[r].pluriel.toLowerCase()}` : 'Tout le style', phrase: d.phrase, rythme: r }; };
  const garde = choisi(), speciaux = () => [garde && !Object.hasOwn(SPECIAUX, garde) && (CARTES.find((c) => c.id === garde) || { id: garde, ...direMusique(garde), n: 2 }), quiz && { id: '', nom: 'Aucune musique imposée', phrase: 'Celle réglée dans « Son et musique »', icone: 'reglages' }, ...Object.entries(SPECIAUX).map(([id, s]) => ({ id, ...s, icone: { lieu: 'decor', melange: 'changer', aucune: 'muet' }[id] })), garde !== 'liste:tout:1' && tout('tout', 1)].filter(Boolean);
  const section = (s, seul) => {
    const L = CARTES.filter((c) => c.style === s.id && offerte(c) && (!rythme || c.rythme === rythme)), airs = L.filter((c) => c.f), piles = L.filter((c) => c.n), listes = [!piles.some((c) => c.n === airs.length) && tout(s.id, rythme), ...piles].filter(Boolean); if (!airs.length) return null;
    const groupes = seul && !rythme ? [1, 2, 3].map((r) => [r, airs.filter((c) => c.rythme === r)]).filter(([, l]) => l.length) : [[0, airs]];
    return h('section.mus-rayon', { style: { '--c': s.c } }, h('h3', {}, s.nom), h('p', {}, s.phrase), listes.length > 0 && grille(listes, `${s.nom} : sélections`, 'listes'), groupes.map(([r, l]) => [r > 0 && h('h4', {}, RYTHMES[r].pluriel, h('small', {}, RYTHMES[r].phrase)), grille(l, r ? `${s.nom}, ${RYTHMES[r].pluriel.toLowerCase()}` : s.nom)]));
  };
  // ---------- la fenêtre ----------
  const champ = h('input', { type: 'search', placeholder: calme ? 'Chercher : piano, jazz, guitare, Satie…' : 'Chercher : piano, jazz, Noël, Satie…', 'aria-label': 'Chercher une musique', autocomplete: 'off', spellcheck: 'false' }), etat = h('p.decors-etat', { role: 'status' }), zone = h('div.decors-zone', { tabindex: -1 });
  const onglets = new Map([['', 'Tous les styles', ''], ...STYLES.map((s) => [s.id, s.nom, s.c])].map(([id, nom, c]) => [id, h('button', { type: 'button', style: c ? { '--c': c } : {}, onclick: () => ouvrir(id) }, h('span', {}, nom), h('small', {}))]));
  const filtre = choix([{ v: 0, t: 'Tous' }, ...[1, 2, 3].map((v) => ({ v, t: RYTHMES[v].nom }))], rythme, (v) => { rythme = v; if (rayon && !airsDe(rayon, v).length) rayon = ''; montrer(); }, { nom: 'Rythme' });
  function montrer() {
    const t = champ.value.trim(); zone.scrollTop = 0; for (const [id, b] of onglets) { const n = airsDe(id || 'tout', rythme).length; b.hidden = !n; b.lastChild.textContent = n; b.toggleAttribute('aria-current', !t && id === rayon); }
    if (t) { const L = chercherMusique(t, rythme), r = rythme ? ` au rythme ${RYTHMES[rythme].nom.toLowerCase()}` : ''; etat.textContent = L.length ? `${pluriel(L.length, 'résultat')} pour « ${t} »${r}` : `Rien pour « ${t} »${r}.`; zone.replaceChildren(L.length ? grille(L, 'Résultats') : h('div.decors-vide', {}, h('p', {}, 'Essaie un mot plus court, un instrument ou un style.'), bouton('Tout afficher', () => { champ.value = ''; rythme = 0; filtre.definir(0); ouvrir(''); champ.focus(); }, { classe: 'papier' }))); }
    else { etat.textContent = !quiz && musiqueImposee() ? 'Ce quiz a sa propre musique. Ce que tu choisis ici vaut pour cette partie.' : ''; zone.replaceChildren(...(rayon ? [section(styleDe(rayon), true)] : [grille(rythme ? [tout('tout', rythme)] : speciaux(), 'Choix rapides', 'rapides'), ...STYLES.map((s) => section(s))]).filter(Boolean)); }
    maj();
  }
  function ouvrir(id) { jouer('clic'); rayon = id; champ.value = ''; montrer(); onglets.get(id).scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
  // ---------- ce qu'on entend ----------
  const disque = h('span.disque', {}, h('i', {})), titre = h('span.mus-titre', { 'aria-live': 'polite' }), suivant = bouton('Morceau suivant', () => morceauSuivant(), { classe: 'discret' }), remettre = bouton('Remettre le son', () => { regler({ muet: false, musique: son.musique || 0.4 }); volume.definir(Math.round(son.musique * 100)); }, { classe: 'papier' });
  const volume = curseur({ min: 0, max: 100, pas: 5, valeur: Math.round(son.musique * 100), nom: 'Volume de la musique', format: pct, change: (v) => regler({ musique: v / 100 }) }), barre = h('div.mus-barre', {}, disque, titre, suivant, remettre, volume, bouton('Terminer', () => f.fermer()));
  function maj() {
    const c = choisi(), e = pisteEnCours(), m = morceauEnCours(), coupe = son.muet || !son.musique;
    for (const b of zone.querySelectorAll('.mus')) { b.setAttribute('aria-checked', String(b.dataset.id === c)); b.classList.toggle('joue', !!m && !coupe && (b.dataset.id === e || b.dataset.f === m.f)); }
    barre.classList.toggle('joue', !!m && !coupe); suivant.hidden = !m || coupe || e?.startsWith('air:'); remettre.hidden = !coupe;
    titre.replaceChildren(...(coupe ? [h('b', {}, 'Le son est coupé')] : m ? [h('b', {}, m.titre), h('small', {}, m.qui)] : musiqueEnPanne() ? [h('b', {}, 'Musique injoignable'), h('small', {}, 'Vérifie la connexion, puis choisis un morceau')] : [h('b', {}, 'Rien ne joue'), h('small', {}, 'Clique sur un morceau pour l’écouter')]));
  }
  champ.addEventListener('input', montrer); champ.addEventListener('keydown', (e) => { if (e.key === 'Escape' && champ.value) { e.preventDefault(); e.stopPropagation(); champ.value = ''; montrer(); } });
  const fin = surReglage(maj); montrer();
  const f = feuillet(quiz ? 'Musique du quiz' : 'Musique', [h('nav.decors-rayons', { 'aria-label': 'Styles de musique' }, ...onglets.values()), h('div.decors-corps', {}, !calme && h('div.mus-tri', {}, h('span', {}, 'Rythme'), filtre), etat, zone), barre], { classe: 'decors-fen mus-fen', surFermer: () => { fin?.(); if (quiz) { imposer(avant.imposee); if (!avant.jouait) arreterMusique(); } surFermer?.(); } });
  f.querySelector('h2').after(h('label.recherche', {}, ico('loupe'), champ)); champ.focus({ preventScroll: true });
  return f;
}
