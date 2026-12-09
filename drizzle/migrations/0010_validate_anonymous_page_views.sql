ALTER POLICY "Visitors record views" ON public.page_views
WITH CHECK (
  char_length(path) BETWEEN 1 AND 300
  AND path ~ '^/[^[:space:][:cntrl:]?#]*$'
  AND path !~ '^//'
  AND visitor_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
  AND device IS NOT NULL AND device IN ('mobile', 'desktop')
  AND (referrer IS NULL OR (char_length(referrer) BETWEEN 1 AND 500 AND referrer ~* '^https?://[^/[:space:][:cntrl:]]+[^[:space:][:cntrl:]]*$'))
  AND created_at = transaction_timestamp()
);
REVOKE INSERT ON public.page_views FROM anon, authenticated;
GRANT INSERT (path, referrer, visitor_id, device) ON public.page_views TO anon, authenticated;