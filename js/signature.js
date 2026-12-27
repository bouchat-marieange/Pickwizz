// La signature sonore de Pickwizz, « Les huit rebonds » : une note par lettre, une clochette pour le point, l'accord pour l'éclat.
// Elle part avec la balle de l'intro quand le navigateur l'autorise ; sinon, au premier geste (il interdit tout son avant un clic).
export const RETARD = 210; // millisecondes entre le départ de l'image et celui du son : la première note tombe sur la première lettre
const C = globalThis.AudioContext || globalThis.webkitAudioContext; let ctx, gain, jouee = false, fin = 0;
const volume = () => { try { const s = JSON.parse(localStorage.getItem('kwizz-son') || '{}'); return s.muet ? 0 : (s.jeu ?? 0.75) ** 2 * 1.5; } catch { return 0.8; } };
const tampon = C ? fetch('son/signature.mp3').then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then((o) => { ctx = new C(); gain = ctx.createGain(); gain.connect(ctx.destination); return ctx.decodeAudioData(o); }).catch(() => null) : Promise.resolve(null);
const patience = (ms) => new Promise((r) => setTimeout(r, ms, false));
// Vrai si le son peut partir tout de suite
export const permise = async () => { if (!(await tampon)) return false; await Promise.race([ctx.resume(), patience(60)]); return ctx.state === 'running'; };
// dans : secondes avant la première note ; négatif, on prend la signature en route
export async function signature(dans = 0) {
  if (jouee || !(await tampon) || jouee) return; jouee = true; oublier(); await ctx.resume(); gain.gain.value = volume();
  const s = ctx.createBufferSource(); s.buffer = await tampon; s.connect(gain); s.start(ctx.currentTime + Math.max(0, dans), Math.max(0, -dans)); fin = performance.now() + dans * 1000 + 2900;
}
export const resteSignature = () => Math.max(0, fin - performance.now()); // la musique attend que l'accord final ait sonné
export const reglerSignature = () => { if (gain) gain.gain.setTargetAtTime(volume(), ctx.currentTime, 0.04); };
const GESTES = ['pointerdown', 'pointerup', 'click', 'keydown'], geste = () => { if (navigator.userActivation?.hasBeenActive !== false) signature(); }, oublier = () => GESTES.forEach((g) => removeEventListener(g, geste, true));
export const armer = () => GESTES.forEach((g) => addEventListener(g, geste, true));
