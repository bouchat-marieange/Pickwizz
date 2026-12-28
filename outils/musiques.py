"""Les musiques des lieux nobles, composées pour Pickwizz et calculées note à note : aucun échantillon, aucun droit à payer.
    python outils/musiques.py [nom…] [dossier]      (numpy et ffmpeg nécessaires ; les MP3 vont dans son/)
Chaque instrument suit la physique du vrai : partiels légèrement faux du piano, deux cordes qui battent, étouffoir, bois du marteau, salle réverbérante."""
import numpy as np, subprocess, sys, os
SR = 44100; TAU = 2 * np.pi
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
NOMS = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def n(s):  # 'F#4' -> 66
    d = NOMS[s[0]]; i = 1
    while s[i] in '#b': d += 1 if s[i] == '#' else -1; i += 1
    return 12 * (int(s[i:]) + 1) + d

MEM = {}  # chaque note n'est calculée qu'une fois, puis rejouée : cent fois plus rapide
def garde(cle, faire):
    if cle not in MEM: MEM[cle] = faire()
    return MEM[cle]
def sinus(f, k, ph=0.0):  # une sinusoïde fixe, par produit de complexes : bien moins cher que np.sin
    n = len(k); b = 512; m = -(-n // b); w = TAU * f / SR; return (np.exp(1j * (w * b * np.arange(m) + ph))[:, None] * np.exp(1j * w * np.arange(b))[None]).ravel()[:n].imag

class Piste:
    def __init__(self, duree, graine): self.L = int(duree * SR); self.sec = np.zeros((self.L, 2)); self.rev = np.zeros((self.L, 2)); self.r = np.random.default_rng(graine)
    def pose(self, t, x, pan=0.0, env=0.35, v=1.0):
        t += 0.04 * np.sin(TAU * t / 15.7) + 0.022 * np.sin(TAU * t / 6.3 + 1)  # le tempo respire, comme sous des doigts
        i = int(max(0, t) * SR); m = min(len(x), self.L - i)
        if m <= 0: return
        a = (pan + 1) * np.pi / 4; g = np.array([np.cos(a), np.sin(a)]) * v; y = x[:m, None] * g if x.ndim == 1 else x[:m] * v
        self.sec[i:i + m] += y * (1 - env * 0.5); self.rev[i:i + m] += y * env

def adoucir(x, fc):  # passe-bas doux, sans phase
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR); h = 1 / np.sqrt(1 + (f / fc) ** 4); return np.fft.irfft(X * (h[:, None] if x.ndim == 2 else h), len(x), axis=0)

def piano(P, t, m, d, v=0.6, env=0.42, feutre=1.0, pan=None):
    """Piano à queue, marteaux garnis de feutre. d : temps avant l'étouffoir."""
    f0 = hz(m); r = P.r; t += r.normal(0, 0.007); v *= 1 + r.normal(0, 0.05); T = min(9.0, 7.5 * (220 / f0) ** 0.42); x = garde(('piano', m, round(v * 4), feutre), lambda: corps(f0, m, max(1, round(v * 4)) / 4, T, feutre, r)); k = np.arange(min(len(x), int((d + 0.9) * SR))) / SR; x = x[:len(k)] * np.where(k < d, 1.0, np.exp(-(k - d) * (9 + 5 * (m < 50))))[:, None]
    P.pose(t, x * 0.17, 0, env, v ** 1.35) if pan is None else P.pose(t, x.mean(1) * 0.24, pan, env, v ** 1.35)

def corps(f0, m, v, T, feutre, r):
    k = np.arange(int(min(T * 1.3, 8.0) * SR)) / SR; x = np.zeros((len(k), 2))
    B = 0.00022 * 2 ** ((m - 60) / 11); N = int(min(16, 7200 / f0)); eclat = (0.62 + 0.75 * v) / feutre
    for q in range(1, N + 1):
        f = f0 * q * np.sqrt(1 + B * q * q); 
        if f > 9000: break
        a = np.exp(-(q - 1) * (0.62 / eclat) * (0.8 + f0 / 1400)) * (0.35 + 0.65 * abs(np.sin(np.pi * q * 0.127)) / 0.9) / q ** 0.25; t1 = T / (1 + 0.42 * (q - 1)); u = k[:int(min(k[-1], t1 * 1.25) * SR)]; e = 0.72 * np.exp(-u * 6.9 / (t1 * 0.38)) + 0.28 * np.exp(-u * 6.9 / t1); bat = 0.16 + 0.25 * r.random()
        for c, s in ((0, -1), (1, 1)): x[:len(u), c] += a * e * (sinus(f + s * bat * 0.5, u, r.random() * 0.4) * 0.62 + sinus(f - s * bat * 0.31, u, 1.1) * 0.38)
    att = 1 - np.exp(-k / (0.0035 + 0.004 * feutre)); x *= (att * np.clip((k[-1] - k) / 0.4, 0, 1))[:, None]
    b = r.normal(0, 1, int(0.09 * SR)); kb = np.arange(len(b)) / SR; b = adoucir(b, 420) * np.exp(-kb * 60) * (1 - np.exp(-kb * 900)); x[:len(b)] += 0.09 * v * b[:, None]; return x

def cordes(P, t, m, d, v=0.3, att=2.2, rel=2.8, fc=1500, env=0.6):
    """Un petit ensemble : sept archets, chacun son vibrato et sa justesse."""
    P.pose(t, garde(('cordes', m, round(d, 1), att, rel, round(fc / 100)), lambda: archets(P.r, m, d, att, rel, fc)), 0, env, v)

def archets(r, m, d, att, rel, fc):  # calculés au tiers de la cadence (rien au-dessus de 5 kHz), puis remontés sans perte
    D = 3; R = SR / D; f0 = hz(m); k = np.arange(int((d + rel) * R)) / R; x = np.zeros((len(k), 2)); e = np.clip(k / att, 0, 1); e = e * e * (3 - 2 * e) * np.where(k < d, 1, np.exp(-(k - d) * 3.2 / rel)) * (0.93 + 0.07 * np.sin(TAU * 0.11 * k + r.random() * 6))
    for j in range(7):
        det = r.normal(0, 0.0016); vib = 0.0022 * np.sin(TAU * (4.6 + r.random()) * k + r.random() * 6) * np.clip((k - 0.7) / 1.8, 0, 1); ph = TAU * np.cumsum(f0 * (1 + det + vib)) / R + r.random() * 6; z = np.exp(1j * ph); w = np.ones(len(k), complex); s = np.zeros(len(k))
        for q in range(1, int(min(14, 5200 / f0)) + 1): w = w * z; s += (w * np.exp(0.7j * q)).imag / q ** 1.25 / (1 + (f0 * q / fc) ** 2)
        a = (r.uniform(-0.85, 0.85) + 1) * np.pi / 4; x += s[:, None] * np.array([np.cos(a), np.sin(a)])
    x *= e[:, None] * 0.05; return np.fft.irfft(np.fft.rfft(x, axis=0), len(x) * D, axis=0) * D

def lames(P, t, m, d=2.6, v=0.4, pan=0.2, env=0.5, bois=False):
    """Vibraphone (moteur lent), ou marimba de bois."""
    f0 = hz(m); r = P.r; t += r.normal(0, 0.006); k = np.arange(int(d * SR)) / SR; T = (0.55 if bois else 3.4) * (440 / f0) ** 0.35; x = np.zeros(len(k))
    for q, a, dv in ((1, 1, 1), (3.93 if bois else 3.99, 0.2 if bois else 0.13, 3.2), (9.4 if bois else 10.1, 0.07 if bois else 0.035, 8)):
        if f0 * q < 11000: x += a * sinus(f0 * q, k, r.random()) * np.exp(-k * 4.6 * dv / T)
    x *= (1 - np.exp(-k / 0.0022)) * (1 if bois else 0.86 + 0.14 * np.sin(TAU * 3.1 * k + 1)); x *= np.clip((d - k) / 0.25, 0, 1); P.pose(t, x * 0.2, pan + r.normal(0, 0.05), env, v)

def harpe(P, t, m, d=3.4, v=0.4, pan=-0.2, env=0.5):
    f0 = hz(m); r = P.r; t += r.normal(0, 0.005); k = np.arange(int(d * SR)) / SR; T = min(5, 3.6 * (330 / f0) ** 0.5); x = np.zeros(len(k))
    for q in range(1, int(min(18, 9000 / f0)) + 1): x += np.sin(np.pi * q * 0.31) / q ** 1.15 * sinus(f0 * q * np.sqrt(1 + 0.00007 * q * q), k, q) * np.exp(-k * 6.9 * (1 + 0.3 * (q - 1)) / T)
    x *= (1 - np.exp(-k / 0.0014)) * np.clip((d - k) / 0.3, 0, 1); P.pose(t, x * 0.2, pan, env, v)

def basse(P, t, m, d, v=0.5):
    """Contrebasse pincée : la corde glisse d'un rien avant de se poser."""
    f0 = hz(m); r = P.r; t += r.normal(0, 0.008); k = np.arange(int((d + 0.25) * SR)) / SR; g = f0 * (1 + 0.006 * np.exp(-k * 26)); ph = TAU * np.cumsum(g) / SR; x = np.zeros(len(k))
    for q, a, dv in ((1, 1, 1), (2, 0.55, 1.5), (3, 0.24, 2.3), (4, 0.12, 3.4), (5, 0.05, 5)): x += a * np.sin(q * ph + 0.3 * q) * np.exp(-k * 1.5 * dv)
    x *= (1 - np.exp(-k / 0.006)) * np.where(k < d, 1, np.exp(-(k - d) * 18)); b = adoucir(r.normal(0, 1, len(k)), 700) * np.exp(-k * 55) * (1 - np.exp(-k / 0.002)); P.pose(t, (x + 0.35 * b) * 0.2, 0.05, 0.16, v)

def salle(x, T=3.0, pre=0.028, fc=5200, graine=5):
    """Une grande salle : premières réflexions, puis une queue dont l'aigu s'éteint avant le grave."""
    r = np.random.default_rng(graine); L = int(T * 1.25 * SR); k = np.arange(L) / SR; h = np.zeros((L, 2))
    for c in range(2):
        b = r.normal(0, 1, L); q = np.zeros(L)
        for bas, haut, kt in ((90, 500, 1.12), (500, 2000, 1.0), (2000, fc, 0.62)): X = np.fft.rfft(b); f = np.fft.rfftfreq(L, 1 / SR); X *= np.exp(-((np.log(np.maximum(f, 1) / np.sqrt(bas * haut)) / np.log(haut / bas) * 1.7) ** 2)); y = np.fft.irfft(X, L); q += y / y.std() * np.exp(-k * 6.9 / (T * kt))
        q *= 1 - np.exp(-k / 0.02); h[:, c] = q
        for _ in range(9): i = int((0.008 + 0.06 * r.random()) * SR); h[i, c] += r.choice([-1, 1]) * 5 * (1 - i / (0.075 * SR))
    h /= np.sqrt((h ** 2).sum(0)); M = len(x) + L; F = 1 << int(np.ceil(np.log2(M))); y = np.fft.irfft(np.fft.rfft(x, F, axis=0) * np.fft.rfft(h, F, axis=0), F, axis=0)[:len(x)]; d = int(pre * SR); return np.vstack([np.zeros((d, 2)), y[:-d]])

def finir(P, nom, dossier, T=3.0, mouille=0.55, chaud=0.0, clair=0.9, cible=-22, large=0.62):
    x = P.sec + mouille * salle(P.rev, T); X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR); X *= ((f / 34) ** 4 / (1 + (f / 34) ** 4) * (1 + chaud * np.exp(-((np.log(np.maximum(f, 1) / 210)) / 0.7) ** 2)) * (1 + clair / (1 + (1100 / np.maximum(f, 1)) ** 2)) / np.sqrt(1 + (f / 11500) ** 6))[:, None]; x = np.fft.irfft(X, len(x), axis=0); c = x.mean(1, keepdims=True); x = c + (x - c) * large  # largeur contenue : reste plein sur une enceinte seule
    F = 1102; e = (x[:len(x) // F * F].mean(1).reshape(-1, F) ** 2).mean(1); act = e[e > 1e-5 * e.max()]; g = 10 ** (cible / 20) / np.sqrt(act.mean()); x *= g; pic = np.abs(x).max(); lim = 10 ** (-3 / 20)
    if pic > lim: s = lim * 0.72; a = np.abs(x); x = np.where(a > s, np.sign(x) * (s + (lim - s) * np.tanh((a - s) / (lim - s))), x)
    i = int(3.5 * SR); x[-i:] *= (np.cos(np.linspace(0, np.pi, i)) * 0.5 + 0.5)[:, None]; w = (np.clip(x, -1, 1) * 32767).astype('<i2').tobytes(); s = os.path.join(dossier, nom + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '4', '-metadata', 'title=' + TITRES[nom], '-metadata', 'artist=Pickwizz', s], input=w, check=True)
    print(f'{nom:12} {len(x) / SR:6.1f} s  crête {20 * np.log10(np.abs(x).max()):5.1f} dB  {os.path.getsize(s) / 1e6:.2f} Mo')

TITRES = {'lin': 'Lin et travertin', 'cristal': 'Cristal', 'ligne': 'Ligne claire', 'echappement': 'Échappement', 'reflets': 'Reflets'}
A = lambda s: [n(x) for x in s.split()]

def lin(D):
    """Ré majeur, piano seul puis cordes. La phrase respire toutes les deux mesures."""
    q = 60 / 63; P = Piste(34 * 4 * q + 8, 11)
    G = [('D2 A2 F#3', 'C#4 E4 A4'), ('B1 F#2 D3', 'A3 C#4 F#4'), ('G1 D2 B2', 'F#3 A3 D4'), ('A1 E2 B2', 'D4 E4 G4'), ('F#1 C#2 A2', 'E3 A3 C#4'), ('G1 D2 B2', 'F#3 B3 D4'), ('E1 B1 G2', 'F#3 B3 D4'), ('A1 E2 D3', 'G3 B3 C#4')]
    M = [[(0, 'F#5', 2.5, .62), (2.5, 'E5', 1.5, .5)], [(0, 'C#5', 3, .56), (3, 'D5', 1, .44)], [(0.5, 'A4', 1.5, .5), (2, 'B4', 2, .52)], [(0, 'E5', 3.5, .55)], [(0.5, 'A5', 1.5, .58), (2, 'E5', 2, .5)], [(0, 'F#5', 1.5, .54), (1.5, 'D5', 2.5, .48)], [(0, 'B4', 1, .46), (1, 'D5', 1, .5), (2, 'G5', 2, .58)], [(0, 'F#5', 2, .5), (2, 'E5', 2, .44)]]
    for b in range(32):
        t = b * 4 * q; g, d = G[b % 8]; g, d = A(g), A(d); f = 0.8 + 0.2 * np.sin(np.pi * b / 31)
        piano(P, t, g[0], 4.2 * q, .5 * f); piano(P, t + q, g[1], 3.1 * q, .36 * f); piano(P, t + 1.5 * q, g[2], 2.6 * q, .33 * f)
        if b >= 4:
            for i, m in enumerate(d): piano(P, t + (2 + i * 0.5 + (0.012 * i)) * q, m, (2 - i * 0.5) * q + 0.4, (.3 + .03 * i) * f)
        if 2 <= b < 30 and b % 16 != 9:
            for s, m, l, v in M[b % 8]: piano(P, t + s * q, n(m) + (12 if 16 <= b < 24 and s == 0 and b % 2 else 0) * 0, l * q + 0.3, v * f, .5)
            if 16 <= b < 26 and b % 2 == 0: s, m, l, v = M[b % 8][0]; piano(P, t + s * q + 0.02, n(m) - 12, l * q, v * .5)
        if b >= 12:
            for m in (g[1] + 12, d[0], d[1]): cordes(P, t - .4, m, 4 * q - .1, .2 if b < 24 else .15, fc=1100)
    for i, m in enumerate(A('D2 A2 F#3 C#4 E4 A4 F#5')): piano(P, 128 * q + i * .16, m, 6.5, .46 - .03 * i)
    finir(P, 'lin', D, 2.9, .5, .15)

def cristal(D):
    """Valse lente de fin de soirée : contrebasse, piano en accords ouverts, vibraphone."""
    q = 60 / 80; P = Piste(50 * 3 * q + 8, 23)
    G = [('Eb2', 'G3 Bb3 D4 F4'), ('D2', 'F3 A3 C4 E4'), ('C2', 'Eb3 G3 Bb3 D4'), ('F1', 'Eb3 A3 D4 G4'), ('Bb1', 'D3 F3 A3 C4'), ('G1', 'F3 Bb3 D4 A4'), ('C2', 'Eb3 G3 Bb3 D4'), ('F1', 'Eb3 G3 Bb3 C4'), ('Eb2', 'G3 Bb3 D4 F4'), ('Ab1', 'Gb3 Bb3 C4 F4'), ('Bb1', 'D3 A3 C4 F4'), ('G1', 'F3 B3 Eb4 Ab4'), ('C2', 'Eb3 Bb3 D4 G4'), ('F1', 'Eb3 A3 C4 G4'), ('Bb1', 'D3 F3 A3 C4'), ('Bb1', 'D3 G3 A3 C4')]
    M = [[(0, 'D5', 2), (2, 'F5', 1)], [(0, 'E5', 1.5), (1.5, 'C5', 1.5)], [(0, 'D5', 1), (1, 'F5', 1), (2, 'G5', 1)], [(0, 'A5', 2.5)], [(0.5, 'F5', 1), (1.5, 'C5', 1.5)], [(0, 'D5', 3)], [(1, 'Bb4', 1), (2, 'D5', 1)], [(0, 'C5', 3)], [(0, 'Bb5', 2), (2, 'G5', 1)], [(0, 'F5', 1.5), (1.5, 'Eb5', 1.5)], [(0, 'D5', 1), (1, 'F5', 2)], [(0, 'Eb5', 1.5), (1.5, 'B4', 1.5)], [(0, 'D5', 2), (2, 'F5', 1)], [(0, 'G5', 1.5), (1.5, 'A4', 1.5)], [(0, 'C5', 1), (1, 'D5', 2)], []]
    for b in range(48):
        t = b * 3 * q; s, a = G[b % 16]; s, a = n(s), A(a); f = .78 + .22 * np.sin(np.pi * b / 47)
        basse(P, t, s, 1.9 * q, .44 * f)
        if b % 2: basse(P, t + 2 * q, s + (7 if s + 7 < 46 else -5), .8 * q, .3 * f)
        for i, m in enumerate(a): piano(P, t + q + .014 * i, m, 1.7 * q, (.36 + .02 * i) * f, .4)
        if b % 4 == 2:
            for i, m in enumerate(a[1:]): piano(P, t + 2.5 * q + .01 * i, m, .5 * q, .24 * f, .4)
        if b >= 4:
            for x, m, l in M[b % 16]:
                if b < 16 or b >= 32: lames(P, t + x * q, n(m), l * q + 2.2, .42 * f, .24, .55)
                else: piano(P, t + x * q, n(m), l * q + .3, .54 * f, .5)
        if b >= 16:
            for m in (a[0], a[2]): cordes(P, t - .3, m + (0 if m > 50 else 12), 3 * q, .15, fc=1000)
    for i, m in enumerate(A('Bb1 F2 D3 A3 C4 F4')): piano(P, 144 * q + i * .12, m, 6.5, .46 - .03 * i)
    lames(P, 144 * q + 1.1, n('C6'), 6, .3)
    finir(P, 'cristal', D, 2.6, .46, .2)

def ligne(D):
    """Fa lydien : un motif de marimba qui avance, des harmonies qui s'ouvrent une à une."""
    q = 60 / 88; P = Piste(42 * 4 * q + 8, 37)
    G = [('F1 C2', 'A3 C4 E4 G4'), ('F1 C2', 'A3 C4 E4 G4'), ('A1 E2', 'G3 C4 E4 B4'), ('A1 E2', 'G3 C4 E4 B4'), ('G1 D2', 'B3 D4 E4 A4'), ('G1 D2', 'B3 D4 E4 A4'), ('D2 A2', 'F3 C4 E4 A4'), ('C2 G2', 'E3 B3 D4 G4')]
    dessin = [0, 2, 1, 3, 2, 1, 3, 2]; M = [[(0, 'E5', 3)], [(1, 'G5', 1), (2, 'A5', 2)], [(0, 'B5', 2.5)], [(1.5, 'G5', 2.5)], [(0, 'D5', 2), (2, 'E5', 2)], [(0, 'B4', 3)], [(0.5, 'C5', 1), (1.5, 'E5', 2.5)], [(0, 'D5', 4)]]
    for b in range(40):
        t = b * 4 * q; g, a = G[b % 8]; g, a = A(g), A(a); f = .74 + .26 * np.sin(np.pi * b / 39); den = min(1, .78 + b / 24)
        for i in range(8):
            if b < 2 and i % 2: continue
            lames(P, t + i * .5 * q, a[dessin[i]] + (12 if (i in (3, 6) and b % 4 == 3) else 0), 1.1, (.34 if i % 4 == 0 else .23) * f * den, -.3 + .08 * i, .42, True)
        if b >= 4: piano(P, t, g[0], 4 * q, .5 * f, .4); piano(P, t + 2 * q, g[1], 2 * q, .34 * f, .4)
        if b >= 8 and (b % 2 == 0 or b % 8 == 7):
            for m in a[:3]: cordes(P, t - .5, m, (4 if b % 8 >= 6 else 8) * q, .19 * f, fc=1300)
        if b >= 12 and not (24 <= b < 28):
            for x, m, l in M[b % 8]: piano(P, t + x * q, n(m), l * q + .4, .52 * f, .52)
        if b >= 20 and b % 2: 
            for i, m in enumerate(a): harpe(P, t + (2 + i * .25) * q, m + 12, 2.6, .2 * f, .4, .6)
    for i, m in enumerate(A('F1 C2 A2 E3 G3 C4 E4 B4')): piano(P, 160 * q + i * .1, m, 6.5, .46 - .025 * i)
    finir(P, 'ligne', D, 2.7, .44, .1)

def echappement(D):
    """Soixante à la noire : une harpe en croches régulières, un célesta très loin, des cordes graves."""
    q = 1.0; P = Piste(30 * 4 * q + 9, 41)
    G = [('E2', 'B3 E4 F#4 G4 B4'), ('C2', 'G3 C4 E4 F#4 B4'), ('G1', 'B3 D4 F#4 A4 D5'), ('D2', 'A3 D4 E4 F#4 A4'), ('A1', 'G3 C4 E4 B4 D5'), ('B1', 'F#3 A3 D4 E4 B4'), ('C2', 'G3 B3 E4 F#4 D5'), ('B1', 'F#3 B3 D4 E4 A4')]
    dessin = [0, 1, 2, 3, 4, 3, 2, 1]; M = [[(0, 'G5', 3)], [(0, 'F#5', 2), (2, 'E5', 2)], [(0, 'D5', 4)], [(1, 'A5', 1), (2, 'F#5', 2)], [(0, 'E5', 2), (2, 'G5', 2)], [(0, 'F#5', 4)], [(0, 'B5', 3), (3, 'A5', 1)], [(0, 'F#5', 4)]]
    for b in range(28):
        t = b * 4 * q; g, a = G[b % 8]; g, a = n(g), A(a); f = .78 + .22 * np.sin(np.pi * b / 27)
        for i in range(8): harpe(P, t + i * .5 * q, a[dessin[i]], 3.2, (.42 if i % 4 == 0 else .29) * f, -.35 + .09 * dessin[i], .5)
        if b >= 2: basse(P, t, g + (12 if g < 30 else 0), 2.6 * q, .44 * f)
        if b >= 4:
            for m in (g + 12, a[0], a[1]): cordes(P, t - .5, m, 4 * q, .24 * f, fc=850)
        if b >= 8 and not (16 <= b < 18):
            for x, m, l in M[b % 8]: piano(P, t + x * q, n(m), l * q + .5, .46 * f, .6); 
            if b % 4 == 2: lames(P, t + 3 * q, a[4] + 24, 2.4, .13, .5, .8)
        if b >= 18 and b % 2:
            for i, m in enumerate((a[2] + 12, a[4] + 12, a[3] + 12)): lames(P, t + (1.5 + i * .5) * q, m, 2.6, .15 * f, .45, .75)
    for i, m in enumerate(A('E2 B2 G3 B3 F#4 G4 B4 E5')): harpe(P, 112 * q + i * .13, m, 6, .42 - .02 * i, -.3 + .08 * i)
    piano(P, 112 * q, n('E2'), 7, .4)
    finir(P, 'echappement', D, 3.4, .52, .12)

def reflets(D):
    """La bémol majeur, presque immobile : de longues cordes, un piano qui laisse sonner."""
    q = 60 / 50; P = Piste(26 * 4 * q + 10, 53)
    G = [('Ab1 Eb2', 'C4 G4 Bb4', 'Eb3 G3 C4 Bb4'), ('F1 C2', 'Ab3 Eb4 G4', 'Eb3 Ab3 C4 G4'), ('Db2 Ab2', 'F3 C4 Eb4', 'F3 Ab3 C4 Eb4'), ('Eb2 Bb2', 'Ab3 Db4 F4', 'Ab3 Bb3 Db4 F4'), ('C2 G2', 'Eb3 Bb3 G4', 'Eb3 G3 Bb3 D4'), ('F1 C2', 'Ab3 C4 Eb4', 'Eb3 Ab3 C4 G4'), ('Bb1 F2', 'Ab3 Db4 F4', 'F3 Ab3 Db4'), ('Eb2 Bb2', 'G3 C4 F4', 'G3 Bb3 C4 F4')]
    M = [[(1, 'Eb5', 3), (3, 'C5', 1)], [(0, 'G5', 4)], [(1, 'F5', 1), (2, 'Eb5', 2)], [(0, 'Bb4', 4)], [(0.5, 'D5', 1.5), (2, 'Bb4', 2)], [(0, 'G5', 2), (2, 'C5', 2)], [(1, 'F5', 3)], [(0, 'Bb4', 4)]]
    for b in range(24):
        t = b * 4 * q; g, a, c = [A(x) for x in G[b % 8]]; f = .8 + .2 * np.sin(np.pi * b / 23)
        for m in c: cordes(P, t - .5, m, 4 * q - .3, .27 * f, 2.6, 3.4, 950 + 25 * b, .7)
        cordes(P, t - .5, g[0] + 12, 4 * q - .3, .3 * f, 2.6, 3.2, 600, .5); piano(P, t, g[0], 4 * q, .44 * f, .6); piano(P, t + 1 * q, g[1], 3 * q, .3 * f, .6)
        for i, m in enumerate(a): piano(P, t + (1.5 + .5 * i) * q, m, (2.6 - .5 * i) * q, .28 * f, .65)
        if b >= 3 and b % 8 != 7:
            for x, m, l in M[b % 8]: piano(P, t + x * q, n(m), l * q + .6, .5 * f, .7)
        if b % 4 == 3:
            for i, m in enumerate(a + [a[0] + 12, a[1] + 12]): harpe(P, t + (2 + i * .25) * q, m + 12, 3.6, .17 * f, -.4 + .2 * i, .8)
    for i, m in enumerate(A('Ab1 Eb2 C3 G3 Bb3 Eb4 C5')): piano(P, 96 * q + i * .22, m, 8, .42 - .025 * i, .7)
    for m in A('Ab2 Eb3 G3 C4'): cordes(P, 95 * q, m, 6, .24, 2.4, 4, 900, .7)
    finir(P, 'reflets', D, 4.4, .7, .1)

if __name__ == '__main__':
    noms = [x for x in sys.argv[1:] if x in TITRES] or list(TITRES); D = next((x for x in sys.argv[1:] if x not in TITRES), os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'son'))
    for x in noms: globals()[x](D)
