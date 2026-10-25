CREATE TABLE public.event_registrations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 event_id uuid NOT NULL REFERENCES public.church_content(id),
 full_name text NOT NULL,
 email text NOT NULL,
 phone text NOT NULL DEFAULT '',
 church text NOT NULL DEFAULT '',
 notes text NOT NULL DEFAULT '',
 created_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT event_registration_name_length CHECK (char_length(btrim(full_name)) BETWEEN 2 AND 120),
 CONSTRAINT event_registration_email_valid CHECK (char_length(email) <= 254 AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
 CONSTRAINT event_registration_phone_length CHECK (char_length(phone) <= 40),
 CONSTRAINT event_registration_church_length CHECK (char_length(church) <= 160),
 CONSTRAINT event_registration_notes_length CHECK (char_length(notes) <= 1000)
);
GRANT SELECT, DELETE ON public.event_registrations TO authenticated;
GRANT ALL ON public.event_registrations TO service_role;
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Church admins read event registrations" ON public.event_registrations FOR SELECT TO authenticated USING (public.is_church_admin());
CREATE POLICY "Church admins remove event registrations" ON public.event_registrations FOR DELETE TO authenticated USING (public.is_church_admin());
CREATE UNIQUE INDEX event_registrations_event_email ON public.event_registrations (event_id, lower(email));
CREATE INDEX event_registrations_event_created ON public.event_registrations (event_id, created_at DESC);
CREATE FUNCTION public.register_for_event(_event_id uuid, _full_name text, _email text, _phone text DEFAULT '', _church text DEFAULT '', _notes text DEFAULT '') RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF NOT EXISTS (SELECT 1 FROM public.church_content WHERE id = _event_id AND kind = 'event' AND published AND data->>'registrationMode' = 'internal') THEN
  RAISE EXCEPTION 'Registration is not open for this event';
 END IF;
 INSERT INTO public.event_registrations (event_id, full_name, email, phone, church, notes)
 VALUES (_event_id, btrim(_full_name), lower(btrim(_email)), btrim(coalesce(_phone,'')), btrim(coalesce(_church,'')), btrim(coalesce(_notes,'')));
END;
$$;
REVOKE ALL ON FUNCTION public.register_for_event(uuid,text,text,text,text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.register_for_event(uuid,text,text,text,text,text) TO anon, authenticated, service_role;