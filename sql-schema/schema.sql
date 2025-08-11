-- SQL Schema for Work State Persistence

CREATE TABLE work_state (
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

CREATE TABLE user_preferences (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT,
    value TEXT
);
