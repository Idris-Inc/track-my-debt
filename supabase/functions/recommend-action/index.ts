import { createOpenAI } from "npm:@ai-sdk/openai";
import { streamText } from "npm:ai";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-lovable-aig-run-id",
  "Access-Control-Expose-Headers": "X-Lovable-AIG-Run-ID",
};
const RUN = "X-Lovable-AIG-Run-ID";
const json = (b: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, ...extra, "Content-Type": "application/json" } });

const SYSTEM = `You are an expert, ethical debt-recovery advisor for a Tanzanian collections agency.
Given a debtor's profile and history, recommend the single best NEXT collection action.
Respect fair debt collection practice: no threats, harassment or misleading statements.
Respond ONLY with a JSON object (no markdown fences) with keys:
"action" (one of: call, sms, visit, letter, negotiate_plan, legal_escalation, pause),
"title" (short imperative, max 8 words),
"priority" (low|medium|high|urgent),
"timing" (when to do it, e.g. "Within 48 hours"),
"rationale" (2-3 sentences referencing the data),
"script" (a short suggested message or talking points, max 80 words),
"suggestedPlan" (string describing an installment proposal, or empty string),
"riskScore" (integer 0-100, likelihood of default).`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  try {
    const key = Deno.env.get("LOVABLE_API_KEY");
    if (!key) return json({ error: "AI is not configured." }, 500);
    const { debtor, payments, notes } = await req.json();
    if (!debtor?.name) return json({ error: "Debtor profile is required." }, 400);

    let runId = req.headers.get(RUN)?.trim() || undefined;
    let upstreamError: { status: number; message: string } | null = null;
    const provider = createOpenAI({
      baseURL: "https://ai.gateway.lovable.dev/v1",
      apiKey: key,
      headers: { "Lovable-API-Key": key, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
      fetch: async (input, init) => {
        const h = new Headers(init?.headers);
        if (runId) h.set(RUN, runId);
        const r = await fetch(input, { ...init, headers: h });
        runId ??= r.headers.get(RUN) ?? undefined;
        if (!r.ok) upstreamError = { status: r.status, message: await r.clone().text() };
        return r;
      },
    });

    const result = streamText({
      model: provider.responses("openai/gpt-6-astra"),
      system: SYSTEM,
      prompt: `Today: ${new Date().toISOString().slice(0, 10)}\nDEBTOR PROFILE:\n${JSON.stringify(debtor, null, 2)}\n\nPAYMENT HISTORY:\n${JSON.stringify(payments ?? [], null, 2)}\n\nCOLLECTOR NOTES:\n${notes || "(none)"}`,
      abortSignal: req.signal,
      providerOptions: {
        openai: { forceReasoning: true, reasoningEffort: "low", reasoningSummary: "auto", store: false, include: ["reasoning.encrypted_content"] },
      },
    });

    let text = "";
    try { text = await result.text; } catch (e) {
      const ue = upstreamError as { status: number; message: string } | null;
      const status = ue?.status ?? 500;
      const msg = status === 429 ? "Too many requests, please try again shortly."
        : status === 402 ? "AI credits are exhausted. Add credits in workspace billing settings."
        : status === 403 ? "AI access is blocked for this workspace." : `AI request failed: ${String(e)}`;
      return json({ error: msg }, status);
    }
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) return json({ error: "The AI did not return a recommendation." }, 502);
    return json({ recommendation: JSON.parse(m[0]) }, 200, runId ? { [RUN]: runId } : {});
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});
