// Petits outils d'interface partagés par le grand écran et le GSM (repris de « Ça gribouille ! »).
import { enSobre } from './style.js';
import { icone } from './icones.js';
import { jouer } from './son.js';

export const $ = (s, r = document) => r.querySelector(s);
export function h(tag, attrs, ...enfants) {
  const [nom, ...classes] = tag.split('.'), e = document.createElement(nom || 'div'); if (classes.length) e.className = classes.join(' ');
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'html') e.innerHTML = v; else if (k === 'style' && typeof v === 'object') for (const [p, x] of Object.entries(v)) e.style.setProperty(p, x);
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className += ` ${v}`; else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of enfants.flat(3)) if (c !== null && c !== undefined && c !== false) e.append(c);
  return e;
}
export const ico = (nom) => { const s = h('span.i'); s.innerHTML = icone(nom); return s; };
export function bouton(texte, action, { icone: i, classe = '', son = 'clic', titre, ...reste } = {}) { return h('button.btn', { type: 'button', class: classe, 'aria-label': texte ? null : titre, title: titre, ...reste, onclick: (e) => { if (son) jouer(son); action?.(e); } }, i && ico(i), texte && h('span', {}, texte)); }
export const pastille = (nomIcone, titre, action, classe = '') => h('button.pastille', { type: 'button', class: classe, 'aria-label': titre, title: titre, onclick: (e) => { jouer('clic'); action(e); } }, ico(nomIcone));
export const attendre = (s) => new Promise((r) => setTimeout(r, s * 1000));
export const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const pluriel = (n, mot, plus) => `${n.toLocaleString('fr-BE')} ${n > 1 ? plus || `${mot}s` : mot}`;
export const minutes = (s) => { const t = Math.ceil(s - 1e-6), hh = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), ss = String(t % 60).padStart(2, '0'); return hh ? `${hh}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`; };
// Espace fine insécable devant la ponctuation double, à la française
// Espaces fines avant la ponctuation double ; « va-t-il » ne se coupe jamais en fin de ligne
export const typo = (t) => String(t).replace(/-(?=(?:t-)?(?:ils?|elles?|on|je|tu|ce|ci|là|nous|vous|moi|toi|les?|la)(?![\p{L}-]))/gu, '-\u2060').replace(/-t-(?=\u2060)/g, '-\u2060t-').replace(/[ \u00A0]([?!:;»])/g, '\u202F$1').replace(/«[ \u00A0]/g, '«\u202F');

export function interrupteur(texte, valeur, change, aide) {
  const e = h('button.inter', { type: 'button', role: 'switch', 'aria-checked': String(!!valeur), onclick: () => { valeur = !valeur; e.setAttribute('aria-checked', String(valeur)); jouer(valeur ? 'pop' : 'clic'); change(valeur); } }, h('span.inter-t', {}, texte, aide && h('small', {}, aide)), h('span.inter-b', {}, h('i')));
  e.definir = (v) => { valeur = !!v; e.setAttribute('aria-checked', String(valeur)); }; return e;
}
export function choix(options, valeur, change, { nom = '' } = {}) {
  const e = h('div.choix', { role: 'radiogroup', 'aria-label': nom }), maj = () => [...e.children].forEach((b) => b.setAttribute('aria-checked', String(b.dataset.v === String(valeur))));
  for (const o of options) e.append(h('button', { type: 'button', role: 'radio', 'data-v': o.v, onclick: () => { valeur = o.v; maj(); jouer('clic'); change(o.v); } }, h('span', {}, o.t)));
  maj(); e.definir = (v) => { valeur = v; maj(); }; return e;
}
// Une durée à la seconde près : on tape les minutes et les secondes, ou on les pousse avec les flèches (du bouton ou du clavier). Une flèche maintenue avance de plus en plus vite.
export function reglerDuree({ valeur, min = 5, max = 900, change, nom = 'Durée' }) {
  let v = valeur, rythme = 0; const borner = (x) => Math.min(max, Math.max(min, Math.round(x))), dit = () => { const m = Math.floor(v / 60), s = v % 60; return [m && pluriel(m, 'minute'), (s || !m) && pluriel(s, 'seconde')].filter(Boolean).join(' et '); };
  const ecrire = (sauf) => { if (M !== sauf) M.value = Math.floor(v / 60); if (S !== sauf) S.value = String(v % 60).padStart(2, '0'); for (const e of [M, S]) e.setAttribute('aria-valuetext', dit()); }, poser = (x, sauf) => { const a = v; v = borner(x); ecrire(sauf); if (v !== a) change(v); return v !== a; };
  const champ = (quoi) => h('input', { type: 'text', inputmode: 'numeric', maxlength: 3, role: 'spinbutton', autocomplete: 'off', 'aria-label': `${nom} : ${quoi}`, onfocus: (e) => e.target.select(), onblur: () => ecrire(),
    oninput: (e) => { e.target.value = e.target.value.replace(/\D/g, ''); const x = (+M.value || 0) * 60 + (+S.value || 0); if (x >= min && x <= max) poser(x, e.target); else { v = borner(x); change(v); } },
    onkeydown: (e) => { const d = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[e.key]; if (d) { e.preventDefault(); if (poser(v + d * (e.target === M ? 60 : 1))) jouer('clic'); e.target.select(); } else if (e.key === 'Enter') { e.preventDefault(); ecrire(); e.target.select(); } } });
  const M = champ('minutes'), S = champ('secondes'), lacher = () => { clearTimeout(rythme); rythme = 0; };
  const fleche = (pas, i, t) => { let n = 0; const aller = () => { if (!poser(v + pas)) return lacher(); if (!n) jouer('clic'); rythme = setTimeout(aller, n++ ? Math.max(35, 170 - n * 9) : 420); }; return h('button', { type: 'button', tabindex: -1, 'aria-label': t, title: t, onpointerdown: (e) => { if (e.button) return; e.preventDefault(); n = 0; lacher(); aller(); }, onpointerup: lacher, onpointerleave: lacher, onpointercancel: lacher }, ico(i)); };
  const bloc = (e, pas, mot, court) => h('div.du-bloc', {}, fleche(pas, 'haut', `${mot} de plus`), e, fleche(-pas, 'bas', `${mot} de moins`), h('span', { 'aria-hidden': 'true' }, court));
  ecrire(); const e = h('div.duree', { role: 'group', 'aria-label': nom }, bloc(M, 60, 'Une minute', 'min'), bloc(S, 1, 'Une seconde', 's')); e.definir = (x) => { v = borner(x); ecrire(); }; return e;
}
export function curseur({ min, max, pas = 1, valeur, nom, format = (v) => v, change, fini }) {
  const s = h('output.cur-v', {}, format(valeur)), peindre = () => i.style.setProperty('--k', `${((i.value - min) / (max - min)) * 100}%`);
  const i = h('input', { type: 'range', min, max, step: pas, value: valeur, 'aria-label': nom, oninput: () => { s.textContent = format(+i.value); i.setAttribute('aria-valuetext', format(+i.value)); peindre(); change?.(+i.value); }, onchange: () => fini?.(+i.value) });
  peindre(); const e = h('div.curseur', {}, i, s); e.definir = (v) => { i.value = v; s.textContent = format(v); peindre(); }; return e;
}
export function feuillet(titre, contenu, { surFermer, classe = '' } = {}) {
  const avant = document.activeElement, d = h('dialog.feuillet', { class: classe, 'aria-label': titre });
  const fermer = () => { if (!d.isConnected || d.sort) return; d.sort = true; d.classList.add('part'); setTimeout(() => { d.close(); d.remove(); avant?.focus?.(); surFermer?.(); }, 160); };
  d.append(h('div.feuille', {}, h('header', {}, h('h2', {}, titre), pastille('fermer', 'Fermer', fermer, 'plate')), h('div.feuillet-c', {}, contenu)));
  d.addEventListener('cancel', (e) => { e.preventDefault(); fermer(); }); d.addEventListener('pointerdown', (e) => { if (e.target === d) fermer(); }); document.body.append(d); d.showModal(); jouer('pschit'); d.fermer = fermer; return d;
}
export function confirmer(titre, texte, oui, non = 'Annuler') {
  return new Promise((r) => { let rep = false; const f = feuillet(titre, [h('p', {}, texte), h('div.rang', {}, bouton(non, () => f.fermer(), { classe: 'papier' }), bouton(oui, () => { rep = true; f.fermer(); }, { classe: 'framboise' }))], { classe: 'petit', surFermer: () => r(rep) }); });
}
let zone;
export function avis(texte, { icone: i = 'note', duree = 3.6 } = {}) {
  zone ||= document.body.appendChild(h('div.avis-zone', { 'aria-live': 'polite' })); if (zone.children.length > 2) zone.firstChild.remove(); const e = h('div.avis', {}, ico(i), h('span', {}, texte)); zone.append(e); setTimeout(() => { e.classList.add('part'); setTimeout(() => e.remove(), 300); }, duree * 1000);
}
// Le texte prend toute la place disponible, sans jamais déborder.
export function ajuster(el, { max = 200, min = 14 } = {}) {
  const b = el.parentElement; let a = min, z = max; for (let i = 0; i < 9; i++) { const m = (a + z) / 2; el.style.fontSize = `${m}px`; if (el.scrollWidth <= b.clientWidth + 1 && el.offsetHeight <= b.clientHeight + 1) a = m; else z = m; } el.style.fontSize = `${Math.floor(a * 2) / 2}px`;
}
export function secouer(el) { if (!calme() && !enSobre()) el.animate([{ translate: '0 0' }, { translate: '-1vw .6vw' }, { translate: '.9vw -.5vw' }, { translate: '-.5vw -.4vw' }, { translate: '.3vw .3vw' }, { translate: '0 0' }], { duration: 420 }); }
// Comme setTimeout, mais le compte à rebours s'arrête tant que le jeu est en pause
export const minuterie = (gele) => (f, ms) => { let r = ms, t = performance.now(); const m = setInterval(() => { const n = performance.now(); if (!gele()) r -= n - t; t = n; if (r <= 0) { clearInterval(m); f(); } }, 60); };
export function compter(el, de, a, d = 0.9) { if (calme() || de === a) { el.textContent = a.toLocaleString('fr-BE'); return; } const t0 = performance.now(), pas = (t) => { const k = Math.min(1, (t - t0) / (d * 1000)), q = 1 - (1 - k) ** 3; el.textContent = Math.round(de + (a - de) * q).toLocaleString('fr-BE'); if (k < 1 && el.isConnected) requestAnimationFrame(pas); }; el.textContent = de.toLocaleString('fr-BE'); requestAnimationFrame(pas); setTimeout(() => { el.textContent = a.toLocaleString('fr-BE'); }, d * 1000 + 120); }

// ---------- confettis ----------
const hasard = (a, b) => a + Math.random() * (b - a); let toile, ctx, grains = [], actif = false;
export function confettis({ fin = 1, couleurs = ['#E8384F', '#FFC233', '#2EBD6B', '#F06AB5', '#22B8CF', '#FFF4E0'], n = 160, x = 0.5, y = 0.45, force = 1 } = {}) {
  if (calme()) return; if (enSobre()) { if (n < 200) return; n = 44; fin = 0.42; force *= 0.8; couleurs = ['#D9BE84', '#F2E7CF', '#B58C3A', '#FFFFFF']; } /* style sobre : une poussière de laiton, au podium seulement */ if (!toile) { toile = document.body.appendChild(h('canvas.confettis', { 'aria-hidden': 'true' })); ctx = toile.getContext('2d'); }
  const W = (toile.width = innerWidth), H = (toile.height = innerHeight);
  for (let i = 0; i < n; i++) { const a = hasard(-Math.PI, 0), v = hasard(0.3, 1.25) * H * 1.15 * force; grains.push({ x: x * W, y: y * H, vx: Math.cos(a) * v * 0.9, vy: Math.sin(a) * v, r: hasard(0, 6.3), vr: hasard(-9, 9), t: hasard(0.008, 0.017) * H * fin, c: couleurs[i % couleurs.length], f: i % 3, b: hasard(0, 6), vie: hasard(2.4, 4.4) }); }
  if (actif) return; actif = true; let av = performance.now();
  const pas = (t) => {
    const dt = Math.min(0.04, (t - av) / 1000); av = t; ctx.clearRect(0, 0, toile.width, toile.height); grains = grains.filter((g) => (g.vie -= dt) > 0 && g.y < H + 40);
    for (const g of grains) { g.vy += H * 0.95 * dt; const fr = Math.exp(-1.7 * dt); g.vx *= fr; g.vy *= fr; g.x += (g.vx + Math.sin(g.b + g.vie * 4) * 40) * dt; g.y += g.vy * dt; g.r += g.vr * dt; ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(g.r); ctx.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(g.b + g.vie * 7))); ctx.fillStyle = ctx.strokeStyle = g.c; ctx.globalAlpha = Math.min(1, g.vie * 2); if (g.f === 0) ctx.fillRect(-g.t / 2, -g.t / 3, g.t, g.t * 0.66); else if (g.f === 1) { ctx.beginPath(); ctx.arc(0, 0, g.t * 0.42, 0, 7); ctx.fill(); } else { ctx.lineWidth = g.t * 0.24; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-g.t, 0); ctx.quadraticCurveTo(-g.t / 2, -g.t, 0, 0); ctx.quadraticCurveTo(g.t / 2, g.t, g.t, 0); ctx.stroke(); } ctx.restore(); }
    if (grains.length) requestAnimationFrame(pas); else { actif = false; ctx.clearRect(0, 0, toile.width, toile.height); }
  };
  requestAnimationFrame(pas);
}
