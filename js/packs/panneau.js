// Le panneau « Personnages » du grand écran : quels packs charger pour ce quiz, et ce qui se gagne en jouant.
import { h, ico, bouton, feuillet, interrupteur, choix, pluriel, typo } from '../ui.js';
import { jouer } from '../son.js';
import { choixPacks, PACKS_DEPART, QUAND, GAGNANTS } from '../partie.js';
import { TOUS, DE_BASE, pack, nomDe } from './charger.js';
import { TRESORS, PACKS } from './liste.js';
import { NOMS_DECORS } from '../decors-liste.js';
import { emporter } from '../medias.js';

// Le choix reste dans ce navigateur, questionnaire par questionnaire ; il voyage aussi dans le fichier enregistré
const CLE = 'kwizz-packs', lire = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch { return {}; } };
export const retrouver = (quiz) => Object.assign(quiz, choixPacks(lire()[quiz.id] || quiz));
const retenir = (quiz) => { const { packs, verrous, deblocage, gagnants, suit } = quiz; try { localStorage.setItem(CLE, JSON.stringify({ ...lire(), [quiz.id]: { packs, verrous, deblocage, gagnants, suit } })); } catch { /* navigation privée */ } };
export const photo = (p, attrs = {}) => h('img', { src: `img/persos/${p}.webp`, alt: '', loading: 'lazy', decoding: 'async', onerror: (e) => { e.target.replaceWith(h('span.sans-photo', { 'aria-hidden': 'true' }, nomDe(p)[0])); }, ...attrs });

export function panneauPacks(quiz, surChange) {
  const depart = JSON.stringify(choixPacks(quiz)), etat = choixPacks(quiz), P = new Set(etat.packs), V = new Set(etat.verrous), bilan = h('p.bilan', { 'aria-live': 'polite' }), zone = h('div.zone-packs'); let hauteur = 0;
  const fermes = (id) => pack(id).ids.filter((x) => V.has(x)).length, persos = () => [...P].flatMap((id) => pack(id).ids);
  const compter = () => { const n = persos().length, v = persos().filter((x) => V.has(x)).length, a = TRESORS.filter((x) => V.has(x)).length; bilan.textContent = `${pluriel(P.size, 'pack choisi', 'packs choisis')} : ${pluriel(n - v, 'personnage')} dès le départ${v ? `, ${v} à gagner` : ''}${a ? `, et ${pluriel(a, 'accessoire')} à gagner` : ''}.`; };
  const texteVerrou = (id) => { const n = fermes(id), t = pack(id).ids.length; return !n ? 'Tout est ouvert' : n === t ? 'Tout est à gagner' : `${n} à gagner sur ${t}`; };
  const carte = (id) => {
    const x = pack(id), v = h('button.pack-v', { type: 'button', onclick: () => { jouer('clic'); hauteur = zone.closest('.feuillet-c').scrollTop; detail(id); } }), e = h('div.pack', { style: { '--c': x.c } }, h('button.pack-b', { type: 'button', role: 'switch', onclick: () => { if (P.has(id)) P.delete(id); else P.add(id); jouer(P.has(id) ? 'pop' : 'clic'); maj(); compter(); } }, h('span.pack-vue', {}, [...x.ids].slice(0, 3).map((p) => photo(p)), h('i.pack-ok', {}, ico('coche'))), h('b', {}, typo(x.nom)), h('small', {}, typo(x.phrase)), h('small.pack-n', {}, x.mesure ? 'Un humain à composer de la tête aux pieds' : pluriel(x.ids.length, 'personnage'))), v);
    const maj = () => { const oui = P.has(id); e.classList.toggle('pris', oui); e.firstChild.setAttribute('aria-checked', String(oui)); v.hidden = !oui || x.mesure; v.replaceChildren(ico(fermes(id) ? 'cadenas' : 'ouvert'), h('span', {}, texteVerrou(id))); }; maj(); e.maj = maj; return e;
  };
  // Vue d'ensemble : tous les packs, puis la façon de gagner
  const ensemble = () => {
    const base = DE_BASE.map(carte), themes = Object.keys(PACKS).filter((k) => !PACKS[k].mesure).map(carte), mesure = Object.keys(PACKS).filter((k) => PACKS[k].mesure).map(carte), toutes = [...base, ...mesure, ...themes], tout = () => { toutes.forEach((c) => c.maj()); compter(); majGain(); };
    const prendre = (l) => () => { P.clear(); l.forEach((k) => P.add(k)); tout(); };
    const fermerMoitie = () => { V.forEach((x) => !x.includes(':') && V.delete(x)); for (const id of P) if (!pack(id).mesure) pack(id).ids.toSorted(() => Math.random() - 0.5).slice(0, Math.floor(pack(id).ids.length / 2)).forEach((x) => V.add(x)); tout(); };
    const qui = h('div.ligne', {}, h('h3', {}, 'Qui gagne à chaque question ?'), choix(Object.entries(GAGNANTS).map(([v, t]) => ({ v, t })), etat.gagnants, (v) => { etat.gagnants = v; }, { nom: 'Qui gagne à chaque question' })), majGain = () => { qui.hidden = etat.deblocage === 'manche'; };
    zone.replaceChildren(h('div.rang.debut', {}, bouton('L’essentiel', prendre(PACKS_DEPART), { classe: 'papier' }), bouton('Tous les packs', prendre(TOUS), { classe: 'papier' })),
      h('h3', {}, 'Sur mesure'), h('div.packs', {}, mesure), h('h3', {}, 'Packs à thème, déjà habillés'), h('div.packs', {}, themes), h('h3', {}, 'Personnages de base, à habiller'), h('div.packs', {}, base),
      h('section.gagner', {}, h('h2', {}, 'À gagner en jouant'), h('p', {}, 'Un personnage verrouillé apparaît en ombre sur les GSM. Il s’ouvre pour la personne qui le gagne, qui le retrouvera aux prochaines parties.'),
        h('div.rang.debut', {}, bouton('Verrouiller la moitié, au hasard', fermerMoitie, { icone: 'cadenas', classe: 'papier' }), bouton('Tout ouvrir', () => { V.forEach((x) => !x.includes(':') && V.delete(x)); tout(); }, { icone: 'ouvert', classe: 'papier' })),
        h('div.ligne', {}, h('h3', {}, 'Quand gagne-t-on ?'), choix(Object.entries(QUAND).map(([v, t]) => ({ v, t })), etat.deblocage, (v) => { etat.deblocage = v; majGain(); }, { nom: 'Quand gagne-t-on' }), h('p.aide', {}, 'Au podium, la première place gagne une famille entière, les deux suivantes un personnage.')), qui,
        interrupteur('Des accessoires à gagner aussi', TRESORS.some((x) => V.has(x)), (v) => { TRESORS.forEach((x) => (v ? V.add(x) : V.delete(x))); compter(); }, 'Couronne, armure, bottes à ressorts : ils manquent au vestiaire tant qu’on ne les a pas gagnés'),
        interrupteur('Le décor suit les victoires', etat.suit, (v) => { etat.suit = v; }, 'Quand un personnage se débloque, la piste déménage chez lui')),
      h('div.rang', {}, bouton('Enregistrer le questionnaire avec ce choix', () => { appliquer(); emporter(quiz); }, { icone: 'telecharger', classe: 'papier' })));
    majGain(); compter();
  };
  // Un pack de près : un cadenas par personnage
  const detail = (id) => {
    const x = pack(id), cases = x.ids.map((p) => { const b = h('button.perso-v', { type: 'button', role: 'switch', onclick: () => { if (V.has(p)) V.delete(p); else V.add(p); jouer(V.has(p) ? 'clic' : 'pop'); b.maj(); compter(); } }); b.maj = () => { const f = V.has(p); b.setAttribute('aria-checked', String(f)); b.replaceChildren(photo(p), h('b', {}, nomDe(p)), h('small', {}, ico(f ? 'cadenas' : 'ouvert'), f ? 'À gagner' : 'Ouvert')); }; b.maj(); return b; }), tous = (f) => () => { x.ids.forEach((p) => (f ? V.add(p) : V.delete(p))); cases.forEach((b) => b.maj()); compter(); };
    zone.replaceChildren(h('div.rang.debut', {}, bouton('Tous les packs', () => { ensemble(); zone.closest('.feuillet-c').scrollTop = hauteur; }, { icone: 'retour', classe: 'papier' }), bouton('Tout verrouiller', tous(true), { icone: 'cadenas', classe: 'papier' }), bouton('Tout ouvrir', tous(false), { icone: 'ouvert', classe: 'papier' })),
      h('h3', {}, typo(`${x.nom} : touche ceux qu’il faudra gagner`)), h('div.persos-v', {}, cases), x.decors?.length && h('p.aide', {}, `Décor assorti : ${x.decors.map((d) => NOMS_DECORS[d]?.nom).filter(Boolean).join(', ')}.`)); zone.closest('.feuillet-c')?.scrollTo(0, 0); zone.querySelector('.btn')?.focus();
  };
  const appliquer = () => { Object.assign(quiz, choixPacks({ ...etat, packs: TOUS.filter((k) => P.has(k)), verrous: [...V] })); retenir(quiz); };
  const f = feuillet('Personnages', [h('p', {}, 'Coche les packs utiles à ce quiz. Les GSM ne chargent que ceux-là : moins il y en a, plus vite la partie commence.'), bilan, zone], { classe: 'large', surFermer: () => { appliquer(); if (JSON.stringify(choixPacks(quiz)) !== depart) surChange?.(quiz); } });
  ensemble(); return f;
}
