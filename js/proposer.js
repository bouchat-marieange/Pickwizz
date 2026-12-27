// « Proposer à la communauté » : le contrôle du jeu, la relecture par Claude, puis la publication. Chaque étape s'ouvre quand la précédente est réglée.
import { h, ico, bouton, feuillet, avis, pluriel, typo } from './ui.js';
import { jouer } from './son.js';
import { controler, etatClaude, claude, relire, empreinte, aRelire } from './verification.js';
import { garderMien } from './editeur.js';
import { choixPacks } from './partie.js';
import { enFichier, telecharger } from './medias.js';

const COMMANDE = 'claude auth login';
// ici : le jeu tourne sur l'ordinateur même. Claude peut alors relire, et le quiz se ranger avec ceux de la communauté. En ligne, on enregistre le fichier à envoyer : Claude le relit à la réception.
// corriger(i), completer(), ajoute()
export function panneauProposer(z, { ici, corriger, completer, ajoute }) {
  const corps = h('div.pr'), partir = (f) => () => { arrete = true; d.fermer(); setTimeout(f, 170); }; let C = null, etat = null, souci = '', arrete = false;
  const etape = (n, nom, fait, ouverte, ...c) => h('section.pr-etape', { class: fait ? 'faite' : ouverte ? 'ouverte' : 'fermee' }, h('b.pr-n', {}, fait ? ico('coche') : n), h('div.pr-c', {}, h('h3', {}, nom), ouverte || fait ? c : null));
  const point = (r, extra) => h('li.pr-point', { class: r.bloque || r.avis === 'faux' ? 'grave' : '' }, h('div', {}, h('b', {}, r.court ? 'Les questions' : r.i < 0 ? 'La fiche' : `Question ${r.i + 1}`), h('p', {}, typo(r.t || r.raison))), h('div.pr-gestes', {}, extra, r.court ? bouton('Ajouter des questions', partir(() => corriger(z.questions.length - 1)), { classe: 'discret' }) : bouton(r.i < 0 ? 'Voir la fiche' : 'Corriger', partir(r.i < 0 ? completer : () => corriger(r.i)), { classe: 'discret' })));
  const relu = () => z.relecture?.e === empreinte(z), remarques = () => (z.relecture?.L || []).filter((r) => r.avis !== 'bon');

  function dessiner() {
    const T = controler(z), blocs = T.filter((c) => c.bloque), conseils = T.filter((c) => !c.bloque), sain = !blocs.length, R = relu() ? remarques() : [], reste = R.filter((r) => !r.ok).length, pret = sain && (ici ? relu() && !reste : true);
    corps.replaceChildren(h('p.aide', {}, 'Un quiz de la communauté est joué par des classes que tu ne connais pas. Il est donc vérifié avant d’être publié.'),
      etape(1, 'Le contrôle du jeu', sain, true, sain ? h('p', {}, 'Fiche complète, réponses en ordre, aucune donnée personnelle repérée.') : h('ul.pr-l', {}, blocs.map((c) => point(c))), conseils.length > 0 && h('ul.pr-conseils', {}, conseils.map((c) => h('li', {}, c.i < 0 ? c.t : `Question ${c.i + 1} : ${c.t}`)))),
      ici ? etape(2, 'La relecture par Claude', sain && relu() && !reste, sain, relu() ? relecture(R, reste) : lancement()) : '',
      etape(ici ? 3 : 2, ici ? 'La publication' : 'L’envoi', false, pret, pret && envoi()));
  }
  // ---------- faire relire ----------
  function lancement() {
    if (etat) return h('div.pr-attente', { role: 'status' }, h('progress', { max: 100, value: Math.round(etat.fait / etat.total * 100) }), h('p', {}, etat.fait < etat.total - 1 ? 'Claude relit les questions et vérifie les réponses…' : 'Claude regarde si la fiche dit vrai…'), h('p.aide', {}, 'Compte une minute environ pour dix questions. Tu peux laisser cette fenêtre ouverte et faire autre chose.'), bouton('Arrêter', () => { arrete = true; etat = null; dessiner(); }, { classe: 'discret' }));
    if (!C) return h('p', { role: 'status' }, 'Je regarde si Claude est prêt…');
    if (!C.installe) return [h('p', {}, 'Claude n’est pas installé sur cet ordinateur. La relecture a besoin du programme Claude Code, ouvert avec ton compte.'), h('div.rang.debut', {}, h('a.lien', { href: 'https://claude.com/claude-code', target: '_blank', rel: 'noopener' }, 'Installer Claude'), bouton('Vérifier à nouveau', chercher, { classe: 'discret' }))];
    if (!C.connecte) return [h('p', {}, 'Claude est installé, mais il n’est pas encore connecté à ton compte. À faire une seule fois :'), h('ol.pr-pas', {}, h('li', {}, 'Ouvre PowerShell depuis le menu Démarrer.'), h('li', {}, 'Tape ', h('code', {}, COMMANDE), ' puis Entrée.', bouton('Copier', () => navigator.clipboard.writeText(COMMANDE).then(() => avis('Commande copiée', { icone: 'coche' })), { classe: 'discret' })), h('li', {}, 'Connecte-toi dans la page qui s’ouvre, puis reviens ici.')), souci && h('p.pr-souci', { role: 'alert' }, souci), h('div.rang.debut', {}, bouton('C’est fait', async () => { await chercher(); if (!C.connecte) { souci = 'Claude n’est pas encore connecté.'; dessiner(); } }, { icone: 'coche' }))];
    const faits = new Set((z.relecture?.L || []).map((x) => x.q)).size > 0; return [h('p', {}, faits ? 'Le quiz a changé, ou la relecture s’est arrêtée en route : Claude ne relit que ce qui manque.' : 'Il vérifie chaque réponse, au besoin sur internet, puis la difficulté annoncée et si le contenu convient au public.'), h('p.aide', {}, 'Le texte des questions est envoyé à Claude avec ton compte. Les images et les vidéos ne partent pas.'), souci && h('p.pr-souci', { role: 'alert' }, souci), h('div.rang.debut', {}, bouton(`Faire relire ${pluriel(aRelire(z).length, 'question')}`, lancer, { icone: 'loupe' }))];
  }
  async function chercher() { C = null; souci = ''; dessiner(); C = await etatClaude(); if (d.isConnected) dessiner(); }
  async function lancer() {
    souci = ''; arrete = false; const moi = (etat = { fait: 0, total: 1 }), e = empreinte(z), noter = (L, fini) => { z.relecture = { e: fini ? e : '', par: claude.nom, le: new Date().toISOString().slice(0, 10), L }; return garderMien(z); }; dessiner();
    try { const r = await relire(z, claude, { deja: z.relecture?.L, avance: (fait, total) => { if (etat === moi) { Object.assign(moi, { fait, total }); dessiner(); } }, arret: () => arrete || etat !== moi, surLot: (L) => noter([...L]) }); if (!r) return; await noter(r, true); jouer('bravo'); } catch (x) { if (etat !== moi) return; souci = x.message; if (x.connexion) C = { installe: true, connecte: false }; }
    etat = null; if (d.isConnected) dessiner();
  }
  // ---------- ce que Claude a remarqué ----------
  function relecture(R, reste) {
    if (!R.length) return h('p', {}, 'Claude n’a rien trouvé à redire.');
    return [h('p', { role: 'status' }, reste ? `Claude a ${pluriel(R.length, 'remarque')}. Il se trompe parfois : vérifie dans une source fiable, puis corrige ou confirme.` : `${pluriel(R.length, 'remarque vérifiée', 'remarques vérifiées')}.`), h('ul.pr-l', {}, R.map((r) => { const b = h('button.pr-ok', { type: 'button', role: 'checkbox', 'aria-checked': String(!!r.ok), onclick: async () => { r.ok = !r.ok; jouer('pop'); await garderMien(z); dessiner(); } }, h('i', {}, ico('coche')), 'C’est vérifié'); return point(r, b); }))];
  }
  // ---------- publier, ou envoyer ----------
  function envoi() {
    const nom = h('input.champ', { type: 'text', maxlength: 40, value: z.auteur || '', placeholder: 'Un prénom, un pseudo ou une école, facultatif' }), dit = h('p.pr-souci', { role: 'alert' }), droits = h('input', { type: 'checkbox', onchange: () => { dit.textContent = ''; } });
    const partirAvec = async () => { if (!droits.checked) { dit.textContent = 'Coche la case pour continuer.'; droits.focus(); return; } z.auteur = nom.value.trim(); if (ici) z.relecture.e = empreinte(z); await garderMien(z); const f = { ...await enFichier({ ...z, ...choixPacks(z) }), id: `c${z.id}`, ...(ici && { relecture: { par: z.relecture.par, le: z.relecture.le, remarques: remarques().length } }) };
      if (!ici) { telecharger(f, `${z.titre} (communauté)`); d.fermer(); return avis('Le fichier est prêt. Envoie-le à la personne qui gère ce Pickwizz : Claude le relira avant la publication.', { icone: 'telecharger', duree: 8 }); }
      try { const r = await fetch('communaute', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) }); if (!r.ok) throw new Error(await r.text()); partir(ajoute)(); avis('Ton quiz a rejoint la communauté sur cet ordinateur. Il sera en ligne à la prochaine publication du jeu.', { icone: 'coche', duree: 8 }); } catch (e) { dit.textContent = `Le quiz n’a pas pu être ajouté. ${e.message || ''}`; } };
    return [!ici && h('p', {}, 'Enregistre ton quiz, puis envoie le fichier à la personne qui gère ce Pickwizz. Claude vérifiera les réponses, la difficulté et le public avant la publication.'), h('label.pr-champ', {}, h('span', {}, 'Créé par'), nom), h('label.pr-case', {}, droits, h('span', {}, 'J’ai le droit de partager ces textes et ces illustrations, et aucune personne privée n’y est reconnaissable.')), dit, h('div.rang.debut', {}, bouton(ici ? 'Ajouter à la communauté' : 'Enregistrer le fichier à envoyer', partirAvec, { icone: ici ? 'envoyer' : 'telecharger' }))];
  }
  const d = feuillet('Proposer à la communauté', corps, { classe: 'pr-fen', surFermer: () => { arrete = true; } }); if (ici) chercher(); else dessiner(); return d;
}
