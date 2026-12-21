CREATE TABLE IF NOT EXISTS daily_metrics (
    date TEXT PRIMARY KEY,
    raw_date_label TEXT,
    source_filename TEXT,
    
    average_viewers REAL,
    follows INTEGER,
    minutes_watched REAL,
    live_views INTEGER,
    max_viewers INTEGER,
    unique_viewers INTEGER,
    engaged_viewers INTEGER,
    new_engaged_viewers INTEGER,
    returning_engaged_viewers INTEGER,

    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);