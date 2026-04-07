#!/usr/bin/env python3
"""Serve the escape game locally for IntelliJ run configurations."""

from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import os

PORT = 8000
ROOT = os.path.dirname(os.path.abspath(__file__))


if __name__ == "__main__":
    os.chdir(ROOT)
    server = ThreadingHTTPServer(("127.0.0.1", PORT), SimpleHTTPRequestHandler)
    print(f"Serving Room Zero at http://127.0.0.1:{PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
