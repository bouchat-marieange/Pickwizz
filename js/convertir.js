// Un document devient un quiz : Word, Excel, PDF, CSV ou texte. Tout se passe dans ce navigateur, rien ne part en ligne.
// Ici, pas d'interface : on lit le fichier, on en tire des lignes ou un tableau, puis des questions. L'écran est dans « importer.js ».

const net = (t) => String(t ?? '').replace(/[\u00a0\u202f\t]/g, ' ').replace(/[\u200b\u00ad\ufeff]/g, '').replace(/ {2,}/g, ' ').trim(), plat = (t) => net(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/’/g, "'");
const LETTRE = 'ABCDEFGH', JUSTE = /^(?:\*+|[✓✔☑☒✅]|\[[xX]\]|\([xX]\))\s*|\s*(?:\*+|[✓✔✅]|\((?:correcte?|juste|bonne(?: réponse)?|vraie?|x)\)|[←<]-*\s*(?:correcte?|juste|bonne réponse))\s*$/giu;
const CASE = /^[☐□○◯●•▪◦‣]\s*/u, PUCE = /^(?:[-–—•▪◦‣○●☐□]|\[ ?\])\s+/u, OPTION = /^\(?([A-Ha-h])\s*[).:\]–-]\s+(?=\S)|^\(?([A-Ha-h])\)\s*(?=\S)/, NUMERO = /^(?:(?:question|q)\s*n?[°o.]?\s*(\d{1,3})\s*[).:/–-]*|(\d{1,3})\s*(?:[).:/]|[–-](?=\s)|°)(?!\d))\s*/i;
const REPONSE = /^(?:(?:la |les )?(?:bonnes? )?r[ée]ponses?(?: (?:correctes?|exactes?|justes?|attendues?))?|corrig[ée]|solutions?|correcte?s?|answers?|correct answers?)\s*:\s*(.+)$/i, INFO = /^(?:explications?|anecdote|feedback|info(?:rmation)?|le saviez-vous|justification|commentaire)\s*[:?]\s*(.+)$/i, TEMPS = /^(?:temps|dur[ée]e|time)\s*:\s*(\d+)\s*(min|m)?/i;
const CORRIGE = /^(?:le )?(?:corrig[ée]s?|corrections?|r[ée]ponses|solutions|cl[ée] de correction|answer key)\s*:?$/i, VRAIFAUX = /[([]?\s*\b(?:vrai\s*(?:ou|\/|-)\s*faux|v\s*\/\s*f)\b\s*[)\]]?\s*\??\s*$/i;
const VF = ['Vrai', 'Faux'], estVrai = (t) => /^(?:vrai|v|true|oui|exact|correct)\b/i.test(t), estFaux = (t) => /^(?:faux|f|false|non|inexact|incorrect)\b/i.test(t);

// « B », « A et C », « 1, 3 » ou le texte même de la réponse : on rend les rangs des bonnes réponses
export function rangs(t, choix) {
  const x = net(t).replace(JUSTE, '').replace(/[.;]$/, ''); if (!x) return [];
  const exact = choix.findIndex((c) => plat(c) === plat(x)); if (exact >= 0) return [exact];
  if (choix.length === 2 && choix[0] === 'Vrai') return estVrai(x) ? [0] : estFaux(x) ? [1] : [];
  const l = x.split(/\s*(?:,|;|\/|\+|&|\bet\b|\band\b|\s)\s*/i).filter(Boolean); if (l.every((m) => /^\(?[A-Ha-h]\)?$/.test(m))) return [...new Set(l.map((m) => LETTRE.indexOf(m.replace(/[()]/g, '').toUpperCase())))].filter((n) => n < choix.length).sort();
  if (l.every((m) => /^\d$/.test(m))) return [...new Set(l.map((m) => +m - 1))].filter((n) => n >= 0 && n < choix.length).sort();
  const tete = OPTION.exec(x); if (tete) { const n = LETTRE.indexOf((tete[1] || tete[2]).toUpperCase()), reste = plat(x.slice(tete[0].length)); if (n < choix.length && (!reste || plat(choix[n]).startsWith(reste.slice(0, 20)))) return [n]; }
  const plusieurs = x.split(/\s*[,;/]\s*/).map((m) => choix.findIndex((c) => plat(c) === plat(m))); return plusieurs.length > 1 && plusieurs.every((n) => n >= 0) ? [...new Set(plusieurs)].sort() : [];
}
// Quatre dalles au plus : on garde les bonnes réponses et les premières des autres
function monter(q) {
  let { choix, bonnes } = q; if (choix.length > 4) { const g = choix.map((_, k) => k).filter((k) => bonnes.includes(k)).slice(0, 4), autres = choix.map((_, k) => k).filter((k) => !bonnes.includes(k)).slice(0, 4 - g.length), l = [...g, ...autres].sort((a, b) => a - b); q.coupee = true; bonnes = g.map((k) => l.indexOf(k)); choix = l.map((k) => choix[k]); }
  return { type: bonnes.length > 1 ? 'multi' : 'quiz', texte: q.texte.slice(0, 300), choix, bonnes, duree: Math.min(900, Math.max(5, Math.round(q.duree) || 20)), ...(q.info && { info: q.info.slice(0, 300) }), ...(q.image && { image: q.image }), ...(q.coupee && { coupee: true }) };
}

// ================= un texte =================
// Une ligne : { t, fort (en gras, souligné, surligné), titre, niveau } ; une ligne vide sépare
export function questionsDuTexte(lignes) {
  const L = lignes.map((l) => (typeof l === 'string' ? { t: l } : l)).flatMap((l) => {
    const t = net(l.t); // « A) Paris  B) Rome  C) Berne » sur une seule ligne
    const m = [...t.matchAll(/(?:^|\s)\(?([A-H])[).]\s+(?=\S)/g)]; if (m.length > 1 && m.every((x, i) => x[1] === LETTRE[i])) { const bouts = m.map((x, i) => t.slice(x.index, m[i + 1]?.index).trim()), avant = t.slice(0, m[0].index).trim(); return [...(avant ? [{ ...l, t: avant }] : []), ...bouts.map((b) => ({ t: b }))]; }
    return [{ ...l, t }];
  });
  const Q = []; let q = null, titre = '', cle = false, vide = true, libre = false; const cles = {};
  const ouvrir = (texte, n, forme) => { q = { texte, n, forme, choix: [], forts: [], bonnes: [], brut: '' }; Q.push(q); libre = !OPTION.test(texte); };
  const option = (t, fort) => { const nu = t.replace(JUSTE, '').trim(); if (!nu) return; if (nu !== t.trim()) q.bonnes.push(q.choix.length); q.forts.push(!!fort); q.choix.push(nu.slice(0, 120)); };
  for (const [i, l] of L.entries()) {
    const t = l.t; if (!t) { vide = true; continue; } const separe = vide; vide = false;
    if (CORRIGE.test(t) && Q.length && !L.slice(i + 1).some((x) => /\?\s*$/.test(x.t))) { cle = true; continue; }
    if (cle) { const m = [...t.matchAll(/(?:^|[\s,;|])(\d{1,3})\s*[).:=\-–]*\s*((?:[A-H](?:\s*(?:,|\/|\+|et)\s*[A-H]\b)*)\b|vrai|faux)/gi)]; if (m.length) for (const x of m) cles[+x[1]] = x[2]; else { const n = NUMERO.exec(t); if (n) cles[+(n[1] || n[2])] = t.slice(n[0].length); } continue; }
    let m; if (q && (m = REPONSE.exec(t))) { q.brut = m[1]; libre = false; continue; } if (q && (m = INFO.exec(t))) { q.info = m[1]; libre = false; continue; } if (q && (m = TEMPS.exec(t))) { q.duree = +m[1] * (m[2] ? 60 : 1); continue; }
    const nue = t.replace(JUSTE, '').trim(), marquee = nue !== t && /^(?:\*|[✓✔☑☒✅]|\[[xX]|\([xX])/u.test(t), dedans = nue.replace(CASE, '');
    if (q && q.texte && (m = OPTION.exec(dedans)) && LETTRE.indexOf((m[1] || m[2]).toUpperCase()) <= q.choix.length) { const suite = dedans.slice(m[0].length); option(nue === t ? suite : `* ${suite}`, l.fort); libre = false; continue; }
    if (q && q.texte && (PUCE.test(t) || marquee || CASE.test(t))) { const suite = dedans.replace(PUCE, ''); option(nue === t ? suite : `* ${suite}`, l.fort); libre = false; continue; }
    if ((m = NUMERO.exec(t))) {
      const n = +(m[1] || m[2]), suite = t.slice(m[0].length).trim(), mot = !!m[1]; // « 1. Paris » sous « Question 4 » est une réponse, pas une question
      if (q && q.texte && !mot && q.forme !== 'n' && n === q.choix.length + 1 && !/\?\s*$/.test(suite)) { option(suite, l.fort); continue; }
      ouvrir(suite, n, mot ? 'mot' : 'n'); continue;
    }
    if (q && !q.texte) { q.texte = t; continue; }
    if (/\?\s*$/.test(t) || VRAIFAUX.test(t)) { if (q && libre && !separe && !q.choix.length && !/[?:]\s*$/.test(q.texte)) q.texte += ` ${t}`; else ouvrir(t, 0, '?'); continue; }
    if (q && libre && !/[?:]\s*$/.test(q.texte) && !q.choix.length && !VRAIFAUX.test(q.texte) && !separe) { q.texte += ` ${t}`; continue; }
    if (q && libre && t.length <= 120 && (!separe || !q.choix.length) && q.choix.length < 6) { option(t, l.fort); continue; }
    if (q && !libre && !separe && q.choix.length && !q.brut) { const k = q.choix.length - 1; q.choix[k] = `${q.choix[k]} ${t}`.slice(0, 120); continue; } // la suite d'une réponse coupée par la mise en page
    if (!Q.length && !titre && t.length <= 90) titre = t;
  }
  const questions = Q.flatMap((x) => {
    const vf = VRAIFAUX.exec(x.texte); if (vf) { const reste = x.texte.slice(0, vf.index).trim(); if (reste.length > 5) x.texte = reste; }
    const rep = x.brut || cles[x.n] || ''; if (!x.choix.length && (vf || /^(?:vrai|faux|true|false)\b/i.test(rep))) x.choix = [...VF];
    if (x.choix.length === 2 && x.choix.every((c) => estVrai(c) || estFaux(c)) && /^(vrai|faux)$/i.test(x.choix[0])) { if (estFaux(x.choix[0])) x.bonnes = x.bonnes.map((b) => 1 - b); x.choix = [...VF]; }
    if (rep) { const r = rangs(rep, x.choix); if (r.length) x.bonnes = r; else if (!x.choix.length) { x.choix = [net(rep).slice(0, 120)]; x.bonnes = [0]; } }
    if (!rep && x.choix.length > 1 && x.bonnes.length === x.choix.length) x.bonnes = []; // une liste à étoiles, pas quatre bonnes réponses
    if (!x.bonnes.length && x.forts.some(Boolean) && !x.forts.every(Boolean)) x.bonnes = x.forts.flatMap((f, k) => (f ? [k] : []));
    x.texte = net(x.texte); return x.texte && (x.choix.length || /\?\s*$/.test(x.texte)) ? [monter({ ...x, bonnes: [...new Set(x.bonnes)] })] : [];
  });
  return { titre: titre.replace(/[:.]$/, ''), questions, texte: L.map((l) => l.t).join('\n').trim() };
}

// ================= un tableau =================
const COLONNES = [['bonne', /correct|bonne|juste|exact|solution|corrig/], ['duree', /temps|duree|time|second/], ['info', /explication|anecdote|feedback|commentaire|justification/], ['image', /image|illustration|photo/], ['choix', /^(?:answer|reponse|choix|option|proposition|distracteur|mauvaise)\b|^[a-h]$/], ['texte', /question|enonce|intitule|affirmation/]];
export function questionsDuTableau(rangees) {
  const R = rangees.map((r) => r.map(net)), nature = (c) => COLONNES.find(([, m]) => m.test(plat(c)))?.[0] || '';
  let tete = R.slice(0, 15).findIndex((r) => { const n = r.map(nature); return n.includes('texte') && n.filter((x) => x === 'choix' || x === 'bonne').length > 0 && r.filter(Boolean).length > 1; }), C;
  if (tete >= 0) C = R[tete].map(nature); else { const large = Math.max(0, ...R.map((r) => r.findLastIndex(Boolean) + 1)); if (large < 3) return { titre: '', questions: [] }; const der = R.map((r) => r[large - 1]).filter(Boolean), cle = large > 3 && der.length && der.every((v) => /^(?:[1-6A-Ha-h](?:\s*[,;/]\s*[1-6A-Ha-h])*|vrai|faux)$/i.test(v)); C = Array.from({ length: large }, (_, i) => (i === 0 ? 'texte' : cle && i === large - 1 ? 'bonne' : 'choix')); }
  const premiere = C.indexOf('texte'), questions = [];
  for (const r of R.slice(tete + 1)) {
    const texte = r[premiere]; if (!texte) continue; let choix = [], bonnes = []; const bruts = C.flatMap((c, i) => (c === 'choix' ? [r[i] || ''] : [])), rep = C.flatMap((c, i) => (c === 'bonne' && r[i] ? [r[i]] : [])), garde = [];
    bruts.forEach((b, i) => { const nu = b.replace(JUSTE, '').trim(); if (!nu) return; if (nu !== b) bonnes.push(choix.length); garde.push(i); choix.push(nu.slice(0, 120)); });
    // Une seule colonne « bonne réponse » à côté des mauvaises : elle devient une dalle comme les autres
    const nombre = rep.length && rep.every((x) => /^\d(?:\s*[,;/]\s*\d)*$/.test(x)); if (nombre) bonnes = rep.flatMap((x) => x.split(/[,;/]/).map((n) => garde.indexOf(+n - 1))).filter((n) => n >= 0); else for (const x of rep) { const l = rangs(x, choix); if (l.length) bonnes.push(...l); else if (!choix.length && /^(?:vrai|faux)$/i.test(x)) { choix = [...VF]; bonnes = [estVrai(x) ? 0 : 1]; } else { bonnes.push(choix.length); choix.push(x.slice(0, 120)); } }
    const val = (k) => r[C.indexOf(k)] || '', im = C.includes('image') && /^https:\/\/\S+$/.test(val('image')) ? val('image') : ''; if (choix.length) questions.push(monter({ texte, choix, bonnes: [...new Set(bonnes)], duree: C.includes('duree') ? parseFloat(val('duree')) : 0, info: C.includes('info') ? val('info') : '', image: im }));
  }
  return { titre: '', questions };
}
export function csv(texte) {
  const t = texte.replace(/^\ufeff/, ''), un = t.split('\n').slice(0, 5).join('\n'), sep = [';', '\t', ','].map((s) => [s, un.split(s).length]).sort((a, b) => b[1] - a[1])[0][0], R = [[]]; let c = '', dans = false;
  for (let i = 0; i < t.length; i++) { const x = t[i]; if (dans) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else dans = false; } else c += x; } else if (x === '"' && !c.trim()) { dans = true; c = ''; } else if (x === sep) { R.at(-1).push(c); c = ''; } else if (x === '\n') { R.at(-1).push(c.replace(/\r$/, '')); R.push([]); c = ''; } else c += x; }
  R.at(-1).push(c); return R.filter((r) => r.some((x) => x.trim()));
}
// La sauvegarde d'un autre jeu de quiz : une liste de questions, chacune avec ses réponses et leur « correct »
export function questionsDunAutreJeu(o) {
  const l = Array.isArray(o) ? o[0] : o, brut = (t) => net(String(t ?? '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#0?39;|&rsquo;/g, '’').replace(/&quot;/g, '"')); if (!Array.isArray(l?.questions) || !l.questions.some((q) => Array.isArray(q.choices))) return null;
  return { titre: brut(l.title), questions: l.questions.filter((q) => Array.isArray(q.choices) && brut(q.question)).map((q) => { const m = monter({ texte: brut(q.question), choix: q.choices.map((c) => brut(c.answer)), bonnes: q.choices.flatMap((c, k) => (c.correct ? [k] : [])), duree: (q.time || 20000) / 1000 }); return { ...m, type: q.type === 'jumble' ? 'ordre' : q.type === 'survey' ? 'sondage' : q.type === 'multiple_select_quiz' ? 'multi' : m.type }; }) };
}

// ================= Word et Excel =================
// Ces fichiers sont des archives zip : on lit la table des matières, puis on déplie seulement ce qu'il faut
async function archive(f) {
  const o = new Uint8Array(await f.arrayBuffer()), v = new DataView(o.buffer); let e = o.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error('illisible');
  const T = {}; for (let i = 0, p = v.getUint32(e + 16, true), n = v.getUint16(e + 10, true); i < n; i++) { const l = v.getUint16(p + 28, true); T[new TextDecoder().decode(o.subarray(p + 46, p + 46 + l))] = { m: v.getUint16(p + 10, true), t: v.getUint32(p + 20, true), d: v.getUint32(p + 42, true) }; p += 46 + l + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); }
  return async (nom) => { const x = T[nom]; if (!x) return null; const d = x.d + 30 + v.getUint16(x.d + 26, true) + v.getUint16(x.d + 28, true), b = new Blob([o.subarray(d, d + x.t)]); return new DOMParser().parseFromString(await (x.m ? new Response(b.stream().pipeThrough(new DecompressionStream('deflate-raw'))) : new Response(b)).text(), 'application/xml'); };
}
const tous = (e, n) => [...(e?.getElementsByTagNameNS('*', n) || [])], un = (e, n) => tous(e, n)[0], val = (e) => e?.getAttribute('w:val') ?? e?.getAttribute('val');
async function word(f) {
  const lire = await archive(f), doc = await lire('word/document.xml'); if (!doc) throw new Error('illisible'); const num = await lire('word/numbering.xml'), sty = await lire('word/styles.xml');
  const abs = Object.fromEntries(tous(num, 'abstractNum').map((a) => [a.getAttribute('w:abstractNumId'), a])), nums = Object.fromEntries(tous(num, 'num').map((n) => [n.getAttribute('w:numId'), abs[val(un(n, 'abstractNumId'))]])), styles = Object.fromEntries(tous(sty, 'style').map((s) => [s.getAttribute('w:styleId'), s])), rang = {};
  const allume = (r, n) => { const e = un(un(r, 'rPr'), n); return !!e && !['0', 'false', 'none'].includes(val(e) ?? ''); };
  const ligne = (p) => {
    const R = tous(p, 'r'), texte = (r) => [...r.childNodes].map((x) => ({ t: x.textContent, tab: ' ', br: '\n', cr: '\n' }[x.localName] ?? '')).join(''), t = R.map(texte).join(''), pleins = R.filter((r) => texte(r).trim()), couleur = (r) => { const c = val(un(un(r, 'rPr'), 'color')); return !!c && !/^(auto|000000)$/i.test(c); };
    const fort = pleins.length > 0 && pleins.every((r) => allume(r, 'b') || allume(r, 'u') || allume(r, 'highlight') || couleur(r)), st = val(un(un(p, 'pPr'), 'pStyle')), np = un(un(p, 'pPr'), 'numPr') || un(styles[st], 'numPr'); let tete = '';
    if (np && t.trim()) { const id = val(un(np, 'numId')), niv = +(val(un(np, 'ilvl')) || 0), a = tous(nums[id], 'lvl').find((x) => +x.getAttribute('w:ilvl') === niv), genre = val(un(a, 'numFmt')) || 'bullet'; if (id !== '0') { const r = (rang[id] ||= []); r.length = niv + 1; r[niv] = (r[niv] || 0) + 1; tete = genre === 'bullet' || genre === 'none' ? '- ' : /etter/i.test(genre) ? `${LETTRE[(r[niv] - 1) % 8]}) ` : niv ? '- ' : `${r[niv]}. `; } }
    return t.split('\n').map((x, i) => ({ t: (i ? '' : tete) + x, fort }));
  };
  const lignes = [], tableaux = []; for (const e of un(doc, 'body')?.children || []) { if (e.localName === 'p') lignes.push(...ligne(e)); else if (e.localName === 'tbl') tableaux.push(tous(e, 'tr').map((r) => tous(r, 'tc').map((c) => tous(c, 'p').map((p) => tous(p, 't').map((x) => x.textContent).join('')).join(' ')))); else if (e.localName === 'sdt') tous(e, 'p').forEach((p) => lignes.push(...ligne(p))); }
  const A = questionsDuTexte(lignes), B = tableaux.flatMap((t) => questionsDuTableau(t).questions); if (B.length > A.questions.length) return { titre: A.titre || net(lignes.find((l) => l.t.trim())?.t).slice(0, 80), questions: B };
  if (!A.questions.length && tableaux.length) return questionsDuTexte(tableaux.flat(2).flatMap((c) => [c, ''])); return A;
}
async function excel(f) {
  const lire = await archive(f), mots = tous(await lire('xl/sharedStrings.xml'), 'si').map((s) => tous(s, 't').map((t) => t.textContent).join('')); let meilleur = { titre: '', questions: [] };
  for (let n = 1; n < 12; n++) {
    const s = await lire(`xl/worksheets/sheet${n}.xml`); if (!s) { if (n > 1) break; continue; }
    const R = tous(s, 'row').map((r) => { const l = []; for (const c of tous(r, 'c')) { const k = [...(c.getAttribute('r') || '').replace(/\d/g, '')].reduce((a, x) => a * 26 + x.charCodeAt(0) - 64, 0) - 1, v = un(c, 'v')?.textContent ?? '', t = c.getAttribute('t'); l[k < 0 ? l.length : k] = t === 's' ? mots[+v] || '' : t === 'inlineStr' ? tous(c, 't').map((x) => x.textContent).join('') : t === 'b' ? (v === '1' ? 'Vrai' : 'Faux') : v; } return Array.from(l, (x) => x ?? ''); });
    const q = questionsDuTableau(R); if (q.questions.length > meilleur.questions.length) meilleur = q;
  } return meilleur;
}

// ================= PDF =================
// La bibliothèque qui lit les PDF n'est chargée que si on en dépose un ; son empreinte est vérifiée, comme pour les autres
const PDF = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/', module_ = async (nom, integrity) => { const r = await fetch(PDF + nom, { integrity }); if (!r.ok) throw new Error('reseau'); return URL.createObjectURL(new Blob([await r.text()], { type: 'text/javascript' })); };
let pdfjs; const outilPdf = () => (pdfjs ||= (async () => { const [a, b] = await Promise.all([module_('pdf.min.mjs', 'sha384-+0ti2moQlmLN7WZHE2RHIf5lV8hHxhxEalN0il3YZceG26fUPyOkR0hp9daxk1i7'), module_('pdf.worker.min.mjs', 'sha384-ToeVvShCxKc6CEvhHeMt0Q8A06pSPDbAlngO9nokrDmh914gk/pYd0N7D0a4Lz2o')]), m = await import(a); m.GlobalWorkerOptions.workerSrc = b; return m; })().catch((e) => { pdfjs = null; throw e; }));
async function pdf(f) {
  let m; try { m = await outilPdf(); } catch { throw new Error('reseau'); } const d = await m.getDocument({ data: await f.arrayBuffer(), isEvalSupported: false }).promise, L = [];
  for (let n = 1; n <= Math.min(d.numPages, 60); n++) {
    const { items } = await (await d.getPage(n)).getTextContent(), rangs_ = []; for (const i of items) { if (!i.str && !i.hasEOL) continue; const y = i.transform[5], x = i.transform[4], r = rangs_.at(-1); if (r && Math.abs(r.y - y) < 3) { if (x - r.fin > 2 && !/\s$/.test(r.t)) r.t += ' '; r.t += i.str; r.fin = x + i.width; } else if (i.str.trim()) rangs_.push({ y, t: i.str, fin: x + i.width, h: i.height }); }
    rangs_.forEach((r, k) => { const a = rangs_[k - 1]; if (a && a.y - r.y > Math.max(a.h, r.h) * 2) L.push(''); if (!/^\s*(?:page\s*)?\d+\s*(?:\/|sur)?\s*\d*\s*$/i.test(r.t)) L.push(r.t); });
  } d.destroy(); if (!L.length) throw new Error('image'); return questionsDuTexte(L);
}

// ================= n'importe quel fichier =================
export const FORMATS = '.docx,.xlsx,.pdf,.csv,.tsv,.txt,.md,.json';
const texteDe = async (f) => { const o = await f.arrayBuffer(), t = new TextDecoder('utf-8').decode(o); return t.includes('\ufffd') ? new TextDecoder('windows-1252').decode(o) : t; }; // les vieux fichiers d'Excel ne sont pas en UTF-8
const SOUCIS = { illisible: 'Ce fichier est abîmé ou protégé par un mot de passe.', reseau: 'Pour lire un PDF, il faut une connexion à internet. Enregistre-le en Word, ou colle son texte.', image: 'Ce PDF ne contient que des images, comme un document scanné. Il faut un PDF dont on peut sélectionner le texte.', ancien: 'Ce format est trop ancien. Dans Word ou Excel, enregistre-le en .docx ou .xlsx.', inconnu: 'Ce type de fichier ne se convertit pas. Essaie un document Word, Excel, PDF, CSV ou texte.' };
// Rend { titre, questions }, ou { pickwizz } si le fichier est déjà un quiz du jeu. En cas de souci, l'erreur dit quoi faire
export async function convertir(f) {
  const x = f.name.toLowerCase().split('.').pop(); try {
    const r = x === 'docx' ? await word(f) : x === 'xlsx' ? await excel(f) : x === 'pdf' ? await pdf(f) : ['csv', 'tsv'].includes(x) ? questionsDuTableau(csv(await texteDe(f))) : ['txt', 'md'].includes(x) ? questionsDuTexte((await texteDe(f)).replace(/\*\*/g, '').split(/\r?\n/)) : x === 'json' ? await jeu(f) : null;
    if (!r) throw new Error(['doc', 'xls'].includes(x) ? 'ancien' : 'inconnu'); if (!r.titre) r.titre = net(f.name.replace(/\.[^.]+$/, '').replace(/_/g, ' ')); r.titre = r.titre.slice(0, 80); return r;
  } catch (e) { throw new Error(SOUCIS[e.message] || SOUCIS.illisible); }
}
async function jeu(f) { let o; try { o = JSON.parse(await f.text()); } catch { throw new Error('illisible'); } const r = questionsDunAutreJeu(o); if (r) return r; if (Array.isArray(o?.questions)) return { pickwizz: o, titre: o.titre, questions: [] }; throw new Error('inconnu'); }
