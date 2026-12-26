// Le GSM : pseudo, création de l'avatar en 3D, réponses, retours et rang.
import { h, ico, bouton, pastille, avis, confettis, compter, pluriel, typo, $ } from './ui.js';
import { icone } from './icones.js';
import { Liaison, LOCAL } from './reseau.js';
import { REPONSES, TYPES, pseudo } from './partie.js';
import { Vitrine, portrait } from './avatar/studio.js';
import { ACCESSOIRES } from './avatar/accessoires.js';
import { PERSONNAGES, EMPLACEMENTS, LISTES, FAMILLES, ROBES, valider, hasard } from './avatar/catalogue.js';
import { MOODS } from './moods.js';
import { jouer, voix, reveiller, prechauffer, son } from './son.js';
import { boutonSon } from './reglages.js';

const app = $('#app'), params = new URLSearchParams(location.search), banc = params.has('joueur') ? `-${params.get('joueur')}` : '', lire = (k) => { try { return (LOCAL ? sessionStorage : localStorage).getItem(k + banc); } catch { return null; } }, ecrire = (k, v) => { try { (LOCAL ? sessionStorage : localStorage).setItem(k + banc, v); } catch { /* navigation privée */ } };
let pid = lire('kwizz-pid'); if (!/^[a-z0-9]{12,24}$/.test(pid || '')) { pid = Array.from(crypto.getRandomValues(new Uint8Array(12)), (x) => (x % 36).toString(36)).join('') + 'kwiz'; ecrire('kwizz-pid', pid); }
// Adresse du QR code : cinq lettres, puis le sceau du grand écran (voir reseau.js)
const diese = location.hash.slice(1); let sceau = /^[a-z]{5}([\w-]{16})$/i.exec(diese)?.[1] || '';
let code = (diese || params.get('code') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5), nom = pseudo(params.get('nom') || lire('kwizz-nom') || ''), fiche; try { fiche = valider(JSON.parse(lire('kwizz-avatar'))); if (!lire('kwizz-avatar')) throw 0; } catch { fiche = hasard(); }
let liaison = null, vue = null, etape = '', cle = '', vitrine = null, choisi = [], fini = false, dejaDit = '';
const toile = h('canvas.vitrine', { 'aria-hidden': 'true' });
const plusTard = globalThis.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 700 }) : (f) => setTimeout(f, 50), vibrer = (x) => { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(x); };

function montrer(nomEtape, ...c) { etape = nomEtape; app.className = nomEtape; app.replaceChildren(...c.flat().filter(Boolean)); app.scrollTop = 0; }
// Une seule vitrine 3D pour toute la partie : elle change simplement de place dans la page
function scene3d(geste, mode = 'repos') {
  if (!vitrine) { vitrine = new Vitrine(toile, { ratio: 2, surTape: () => vibrer(12) }); vitrine.surSon = (p, ...a) => voix(p.voix, ...a); vitrine.montrer(fiche); }
  if (vitrine.perso.mode !== mode) vitrine.perso.passer(mode); if (geste) vitrine.perso.faire(geste); return toile;
}

// ================= entrée =================
function entree(message) {
  liaison?.fermer(); liaison = null; vue = null; cle = '';
  const c = h('input.champ.code', { type: 'text', value: code, maxlength: 5, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', 'aria-label': 'Code de la partie', placeholder: 'CODE', oninput: () => { c.value = c.value.toUpperCase().replace(/[^A-Z]/g, ''); } });
  const n = h('input.champ', { type: 'text', value: nom, maxlength: 15, autocomplete: 'nickname', 'aria-label': 'Ton pseudo', placeholder: 'Ton pseudo', enterkeyhint: 'go' }), e = h('p.erreur', { role: 'alert' }, message || '');
  montrer('entree', h('form', { onsubmit: (ev) => { ev.preventDefault(); reveiller(); if (c.value.length !== 5) { e.textContent = 'Le code compte 5 lettres : il est affiché sur le grand écran.'; c.focus(); return; } if (!pseudo(n.value)) { e.textContent = 'Choisis un pseudo pour entrer en piste.'; n.focus(); return; } if (c.value !== code) sceau = ''; code = c.value; nom = pseudo(n.value); ecrire('kwizz-nom', nom); jouer('lever'); atelier(); } },
    h('h1', {}, 'Kwizz en piste !'), h('div.scene3d', {}, scene3d()), h('label', {}, 'Code de la partie', c), h('label', {}, 'Ton pseudo', n), h('p.aide', {}, 'Un surnom suffit : tout le monde le verra à l’écran.'), e, h('button.btn.grand', { type: 'submit' }, h('span', {}, 'Choisir mon personnage'))));
}
function connecter() {
  if (liaison) { liaison.envoyer({ t: 'bonjour', nom, avatar: fiche }); return; }
  liaison = new Liaison(code, pid, { sceau, surMessage: recevoir, surEtat: (e) => { document.body.dataset.lien = e; if (e === 'ok') { liaison?.envoyer({ t: 'bonjour', nom, avatar: fiche }); if (etape === 'attente-lien' || dejaDit === 'perdu') dejaDit = ''; } if (e === 'perdu' && dejaDit !== 'perdu') { dejaDit = 'perdu'; avis('Liaison perdue. Je me reconnecte…', { icone: 'annuler' }); } } });
  setTimeout(() => { if (liaison && !vue && !fini) { const p = $('.attente-aide'); if (p) p.hidden = false; } }, 14000);
}
function recevoir(m) {
  if (m.t === 'non') { fini = true; const t = { exclu: 'Tu as été retiré de cette partie.', verrou: 'La piste est fermée : la partie n’accepte plus de nouveaux joueurs.', plein: 'La piste est complète : 60 joueurs, c’est le maximum.' }[m.pourquoi] || 'Impossible de rejoindre cette partie.'; liaison?.fermer(); liaison = null; return montrer('stop', h('h1', {}, 'Oh !'), h('div.scene3d', {}, scene3d(null, 'peine')), h('p', {}, t), bouton('Entrer un autre code', () => { fini = false; code = ''; entree(); })); }
  if (!recevoir.pret) { recevoir.pret = true; setTimeout(() => prechauffer(['#choix', '#bonne', '#perdu']), 1500 + Math.random() * 9000); } // chacun à son heure : toute la classe partage la même connexion
  if (m.t !== 'vue' || !m.v) return; if (m.v.phase === 'dehors') { liaison?.envoyer({ t: 'bonjour', nom, avatar: fiche }); return; } if (m.v.phase === 'exclu') return recevoir({ t: 'non', pourquoi: 'exclu' }); vue = m.v; nom = vue.nom || nom; document.body.classList.toggle('sans-mood', vue.moods === false); if (etape !== 'atelier') afficher();
}

// ================= création de l'avatar =================
// Les personnages ont leur photo toute prête (dossier img) ; si elle manque, on la dessine sur place.
const photoPerso = (p) => { const i = h('img', { src: `img/persos/${p}.webp`, alt: '', loading: 'lazy', decoding: 'async', onerror: () => plusTard(() => { i.src = portrait({ p }, { taille: 160 }); }) }); return i; };
function atelier() {
  let onglet = 'p'; const corps = h('div.grille', { role: 'radiogroup' }), ID = [{ id: 'p', nom: 'Personnage' }, ...EMPLACEMENTS], qui = h('div.qui'), robes = h('div.robes', { role: 'radiogroup', 'aria-label': 'Couleur' }), icones = { p: 'corps' };
  const maj = (geste) => { fiche = valider(fiche); ecrire('kwizz-avatar', JSON.stringify(fiche)); vitrine.montrer(fiche, { geste }); presenter(); };
  const presenter = () => {
    const x = PERSONNAGES[fiche.p], l = ROBES[fiche.p] || []; qui.replaceChildren(h('b', {}, x.nom), h('span', {}, `${x.espece[0].toUpperCase()}${x.espece.slice(1)}, ${x.trait}`), h('q', {}, typo(x.mot)));
    robes.replaceChildren(...l.map((r) => h('button.robe', { type: 'button', role: 'radio', 'aria-checked': String(r.id === fiche.robe), 'aria-label': r.nom, title: r.nom, style: { '--c': r.c }, onclick: () => { if (r.id === fiche.robe) { vitrine.perso.faire('tic'); return; } fiche = { ...fiche, robe: r.id }; jouer('pop'); vibrer(8); maj('touche'); if (onglet !== 'p') remplir(true); } })), h('span', { 'aria-hidden': 'true' }, l.find((r) => r.id === fiche.robe)?.nom));
  };
  // Les vignettes d'accessoires se dessinent une à une, seulement quand on les voit, sans bloquer le doigt
  let tour = 0, file = [], occupe = false, veilleur = null;
  const avancer = () => { if (occupe || !file.length) return; occupe = true; const moi = tour; plusTard(() => { occupe = false; const im = file.shift(); if (im && moi === tour && im.isConnected) im.src = portrait({ p: fiche.p, robe: fiche.robe, [onglet]: im.dataset.v }, { taille: 128, cadre: onglet }); avancer(); }); };
  const vignette = (v) => h('button.vignette', { type: 'button', role: 'radio', 'aria-checked': String(fiche[onglet] === v), 'data-v': v, onclick: () => { jouer('pop'); vibrer(8); if (fiche[onglet] === v) { vitrine.perso.faire('tic'); return; } fiche = { ...fiche, [onglet]: v }; corps.querySelectorAll('.vignette').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.v === v))); maj(onglet === 'p' ? 'salut' : 'touche'); } }, onglet === 'p' ? photoPerso(v) : v ? h('img', { alt: '', 'data-v': v }) : ico('rien'), h('span', {}, onglet === 'p' ? PERSONNAGES[v].nom : v ? ACCESSOIRES[onglet][v].nom : 'Rien'));
  const remplir = (surPlace) => {
    tour++; file = []; veilleur?.disconnect(); const y = corps.scrollTop; corps.setAttribute('aria-label', ID.find((o) => o.id === onglet).nom);
    corps.replaceChildren(...(onglet === 'p' ? FAMILLES.flatMap((f) => [h('h2', {}, f.nom), ...f.ids.map(vignette)]) : ['', ...LISTES[onglet]].map(vignette))); corps.scrollTop = surPlace ? y : 0;
    if (onglet !== 'p') { veilleur = new IntersectionObserver((l) => { for (const e of l) if (e.isIntersecting) { veilleur.unobserve(e.target); file.push(e.target); } avancer(); }, { root: corps, rootMargin: '90px' }); corps.querySelectorAll('img').forEach((i) => veilleur.observe(i)); }
    else if (!surPlace) corps.querySelector('[aria-checked=true]')?.scrollIntoView({ block: 'nearest' });
  };
  const onglets = h('div.onglets', { role: 'tablist' }, ID.map((o) => h('button', { type: 'button', role: 'tab', 'aria-selected': String(o.id === onglet), 'aria-label': o.nom, onclick: (e) => { const b = e.currentTarget; onglet = o.id; [...onglets.children].forEach((x) => x.setAttribute('aria-selected', String(x === b))); onglets.scrollTo({ left: b.offsetLeft - (onglets.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); jouer('clic'); remplir(); } }, ico(icones[o.id] || o.id), h('span', {}, { p: 'Perso', main: 'Main' }[o.id] || o.nom))));
  montrer('atelier', h('div.haut', {}, qui, pastille('de', 'Au hasard', () => { fiche = hasard(); jouer('boing'); maj('salut'); remplir(true); if (onglet === 'p') corps.querySelector('[aria-checked=true]')?.scrollIntoView({ block: 'nearest' }); })), h('div.scene3d', {}, scene3d()), robes, h('div.meuble', {}, onglets, corps, h('div.valider', {}, bouton('Entrer en piste', () => { reveiller(); jouer('lever'); etape = 'attente-lien'; vue = null; cle = ''; attendreLien(); connecter(); }, { classe: 'grand', son: null }))));
  presenter(); remplir();
}
function attendreLien() { montrer('attente-lien', h('h1', {}, 'On frappe les trois coups…'), h('div.scene3d', {}, scene3d('salut')), h('p', {}, `Connexion à la partie ${code}`), h('div.attente-aide', { hidden: true }, h('p', {}, 'Pas de réponse. Vérifie le code affiché à l’écran et ta connexion.'), bouton('Changer de code', () => entree(), { classe: 'papier' }))); }

// ================= la partie =================
function entete(cache = 0) { return h('header', {}, h('b', {}, vue.nom), vue.phase !== 'salon' && h('span.score', {}, pluriel(vue.score - cache, 'point')), boutonSon({ musique: false })); }
function afficher() {
  const v = vue, k = `${v.phase}|${v.i}|${v.repondu ? 'r' : ''}`; if (k === cle) { if (v.phase === 'question') chrono(); return; } const avant = cle; cle = k;
  if (v.phase === 'question' && !v.repondu && avant.startsWith(`question|${v.i}|`) && etape === 'question') return; ({ salon, intro, question, resultat, classement: rang, podium })[v.phase]?.();
}
// ================= moods =================
// Une humeur, un doigt : des éléments apparaissent autour du personnage et il joue l'émotion, ici et sur le grand écran.
let repos = 0; const gestes = (e) => h('div.emotes', {}, e.map(([q, t]) => h('button.btn.papier', { type: 'button', onclick: () => { liaison?.envoyer({ t: 'emote', q }); vitrine.perso.faire(q); vibrer(10); } }, t)));
function moods(classe = '') {
  const e = h('div.moods', { role: 'group', 'aria-label': 'Montre ton mood', class: classe }, Object.entries(MOODS).map(([id, m]) => h('button.mood', { type: 'button', onclick: () => { if (Date.now() < repos) return; repos = Date.now() + 2500; e.classList.add('repos'); setTimeout(() => e.classList.remove('repos'), 2500); liaison?.envoyer({ t: 'mood', q: id }); vitrine.perso.mood(id); vibrer(14); } }, h('img', { src: `img/moods/${id}.webp`, alt: '', loading: 'lazy', decoding: 'async', onerror: (x) => x.target.remove() }), h('span', {}, m.nom)))); return e;
}
const TIC = ['tic', 'Mon tic'], BIS = ['bis', 'Mon numéro'], SALUT = ['salut', 'Saluer'];
function salon() {
  fini = false; montrer('salon', entete(), h('h1', {}, 'Tu es en piste !'), h('p.si-mood', {}, 'Choisis un mood : ton personnage le joue sur le grand écran.'), h('div.scene3d', {}, scene3d('salut')), gestes([TIC, BIS, SALUT]), moods('deux'), bouton('Changer de tenue', () => atelier(), { icone: 'habit', classe: 'discret clair' }));
}
function intro() { choisi = []; vibrer(20); montrer('intro', entete(), h('p.num', {}, `Question ${vue.i + 1} sur ${vue.n}`), h('h1', {}, typo(vue.texte)), h('div.scene3d', {}, scene3d('tic', 'pense')), h('p', {}, h('b', {}, TYPES[vue.type]), vue.x === 2 && ' Points doublés !')); }
let finA = 0; function chrono() { finA = Date.now() + vue.reste * 1000; app.classList.toggle('pause', !!vue.pause); app.classList.toggle('extrait', !!vue.extrait); }
setInterval(() => { const e = $('.minuteur i'); if (!e || !vue || vue.phase !== 'question' || vue.pause) return; const r = Math.max(0, (finA - Date.now()) / 1000); e.style.transform = `scaleX(${Math.min(1, r / vue.duree)})`; e.parentElement.classList.toggle('presse', r < 5); }, 100);
function question() {
  chrono(); if (vue.repondu) return attente(); choisi = []; const v = vue, plusieurs = v.type === 'multi' || v.type === 'ordre', ok = plusieurs && bouton('Valider', () => envoyer(), { classe: 'grand', icone: 'coche', son: null }); if (ok) ok.disabled = true;
  const reps = v.choix.map((t, i) => { const r = REPONSES[i], marque = h('span.marque'); const b = h('button.rep', { type: 'button', style: { '--c': r.c, '--e': r.encre }, 'aria-pressed': plusieurs ? 'false' : null, onclick: () => { vibrer(15); if (!plusieurs) { choisi = [i]; envoyer(); return; } jouer('choix'); choisi = choisi.includes(i) ? choisi.filter((x) => x !== i) : [...choisi, i]; maj(); } }, h('span.rep-i', { html: icone(r.icone) }), h('b.rep-l', {}, r.l), h('span.rep-t', {}, typo(t)), marque); return b; });
  const maj = () => { reps.forEach((b, i) => { const k = choisi.indexOf(i); b.setAttribute('aria-pressed', String(k >= 0)); $('.marque', b).replaceChildren(k < 0 ? '' : v.type === 'ordre' ? String(k + 1) : ico('coche')); }); ok.disabled = v.type === 'ordre' ? choisi.length !== v.choix.length : !choisi.length; };
  montrer('question', h('div.minuteur', { 'aria-hidden': 'true' }, h('i')), h('h1', {}, typo(v.texte)), h('p.consigne', {}, v.type === 'ordre' ? 'Touche les réponses dans le bon ordre' : TYPES[v.type]), h('div.reps', { 'data-n': reps.length }, reps), h('div.regarde', {}, ico('film'), h('b', {}, 'Regarde l’extrait'), h('p', {}, 'Tu pourras répondre juste après.')), ok); chrono();
}
function envoyer() { if (!choisi.length || !vue || vue.phase !== 'question' || vue.repondu) return; const r = [...choisi], i = vue.i; jouer('choix'); vibrer(30); vue = { ...vue, repondu: r }; cle = `question|${i}|r`; attente(); let n = 0; const dire = () => { if (vue?.phase !== 'question' || vue.i !== i || n++ > 4) return; liaison?.envoyer({ t: 'rep', r }); setTimeout(dire, 1200); }; dire(); }
function attente() { montrer('attente', entete(), h('h1', {}, 'Réponse envoyée'), h('div.scene3d', {}, scene3d(null, 'repondu')), h('div.mes-reps', {}, vue.repondu.map((i) => h('span', { style: { '--c': REPONSES[i].c, '--e': REPONSES[i].encre } }, h('i', { html: icone(REPONSES[i].icone) }), REPONSES[i].l))), h('p', {}, 'Suspense. Le verdict tombe sur le grand écran.'), moods()); }
function resultat() {
  const v = vue, bien = v.part === 1, moitie = v.part > 0 && v.part < 1, sond = v.part === null;
  // Le grand écran garde le suspense : le GSM attend l'ouverture des trappes
  montrer('suspense', entete(v.gain), h('h1', {}, sond ? 'Merci pour ton avis' : 'Verdict…'), h('div.scene3d', {}, scene3d(null, sond ? 'repos' : 'pense'))); const k = cle;
  setTimeout(() => {
    if (cle !== k || sond) return; const pts = h('b.gain', {}, '0'); vibrer(bien ? [20, 40, 60] : 90); jouer(bien ? 'bonne' : moitie ? 'choix' : 'perdu');
    montrer(`resultat ${bien ? 'juste' : moitie ? 'moitie' : 'rate'}`, entete(), h('h1', {}, bien ? 'Bien joué !' : moitie ? 'Presque !' : v.repondu ? 'Raté !' : 'Trop tard !'), h('div.scene3d', {}, scene3d(null, bien ? 'joie' : moitie ? 'repos' : 'peine')), h('p.gains', {}, '+', pts), bien && v.serie > 1 && h('p.serie', {}, ico('flamme'), `${v.serie} bonnes réponses de suite${v.bonus ? `, ${v.bonus} points en plus` : ''}`), !bien && h('p.solution', {}, h('span', {}, v.type === 'ordre' ? 'Le bon ordre' : v.bonnes.length > 1 ? 'Les bonnes réponses' : 'La bonne réponse'), v.type === 'ordre' ? h('ol', {}, v.bonnes.map((b) => h('li', {}, typo(b)))) : h('b', {}, typo(v.bonnes.join(' ; ')))), h('p.place', {}, `${v.rang === 1 ? '1er rang' : `${v.rang}e rang`} sur ${v.sur}`), moods()); compter(pts, 0, v.gain, 0.8); if (bien) confettis({ n: 70, y: 0.45 });
  }, 3300);
}
function rang() { const v = vue, d = v.avant ? v.avant - v.rang : 0; montrer('rang', entete(), h('h1', {}, v.rang === 1 ? 'Tu mènes la danse !' : d > 0 ? `Tu gagnes ${pluriel(d, 'place')} !` : 'Continue comme ça'), h('div.scene3d', {}, scene3d('bis', v.rang <= 3 ? 'joie' : 'repos')), h('p.grand-rang', {}, v.rang, h('small', {}, v.rang === 1 ? 'er' : 'e'), h('span', {}, `sur ${v.sur}`)), v.devant && h('p', {}, v.devant.ecart ? `Plus que ${pluriel(v.devant.ecart, 'point')} pour rattraper ${v.devant.nom}.` : `À égalité avec ${v.devant.nom}.`), moods()); }
function podium() {
  const v = vue, k = cle; montrer('suspense', entete(), h('h1', {}, 'Et sur le podium…'), h('div.scene3d', {}, scene3d(null, 'pense')));
  setTimeout(() => { if (cle !== k) return; jouer(v.rang <= 3 ? 'podium' : 'bravo'); if (v.rang <= 3) confettis({ n: 140, y: 0.6 }); montrer('podium', entete(), h('h1', {}, v.rang === 1 ? 'Tu as gagné !' : v.rang <= 3 ? 'Tu es sur le podium !' : 'Belle partie !'), h('div.scene3d', {}, scene3d(null, 'joie')), h('p.grand-rang', {}, v.rang, h('small', {}, v.rang === 1 ? 'er' : 'e'), h('span', {}, `sur ${v.sur}`)), h('p', {}, `${pluriel(v.bonnesN, 'bonne réponse', 'bonnes réponses')} sur ${v.notees}${v.meilleure > 1 ? `, dont ${v.meilleure} de suite` : ''}. ${pluriel(v.score, 'point')} au total.`), gestes([BIS, SALUT]), moods()); }, Math.min(3, v.sur) * 2100 + 1500);
}

let veille; const eveil = async () => { try { if (document.visibilityState === 'visible') veille = await navigator.wakeLock?.request('screen'); } catch { /* batterie faible */ } }; addEventListener('pointerdown', () => { reveiller(); eveil(); }, { once: true }); document.addEventListener('visibilitychange', () => veille && eveil());
window.gsm = { get vue() { return vue; }, get vitrine() { return vitrine; }, son };
if (params.has('direct') && code && nom) { scene3d(); attendreLien(); connecter(); } else entree();
// Dans le volet du grand écran, les raccourcis (Espace, F, G…) continuent de commander le jeu, même quand ce GSM a la main
if (params.get('reseau') === 'integre' && parent !== window) addEventListener('keydown', (e) => { if (e.target.closest?.('input, dialog') || e.ctrlKey || e.metaKey || e.altKey || (['Enter', ' '].includes(e.key) && e.target.closest?.('button, a'))) return; try { parent.dispatchEvent(new parent.KeyboardEvent('keydown', { key: e.key, code: e.code, cancelable: true })); } catch { /* page d'une autre adresse */ } });
