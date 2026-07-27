-- Demo modes table for feature management
CREATE TABLE public.demo_modes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  enabled_features TEXT[] NOT NULL DEFAULT '{}',
  expires_at TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.demo_modes ENABLE ROW LEVEL SECURITY;

-- Only admin can manage modes (admin access is handled in app code)
-- Public can read active modes to check if their mode link is valid
CREATE POLICY "Anyone can read active modes" ON public.demo_modes
  FOR SELECT TO anon, authenticated
  USING (is_active = true);

-- Only authenticated users can insert/update/delete (admin check in app)
CREATE POLICY "Authenticated can manage modes" ON public.demo_modes
  FOR ALL TO authenticated
  USING (true)
  WITH CHECK (true);

-- Index for name lookups (used in URL params)
CREATE INDEX idx_demo_modes_name ON public.demo_modes(name);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION public.update_demo_modes_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_demo_modes_updated_at BEFORE UPDATE
  ON public.demo_modes FOR EACH ROW
  EXECUTE FUNCTION public.update_demo_modes_updated_at();