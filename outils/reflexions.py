"""Dix musiques d'ambiance pour réfléchir, sans nappe : guitare, piano jazz, contrebasse, vibraphone, marimba.
    python outils/reflexions.py [nom…] [dossier]      (numpy et ffmpeg nécessaires ; les MP3 vont dans son/)
La règle du jeu : que des sons pincés ou frappés, qui s'éteignent d'eux-mêmes ; du silence entre les phrases ; une petite pièce autour, pas une cathédrale."""
import numpy as np, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import musiques as base
from musiques import SR, TAU, hz, n, A, Piste, garde, sinus, adoucir, basse, lames, finir

PIECES = {'jasmin': 'Thé au jasmin', 'dimanche': 'Dimanche lent', 'page': 'Page blanche', 'fenetre': 'Fenêtre ouverte', 'rue': 'Rue calme', 'matin': 'Petit matin', 'fil': 'Le fil des idées', 'valse': 'Valse du soir', 'tilleuls': 'Sous les tilleuls', 'galets': 'Galets'}
base.TITRES.update(PIECES)

# ================= deux instruments joués de près =================
CAISSE = ((102, 20, 1.5), (204, 26, 1.4), (283, 34, .8), (408, 48, .9), (562, 70, .6), (765, 110, .5), (1120, 230, .35))  # les résonances d'une caisse de guitare : fréquence, largeur, force
def bois(f): return (0.45 + sum(g / (1 + ((f - c) / l) ** 2) for c, l, g in CAISSE)) / np.sqrt(1 + (f / 2600) ** 2)
def modes(r, L, F, tau, v):  # le petit choc du bois sous la corde
    k = np.arange(int(L * SR)) / SR; return v * sum(sinus(f * r.uniform(.985, 1.015), k, r.random() * 6) * np.exp(-k / (tau * (110 / f) ** .35)) for f in F) * (1 - np.exp(-k / .0025)) * np.clip((L - k) / .02, 0, 1)

def guitare(P, t, m, d=2.4, v=.4, pan=0.0, env=.32, jazz=False):
    """Cordes de nylon au bout des doigts, ou guitare de jazz jouée au pouce. Trois attaques différentes par note : jamais deux fois tout à fait la même."""
    r = P.r; t += r.normal(0, .007); v *= 1 + r.normal(0, .07); niv = min(3, max(1, round(v * 6))); x = garde(('gui', m, niv, jazz, int(r.integers(3))), lambda: corde(r, m, niv / 6, jazz)); k = np.arange(min(len(x), int((d + .5) * SR))) / SR
    P.pose(t, x[:len(k)] * np.where(k < d, 1, np.exp(-(k - d) * 13)) * np.clip((k[-1] - k) / .08, 0, 1) * .3, pan, env, v)
def corde(r, m, v, jazz):
    f0 = hz(m); s0 = (.95 if jazz else 1.2) * (f0 / 110) ** .45; T = min(5.5, 7.5 / s0); k = np.arange(int(T * SR)) / SR; x = np.zeros(len(k)); ou = r.uniform(.19, .27); doigt = (1100 + 1900 * v) if jazz else (2100 + 5200 * v)
    for q in range(1, int(min(26, 7000 / f0)) + 1):
        f = f0 * q * np.sqrt(1 + .00004 * q * q); a = abs(np.sin(np.pi * q * ou)) / q * np.exp(-(f / doigt) ** 1.3) * 10 ** (r.normal(0, 1.4) / 20) * (abs(np.sin(np.pi * q * .24)) + .15 if jazz else bois(f)); s = s0 + (1.3e-6 if jazz else 2.4e-6) * f * f; u = k[:int(min(T, 7.5 / s) * SR)]
        if a < 2e-4: continue
        x[:len(u)] += a * (.68 * sinus(f, u, r.random() * .5) * np.exp(-u * s * 1.55) + .32 * sinus(f + r.uniform(.12, .4), u, r.random() * 2) * np.exp(-u * s * .8))
    x *= 1 - np.exp(-k / (.0035 if jazz else .0022)); x /= np.sqrt((x[:int(.25 * SR)] ** 2).mean()) ** .7 * 3.2
    b = modes(r, .22, (101, 198, 281, 402), .035, .022 if jazz else .05); x[:len(b)] += b; e = adoucir(r.normal(0, 1, 1500), 2600) * np.hanning(1500); x[:1500] += e * (.008 if jazz else .02); return x * np.clip((T - k) / .3, 0, 1)

def clavier(P, t, m, d, v=.4, env=.3):
    """Piano de bar, couvercle fermé : trois cordes par note, un timbre un peu différent à chaque touche, le choc sourd du mécanisme."""
    r = P.r; t += r.normal(0, .008); v *= 1 + r.normal(0, .07); niv = min(4, max(1, round(v * 7))); x = garde(('clav', m, niv, int(r.integers(2))), lambda: touche(r, m, niv / 7)); k = np.arange(min(len(x), int((d + .8) * SR))) / SR
    P.pose(t, x[:len(k)] * (np.where(k < d, 1, np.exp(-(k - d) * (10 + 4 * (m < 50)))) * np.clip((k[-1] - k) / .1, 0, 1))[:, None] * .2, 0, env, v ** 1.25)
def touche(r, m, v):
    f0 = hz(m); c = np.random.default_rng(m * 13 + 5); T = min(7.0, 6.5 * (220 / f0) ** .45); k = np.arange(int(T * SR)) / SR; x = np.zeros((len(k), 2)); B = .00026 * 2 ** ((m - 60) / 11); g = np.clip((m - 64) / 40, -.45, .45)
    for q in range(1, int(min(18, 6500 / f0)) + 1):
        f = f0 * q * np.sqrt(1 + B * q * q); a = np.exp(-(q - 1) * (.95 - .75 * v) * (.55 + f0 / 900)) * (.3 + .7 * abs(np.sin(np.pi * q * .121)) / .37 * min(1, .37 + q * .06)) / q ** .3 * 10 ** (c.normal(0, 2.2) / 20) / (1 + (65 / f) ** 2)
        if a < 3e-4 or f > 7500: continue
        s = 6.9 / T * (1 + .34 * (q - 1)) + 9e-7 * f * f; u = k[:int(min(T, 8.5 / s) * SR)]; vite, lent = np.exp(-u * s * 2.1), np.exp(-u * s * .8); de = f * .00023 * c.normal(0, 1, 3); S = [sinus(f + z, u, p) for z, p in zip(de, (.1, .5, 1.0))]; y = a * (S[0] * (.5 * vite + .12 * lent) + S[1] * (.3 * vite + .1 * lent)); z = a * S[2] * (.24 * vite + .13 * lent)
        x[:len(u), 0] += y * (1 - g * .5) + z * .9; x[:len(u), 1] += y * (1 + g * .5) - z * .35
    x *= ((1 - np.exp(-k / (.006 - .005 * v))) * np.clip((T - k) / .4, 0, 1))[:, None]; b = modes(r, .2, (84, 126, 171, 243, 330), .028, .035 * (.5 + v)); x[:len(b)] += b[:, None]; return x

def balai(P, t, v=.2, long=.14):  # l'extrémité d'un balai sur une peau, de loin
    N = 9000; k = np.arange(N) / SR; b = P.r.normal(0, 1, N); b = adoucir(b, 4200) - adoucir(b, 900); P.pose(t + P.r.normal(0, .01), b / b.std() * np.exp(-k / long * 2.4) * np.clip(k / .04, 0, 1) ** 2 * np.clip((k[-1] - k) / .04, 0, 1) * .03, .2, .3, v)

# ================= la main du musicien =================
class Mesure:
    """Des temps aux secondes : la phrase ralentit d'un rien avant de repartir."""
    def __init__(self, tempo, temps=4, phrase=4, retient=.25): self.q = 60 / tempo; self.t = temps; self.N = temps * phrase; self.a = retient
    def __call__(self, b, x=0.0): y = b * self.t + x; p = y / self.N; return .35 + self.q * (y + self.a * (np.floor(p) + (p % 1) ** 5))
def grille(s): return [(A(g), A(d)) for g, d in (x.split('|') for x in s.split('/'))]
def ligne(s): return [[(float(x), n(m), float(l)) for x, m, l in (e.split() for e in b.split(',') if e.strip())] for b in s.split('/')]
arc = lambda i, N, bas=.8: bas + (1 - bas) * np.sin(np.pi * (i + .5) / N)

def accord(P, joue, t, L, d, v, roule=.02, **k):  # les notes d'un accord ne tombent jamais ensemble
    for i, m in enumerate(L): joue(P, t + i * roule * P.r.uniform(.6, 1.5), m, d - i * roule, v * (1 + .05 * i), **k)
def chanter(P, joue, M, b, phrase, v, tard=.015, orne=0.0, manque=0.0, **k):  # une mélodie : un peu en arrière du temps, plus appuyée au milieu de la mesure, avec parfois une petite note avant
    for x, m, l in phrase:
        if manque and P.r.random() < manque: continue
        t = M(b, x) + abs(P.r.normal(tard, .01)); w = v * (.86 + .2 * np.sin(np.pi * min(1, (x + .6) / M.t)))
        if orne and l >= 1 and P.r.random() < orne: joue(P, t - .075, m - 2, .07, w * .45, **k)
        joue(P, t, m, l * M.q * 1.04 + .12, w, **k)

# ================= les dix pièces =================
def jasmin(D):
    """Fa majeur. Piano seul, une ballade qui prend son temps."""
    M = Mesure(58, retient=.35); a = grille('F2 C3|A3 E4 G4/D2 A2|F3 C4 E4/G2 D3|F3 Bb3 D4/C2 G2|Bb3 D4 F4/A2 E3|G3 C4 E4/D2 A2|F#3 C4 E4/G2 D3|Bb3 D4 F4/C2 G2|Bb3 D4 E4'); z = grille('Bb1 F2|A3 D4 F4/A1 E2|G3 C4 E4/G1 D2|F3 Bb3 D4/F2 C3|A3 E4 G4/Eb2 Bb2|G3 D4 F4/D2 A2|F3 C4 E4/G2 D3|F3 Bb3 D4/C2 G2|Bb3 D4 F4')
    ma = ligne('1.62 C5 .38,2 D5 2/0 C5 1.5,2.62 A4 1.3/1 D5 1,2 F5 .62,2.62 D5 1.3/0 C5 3/1.62 E5 .38,2 G5 1.6/0 E5 1,1 D5 .62,1.62 C5 2/1 Bb4 .9,2 A4 .62,2.62 D5 1.3/0 G4 3'); mz = ligne('1 F5 1,2 D5 2/.62 E5 1,2 C5 2/1 D5 .62,1.62 F5 .38,2 A5 2/0 G5 3/1 F5 1,2 Bb5 1.6/0 A5 1,1.62 F5 .3,2 E5 2/1 D5 1,2.62 F5 1.3/0 D5 1,1 C5 2.5')
    S = [(a[:2], None), (a, ma), (z, mz), (a, ma), (a[-4:], None)]; N = sum(len(g) for g, _ in S); P = Piste(M(N) + 9, 211); b = 0
    for s, (G, L) in enumerate(S):
        for i, (g, d) in enumerate(G):
            f = arc(b, N); clavier(P, M(b), g[0], 3.7 * M.q, .4 * f); clavier(P, M(b, [1, .62, 1][i % 3]), g[1], 2.8 * M.q, .24 * f); accord(P, clavier, M(b, [1.62, 1, 2][i % 3]), d, 2.1 * M.q, .22 * f, .03)
            if i % 4 == 2: accord(P, clavier, M(b, 3.62), d[1:], .5 * M.q, .15 * f)
            if L: chanter(P, clavier, M, b, L[i], .46 * f, .02, .16, .12 if s == 3 else 0)
            b += 1
    for i, m in enumerate(A('F2 C3 A3 E4 G4 C5')): clavier(P, M(b) + i * .13, m, 7, .33 - .02 * i)
    finir(P, 'jasmin', D, 1.5, .5, .08, 0.8, -25)

def dimanche(D):
    """Sol majeur. Guitare de jazz au pouce et contrebasse."""
    M = Mesure(62, retient=.2); a = grille('G1 D2|F#3 B3 D4/E2 B1|G3 B3 D4/A1 E2|G3 C4 E4/D2 A1|F#3 C4 E4/B1 F#2|A3 D4 F#4/E2 B1|G#3 D4 F#4/A1 E2|G3 C4 E4/D2 A1|G3 C4 E4'); z = grille('C2 G2|B3 E4 G4/B1 F#2|A3 D4 F#4/A1 E2|G3 C4 E4/G1 D2|F#3 B3 D4/F#1 C2|A3 C4 E4/B1 F#2|A3 D#4 F#4/E2 B1|G3 D4 F#4/D2 A1|F#3 C4 E4')
    ma = ligne('0 D5 1.5,2 B4 .62,2.62 A4 1.3/1 B4 1,2 D5 .62,2.62 E5 1.3/0 C5 1,1.62 B4 .38,2 E5 2/1 A4 1,2 B4 2/0 D5 1,1.62 F#5 .38,2 E5 1.6/0 D5 1,1 B4 2.5/1 C5 .62,1.62 D5 .38,2 E5 2/0 D5 1,1 A4 2.5'); mz = ligne('1 G5 1,2 E5 2/0 F#5 1.5,2 D5 1.6/1 E5 .62,1.62 C5 .38,2 B4 2/0 D5 3/1 E5 1,2 C5 1.6/0 B4 1,1.62 D#5 .38,2 F#5 1.6/0 E5 1,1 F#5 .62,1.62 D5 2/0 E5 1,2 A4 1.6')
    S = [(a[:4], None), (a, ma), (z, mz), (a, ma), (a[-4:], None)]; N = sum(len(g) for g, _ in S); P = Piste(M(N) + 8, 223); b = 0
    for s, (G, L) in enumerate(S):
        for i, (g, d) in enumerate(G):
            f = arc(b, N); basse(P, M(b), g[0], 1.7 * M.q, .2 * f); basse(P, M(b, 2), g[1], 1.4 * M.q, .15 * f)
            accord(P, guitare, M(b, [.02, 1, .62][i % 3]), d, 2.4 * M.q, .3 * f, .024, pan=-.18, jazz=True)
            if i % 2 and not (L and L[i][-1][0] > 2.4): accord(P, guitare, M(b, 2.62), d[1:], 1.1 * M.q, .2 * f, .016, pan=-.18, jazz=True)
            if L: chanter(P, guitare, M, b, L[i], .5 * f, .02, .14, .14 if s == 3 else 0, pan=.12, jazz=True)
            b += 1
    basse(P, M(b), n('G1'), 3.5, .2); accord(P, guitare, M(b), A('F#3 B3 D4 A4'), 5, .3, .06, jazz=True)
    finir(P, 'dimanche', D, 1.3, .42, .08, 1.1, -25)

def page(D):
    """Ré majeur. Deux mains de piano, l'une qui se balance, l'autre qui hésite."""
    M = Mesure(52, retient=.4); a = grille('D2 A2|F#3 C#4 E4/A1 E2|G3 B3 D4/F#2 C#3|E3 A3 C#4/G2 D3|F#3 B3 D4'); N = 30; P = Piste(M(N) + 9, 227)
    L = ligne('/1 D5 1,2 E5 2//0 A5 1,1.5 F#5 2/2 E5 .5,2.5 F#5 1.5/0 B4 3/1 C#5 1,2 E5 2/0 D5 1,1.5 A4 2.5/1 A5 1.4,2.66 F#5 1/0 E5 1,1 D5 2/1 E5 1,2 C#5 2/0 B4 3//1 D5 .66,1.66 E5 .33,2 B5 2/1 A5 1,2 E5 2/0 F#5 1.5,2 D5 2')
    for b in range(N):
        g, d = a[(b - 2) % 4]; f = arc(b, N, .75); clavier(P, M(b), g[0], 3.9 * M.q, .36 * f); clavier(P, M(b, 1), g[1], 2.9 * M.q, .22 * f)
        accord(P, clavier, M(b, 2), d, 1.9 * M.q, .19 * f, .05)
        if 2 <= b < N - 2: chanter(P, clavier, M, b, L[(b - 2) % 16], .42 * f, .03, .08)
    for i, m in enumerate(A('D2 A2 F#3 C#4 E4 A4')): clavier(P, M(N) + i * .2, m, 7, .3 - .02 * i)
    finir(P, 'page', D, 1.9, .55, .1, 0.8, -25)

def fenetre(D):
    """Ré majeur, à trois temps. Guitare de nylon seule."""
    M = Mesure(79, 3, 4, .3); a = grille('D3|A3 D4 F#4/B2|F#3 D4 E4/G2|B3 D4 F#4/A2|A3 D4 E4/F#2|A3 C#4 E4/G2|B3 D4 E4/E2|G3 B3 F#4/A2|G3 C#4 E4'); z = grille('G2|B3 D4 F#4/F#2|A3 C#4 E4/E2|G3 D4 F#4/F#2|A3 D4 F#4/B2|A3 D4 F#4/E2|G#3 D4 F#4/A2|G3 B3 E4/A2|G3 C#4 E4')
    ma = ligne('0 A4 2.5/1 B4 1,2 D5 1/0 D5 2,2 B4 1/0 A4 2.5/0 C#5 1,1 E5 1.5/0 D5 2.5/1 B4 1,2 A4 1/0 A4 2.5'); mz = ligne('0 D5 1,1 F#5 1.5/0 E5 2.5/0 B4 1,1 D5 1,2 E5 1/0 F#5 2.5/1 D5 1,2 C#5 .9/0 B4 2.5/0 D5 1,1 B4 1.5/0 A4 2.5'); dessin = [0, 1, 2, 1, 2]
    S = [(a[:4], None), (a, ma), (a, None), (z, mz), (a, ma), (z, mz), (a, ma), (a[:4], None)]; N = sum(len(g) for g, _ in S); P = Piste(M(N) + 7, 229); b = 0
    for s, (G, L) in enumerate(S):
        for i, (g, d) in enumerate(G):
            f = arc(b, N, .78); guitare(P, M(b), g[0], 2.8 * M.q, .42 * f, -.08)
            for j, e in enumerate(dessin):
                if L and any(abs(x - (j + 1) / 2) < .1 for x, _, _ in L[i]) or (i % 4 == 3 and j > 2): continue
                guitare(P, M(b, (j + 1) / 2), d[(e + i) % 3 if i % 3 == 1 else e], 1.7 * M.q, (.2 if j % 2 else .25) * f, -.02 + .06 * e)
            if L: chanter(P, guitare, M, b, L[i], .4 * f, .008, .08, .15 if s == 4 else 0, pan=.1)
            b += 1
    for i, m in enumerate(A('D3 A3 D4 F#4 A4 E5')): guitare(P, M(b) + i * .11, m, 4.5, .36 - .02 * i, -.1 + .05 * i)
    finir(P, 'fenetre', D, 1.4, .42, .06, 1.0, -25)

def rue(D):
    """Mi bémol. Piano, contrebasse, deux coups de balai par mesure, tout au fond."""
    M = Mesure(58, retient=.12); a = grille('Eb2 Bb1|G3 D4 F4/C2 G1|Eb3 Bb3 D4/F2 C2|Ab3 Eb4 G4/Bb1 F2|Ab3 D4 G4/G1 D2|F3 Bb3 D4/C2 G1|E3 Bb3 D4/F2 C2|Ab3 C4 Eb4/Bb1 F2|Ab3 C4 Eb4'); z = grille('Ab1 Eb2|G3 C4 Eb4/G1 D2|F3 Bb3 D4/F1 C2|Ab3 Eb4 G4/Eb2 Bb1|G3 D4 F4/D2 Ab1|F3 Ab3 C4/G1 D2|F3 B3 D4/C2 G1|Eb3 Bb3 D4/Bb1 F2|Ab3 C4 Eb4')
    ma = ligne('1 Bb4 .62,1.62 C5 .38,2 Bb4 2/1.62 F4 .38,2 G4 2/1 C5 1,2.62 Eb5 1.2/0 D5 1,1.62 C5 .38,2 Bb4 2/1 D5 .62,1.62 F5 2/0 E5 1,1 D5 .62,1.62 C5 2/1 Bb4 .62,1.62 C5 .38,2 Eb5 1.7/0 C5 1,1.62 Bb4 2.2'); mz = ligne('1 C5 1,2 Eb5 1.7/0 D5 3/1 C5 .62,1.62 Bb4 .38,2 G4 2/0 Bb4 3/1 F5 1,2 D5 1.6/0 D5 1,1.62 B4 2/1 G4 1,2 Bb4 2/0 C5 3')
    S = [(a[:4], None), (a, ma), (z, mz), (a, ma), (a[-2:], None)]; N = sum(len(g) for g, _ in S); P = Piste(M(N) + 8, 233); b = 0
    for s, (G, L) in enumerate(S):
        for i, (g, d) in enumerate(G):
            f = arc(b, N, .82); basse(P, M(b), g[0], 1.8 * M.q, .25 * f); basse(P, M(b, 2), g[1], 1.5 * M.q, .19 * f)
            if i % 4 == 1: basse(P, M(b, 3.62), g[1] + 2 if g[1] < 32 else g[1] - 2, .3 * M.q, .13 * f)
            accord(P, clavier, M(b, [.62, 1, .02, 1][i % 4]), d, [1.6, 2.4, 1.5, 2][i % 4] * M.q, .23 * f, .018)
            if i % 2 == 0: accord(P, clavier, M(b, 3.62), d[1:], .35 * M.q, .14 * f, .01)
            if b >= 2:
                for x, w in ((1, .2), (3, .24)): balai(P, M(b, x), w * f)
                if i % 2: balai(P, M(b, 2.62), .09 * f, .07)
            if L: chanter(P, clavier, M, b, L[i], .46 * f, .03, .2, .15 if s == 3 else 0)
            b += 1
    basse(P, M(b), n('Eb2'), 3.5, .3); accord(P, clavier, M(b), A('G3 D4 F4 Bb4'), 6, .27, .07)
    finir(P, 'rue', D, 1.3, .42, .08, 0.9, -25)

def matin(D):
    """Mi mineur et sol. Une bossa très lente : guitare de nylon, trois notes de piano par phrase."""
    M = Mesure(68, retient=.1); a = grille('A2 E2|G3 C4 E4/D3 A2|F#3 C4 E4/G2 D3|F#3 B3 D4/C3 G2|E3 B3 D4/F#2 C3|E3 A3 C4/B2 F#2|D#3 A3 C#4/E2 B2|G3 D4 F#4/E2 B2|G#3 D4 F#4')
    L = ligne('/1.5 B4 .5,2 A4 2/1 D5 1,2.5 B4 1.5//1 C5 1,2 E5 2/.5 D#5 .5,1 C#5 2.5/1 B4 1,2 D5 .5,2.5 F#5 1.4/0 E5 3/2 G5 .5,2.5 E5 1.4/0 A4 1.5,2 C5 1.5//1 E5 .5,1.5 D5 .5,2 B4 2/1 A4 1,2 C5 2/0 B4 1,1.5 A4 2//1 E5 1,2 B4 2'); N = 36; P = Piste(M(N) + 7, 239)
    for b in range(N):
        g, d = a[(b - 4) % 8]; f = arc(b, N, .8); guitare(P, M(b), g[0], 1.9 * M.q, .38 * f, -.12); guitare(P, M(b, 2), g[1], 1.7 * M.q, .28 * f, -.12)
        for x, l, w in (((0, 1.2, .2), (1.5, 1.3, .24), (3, 1.1, .2)) if b % 2 == 0 else ((.5, .9, .19), (1.5, .9, .23), (2.5, 1.3, .22))): accord(P, guitare, M(b, x) + .006, d, l * M.q, w * f, .009, pan=-.05)
        if 4 <= b < N - 2: chanter(P, clavier, M, b, L[(b - 4) % 16], .4 * f, .025, .1)
    basse(P, M(N), n('E2'), 3, .16); accord(P, guitare, M(N), A('E2 B2 G3 D4 F#4 B4'), 4.5, .3, .07)
    finir(P, 'matin', D, 1.3, .4, .06, 1.0, -25)

def fil(D):
    """Ré dorien. Vibraphone, contrebasse, guitare de jazz en retrait."""
    M = Mesure(64, retient=.12); a = grille('D2 A1|F3 C4 E4/G1 D2|F3 B3 E4/D2 A1|F3 C4 E4/G1 D2|F3 B3 E4/C2 G1|E3 B3 D4/A1 E2|G3 C4 E4/F1 C2|A3 C4 E4/G1 D2|F3 A3 C4')
    L = ligne('0 A4 1,1 C5 .62,1.62 D5 2/1 E5 1,2 D5 2/1.62 G5 .38,2 E5 1,3 C5 .9/0 D5 1,1.62 B4 2/1 G5 1,2 E5 2/0 D5 1,1 C5 .62,1.62 A4 2/1 C5 1,2 E5 .62,2.62 G5 1.2/0 F5 1,1.62 D5 2//1 A5 1,2 G5 .62,2.62 E5 1.2/0 D5 2.5/1 E5 .62,1.62 D5 .38,2 B4 2/0 G4 1,2 B4 1.6/1 C5 1,2.62 E5 1.2/0 A4 2.5/'); N = 34; P = Piste(M(N) + 8, 241)
    for b in range(N):
        g, d = a[(b - 2) % 8]; f = arc(b, N, .8); basse(P, M(b), g[0], 1.7 * M.q, .17 * f); basse(P, M(b, [2, 2.62][b % 2]), g[1], 1.2 * M.q, .12 * f)
        accord(P, guitare, M(b, [1, .62, 1.62][b % 3]), d, [1.5, 2.2, 1.4][b % 3] * M.q, .24 * f, .018, pan=-.25, jazz=True)
        if b % 4 == 1: accord(P, guitare, M(b, 3), d[1:], .7 * M.q, .16 * f, .012, pan=-.25, jazz=True)
        if 2 <= b < N - 2:
            for x, m, l in L[(b - 2) % 16]: lames(P, M(b, x) + .012, m, min(3.2, l * M.q + .9), .2 * f * (1.12 if x in (0, 2) else .95), .22, .4)
    basse(P, M(N), n('D2'), 3.2, .17); accord(P, guitare, M(N), A('F3 C4 E4 A4'), 5, .27, .05, jazz=True)
    for i, m in enumerate(A('A4 D5')): lames(P, M(N) + .5 + i * .35, m, 4.5, .13, .22, .45)
    finir(P, 'fil', D, 1.5, .45, .08, 0.9, -25)

def valse(D):
    """Si bémol, à trois temps. Un piano de fin de soirée."""
    M = Mesure(90, 3, 8, .5); a = grille('Bb1|A3 D4 F4/G2|F3 Bb3 D4/C2|Eb3 Bb3 D4/F2|Eb3 A3 D4/D2|F3 A3 C4/G2|F3 B3 D4/C2|Eb3 Bb3 D4/F2|Eb3 G3 C4'); z = grille('Eb2|G3 D4 F4/D2|F3 A3 C4/C2|Eb3 Bb3 D4/Bb1|F3 A3 D4/E2|G3 Bb3 D4/A1|G3 C#4 E4/D2|F3 C4 E4/F2|Eb3 A3 D4')
    ma = ligne('0 F5 2,2 D5 1/0 Bb4 2.5/1 D5 1,2 G5 1/0 F5 1,1 D5 1.5/0 C5 2,2 A4 1/0 B4 1,1 D5 1.5/1 C5 1,2 Bb4 1/0 G4 2.5'); mb = ligne('1 C5 .62,1.62 D5 1.3/0 F5 2.5/0 D5 1,1.62 C5 1.2/0 A4 2.5/1 F5 1,2 C5 1/0 D5 2.5/0 Eb5 .9,1 C5 1.5/'); mz = ligne('0 Bb5 1,1 G5 1.5/0 F5 2.5/0 G5 1,1 D5 1,2 C5 1/0 D5 2.5/1 G5 1,2 E5 1/0 C#5 1,1 E5 1.5/0 F5 .9,1 E5 1,2 A4 1/0 D5 2.5')
    S = [(a[-4:], None), (a, ma), (a, mb), (z, mz), (a, ma), (a, None), (z, mz), (a, mb)]; N = sum(len(g) for g, _ in S); P = Piste(M(N) + 8, 251); b = 0
    for s, (G, L) in enumerate(S):
        for i, (g, d) in enumerate(G):
            f = arc(b, N, .8); clavier(P, M(b), g[0], 2.6 * M.q, .37 * f); accord(P, clavier, M(b, [1, 1, 1.62, 1][i % 4]), d, [1.7, 1, 1.2, 1.8][i % 4] * M.q, .21 * f, .02)
            if i % 4 == 1: accord(P, clavier, M(b, 2), d[1:], .8 * M.q, .16 * f, .014)
            if L: chanter(P, clavier, M, b, L[i], .44 * f, .02, .14, .12 if s in (4, 6) else 0)
            b += 1
    for i, m in enumerate(A('Bb1 F2 D3 A3 C4 F4')): clavier(P, M(b) + i * .12, m, 6, .31 - .02 * i)
    finir(P, 'valse', D, 1.6, .5, .08, 0.8, -25)

def tilleuls(D):
    """La majeur. Deux guitares qui se répondent : l'une égrène les accords, l'autre parle peu."""
    M = Mesure(61, retient=.25); a = grille('A2|G#3 C#4 E4/F#2|E3 A3 C#4/D3|F#3 C#4 E4/E2|F#3 A3 D4/C#3|E3 B3 E4/F#2|E3 A3 C#4/B2|F#3 A3 D4/E2|A3 D4 F#4')
    L = ligne('0 B4 2,2.5 C#5 1.4/0 E5 1,2 C#5 2/1 E5 1,2 F#5 2/0 E5 1,1.5 D5 .5,2 B4 2/1 B4 1,2 E5 2/0 C#5 1.5,2 A4 2/1 D5 1,2 F#5 .5,2.5 A4 1.4/0 B4 3//1 A4 .5,1.5 B4 .5,2 C#5 2/0 A5 1,1 F#5 2.5//1 G#5 1,2 E5 2/0 F#5 1,1.5 E5 .5,2 C#5 2/1 B4 1,2 D5 2/0 E5 1,1 B4 2.5'); N = 32; P = Piste(M(N) + 8, 257)
    for b in range(N):
        g, d = a[(b - 2) % 8]; f = arc(b, N, .8); guitare(P, M(b), g[0], 3 * M.q, .38 * f, -.3)
        for x, i in ((.5, 0), (1, 1), (1.5, 2), (2.5, 1), (3, 0)) if b % 4 != 3 else ((.5, 0), (1, 1), (1.5, 2)):
            if P.r.random() < .92: guitare(P, M(b, x), d[i], 1.9 * M.q, (.25 if x == 1 else .19) * f, -.32 + .05 * i)
        if 2 <= b < N - 2: chanter(P, guitare, M, b, L[(b - 2) % 16], .44 * f, .02, .12, pan=.28, jazz=True)
    for i, m in enumerate(A('A2 E3 G#3 C#4 E4')): guitare(P, M(N) + i * .12, m, 4.5, .34 - .02 * i, -.3)
    guitare(P, M(N) + .9, n('B4'), 4.5, .28, .28, jazz=True); finir(P, 'tilleuls', D, 1.4, .42, .06, 1.0, -25)

def galets(D):
    """Sol majeur. Un marimba qui ricoche, une guitare, une contrebasse : du bois et des silences."""
    M = Mesure(70, retient=.08); a = grille('G1|B3 D4 A4/G1|B3 D4 A4/C2|B3 E4 G4/C2|B3 E4 G4/A1|C4 E4 G4/A1|C4 E4 G4/D2|A3 C4 E4/D2|A3 C4 E4'); E = A('D4 E4 G4 A4 B4 D5 E5 G5'); N = 38; P = Piste(M(N) + 6, 263); r = P.r; force = [.9, .1, .35, .55, .1, .45, .25, .12]
    def ricochet():
        i = 3; X = []
        for s in range(16):
            if s < 13 and r.random() < force[s % 8]: i = int(np.clip(i + r.choice([-2, -1, 1, 1, 2]), 0, 7)); X.append((s * .5, E[i], 1.0 if s % 8 == 0 else .75))
        return X
    X = [ricochet() for _ in range(4)]; ordre = [0, 0, 1, 2, 0, 3, 1, 2, 3, 0, 1, 0, 2, 3, 0, 0, 1, 0, 0]
    for b in range(N):
        g, d = a[b % 8]; f = arc(b, N, .8)
        if b % 2 == 0: basse(P, M(b), g[0], 2.6 * M.q, .17 * f); accord(P, guitare, M(b), d, 3.4 * M.q, .24 * f, .05, pan=-.25)
        else: basse(P, M(b, 1.5), g[0] + 7 if g[0] < 34 else g[0] - 5, 1.4 * M.q, .11 * f); (b % 4 == 3) and accord(P, guitare, M(b, 2), d[:2], 1.8 * M.q, .17 * f, .03, pan=-.25)
        if 2 <= b < N - 2:
            for s, m, w in X[ordre[b // 2]]:
                if (s < 4) == (b % 2 == 0): lames(P, M(b, s % 4) + abs(r.normal(.004, .006)), m, 1.1, .23 * w * f * r.uniform(.85, 1.1), .28, .34, True)
    basse(P, M(N), n('G1'), 3, .16); accord(P, guitare, M(N), A('G2 D3 B3 D4 A4'), 4, .28, .07, pan=-.1)
    finir(P, 'galets', D, 1.3, .4, .06, 0.9, -25)

if __name__ == '__main__':
    noms = [x for x in sys.argv[1:] if x in PIECES] or list(PIECES); D = next((x for x in sys.argv[1:] if x not in PIECES), os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'son'))
    for x in noms: globals()[x](D)
