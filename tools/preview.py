"""Local preview with enough queued connections for concurrent Cocos audio loads."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

class Preview(ThreadingHTTPServer):
    request_queue_size = 96

root = Path(__file__).resolve().parents[1] / 'build' / 'web-mobile'
with Preview(('127.0.0.1', 8176), partial(SimpleHTTPRequestHandler, directory=str(root))) as server:
    server.serve_forever()
