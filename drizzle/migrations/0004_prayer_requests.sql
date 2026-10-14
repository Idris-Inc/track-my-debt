CREATE TABLE public.prayer_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text,
  email text,
  kind text NOT NULL DEFAULT 'prayer' CHECK (kind IN ('prayer','praise','visitation')),
  message text NOT NULL CHECK (char_length(message) BETWEEN 3 AND 1000),
  keep_private boolean NOT NULL DEFAULT true,
  approved boolean NOT NULL DEFAULT false,
  prayed_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (name IS NULL OR char_length(name) <= 100),
  CHECK (email IS NULL OR char_length(email) <= 255)
);
GRANT INSERT ON public.prayer_requests TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.prayer_requests TO authenticated;
GRANT ALL ON public.prayer_requests TO service_role;
ALTER TABLE public.prayer_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone submits for review" ON public.prayer_requests FOR INSERT TO anon, authenticated WITH CHECK (approved = false AND prayed_count = 0);
CREATE POLICY "Church admins read requests" ON public.prayer_requests FOR SELECT TO authenticated USING (public.is_church_admin());
CREATE POLICY "Church admins update requests" ON public.prayer_requests FOR UPDATE TO authenticated USING (public.is_church_admin()) WITH CHECK (public.is_church_admin());
CREATE POLICY "Church admins delete requests" ON public.prayer_requests FOR DELETE TO authenticated USING (public.is_church_admin());

CREATE OR REPLACE FUNCTION public.prayer_wall()
RETURNS TABLE(id uuid, kind text, message text, display_name text, prayed_count integer, created_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT id, kind, message, CASE WHEN keep_private OR coalesce(name,'') = '' THEN NULL ELSE name END, prayed_count, created_at
  FROM public.prayer_requests WHERE approved ORDER BY created_at DESC LIMIT 20
$$;
CREATE OR REPLACE FUNCTION public.pray_for(_id uuid)
RETURNS integer LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.prayer_requests SET prayed_count = prayed_count + 1 WHERE id = _id AND approved RETURNING prayed_count
$$;
GRANT EXECUTE ON FUNCTION public.prayer_wall() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.pray_for(uuid) TO anon, authenticated;