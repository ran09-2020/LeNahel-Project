-- Admin can read ALL user profiles
CREATE POLICY "Admin can read all profiles" ON public.profiles
  FOR SELECT TO authenticated
  USING (lower((SELECT auth.jwt()->>'email')) = 'raanan.arbel@gmail.com');
