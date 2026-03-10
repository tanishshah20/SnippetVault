-- Fix: Create missing profile for existing user AND add auto-create trigger for future signups

-- 1. Insert profile for existing user (your account)
INSERT INTO profiles (id, username, display_name)
VALUES (
  'b874907e-04c4-4dd2-bb6d-c630cfc0f96c',
  'tanish-shah',
  'Tanish Shah'
)
ON CONFLICT (id) DO NOTHING;

-- 2. Create trigger function to auto-create profiles on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, username, display_name)
  VALUES (
    NEW.id,
    LOWER(REPLACE(COALESCE(NEW.raw_user_meta_data ->> 'display_name', split_part(NEW.email, '@', 1)), ' ', '-')),
    COALESCE(NEW.raw_user_meta_data ->> 'display_name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$;

-- 3. Create the trigger on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
