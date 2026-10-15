ALTER TABLE public.church_staff ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;
ALTER TABLE public.church_staff ADD COLUMN IF NOT EXISTS full_name text NOT NULL DEFAULT '';
CREATE OR REPLACE FUNCTION public.can_edit_church_kind(_kind text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT public.is_church_admin() OR EXISTS (SELECT 1 FROM public.church_staff WHERE user_id = auth.uid() AND active AND _kind = ANY(allowed_kinds))
$$;
CREATE OR REPLACE FUNCTION public.is_church_editor() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT public.is_church_admin() OR EXISTS (SELECT 1 FROM public.church_staff WHERE user_id = auth.uid() AND active AND cardinality(allowed_kinds) > 0)
$$;