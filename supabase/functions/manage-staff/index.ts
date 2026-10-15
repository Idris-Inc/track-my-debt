import { createClient } from "npm:@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const caller = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } });
    const { data: isAdmin } = await caller.rpc("is_church_admin");
    if (isAdmin !== true) return json({ error: "Not authorised" }, 403);
    const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const body = await req.json();
    const action = String(body.action || "");
    const kinds = Array.isArray(body.kinds) ? body.kinds.filter((k: unknown) => typeof k === "string" && /^[a-z]{2,20}$/.test(k)) : [];

    if (action === "create") {
      const email = String(body.email || "").trim().toLowerCase();
      const password = String(body.password || "");
      const fullName = String(body.fullName || "").slice(0, 120);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) return json({ error: "Enter a valid email and a password of at least 8 characters." }, 400);
      const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: fullName } });
      if (error) return json({ error: error.message }, 400);
      const { error: e2 } = await admin.from("church_staff").upsert({ user_id: data.user.id, email, full_name: fullName, allowed_kinds: kinds, active: true });
      if (e2) return json({ error: e2.message }, 400);
      return json({ ok: true });
    }
    const userId = String(body.userId || "");
    if (!/^[0-9a-f-]{36}$/.test(userId)) return json({ error: "Invalid user" }, 400);
    if (action === "permissions") {
      const { error } = await admin.from("church_staff").update({ allowed_kinds: kinds }).eq("user_id", userId);
      return error ? json({ error: error.message }, 400) : json({ ok: true });
    }
    if (action === "enable" || action === "disable") {
      const active = action === "enable";
      const { error } = await admin.auth.admin.updateUserById(userId, { ban_duration: active ? "none" : "876000h" });
      if (error) return json({ error: error.message }, 400);
      await admin.from("church_staff").update({ active }).eq("user_id", userId);
      return json({ ok: true });
    }
    if (action === "delete") {
      await admin.from("church_staff").delete().eq("user_id", userId);
      return json({ ok: true });
    }
    return json({ error: "Unknown action" }, 400);
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Failed" }, 500);
  }
});
