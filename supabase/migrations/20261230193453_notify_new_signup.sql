-- Email the owner on each new signup (sent by the notify-signup edge function).
CREATE EXTENSION IF NOT EXISTS pg_net;

-- One row per signup alert. Server-only: RLS is on with no policies.
CREATE TABLE public.signup_alerts (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  sent_at TIMESTAMPTZ
);
ALTER TABLE public.signup_alerts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.signup_alerts FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE ON public.signup_alerts TO service_role;

CREATE FUNCTION public.notify_new_signup()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.signup_alerts (user_id) VALUES (NEW.id);
  -- pg_net sends in the background after commit, so signup never waits on this.
  PERFORM net.http_post(
    url := 'https://uomdyqdvorusucuudwnz.supabase.co/functions/v1/notify-signup',
    body := jsonb_build_object('user_id', NEW.id),
    timeout_milliseconds := 10000
  );
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  -- An alert problem must never block a signup.
  RAISE WARNING 'notify_new_signup failed: %', SQLERRM;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.notify_new_signup() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER on_auth_user_created_notify
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.notify_new_signup();
