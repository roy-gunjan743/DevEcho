import http.server
import socketserver
import json
import sys
sys.path.append('./orchestrate')
sys.path.append('./capture')
from db import init_db, insert_work_state
from git_activity import get_recent_git_activity

class ContextHandler(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        if self.path.startswith('/restore'):
            from urllib.parse import urlparse, parse_qs
            from orchestrate.db import DB_PATH
            from orchestrate.restore import call_rust_restore
            import sqlite3
            import json as _json
            parsed = urlparse(self.path)
            qs = parse_qs(parsed.query)
            if 'id' not in qs:
                self.send_response(400)
                self.end_headers()
                self.wfile.write(b'Missing id')
                return
            conn = sqlite3.connect(DB_PATH)
            cur = conn.cursor()
            cur.execute('SELECT id, timestamp, files_open, cursors, terminals, git_activity, notes, todos, summary FROM work_state WHERE id = ?', (qs['id'][0],))
            row = cur.fetchone()
            conn.close()
            if not row:
                self.send_response(404)
                self.end_headers()
                self.wfile.write(b'Not found')
                return
            ws = {
                'id': row[0],
                'timestamp': row[1],
                'files_open': row[2],
                'cursors': row[3],
                'terminals': row[4],
                'git_activity': row[5],
                'notes': row[6],
                'todos': row[7],
                'summary': row[8],
            }
            ok = call_rust_restore(ws)
            self.send_response(200 if ok else 500)
            self.end_headers()
            self.wfile.write(b'OK' if ok else b'Failed')
            return
    def do_POST(self):
        content_length = int(self.headers['Content-Length'])
        post_data = self.rfile.read(content_length)
        context = json.loads(post_data)
        # Try to add git activity if not present
        if 'git_activity' not in context:
            # Assume repo is at ../ (monorepo root)
            context['git_activity'] = get_recent_git_activity('../')
        # Add AI summary
        try:
            from summarize.ai_summary import summarize_context
            context['summary'] = summarize_context(context)
        except Exception as e:
            context['summary'] = f'AI summary error: {e}'
        print("Received context:", context)
        insert_work_state(context)
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b'OK')

    def do_GET(self):
        if self.path.startswith('/workstates'):
            from urllib.parse import urlparse, parse_qs
            from orchestrate.db import DB_PATH
            import sqlite3
            import json as _json
            parsed = urlparse(self.path)
            qs = parse_qs(parsed.query)
            conn = sqlite3.connect(DB_PATH)
            cur = conn.cursor()
            if 'id' in qs:
                cur.execute('SELECT id, timestamp, files_open, cursors, terminals, git_activity, notes, todos, summary FROM work_state WHERE id = ?', (qs['id'][0],))
                row = cur.fetchone()
                conn.close()
                if row:
                    ws = {
                        'id': row[0],
                        'timestamp': row[1],
                        'files_open': row[2],
                        'cursors': row[3],
                        'terminals': row[4],
                        'git_activity': row[5],
                        'notes': row[6],
                        'todos': row[7],
                        'summary': row[8],
                    }
                    self.send_response(200)
                    self.send_header('Content-Type', 'application/json')
                    self.end_headers()
                    self.wfile.write(_json.dumps(ws).encode('utf-8'))
                else:
                    self.send_response(404)
                    self.end_headers()
            else:
                cur.execute('SELECT id, timestamp, files_open, cursors, terminals, git_activity, notes, todos, summary FROM work_state ORDER BY id DESC LIMIT 20')
                rows = cur.fetchall()
                conn.close()
                workstates = [
                    {
                        'id': row[0],
                        'timestamp': row[1],
                        'files_open': row[2],
                        'cursors': row[3],
                        'terminals': row[4],
                        'git_activity': row[5],
                        'notes': row[6],
                        'todos': row[7],
                        'summary': row[8],
                    } for row in rows
                ]
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.end_headers()
                self.wfile.write(_json.dumps(workstates).encode('utf-8'))
        else:
            self.send_response(404)
            self.end_headers()

if __name__ == "__main__":
    init_db()
    PORT = 8000
    with socketserver.TCPServer(("", PORT), ContextHandler) as httpd:
        print(f"Python backend started on port {PORT}")
        httpd.serve_forever()
