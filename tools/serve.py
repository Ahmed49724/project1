"""Serve the site as it is published (public/ at the root), without Vite.
   python -X utf8 tools/serve.py [port]      default port: 5191"""
import http.server
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kw):
        super().__init__(*args, directory=ROOT, **kw)

    def translate_path(self, path):
        inside = super().translate_path(path)
        public = os.path.join(ROOT, 'public', os.path.relpath(inside, ROOT))
        return public if os.path.isfile(public) else inside

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()


if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5191
    print(f'http://127.0.0.1:{port}/', flush=True)
    http.server.ThreadingHTTPServer(('127.0.0.1', port), Handler).serve_forever()
