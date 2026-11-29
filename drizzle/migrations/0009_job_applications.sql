CREATE TABLE public.job_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES public.church_content(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL DEFAULT '',
  cv_link text NOT NULL DEFAULT '',
  message text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE, DELETE ON public.job_applications TO authenticated;
GRANT ALL ON public.job_applications TO service_role;
ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Church admins read applications" ON public.job_applications FOR SELECT TO authenticated USING (public.is_church_admin());
CREATE POLICY "Church admins update applications" ON public.job_applications FOR UPDATE TO authenticated USING (public.is_church_admin()) WITH CHECK (public.is_church_admin());
CREATE POLICY "Church admins delete applications" ON public.job_applications FOR DELETE TO authenticated USING (public.is_church_admin());

CREATE OR REPLACE FUNCTION public.apply_for_job(_job_id uuid, _full_name text, _email text, _phone text, _cv_link text, _message text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM church_content WHERE id = _job_id AND kind = 'job' AND published) THEN RAISE EXCEPTION 'Vacancy not available'; END IF;
  IF EXISTS (SELECT 1 FROM church_content WHERE kind = 'careers' AND data->>'careersOpen' = 'no') THEN RAISE EXCEPTION 'Careers closed'; END IF;
  IF length(trim(coalesce(_full_name,''))) NOT BETWEEN 2 AND 120 THEN RAISE EXCEPTION 'Invalid name'; END IF;
  IF coalesce(_email,'') !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' OR length(_email) > 255 THEN RAISE EXCEPTION 'Invalid email'; END IF;
  IF length(coalesce(_phone,'')) > 40 OR length(coalesce(_cv_link,'')) > 500 OR length(coalesce(_message,'')) > 4000 THEN RAISE EXCEPTION 'Input too long'; END IF;
  IF coalesce(_cv_link,'') <> '' AND _cv_link !~* '^https://' THEN RAISE EXCEPTION 'Invalid link'; END IF;
  INSERT INTO job_applications(job_id, full_name, email, phone, cv_link, message)
  VALUES (_job_id, trim(_full_name), lower(trim(_email)), trim(coalesce(_phone,'')), trim(coalesce(_cv_link,'')), trim(coalesce(_message,'')));
END $$;
REVOKE ALL ON FUNCTION public.apply_for_job(uuid,text,text,text,text,text) FROM public;
GRANT EXECUTE ON FUNCTION public.apply_for_job(uuid,text,text,text,text,text) TO anon, authenticated;