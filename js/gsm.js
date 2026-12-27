// Le GSM : pseudo, création de l'avatar en 3D, réponses, retours et rang.
import { h, ico, bouton, pastille, avis, feuillet, confettis, compter, minuterie, pluriel, typo, $ } from './ui.js';
import { icone } from './icones.js';
import { Liaison, LOCAL } from './reseau.js';
import { REPONSES, MAX_JOUEURS, TYPES, GAGNANTS, pseudo } from './partie.js';
import { Vitrine, portrait } from './avatar/studio.js';
import { ACCESSOIRES } from './avatar/accessoires.js';
import { PERSONNAGES, EMPLACEMENTS, ROBES, TRAITS, valider, simple, hasard, listeDe, habillable } from './avatar/catalogue.js';
import { DE_BASE, pack, famille, membres, nomDe, chargerPacks } from './packs/charger.js';
import { GROUPES } from './packs/reglages.js';
import { MOODS, SUPERS } from './moods.js';
import { chargerSupers } from './avatar/perso.js';
import { jouer, voix, reveiller, prechauffer, bruitages, manieres, son } from './son.js';
import { boutonSon } from './reglages.js';

const app = $('#app'), params = new URLSearchParams(location.search), banc = params.has('joueur') ? `-${params.get('joueur')}` : '', lire = (k) => { try { return (LOCAL ? sessionStorage : localStorage).getItem(k + banc); } catch { return null; } }, ecrire = (k, v) => { try { (LOCAL ? sessionStorage : localStorage).setItem(k + banc, v); } catch { /* navigation privée */ } };
let pid = lire('kwizz-pid'); if (!/^[a-z0-9]{12,24}$/.test(pid || '')) { pid = Array.from(crypto.getRandomValues(new Uint8Array(12)), (x) => (x % 36).toString(36)).join('') + 'kwiz'; ecrire('kwizz-pid', pid); }
// Adresse du QR code : cinq lettres, puis le sceau du grand écran (voir reseau.js)
const diese = location.hash.slice(1); let sceau = /^[a-z]{5}([\w-]{16})$/i.exec(diese)?.[1] || '';
let code = (diese || params.get('code') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5), nom = pseudo(params.get('nom') || lire('kwizz-nom') || ''), garde = null, fiche; try { const deja = lire('kwizz-perso'); garde = JSON.parse(deja || lire('kwizz-avatar')); if (garde && !deja) for (const e of EMPLACEMENTS) garde[e.id] = ''; /* avant, les accessoires étaient imposés au départ : on garde le personnage, pas eux */ fiche = valider(garde); if (!garde || fiche.p !== garde.p) throw 0; } catch { fiche = simple(); }
// Le grand écran annonce les packs de cette partie ; ce GSM ne charge que ceux-là. « acquis » : ce que cette personne a déjà gagné, d'une partie à l'autre.
let offre = { packs: DE_BASE, verrous: [] }, recue = false, valide = false, acquis = new Set(); try { acquis = new Set(JSON.parse(lire('kwizz-debloques')) || []); } catch { /* rien encore */ }
const ferme = (x) => offre.verrous.includes(x) && !acquis.has(x), permis = () => offre.packs.flatMap((k) => membres(offre, k)).filter((p) => PERSONNAGES[p] && !ferme(p));
function conforme(f) { const l = permis(); f = valider(f); if (l.length && !l.includes(f.p)) f = simple(l[Math.floor(Math.random() * l.length)]); for (const { id } of EMPLACEMENTS) if (f[id] && ferme(`${id}:${f[id]}`)) f = { ...f, [id]: '' }; return f; }
let liaison = null, vue = null, etape = '', cle = '', vitrine = null, choisi = [], fini = false, dejaDit = '';
const toile = h('canvas.vitrine', { 'aria-hidden': 'true' });
const plusTard = globalThis.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 700 }) : (f) => setTimeout(f, 50), vibrer = (x) => { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(x); };

function montrer(nomEtape, ...c) { etape = nomEtape; if (!vue || fini) $('.gel')?.remove(); app.className = nomEtape; app.replaceChildren(...c.flat().filter(Boolean)); app.scrollTop = 0; }
// Le grand écran a mis le jeu en pause : ce GSM attend aussi, et les surprises en route patientent
const patienter = minuterie(() => vue?.gel);
function majGel() { const oui = !!vue?.gel && etape !== 'atelier', e = $('.gel'); if (!oui) e?.remove(); else if (!e) document.body.append(h('div.gel', { role: 'status' }, ico('pause'), h('b', {}, 'Pause'), h('p', {}, 'Le jeu reprend dans un instant.'))); }
// Une seule vitrine 3D pour toute la partie : elle change simplement de place dans la page
function scene3d(geste, mode = 'repos') {
  if (!vitrine) { vitrine = new Vitrine(toile, { ratio: 2, surTape: () => vibrer(12) }); vitrine.surSon = (p, ...a) => voix(p.voix, ...a); vitrine.montrer(fiche); }
  if (vitrine.perso.mode !== mode) vitrine.perso.passer(mode); if (geste) vitrine.perso.faire(geste); return toile;
}

// ================= entrée =================
function entree(message) {
  noterIci(''); liaison?.fermer(); liaison = null; vue = null; cle = ''; valide = recue = false;
  const c = h('input.champ.code', { type: 'text', value: code, maxlength: 5, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', 'aria-label': 'Code de la partie', placeholder: 'CODE', oninput: () => { c.value = c.value.toUpperCase().replace(/[^A-Z]/g, ''); } });
  const n = h('input.champ', { type: 'text', value: nom, maxlength: 15, autocomplete: 'nickname', 'aria-label': 'Ton pseudo', placeholder: 'Ton pseudo', enterkeyhint: 'go' }), e = h('p.erreur', { role: 'alert' }, message || '');
  montrer('entree', h('form', { onsubmit: (ev) => { ev.preventDefault(); reveiller(); if (c.value.length !== 5) { e.textContent = 'Le code compte 5 lettres : il est affiché sur le grand écran.'; c.focus(); return; } if (!pseudo(n.value)) { e.textContent = 'Choisis un pseudo pour entrer en piste.'; n.focus(); return; } if (c.value !== code) sceau = ''; code = c.value; nom = pseudo(n.value); ecrire('kwizz-nom', nom); jouer('lever'); loges(deja()); } },
    h('h1', {}, 'Pickwizz !'), h('div.scene3d', {}, scene3d()), h('label', {}, 'Code de la partie', c), h('label', {}, 'Ton pseudo', n), h('p.aide', {}, 'Un surnom suffit : tout le monde le verra à l’écran.'), e, h('button.btn.grand', { type: 'submit' }, h('span', {}, 'Choisir mon personnage'))));
}
// Avant de choisir son personnage : demander au grand écran quels packs sont de la partie. S'il tarde, on commence avec ceux de base.
let attendue = null;
async function loges(direct = false) {
  montrer('attente-lien', h('h1', {}, 'On ouvre les loges…'), h('div.scene3d', {}, scene3d('tic')), h('p', {}, 'Les personnages de cette partie arrivent.')); connecter();
  if (!recue) await new Promise((r) => { attendue = r; setTimeout(r, 6500); }); attendue = null; if (fini) return; await chargerPacks(offre.packs); if (fini) return;
  if (garde && valider(garde).p === garde.p) fiche = valider(garde); fiche = conforme(fiche); vitrine.montrer(fiche); if (direct) { valide = true; noterIci(code); cle = ''; if (vue) afficher(); else attendreLien(); saluer(); } else atelier(); // la partie a parfois déjà répondu : on ne recouvre pas la question
}
// La partie en cours, le temps de cet onglet : une page rechargée par mégarde revient droit sur la piste
// Ce GSM était déjà dans cette partie : page fermée, code rescanné ou retapé, il y revient tout droit, avec ses points
const deja = () => !!garde && !!code && lire('kwizz-partie') === code;
const CLE_ICI = 'kwizz-ici' + banc, ici = () => { try { return sessionStorage.getItem(CLE_ICI) || ''; } catch { return ''; } }, noterIci = (c) => { if (c) ecrire('kwizz-partie', c); try { if (c) sessionStorage.setItem(CLE_ICI, c); else sessionStorage.removeItem(CLE_ICI); } catch { /* navigation privée */ } };
const saluer = () => liaison?.envoyer(valide ? { t: 'bonjour', nom, avatar: fiche, acquis: [...acquis] } : { t: 'coucou' });
function connecter() {
  if (liaison) { saluer(); return; }
  liaison = new Liaison(code, pid, { sceau, surMessage: recevoir, surEtat: (e) => { document.body.dataset.lien = e; if (e === 'ok') { saluer(); if (etape === 'attente-lien' || dejaDit === 'perdu') dejaDit = ''; } if (e === 'perdu' && dejaDit !== 'perdu') { dejaDit = 'perdu'; avis('Liaison perdue. Je me reconnecte…', { icone: 'annuler' }); } } });
  setTimeout(() => { if (liaison && !vue && !fini) { const p = $('.attente-aide'); if (p) p.hidden = false; } }, 14000);
}
function recevoir(m) {
  if (m.t === 'offre' && Array.isArray(m.packs)) {
    offre = { packs: m.packs.filter((k) => pack(k)), parmi: m.parmi && typeof m.parmi === 'object' ? m.parmi : {}, verrous: Array.isArray(m.verrous) ? m.verrous : [], deblocage: m.deblocage, gagnants: m.gagnants }; recue = true; if (attendue) return attendue();
    return chargerPacks(offre.packs).then(() => { if (etape === 'atelier') atelier.maj?.(); }); // le choix a changé, ou l'offre arrive après coup
  }
  if (m.t === 'non') { fini = true; bruitages(true); noterIci(''); ecrire('kwizz-partie', ''); const t = { exclu: 'Tu as été retiré de cette partie.', verrou: 'La piste est fermée : la partie n’accepte plus de nouveaux joueurs.', plein: `La piste est complète : ${MAX_JOUEURS} joueurs, c’est le maximum.` }[m.pourquoi] || 'Impossible de rejoindre cette partie.'; liaison?.fermer(); liaison = null; return montrer('stop', h('h1', {}, 'Oh !'), h('div.scene3d', {}, scene3d(null, 'peine')), h('p', {}, t), bouton('Entrer un autre code', () => { fini = false; code = ''; entree(); })); }
  if (!recevoir.pret) { recevoir.pret = true; setTimeout(() => prechauffer(vue?.ton ? ['ding', 'clochette', 'soupir'] : ['#choix', '#bonne', '#perdu']), 1500 + Math.random() * 9000); } // chacun à son heure : toute la classe partage la même connexion
  if (m.t !== 'vue' || !m.v) return; if (m.v.phase === 'dehors') { if (valide) saluer(); return; } if (m.v.phase === 'exclu') return recevoir({ t: 'non', pourquoi: 'exclu' }); vue = m.v; nom = vue.nom || nom; for (const x of vue.gagne || []) if (!acquis.has(x)) { acquis.add(x); if (x.startsWith('mood:')) { neufs.add(x.slice(5)); chargerSupers(); } ecrire('kwizz-debloques', JSON.stringify([...acquis])); }
  if (etape !== 'atelier' && vue.avatar && PERSONNAGES[vue.avatar.p] && JSON.stringify(valider(vue.avatar)) !== JSON.stringify(fiche) && Date.now() > choisie) { fiche = valider(vue.avatar); vitrine?.montrer(fiche); } // le grand écran a le dernier mot
  majGel(); bruitages(!['intro', 'question'].includes(vue.phase)); manieres(vue.ton); // une question est affichée : le GSM se tait lui aussi
  document.body.classList.toggle('sans-mood', vue.moods === false); if (etape !== 'atelier') afficher();
}

// ================= création de l'avatar =================
// Les personnages ont leur photo toute prête (dossier img) ; si elle manque, on la dessine sur place.
const photoPerso = (p) => { const i = h('img', { src: `img/persos/${p}.webp`, alt: '', loading: 'lazy', decoding: 'async', onerror: () => plusTard(() => { i.src = portrait({ p }, { taille: 160 }); }) }); return i; };
function atelier() {
  // Un humain se compose trait par trait, un personnage de base s'habille, un personnage de pack arrive tout prêt
  let onglet = 'p'; const corps = h('div.grille', { role: 'radiogroup' }), ID = () => [{ id: 'p', nom: 'Personnage' }, ...(TRAITS[fiche.p] ? GROUPES : []), ...(habillable(fiche.p) ? EMPLACEMENTS : [])], traits = () => GROUPES.find((g) => g.id === onglet)?.traits.map((t) => TRAITS[fiche.p]?.find((x) => x.id === t)).filter(Boolean), qui = h('div.qui'), robes = h('div.robes', { role: 'radiogroup', 'aria-label': 'Couleur' }), icones = { p: 'corps' };
  const maj = (geste) => { fiche = valider(fiche); garde = fiche; ecrire('kwizz-perso', JSON.stringify(fiche)); vitrine.montrer(fiche, { geste }); presenter(); };
  const presenter = () => {
    const x = PERSONNAGES[fiche.p], l = ROBES[fiche.p] || []; qui.replaceChildren(h('b', {}, x.nom), h('span', {}, `${x.espece[0].toUpperCase()}${x.espece.slice(1)}, ${x.trait}`), h('q', {}, typo(x.mot)));
    robes.replaceChildren(...l.map((r) => h('button.robe', { type: 'button', role: 'radio', 'aria-checked': String(r.id === fiche.robe), 'aria-label': r.nom, title: r.nom, style: { '--c': r.c }, onclick: () => { if (r.id === fiche.robe) { vitrine.perso.faire('tic'); return; } fiche = { ...fiche, robe: r.id }; jouer('pop'); vibrer(8); maj('touche'); if (onglet !== 'p') remplir(true); } })), ...(l.length < 6 ? [h('span', { 'aria-hidden': 'true' }, l.find((r) => r.id === fiche.robe)?.nom)] : [])); robes.classList.toggle('peaux', l.length > 5);
  };
  // Les vignettes d'accessoires se dessinent une à une, seulement quand on les voit, sans bloquer le doigt
  let tour = 0, file = [], occupe = false, veilleur = null;
  const avancer = () => { if (occupe || !file.length) return; occupe = true; const moi = tour; plusTard(() => { occupe = false; const im = file.shift(), T = TRAITS[fiche.p]; if (im && moi === tour && im.isConnected) im.src = portrait({ ...(T ? fiche : { p: fiche.p, robe: fiche.robe }), ...(T && Object.fromEntries(EMPLACEMENTS.map((e) => [e.id, e.id === 'habit' && onglet === 'bas' ? '' : ['tete', 'yeux', 'visage'].includes(e.id) || onglet !== e.id ? '' : fiche[e.id]]))), [im.dataset.k]: im.dataset.v }, { taille: 128, cadre: CADRE[im.dataset.k] || onglet }); avancer(); }); };
  // Une case : personnage, accessoire ou trait. Verrouillée, elle dit comment la gagner.
  const regle = () => (offre.deblocage === 'manche' ? 'Monte sur le podium pour gagner une surprise.' : { meilleur: 'Donne la meilleure réponse à une question pour gagner une surprise.', trois: 'Sois parmi les trois meilleures réponses pour gagner une surprise.', justes: 'Réponds juste pour gagner une surprise.' }[offre.gagnants] || GAGNANTS[offre.gagnants]);
  const close = (v, img) => h('button.vignette.close', { type: 'button', 'aria-label': `${onglet === 'p' ? nomDe(v) : ACCESSOIRES[onglet][v].nom}, à gagner en jouant`, onclick: () => { jouer('clic'); vibrer(12); avis(regle(), { icone: 'cadenas', duree: 4 }); } }, img, h('i.cle', {}, ico('cadenas')), h('span', {}, 'À gagner'));
  const pastilleTrait = (t, x) => h('button.teinte', { type: 'button', role: 'radio', 'aria-checked': String(fiche[t.id] === x.id), 'aria-label': x.nom, title: x.nom, 'data-k': t.id, 'data-v': x.id, style: { '--c': x.c }, onclick: () => prendre(t.id, x.id) });
  const caseTrait = (t, x) => h('button.vignette', { type: 'button', role: 'radio', 'aria-checked': String(fiche[t.id] === x.id), 'data-k': t.id, 'data-v': x.id, onclick: () => prendre(t.id, x.id) }, h('img', { alt: '', 'data-v': x.id, 'data-k': t.id }), h('span', {}, x.nom));
  function prendre(k, v) { jouer('pop'); vibrer(8); if (fiche[k] === v) { vitrine.perso.faire('tic'); return; } fiche = { ...fiche, [k]: v }; corps.querySelectorAll(`[data-k="${k}"][aria-checked]`).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.v === v))); maj('touche'); if (['cheveux', 'iris'].includes(k)) remplir(true); }
  const vignette = (v) => onglet === 'p' && ferme(v) ? close(v, photoPerso(v)) : v && onglet !== 'p' && ferme(`${onglet}:${v}`) ? close(v, h('img', { alt: '', 'data-v': v, 'data-k': onglet })) : h('button.vignette', { type: 'button', role: 'radio', 'aria-checked': String(fiche[onglet] === v), 'data-v': v, onclick: () => { jouer('pop'); vibrer(8); if (fiche[onglet] === v) { vitrine.perso.faire('tic'); return; } fiche = { ...fiche, [onglet]: v }; corps.querySelectorAll('.vignette').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.v === v))); maj(onglet === 'p' ? 'salut' : 'touche'); if (onglet === 'p') garnir(); } }, onglet === 'p' ? photoPerso(v) : v ? h('img', { alt: '', 'data-v': v, 'data-k': onglet }) : ico('rien'), h('span', {}, onglet === 'p' ? PERSONNAGES[v].nom : v ? ACCESSOIRES[onglet][v].nom : 'Rien'));
  const remplir = (surPlace) => {
    tour++; file = []; veilleur?.disconnect(); const y = corps.scrollTop; corps.setAttribute('aria-label', ID().find((o) => o.id === onglet).nom); const T = traits(), sauts = $('.sauts'); if (sauts) sauts.hidden = onglet !== 'p';
    corps.replaceChildren(...(onglet === 'p' ? offre.packs.map(pack).flatMap((f) => [h('h2', { 'data-pack': f.id }, f.nom), ...membres(offre, f.id).filter((p) => PERSONNAGES[p]).sort((a, b) => ferme(a) - ferme(b)).map(vignette)]) : T ? T.flatMap((t) => [h('h2', {}, t.nom), t.pastilles ? h('div.teintes', {}, t.choix.map((x) => pastilleTrait(t, x))) : '', ...(t.pastilles ? [] : t.choix.map((x) => caseTrait(t, x)))]) : ['', ...listeDe(fiche.p, onglet)].map(vignette)).filter(Boolean)); corps.scrollTop = surPlace ? y : 0;
    if (onglet !== 'p') { veilleur = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { veilleur.unobserve(e.target); file.push(e.target); } avancer(); }, { root: corps, rootMargin: '90px' }); corps.querySelectorAll('img').forEach((i) => veilleur.observe(i)); }
    else if (!surPlace) corps.querySelector('[aria-checked=true]')?.scrollIntoView({ block: 'nearest' });
  };
  const CADRE = { signe: 'regard', pilosite: 'coiffure', coupe: 'coiffure', regard: 'regard', sourcils: 'regard', cils: 'regard', fard: 'fard', bas: 'bas', taille: 'silhouette', corpulence: 'silhouette' };
  const onglets = h('div.onglets', { role: 'tablist' }); function garnir() { const l = ID(); if (!l.some((o) => o.id === onglet)) onglet = 'p'; onglets.replaceChildren(...l.map((o) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(o.id === onglet), 'aria-label': o.nom, onclick: (e) => { const b = e.currentTarget; onglet = o.id; [...onglets.children].forEach((x) => x.setAttribute('aria-selected', String(x === b))); onglets.scrollTo({ left: b.offsetLeft - (onglets.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); jouer('clic'); remplir(); } }, ico(icones[o.id] || o.id), h('span', {}, { p: 'Perso', main: 'Main' }[o.id] || o.nom)))); onglets.classList.toggle('seul', l.length === 1); }
  // Beaucoup de packs : on saute de l'un à l'autre
  const sauter = () => (offre.packs.length < 4 ? '' : h('div.sauts', {}, offre.packs.map(pack).map((f) => h('button', { type: 'button', style: { '--c': f.c }, onclick: () => { jouer('clic'); const t = corps.querySelector(`[data-pack="${f.id}"]`); if (t) corps.scrollTo({ top: t.offsetTop - corps.offsetTop, behavior: 'smooth' }); } }, f.nom))));
  atelier.maj = () => { const f = conforme(fiche); if (f.p !== fiche.p) { fiche = f; vitrine.montrer(fiche); } $('.sauts')?.remove(); const s = sauter(); if (s) corps.before(s); garnir(); presenter(); remplir(true); };
  montrer('atelier', h('div.haut', {}, qui, pastille('de', 'Au hasard', () => { const l = permis(); fiche = conforme(hasard(l[Math.floor(Math.random() * l.length)], (x) => !ferme(x))); garnir(); jouer('boing'); maj('salut'); remplir(true); if (onglet === 'p') corps.querySelector('[aria-checked=true]')?.scrollIntoView({ block: 'nearest' }); })), h('div.scene3d', {}, scene3d()), robes, h('div.meuble', {}, onglets, sauter(), corps, h('div.valider', {}, bouton('Entrer en piste', () => { reveiller(); jouer('lever'); valide = true; noterIci(code); choisie = 0; fiche = conforme(fiche); garde = fiche; ecrire('kwizz-perso', JSON.stringify(fiche)); etape = 'attente-lien'; vue = null; cle = ''; attendreLien(); connecter(); }, { classe: 'grand', son: null }))));
  garnir(); presenter(); remplir();
}
let choisie = 0;
function attendreLien() { montrer('attente-lien', h('h1', {}, 'On frappe les trois coups…'), h('div.scene3d', {}, scene3d('salut')), h('p', {}, `Connexion à la partie ${code}`), h('div.attente-aide', { hidden: true }, h('p', {}, 'Pas de réponse. Vérifie le code affiché à l’écran et ta connexion.'), bouton('Changer de code', () => entree(), { classe: 'papier' }))); }

// ================= la partie =================
function entete(cache = 0) { return h('header', {}, h('b', {}, vue.nom), vue.phase !== 'salon' && h('span.score', {}, pluriel(vue.score - cache, 'point')), boutonSon({ musique: false })); }
function afficher() {
  const v = vue, k = `${v.phase}|${v.i}|${v.repondu ? 'r' : ''}`; if (k === cle) { if (v.phase === 'question') chrono(); return; } const avant = cle; cle = k;
  if (v.phase === 'question' && !v.repondu && avant.startsWith(`question|${v.i}|`) && etape === 'question') return; ({ salon, intro, question, resultat, classement: rang, podium })[v.phase]?.();
}
// ================= moods =================
// Une humeur, un doigt : des éléments apparaissent autour du personnage et il joue l'émotion, ici et sur le grand écran.
// Chaque envoi repose tout le monde six secondes : le grand écran ne se fait jamais déborder. L'attente se voit sur les boutons.
let repos = 0; const PAUSE = 6000;
function reposer() { const r = repos - Date.now(); if (r <= 0) return; document.querySelectorAll('.moods, .emotes, .collection').forEach((e) => { e.style.setProperty('--r', `${r}ms`); e.style.setProperty('--f', `${r - PAUSE}ms`); e.classList.add('repos'); }); clearTimeout(reposer.m); reposer.m = setTimeout(() => document.querySelectorAll('.repos').forEach((e) => e.classList.remove('repos')), r); }
function envoyerMood(m, montre) { if (Date.now() < repos) return false; repos = Date.now() + PAUSE; reposer(); liaison?.envoyer(m); montre(); vibrer(14); return true; }
const gestes = (e) => { setTimeout(reposer); return h('div.emotes', {}, e.map(([q, t]) => h('button.btn.papier', { type: 'button', onclick: () => envoyerMood({ t: 'emote', q }, () => vitrine.perso.faire(q)) }, t))); };
const jouerMood = (id) => envoyerMood({ t: 'mood', q: id }, () => vitrine.perso.mood(id, { fort: !!vue?.fort }));
const image = (id) => h('img', { src: `img/moods/${id}.webp`, alt: '', loading: 'lazy', decoding: 'async', onerror: (x) => x.target.remove() });
const mesSupers = () => Object.keys(SUPERS).filter((id) => acquis.has(`mood:${id}`)); let neufs = new Set();
const boutonMood = (id, nom, c = '') => h('button.mood', { type: 'button', class: c, onclick: () => { if (jouerMood(id)) neufs.delete(id); } }, image(id), h('span', {}, nom));
// La collection : ce qu'on a gagné, et le défi à relever pour chaque scène encore fermée
function collection() {
  const L = mesSupers(), reste = Object.keys(SUPERS).filter((id) => !L.includes(id)); neufs.forEach((id) => L.sort((a) => (a === id ? -1 : 0)));
  const f = feuillet('Super moods', [h('p.aide', {}, L.length ? `Tu en as gagné ${L.length} sur ${Object.keys(SUPERS).length}. Touche une scène pour la jouer sur le grand écran.` : 'Chaque scène se gagne en relevant son défi pendant le quiz.'), h('div.collection', {}, L.map((id) => { const b = boutonMood(id, SUPERS[id].nom, 'or'); b.addEventListener('click', () => { if (repos - Date.now() > PAUSE - 200) f.fermer(); }); return b; }), reste.map((id) => h('div.defi', {}, h('span.cle', {}, ico('cadenas')), h('b', {}, SUPERS[id].nom), h('span', {}, SUPERS[id].defi.t))))], { classe: 'supers' }); reposer();
}
function moods(classe = '') {
  const e = h('div.moods', { role: 'group', 'aria-label': 'Montre ton mood', class: classe }, vue?.supers !== false && [h('button.mood.or.tous', { type: 'button', onclick: collection }, ico('cadeau'), h('span', {}, 'Super moods'), h('small', {}, `${mesSupers().length} sur ${Object.keys(SUPERS).length}`)), [...neufs].reverse().map((id) => boutonMood(id, SUPERS[id].nom, 'or neuf'))], Object.entries(MOODS).map(([id, m]) => boutonMood(id, m.nom))); setTimeout(reposer); return e;
}
const TIC = ['tic', 'Mon tic'], BIS = ['bis', 'Mon numéro'], SALUT = ['salut', 'Saluer'];
function salon() {
  fini = false; montrer('salon', entete(), h('h1', {}, 'Tu es en piste !'), h('p.si-mood', {}, 'Choisis un mood : ton personnage le joue sur le grand écran.'), h('div.scene3d', {}, scene3d('salut')), gestes([TIC, BIS, SALUT]), moods('deux'), bouton('Changer d’avatar', () => atelier(), { icone: 'corps', classe: 'discret clair' }));
}
function intro() { choisi = []; vibrer(20); montrer('intro', entete(), h('p.num', {}, `Question ${vue.i + 1} sur ${vue.n}`), h('h1', {}, typo(vue.texte)), h('div.scene3d', {}, scene3d('tic', 'pense')), h('p', {}, h('b', {}, TYPES[vue.type]), vue.x === 2 && ' Points doublés !')); }
let finA = 0, majReps = null; function chrono() { finA = Date.now() + vue.reste * 1000; app.classList.toggle('pause', !!vue.pause); app.classList.toggle('extrait', !!vue.extrait); app.classList.toggle('lu', !!vue.lu); majReps?.(); }
setInterval(() => { const e = $('.minuteur i'); if (!e || !vue || vue.phase !== 'question' || vue.pause) return; const r = Math.max(0, (finA - Date.now()) / 1000); e.style.transform = `scaleX(${Math.min(1, r / vue.duree)})`; e.parentElement.classList.toggle('presse', r < 5); if (r < 0.9 && !vue.repondu && !vue.extrait && complet()) envoyer(); }, 100); // choisi mais pas envoyé : la dernière seconde s'en charge
function question() {
  chrono(); if (vue.repondu) return attente(); choisi = []; const v = vue, seule = v.type === 'quiz' || v.type === 'sondage', ordre = v.type === 'ordre', ok = bouton('Envoyer', () => envoyer(), { classe: 'grand envoi', icone: 'envoyer', son: null }), dit = ok.lastChild;
  const reps = v.choix.map((t, i) => { const r = REPONSES[i], marque = h('span.marque'); const b = h('button.rep', { type: 'button', style: { '--c': r.c, '--o': r.o }, 'aria-pressed': 'false', onclick: () => { vibrer(15); jouer('choix'); choisi = seule ? [i] : choisi.includes(i) ? choisi.filter((x) => x !== i) : [...choisi, i]; maj(); } }, h('b.rep-l', {}, r.l), h('span.rep-t', {}, typo(t)), marque); return b; });
  const maj = () => { reps.forEach((b, i) => { const k = choisi.indexOf(i); b.setAttribute('aria-pressed', String(k >= 0)); $('.marque', b).replaceChildren(k < 0 ? '' : ordre ? String(k + 1) : ico('coche')); }); ok.disabled = !complet() || !!vue.pause; const n = v.choix.length - choisi.length; dit.textContent = vue.lu ? 'Écoute les réponses…' : vue.pause && !vue.extrait ? 'Le jeu est en pause' : ok.disabled ? (ordre && choisi.length ? `Encore ${n} à placer` : ordre ? 'Mets-les dans l’ordre' : seule ? 'Choisis une réponse' : 'Choisis tes réponses') : seule ? 'Envoyer ma réponse' : ordre ? 'Envoyer mon ordre' : 'Envoyer mes réponses'; };
  montrer('question', h('div.minuteur', { 'aria-hidden': 'true' }, h('i')), h('h1', {}, typo(v.texte)), h('p.consigne', {}, ordre ? 'Touche les réponses dans le bon ordre' : TYPES[v.type]), h('div.reps', { 'data-n': reps.length, class: seule ? '' : ordre ? 'ordre' : 'multi' }, reps), h('div.regarde', {}, ico('film'), h('b', {}, 'Regarde l’extrait'), h('p', {}, 'Tu pourras répondre juste après.')), ok); majReps = maj; chrono();
}
const complet = () => choisi.length > 0 && (vue.type !== 'ordre' || choisi.length === vue.choix.length);
function envoyer() { if (!complet() || !vue || vue.phase !== 'question' || vue.repondu || vue.pause) return; majReps = null; const r = [...choisi], i = vue.i; jouer('choix'); vibrer(30); vue = { ...vue, repondu: r }; cle = `question|${i}|r`; attente(); let n = 0; const dire = () => { if (vue?.phase !== 'question' || vue.i !== i || n++ > 4) return; liaison?.envoyer({ t: 'rep', r }); setTimeout(dire, 1200); }; dire(); }
function attente() { montrer('attente', entete(), h('h1', {}, 'Réponse envoyée'), h('div.scene3d', {}, scene3d(null, 'repondu')), h('div.mes-reps', {}, vue.repondu.map((i) => h('span', { style: { '--c': REPONSES[i].c, '--o': REPONSES[i].o } }, h('b.rep-l', {}, REPONSES[i].l), h('span', {}, typo(vue.choix[i]))))), h('p', {}, 'Suspense. Le verdict tombe sur le grand écran.'), moods()); }
function resultat() {
  const v = vue, bien = v.part === 1, moitie = v.part > 0 && v.part < 1, sond = v.part === null;
  // Le grand écran garde le suspense : le GSM attend l'ouverture des trappes
  montrer('suspense', entete(v.gain), h('h1', {}, sond ? 'Merci pour ton avis' : 'Verdict…'), h('div.scene3d', {}, scene3d(null, sond ? 'repos' : 'pense'))); const k = cle;
  patienter(() => {
    if (cle !== k || sond) return; const pts = h('b.gain', {}, '0'); vibrer(bien ? [20, 40, 60] : 90); jouer(bien ? 'bonne' : moitie ? 'choix' : 'perdu');
    montrer(`resultat ${bien ? 'juste' : moitie ? 'moitie' : 'rate'}`, entete(), h('h1', {}, bien ? 'Bien joué !' : moitie ? 'Presque !' : v.repondu ? 'Raté !' : 'Trop tard !'), h('div.scene3d', {}, scene3d(null, bien ? 'joie' : moitie ? 'repos' : 'peine')), h('p.gains', {}, '+', pts), bien && v.serie > 1 && h('p.serie', {}, ico('flamme'), `${v.serie} bonnes réponses de suite${v.bonus ? `, ${v.bonus} points en plus` : ''}`), !bien && h('p.solution', {}, h('span', {}, v.type === 'ordre' ? 'Le bon ordre' : v.bonnes.length > 1 ? 'Les bonnes réponses' : 'La bonne réponse'), v.type === 'ordre' ? h('ol', {}, v.bonnes.map((b) => h('li', {}, typo(b)))) : h('b', {}, typo(v.bonnes.join(' ; ')))), h('p.place', {}, `${v.rang === 1 ? '1er rang' : `${v.rang}e rang`} sur ${v.sur}`), moods()); compter(pts, 0, v.gain, 0.8); if (bien) confettis({ n: 70, y: 0.45 }); if (v.gagne) setTimeout(() => cle === k && surprise(v.gagne), 1500);
  }, 3300);
}
// Une surprise gagnée : on la découvre, et on la porte tout de suite si on veut
function surprise(l) {
  // Un super mood ne coupe pas la partie : une carte dorée glisse sous le résultat
  const s = l.filter((x) => x.startsWith('mood:') && Object.hasOwn(SUPERS, x.slice(5))).map((x) => x.slice(5)); if (s.length && vue?.supers !== false) { jouer('deblocage'); vibrer([20, 40, 60]); app.querySelector('.moods')?.before(h('div.super-gagne', { role: 'status' }, s.slice(0, 3).map((id) => h('div', {}, image(id), h('p', {}, h('b', {}, 'Super mood gagné : ', SUPERS[id].nom), h('span', {}, SUPERS[id].defi.t)), h('button.btn', { type: 'button', onclick: () => jouerMood(id) }, 'Jouer'))), s.length > 3 && h('p', {}, `Et ${pluriel(s.length - 3, 'autre')} dans ta collection.`))); app.querySelector('.super-gagne')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  const p = l.filter((x) => !x.includes(':') && PERSONNAGES[x]), a = l.filter((x) => x.includes(':') && ACCESSOIRES[x.split(':')[0]]?.[x.split(':')[1]]); if (!p.length && !a.length) return; let pris = p[0]; jouer('deblocage'); vibrer([30, 60, 30, 60, 90]); confettis({ n: 90, y: 0.35 });
  const fermer = () => { d.classList.add('part'); setTimeout(() => d.remove(), 250); }, porter = (f) => { fiche = conforme(f); garde = fiche; ecrire('kwizz-perso', JSON.stringify(fiche)); choisie = Date.now() + 4000; vitrine.montrer(fiche, { geste: 'salut' }); liaison?.envoyer({ t: 'avatar', avatar: fiche }); fermer(); };
  const nomP = h('h2'), motP = h('p'), choisir = (x) => { pris = x; nomP.textContent = PERSONNAGES[x].nom; motP.textContent = `${PERSONNAGES[x].espece[0].toUpperCase()}${PERSONNAGES[x].espece.slice(1)}, ${PERSONNAGES[x].trait}`; oui?.querySelector('span').replaceChildren(`Jouer avec ${PERSONNAGES[x].nom}`); rangee?.querySelectorAll('button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.v === x))); };
  const plusieurs = p.length > 1, [ou, quoi] = (a[0] || ':').split(':'), porte = !p.length && habillable(fiche.p); let oui = null, rangee = null;
  if (p.length) oui = bouton('Jouer', () => porter({ p: pris }), { classe: 'grand', son: 'lever' }); if (plusieurs) rangee = h('div.surprise-tous', { role: 'radiogroup' }, p.map((x) => h('button', { type: 'button', role: 'radio', 'data-v': x, 'aria-label': PERSONNAGES[x].nom, onclick: () => { jouer('pop'); choisir(x); } }, photoPerso(x))));
  const d = h('div.surprise', { role: 'dialog', 'aria-label': 'Surprise débloquée', style: { '--c': p.length ? pack(famille(p[0])).c : 'var(--jaune)' } }, h('div.surprise-c', {}, h('p.surprise-t', {}, plusieurs ? 'Toute la famille est à toi !' : p.length ? 'Personnage débloqué !' : 'Accessoire débloqué !'), p.length ? (plusieurs ? rangee : h('div.surprise-vue', {}, photoPerso(p[0]))) : h('div.surprise-vue', {}, h('img', { alt: '', src: portrait({ p: habillable(fiche.p) ? fiche.p : 'renard', robe: habillable(fiche.p) ? fiche.robe : '', [ou]: quoi }, { taille: 220, cadre: ou }) })), p.length ? [nomP, motP] : h('h2', {}, ACCESSOIRES[ou][quoi].nom), oui || (porte ? bouton('Le porter', () => porter({ ...fiche, [ou]: quoi }), { classe: 'grand', son: 'lever' }) : h('p', {}, 'Il t’attend dans le vestiaire.')), bouton(p.length ? 'Garder le mien' : 'Plus tard', fermer, { classe: 'discret' })));
  if (p.length) choisir(p[0]); document.body.append(d); d.querySelector('.btn')?.focus();
}
function rang() { const v = vue, d = v.avant ? v.avant - v.rang : 0; montrer('rang', entete(), h('h1', {}, v.rang === 1 ? 'Tu mènes la danse !' : d > 0 ? `Tu gagnes ${pluriel(d, 'place')} !` : 'Continue comme ça'), h('div.scene3d', {}, scene3d('bis', v.rang <= 3 ? 'joie' : 'repos')), h('p.grand-rang', {}, v.rang, h('small', {}, v.rang === 1 ? 'er' : 'e'), h('span', {}, `sur ${v.sur}`)), v.devant && h('p', {}, v.devant.ecart ? `Plus que ${pluriel(v.devant.ecart, 'point')} pour rattraper ${v.devant.nom}.` : `À égalité avec ${v.devant.nom}.`), moods()); }
function podium() {
  const v = vue, k = cle; montrer('suspense', entete(), h('h1', {}, 'Et sur le podium…'), h('div.scene3d', {}, scene3d(null, 'pense')));
  patienter(() => { if (cle !== k) return; jouer(v.rang <= 3 ? 'podium' : 'bravo'); if (v.rang <= 3) confettis({ n: 140, y: 0.6 }); montrer('podium', entete(), h('h1', {}, v.rang === 1 ? 'Tu as gagné !' : v.rang <= 3 ? 'Tu es sur le podium !' : 'Belle partie !'), h('div.scene3d', {}, scene3d(null, 'joie')), h('p.grand-rang', {}, v.rang, h('small', {}, v.rang === 1 ? 'er' : 'e'), h('span', {}, `sur ${v.sur}`)), h('p', {}, `${pluriel(v.bonnesN, 'bonne réponse', 'bonnes réponses')} sur ${v.notees}${v.meilleure > 1 ? `, dont ${v.meilleure} de suite` : ''}. ${pluriel(v.score, 'point')} au total.`), gestes([BIS, SALUT]), moods()); if (v.gagne) setTimeout(() => cle === k && surprise(v.gagne), 2200); }, Math.min(3, v.sur) * 2100 + 1500);
}

let veille; const eveil = async () => { try { if (document.visibilityState === 'visible') veille = await navigator.wakeLock?.request('screen'); } catch { /* batterie faible */ } }; addEventListener('pointerdown', () => { reveiller(); eveil(); }, { once: true }); document.addEventListener('visibilitychange', () => veille && eveil());
window.gsm = { get vue() { return vue; }, get vitrine() { return vitrine; }, son };
if (!code) code = ici(); if (code && nom && (params.has('direct') || deja() || (garde && ici() === code))) { scene3d(); loges(true); } else entree();
// Dans le volet du grand écran, les raccourcis (Espace, F, G…) continuent de commander le jeu, même quand ce GSM a la main
if (params.get('reseau') === 'integre' && parent !== window) addEventListener('keydown', (e) => { if (e.target.closest?.('input, dialog') || e.ctrlKey || e.metaKey || e.altKey || (['Enter', ' '].includes(e.key) && e.target.closest?.('button, a'))) return; try { parent.dispatchEvent(new parent.KeyboardEvent('keydown', { key: e.key, code: e.code, cancelable: true })); } catch { /* page d'une autre adresse */ } });
