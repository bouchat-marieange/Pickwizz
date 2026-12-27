// Les formules des fiches : on les écrit simplement (x^2, H_2O, racine(x), a/b) ou comme en LaTeX (\frac{a}{b}), et elles deviennent du MathML,
// que Chrome, Edge, Firefox et Safari savent dessiner seuls. Aucune bibliothèque, aucun HTML venu du texte : l'arbre ne contient que des balises choisies ici.
// Un nœud : { n: 'mfrac', c: [nœuds] } ou { n: 'mi', t: 'x' }, avec ses attributs dans « a ».

const n = (nom, c, a) => ({ n: nom, c: c.filter(Boolean), ...(a && { a }) }), f = (nom, t, a) => ({ n: nom, t, ...(a && { a }) });
const mi = (t) => f('mi', t), droit = (t) => f('mi', t, { mathvariant: 'normal' }), mn = (t) => f('mn', t), mo = (t, a) => f('mo', t, a), texte = (t) => f('mtext', t), espace = (l) => n('mspace', [], { width: l });
const rang = (l) => (l.length === 1 ? l[0] : n('mrow', l));
// Dans un exposant ou un indice, une fraction s'écrit couchée : (1/2)^(t/T)
const coucher = (x) => { if (x.n === 'mrow' && !x.groupe) return { ...x, c: x.c.map(coucher) }; if (!x.oblique) return x; const p = (y) => (y.n === 'mrow' && y.c.some((z) => z.n === 'mo') ? n('mrow', [f('mo', '(', { stretchy: 'false' }), ...y.c, f('mo', ')', { stretchy: 'false' })]) : y); return n('mrow', [p(x.c[0]), { ...f('mo', '/', { lspace: '0', rspace: '0' }), dit: 'sur' }, p(x.c[1])]); };
const haute = (x) => ['mfrac', 'munder', 'mover', 'munderover', 'mtable', 'msqrt', 'mroot'].includes(x.n) || (x.c || []).some(haute); // une parenthèse ne grandit qu'autour de ce qui est haut

// ---------- le vocabulaire ----------
const GREC = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', omicron: 'ο', pi: 'π', rho: 'ρ', sigma: 'σ', varsigma: 'ς', tau: 'τ', upsilon: 'υ', phi: 'φ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω', Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Upsilon: 'Υ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω' };
const SIGNES = { infini: '∞', infty: '∞', degre: '°', degres: '°', circ: '∘', times: '×', cdot: '⋅', div: '÷', pm: '±', mp: '∓', leq: '≤', le: '≤', geq: '≥', ge: '≥', neq: '≠', ne: '≠', approx: '≈', simeq: '≃', sim: '∼', equiv: '≡', cong: '≅', propto: '∝', partial: '∂', nabla: '∇', forall: '∀', exists: '∃', nexists: '∄', in: '∈', notin: '∉', ni: '∋', subset: '⊂', subseteq: '⊆', supset: '⊃', supseteq: '⊇', cup: '∪', cap: '∩', emptyset: '∅', varnothing: '∅', setminus: '∖', land: '∧', wedge: '∧', lor: '∨', vee: '∨', neg: '¬', lnot: '¬', oplus: '⊕', otimes: '⊗', perp: '⊥', parallel: '∥', angle: '∠', to: '→', rightarrow: '→', longrightarrow: '⟶', leftarrow: '←', gets: '←', leftrightarrow: '↔', Rightarrow: '⇒', implies: '⇒', Leftarrow: '⇐', Leftrightarrow: '⇔', iff: '⇔', mapsto: '↦', uparrow: '↑', downarrow: '↓', rightleftharpoons: '⇌', ldots: '…', dots: '…', cdots: '⋯', vdots: '⋮', ddots: '⋱', prime: '′', hbar: 'ℏ', ell: 'ℓ', Re: 'ℜ', Im: 'ℑ', aleph: 'ℵ', star: '⋆', ast: '∗', bullet: '•', lbrace: '{', rbrace: '}', langle: '⟨', rangle: '⟩', lfloor: '⌊', rfloor: '⌋', lceil: '⌈', rceil: '⌉', mid: '|', vert: '|', Vert: '‖', backslash: '\\', therefore: '∴', because: '∵', square: '□', checkmark: '✓' };
const ESPACES = { ',': '.17em', ':': '.22em', ';': '.28em', '!': '-.17em', ' ': '.3em', quad: '1em', qquad: '2em' };
const FONCTIONS = new Set('sin cos tan cot sec csc arcsin arccos arctan sinh cosh tanh sh ch th ln log exp det dim ker deg arg pgcd ppcm gcd mod Vect rang tr'.split(' '));
const EN_ROMAIN = { Arcsin: 1, Arccos: 1, Arctan: 1, Ln: 1, Log: 1 };
const GRANDS = { somme: '∑', sum: '∑', produit: '∏', prod: '∏', integrale: '∫', int: '∫', iint: '∬', oint: '∮', lim: 'lim', limite: 'lim', max: 'max', min: 'min', sup: 'sup', inf: 'inf', bigcup: '⋃', bigcap: '⋂' };
const MOTS = new Set('et ou si où donc avec pour car alors soit sinon de du des la le les un une en au aux par sur est a pas and or if for'.split(' '));
const DOUBLES = { R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', C: 'ℂ', P: 'ℙ', K: '𝕂', D: '𝔻' };
// Une unité s'écrit droite, après un nombre et une espace : 9,81 m/s^2
const UNITES = new Set('m cm mm dm km µm μm nm pm g kg mg µg μg t s ms µs μs ns min h j A mA K C mol mmol cd N kN J kJ MJ W kW MW V kV mV Ω kΩ MΩ Hz kHz MHz GHz Pa hPa kPa MPa bar L l mL ml cL cl dL dl hL eV keV MeV GeV kWh Wh dB T mT Wb F µF nF pF lx rad sr Bq kBq MBq Sv mSv Gy ha cal kcal u'.split(' '));
const SEULES = new Set('km cm kg kWh Hz mol Pa eV'.split(' ')); // reconnues même sans nombre devant
const ELEMENTS = new Set('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' '));
const INDICES = '₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎', EXPOSANTS = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾', NORMAUX = '0123456789+-=()'; // ce que la palette insère dans un texte se comprend aussi ici
const RACINES = new Set(['racine', 'sqrt', 'rac']), CHAPEAUX = { vecteur: '→', vec: '→', overrightarrow: '→', barre: '¯', bar: '¯', overline: '¯', conj: '¯', chapeau: '^', hat: '^', widehat: '^', angle: '^', tilde: '~', point: '˙', dot: '˙', ddot: '¨' };
const FERME = { '(': ')', '[': ']', '⟨': '⟩', '⌊': '⌋', '⌈': '⌉' };

// ---------- chimie ----------
// Coupe « NaCl » en Na et Cl ; null si une partie n'est pas un élément
export function elements(mot) { const l = []; let i = 0; while (i < mot.length) { const deux = mot.slice(i, i + 2), un = mot[i]; if (deux.length === 2 && /[a-z]/.test(deux[1])) { if (!ELEMENTS.has(deux)) return null; l.push(deux); i += 2; } else { if (!ELEMENTS.has(un)) return null; l.push(un); i++; } } return l; }
// H_2O, CO_2, 2 H_2 + O_2 -> 2 H_2O : reconnu seul. « PV = nRT » n'en est pas, à cause du signe égal.
export function estChimie(s) {
  if (/\\ce\b|^\s*chimie\s*\(/.test(s)) return true; const t = s.replace(/\((?:aq|g|l|s)\)/g, ' ').replace(/(->|→)\s*[\^_]\{[^{}]*\}/g, '$1 '); if (/=(?!>)|["'|<≤≥∈√\\]|[*/]/.test(t.replace(/<=>|<->|⇌/g, ' '))) return false;
  const mots = t.match(/\p{L}+/gu); if (!mots) return false; const l = mots.map(elements); if (l.some((x) => !x)) return false;
  return /->|→|⟶|⇌|<=>|<->/.test(t) || l.some((x) => x.length > 1 || x[0].length > 1) || /(^|[^\p{L}])(?:H|N|O|F|I|P|S)(?:_\{?\d|[₀-₉])/u.test(t) || /^\s*(?:\{\})?[\^_]\{?\d/.test(t) || /\p{L}(?:_\{?\d\}?)?\^\{?\d?[+\-−]/u.test(t);
}

// ---------- lecture des signes ----------
const LONGS = ['<=>', '<->', '...', '->', '<-', '=>', '<=', '>=', '!=', '~=', '+-', '-+', '//', ':=', '||', '**'], TRADUITS = { '<=>': '⇔', '<->': '↔', '...': '…', '->': '→', '<-': '←', '=>': '⇒', '<=': '≤', '>=': '≥', '!=': '≠', '~=': '≈', '+-': '±', '-+': '∓', ':=': '≔', '||': '‖', '*': '×', '**': '×', '-': '−', '//': '/', "'": '′' };
export function signes(s) {
  const L = []; let i = 0, esp = false; const mettre = (k, v, long) => { L.push({ k, v, esp }); esp = false; i += long; };
  while (i < s.length) {
    const r = s.slice(i), c = [...r][0]; let m; if (/\s/.test(c)) { esp = true; i += c.length; continue; }
    if ((m = /^\d{1,3}(?:[ \u00A0\u202F]\d{3})+(?!\d)(?:[.,]\d+)?|^\d+(?:[.,]\d+)?/.exec(r))) { mettre('n', m[0].replace(/[ \u00A0]/g, '\u202F'), m[0].length); continue; }
    if ((m = /^\\([A-Za-z]+)[ ]?|^\\([^A-Za-z])/.exec(r))) { mettre('c', m[1] ?? m[2], m[0].length); continue; }
    if ((m = /^"([^"]*)"|^«\s?([^»]*?)\s?»/.exec(r))) { mettre('s', m[1] ?? m[2], m[0].length); continue; }
    if ((m = new RegExp(`^[${INDICES}]+`).exec(r))) { mettre('ind', [...m[0]].map((x) => NORMAUX[INDICES.indexOf(x)]).join(''), m[0].length); continue; }
    if ((m = new RegExp(`^[${EXPOSANTS}]+`).exec(r))) { mettre('exp', [...m[0]].map((x) => NORMAUX[EXPOSANTS.indexOf(x)]).join(''), m[0].length); continue; }
    if (/\p{Script=Greek}/u.test(c)) { mettre('g', c, c.length); continue; }
    if ((m = /^(?:(?!\p{Script=Greek})\p{L})+/u.exec(r))) { mettre('w', m[0], m[0].length); continue; }
    const l = LONGS.find((x) => r.startsWith(x)); mettre('o', l || c, (l || c).length);
  }
  return L;
}

// ---------- grammaire ----------
class Lecteur {
  constructor(s, chimie) { this.L = signes(s); this.i = 0; this.chimie = chimie; this.souci = ''; }
  get la() { return this.L[this.i]; } voir(k = 1) { return this.L[this.i + k]; }
  est(v, t = this.la) { return t?.k === 'o' && t.v === v; } mange(v) { if (!this.est(v)) return false; this.i++; return true; }
  signaler(t) { this.souci ||= t; }
  // Une suite de morceaux jusqu'à l'un des signes d'arrêt. « elan » : où commence le groupe collé, qui deviendra le haut d'une fraction (2x/3)
  suite(...arrets) {
    const L = []; let elan = 0;
    while (this.la) {
      const t = this.la; if (t.k === 'o' && arrets.includes(t.v)) break; if (t.k === 'c' && arrets.includes(`\\${t.v}`)) break;
      if (t.esp) elan = L.length;
      if (this.est('/') && L.length > elan) { this.i++; const haut = L.splice(elan), bas = this.scripts(this.atome(true)); if (!bas) this.signaler('Il manque le bas de la fraction.'); L.push({ ...n('mfrac', [this.nu(haut), bas ? this.nu([bas]) : n('mrow', [])]), oblique: true }); continue; }
      if (t.k === 'o' && ['^', '_'].includes(t.v) && L.length === elan) { const avant = this.devant(); if (avant) L.push(avant); continue; } // ^{14}_6C : l'exposant et l'indice passent devant
      const x = this.scripts(this.atome()); if (!x) break;
      const p = L.at(-1); if (x.n === 'mtext' && p?.n === 'mtext' && t.esp && !x.a && !p.a) { p.t += `\u00A0${x.t}`; continue; }
      if (x.n === 'mtext' && !x.a && p && t.esp && p.n !== 'mo') x.t = `\u00A0${x.t}`; else if (p?.n === 'mtext' && !p.a && t.esp && x.n !== 'mo') p.t += '\u00A0';
      L.push(x); if (x.n === 'mo') elan = L.length;
    }
    return L;
  }
  // Une parenthèse qui ne servait qu'à grouper disparaît : (a+b)/2, x^(n+1)
  nu(l) { return l.length === 1 && l[0].groupe ? rang(l[0].groupe) : rang(l); }
  bloc() { // l'argument d'une commande : {…}, (…) ou un seul morceau
    if (this.mange('{')) { const l = this.suite('}'); if (!this.mange('}')) this.signaler('Il manque une accolade fermante.'); return rang(l); }
    const x = this.atome(); return x ? this.nu([x]) : n('mrow', []);
  }
  brut() { let s = ''; if (!this.mange('{')) { const t = this.la; this.i++; return t?.v || ''; } let prof = 1; while (this.la) { if (this.est('{')) prof++; if (this.est('}') && !--prof) { this.i++; return s; } s += (this.la.esp && s ? ' ' : '') + (this.la.k === 'c' ? `\\${this.la.v}` : this.la.v); this.i++; } this.signaler('Il manque une accolade fermante.'); return s; }
  script() { // ce qui suit ^ ou _
    const t = this.la; if (!t) { this.signaler('Il manque un exposant ou un indice.'); return n('mrow', []); }
    if (this.est('{')) { this.i++; const l = this.suite('}'); if (!this.mange('}')) this.signaler('Il manque une accolade fermante.'); return coucher(rang(l)); }
    if (this.est('(')) return coucher(this.nu([this.atome()]));
    if (t.k === 'o' && ['+', '-', '−', '±', '*', "'", '′', '°', '∘'].includes(t.v)) { this.i++; const s = t.v === '*' ? '∗' : TRADUITS[t.v] || t.v, x = this.la; if (['+', '-', '−'].includes(t.v) && x && !x.esp && ['n', 'w', 'g', 'c'].includes(x.k) && !this.chimie) return n('mrow', [mo(s, { form: 'prefix' }), this.simple()]); return mo(s, { form: 'postfix', lspace: '0', rspace: '0' }); }
    const x = this.simple(); if (t.k === 'n' && this.chimie && this.la && !this.la.esp && this.la.k === 'o' && /^[+\-−]$/.test(this.la.v)) { const s = this.la.v; this.i++; return n('mrow', [x, mo(TRADUITS[s] || s, { form: 'postfix', lspace: '0' })]); } return x;
  }
  simple() { const t = this.la; if (t?.k === 'w' && !this.chimie) { this.i++; return t.v.length > 2 || UNITES.has(t.v) && t.v.length > 1 ? texte(t.v) : rang([...t.v].map(mi)); } return this.atome(true) || n('mrow', []); }
  scripts(x) {
    if (!x) return x; let bas = null, haut = null; if (x.n === 'mo' && !x.grand) { if (!this.la || this.la.esp || !/^[→⟶⇌]$/.test(x.t)) return x; x.grand = '→'; } // un signe ne porte pas d'exposant : dans « + ^4_2He », il est à l'hélium. Une flèche collée à « ^ » reçoit sa légende
    for (;;) {
      const t = this.la; if (!t || (t.esp && !['ind', 'exp'].includes(t.k) && !this.est('^') && !this.est('_'))) break;
      if (this.est('^') && !haut) { this.i++; haut = this.script(); } else if (this.est('_') && !bas) { this.i++; bas = this.script(); } else if (t.k === 'ind' && !bas) { this.i++; bas = this.petits(t.v); } else if (t.k === 'exp' && !haut) { this.i++; haut = this.petits(t.v); }
      else if ((this.est("'") || this.est('′')) && !haut) { let k = 0; while (this.mange("'") || this.mange('′')) k++; haut = mo(['′', '″', '‴'][Math.min(k, 3) - 1], { form: 'postfix', lspace: '0', rspace: '0' }); }
      else if (this.chimie && !x.n.startsWith('mo') && !t.esp && t.k === 'n' && x.colle && !bas) { this.i++; bas = mn(t.v); } // H2O, dans une formule de chimie
      else if (this.chimie && x.colle && !haut && !t.esp && t.k === 'o' && /^[+\-−]$/.test(t.v) && (!this.voir() || this.voir().esp || this.est(')', this.voir()))) { this.i++; haut = mo(TRADUITS[t.v] || t.v, { form: 'postfix', lspace: '0', rspace: '0' }); } // Na+
      else break;
    }
    if (!bas && !haut) return x; if (x.grand && x.grand !== '∫') return n(bas && haut ? 'munderover' : bas ? 'munder' : 'mover', [x, bas, haut]); return n(bas && haut ? 'msubsup' : bas ? 'msub' : 'msup', [x, bas, haut]);
  }
  petits(s) { return rang([...s.matchAll(/\d+|./g)].map(([x]) => (/\d/.test(x) ? mn(x) : mo(x === '-' ? '−' : x, { lspace: '0', rspace: '0' })))); }
  devant() { let bas = null, haut = null; while (this.la && (this.est('^') || this.est('_'))) { const v = this.la.v; this.i++; const x = this.script(); if (v === '^') haut ||= x; else bas ||= x; } const b = this.la && !this.la.esp ? this.scripts(this.atome()) : null; if (!b) { this.signaler('Un exposant ou un indice n’a rien devant lui.'); return n('msubsup', [n('mrow', []), bas || n('mrow', []), haut || n('mrow', [])]); } return n('mmultiscripts', [b, n('mprescripts', []), bas || n('mrow', []), haut || n('mrow', [])]); }
  // Un seul morceau. « apresBarre » : juste sous une barre de fraction ou dans un exposant, on ne cherche pas d'unité
  atome(apresBarre = false) {
    const t = this.la; if (!t) return null;
    if (t.k === 'n') { this.i++; const u = apresBarre || this.chimie ? null : this.unite(); return u ? n('mrow', [mn(t.v), espace('.22em'), ...u]) : mn(t.v); }
    if (t.k === 's') { this.i++; return texte(t.v); } if (t.k === 'g') { this.i++; return mi(t.v); } if (t.k === 'ind' || t.k === 'exp') { this.i++; const x = this.petits(t.v); return n(t.k === 'ind' ? 'msub' : 'msup', [n('mrow', []), x]); }
    if (t.k === 'w') return this.mot(); if (t.k === 'c') return this.commande();
    if (Object.hasOwn(FERME, t.v)) return this.parentheses(t.v, FERME[t.v]);
    if (t.v === '{') { this.i++; if (this.mange('}')) return n('mrow', []); const l = this.suite('}'); if (!this.mange('}')) { this.signaler('Il manque une accolade fermante.'); return n('mrow', [mo('{'), ...l]); } return n('mrow', [mo('{'), ...l, mo('}')]); }
    if (t.v === '|' || t.v === '‖' || t.v === '||') { const ici = this.i, s = this.souci; this.i++; const l = this.suite('|', '‖', '||', ')', ']', '}'); if (l.length && this.mange(t.v)) { const b = TRADUITS[t.v] || t.v; return n('mrow', [mo(b, { form: 'prefix', stretchy: 'true' }), ...l, mo(b, { form: 'postfix', stretchy: 'true' })]); } this.i = ici + 1; this.souci = s; return mo(TRADUITS[t.v] || t.v, { form: 'infix' }); }
    if (t.v === '√') { this.i++; return n('msqrt', [this.bloc()]); }
    this.i++; if (['∑', '∏', '∫', '∬', '∮', '⋃', '⋂'].includes(t.v)) return { ...mo(t.v), grand: t.v === '∫' || t.v === '∬' || t.v === '∮' ? '∫' : t.v }; if (t.v === '∞' || t.v === '°' || t.v === '∅' || t.v === 'ℏ') return droit(t.v); if (t.v === '%') return droit('\u202F%');
    if (t.v === '//') return mo('/', { lspace: '0', rspace: '0' }); if (this.chimie) { if (t.v === '->' || t.v === '→') return mo('⟶', { lspace: '.35em', rspace: '.35em' }); if (t.v === '<=>' || t.v === '<->') return mo('⇌', { lspace: '.35em', rspace: '.35em' }); if (t.v === '*' || t.v === '.') return mo('⋅'); }
    if (t.v === ')' || t.v === ']' || t.v === '}') this.signaler('Une parenthèse se ferme sans s’être ouverte.'); if (t.v === ',' || t.v === ';') return mo(t.v, { rspace: '.25em' }); return mo(TRADUITS[t.v] || t.v);
  }
  parentheses(a, b) { this.i++; const l = this.suite(b); if (!this.mange(b)) { this.signaler('Il manque une parenthèse fermante.'); return n('mrow', [mo(a), ...l]); } if (this.chimie && l.length === 1 && /^(aq|g|l|s)$/.test(l[0].t || '')) return texte(`(${l[0].t})`); const fixe = l.some(haute) ? undefined : { stretchy: 'false' }, x = n('mrow', [mo(a, fixe), ...l, mo(b, fixe)]); if (a === '(') x.groupe = l; x.colle = true; return x; }
  // racine(3 ; x) : les arguments d'une fonction écrite en toutes lettres
  arguments() { if (!this.est('(') || this.la.esp) return null; this.i++; const L = []; for (;;) { L.push(this.suite(';', ')')); if (this.mange(';')) continue; if (!this.mange(')')) this.signaler('Il manque une parenthèse fermante.'); return L; } }
  unite() { // après un nombre et une espace, une unité entière ; sinon on revient en arrière
    const ici = this.i, L = []; if (!this.la?.esp) return null; const une = () => { const t = this.la, deg = this.est('°') && this.voir()?.k === 'w' && ['C', 'F'].includes(this.voir().v) && !this.voir().esp; if (deg) { this.i += 2; return droit(`°${this.L[this.i - 1].v}`); } if (!t || !((t.k === 'w' && UNITES.has(t.v)) || (t.k === 'g' && t.v === 'Ω'))) return null; this.i++; let x = droit(t.v); if (this.est('^') && !this.la.esp) { this.i++; const ch = this.chimie; x = n('msup', [x, this.script()]); this.chimie = ch; } else if (this.la?.k === 'exp') { x = n('msup', [x, this.petits(this.la.v)]); this.i++; } return x; };
    const u = une(); if (!u) { this.i = ici; return null; } L.push(u); while (this.la && ['/', '*', '·', '⋅', '.'].includes(this.la.v) && this.la.k === 'o') { const s = this.la.v, la = this.i; this.i++; const v = une(); if (!v) { this.i = la; break; } const o = mo(s === '/' ? '/' : '⋅', { lspace: '.05em', rspace: '.05em' }); if (s === '/') { o.dit = 'par'; (v.n === 'msup' ? v.c[0] : v).seul = true; } L.push(o, v); }
    const t = this.la; if (t && !(t.k === 'o' && !['(', '^', '_', '/', '['].includes(t.v)) && !(t.k === 'w' && t.v.length > 3)) { this.i = ici; return null; } return L;
  }
  grand(nom) { const s = GRANDS[nom], a = s.length > 1 ? { ...mo(s, { movablelimits: 'true' }), grand: s } : { ...mo(s), grand: '∫∬∮'.includes(s) ? '∫' : s }; const L = this.arguments(); if (!L) return s.length > 1 && !this.est('_') && !this.est('^') ? droit(s) : a; const corps = L.pop(), int = a.grand === '∫'; if (!L.length) return n('mrow', [a, n('mrow', [mo('('), ...corps, mo(')')])]); const [bas, haut] = L.map(rang), signe = n(haut ? (int ? 'msubsup' : 'munderover') : int ? 'msub' : 'munder', [a, bas, haut]); return n('mrow', [signe, ...corps]); }
  chapeau(nom, x) { const s = CHAPEAUX[nom]; return n('mover', [x, mo(s, { stretchy: ['→', '¯', '^'].includes(s) ? 'true' : 'false' })], { accent: 'true' }); }
  grille(L, a, b, sens = 'center') { const t = n('mtable', L.map((r) => n('mtr', r.map((c) => n('mtd', c)))), sens === 'center' ? {} : { columnalign: sens }); return n('mrow', [a && mo(a, { stretchy: 'true', form: 'prefix' }), t, b && mo(b, { stretchy: 'true', form: 'postfix' })]); }
  lignes(fin) { const R = [[]]; for (;;) { R.at(-1).push(this.suite(',', ';', fin)); if (this.mange(',')) continue; if (this.mange(';')) { R.push([]); continue; } if (!this.mange(fin)) this.signaler('Il manque une parenthèse fermante.'); return R; } }
  mot() {
    const t = this.la, v = t.v, suivant = this.voir(), appel = suivant && this.est('(', suivant) && !suivant.esp; this.i++;
    if (v === 'chimie' && appel) { const avant = this.chimie; this.chimie = true; const L = this.arguments(); this.chimie = avant; return rang(L.flat()); }
    if (this.chimie) { const l = elements(v); if (!l) return texte(v); if (l.length > 1) { this.i--; this.L.splice(this.i, 1, ...l.map((x, k) => ({ k: 'w', v: x, esp: k ? false : t.esp }))); this.i++; } return { ...droit(l[0]), colle: true }; }
    if (appel && RACINES.has(v)) { const L = this.arguments(); return L.length > 1 ? n('mroot', [rang(L[1]), rang(L[0])]) : n('msqrt', [rang(L[0])]); }
    if (appel && Object.hasOwn(CHAPEAUX, v)) return this.chapeau(v, rang(this.arguments()[0]));
    if (appel && v === 'abs') return n('mrow', [mo('|', { form: 'prefix', stretchy: 'true' }), ...this.arguments().flat(), mo('|', { form: 'postfix', stretchy: 'true' })]);
    if (appel && v === 'norme') return n('mrow', [mo('‖', { form: 'prefix', stretchy: 'true' }), ...this.arguments().flat(), mo('‖', { form: 'postfix', stretchy: 'true' })]);
    if (appel && v === 'binom') { const L = this.arguments(); return n('mrow', [mo('('), n('mfrac', [rang(L[0]), rang(L[1] || [])], { linethickness: '0' }), mo(')')]); }
    if (appel && v === 'frac') { const L = this.arguments(); return n('mfrac', [rang(L[0]), rang(L[1] || [])]); }
    if (appel && v === 'matrice') { this.i++; return this.grille(this.lignes(')'), '(', ')'); }
    if (appel && v === 'systeme') { this.i++; return this.grille(this.lignes(')'), '{', '', 'left'); }
    if (Object.hasOwn(GRANDS, v) && !['sup', 'inf'].includes(v)) return this.grand(v); if (FONCTIONS.has(v) || Object.hasOwn(EN_ROMAIN, v)) return this.fonction(v);
    if (Object.hasOwn(GREC, v)) return mi(GREC[v]); if (['infini', 'degre', 'degres'].includes(v)) return droit(SIGNES[v]); if (v === 'fois') return mo('×'); if (v === 'appartient') return mo('∈');
    if ((v === 'l' || v === 'd') && this.est("'") && !this.la.esp && this.voir()?.k === 'w' && this.voir().v.length > 3) { this.i++; const m = this.la.v; this.i++; return texte(`${v}’${m}`); }
    const avant = this.L[this.i - 2], apresTexte = avant?.k === 'w' && avant.v.length > 3 && t.esp && v.length > 1; if (MOTS.has(v) && v !== 'a' || apresTexte || v.length > 3) return texte(v); if (SEULES.has(v)) return droit(v);
    if (v.length === 1) return mi(v); // « mc^2 » : l'exposant ne porte que sur la dernière lettre
    const l = [...v]; this.i--; this.L.splice(this.i, 1, ...l.map((x, k) => ({ k: 'w', v: x, esp: k ? false : t.esp }))); this.i++; return mi(l[0]);
  }
  fonction(v) { const x = droit(v); let haut = null, bas = null; if (this.est('^')) { this.i++; haut = this.script(); } if (this.est('_')) { this.i++; bas = this.script(); } const s = haut || bas ? n(haut && bas ? 'msubsup' : haut ? 'msup' : 'msub', [x, bas, haut]) : x; return this.la && !this.est('(') && !(this.la.k === 'o') ? n('mrow', [s, espace('.17em')]) : s; }
  commande() {
    const v = this.la.v; this.i++; if (Object.hasOwn(ESPACES, v)) return espace(ESPACES[v]);
    if (['frac', 'dfrac', 'tfrac', 'cfrac'].includes(v)) { const a = this.bloc(), b = this.bloc(); return n('mfrac', [a, b]); } if (v === 'binom') { const a = this.bloc(), b = this.bloc(); return n('mrow', [mo('('), n('mfrac', [a, b], { linethickness: '0' }), mo(')')]); }
    if (v === 'sqrt') { let i = null; if (this.mange('[')) { i = rang(this.suite(']')); this.mange(']'); } const x = this.bloc(); return i ? n('mroot', [x, i]) : n('msqrt', [x]); }
    if (['text', 'mathrm', 'textrm', 'operatorname', 'mbox', 'textbf', 'textit'].includes(v)) { const s = this.brut(); return v === 'mathrm' || v === 'operatorname' ? droit(s) : texte(s); } if (v === 'mathbf' || v === 'boldsymbol') { const x = this.bloc(); return n('mrow', [x], { style: 'font-weight:bold' }); } if (v === 'mathbb') { const s = this.brut(); return droit([...s].map((x) => DOUBLES[x] || x).join('')); } if (v === 'mathcal' || v === 'mathit') return this.bloc();
    if (v === 'ce') { const s = this.brut(), l = new Lecteur(s.replace(/\\/g, ''), true); const r = rang(l.suite()); if (l.souci) this.signaler(l.souci); return r; }
    if (v === 'left' || v === 'right' || v === 'big' || v === 'Big' || v === 'bigl' || v === 'bigr') { const t = this.la; if (!t) return null; if (v === 'left') { const o = t.k === 'c' ? SIGNES[t.v] || t.v : t.v; this.i++; const l = this.suite('\\right'); let b = ''; if (this.la) { this.i++; const x = this.la; this.i++; b = x ? (x.k === 'c' ? SIGNES[x.v] || x.v : x.v) : ''; } else this.signaler('Il manque \\right.'); return n('mrow', [o !== '.' && mo(o, { form: 'prefix', stretchy: 'true' }), ...l, b && b !== '.' && mo(b, { form: 'postfix', stretchy: 'true' })]); } return this.atome(); }
    if (v === 'begin') { const e = this.brut().replace('*', ''), R = [[]]; for (;;) { R.at(-1).push(this.suite('&', '\\\\', '\\end')); if (this.mange('&')) continue; if (this.la?.k === 'c' && this.la.v === '\\') { this.i++; R.push([]); continue; } if (this.la) { this.i++; this.brut(); } else this.signaler('Il manque \\end.'); break; } if (R.length > 1 && R.at(-1).every((c) => !c.length)) R.pop(); const [a, b] = { pmatrix: ['(', ')'], bmatrix: ['[', ']'], vmatrix: ['|', '|'], cases: ['{', ''] }[e] || ['', '']; return this.grille(R, a, b, e === 'cases' || e.startsWith('align') ? 'left' : 'center'); }
    if (Object.hasOwn(CHAPEAUX, v) && v !== 'angle') return this.chapeau(v, this.bloc()); if (Object.hasOwn(GRANDS, v)) return this.grand(v); if (FONCTIONS.has(v)) return this.fonction(v); if (Object.hasOwn(GREC, v)) return mi(GREC[v]);
    if (v === 'infty' || v === 'emptyset' || v === 'varnothing' || v === 'hbar' || v === 'ell') return droit(SIGNES[v]); if (v === '{' || v === 'lbrace') { const l = this.suite('\\}', '\\rbrace'); if (this.la) this.i++; else this.signaler('Il manque une accolade fermante.'); return n('mrow', [mo('{'), ...l, mo('}')]); }
    if (Object.hasOwn(SIGNES, v)) return mo(SIGNES[v]); if (v === 'displaystyle' || v === 'limits') return this.la ? this.atome() : null; if (/^[A-Za-z]+$/.test(v)) { this.signaler(`Je ne connais pas « \\${v} ».`); return texte(v); } return mo(v);
  }
}

// L'arbre d'une formule, et ce qui cloche s'il y a lieu. Ne lève jamais d'erreur : une formule en cours de frappe s'affiche comme elle peut.
export function lireFormule(s) {
  s = String(s ?? '').slice(0, 600).replace(/^\s*\$+|\$+\s*$/g, ''); const chimie = estChimie(s) && !/\\ce\b|^\s*chimie\s*\(/.test(s), l = new Lecteur(s, chimie), L = [];
  let garde = 0; while (l.la && garde++ < 700) { const i = l.i; L.push(...l.suite()); if (l.i === i) { L.push(mo(l.la.v)); l.i++; } }
  return { arbre: n('mrow', L), souci: l.souci, chimie };
}

// ---------- sorties ----------
const ech = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const VIDES = new Set(['mspace', 'mprescripts']);
export const enXML = (x) => `<${x.n}${Object.entries(x.a || {}).map(([k, v]) => ` ${k}="${ech(v)}"`).join('')}${VIDES.has(x.n) ? '/>' : `>${x.t !== undefined ? ech(x.t) : (x.c || []).map(enXML).join('')}</${x.n}>`}`;
const NS = 'http://www.w3.org/1998/Math/MathML';
const enNoeud = (x, d) => { const e = d.createElementNS(NS, x.n); for (const [k, v] of Object.entries(x.a || {})) e.setAttribute(k, v); if (x.t !== undefined) e.textContent = x.t; else for (const c of x.c || []) e.append(enNoeud(c, d)); return e; };
export function formule(s, { bloc = false, doc = document } = {}) { const { arbre, souci } = lireFormule(s), m = doc.createElementNS(NS, 'math'); if (bloc) { m.setAttribute('display', 'block'); } m.setAttribute('alttext', direFormule(s)); m.append(enNoeud(arbre, doc)); if (souci) m.dataset.souci = souci; return m; }

// ---------- lecture à voix haute ----------
const DITS = { '+': 'plus', '−': 'moins', '-': 'moins', '×': 'fois', '⋅': 'fois', '÷': 'divisé par', '/': 'sur', '=': 'égale', '≠': 'différent de', '≈': 'environ égal à', '<': 'inférieur à', '>': 'supérieur à', '≤': 'inférieur ou égal à', '≥': 'supérieur ou égal à', '±': 'plus ou moins', '→': 'tend vers', '⟶': 'donne', '⇌': 'est en équilibre avec', '⇒': 'implique', '⇔': 'équivaut à', '∈': 'appartient à', '∉': 'n’appartient pas à', '⊂': 'inclus dans', '∪': 'union', '∩': 'inter', '∞': 'l’infini', '∑': 'somme', '∏': 'produit', '∫': 'intégrale', '…': 'et ainsi de suite', '°': 'degrés', '∂': 'd rond', '∇': 'nabla', '∀': 'pour tout', '∃': 'il existe', '(': '', ')': '', '[': '', ']': '', '{': '', '}': '', '|': '', ',': ',', ';': ',', '′': 'prime', '∅': 'ensemble vide', ':': 'tel que' };
const GRECS = Object.fromEntries(Object.entries(GREC).filter(([k]) => !k.startsWith('var')).map(([k, v]) => [v, k.toLowerCase()])), UNITE_DITE = { m: 'mètres', km: 'kilomètres', cm: 'centimètres', mm: 'millimètres', kg: 'kilos', g: 'grammes', s: 'secondes', h: 'heures', min: 'minutes', N: 'newtons', J: 'joules', W: 'watts', V: 'volts', A: 'ampères', K: 'kelvins', Hz: 'hertz', Pa: 'pascals', '°C': 'degrés', L: 'litres', l: 'litres' };
function parler(x, chimie) {
  const c = x.c || [], p = (y) => parler(y, chimie), tous = (l) => l.map((y, i) => (y.groupe && !chimie && i && ['mi', 'msup'].includes(l[i - 1].n) ? `de ${p(y)}` : p(y))).filter(Boolean).join(' ');
  if (x.dit) return x.dit; if (x.seul && UNITE_DITE[x.t]) return UNITE_DITE[x.t].replace(/s$/, '');
  if (x.n === 'mn') return x.t; if (x.n === 'mtext') return x.t.replace(/\u00A0/g, ' '); if (x.n === 'mo') return DITS[x.t] ?? x.t; if (x.n === 'mi') return GRECS[x.t] || DITS[x.t] || (x.a && !chimie && UNITE_DITE[x.t]) || (chimie ? [...x.t].join('') : x.t); if (x.n === 'mspace' || x.n === 'mprescripts') return '';
  if (x.n === 'mfrac') return x.a?.linethickness ? `${p(c[1])} parmi ${p(c[0])}` : `${p(c[0])} sur ${p(c[1])}`; if (x.n === 'msqrt') return `racine de ${tous(c)}`; if (x.n === 'mroot') return `racine ${p(c[1]) === '3' ? 'cubique' : `${p(c[1])}e`} de ${p(c[0])}`;
  if (x.n === 'msup') { const e = p(c[1]); return `${p(c[0])} ${chimie || e === 'prime' ? e : e === '2' ? 'au carré' : e === '3' ? 'au cube' : `exposant ${e}`}`; } if (x.n === 'msub') return `${p(c[0])} ${chimie || /^\d+$/.test(p(c[1])) ? '' : 'indice '}${p(c[1])}`; if (x.n === 'msubsup') return c[0].grand ? `${p(c[0])} de ${p(c[1])} à ${p(c[2])} de` : `${p(c[0])} ${p(c[1])} ${chimie ? p(c[2]) : p(c[2]) === '2' ? 'au carré' : `exposant ${p(c[2])}`}`;
  if (x.n === 'munderover') return `${p(c[0])} pour ${p(c[1])} jusqu’à ${p(c[2])} de`; if (x.n === 'munder') return c[0].t === 'lim' ? `limite quand ${p(c[1])} de` : `${p(c[0])} pour ${p(c[1])} de`; if (x.n === 'mover') return `${c[1]?.t === '→' ? 'vecteur ' : ''}${p(c[0])}`; if (x.n === 'mmultiscripts') return `${p(c[0])} ${p(c[3])}`; return tous(c);
}
export function direFormule(s) { const { arbre, chimie } = lireFormule(s); return parler(arbre, chimie || /\\ce\b|chimie\(/.test(String(s))).replace(/\s+/g, ' ').replace(/ ,/g, ',').trim(); }
