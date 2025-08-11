import sqlite3
from contextlib import closing

DB_PATH = '../sql-schema/workstate.db'

CREATE_TABLES = '''
CREATE TABLE IF NOT EXISTS work_state (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    files_open TEXT,
    cursors TEXT,
    terminals TEXT,
    git_activity TEXT,
    notes TEXT,
    todos TEXT,
    summary TEXT
);

CREATE TABLE IF NOT EXISTS user_preferences (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT,
    value TEXT
);
'''

def init_db():
    with closing(sqlite3.connect(DB_PATH)) as conn:
        with conn:
            conn.executescript(CREATE_TABLES)

def insert_work_state(context):
    with closing(sqlite3.connect(DB_PATH)) as conn:
        with conn:
            conn.execute(
                'INSERT INTO work_state (files_open, cursors, terminals, git_activity, notes, todos, summary) VALUES (?, ?, ?, ?, ?, ?, ?)',
                (
                    str(context.get('files_open', '')),
                    str(context.get('cursors', '')),
                    str(context.get('terminals', '')),
                    str(context.get('git_activity', '')),
                    str(context.get('notes', '')),
                    str(context.get('todos', '')),
                    str(context.get('summary', '')),
                )
            )

if __name__ == '__main__':
    init_db()
    print('DB initialized.')
