"""Local demo launcher. No external service, account or build step."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from functools import partial
import webbrowser
root=Path(__file__).resolve().parent
class DemoHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        super().end_headers()
server=ThreadingHTTPServer(('127.0.0.1',0),partial(DemoHandler,directory=str(root)))
url=f'http://127.0.0.1:{server.server_port}/'
print('Меридиам Store:',url,flush=True)
print('Оставь это окно открытым. Для остановки нажми Ctrl+C.',flush=True)
webbrowser.open(url)
try:server.serve_forever()
except KeyboardInterrupt:pass
finally:server.server_close()
