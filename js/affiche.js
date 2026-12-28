// L'affiche d'un quiz, comme on en colle à l'entrée d'un cirque : son décor, sa vedette, sa difficulté, son public.
// La bibliothèque, l'aperçu et la création montrent la même ; pendant la création, elle se compose sous les yeux.
import { h, ico, bouton, pastille, calme, pluriel, typo } from './ui.js';
import { jouer } from './son.js';
import { THEMES, NIVEAUX, AGES, theme, publicDe, dureeDe, tempsInfos, tempsFiches, enPhrase } from './identite.js';
import { enSobre, PACKS_SOBRES } from './style.js';
import { lieux, DEPART } from './version.js';
import { DE_BASE, famille, pack } from './packs/charger.js';

export const etoiles = (n) => h('span.etoiles', { role: 'img', 'aria-label': n ? `Difficulté : ${NIVEAUX[n].nom}, ${pluriel(n, 'étoile')} sur 5` : 'Difficulté à préciser' }, [1, 2, 3, 4, 5].map((k) => h('i', { class: k <= n ? 'oui' : '' }, ico('etoile'))));
// Une affiche ne montre rien de l'autre version : en Corporate, un lieu sobre et un pion ; en Fun, jamais de pion. Un quiz garde toujours les mêmes, et c'est dans ce lieu-là qu'il se joue
const tirer = (q, L) => L[[...`${q.id || q.titre || ''}`].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7) % L.length], idsDe = (packs) => packs.flatMap((k) => pack(k).ids);
export const lieuAffiche = (q, L = lieux()) => [q.vue, q.decor, theme(q.theme)?.decor].find((x) => L.includes(x)) || (L.includes(DEPART.corporate) ? tirer(q, L) : DEPART.gamification);
export const vedetteAffiche = (q) => { const f = q.vedette; if (!f || PACKS_SOBRES.includes(famille(f.p)) === enSobre()) return f; return { p: tirer(q, idsDe(enSobre() ? PACKS_SOBRES : DE_BASE)), ...(f.pose?.place && { pose: { place: f.pose.place } }) }; };
// portraitDe(fiche) : l'image de la vedette, que le grand écran sait fabriquer
export function affiche(q, portraitDe) {
  const t = theme(q.theme), lieu = lieuAffiche(q), f = vedetteAffiche(q);
  return h('span.aff', { style: { '--c': t?.c || '#5B5670' } }, h('span.aff-vue', {}, h('img.aff-lieu', { src: `img/decors/${lieu}.webp`, alt: '', decoding: 'async', onerror: (e) => e.target.remove() }), f && h('span.aff-perso', { class: f.pose?.place || '' }, portraitDe(f))),
    h('span.aff-theme', {}, t ? ico(t.i) : null, h('span', {}, t ? t.nom : 'Thème à préciser')),
    h('span.aff-corps', {}, h('b.aff-titre', {}, typo(q.titre || 'Ton titre ici')), h('span.aff-sujet', {}, typo(q.sujet || '')), h('span.aff-bas', {}, q.niveau || q.ages?.length ? [q.niveau ? etoiles(q.niveau) : h('span', {}, 'Difficulté à préciser'), h('span', {}, publicDe(q.ages) || 'Public à préciser')] : h('span', {}, 'Fiche à compléter')), q.n ? h('span.aff-n', {}, q.manque ? 'À compléter' : `${pluriel(q.n, 'question')}, ${dureeDe(q)} min`) : null));
}

// ================= la fiche d'identité, en deux écrans =================
// z est complété sur place. nouveau : le décor du thème devient celui du quiz. Rend vrai si la fiche est complète, faux si on renonce.
export function ficheQuiz(z, { montrer, portraitDe, nouveau = false, fin = 'Écrire les questions' }) {
  return new Promise((rendre) => {
    const avant = { titre: z.titre, sujet: z.sujet, theme: z.theme, niveau: z.niveau, ages: z.ages, decor: z.decor, vedette: z.vedette }; let pas = 0; z.ages = [...(z.ages || [])];
    const corps = h('div.id-corps'), pose = h('div.id-affiche', { 'aria-hidden': 'true' }), manque = h('p.id-manque', { role: 'alert' }), etape = h('p.id-etape'), suite = bouton('', () => avancer(), { classe: 'grand', son: null }), retour = bouton('', () => reculer(), { classe: 'papier' });
    const coller = (saut = true) => { const n = z.questions?.length || 0, seule = n === 1 && !z.questions[0].texte?.trim(), a = affiche({ ...z, n: seule ? 0 : n, duree: (z.questions || []).reduce((s, q) => s + q.duree, 0), infos: tempsInfos(z.questions || []), ...tempsFiches(z.questions || []) }, portraitDe); pose.replaceChildren(a); if (saut && !calme()) a.animate([{ transform: 'rotate(-2.4deg) scale(.95)' }, { transform: 'rotate(1.2deg)' }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' }); };
    const champ = (nom, k, max, attrs) => { const c = h('input.champ', { type: 'text', maxlength: max, autocomplete: 'off', ...attrs, oninput: () => { z[k] = c.value; manque.textContent = ''; coller(false); } }); c.value = z[k] || ''; return h('label.id-champ', {}, h('span', {}, nom), c); };
    const PAS = [
      { titre: 'De quoi parle ton quiz ?', manque: () => [!z.titre?.trim() && 'donne-lui un titre', !z.theme && 'choisis un thème'].filter(Boolean), contenu: () => [champ('Titre', 'titre', 80, { class: 'id-titre', placeholder: 'Par exemple : Les capitales piégées' }), champ('Sujet ou classe, facultatif', 'sujet', 140, { placeholder: 'En une phrase, ce qu’on va y trouver' }),
        h('h2.id-question', {}, 'Son thème'), h('div.id-themes', { role: 'radiogroup', 'aria-label': 'Thème' }, THEMES.map((t) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(z.theme === t.id), style: { '--c': t.c }, onclick: (e) => { jouer('pop'); z.theme = t.id; if (nouveau) z.decor = t.decor; manque.textContent = ''; [...e.currentTarget.parentElement.children].forEach((b) => b.setAttribute('aria-checked', String(b === e.currentTarget))); coller(); } }, ico(t.i), h('span', {}, t.nom))))] },
      { titre: 'Pour qui est-il fait ?', manque: () => [!z.ages.length && 'choisis au moins un âge', !z.niveau && 'donne sa difficulté'].filter(Boolean), contenu: () => {
        const nom = h('b'), aide = h('span'), dire = (n) => { nom.textContent = n ? NIVEAUX[n].nom : 'Touche une étoile'; aide.textContent = n ? NIVEAUX[n].aide : 'Une pour facile, cinq pour les plus téméraires.'; [...rang.children].forEach((b, i) => b.classList.toggle('oui', i < n)); };
        const rang = h('div.id-etoiles', { role: 'radiogroup', 'aria-label': 'Difficulté' }, NIVEAUX.slice(1).map((x, i) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(z.niveau === i + 1), 'aria-label': `${pluriel(i + 1, 'étoile')} : ${x.nom}`, onpointerenter: () => dire(i + 1), onpointerleave: () => dire(z.niveau), onclick: () => { jouer('pop'); z.niveau = i + 1; manque.textContent = ''; [...rang.children].forEach((b, k) => b.setAttribute('aria-checked', String(k === i))); dire(z.niveau); coller(); } }, ico('etoile')))); dire(z.niveau);
        const ages = h('div.id-ages', { role: 'group', 'aria-label': 'Âge du public' }), peindre = () => ages.replaceChildren(...AGES.map((a) => h('button', { type: 'button', role: 'checkbox', 'aria-checked': String(z.ages.includes(a.v)), onclick: () => changer(z.ages.includes(a.v) ? z.ages.filter((v) => v !== a.v) : [...z.ages, a.v].sort((x, y) => x - y), a.v) }, h('i', {}, ico('coche')), a.t)), h('button.tous', { type: 'button', role: 'checkbox', 'aria-checked': String(z.ages.length === AGES.length), onclick: () => changer(z.ages.length === AGES.length ? [] : AGES.map((a) => a.v), 'tous') }, h('i', {}, ico('coche')), 'Tout public'));
        const changer = (l, v) => { jouer('pop'); z.ages = l; manque.textContent = ''; peindre(); (v === 'tous' ? ages.lastChild : ages.children[AGES.findIndex((a) => a.v === v)]).focus({ preventScroll: true }); coller(); }; peindre();
        return [h('h2.id-question', {}, 'L’âge du public', h('small', {}, 'Un ou plusieurs choix')), ages, h('h2.id-question', {}, 'La difficulté'), rang, h('p.id-niveau', { 'aria-live': 'polite' }, nom, aide)]; } }];
    function dessiner() { const p = PAS[pas]; manque.textContent = ''; etape.textContent = `Étape ${pas + 1} sur ${PAS.length}`; retour.lastChild.textContent = pas ? 'Étape précédente' : nouveau ? 'Annuler' : 'Retour'; suite.lastChild.textContent = pas < PAS.length - 1 ? 'Continuer' : fin; corps.replaceChildren(h('h1', {}, p.titre), ...p.contenu()); corps.scrollTop = 0; if (!pas && !z.titre) corps.querySelector('input').focus({ preventScroll: true }); }
    const finir = (oui) => { if (!oui) Object.assign(z, avant); rendre(oui); }, reculer = () => { if (!pas) return finir(false); pas--; dessiner(); };
    function avancer() { const m = PAS[pas].manque(); if (m.length) { jouer('couic'); const t = enPhrase(m); manque.textContent = `Pour continuer, ${t}.`; if (!pas && !z.titre?.trim()) corps.querySelector('input').focus(); return; } jouer('choix'); if (pas < PAS.length - 1) { pas++; dessiner(); } else finir(true); }
    corps.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); avancer(); } });
    const auHasard = bouton('Vedette aléatoire', async () => { auHasard.disabled = true; try { const { vedetteAuHasard } = await import('./vedette.js'); z.vedette = await vedetteAuHasard(z.vedette); coller(); } finally { auHasard.disabled = false; auHasard.focus({ preventScroll: true }); } }, { icone: 'de', classe: 'papier' });
    montrer('identite', h('div.id-ecran', {}, corps, h('aside.id-cote', {}, pose, h('div.id-vedette', {}, h('h2', {}, 'Sa vedette'), auHasard, bouton('Vedette personnalisée', async () => { const { atelierVedette } = await import('./vedette.js'); atelierVedette(vedetteAffiche(z), { montrer: (v, ou) => ou.replaceChildren(affiche({ ...z, vedette: v }, portraitDe).firstChild), garder: (v) => { z.vedette = v; coller(); } }); }, { icone: 'corps', classe: 'papier' }))), h('footer.id-pied', {}, retour, etape, manque, suite))); coller(false); dessiner();
  });
}
