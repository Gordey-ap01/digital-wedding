"""Local-only preview. Serves site/ and refreshes the fixed supplier list on request."""
import json
import socket
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse
from refresh import run, OUT

HOST = '127.0.0.1:49371'
lock = threading.Lock()


class StudioServer(ThreadingHTTPServer):
    allow_reuse_address = False

    def server_bind(self):
        if hasattr(socket, 'SO_EXCLUSIVEADDRUSE'):
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()


class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(OUT.parent),**kwargs)

    def json_response(self,data):
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.headers.get('Host') != HOST:
            self.send_error(403)
        elif urlparse(self.path).path == '/api/studio':
            self.json_response(json.dumps({'owner':'Gordey_ap01'}).encode())
        else:
            super().do_GET()

    def do_POST(self):
        if (self.path != '/api/offers' or self.headers.get('Host') != HOST or
                self.headers.get('Origin') != 'http://'+HOST or self.headers.get('X-Studio') != 'refresh'):
            return self.send_error(403)
        if not lock.acquire(False):
            return self.send_error(409)
        try:
            run('offers')
            self.json_response((OUT/'offers.json').read_bytes())
        finally:
            lock.release()


if __name__ == '__main__':
    with StudioServer(('127.0.0.1',49371),Handler) as server:
        print('LUME / Gordey_ap01 / http://'+HOST,flush=True)
        server.serve_forever()
