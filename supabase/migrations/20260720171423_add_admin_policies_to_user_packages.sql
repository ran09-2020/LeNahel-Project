-- Add admin policies for user_packages table
-- Admin email: raanan.arbel@gmail.com

-- Admin can read ALL user packages
CREATE POLICY "Admin can read all packages" ON public.user_packages
  FOR SELECT TO authenticated
  USING (lower((SELECT auth.jwt() ->> 'email')) = 'raanan.arbel@gmail.com');

-- Admin can insert new packages
CREATE POLICY "Admin can create packages" ON public.user_packages
  FOR INSERT TO authenticated
  WITH CHECK (lower((SELECT auth.jwt() ->> 'email')) = 'raanan.arbel@gmail.com');

-- Admin can update any package
CREATE POLICY "Admin can update packages" ON public.user_packages
  FOR UPDATE TO authenticated
  USING (lower((SELECT auth.jwt() ->> 'email')) = 'raanan.arbel@gmail.com')
  WITH CHECK (lower((SELECT auth.jwt() ->> 'email')) = 'raanan.arbel@gmail.com');

-- Admin can delete any package
CREATE POLICY "Admin can delete packages" ON public.user_packages
  FOR DELETE TO authenticated
  USING (lower((SELECT auth.jwt() ->> 'email')) = 'raanan.arbel@gmail.com');