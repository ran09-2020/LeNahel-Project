-- הוספת עמודת focus לטבלת chat_messages
ALTER TABLE public.chat_messages 
ADD COLUMN IF NOT EXISTS focus TEXT;