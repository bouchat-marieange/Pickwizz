// Inviter des amis à jouer chacun chez soi : un lien et un code à envoyer, puis ce que leurs écrans demandent pendant la partie.
import { enSobre, selon } from './style.js';
import { h, ico, bouton, feuillet } from './ui.js';
import { youtube } from './partie.js';
import { adresse, titreDe } from './fiches/rendu.js';
import { plein, blocNu } from './fiches/modele.js';

// ================= le message =================
export const message = (lien, code, court) => (enSobre() ? `Bonjour,\nVous êtes invité·e à une partie de quiz en ligne.\nOuvrez ce lien : ${lien}\nOu rendez-vous sur ${court} et saisissez le code ${code}.` : `Viens jouer avec moi sur Pickwizz !\nOuvre ce lien : ${lien}\nOu va sur ${court} et tape le code ${code}.`);
export const envois = (lien, code, court) => { const m = encodeURIComponent(message(lien, code, court)); return { whatsapp: `https://wa.me/?text=${m}`, courriel: `mailto:?subject=${encodeURIComponent(selon('Une partie de Pickwizz ?', 'Invitation à un quiz en ligne'))}&body=${m}`, sms: `sms:?&body=${m}` }; };
// Le bouton dit lui-même que c'est copié : un avis passerait derrière la fenêtre
async function copier(e, texte) { const b = e.currentTarget, s = b.querySelector('span:last-child'), avant = s.textContent; try { await navigator.clipboard.writeText(texte); } catch { const z = h('textarea', { style: { position: 'fixed', opacity: 0 } }); z.value = texte; b.closest('dialog').append(z); z.select(); document.execCommand('copy'); z.remove(); } s.textContent = 'Copié !'; b.classList.add('copie'); clearTimeout(b.m); b.m = setTimeout(() => { s.textContent = b.dit || avant; b.classList.remove('copie'); }, 2200); b.dit ||= avant; }
export function panneauInvitation({ lien, code, court, local = false }) {
  const E = envois(lien, code, court), m = message(lien, code, court), tel = matchMedia('(pointer: coarse)').matches, vers = (t, i, url, page) => h('a.btn.papier', { href: url, ...(page && { target: '_blank', rel: 'noopener' }) }, ico(i), h('span', {}, t));
  const partager = navigator.share && bouton('Partager…', () => navigator.share({ title: 'Pickwizz', text: m }).catch(() => {}), { icone: 'envoyer', classe: 'papier' });
  return feuillet(selon('Inviter des amis', 'Partager le lien'), [
    h('div.invite-code', {}, h('span', {}, 'Le code de la partie'), h('b.code', { 'aria-label': [...code].join(' ') }, code), bouton('Copier l’invitation', (e) => copier(e, m), { icone: 'dupliquer', classe: 'grand', son: null })),
    h('div.invite-envois', {}, vers('WhatsApp', 'bulle', E.whatsapp, true), vers('E-mail', 'lettre', E.courriel), tel && vers('SMS', 'gsm', E.sms), partager, bouton('Le lien seul', (e) => copier(e, lien), { icone: 'lien', classe: 'papier' })),
    h('ul.invite-aide', {}, h('li', {}, 'Le lien contient déjà le code : il suffit de l’ouvrir et de choisir un personnage ou un pion. Pas de compte, pas d’application.'), h('li', {}, 'Chez eux, les images, les extraits, les fiches et le classement s’affichent sur leur propre écran.'), h('li', {}, 'Garde cette page ouverte jusqu’au podium : c’est elle qui mène la partie. Pour t’entendre avec eux, lancez un appel à côté.')),
    local && h('p.aide', {}, 'Cette partie est en mode local : le lien ne marche que dans ce navigateur.')], { classe: 'invite' });
}

// ================= ce que les écrans lointains demandent =================
// Une image de cet ordinateur voyage dans le message, en plus petit ; une image en ligne n'envoie que son adresse.
const enLigne = (s) => /^https:/.test(s), petites = new Map(), MAXI = 260000;
async function reduire(src) {
  const i = new Image(); i.src = src; await i.decode(); const L = i.naturalWidth || 1200, H = i.naturalHeight || 750;
  for (const [cote, q] of [[1000, 0.8], [800, 0.7], [560, 0.6]]) { const k = Math.min(1, cote / Math.max(L, H)), c = h('canvas', { width: Math.max(1, Math.round(L * k)), height: Math.max(1, Math.round(H * k)) }), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); let d = c.toDataURL('image/webp', q); if (!d.startsWith('data:image/webp')) d = c.toDataURL('image/jpeg', q); if (d.length < MAXI) return d; } return '';
}
export function pourEux(s) { const a = adresse(s); if (enLigne(a)) return Promise.resolve(a); if (!petites.has(a)) { if (petites.size > 40) petites.clear(); petites.set(a, reduire(a).catch(() => '')); } return petites.get(a); }
// Un film de cet ordinateur est trop lourd pour voyager : celui qui accompagne le site publié s'ouvre par son adresse
const film = (v, ici) => { const a = adresse(v.src); return youtube(v.src) || enLigne(a) ? a : ici || a.startsWith('blob:') || a.startsWith('data:') ? '' : new URL(a, location.href).href; };
export async function repondre(p, m, { ici = false } = {}) {
  const q = p.q; if (!q || m.i !== p.i || p.phase === 'salon') return null; const r = { t: 'montre', i: m.i, quoi: m.quoi };
  if (m.quoi === 'ill' && ['intro', 'question'].includes(p.phase)) { if (q.image) return { ...r, src: await pourEux(q.image), ...(q.caches?.length && !q.reserve && { caches: q.caches }) }; if (!q.video) return null; const src = film(q.video, ici); return { ...r, src, debut: q.video.debut, fin: q.video.fin, ...(q.video.rideau && { rideau: true }), ...(q.video.muet && { muet: true }), ...(!src && { reste: true }) }; }
  if (m.quoi !== 'fiche' || p.phase !== 'fiche') return null;
  const blocs = await Promise.all(plein(q.fiche?.courte).map(async (b) => { const n = blocNu(b); if (b.image) return { ...n, image: await pourEux(b.image) }; if (b.video) { const src = film(b.video, ici); return { ...n, video: { ...b.video, src }, ...(!src && { reste: true }) }; } return n; })); return { ...r, titre: titreDe(q, p.i), blocs };
}
