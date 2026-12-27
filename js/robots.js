// Des joueurs robots pour répéter seul·e : ils passent par les mêmes règles que de vrais GSM.
import { EMOTES } from './partie.js';
import { MOODS } from './moods.js';

const NOMS = ['Zoé', 'Bilal', 'Margaux', 'Tom', 'Inès', 'Lucas', 'Yasmine', 'Jef', 'Chloé', 'Karim', 'Emma', 'Noah', 'Lina', 'Hugo', 'Aya', 'Nathan', 'Sofia', 'Milan', 'Jade', 'Adam', 'Léa', 'Ilyas', 'Nina', 'Arthur', 'Salma', 'Victor', 'Élise', 'Amir', 'Louise', 'Oscar'];
const un = (l) => l[Math.floor(Math.random() * l.length)], entre = (a, b) => a + Math.random() * (b - a); let n = 0;
export class Robot {
  constructor(parler) { this.i = n++; this.pid = `robot${String(this.i).padStart(4, '0')}`; this.parler = (m) => parler(this.pid, m); this.niveau = entre(0.35, 0.9); this.m = []; this.parler({ t: 'bonjour', nom: `${NOMS[this.i % NOMS.length]}${this.i >= NOMS.length ? ` ${1 + Math.floor(this.i / NOMS.length)}` : ''}`, avatar: { de: true } }); }
  dans(s, f) { this.m.push(setTimeout(f, s * 1000)); }
  // La partie lui souffle la bonne réponse ; il s'en sert selon son niveau.
  voir(partie) {
    const cle = `${partie.phase}${partie.i}`; if (cle === this.cle) return; this.cle = cle; this.m.forEach(clearTimeout); this.m = [];
    this.supers = [...(partie.joueurs.get(this.pid)?.acquis || [])].filter((y) => y.startsWith('mood:')).map((y) => y.slice(5)); // les super moods qu'il a gagnés
    const x = partie.joueurs.get(this.pid)?.gagne.find((y) => !y.includes(':')); if (x && ['resultat', 'podium'].includes(partie.phase) && Math.random() < 0.7) this.dans(5, () => this.parler({ t: 'avatar', avatar: { p: x } })); // un robot aussi aime la nouveauté
    if (partie.phase === 'salon') { const danser = () => { this.parler(Math.random() < 0.35 ? { t: 'emote', q: un(EMOTES) } : { t: 'mood', q: un(Object.keys(MOODS)) }); this.dans(entre(8, 30), danser); }; this.dans(entre(4, 25), danser); }
    if (partie.phase === 'question') { const q = partie.q, sait = Math.random() < this.niveau, tout = partie.ordre.map((_, k) => k), pos = (l) => l.map((k) => partie.ordre.indexOf(k)); if (Math.random() < 0.04) return;
      const rep = q.type === 'sondage' ? [un(tout)] : q.type === 'ordre' ? (sait ? pos(q.choix.map((_, k) => k)) : [...tout].sort(() => Math.random() - 0.5)) : sait ? (q.type === 'multi' ? pos(q.bonnes) : pos([un(q.bonnes)])) : q.type === 'multi' ? tout.filter(() => Math.random() < 0.5) : [un(tout)];
      const repondre = () => { if (partie.pause || partie.gel) return this.dans(1, repondre); this.parler({ t: 'rep', r: rep.length ? rep : [0] }); this.humeur(sait ? ['fierte', 'zen', 'chance', 'musique', 'idee'] : ['stress', 'question', 'peur', 'reflexion', 'tournis'], 0.3, 1.5, 6); };
      this.dans(Math.min(partie.duree * 0.93, entre(0.12, 0.7) * partie.duree + entre(0, 2)), repondre); }
    if (partie.phase === 'resultat') { const j = partie.joueurs.get(this.pid); this.humeur(j?.part === 1 ? ['joie', 'fete', 'fierte', 'jackpot', 'bravo'] : ['tristesse', 'colere', 'honte', 'surprise', 'rire', 'brise'], 0.4, 6.5, 11); }
    if (['classement', 'podium'].includes(partie.phase)) this.humeur(['bravo', 'joie', 'fete', 'rire', 'surprise', 'amour'], 0.4, 3, 12);
  }
  // L'humeur du moment, comme une vraie classe : pas tout le monde, pas tout le temps
  humeur(l, chance, a, b) { if (Math.random() < chance) this.dans(entre(a, b), () => this.parler({ t: 'mood', q: this.supers?.length && Math.random() < 0.3 ? un(this.supers) : un(l) })); }
  fermer() { this.m.forEach(clearTimeout); }
}
