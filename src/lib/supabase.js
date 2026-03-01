import { createClient } from '@supabase/supabase-js';

// ──────────────────────────────────────────────────────────────
//  Supabase Configuration
//  Replace these with your real Supabase project credentials.
//  You can also use environment variables:
//    VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
// ──────────────────────────────────────────────────────────────

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Guard: if not configured, export a null client so components
// can gracefully fall back to localStorage.
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const supabase = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

/*
  ── Supabase SQL Schema ──────────────────────────────────────
  Run this in the Supabase SQL Editor to create the tables:

  -- Incidents logged by users
  CREATE TABLE IF NOT EXISTS incidents (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'general',
    severity TEXT NOT NULL DEFAULT 'info',
    description TEXT,
    location TEXT,
    source_url TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
  );

  -- Bookmarked articles / items
  CREATE TABLE IF NOT EXISTS bookmarks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    url TEXT,
    source TEXT,
    panel TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
  );

  -- Dashboard analytics / event counters
  CREATE TABLE IF NOT EXISTS analytics (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_type TEXT NOT NULL,
    payload JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now()
  );

  -- Enable Row Level Security (optional, for public anon access)
  ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
  ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
  ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

  -- Allow anonymous read/write (for demo purposes)
  CREATE POLICY "Allow all" ON incidents FOR ALL USING (true) WITH CHECK (true);
  CREATE POLICY "Allow all" ON bookmarks FOR ALL USING (true) WITH CHECK (true);
  CREATE POLICY "Allow all" ON analytics FOR ALL USING (true) WITH CHECK (true);
*/

export default supabase;
