// Liaison de secours : un faux grand écran qui connaît le code ne doit pas tromper un GSM qui a scanné le QR code.
import test from 'node:test';
import assert from 'node:assert/strict';

// ---------- un relais MQTT en mémoire, juste assez pour ces essais ----------
const abonnes = new Set(), lien = new TextDecoder();
const lireTaille = (u) => { let n = 0, m = 1, i = 1, o; do { o = u[i++]; n += (o & 127) * m; m *= 128; } while (o & 128); return [n, i]; };
globalThis.WebSocket = class {
  constructor(url) { this.url = url; this.sujets = new Set(); this.readyState = 0; setTimeout(() => { this.readyState = 1; abonnes.add(this); this.onopen?.(); }, 1); }
  rendre(...o) { setTimeout(() => this.readyState === 1 && this.onmessage?.({ data: new Uint8Array(o.flat()).buffer }), 1); }
  send(u) {
    const [, i] = lireTaille(u), genre = u[0] >> 4, corps = u.subarray(i);
    if (genre === 1) this.rendre(0x20, 2, 0, 0);
    if (genre === 8) { const l = (corps[2] << 8) | corps[3]; this.sujets.add(lien.decode(corps.subarray(4, 4 + l))); this.rendre(0x90, 3, corps[0], corps[1], 0); }
    if (genre === 3) { const l = (corps[0] << 8) | corps[1], sujet = lien.decode(corps.subarray(2, 2 + l)); for (const a of abonnes) if (a.url === this.url && a.sujets.has(sujet)) a.rendre([...u]); }
  }
  close() { this.readyState = 3; abonnes.delete(this); }
};
globalThis.location = { search: '?reseau=relais' };
globalThis.document = { visibilityState: 'visible', addEventListener() {}, removeEventListener() {} };
globalThis.addEventListener = globalThis.removeEventListener = () => {};
const { Central, Liaison } = await import('../js/reseau.js');

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const jusqua = async (f, ms = 6000) => { const fin = Date.now() + ms; while (!f() && Date.now() < fin) await pause(20); return !!f(); };
const ecran = (code, nom) => { const recus = [], c = new Central(code, { surPresence() {}, surMessage: (pid, m) => { recus.push(m); c.envoyer(pid, { t: 'vue', de: nom }); } }); return Object.assign(c, { recus }); };
const gsm = (code, sceau) => { const vus = [], l = new Liaison(code, 'joueur000001', { sceau, surMessage: (m) => vus.push(m.de), surEtat: (e) => { if (e === 'ok') setTimeout(() => l.envoyer({ t: 'bonjour', nom: 'Ada' })); } }); return Object.assign(l, { vus }); };

test('QR code : le GSM ne parle qu’au vrai grand écran, même si un faux répond aussi', async () => {
  const faux = ecran('BCDFG', 'faux'), vrai = ecran('BCDFG', 'vrai'), sceau = await vrai.sceau; assert.match(sceau, /^[\w-]{16}$/); assert.notEqual(sceau, await faux.sceau);
  await pause(400); const g = gsm('BCDFG', sceau);
  assert.ok(await jusqua(() => g.vus.length)); await pause(300); assert.deepEqual([...new Set(g.vus)], ['vrai']); assert.equal(faux.recus.length, 0); assert.ok(vrai.recus.length);
  [g, faux, vrai].forEach((x) => x.fermer());
});
test('QR code : un faux grand écran seul n’obtient rien', async () => {
  const vrai = ecran('GHJKL', 'vrai'), sceau = await vrai.sceau; vrai.fermer(); const faux = ecran('GHJKL', 'faux'); await pause(400); const g = gsm('GHJKL', sceau);
  await pause(1500); assert.equal(g.canal, null); assert.equal(g.vus.length, 0); assert.equal(faux.recus.length, 0);
  [g, faux].forEach((x) => x.fermer());
});
test('code tapé : la première clé reçue est gardée, une autre est refusée ensuite', async () => {
  const vrai = ecran('LMNPQ', 'vrai'); await pause(400); const g = gsm('LMNPQ', ''); assert.ok(await jusqua(() => g.vus.length)); assert.equal(g.sceau, await vrai.sceau);
  vrai.fermer(); const faux = ecran('LMNPQ', 'faux'); await pause(1800); g.envoyer({ t: 'rep', r: [0] }); await pause(500);
  assert.deepEqual([...new Set(g.vus)], ['vrai']); assert.equal(faux.recus.length, 0);
  [g, faux].forEach((x) => x.fermer());
});
