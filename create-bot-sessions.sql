-- Run this SQL in your Supabase dashboard → SQL Editor
-- Creates the table that stores WhatsApp bot conversation state

CREATE TABLE IF NOT EXISTS bot_sessions (
    phone       TEXT PRIMARY KEY,
    step        TEXT NOT NULL DEFAULT 'start',
    age         TEXT,
    farming_type TEXT,
    land_acres  TEXT,
    state_name  TEXT,
    updated_at  TIMESTAMPTZ DEFAULT now()
);

-- Allow public access (RLS off for now since server uses service role key)
ALTER TABLE bot_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access" ON bot_sessions
    USING (true)
    WITH CHECK (true);
