CREATE TABLE public.church_staff (
  user_id uuid PRIMARY KEY,
  email text NOT NULL,
  allowed_kinds text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.church_staff TO authenticated;
GRANT ALL ON public.church_staff TO service_role;
ALTER TABLE public.church_staff ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read own, admins read all" ON public.church_staff FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.is_church_admin());

CREATE OR REPLACE FUNCTION public.can_edit_church_kind(_kind text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.is_church_admin() OR EXISTS (SELECT 1 FROM public.church_staff WHERE user_id = auth.uid() AND _kind = ANY(allowed_kinds))
$$;
CREATE OR REPLACE FUNCTION public.is_church_editor()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.is_church_admin() OR EXISTS (SELECT 1 FROM public.church_staff WHERE user_id = auth.uid() AND cardinality(allowed_kinds) > 0)
$$;
CREATE OR REPLACE FUNCTION public.set_church_staff(_email text, _kinds text[])
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid;
BEGIN
  IF NOT public.is_church_admin() THEN RAISE EXCEPTION 'Not authorised'; END IF;
  SELECT id INTO _uid FROM public.profiles WHERE lower(email) = lower(trim(_email)) LIMIT 1;
  IF _uid IS NULL THEN RETURN 'not_found'; END IF;
  IF cardinality(coalesce(_kinds, '{}')) = 0 THEN DELETE FROM public.church_staff WHERE user_id = _uid; RETURN 'removed'; END IF;
  INSERT INTO public.church_staff(user_id, email, allowed_kinds) VALUES (_uid, lower(trim(_email)), _kinds)
  ON CONFLICT (user_id) DO UPDATE SET allowed_kinds = excluded.allowed_kinds;
  RETURN 'saved';
END $$;
REVOKE EXECUTE ON FUNCTION public.set_church_staff(text, text[]) FROM anon;
GRANT EXECUTE ON FUNCTION public.can_edit_church_kind(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_church_editor() TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_church_staff(text, text[]) TO authenticated;

CREATE POLICY "Staff manage permitted content" ON public.church_content FOR ALL TO authenticated USING (public.can_edit_church_kind(kind)) WITH CHECK (public.can_edit_church_kind(kind));
CREATE POLICY "Staff read prayer requests" ON public.prayer_requests FOR SELECT TO authenticated USING (public.can_edit_church_kind('requests'));
CREATE POLICY "Staff moderate prayer requests" ON public.prayer_requests FOR UPDATE TO authenticated USING (public.can_edit_church_kind('requests')) WITH CHECK (public.can_edit_church_kind('requests'));
CREATE POLICY "Staff read analytics" ON public.page_views FOR SELECT TO authenticated USING (public.can_edit_church_kind('analytics'));
CREATE POLICY "Editors upload church media" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'church-media' AND public.is_church_editor());
CREATE POLICY "Editors read church media" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'church-media' AND public.is_church_editor());