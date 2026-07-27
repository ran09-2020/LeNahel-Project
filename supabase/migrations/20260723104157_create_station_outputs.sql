-- Station outputs table for Entry to Role module
CREATE TABLE public.station_outputs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  output_id TEXT NOT NULL,  -- e.g. '1.1', '3.2'
  station_id INTEGER NOT NULL,  -- 1-7
  tool_id INTEGER NOT NULL,  -- 1-9
  content JSONB NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'complete')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, output_id)
);

-- Indexes for common queries
CREATE INDEX station_outputs_user_id_idx ON public.station_outputs(user_id);
CREATE INDEX station_outputs_station_id_idx ON public.station_outputs(station_id);
CREATE INDEX station_outputs_status_idx ON public.station_outputs(status);

-- Updated at trigger
CREATE OR REPLACE FUNCTION public.update_station_outputs_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_station_outputs_updated_at BEFORE UPDATE
  ON public.station_outputs FOR EACH ROW
  EXECUTE FUNCTION public.update_station_outputs_updated_at();

-- RLS policies - owner-only access (private data)
ALTER TABLE public.station_outputs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own outputs"
  ON public.station_outputs FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can create own outputs"
  ON public.station_outputs FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update own outputs"
  ON public.station_outputs FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id)
  WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete own outputs"
  ON public.station_outputs FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id);