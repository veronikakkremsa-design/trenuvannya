// teacher's space — "lesson-ideas" Supabase Edge Function.
// Reads a student's recent lesson reports and returns a short analysis plus ideas for the next lessons.
// The Anthropic API key lives only here, as the function secret ANTHROPIC_API_KEY — never in the website.
import Anthropic from "npm:@anthropic-ai/sdk";
import { createClient } from "npm:@supabase/supabase-js@2";

// Optional: comma-separated emails allowed to use AI (so people you share the app with don't spend your API credits).
const ALLOWED = (Deno.env.get("AI_ALLOWED_EMAILS") || "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const SCHEMA = {
  type: "object",
  properties: {
    summary: { type: "string" },
    strengths: { type: "array", items: { type: "string" } },
    focus: { type: "array", items: { type: "string" } },
    ideas: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          activity: { type: "string" },
          why: { type: "string" },
        },
        required: ["title", "activity", "why"],
        additionalProperties: false,
      },
    },
  },
  required: ["summary", "strengths", "focus", "ideas"],
  additionalProperties: false,
};

const client = new Anthropic(); // reads ANTHROPIC_API_KEY from the function's secrets

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  try {
    if (ALLOWED.length) {
      const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
        global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
      });
      const { data } = await sb.auth.getUser();
      const email = data.user?.email?.toLowerCase();
      if (!email || !ALLOWED.includes(email)) return json({ error: "not_allowed" }, 403);
    }
    const { student, reports, lang } = await req.json();
    if (!Array.isArray(reports) || reports.length < 2) return json({ error: "not_enough_reports" }, 400);
    const language = lang === "en" ? "English" : "Ukrainian";
    const response = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "medium", format: { type: "json_schema", schema: SCHEMA } },
      system:
        `You help a private English teacher plan lessons. You get one student's profile and their recent lesson reports ` +
        `(what was covered, what the student learned, what needs work, homework, a 1-5 lesson rating, teacher notes). ` +
        `Write in ${language}. "summary": 2-3 sentences on how the student is progressing. "strengths": up to 3 short points. ` +
        `"focus": up to 3 short points that need work next. "ideas": 4-5 concrete ideas for the next lessons, each with a short ` +
        `title, the activity described so the teacher can run it (materials, steps, about how long), and why it fits this student ` +
        `(link it to their goal, interests or a weak point from the reports). Prefer varied formats: speaking games, role-plays, ` +
        `real-life tasks, short projects. Do not repeat topics already covered unless it is deliberate revision.`,
      messages: [{ role: "user", content: JSON.stringify({ student, reports }) }],
    });
    if (response.stop_reason === "refusal") return json({ error: "refusal" }, 422);
    const text = response.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    return json(JSON.parse(text));
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
