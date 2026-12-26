"""Petit serveur pour essayer le quiz sur cet ordinateur : python outils/serveur.py
Il ne garde rien en cache, donc une page rechargée montre toujours la dernière version."""
import functools, http.server, pathlib, sys, webbrowser

class SansCache(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json'}
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
    def log_message(self, *a): pass

port = int(sys.argv[1]) if len(sys.argv) > 1 else 8643
racine = pathlib.Path(__file__).resolve().parent.parent
print(f'Kwizz en piste : http://localhost:{port}/labo.html  (Ctrl+C pour arrêter)', flush=True)
serveur = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(SansCache, directory=str(racine)))
if 'ouvrir' in sys.argv: webbrowser.open(f'http://localhost:{port}/labo.html')
serveur.serve_forever()
