// La signature sonore de Pickwizz, « Les huit rebonds » : une note par lettre, une clochette pour le point, l'accord pour l'éclat.
// L'intro l'attend, puis part avec elle. Aucun navigateur ne laisse sortir un son avant un geste : quand il en exige un, c'est lui qui lance les deux ensemble.
export const RETARD = 210; // millisecondes entre le départ de l'image et celui du son : la première note tombe sur la première lettre
// Tenue quand l'image et le son sont partis (ou que l'intro est passée) : le décor attend ce moment-là pour se fabriquer, la page reste ainsi toute prête pour le clic
export let annoncerDepart; export const depart = new Promise((r) => { annoncerDepart = r; });
const C = globalThis.AudioContext || globalThis.webkitAudioContext; let ctx, gain, son = null, jouee = false, fin = 0;
export const volume = () => { try { const s = JSON.parse(localStorage.getItem('kwizz-son') || '{}'); return s.muet ? 0 : (s.jeu ?? 0.75) ** 2 * 1.5; } catch { return 0.8; } };
const tampon = C ? fetch('son/signature.mp3').then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then((o) => { ctx = new C(); gain = ctx.createGain(); gain.connect(ctx.destination); return ctx.decodeAudioData(o); }).then((b) => (son = b)).catch(() => null) : Promise.resolve(null);
const patience = (ms) => new Promise((r) => setTimeout(r, ms, false));
// Après un geste, le son s'ouvre en un instant
export const ouvrir = async (ms = 900) => { await Promise.race([ctx.resume(), patience(ms)]); return ctx.state === 'running'; };
// Attend que la signature soit arrivée. 'oui' : elle peut partir tout de suite. 'geste' : le navigateur attend un clic. 'non' : son coupé, ou fichier introuvable
export const attendre = async () => (volume() && (await Promise.race([tampon, patience(9000)])) ? ((await ouvrir(250)) ? 'oui' : 'geste') : 'non');
// Le temps que met un son à sortir du haut-parleur (long avec le Bluetooth) : l'image l'attend
export const latence = () => Math.min(400, (ctx?.outputLatency || ctx?.baseLatency || 0) * 1000);
// quand : l'instant où le son doit s'entendre, à l'horloge de la page. En retard, on prend la signature en route
export function signature(quand) {
  if (jouee || !son) return; jouee = true; gain.gain.value = volume(); const s = ctx.createBufferSource(), dans = (quand - performance.now() - latence()) / 1000;
  s.buffer = son; s.connect(gain); s.start(ctx.currentTime + Math.max(0, dans), Math.max(0, -dans)); fin = quand + 2900;
}
export const noterFin = (quand) => { fin = quand; };
export const resteSignature = () => Math.max(0, fin - performance.now()); // la musique attend que l'accord final ait sonné
export const reglerSignature = () => { if (gain) gain.gain.setTargetAtTime(volume(), ctx.currentTime, 0.04); };
