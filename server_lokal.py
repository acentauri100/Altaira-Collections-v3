"""Alamat lokal opsional untuk Altaira. Hanya index.html yang disajikan."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import webbrowser

INDEX = Path(__file__).with_name("index.html")
HOST = "127.0.0.1"
PORT = 8080

class Studio(BaseHTTPRequestHandler):
    def do_HEAD(self):
        self.reply(False)

    def do_GET(self):
        self.reply(True)

    def reply(self, body):
        path = urlsplit(self.path).path
        if path == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
            return
        if path not in ("/", "/index.html"):
            self.send_error(404)
            return
        data = INDEX.read_bytes()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=UTF-8")
        self.send_header("Cache-Control", "no-cache")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        if body:
            self.wfile.write(data)

if __name__ == "__main__":
    try:
        server = ThreadingHTTPServer((HOST, PORT), Studio)
    except OSError:
        raise SystemExit("Port 8080 tidak tersedia. Buka index.html langsung.")
    with server:
        url = "http://127.0.0.1:8080/"
        print("Altaira Studio", url, "\nCtrl+C untuk menutup.")
        webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
