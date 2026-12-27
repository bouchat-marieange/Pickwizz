"""Petit serveur qui fait tourner le quiz sur cet ordinateur : python outils/serveur.py [port] [ouvrir page] [discret]
Il ne garde rien en cache, donc une page rechargée montre toujours la dernière version.
« ouvrir page » affiche la page dans une fenêtre sans menus (Chrome ou Edge). « discret » : lancé par l'icône, sans fenêtre noire,
il s'arrête tout seul une dizaine de minutes après la fermeture du jeu."""
import asyncio, functools, http.server, json, pathlib, re, subprocess, sys, threading, time, urllib.parse, urllib.request, webbrowser

racine = pathlib.Path(__file__).resolve().parent.parent
veille = {'minutes': 0}

# ---------- voix naturelles de Microsoft ----------
# Elles passent par la bibliothèque edge-tts : installée avec « pip install edge-tts », ou déjà présente dans un autre
# programme de cet ordinateur, dont le dossier « site-packages » est alors noté dans outils/voix-microsoft.txt.
VOIX = re.compile(r'fr-(?:FR|BE|CH|CA)-[A-Za-z]{2,40}Neural')

@functools.cache
def edge_tts():
    note = racine / 'outils' / 'voix-microsoft.txt'
    if note.exists(): sys.path.append(note.read_text('utf-8').strip())
    try: import edge_tts as m; return m
    except ImportError: return None

async def prononcer(texte, voix):
    son = b''
    async for bout in edge_tts().Communicate(texte, voix).stream():
        if bout['type'] == 'audio': son += bout['data']
    return son

class SansCache(http.server.SimpleHTTPRequestHandler):
    protocol_version, timeout = 'HTTP/1.1', 30  # une même connexion sert plusieurs fichiers
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp'}
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
    def do_GET(self):
        veille['minutes'] = 0
        if urllib.parse.urlsplit(self.path).path == '/voix-ms': self.voix()
        else: super().do_GET()
    def rendre(self, code, type_, corps):
        self.send_response(code); self.send_header('Content-Type', type_); self.send_header('Content-Length', str(len(corps))); self.end_headers(); self.wfile.write(corps)
    def voix(self):
        """/voix-ms dit si les voix sont là ; /voix-ms?v=<voix>&t=<texte> rend le son en MP3. Réservé aux pages du jeu."""
        q = urllib.parse.parse_qs(urllib.parse.urlsplit(self.path).query); v, t = q.get('v', [''])[0], q.get('t', [''])[0].strip()
        if self.headers.get('Sec-Fetch-Site', 'same-origin') not in ('same-origin', 'none'): return self.rendre(403, 'text/plain', b'')
        if not v and not t: return self.rendre(200, 'application/json', json.dumps({'ok': edge_tts() is not None}).encode())
        if edge_tts() is None or not VOIX.fullmatch(v) or not 0 < len(t) <= 700: return self.rendre(400, 'text/plain', b'')
        try: son = asyncio.run(asyncio.wait_for(prononcer(t, v), 25))
        except Exception: son = b''  # pas de réseau, ou service momentanément indisponible : le jeu prendra une autre voix
        self.rendre(200 if son else 502, 'audio/mpeg' if son else 'text/plain', son)
    def do_HEAD(self): veille['minutes'] = 0; super().do_HEAD()
    def log_message(self, *a): pass

class Serveur(http.server.ThreadingHTTPServer):
    request_queue_size = 256  # une page demande une centaine de fichiers d'un coup : avec la file par défaut (5), Windows en refusait
    allow_reuse_address = False  # sous Windows, deux programmes pourraient sinon se partager le même port
    def handle_error(self, *a): pass  # un onglet fermé en plein chargement n'est pas une erreur

def deja_la(port):
    """Le quiz de ce dossier tourne-t-il déjà sur ce port ?"""
    try:
        with urllib.request.urlopen(f'http://localhost:{port}/package.json', timeout=2) as r: return r.read() == (racine / 'package.json').read_bytes()
    except (OSError, ValueError): return False

def navigateur():
    """Chrome, sinon Edge : le chemin que Windows a retenu à leur installation."""
    try: import winreg
    except ImportError: return None
    for nom in ('chrome.exe', 'msedge.exe'):
        for ruche in (winreg.HKEY_CURRENT_USER, winreg.HKEY_LOCAL_MACHINE):
            try: p = winreg.QueryValue(ruche, rf'SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\{nom}')
            except OSError: continue
            if p and pathlib.Path(p.strip('"')).exists(): return p.strip('"')

def montrer(port, page):
    url, n = f'http://localhost:{port}/{page}', navigateur()
    if n: subprocess.Popen([n, f'--app={url}', '--start-maximized'], close_fds=True)
    else: webbrowser.open(url)

def lancer(port, page=None, discret=False):
    for p in range(port, port + 10):
        try: s = Serveur(('127.0.0.1', p), functools.partial(SansCache, directory=str(racine)))
        except OSError:
            if deja_la(p):
                print(f'Le quiz tourne déjà : http://localhost:{p}/', flush=True)
                if page is not None: montrer(p, page)
                return
            continue
        break
    else: raise SystemExit('Aucun port libre : redémarre l’ordinateur, puis réessaie.')
    print(f'Pickwizz : http://localhost:{p}/  (Ctrl+C pour arrêter)', flush=True)
    if page is not None: montrer(p, page)
    if discret:
        def surveiller():  # on compte les minutes sans visite, pas l'heure : un ordinateur en veille ne compte pas
            while veille['minutes'] < 12: time.sleep(60); veille['minutes'] += 1
            s.shutdown()
        threading.Thread(target=surveiller, daemon=True).start()
    try: s.serve_forever()
    except KeyboardInterrupt: pass

if __name__ == '__main__':
    a = sys.argv[1:]; port = int(a[0]) if a and a[0].isdigit() else 8643
    page = (a[a.index('ouvrir') + 1] if len(a) > a.index('ouvrir') + 1 and a[a.index('ouvrir') + 1] != 'discret' else 'labo.html') if 'ouvrir' in a else None
    lancer(port, page, 'discret' in a)
