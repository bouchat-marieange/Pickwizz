"""Dix nappes calmes pour réfléchir, composées pour Pickwizz avec les instruments de musiques.py et quelques autres.
    python outils/nappes.py [nom…] [dossier]      (numpy et ffmpeg nécessaires ; les MP3 vont dans son/)
La règle du jeu : aucune attaque sèche, aucune mélodie qu'on aurait envie de suivre, des accords sans frottement, et beaucoup d'air entre les notes."""
import numpy as np, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import musiques as base
from musiques import SR, TAU, hz, n, A, Piste, garde, sinus, adoucir, piano, cordes, lames, harpe, basse, finir

NAPPES = {'brume': 'Brume', 'canopee': 'Canopée', 'maree': 'Marée lente', 'verriere': 'Verrière', 'encre': 'Encre bleue', 'cloitre': 'Cloître', 'orbite': 'Orbite', 'bois': 'Bois flotté', 'neige': 'Première neige', 'pierres': 'Pierres chaudes'}
base.TITRES.update(NAPPES)

# ================= les instruments de plus =================
D3 = 3; R3 = SR / D3  # les sons tenus n'ont rien au-dessus de 5 kHz : on les calcule au tiers de la cadence, puis on les remonte sans perte
def temps3(d): return np.arange(int(np.ceil(d * R3 / 2048)) * 2048) / R3
def remonter(x): return np.fft.irfft(np.fft.rfft(x, axis=0), len(x) * D3, axis=0) * D3
def cote(p): a = (p + 1) * np.pi / 4; return np.array([np.cos(a), np.sin(a)])
def souffle(k, r, vite=0.25):  # une dérive lente, jamais deux fois la même : la main qui n'est pas tout à fait fixe
    p = np.arange(0, k[-1] + 2 / vite, 1 / vite); return np.interp(k, p, r.normal(0, 1, len(p)))
def bosse(k, d, att, rel): e = np.clip(k / att, 0, 1); return e * e * (3 - 2 * e) * np.where(k < d, 1.0, np.exp(-(k - d) * 3.4 / rel)) * np.clip((k[-1] - k) / 0.6, 0, 1)

def nappe(P, t, m, d, v=0.3, att=3.2, rel=4.0, f1=420, f2=1100, env=0.65, voix=5, pente=1.25):
    """Un synthétiseur chaud : cinq voix à peine désaccordées, un filtre qui s'ouvre puis se referme."""
    P.pose(t, garde(('nappe', m, round(d, 1), att, rel, f1, f2, voix, pente), lambda: _nappe(P.r, m, d, att, rel, f1, f2, voix, pente)), 0, env, v)
def _nappe(r, m, d, att, rel, f1, f2, voix, pente):
    k = temps3(d + rel); f0 = hz(m); x = np.zeros((len(k), 2)); fc = f1 + (f2 - f1) * np.sin(np.pi * np.clip(k / (d + rel * 0.4), 0, 1)) ** 2
    H = [1 / q ** pente / (1 + (f0 * q / fc) ** 2) for q in range(1, int(min(12, 4200 / f0)) + 1)]
    for j in range(voix):
        z = np.exp(1j * (TAU * np.cumsum(f0 * (1 + 0.0022 * (j - (voix - 1) / 2) / max(1, voix / 2) + 0.0007 * souffle(k, r))) / R3 + r.random() * 6)); w = np.ones(len(k), complex); s = np.zeros(len(k))
        for q, a in enumerate(H): w = w * z; s += a * (w * np.exp(0.9j * q)).imag
        x += (s * (0.72 + 0.28 * np.sin(TAU * r.uniform(0.045, 0.12) * k + r.random() * 6)))[:, None] * cote(-0.85 + 1.7 * j / max(1, voix - 1))
    return remonter(x * bosse(k, d, att, rel)[:, None] * 0.07)

VOYELLES = {'ou': ((320, 95, 1), (740, 120, 0.32), (2350, 260, 0.035)), 'o': ((430, 110, 1), (860, 130, 0.45), (2450, 260, 0.05)), 'm': ((250, 90, 1), (1000, 220, 0.1), (2200, 300, 0.02))}
def choeur(P, t, m, d, v=0.3, voyelle='ou', att=2.0, rel=2.8, env=0.75):
    """Six voix à bouche presque fermée ; chacune a son vibrato, sa justesse et sa taille de bouche."""
    P.pose(t, garde(('choeur', m, round(d, 1), voyelle, att, rel), lambda: _choeur(P.r, m, d, voyelle, att, rel)), 0, env, v)
def _choeur(r, m, d, voyelle, att, rel):
    k = temps3(d + rel); f0 = hz(m); x = np.zeros((len(k), 2))
    for j in range(6):
        g = r.uniform(0.94, 1.07); vib = 0.0032 * np.sin(TAU * r.uniform(4.5, 5.5) * k + r.random() * 6) * np.clip((k - 1.1) / 2, 0, 1); z = np.exp(1j * (TAU * np.cumsum(f0 * (1 + r.normal(0, 0.0016) + vib + 0.0011 * souffle(k, r, 0.7))) / R3 + r.random() * 6)); w = np.ones(len(k), complex); s = np.zeros(len(k))
        for q in range(1, int(min(22, 3300 / f0)) + 1): w = w * z; f = f0 * q; s += (w * np.exp(1.3j * q)).imag / q ** 0.75 * sum(a * np.exp(-((f - F * g) / (B * 1.7)) ** 2) + a * 0.12 / (1 + ((f - F * g) / B) ** 2) for F, B, a in VOYELLES[voyelle])
        x += (s * bosse(np.maximum(0, k - r.uniform(0, 0.35)), d, att * r.uniform(0.8, 1.2), rel))[:, None] * cote(r.uniform(-0.8, 0.8))
    b = bande(r.normal(0, 1, len(k)), 500, 2200, R3); x += (0.02 * b * bosse(k, d, att, rel))[:, None]; return remonter(x * 0.11)

def bande(x, bas, haut, sr=SR): X = np.fft.rfft(x); f = np.maximum(np.fft.rfftfreq(len(x), 1 / sr), 1); X *= np.exp(-((np.log(f / np.sqrt(bas * haut)) / np.log(haut / bas) * 1.8) ** 2)); y = np.fft.irfft(X, len(x)); return y / (y.std() + 1e-9)

def rhodes(P, t, m, d, v=0.4, env=0.45, pan=0.0):
    """Piano électrique : une lame et son diapason, joués du bout du doigt."""
    f0 = hz(m); r = P.r; t += r.normal(0, 0.009); v *= 1 + r.normal(0, 0.05); k = np.arange(int((d + 1.2) * SR)) / SR; ph = TAU * f0 * k; T = 1.0 * (f0 / 220) ** 0.45
    x = np.sin(ph + (0.35 + 0.9 * v) * np.exp(-k * 2.4) * np.sin(ph)) * (0.6 * np.exp(-k * T * 1.5) + 0.4 * np.exp(-k * T * 0.55)) + 0.05 * v * np.sin(ph * 7.02) * np.exp(-k * 10) + 0.12 * np.sin(2 * ph + 0.4) * np.exp(-k * 1.9)
    x *= (1 - np.exp(-k / 0.007)) * np.where(k < d, 1, np.exp(-(k - d) * 5)) * np.clip((k[-1] - k) / 0.2, 0, 1); q = 0.16 * np.sin(TAU * 0.9 * (k + t)); P.pose(t, np.stack([x * (1 - pan * 0.5 + q), x * (1 + pan * 0.5 - q)], 1) * 0.15, 0, env, v)

def kalimba(P, t, m, v=0.4, pan=0.0, env=0.55):
    """Lamelle de métal sur une boîte de bois, pincée par le gras du pouce."""
    f0 = hz(m); r = P.r; t += r.normal(0, 0.011); k = np.arange(int(2.6 * SR)) / SR; T = 1.5 * (440 / f0) ** 0.4; x = np.zeros(len(k))
    for q, a, dv in ((1, 1, 1), (2.0, 0.1, 1.6), (5.4, 0.07, 6), (8.9, 0.02, 11)): x += a * sinus(f0 * q, k, r.random()) * np.exp(-k * 4.6 * dv / T) if f0 * q < 9000 else 0
    b = adoucir(r.normal(0, 1, int(0.06 * SR)), 520); kb = np.arange(len(b)) / SR; x *= 1 - np.exp(-k / 0.0035); x[:len(b)] += 0.35 * b * np.exp(-kb * 90) * (1 - np.exp(-kb * 700)); P.pose(t, x * np.clip((2.6 - k) / 0.3, 0, 1) * 0.2, pan, env, v * (1 + r.normal(0, 0.07)))

def guitare(P, t, m, d=2.6, v=0.4, pan=0.0, env=0.42):
    """Cordes de nylon, jouées loin du chevalet : deux plans de vibration qui battent, et la caisse."""
    f0 = hz(m); r = P.r; t += r.normal(0, 0.008); v *= 1 + r.normal(0, 0.06); d = min(d, 4.5); k = np.arange(int((d + 0.5) * SR)) / SR; T = min(4.2, 3.0 * (220 / f0) ** 0.45)
    def corde():
        x = np.zeros(len(k))
        for q in range(1, int(min(15, 5200 / f0)) + 1): f = f0 * q * np.sqrt(1 + 0.00005 * q * q); x += np.sin(np.pi * q * 0.23) / q ** 1.3 * (0.7 * sinus(f, k, q) + 0.3 * sinus(f + 0.35, k, q + 1)) * np.exp(-k * 6.9 * (1 + 0.42 * (q - 1)) / T)
        b = bande(r.normal(0, 1, int(0.12 * SR)), 90, 320); kb = np.arange(len(b)) / SR; x *= 1 - np.exp(-k / 0.0028); x[:len(b)] += 0.1 * b * np.exp(-kb * 42) * (1 - np.exp(-kb * 500)); return x
    x = garde(('guitare', m, round(d, 1)), corde); P.pose(t, x * np.where(k < d, 1, np.exp(-(k - d) * 12)) * np.clip((k[-1] - k) / 0.1, 0, 1) * 0.24, pan, env, v)

def flute(P, t, m, d, v=0.3, pan=0.15, env=0.65):
    """Flûte alto, plus d'air que de son."""
    f0 = hz(m); r = P.r; k = np.arange(int(np.ceil((d + 0.6) * SR / 4096)) * 4096) / SR; e = np.clip(k / 0.32, 0, 1); e = e * e * (3 - 2 * e) * np.where(k < d, 1, np.exp(-(k - d) * 7)) * (0.75 + 0.25 * np.sin(np.pi * np.clip(k / d, 0, 1))) * np.clip((k[-1] - k) / 0.15, 0, 1)
    vib = np.clip((k - 0.7) / 1.2, 0, 1) * np.sin(TAU * 4.7 * k + 1); ph = TAU * np.cumsum(f0 * (1 - 0.006 * np.exp(-k * 9) + 0.0024 * vib + 0.0006 * souffle(k, r, 1.5))) / SR
    x = (np.sin(ph) + 0.16 * np.sin(2 * ph + 0.5) + 0.07 * np.sin(3 * ph) + 0.02 * np.sin(4 * ph)) * (1 + 0.1 * vib) + 0.05 * bande(r.normal(0, 1, len(k)), f0 * 0.9, f0 * 3.2); P.pose(t, x * e * 0.16, pan, env, v)

def bol(P, t, m, v=0.4, pan=0.0, d=15.0, env=0.6):
    """Bol chantant frappé d'une mailloche de feutre : chaque partiel bat à son rythme."""
    f0 = hz(m); r = P.r
    def son():
        k = np.arange(int(d * SR)) / SR; x = np.zeros((len(k), 2))
        for q, a, T in ((1, 1, 15), (2.74, 0.42, 9), (5.2, 0.12, 5), (8.3, 0.03, 2.5)):
            if f0 * q < 6000: b = r.uniform(0.25, 0.7); e = np.exp(-k * 6.9 / T) * (1 - np.exp(-k / (0.03 / q ** 0.5))); x[:, 0] += a * e * (0.65 * sinus(f0 * q, k, 0.3) + 0.35 * sinus(f0 * q + b, k, 1)); x[:, 1] += a * e * (0.65 * sinus(f0 * q, k, 0.3) + 0.35 * sinus(f0 * q + b, k, 2.6))
        return x * (np.clip((d - k) / 2, 0, 1) * 0.16)[:, None]
    P.pose(t, garde(('bol', m, d), son) * cote(pan)[None] * 1.414, 0, env, v)

def verre(P, t, m, d, v=0.2, pan=0.0, env=0.8):
    """Un doigt mouillé sur le bord d'un verre."""
    k = np.arange(int((d + 1.6) * SR)) / SR; f0 = hz(m); r = P.r; e = bosse(k, d, min(1.4, d * 0.5), 1.8) * (0.9 + 0.1 * np.sin(TAU * r.uniform(2.6, 3.8) * k)); P.pose(t, (sinus(f0, k) + 0.4 * sinus(f0 * 1.0011, k, 2) + 0.07 * sinus(f0 * 2, k, 1)) * e * 0.12, pan, env, v)

def vagues(P, v=0.02, periode=11.5):
    """Le ressac au loin : le grave roule, l'aigu ne vient qu'au moment où la vague se couche."""
    L = P.L; k = np.arange(L) / SR; r = P.r; T = [0.0]
    while T[-1] < k[-1] + 20: T.append(T[-1] + periode * r.uniform(0.82, 1.2))
    p = np.interp(k, T, np.arange(len(T))) % 1; e = np.where(p < 0.42, (p / 0.42) ** 1.7, np.maximum(0, 1 - (p - 0.42) / 0.58) ** 1.5); M = r.normal(0, 1, L)
    for c in range(2): b = 0.6 * M + 0.8 * r.normal(0, 1, L); P.sec[:, c] += v * np.clip(k / 5, 0, 1) * (bande(b, 110, 420) * (0.35 + 0.65 * e) + 0.55 * bande(b, 400, 1300) * (0.12 + 0.88 * e ** 1.6) + 0.16 * bande(b, 1400, 4200) * e ** 3)

def caisse(P, t, v=0.4): k = np.arange(int(0.32 * SR)) / SR; P.pose(t + P.r.normal(0, 0.006), np.sin(TAU * np.cumsum(46 + 42 * np.exp(-k * 38)) / SR) * np.exp(-k * 13) * (1 - np.exp(-k / 0.004)) * np.clip((0.32 - k) / 0.05, 0, 1) * 0.42, 0, 0.12, v)
def balai(P, t, v=0.2, long=0.16): k = np.arange(4096 * 3) / SR; P.pose(t + P.r.normal(0, 0.01), bande(P.r.normal(0, 1, len(k)), 1500, 5200) * np.exp(-k / long * 2.2) * np.clip(k / 0.045, 0, 1) ** 2 * np.clip((k[-1] - k) / 0.04, 0, 1) * 0.03, 0.18, 0.35, v)

# ================= les dix pièces =================
onde = lambda i, N, bas=0.78: bas + (1 - bas) * np.sin(np.pi * i / max(1, N - 1))  # chaque pièce enfle un peu, puis s'efface

def brume(D):
    """Ré majeur. Piano feutré sur de longues cordes."""
    q = 60 / 56; T = 8 * q; P = Piste(17 * T + 9, 101)
    G = [('D2 A2', 'F#3 A3 C#4 E4'), ('B1 F#2', 'D3 A3 C#4 E4'), ('G1 D2', 'B2 F#3 A3 D4'), ('A1 E2', 'D3 G3 B3 E4'), ('F#1 C#2', 'A2 E3 A3 C#4'), ('B1 F#2', 'D3 A3 D4 F#4'), ('E2 B2', 'G3 D4 F#4'), ('A1 E2', 'D3 G3 B3 E4')]
    M = [[(4, 'A4', 3), (6, 'F#5', 3)], [(3, 'E5', 4)], [(4, 'D5', 2), (5.5, 'A4', 3)], [(3, 'B4', 4)], [(4, 'C#5', 2), (6, 'E5', 3)], [(3, 'F#5', 4)], [(4, 'D5', 2), (6, 'B4', 3)], [(3, 'E5', 4)]]
    for b in range(16):
        t = b * T; g, a = [A(x) for x in G[b % 8]]; f = onde(b, 16)
        for m in a: cordes(P, t - .8, m, T - .6, .24 * f, 3.2, 3.8, 820, .75)
        cordes(P, t - .8, g[0] + 12, T - .6, .24 * f, 3, 3.6, 520, .55); piano(P, t, g[0], 6 * q, .36 * f, .6, 1.8); piano(P, t + q, g[1], 5 * q, .25 * f, .6, 1.8)
        for i, m in enumerate(a[-3:]): piano(P, t + (1.5 + .5 * i) * q, m, (5 - i) * q, .23 * f, .65, 1.8)
        if b >= 1:
            for x, m, l in M[b % 8]: piano(P, t + x * q, n(m), l * q, .36 * f, .7, 1.7)
    for i, m in enumerate(A('D2 A2 F#3 A3 E4 A4')): piano(P, 16 * T + i * .3, m, 8, .34 - .025 * i, .7, 1.8)
    for m in A('D3 F#3 A3 E4'): cordes(P, 16 * T - .8, m, 5.5, .22, 3, 4, 760, .75)
    finir(P, 'brume', D, 4.4, .75, .12, 1, -24)

def canopee(D):
    """Sol pentatonique. Un kalimba qui tourne sans insister, dans une nappe boisée."""
    q = 60 / 69; T = 4 * q; N = 44; P = Piste(N * T + 9, 103); r = P.r; E = A('D4 E4 G4 A4 B4 D5 E5 G5 A5')
    G = [('G1 D2', 'B3 D4 A4'), ('E2 B2', 'G3 B3 D4'), ('C2 G2', 'E3 G3 D4'), ('D2 A2', 'G3 A3 E4')]; force = [.95, .15, .5, .2, .7, .12, .45, .3]
    def motif():  # deux mesures, qui reviennent assez pour devenir familières
        i = 4; L = []
        for s in range(16):
            if r.random() < force[s % 8]: i = int(np.clip(i + r.choice([-2, -1, -1, 1, 1, 2]), 0, 8)); i = i - 1 if i > 6 and r.random() < .6 else i; L.append((s * .5, E[i], .8 + .2 * (s % 8 == 0)))
        return L
    X = [motif() for _ in range(3)]; ordre = [0, 0, 1, 0, 2, 1, 0, 2, 1, 0, 0]
    for b in range(0, N, 4):
        t = b * T; g, a = [A(x) for x in G[(b // 4) % 4]]; f = onde(b, N)
        for m in a: nappe(P, t - 1, m, 4 * T, .3 * f, 3.4, 4.4, 380, 820)
        nappe(P, t - 1, g[0] + 12, 4 * T, .34 * f, 3, 4, 260, 420, .4); nappe(P, t - 1, g[1] + 12, 4 * T, .2 * f, 3, 4, 300, 520, .5)
        if b >= 20:
            for m in a[:2]: cordes(P, t - .5, m + 12, 4 * T - 1, .1 * f, 3.6, 4, 900, .8)
    for b in range(2, N - 1):
        f = onde(b, N, .7)
        for s, m, v in X[ordre[(b // 4) % 11]]:
            if (s < 4) == (b % 2 == 0) and r.random() < .9: kalimba(P, b * T + (s % 4) * q, m, .3 * v * f, .45 * np.sin(m * 1.7), .6)
        if b >= 12 and b % 2 == 0: g, a = [A(x) for x in G[(b // 4) % 4]]; lames(P, b * T, a[0], 1.6, .17 * f, -.35, .55, True); lames(P, b * T + 2.5 * q, a[1], 1.6, .12 * f, -.25, .55, True)
    finir(P, 'canopee', D, 2.8, .6, .1, 0.8, -24)

def maree(D):
    """La majeur. Le ressac, un piano électrique, presque rien."""
    T = 10.4; P = Piste(15 * T + 9, 107); vagues(P, .0062, 11.2)
    G = [('A1 E2', 'G#3 B3 C#4 E4'), ('F#1 C#2', 'E3 A3 B3 E4'), ('D2 A2', 'F#3 A3 C#4 E4'), ('E2 B2', 'A3 B3 E4 F#4'), ('C#2 G#2', 'E3 B3 E4 G#4'), ('F#1 C#2', 'A3 C#4 E4'), ('B1 F#2', 'A3 D4 F#4'), ('E2 B2', 'A3 B3 E4 F#4')]
    M = [[(4.2, 'E5'), (5.6, 'C#5')], [(4.4, 'B4')], [(4, 'A4'), (5.3, 'C#5'), (6.8, 'E5')], [(4.6, 'F#5')], [(4, 'E5'), (5.5, 'B4')], [(4.4, 'C#5'), (6.2, 'A4')], [(4, 'D5'), (5.5, 'F#5')], [(4.5, 'E5')]]
    for b in range(15):
        t = b * T; g, a = [A(x) for x in G[b % 8]]; f = onde(b, 15)
        for m in a[1:]: nappe(P, t - 1.4, m, T, .28 * f, 3.8, 4.8, 340, 860, .7)
        nappe(P, t - 1.2, g[0] + 12, T, .36 * f, 3.4, 4.4, 240, 380, .4); rhodes(P, t, g[0] + 12, 6, .3 * f, .4)
        for i, m in enumerate(a): rhodes(P, t + .5 + i * .16, m, 6.5 - i * .3, .26 * f, .55, -.3 + .2 * i)
        if b >= 1 and b < 14:
            for i, (x, m) in enumerate(M[b % 8]): rhodes(P, t + x, n(m), 3.4, .23 * f, .7, .35)
    finir(P, 'maree', D, 3.6, .6, .1, 0.8, -24)

def verriere(D):
    """Fa majeur, à six temps. Harpe en vagues lentes, violoncelles, un célesta très haut."""
    e = .4; T = 12 * e; N = 32; P = Piste(N * T + 9, 109)
    G = [('F2 C3', 'G3 A3 C4 E4'), ('A1 E2', 'G3 C4 E4 G4'), ('Bb1 F2', 'A3 C4 D4 F4'), ('C2 G2', 'F3 G3 C4 D4'), ('D2 A2', 'F3 C4 E4 A4'), ('G1 D2', 'F3 Bb3 D4 A4'), ('C2 G2', 'F3 Bb3 D4 G4'), ('F2 C3', 'G3 A3 D4 G4')]
    dessin = [0, 2, 3, 4, 5, 4, 3, 5, 4, 3, 2, 3]; V = ['C4', 'E4', 'D4', 'C4', 'A3', 'D4', 'D4', 'C4']
    for b in range(N):
        t = b * T; g, a = [A(x) for x in G[b % 8]]; f = onde(b, N, .72); L = [g[0] + (12 if g[0] < 34 else 0), g[1]] + a
        for i, k in enumerate(dessin):
            if b < 2 and i % 2: continue
            harpe(P, t + i * e, L[k], 4, (.3 if i == 0 else .19 if i % 3 == 0 else .15) * f, -.45 + .16 * k, .6)
        if b >= 2 and b % 2 == 0:
            for m in (g[0] + 12, a[0]): cordes(P, t - .6, m, T - .4, .2 * f, 2.6, 3.4, 620, .65)
        elif b >= 2:
            for m in (g[0] + 12, a[0]): cordes(P, t - .6, m, T - .4, .19 * f, 2.6, 3.4, 620, .65)
        if b >= 6 and not 18 <= b < 20: cordes(P, t - .3, n(V[b % 8]), T - .3, .25 * f, 2, 3, 900, .7)
        if b >= 8 and b % 4 == 3:
            for i, m in enumerate(a[-2:]): lames(P, t + (6 + 3 * i) * e, m + 24, 3, .07 * f, .4, .85)
    for i, m in enumerate(A('F2 C3 A3 C4 E4 G4 C5')): harpe(P, N * T + i * .2, m, 6, .28 - .02 * i, -.4 + .13 * i, .7)
    for m in A('F3 A3 C4'): cordes(P, N * T - .5, m, 4.5, .18, 2.4, 3.8, 620, .7)
    finir(P, 'verriere', D, 3.8, .66, .12, 1.1, -24)

def encre(D):
    """Ré bémol, soixante-douze à la noire. Lo-fi à pas feutrés : piano électrique, contrebasse, balais à peine posés."""
    q = 60 / 72; T = 4 * q; N = 44; P = Piste(N * T + 8, 113); sw = .57  # la deuxième croche tombe un peu tard
    G = [('Db2', 'F3 Ab3 C4 Eb4'), ('Bb1', 'Ab3 C4 F4'), ('Eb2', 'Gb3 Bb3 Db4 F4'), ('Ab1', 'Gb3 Bb3 Db4 F4'), ('Gb1', 'F3 Ab3 Bb3 Db4'), ('F1', 'Eb3 Ab3 C4 Eb4'), ('Eb2', 'Gb3 Bb3 Db4 F4'), ('Ab1', 'Gb3 Bb3 Eb4')]
    M = [[(2, 'Ab4', 1), (3, 'Eb5', 2)], [(1, 'F5', 2)], [(2, 'Db5', 1), (3, 'Bb4', 2)], [], [(2, 'Ab4', 1), (3, 'Db5', .9)], [(1, 'C5', 2)], [(2, 'F5', 1), (3, 'Db5', 2)], []]
    for b in range(N):
        t = b * T; s, a = G[b % 8]; s, a = n(s), A(a); f = onde(b, N, .75)
        for i, m in enumerate(a): rhodes(P, t + .018 * i, m, 2.6 * q, .29 * f, .42, -.3 + .2 * i)
        if b % 2: 
            for i, m in enumerate(a[1:]): rhodes(P, t + (2 + sw) * q + .015 * i, m, 1.2 * q, .17 * f, .42, -.2 + .2 * i)
        if b >= 2: basse(P, t, s + (12 if s < 30 else 0), 2.2 * q, .36 * f); basse(P, t + (2 + sw) * q, s + (12 if s < 30 else 0) + (0 if b % 2 else 7 if s < 33 else -5), 1.1 * q, .22 * f)
        if 4 <= b < N - 2:
            caisse(P, t, .3 * f); caisse(P, t + (2 + sw) * q, .19 * f)
            for x, v in ((1, .3), (3, .33)): balai(P, t + x * q, v * f, .2)
            for x in range(4): balai(P, t + (x + sw) * q, .09 * f, .07)
        if b >= 8 and not 24 <= b < 28:
            for x, m, l in M[b % 8]: piano(P, t + x * q, n(m), l * q, .3 * f, .62, 1.8)
        if b % 2 == 0 and b >= 4:
            for m in a[:2]: nappe(P, t - .6, m, 2 * T - .5, .13 * f, 2.6, 3, 300, 620, .6)
    for i, m in enumerate(A('Db2 Ab2 F3 C4 Eb4')): rhodes(P, N * T + i * .1, m, 5.5, .3 - .03 * i, .55)
    finir(P, 'encre', D, 2.2, .42, .15, 0.8, -24)

def cloitre(D):
    """Ré dorien. Un chœur à bouche fermée, une cloche de temps en temps, beaucoup de pierre autour."""
    T = 9.2; P = Piste(16 * T + 11, 127)
    G = [('D3 A3', 'D4 F4'), ('C3 G3', 'E4 G4'), ('A2 E3', 'C4 E4'), ('G2 D3', 'B3 D4'), ('F2 C3', 'A3 C4'), ('C3 G3', 'C4 E4'), ('G2 D3', 'B3 G4'), ('D3 A3', 'D4 A4')]
    H = [('A4', None), ('G4', 'E4'), ('E4', 'C4'), ('G4', 'D4'), ('A4', 'C5'), ('G4', None), ('B4', 'G4'), ('A4', None)]
    for b in range(16):
        t = b * T; g, a = [A(x) for x in G[b % 8]]; f = onde(b, 16)
        for m in g: choeur(P, t - .8, m, T - .8, .3 * f, 'm' if b < 4 else 'ou', 2.6, 3.6)
        for m in a: choeur(P, t - .5, m, T - 1, .24 * f, 'ou', 2.8, 3.6)
        cordes(P, t - .8, g[0], T - .8, .16 * f, 3, 3.8, 420, .6)
        if b >= 4:
            x, y = H[b % 8]; choeur(P, t + 1.4, n(x), 3.4 if y else 5.2, .15 * f, 'o', 1.8, 3, .85)
            if y: choeur(P, t + 5, n(y), 3, .13 * f, 'o', 1.6, 3, .85)
        if b % 4 == 0: bol(P, t + .2, g[0], .2 * f, -.2, 12, .75)
        if b % 4 == 2 and b > 4: bol(P, t + 4.4, a[1], .08 * f, .35, 10, .85)
    for m in A('D3 A3 D4 A4'): choeur(P, 16 * T - .8, m, 5.6, .24, 'm', 2.6, 4.4)
    finir(P, 'cloitre', D, 5.6, .85, .12, 1.2, -24)

def orbite(D):
    """Si mineur, vu de très loin. Nappe électronique, quelques notes qui s'éloignent d'une oreille à l'autre."""
    T = 10; P = Piste(15 * T + 11, 131); r = P.r
    G = [('B1 F#2', 'A3 D4 F#4'), ('G1 D2', 'B3 C#4 F#4'), ('D2 A2', 'F#3 C#4 F#4'), ('A1 E2', 'B3 C#4 E4'), ('E2 B2', 'G3 D4 F#4'), ('G1 D2', 'B3 D4 A4'), ('F#1 C#2', 'A3 C#4 E4'), ('A1 E2', 'B3 C#4 E4')]
    S = [('F#5 D5 A4'), ('F#5 C#5 B4'), ('A5 F#5 C#5'), ('E5 C#5 B4'), ('F#5 D5 B4'), ('A5 D5 B4'), ('E5 C#5 A4'), ('E5 B4 C#5')]
    for b in range(15):
        t = b * T; g, a = [A(x) for x in G[b % 8]]; f = onde(b, 15)
        for i, m in enumerate(a): nappe(P, t - 1.6 + .5 * i, m, T, .3 * f, 4.2, 5.4, 300, 1250 if b % 2 else 850, .75, 6, 1.15)
        nappe(P, t - 1.6, g[0] + 12, T + .5, .42 * f, 3.6, 4.6, 200, 340, .35); nappe(P, t - 1, g[1] + 12, T, .2 * f, 3.6, 4.6, 260, 520, .6)
        if b >= 1:
            for i, m in enumerate(A(S[b % 8])):
                for e in range(5): k = .66 ** e; lames(P, t + 2.2 + i * 1.25 + e * .625 * 1.5, m, 1.9, .13 * f * k, (-1) ** (e + i) * (.2 + .15 * e), .75)
        if b >= 3 and b % 2: verre(P, t + 5.5, a[-1] + 12, 3.6, .11 * f, .3 * (-1) ** (b // 2))
    finir(P, 'orbite', D, 5, .8, .1, 0.7, -24, .75)

def bois(D):
    """Do majeur. Guitare de nylon jouée pour soi, violoncelles derrière."""
    q = 60 / 63; T = 4 * q; N = 38; P = Piste(N * T + 8, 137)
    G = [('C3', 'G3 D4 E4 G4'), ('B2', 'G3 D4 G4 B4'), ('A2', 'G3 C4 E4 G4'), ('E3', 'G3 D4 E4 G4'), ('F2', 'C4 E4 G4 A4'), ('C3', 'G3 C4 E4 G4'), ('D3', 'A3 D4 F4 A4'), ('G2', 'F3 C4 D4 G4')]
    dessin = [(0, -1), (1, 1), (1.5, 2), (2, 0), (2.5, 3), (3, 2), (3.5, 1)]; M = [[(0, 'E5', 2)], [(1, 'D5', 2)], [(0, 'C5', 1), (1, 'E5', 2)], [(0, 'B4', 3)], [(0, 'C5', 2), (2, 'A4', 2)], [(1, 'G4', 2)], [(0, 'A4', 1), (1, 'D5', 2)], [(0, 'C5', 3)]]
    for b in range(N):
        t = b * T; s, a = G[b % 8]; s, a = n(s), A(a); f = onde(b, N, .75)
        for x, i in dessin:
            if (b < 2 or b % 8 == 7) and x in (1.5, 3.5): continue
            guitare(P, t + x * q, s if i < 0 else a[i], (4 if i < 0 else 2.6) * q, (.4 if i < 0 else .23 if x in (1, 3) else .19) * f, -.15 + .1 * i)
        if b >= 4 and not 20 <= b < 22:
            for x, m, l in M[b % 8]: guitare(P, t + x * q, n(m), l * q + .15, .27 * f, .2, .5)
        if b >= 6 and b % 2 == 0:
            s2, a2 = G[(b + 1) % 8]
            cordes(P, t - .5, s + (0 if s > 44 else 12), T - .2, .22 * f, 2.2, 3, 560, .55); cordes(P, t + T - .5, n(s2) + (0 if n(s2) > 44 else 12), T - .2, .22 * f, 2.2, 3, 560, .55)
            for m in a[:2]: cordes(P, t - .5, m, T - .2, .15 * f, 2.4, 3, 720, .65)
    for i, m in enumerate(A('C3 G3 D4 E4 G4 C5')): guitare(P, N * T + i * .16, m, 4.5, .32 - .02 * i, -.2 + .08 * i)
    for m in A('C3 G3 E4'): cordes(P, N * T - .5, m, 3.6, .17, 2, 3.6, 600, .65)
    finir(P, 'bois', D, 2.4, .46, .1, 0.9, -24)

def neige(D):
    """Mi majeur, très clair et très lent. Célesta, verre frotté, et du silence."""
    T = 8.8; P = Piste(17 * T + 10, 139)
    G = [('E2 B2', 'G#3 D#4 F#4'), ('C#2 G#2', 'E3 B3 G#4'), ('A1 E2', 'C#4 E4 B4'), ('B1 F#2', 'C#4 E4 F#4'), ('F#1 C#2', 'A3 E4 G#4'), ('C#2 G#2', 'E4 G#4 B4'), ('A1 E2', 'C#4 E4 G#4'), ('B1 F#2', 'C#4 E4 F#4')]
    M = [[(1.5, 'B5'), (3, 'G#5'), (5.4, 'F#5')], [(2, 'E5'), (4, 'G#5')], [(1.5, 'E5'), (3, 'B5'), (4.5, 'C#6')], [(2.4, 'F#5')], [(1.5, 'C#6'), (3, 'G#5'), (5, 'E5')], [(2, 'B5'), (4.4, 'G#5')], [(1.5, 'E5'), (3, 'C#5'), (5, 'B4')], [(2.6, 'F#5'), (4.2, 'B5')]]
    for b in range(16):
        t = b * T; g, a = [A(x) for x in G[b % 8]]; f = onde(b, 16)
        for m in a: nappe(P, t - 1.4, m, T, .24 * f, 3.8, 4.8, 420, 980, .8, 5, 1.5)
        nappe(P, t - 1.2, g[0] + 12, T, .32 * f, 3.4, 4.4, 230, 380, .45); verre(P, t + .6, a[-1] + (12 if a[-1] < 68 else 0), 4.5, .12 * f, -.35); verre(P, t + 3.4, a[1] + 12, 3.8, .1 * f, .35)
        if b % 2 == 0: piano(P, t, g[0] + 12, 7, .22 * f, .7, 2)
        for i, (x, m) in enumerate(M[b % 8]):
            m = n(m); v = (.15 if m < 80 else .11) * f; lames(P, t + x, m, 3.4, v, .3 * (-1) ** i, .75)
            if b >= 8: lames(P, t + x + .02, m - 12, 3, v * .6, -.2, .7)
    for i, m in enumerate(A('E3 B3 G#4 B4 E5')): lames(P, 16 * T + i * .5, m, 5, .16 - .012 * i, -.3 + .15 * i, .8)
    for m in A('E3 G#3 B3'): nappe(P, 16 * T - 1.4, m, 5, .24, 3.2, 5, 380, 700, .8)
    finir(P, 'neige', D, 5, .8, .14, 0.7, -24)

def pierres(D):
    """La, sans mode affirmé. Bols chantants, flûte alto, un bourdon qui respire."""
    P = Piste(162, 149); B = [('A2 E3', 'B3 E4'), ('F2 C3', 'A3 E4'), ('D3 A3', 'E4'), ('A2 E3', 'C4 E4'), ('G2 D3', 'B3 D4'), ('A2 E3', 'B3 E4')]; T = 12.6
    for b in range(12):
        t = b * T; g, a = [A(x) for x in B[b % 6]]; f = onde(b, 12)
        for m in g: nappe(P, t - 1.5, m, T + .6, .36 * f, 4.4, 5.6, 230, 520, .5)
        for m in a: nappe(P, t - 1, m, T, .2 * f, 4.6, 5.6, 320, 760, .75)
        bol(P, t + .4, g[0] + 12, .27 * f, -.3, 15, .6); bol(P, t + 4.6, g[1] + 12, .17 * f, .35, 14, .65)
        if b % 2: bol(P, t + 8.4, a[-1] + 12, .08 * f, .1, 12, .8)
    F = [(27, 'A4 3.2, G4 1.6, E4 4.4'), (52, 'E4 1.8, A4 2.2, B4 4.6'), (77, 'A4 2, D5 2, A4 1.6, E4 4.6'), (103, 'D4 1.8, G4 2, B4 1.6, A4 4.6'), (128, 'E4 2, A4 2.2, B4 1.8, A4 5')]
    for t, s in F:
        for x in s.split(', '): m, d = x.split(); d = float(d); flute(P, t, n(m), d - .08, .25); t += d
    finir(P, 'pierres', D, 4.6, .75, .15, 1, -24)

if __name__ == '__main__':
    noms = [x for x in sys.argv[1:] if x in NAPPES] or list(NAPPES); D = next((x for x in sys.argv[1:] if x not in NAPPES), os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'son'))
    for x in noms: globals()[x](D)
