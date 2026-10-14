import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { z } from 'npm:zod@3';

const Body = z.object({ to: z.enum(['sw', 'en']), fields: z.record(z.string().max(8000)).refine((f) => Object.keys(f).length <= 40) });
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  const auth = req.headers.get('Authorization');
  if (!auth) return json({ error: 'Sign in required' }, 401);
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } });
  const { data: editor } = await supabase.rpc('is_church_editor');
  if (editor !== true) return json({ error: 'Not authorised' }, 403);
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json({ error: 'Invalid request' }, 400);
  const { to, fields } = parsed.data;
  const target = to === 'sw' ? 'Swahili (Tanzanian, natural church usage)' : 'English';
  const res = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${Deno.env.get('LOVABLE_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'google/gemini-3-flash-preview',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: `Translate each JSON value into ${target} for a Seventh-day Adventist church website. Keep the same keys, keep proper names, Bible references, line breaks and "|" separators. Return only a JSON object.` },
        { role: 'user', content: JSON.stringify(fields) },
      ],
    }),
  });
  if (res.status === 429) return json({ error: 'Too many requests, try again shortly.' }, 429);
  if (res.status === 402) return json({ error: 'AI credits are exhausted.' }, 402);
  if (!res.ok) return json({ error: 'Translation failed' }, 500);
  const out = await res.json();
  try {
    const translated = JSON.parse(out.choices[0].message.content);
    const clean = Object.fromEntries(Object.keys(fields).map((k) => [k, typeof translated[k] === 'string' ? translated[k] : fields[k]]));
    return json({ fields: clean });
  } catch { return json({ error: 'Translation failed' }, 500); }
});
