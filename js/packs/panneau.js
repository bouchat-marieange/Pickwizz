// Le panneau « Personnages » du grand écran : quels packs charger pour ce quiz, et ce qui se gagne en jouant.
import { h, ico, bouton, feuillet, interrupteur, choix, pluriel, typo } from '../ui.js';
import { jouer } from '../son.js';
import { choixPacks, packsDuLieu, PACKS_DEPART, QUAND, GAGNANTS } from '../partie.js';
import { TOUS as TOUS_PACKS, DE_BASE, pack, nomDe, famille, membres, detaillable } from './charger.js';
import { trouver } from './connus.js';
import { TRESORS, PACKS, GROUPES } from './liste.js';
import { NOMS_DECORS } from '../decors-liste.js';
import { emporter } from '../medias.js';
import { estSobre, PACKS_SOBRES } from '../style.js';
import { packsDe } from '../version.js';

// Le choix reste dans ce navigateur, questionnaire par questionnaire ; il voyage aussi dans le fichier enregistré
const CLE = 'kwizz-packs', lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; } };
// Au cinéma et à la bibliothèque, les personnages du lieu passent d'abord ; seul un choix fait sur place les remplace.
export function retrouver(quiz, lieu = null) {
  const prevu = (quiz.prevu ||= choixPacks(quiz)), choisi = quiz.choisi || lire()[quiz.id], m = choisi && estSobre(choisi.lieu) === estSobre(lieu) ? choisi : null, c = m || prevu; // un choix fait en style sobre ne suit pas dans la fête, et inversement
  return Object.assign(quiz, choixPacks(m && m.lieu === lieu ? m : { ...c, packs: packsDuLieu(c.packs, lieu) }));
}
const retenir = (quiz, lieu) => { const { packs, parmi, verrous, deblocage, gagnants } = quiz; quiz.choisi = { packs, parmi, verrous, deblocage, gagnants, lieu }; try { localStorage.setItem(CLE, JSON.stringify({ ...lire(), [quiz.id]: quiz.choisi })); } catch { /* navigation privée */ } };
export const photo = (p, attrs = {}) => h('img', { src: `img/persos/${p}.webp`, alt: '', loading: 'lazy', decoding: 'async', onerror: (e) => { e.target.replaceWith(h('span.sans-photo', { 'aria-hidden': 'true' }, nomDe(p)[0])); }, ...attrs });

const AIDES = { Corporate: 'Des pièces sans visage. Chaque personne choisit sa forme, sa matière et sa couleur sur le téléphone : laque, bois, verre, métal ou pierre.', 'Toujours prêts': 'Ceux-là s’habillent de la tête aux pieds sur le GSM.', 'Par discipline': 'Dans chaque pack : une personne qui enseigne, des élèves, une figure d’autrefois et une mascotte. Les tenues des trois premiers se changent encore sur le GSM.' };
export function panneauPacks(quiz, surChange, lieu = null) {
  const corporate = estSobre(lieu), TOUS = packsDe(TOUS_PACKS, corporate), RAYONS = GROUPES.filter((g) => (g === 'Corporate') === corporate), depart = JSON.stringify(choixPacks(quiz)), etat = choixPacks(quiz), P = new Set(etat.packs), V = new Set(etat.verrous), bilan = h('p.bilan', { 'aria-live': 'polite' }), zone = h('div.zone-packs'); let hauteur = 0;
  const M = new Map(TOUS.filter(detaillable).map((id) => [id, new Set(membres(etat, id))])), gardes = (id) => (M.has(id) ? pack(id).ids.filter((p) => M.get(id).has(p)) : pack(id).ids); // M : les personnages gardés dans chaque pack à thème, même quand le pack est décoché
  const fermes = (id) => gardes(id).filter((x) => V.has(x)).length, persos = () => [...P].flatMap(gardes);
  const compter = () => { const n = persos().length, v = persos().filter((x) => V.has(x)).length, a = TRESORS.filter((x) => V.has(x)).length; bilan.textContent = `${pluriel(P.size, 'pack choisi', 'packs choisis')} : ${pluriel(n - v, 'personnage')} dès le départ${v ? `, ${v} à gagner` : ''}${a ? `, et ${pluriel(a, 'accessoire')} à gagner` : ''}.`; };
  const texteVerrou = (id) => { const n = fermes(id), t = gardes(id).length; if (M.has(id)) return 'Ouvrir le pack'; return !n ? 'Tout est ouvert' : n === t ? 'Tout est à gagner' : `${n} à gagner sur ${t}`; };
  const carte = (id) => {
    const x = pack(id), v = h('button.pack-v', { type: 'button', onclick: () => { jouer('clic'); hauteur = zone.closest('.feuillet-c').scrollTop; detail(id); } }), e = h('div.pack', { style: { '--c': x.c } }, h('button.pack-b', { type: 'button', role: 'switch', onclick: () => { if (P.has(id)) P.delete(id); else P.add(id); jouer(P.has(id) ? 'pop' : 'clic'); maj(); compter(); } }, h('span.pack-vue', {}, (P.has(id) ? gardes(id) : x.ids).slice(0, 3).map((p) => photo(p)), h('i.pack-ok', {}, ico('coche'))), h('b', {}, typo(x.nom)), h('small', {}, typo(x.phrase)), h('small.pack-n', {})), v);
    const maj = () => { const oui = P.has(id); e.classList.toggle('pris', oui); e.firstChild.setAttribute('aria-checked', String(oui)); v.hidden = x.mesure || !(oui || M.has(id)); v.replaceChildren(ico(M.has(id) ? 'dossier' : fermes(id) ? 'cadenas' : 'ouvert'), h('span', {}, texteVerrou(id))); const n = gardes(id).length; e.querySelector('.pack-n').textContent = x.mesure ? 'Un humain à composer de la tête aux pieds' : oui && n < x.ids.length ? `${pluriel(n, 'personnage choisi', 'personnages choisis')} sur ${x.ids.length}` : pluriel(x.ids.length, 'personnage'); if (M.has(id) && oui && fermes(id)) e.querySelector('.pack-n').textContent += `, dont ${fermes(id)} à gagner`; }; maj(); e.maj = maj; return e;
  };
  // Vue d'ensemble : tous les packs, puis la façon de gagner
  const ensemble = () => {
    const rayon = (k) => (GROUPES.includes(PACKS[k]?.groupe) ? PACKS[k].groupe : DE_BASE.includes(k) ? GROUPES[0] : GROUPES[2]), ids = [...TOUS.filter((k) => PACKS[k]?.mesure), ...TOUS.filter((k) => !PACKS[k]?.mesure)], rayons = RAYONS.map((g) => ({ g, l: ids.filter((k) => rayon(k) === g).map(carte) })).filter((r) => r.l.length).map((r) => ({ ...r, titre: h('h3', { tabindex: '-1', style: { 'scroll-margin-top': '3.6rem', outline: 'none' } }, r.g) })), toutes = rayons.flatMap((r) => r.l), tout = () => { toutes.forEach((c) => c.maj()); compter(); majGain(); };
    const prendre = (l) => () => { P.clear(); l.forEach((k) => P.add(k)); tout(); };
    const fermerMoitie = () => { V.forEach((x) => !x.includes(':') && V.delete(x)); for (const id of P) if (!pack(id).mesure) gardes(id).toSorted(() => Math.random() - 0.5).slice(0, Math.floor(gardes(id).length / 2)).forEach((x) => V.add(x)); tout(); };
    const qui = h('div.ligne', {}, h('h3', {}, 'Qui gagne à chaque question ?'), choix(Object.entries(GAGNANTS).map(([v, t]) => ({ v, t })), etat.gagnants, (v) => { etat.gagnants = v; }, { nom: 'Qui gagne à chaque question' })), majGain = () => { qui.hidden = etat.deblocage === 'manche'; };
    zone.replaceChildren(h('div.rang.debut', {}, !corporate && bouton('L’essentiel', prendre(PACKS_DEPART), { classe: 'papier' }), bouton('Tous les packs', () => { M.forEach((s, id) => pack(id).ids.forEach((p) => s.add(p))); prendre(TOUS)(); }, { classe: 'papier' })),
      h('p.aide', {}, 'Coche un pack entier, ou ouvre-le pour n’y prendre que certains personnages.'), rayons.length > 1 && h('div.rang.debut', { role: 'group', 'aria-label': 'Aller à un rayon de packs' }, rayons.map((r) => bouton(r.g, () => { r.titre.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); r.titre.focus({ preventScroll: true }); }, { classe: 'papier' }))),
      ...rayons.flatMap((r) => [r.titre, AIDES[r.g] && h('p.aide', {}, AIDES[r.g]), h('div.packs', {}, r.l)]).filter(Boolean),
      h('section.gagner', {}, h('h2', {}, 'À gagner en jouant'), h('p', {}, 'Un personnage verrouillé apparaît en ombre sur les GSM. Il s’ouvre pour la personne qui le gagne, qui le retrouvera aux prochaines parties.'),
        h('div.rang.debut', {}, bouton('Verrouiller la moitié, au hasard', fermerMoitie, { icone: 'cadenas', classe: 'papier' }), bouton('Tout ouvrir', () => { V.forEach((x) => !x.includes(':') && V.delete(x)); tout(); }, { icone: 'ouvert', classe: 'papier' })),
        h('div.ligne', {}, h('h3', {}, 'Quand gagne-t-on ?'), choix(Object.entries(QUAND).map(([v, t]) => ({ v, t })), etat.deblocage, (v) => { etat.deblocage = v; majGain(); }, { nom: 'Quand gagne-t-on' }), h('p.aide', {}, 'Au podium, la première place gagne une famille entière, les deux suivantes un personnage.')), qui,
        interrupteur('Des accessoires à gagner aussi', TRESORS.some((x) => V.has(x)), (v) => { TRESORS.forEach((x) => (v ? V.add(x) : V.delete(x))); compter(); }, 'Couronne, armure, bottes à ressorts : ils manquent au vestiaire tant qu’on ne les a pas gagnés')),
      h('div.rang', {}, bouton('Enregistrer le questionnaire avec ce choix', () => { appliquer(); emporter(quiz); }, { icone: 'telecharger', classe: 'papier' })));
    majGain(); compter();
  };
  // Une carte de personnage : on la touche pour le garder ou l'écarter (pack à thème), son cadenas dit s'il se gagne. sous : le nom du pack, quand on cherche.
  const garder = (p) => { const id = famille(p), S = M.get(id); if (!P.has(id)) { P.add(id); S.clear(); } if (S.has(p)) S.delete(p); else S.add(p); jouer(S.has(p) ? 'pop' : 'clic'); if (!S.size) { P.delete(id); pack(id).ids.forEach((y) => S.add(y)); } }; // plus personne : le pack se décoche
  const verrou = (p) => { if (V.has(p)) V.delete(p); else V.add(p); jouer(V.has(p) ? 'clic' : 'pop'); };
  const personne = (p, tout, sous) => {
    const id = famille(p), S = M.get(id), b = h('button.perso-b', { type: 'button', role: S ? 'checkbox' : 'switch', onclick: () => { (S ? garder : verrou)(p); tout(); } }, photo(p), h('b', {}, nomDe(p)), sous && h('small', {}, typo(sous)), S && h('i.pack-ok', {}, ico('coche'))), c = h('button.perso-c', { type: 'button', role: 'switch', 'aria-label': `${nomDe(p)} : à gagner en jouant`, onclick: () => { verrou(p); tout(); } }), e = h('div.perso-v', {}, b, c);
    e.maj = () => { const oui = !S || (P.has(id) && S.has(p)), f = oui && V.has(p); e.classList.toggle('pris', !!S && oui); e.classList.toggle('hors', !oui); e.classList.toggle('ferme', f); b.setAttribute('aria-checked', String(S ? oui : f)); c.setAttribute('aria-checked', String(f)); c.disabled = !oui; c.replaceChildren(ico(f ? 'cadenas' : 'ouvert'), h('span', {}, f ? 'À gagner' : 'Disponible')); }; return e;
  };
  // Un pack de près
  const detail = (id) => {
    const x = pack(id), S = M.get(id), titre = h('h3', { 'aria-live': 'polite' }), tout = () => { cases.forEach((c) => c.maj()); compter(); if (S) titre.textContent = typo(`${x.nom} : ${P.has(id) ? pluriel(S.size, 'personnage choisi', 'personnages choisis') : 'aucun personnage choisi'} sur ${x.ids.length}`); }, cases = x.ids.map((p) => personne(p, tout));
    const tous = (f) => () => { gardes(id).forEach((p) => (f ? V.add(p) : V.delete(p))); tout(); }, prendre = (oui) => () => { x.ids.forEach((p) => S.add(p)); if (oui) P.add(id); else P.delete(id); tout(); };
    if (!S) titre.textContent = typo(`${x.nom} : touche ceux qu’il faudra gagner`);
    zone.replaceChildren(...[h('div.rang.debut', {}, bouton('Tous les packs', () => { ensemble(); zone.closest('.feuillet-c').scrollTop = hauteur; }, { icone: 'retour', classe: 'papier' }), ...(S ? [bouton('Tout prendre', prendre(true), { icone: 'coche', classe: 'papier' }), bouton('Ne rien prendre', prendre(false), { icone: 'fermer', classe: 'papier' })] : []), bouton('Tout verrouiller', tous(true), { icone: 'cadenas', classe: 'papier' }), bouton('Tout déverrouiller', tous(false), { icone: 'ouvert', classe: 'papier' })),
      titre, S && h('p.aide', {}, 'Touche un personnage pour le garder ou l’écarter. Le cadenas décide s’il est disponible tout de suite ou à gagner en jouant.'), h('div.persos-v', {}, cases), x.decors?.length && h('p.aide', {}, `Décor assorti : ${x.decors.map((d) => NOMS_DECORS[d]?.nom).filter(Boolean).join(', ')}.`)].filter(Boolean)); tout(); zone.closest('.feuillet-c')?.scrollTo(0, 0); zone.querySelector('.btn')?.focus();
  };
  // Chercher un personnage connu dans tous les packs, sans savoir lequel l'abrite
  const champ = h('input', { type: 'search', placeholder: 'Chercher un nom : Curie, Hugo, Cendrillon…', 'aria-label': 'Chercher un personnage par son nom', autocomplete: 'off', spellcheck: 'false' }), combien = h('h3', { role: 'status' }); let cherchait = false;
  const chercher = () => {
    const t = champ.value.trim(), boite = zone.closest('.feuillet-c'); if (!t) { if (cherchait) { cherchait = false; ensemble(); boite.scrollTop = hauteur; } return; } if (!cherchait) { cherchait = true; hauteur = boite.scrollTop; }
    const l = trouver(t, TOUS.flatMap((id) => pack(id).ids)), tout = () => { cases.forEach((c) => c.maj()); compter(); }, cases = l.map((p) => personne(p, tout, pack(famille(p)).nom)); combien.textContent = l.length ? `${pluriel(l.length, 'personnage')} pour « ${t} »` : `Personne pour « ${t} »`;
    zone.replaceChildren(h('div.rang.debut', {}, bouton('Tous les packs', () => { champ.value = ''; chercher(); }, { icone: 'retour', classe: 'papier' })), combien, h('p.aide', {}, l.length ? 'Touche un personnage pour l’ajouter à ce quiz ou l’en retirer.' : 'La recherche porte sur les noms connus : génies, plumes, contes, mythes, informatique… Essaie juste le nom de famille, ou un métier.'), h('div.persos-v', {}, cases)); tout(); boite.scrollTop = 0;
  };
  champ.addEventListener('input', chercher); champ.addEventListener('keydown', (e) => { if (e.key === 'Escape' && champ.value) { e.preventDefault(); e.stopPropagation(); champ.value = ''; chercher(); } });
  const appliquer = () => { Object.assign(quiz, choixPacks({ ...etat, packs: TOUS.filter((k) => P.has(k)), parmi: Object.fromEntries([...M].map(([k, s]) => [k, [...s]])), verrous: [...V] })); };
  const f = feuillet('Personnages', [h('p', {}, 'Coche les packs utiles à ce quiz. Les GSM ne chargent que ceux-là : moins il y en a, plus vite la partie commence.'), bilan, zone], { classe: 'large', surFermer: () => { appliquer(); if (JSON.stringify(choixPacks(quiz)) === depart) return; retenir(quiz, lieu); surChange?.(quiz); } });
  f.querySelector('h2').after(h('label.recherche', {}, ico('loupe'), champ)); ensemble(); return f;
}
