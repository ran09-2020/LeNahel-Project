-- Fix admin policies for user_packages
-- Drop existing admin policies
DROP POLICY IF EXISTS "Admin can read all packages" ON public.user_packages;
DROP POLICY IF EXISTS "Admin can create packages" ON public.user_packages;
DROP POLICY IF EXISTS "Admin can update packages" ON public.user_packages;
DROP POLICY IF EXISTS "Admin can delete packages" ON public.user_packages;

-- Create new admin policies using auth.jwt()->>'email'
-- Admin can read ALL user packages
CREATE POLICY "Admin can read all packages" ON public.user_packages
  FOR SELECT TO authenticated
  USING ((SELECT auth.jwt()->>'email') = 'raanan.arbel@gmail.com');

-- Admin can insert new packages
CREATE POLICY "Admin can create packages" ON public.user_packages
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT auth.jwt()->>'email') = 'raanan.arbel@gmail.com');

-- Admin can update any package
CREATE POLICY "Admin can update packages" ON public.user_packages
  FOR UPDATE TO authenticated
  USING ((SELECT auth.jwt()->>'email') = 'raanan.arbel@gmail.com')
  WITH CHECK ((SELECT auth.jwt()->>'email') = 'raanan.arbel@gmail.com');

-- Admin can delete any package
CREATE POLICY "Admin can delete packages" ON public.user_packages
  FOR DELETE TO authenticated
  USING ((SELECT auth.jwt()->>'email') = 'raanan.arbel@gmail.com');