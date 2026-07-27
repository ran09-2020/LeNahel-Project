-- פונקציה למחיקת משתמשים (כולל אימות אבטחה)
CREATE OR REPLACE FUNCTION public.delete_user_by_admin(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  caller_email text;
BEGIN
  -- קבלת האימייל של המשתמש שמפעיל את הפונקציה
  SELECT email INTO caller_email FROM auth.users WHERE id = auth.uid();
  
  -- וידוא אבטחה קריטי: רק רענן יכול לבצע מחיקה
  IF caller_email != 'raanan.arbel@gmail.com' THEN
    RAISE EXCEPTION 'Not authorized to delete users';
  END IF;

  -- מחיקת המשתמש מטבלת המשתמשים הראשיים של המערכת (Supabase Auth)
  -- פעולה זו תגרום למחיקת כל הנתונים המקושרים בגלל הגדרת ON DELETE CASCADE
  DELETE FROM auth.users WHERE id = target_user_id;
END;
$$;
