// Images et extraits vidéo des questions : le lecteur du grand écran, la réserve de cet ordinateur et le panneau pour les choisir.
import { h, ico, bouton, pastille, feuillet, avis, typo, pluriel, calme } from './ui.js';
import { son, surReglage } from './son.js';
import { youtube, estVideo, estSon, secondes } from './partie.js';
import { mediasDe, media, blocNu, nouvelleCle } from './fiches/modele.js';

const lien = (s) => (/^(https?:|data:|blob:)/.test(s) ? s : `quiz/images/${encodeURIComponent(s)}`);

// ================= lecteurs =================
// Tous parlent la même langue : { el, ratio, lire(), pause(), rejouer(), arreter(), fermer() }. surRatio donne la vraie forme de l'image, une fois connue.
export function image(src, { surRatio, surRate }) {
  const el = h('img', { src: lien(src), alt: '', draggable: 'false', onload: () => surRatio(el.naturalWidth / el.naturalHeight || 1.5), onerror: () => surRate('Cette image est introuvable.') }); return { el, ratio: 1.6, fermer() {} };
}
export function video(v, o) { return youtube(v.src) ? lecteurYoutube(v, o) : v.son ? lecteurSon(v, o) : lecteurFichier(v, o); }
// Un extrait à écouter : le même lecteur, caché derrière un tourne-disque vu de haut. Le bras se lève, vient au-dessus du premier sillon et se pose : c'est là que le son part et que le disque tourne, logo compris.
// Pendant l'écoute, le bras avance vers le centre ; il dit où on en est. Tout est dessiné dans un cadre de 600 sur 400.
const SOCLE = `<svg viewBox="0 0 600 400" aria-hidden="true"><defs><linearGradient id="pl-b" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#F2566A"/><stop offset="1" stop-color="#C8283F"/></linearGradient><radialGradient id="pl-p" cx=".5" cy=".4" r=".6"><stop offset=".6" stop-color="#FFF4E0"/><stop offset="1" stop-color="#DCC49A"/></radialGradient></defs><rect width="600" height="400" fill="url(#pl-b)"/><rect x="9" y="9" width="582" height="382" rx="20" fill="none" stroke="#FFF4E0" stroke-opacity=".5" stroke-width="3"/><ellipse cx="203" cy="211" rx="180" ry="178" fill="#5E0E1E" opacity=".4"/><circle cx="200" cy="200" r="178" fill="url(#pl-p)"/><circle cx="200" cy="200" r="171.5" fill="none" stroke="#22223B" stroke-width="5" stroke-dasharray="5 9.96"/><circle cx="470" cy="86" r="43" fill="#5E0E1E" opacity=".35"/><circle cx="470" cy="80" r="42" fill="#A81B33"/><circle cx="470" cy="80" r="35" fill="#FFF4E0"/><circle cx="470" cy="80" r="26" fill="#E6D1A8"/><rect x="438" y="290" width="26" height="13" rx="6.5" fill="#A81B33"/><path d="M441 296v-9a10 10 0 0 1 20 0v9" fill="none" stroke="#FFF4E0" stroke-width="5" stroke-linecap="round"/><g fill="#22223B"><rect x="492" y="228" width="92" height="66" rx="12"/><circle cx="556" cy="76" r="23"/></g><circle cx="556" cy="74" r="19" fill="#FFC233"/><path d="M556 74V60" stroke="#22223B" stroke-width="5" stroke-linecap="round"/></svg>`;
const BRAS = `<svg viewBox="-60 -60 120 370" aria-hidden="true"><rect x="-14" y="-52" width="28" height="30" rx="7" fill="#22223B"/><rect x="-14" y="-43" width="28" height="5" fill="#5B5F86"/><path d="M0 -24V214q0 22 -8 38" fill="none" stroke="#22223B" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M0 -24V214q0 22 -8 38" fill="none" stroke="#E9EDF7" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M-1.6 -20V212" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle r="17" fill="#22223B"/><circle r="12" fill="#C9CFE2"/><circle r="4.5" fill="#22223B"/><g transform="translate(-7 250) rotate(18)"><rect x="-13" y="-4" width="26" height="47" rx="6" fill="#22223B"/><rect x="-9" y="0" width="18" height="33" rx="3.5" fill="#FFC233"/><path d="M12 6h13" stroke="#22223B" stroke-width="5" stroke-linecap="round"/></g></svg>`;
const DEBUT = 31.5, FIN = 44.5, POSER = 1250; // l'angle du bras sur le premier et le dernier sillon, et le temps qu'il lui faut pour arriver
function lecteurSon(v, o) {
  const l = lecteurFichier(v, { ...o, surRatio: () => {} }), disque = h('div.vinyle', {}, h('img', { src: 'img/logo.svg', alt: '' })), bras = h('div.bras', { html: BRAS }); let pose = 0, elan = 0, dernier = null;
  const el = h('div.ecoute', {}, h('div.platine', {}, h('div.socle', { html: SOCLE }), h('div.galette', {}, disque), h('p', {}, 'Ouvre grand tes oreilles'), h('div.ondes', { 'aria-hidden': 'true' }, Array.from({ length: 9 }, (_, i) => h('i', { style: { '--i': i } }))), bras), l.el);
  // le disque prend sa vitesse et la perd doucement, comme un vrai
  const tour = disque.animate([{ rotate: '0deg' }, { rotate: '360deg' }], { duration: 3200, iterations: Infinity }); tour.pause(); tour.currentTime = 0;
  const tourner = (oui) => { cancelAnimationFrame(dernier); if (oui) tour.play(); const t0 = performance.now(), de = elan, a = oui ? (calme() ? 0.4 : 1) : 0, pas = (t) => { const k = Math.min(1, (t - t0) / 700); elan = de + (a - de) * k; if (elan > 0.01) tour.playbackRate = elan; if (k < 1) dernier = requestAnimationFrame(pas); else if (!oui) tour.pause(); }; dernier = requestAnimationFrame(pas); };
  const place = () => { const a = v.debut || 0, b = v.fin || l.el.duration; return Number.isFinite(b) && b > a ? Math.min(1, Math.max(0, (l.el.currentTime - a) / (b - a))) : 0; }, viser = () => { bras.style.setProperty('--a', `${DEBUT + (FIN - DEBUT) * place()}deg`); };
  const etat = () => { const oui = !l.el.paused; if (el.classList.contains('joue') === oui) return; el.classList.toggle('joue', oui); if (oui) el.classList.add('sorti', 'pose'); else el.classList.remove('pose'); tourner(oui); };
  ['play', 'playing', 'pause', 'ended'].forEach((e) => l.el.addEventListener(e, etat)); l.el.addEventListener('timeupdate', () => { if (!l.el.paused) viser(); });
  const lacher = () => { clearTimeout(pose); pose = 0; }, ranger = () => { lacher(); el.classList.remove('pose', 'sorti'); };
  // Le bras d'abord, le son ensuite. S'il est déjà au-dessus du disque (après une pause), il n'a plus qu'à descendre.
  const lancer = (f) => { if (pose) return; const la = el.classList.contains('sorti'); viser(); el.classList.add('sorti'); const bas = calme() ? 0 : la ? 60 : POSER - 330; pose = setTimeout(() => { el.classList.add('pose'); pose = setTimeout(() => { pose = 0; f(); }, calme() ? 0 : 330); }, bas); };
  return { ...l, el, ratio: 1.5, lire: () => { if (l.el.paused) lancer(l.lire); }, pause: () => { if (pose) { lacher(); el.classList.remove('pose'); } else if (l.el.paused) lancer(l.lire); else l.pause(); }, rejouer: () => { l.arreter(); lacher(); l.el.currentTime = v.debut || 0; el.classList.remove('pose'); lancer(l.rejouer); }, arreter: () => { l.arreter(); ranger(); }, fermer: () => { lacher(); cancelAnimationFrame(dernier); tour.cancel(); l.fermer(); } };
}
// L'illustration de la question suivante se charge pendant la réponse et le classement, déjà calée au bon passage : la classe n'attend pas devant un écran noir
let avance = null;
export function prevoir(q) {
  const v = q?.video; if (avance && avance.v === v) return; if (avance) { avance.el.removeAttribute('src'); avance.el.load(); avance = null; } if (q?.image) new Image().src = lien(q.image); if (!v || youtube(v.src)) return;
  const el = h('video', { src: lien(v.src), playsinline: true, preload: 'auto' }); el.addEventListener('loadedmetadata', () => { if (v.debut) el.currentTime = v.debut; }); veiller(el); avance = { v, el };
}
// Il arrive que le navigateur attende pour rien au milieu d'un long film : après 3 secondes sans rien recevoir, on redemande. Un film de Wikimedia existe en plusieurs tailles, la deuxième relance prend la plus légère.
function veiller(el) {
  let n = 0; el.addEventListener('stalled', () => { if (el.readyState >= 3 || ++n > 5) return; const leger = el.src.replace(/\.(480|360)p\.vp9\.webm$/, '.240p.vp9.webm'), joue = !el.paused; if (n > 1 && leger !== el.src) el.src = leger; else el.load(); if (joue) el.play().catch(() => {}); });
}
function lecteurFichier(v, { surRatio, surRate, surFin, surGeste }) {
  const pret = avance?.v === v ? avance.el : null; if (pret) avance = null; if (pret?.readyState) queueMicrotask(() => pret.videoWidth && surRatio(pret.videoWidth / pret.videoHeight)); if (pret?.error) queueMicrotask(() => surRate('Cet extrait est illisible : le format MP4 passe partout.'));
  let actif = false; const el = pret || h('video', { src: lien(v.src), playsinline: true, preload: 'auto' }); if (!pret) veiller(el); const finir = () => { if (actif) { actif = false; surFin(); } }, muet = () => { el.muted = son.muet; };
  el.addEventListener('loadedmetadata', () => { if (el.videoWidth) surRatio(el.videoWidth / el.videoHeight); if (v.debut && el.currentTime < v.debut) el.currentTime = v.debut; });
  el.addEventListener('timeupdate', () => { if (actif && v.fin && el.currentTime >= v.fin) { el.pause(); finir(); } }); el.addEventListener('ended', finir); el.addEventListener('error', () => { if (el.getAttribute('src')) surRate('Cet extrait est illisible : le format MP4 passe partout.'); });
  for (const [e, oui] of [['waiting', true], ['playing', false], ['pause', false]]) el.addEventListener(e, () => el.closest('.media')?.classList.toggle('charge', oui && actif)); // réseau lent : on le dit
  muet(); const libre = surReglage(muet), lire = () => { actif = true; el.play().catch((e) => { if (e.name === 'NotAllowedError') surGeste(); }); };
  return { el, ratio: 16 / 9, lire, pause: () => (el.paused ? lire() : el.pause()), rejouer: () => { el.currentTime = v.debut || 0; lire(); }, arreter: () => { actif = false; el.pause(); }, fermer: () => { actif = false; libre(); el.pause(); el.removeAttribute('src'); el.load(); } };
}
// YouTube : le cadre officiel, sans cookies avant la lecture, commandé par messages
function lecteurYoutube(v, { surRate, surFin, surGeste }) {
  const HOTE = 'https://www.youtube-nocookie.com', q = new URLSearchParams({ autoplay: 1, enablejsapi: 1, controls: 0, rel: 0, playsinline: 1, iv_load_policy: 3, origin: location.origin }); if (v.debut) q.set('start', Math.floor(v.debut));
  let actif = true, vu = false, joue = false; const finir = () => { if (actif) { actif = false; surFin(); } }, dire = (m) => el.contentWindow?.postMessage(JSON.stringify(m), HOTE), ordre = (func, ...args) => dire({ event: 'command', func, args });
  const el = h('iframe', { src: `${HOTE}/embed/${youtube(v.src)}?${q}`, allow: 'autoplay; encrypted-media; fullscreen', referrerpolicy: 'strict-origin-when-cross-origin', title: 'Extrait vidéo', onload: () => { dire({ event: 'listening', id: 1, channel: 'widget' }); ordre(son.muet ? 'mute' : 'unMute'); } });
  const ecouter = (e) => {
    if (e.source !== el.contentWindow || e.origin !== HOTE) return; let m; try { m = JSON.parse(e.data); } catch { return; } const etat = m.event === 'onStateChange' ? m.info : m.info?.playerState, t = m.info?.currentTime;
    if (m.event === 'onError') return surRate('YouTube refuse de lire cette vidéo ici.'); if (typeof etat === 'number') { joue = etat === 1; if (joue) vu = true; if (etat === 0 && vu) finir(); } if (actif && vu && v.fin && t >= v.fin) { ordre('pauseVideo'); finir(); }
  };
  addEventListener('message', ecouter); const attente = setTimeout(() => { if (!vu && actif) surGeste(); }, 6000);
  return { el, ratio: 16 / 9, lire: () => { actif = true; ordre('playVideo'); }, pause: () => ordre(joue ? 'pauseVideo' : 'playVideo'), rejouer: () => { actif = true; vu = false; ordre('seekTo', v.debut || 0, true); ordre('playVideo'); }, arreter: () => { actif = false; ordre('pauseVideo'); }, fermer: () => { actif = false; clearTimeout(attente); removeEventListener('message', ecouter); el.remove(); } };
}

// ================= la réserve =================
// Les fichiers choisis restent dans ce navigateur, sur cet ordinateur : rien ne part en ligne.
let ouverture; const base = () => (ouverture ||= new Promise((r, j) => { const d = indexedDB.open('kwizz-illustrations', 1); d.onupgradeneeded = () => d.result.createObjectStore('m'); d.onsuccess = () => r(d.result); d.onerror = () => { ouverture = null; j(d.error); }; }));
const agir = async (mode, f) => { const b = await base(); return new Promise((r, j) => { const t = b.transaction('m', mode), q = f(t.objectStore('m')); t.oncomplete = () => r(q.result); t.onerror = t.onabort = () => j(t.error); }); };
// Une question écrite ici a sa propre clé : son illustration la suit même si le texte change
const cle = (quiz, q) => (q.k ? `${quiz.id}|#${q.k}` : `${quiz.id}|${q.texte.slice(0, 160)}`);
export const tiroir = { lire: (k) => agir('readonly', (m) => m.get(k)), poser: (k, v) => agir('readwrite', (m) => m.put(v, k)), oter: (k) => agir('readwrite', (m) => m.delete(k)), tout: (debut) => agir('readonly', (m) => m.getAll(IDBKeyRange.bound(debut, `${debut}\uffff`))) };
function poser(q, r) {
  q.origine ||= { image: q.image, video: q.video }; if (q.adresse) { URL.revokeObjectURL(q.adresse); q.adresse = null; } q.reserve = r || null;
  if (!r) return Object.assign(q, q.origine); const src = r.fichier ? (q.adresse = URL.createObjectURL(r.fichier)) : r.src;
  if (r.genre === 'video') Object.assign(q, { image: null, video: { src, debut: r.debut || 0, fin: r.fin || 0, ...((r.son || estSon(src)) && { son: true }) } }); else Object.assign(q, { image: src || null, video: null });
}
// À l'ouverture d'un questionnaire, chaque question retrouve l'illustration choisie sur cet ordinateur
export async function illustrer(quiz) { try { for (const q of [...quiz.questions, ...mediasDe(quiz)]) { const r = await agir('readonly', (m) => m.get(cle(quiz, q))); if (r) poser(q, r); } } catch { /* navigation privée : seules les illustrations du fichier restent */ } return quiz; }
export async function retenir(quiz, q, r) { poser(q, r); try { await agir('readwrite', (m) => (r ? m.put(r, cle(quiz, q)) : m.delete(cle(quiz, q)))); navigator.storage?.persist?.().catch(() => {}); } catch { avis('Pas assez de place pour retenir ce fichier : il ne servira que pour cette partie.', { icone: 'dossier', duree: 6 }); } }

// Une photo de téléphone est bien plus grande que l'écran : on la ramène à 1920 points
async function alleger(f) {
  if (!/^image\/(jpeg|png|webp|bmp|avif)$/.test(f.type)) return f; const b = await createImageBitmap(f), k = Math.min(1, 1920 / Math.max(b.width, b.height)); if (k === 1 && f.size < 1.5e6) return f;
  const c = h('canvas', { width: Math.round(b.width * k), height: Math.round(b.height * k) }); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b.close(); return new Promise((r) => c.toBlob((x) => r(x || f), 'image/webp', 0.88));
}
const lisible = (f) => new Promise((r) => { const v = h('video', { preload: 'metadata', muted: true, src: URL.createObjectURL(f) }), fin = (x) => { URL.revokeObjectURL(v.src); r(x); }; v.onloadedmetadata = () => fin(v.duration || 1); v.onerror = () => fin(0); });
export async function recevoir(f) {
  if (f.type.startsWith('image/')) { try { return { genre: 'image', fichier: await alleger(f), nom: f.name }; } catch { avis('Cette image est illisible. Essaie en JPG ou en PNG.', { icone: 'image' }); return null; } }
  const d = /^(video|audio)\//.test(f.type) || estVideo(f.name) ? await lisible(f) : 0; if (!d) { avis('Ce fichier est illisible ici. Le format MP4 passe partout pour une vidéo, le MP3 pour un son.', { icone: 'film', duree: 6 }); return null; }
  if (d > 90) avis('Cet extrait est long. Indique le début et la fin du passage utile, la classe n’attendra pas.', { icone: 'film', duree: 7 }); return { genre: 'video', fichier: f, nom: f.name, ...((f.type.startsWith('audio/') || estSon(f.name)) && { son: true }) };
}

// ================= le panneau =================
const minute = (s) => (s ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}` : '');
function apercu(q) {
  if (q.video?.son) return ico('note'); if (q.video) { const id = youtube(q.video.src); return id ? h('img', { alt: '', src: `https://i.ytimg.com/vi/${id}/mqdefault.jpg` }) : h('video', { src: `${lien(q.video.src)}${q.video.debut ? `#t=${q.video.debut}` : ''}`, muted: true, preload: 'metadata', playsinline: true }); }
  return q.image ? h('img', { alt: '', src: lien(q.image) }) : ico('image');
}
// L'image ou l'extrait d'une question, avec de quoi le choisir, le remplacer ou l'enlever
export function blocIllustration(quiz, q, { titre = '', change, forme = 'div' } = {}) {
    const e = h(`${forme}.illustration`), fichier = h('input', { type: 'file', accept: 'image/*,video/*,audio/*', hidden: true, onchange: () => { const f = fichier.files[0]; fichier.value = ''; if (f) prendre(f); } });
    const prendre = async (f) => { e.classList.add('charge'); const r = await recevoir(f); if (r) await retenir(quiz, q, r); e.classList.remove('charge'); dessiner(); if (r) change?.(); };
    const garder = async (r) => { await retenir(quiz, q, r); dessiner(); change?.(); }, coller = () => {
      const champ = h('input.champ', { type: 'url', placeholder: 'https://… (YouTube, image, vidéo ou son)', 'aria-label': 'Adresse de l’image, de la vidéo ou du son' }), ok = () => { const u = champ.value.trim(); if (!/^https?:\/\/\S+$/.test(u)) return champ.focus(); garder(estVideo(u) ? { genre: 'video', src: u } : { genre: 'image', src: u }); };
      champ.addEventListener('keydown', (x) => { if (x.key === 'Enter') { x.preventDefault(); ok(); } }); e.querySelector('.il-actions').replaceChildren(champ, bouton('Ajouter', ok, { classe: 'papier' })); champ.focus();
    };
    const bornes = () => { const v = q.video, r = () => ({ ...(q.reserve || { genre: 'video', src: v.src }), debut: secondes(a.value), fin: secondes(b.value) }), c = (nom, val) => h('input.champ.court', { type: 'text', inputmode: 'numeric', value: minute(val), placeholder: '0:00', 'aria-label': nom, onchange: () => garder(r()) }), a = c('Début de l’extrait', v.debut), b = c('Fin de l’extrait', v.fin); return h('p.bornes', {}, 'De ', a, ' à ', b, h('small', {}, 'laisse vide pour tout montrer')); };
    const dessiner = () => {
      const a = q.image || q.video, o = q.origine && (q.origine.image || q.origine.video), d = q.origine ? o : a; e.replaceChildren(h('div.il-vue', { class: a ? '' : 'vide' }, apercu(q), q.video && !q.video.son && h('span.il-film', {}, ico('film'))), h('div.il-t', {}, titre && h('b', {}, titre), q.video && bornes(),
        h('div.il-actions', {}, bouton(a ? 'Changer' : 'Image, vidéo ou son', () => fichier.click(), { icone: 'dossier', classe: 'papier' }), bouton('Lien', coller, { icone: 'lien', classe: 'papier' }), a && bouton('Retirer', () => garder(d ? { genre: 'rien' } : null), { classe: 'discret' }), o && q.reserve && bouton('Remettre celle d’origine', () => garder(null), { classe: 'discret' }))), fichier);
    };
    e.addEventListener('dragover', (x) => { x.preventDefault(); e.classList.add('survol'); }); e.addEventListener('dragleave', () => e.classList.remove('survol')); e.addEventListener('drop', (x) => { x.preventDefault(); e.classList.remove('survol'); const f = x.dataTransfer.files[0]; if (f) prendre(f); });
    dessiner(); return e;
}
export function panneauIllustrations(quiz) {
  feuillet('Illustrations', [h('p', {}, 'L’image s’affiche en grand, avec les réponses juste en dessous. Pour une vidéo ou un son, la musique s’efface et le chrono attend la fin de l’extrait. Tu peux aussi glisser un fichier sur une question.'), h('ol.illustrations', {}, quiz.questions.map((q, i) => blocIllustration(quiz, q, { titre: `${i + 1}. ${typo(q.texte)}`, forme: 'li' }))),
    h('p.aide', {}, 'Tes fichiers restent dans ce navigateur, sur cet ordinateur. Pour les emporter ailleurs, enregistre le questionnaire complet, puis ouvre-le avec « Ouvrir un fichier ».'), h('div.rang', {}, bouton('Enregistrer le questionnaire complet', () => emporter(quiz), { icone: 'telecharger', classe: 'papier' }))], { classe: 'large' });
}
// Une fiche dupliquée a ses propres fichiers : nouvelles clés, et la réserve suit
const jumeaux = async (quiz, l) => { const r = []; for (const b of l || []) { const n = blocNu(b); if (media(b)) { n.k = nouvelleCle(); if (b.reserve) await retenir(quiz, n, b.reserve); } r.push(n); } return r; };
export const jumelle = async (quiz, f) => (f ? { titre: f.titre || '', courte: await jumeaux(quiz, f.courte), longue: await jumeaux(quiz, f.longue) } : undefined);
const enTexte = (f) => new Promise((r, j) => { const l = new FileReader(); l.onload = () => r(l.result); l.onerror = () => j(l.error); l.readAsDataURL(f); });
// Un bloc de fiche part avec son fichier, comme l'illustration d'une question
const valise = async (b) => { const x = blocNu(b); if (!media(b)) return x; const s = b.reserve?.fichier ? await enTexte(b.reserve.fichier) : b.video?.src || b.image, { t, legende, alt } = x; return s ? { t, ...(b.video ? { video: { ...b.video, src: s } } : { image: s }), ...(legende && { legende }), ...(alt && { alt }) } : null; };
const valises = async (l) => { const r = []; for (const b of l || []) { const x = await valise(b); if (x) r.push(x); } return r; };
export async function emporter(quiz) {
  try {
    const questions = []; for (const q of quiz.questions) {
      const s = q.reserve?.fichier ? await enTexte(q.reserve.fichier) : q.video?.src || q.image, x = { type: q.type, texte: q.texte, choix: q.choix, bonnes: q.bonnes, duree: q.duree, x: q.x, ...(q.info && { info: q.info }), ...(q.credit && !q.reserve && { credit: q.credit }), ...(q.fiche && { fiche: { ...(q.fiche.titre && { titre: q.fiche.titre }), courte: await valises(q.fiche.courte), longue: await valises(q.fiche.longue) } }) };
      questions.push(!s ? x : q.video ? { ...x, video: { src: s, ...(q.video.debut && { debut: q.video.debut }), ...(q.video.fin && { fin: q.video.fin }), ...(q.video.son && { son: true }) } } : { ...x, image: s });
    }
    const fiches = []; for (const f of quiz.fiches || []) fiches.push({ titre: f.titre, longue: await valises(f.longue) });
    const b = new Blob([JSON.stringify({ id: quiz.id, titre: quiz.titre, sujet: quiz.sujet, ...(quiz.decor && { decor: quiz.decor }), packs: quiz.packs, ...(Object.keys(quiz.parmi || {}).length && { parmi: quiz.parmi }), verrous: quiz.verrous, deblocage: quiz.deblocage, gagnants: quiz.gagnants, questions, ...(fiches.length && { fiches }) }, null, 1)], { type: 'application/json' }), a = h('a', { href: URL.createObjectURL(b), download: `${quiz.titre.replace(/[\\/:*?"<>|]/g, ' ').trim() || 'Questionnaire'}.json` }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 8000);
    avis(`${pluriel(questions.filter((x) => x.image || x.video).length, 'illustration')} dans le fichier enregistré`, { icone: 'telecharger' });
  } catch { avis('Le fichier est trop lourd pour être enregistré d’un seul bloc. Raccourcis ou allège les vidéos.', { icone: 'dossier', duree: 6 }); }
}
