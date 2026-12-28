"""Petit serveur qui fait tourner le quiz sur cet ordinateur : python outils/serveur.py [port] [ouvrir page] [discret]
Il ne garde rien en cache, donc une page rechargée montre toujours la dernière version.
« ouvrir page » affiche la page dans une fenêtre sans menus (Chrome ou Edge). « discret » : lancé par l'icône, sans fenêtre noire,
il s'arrête tout seul une dizaine de minutes après la fermeture du jeu."""
import asyncio, functools, http.server, json, os, pathlib, re, shutil, subprocess, sys, tempfile, threading, time, urllib.parse, urllib.request, webbrowser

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

# ---------- la relecture par Claude ----------
# Elle passe par le programme Claude installé sur cet ordinateur et par le compte de la personne qui l'a connecté : aucune clé à donner.
# Claude ne reçoit que le texte à relire. Il peut chercher sur internet pour vérifier un fait, rien d'autre : ni lire, ni écrire, ni lancer quoi que ce soit ici.
SANS_FENETRE = getattr(subprocess, 'CREATE_NO_WINDOW', 0); une_relecture = threading.Semaphore(2)
def programme_claude():
    p = pathlib.Path.home() / '.local' / 'bin' / ('claude.exe' if os.name == 'nt' else 'claude'); p = str(p) if p.exists() else shutil.which('claude')
    return [p] if p and not p.lower().endswith(('.cmd', '.bat')) else None  # un fichier .cmd relirait les guillemets de travers
def claude(options, entree='', delai=30):
    env = {k: v for k, v in os.environ.items() if not k.upper().startswith(('CLAUDE', 'ANTHROPIC'))}
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
        r = subprocess.run([*programme_claude(), *options], input=entree, capture_output=True, encoding='utf-8', errors='replace', env=env, cwd=d, timeout=delai, creationflags=SANS_FENETRE)
    return json.loads(r.stdout)
def etat_claude():
    if not programme_claude(): return {'installe': False, 'connecte': False}
    try: return {'installe': True, 'connecte': claude(['auth', 'status']).get('loggedIn') is True}
    except (OSError, ValueError, AttributeError, subprocess.TimeoutExpired): return {'installe': True, 'connecte': False}
def relire(consigne, schema):
    """La réponse de Claude, déjà rangée selon le schéma. Lève une erreur avec un message à montrer."""
    options = ['-p', '--output-format', 'json', '--json-schema', json.dumps(schema, ensure_ascii=False), '--tools', 'WebSearch', '--allowedTools', 'WebSearch', '--safe-mode', '--no-session-persistence', '--model', 'sonnet']
    try:
        with une_relecture: r = claude(options, consigne, 280)
    except subprocess.TimeoutExpired: raise RuntimeError('Claude met trop de temps à répondre. Réessaie dans un moment.')
    except (OSError, ValueError): raise RuntimeError('Claude n’a pas pu démarrer sur cet ordinateur.')
    mot = str(r.get('result') or '')
    if r.get('is_error') or r.get('subtype', 'success') != 'success':
        if re.search(r'log ?in|authenticat|401', mot, re.I): raise PermissionError('Claude n’est pas connecté à ton compte.')
        if re.search(r'limit|429|quota', mot, re.I): raise RuntimeError('La limite d’utilisation de ton compte Claude est atteinte. Réessaie plus tard : ce qui est déjà relu est gardé.')
        raise RuntimeError('Claude n’a pas pu relire le quiz. Vérifie la connexion internet, puis réessaie.')
    s = r.get('structured_output')
    if isinstance(s, dict): return s
    try: return json.loads(mot[mot.index('{'):mot.rindex('}') + 1])
    except ValueError: raise RuntimeError('La réponse de Claude est illisible. Réessaie.')

# ---------- la communauté ----------
verrou = threading.Lock()
def ranger(q):
    """La ligne de la bibliothèque et le fichier d'un quiz proposé. Lève une erreur s'il n'est pas complet et relu."""
    Q = q['questions']
    if not re.fullmatch(r'c[a-z0-9]{4,20}', q['id']) or len(Q) < 5 or not q['titre'].strip() or not re.fullmatch(r'[a-z]{3,12}', q['theme']): raise ValueError
    if q['niveau'] not in (1, 2, 3, 4, 5) or not q['ages'] or not set(q['ages']) <= {6, 9, 12, 15, 18} or not q['relecture']['par']: raise ValueError
    ligne = {'id': q['id'], 'titre': q['titre'][:80], 'sujet': str(q.get('sujet') or '')[:140], 'n': len(Q), 'duree': sum(int(x['duree']) for x in Q), 'infos': round(sum(max(0, len(x['info']) / 11 - 0.9) for x in Q if x.get('info')))}  # infos : le temps de les lire, comme tempsInfos dans js/identite.js
    ligne |= {k: q[k] for k in ('vedette', 'couleur', 'decor', 'theme', 'niveau', 'ages', 'auteur') if q.get(k)}
    return ligne, q
def inscrire(dossier, ligne, contenu):
    ecrire = lambda f, t: f.write_text(t, 'utf-8', newline='\n')
    index = dossier / 'quiz' / 'index.json'; liste = [x for x in json.loads(index.read_text('utf-8')) if x['id'] != ligne['id']] + [ligne]
    ecrire(dossier / 'quiz' / f"{ligne['id']}.json", json.dumps(contenu, ensure_ascii=False, indent=1) + '\n'); ecrire(index, json.dumps(liste, ensure_ascii=False, indent=1) + '\n')
    note = dossier / '.gitignore'; permis = f"!/quiz/{ligne['id']}.json"
    if note.exists():
        L = note.read_text('utf-8').splitlines()
        if permis not in L: L.insert(max((i for i, x in enumerate(L) if x.startswith('!/quiz/')), default=len(L) - 1) + 1, permis); ecrire(note, '\n'.join(L) + '\n')

class SansCache(http.server.SimpleHTTPRequestHandler):
    protocol_version, timeout = 'HTTP/1.1', 30  # une même connexion sert plusieurs fichiers
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp'}
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
    def do_GET(self):
        veille['minutes'] = 0
        chemin = urllib.parse.urlsplit(self.path).path
        if chemin == '/voix-ms': self.voix()
        elif chemin == '/claude': self.rendre(200, 'application/json', json.dumps(etat_claude()).encode()) if self.chez_nous() else self.rendre(403, 'text/plain', b'')
        else: super().do_GET()
    def do_POST(self):
        veille['minutes'] = 0
        chemin = urllib.parse.urlsplit(self.path).path
        if chemin == '/communaute': self.communaute()
        elif chemin == '/relecture': self.relecture()
        else: self.rendre(404, 'text/plain', b'')
    def chez_nous(self):
        """La demande vient-elle d'une page du jeu, ouverte sur cet ordinateur ?"""
        return (self.headers.get('Host') or '').rsplit(':', 1)[0] in ('localhost', '127.0.0.1') and self.headers.get('Sec-Fetch-Site', 'same-origin') == 'same-origin'
    def relecture(self):
        """Fait relire un texte par Claude : { consigne, schema } entre, la réponse rangée selon le schéma sort."""
        refus = lambda code, mot: self.rendre(code, 'text/plain; charset=utf-8', mot.encode()); n = int(self.headers.get('Content-Length') or 0)
        if not 0 < n <= 400_000: self.close_connection = True; return refus(413, 'Ce quiz est trop long pour être relu en une fois.')
        corps = self.rfile.read(n)
        if not self.chez_nous() or 'json' not in (self.headers.get('Content-Type') or ''): return refus(403, '')
        try: d = json.loads(corps); consigne, schema = d['consigne'], d['schema']; assert isinstance(consigne, str) and isinstance(schema, dict) and len(json.dumps(schema)) < 8000
        except (ValueError, KeyError, TypeError, AssertionError): return refus(400, '')
        if not programme_claude(): return refus(503, 'Le programme Claude n’est pas installé sur cet ordinateur.')
        try: self.rendre(200, 'application/json', json.dumps(relire(consigne, schema), ensure_ascii=False).encode())
        except PermissionError as e: refus(401, str(e))
        except RuntimeError as e: refus(502, str(e))
    def communaute(self):
        """Range un quiz vérifié avec ceux de la communauté : son fichier, sa ligne dans quiz/index.json, et l'autorisation d'être publié.
        Réservé aux pages du jeu ouvertes sur cet ordinateur. Rien ne part en ligne : cela se fait à la prochaine publication."""
        refus = lambda code, mot: self.rendre(code, 'text/plain; charset=utf-8', mot.encode())
        n = int(self.headers.get('Content-Length') or 0)
        if not 0 < n <= 40_000_000: self.close_connection = True; return refus(413, 'Le fichier dépasse 40 Mo : allège les vidéos.')
        corps = self.rfile.read(n)
        if not self.chez_nous() or 'json' not in (self.headers.get('Content-Type') or ''): return refus(403, '')
        try: ligne, contenu = ranger(json.loads(corps))
        except (ValueError, KeyError, TypeError, AttributeError): return refus(400, 'Sa fiche ou ses questions sont incomplètes.')
        with verrou: inscrire(racine, ligne, contenu)
        self.rendre(200, 'application/json', json.dumps(ligne).encode())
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
