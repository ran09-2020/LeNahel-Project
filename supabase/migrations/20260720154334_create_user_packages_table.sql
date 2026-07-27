-- User packages table: maps user email to their package
CREATE TABLE public.user_packages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  package_type TEXT NOT NULL DEFAULT 'basic',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  notes TEXT DEFAULT NULL
);

-- Enable RLS
ALTER TABLE public.user_packages ENABLE ROW LEVEL SECURITY;

-- Only admins can manage (via service role), users can read their own
CREATE POLICY "Users can read own package" ON public.user_packages
  FOR SELECT TO authenticated
  USING (lower(email) = lower((SELECT auth.jwt() ->> 'email')));

-- Index for fast email lookups
CREATE INDEX idx_user_packages_email ON public.user_packages(lower(email));