-- Add new columns for module-based permission system
ALTER TABLE public.user_packages
ADD COLUMN IF NOT EXISTS module TEXT NOT NULL DEFAULT 'ongoing'
CHECK (module IN ('entry_to_role', 'ongoing', 'both'));

ALTER TABLE public.user_packages
ADD COLUMN IF NOT EXISTS tier TEXT NOT NULL DEFAULT 'basic'
CHECK (tier IN ('basic', 'full'));

-- Migrate existing data based on old package_type
UPDATE public.user_packages SET
  module = CASE package_type
    WHEN 'basic' THEN 'ongoing'
    WHEN 'new_manager' THEN 'entry_to_role'
    WHEN 'practitioner' THEN 'ongoing'
    WHEN 'full' THEN 'both'
    ELSE 'ongoing'
  END,
  tier = CASE package_type
    WHEN 'basic' THEN 'basic'
    WHEN 'new_manager' THEN 'full'
    WHEN 'practitioner' THEN 'full'
    WHEN 'full' THEN 'full'
    ELSE 'basic'
  END;

-- Add indexes for the new columns
CREATE INDEX IF NOT EXISTS idx_user_packages_module ON public.user_packages(module);
CREATE INDEX IF NOT EXISTS idx_user_packages_tier ON public.user_packages(tier);