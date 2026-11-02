ALTER TABLE "profiles" ADD CONSTRAINT "profiles_name_length" CHECK (char_length("name") BETWEEN 1 AND 60) NOT VALID;
--> statement-breakpoint
ALTER TABLE "initiatives" ADD CONSTRAINT "initiatives_name_length" CHECK (char_length("name") BETWEEN 1 AND 100) NOT VALID;
--> statement-breakpoint
ALTER TABLE "initiatives" ADD CONSTRAINT "initiatives_city_length" CHECK (char_length("city") BETWEEN 1 AND 100) NOT VALID;
--> statement-breakpoint
ALTER TABLE "initiatives" ADD CONSTRAINT "initiatives_description_length" CHECK (char_length("description") <= 2000) NOT VALID;
--> statement-breakpoint
ALTER TABLE "updates" ADD CONSTRAINT "updates_body_length" CHECK (char_length("body") BETWEEN 1 AND 2000) NOT VALID;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  invisible constant text := '[' || chr(8203) || '-' || chr(8205) || chr(65279) || '[:cntrl:]]';
  allowed constant text := '^[[:alpha:]' || chr(768) || '-' || chr(879) || ' ''.’-]+$';
  candidate text := left(btrim(regexp_replace(
    regexp_replace(COALESCE(NEW.raw_user_meta_data ->> 'name', ''), invisible, '', 'g'),
    '\s+', ' ', 'g')), 60);
  fallback text := left(regexp_replace(split_part(NEW.email, '@', 1), '[^[:alpha:]]', '', 'g'), 60);
  postal text := upper(regexp_replace(COALESCE(NEW.raw_user_meta_data ->> 'postalCode', ''), '\s', '', 'g'));
  safe_name text;
BEGIN
  IF candidate ~ allowed AND candidate ~ '[[:alpha:]].*[[:alpha:]]' AND candidate !~* '(.)\1{3}' THEN
    safe_name := candidate;
  ELSIF fallback ~ '[[:alpha:]].*[[:alpha:]]' THEN
    safe_name := fallback;
  ELSE
    safe_name := 'Member';
  END IF;
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.profiles (id, name, email, role, postal_code)
    VALUES (
      NEW.id,
      safe_name,
      lower(NEW.email),
      CASE
        WHEN NEW.raw_user_meta_data ->> 'role' = 'organizer' THEN 'organizer'
        ELSE 'supporter'
      END,
      CASE
        WHEN postal ~ '^[A-Z][0-9][A-Z][0-9][A-Z][0-9]$' THEN left(postal, 3) || ' ' || right(postal, 3)
        ELSE ''
      END
    )
    ON CONFLICT DO NOTHING;
  END IF;
  -- Admin only after the address is confirmed, so a stranger cannot claim a staff email by signing up first.
  IF NEW.email_confirmed_at IS NOT NULL
     AND EXISTS (SELECT 1 FROM public.admin_emails a WHERE a.email = lower(NEW.email)) THEN
    UPDATE public.profiles SET role = 'admin' WHERE id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;
