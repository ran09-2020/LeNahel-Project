-- Add station tracking to user_settings
ALTER TABLE public.user_settings 
ADD COLUMN IF NOT EXISTS current_station_num INTEGER DEFAULT 1 CHECK (current_station_num >= 1 AND current_station_num <= 7),
ADD COLUMN IF NOT EXISTS current_station_name TEXT DEFAULT 'לייצב את המערכת ולהתחיל ללמוד';

-- Add nudge/guidance mute settings to user_settings
ALTER TABLE public.user_settings 
ADD COLUMN IF NOT EXISTS nudge_mute_mode TEXT DEFAULT 'active' CHECK (nudge_mute_mode IN ('active', 'muted_today', 'muted_week', 'disabled')),
ADD COLUMN IF NOT EXISTS nudge_muted_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS last_nudge_dismissed TEXT,
ADD COLUMN IF NOT EXISTS last_nudge_dismissed_at TIMESTAMP WITH TIME ZONE;

-- Update journal_events to match app structure better
ALTER TABLE public.journal_events 
ADD COLUMN IF NOT EXISTS summary TEXT,
ADD COLUMN IF NOT EXISTS full_plan TEXT,
ADD COLUMN IF NOT EXISTS snapshot JSONB;

-- Add chat_context_tags to user_settings
ALTER TABLE public.user_settings 
ADD COLUMN IF NOT EXISTS chat_context_tags TEXT[] DEFAULT '{}';

-- Add gemini_history for AI conversation context (stored as JSONB array)
ALTER TABLE public.user_settings 
ADD COLUMN IF NOT EXISTS gemini_history JSONB DEFAULT '[]';