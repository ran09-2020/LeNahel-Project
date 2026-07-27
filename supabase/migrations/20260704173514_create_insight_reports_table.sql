-- Create insight_reports table
CREATE TABLE public.insight_reports (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users NOT NULL,
  content TEXT NOT NULL,
  events_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index on user_id for faster queries
CREATE INDEX idx_insight_reports_user_id ON public.insight_reports(user_id);

-- Enable RLS
ALTER TABLE public.insight_reports ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Users can only access their own insights
CREATE POLICY "Users can view their own insights"
  ON public.insight_reports
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "Users can insert their own insights"
  ON public.insight_reports
  FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "Users can delete their own insights"
  ON public.insight_reports
  FOR DELETE
  TO authenticated
  USING ((select auth.uid()) = user_id);