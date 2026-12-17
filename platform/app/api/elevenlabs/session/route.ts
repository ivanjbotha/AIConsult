import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Starts an ElevenLabs discovery-call session for a signed-in consultant.
//
// Fails closed. Outside local development it needs ELEVENLABS_API_KEY (so the
// agent stays private and each call gets a short-lived signed URL) and
// OWNER_EMAILS (so only named workspace users can spend call minutes, even if
// someone creates an account through the Supabase API).
// The public agent ID fallback exists for local work only.
const IS_LOCAL = process.env.NODE_ENV !== "production";

function allowedEmails(): string[] {
  return (process.env.OWNER_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export async function POST(req: Request) {
  const agentId = process.env.ELEVENLABS_AGENT_ID ?? "";
  const apiKey = process.env.ELEVENLABS_API_KEY ?? "";
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_KEY ?? "";

  if (!agentId) {
    console.error("AIConsult: ELEVENLABS_AGENT_ID is not set.");
    return NextResponse.json(
      { error: "The discovery-call agent is not set up yet (ELEVENLABS_AGENT_ID is missing)." },
      { status: 503 }
    );
  }
  if (!IS_LOCAL && !apiKey) {
    console.error("AIConsult: ELEVENLABS_API_KEY is not set. Calls are refused outside local development.");
    return NextResponse.json(
      { error: "The discovery-call agent is not fully set up yet (ELEVENLABS_API_KEY is missing)." },
      { status: 503 }
    );
  }
  const allowed = allowedEmails();
  if (!IS_LOCAL && allowed.length === 0) {
    console.error("AIConsult: OWNER_EMAILS is not set. Calls are refused outside local development.");
    return NextResponse.json(
      { error: "Call access is not set up yet (OWNER_EMAILS is missing)." },
      { status: 503 }
    );
  }
  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ error: "The database is not configured." }, { status: 503 });
  }

  // Only signed-in workspace users may open a call.
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  }
  const email = (data.user.email ?? "").toLowerCase();
  // An unconfirmed account could belong to someone who registered an
  // allowlisted address before its owner did, so it never starts calls.
  if (!IS_LOCAL && !data.user.email_confirmed_at) {
    return NextResponse.json({ error: "Please confirm your email address first." }, { status: 403 });
  }
  if (allowed.length > 0 && !allowed.includes(email)) {
    console.warn("AIConsult: call refused for a signed-in user who is not in OWNER_EMAILS.");
    return NextResponse.json({ error: "This account is not allowed to start calls." }, { status: 403 });
  }

  if (!apiKey) {
    console.warn("AIConsult: local development without ELEVENLABS_API_KEY, using the public agent ID.");
    return NextResponse.json({ mode: "public", agentId });
  }

  const res = await fetch(
    `https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=${encodeURIComponent(agentId)}`,
    { headers: { "xi-api-key": apiKey }, cache: "no-store" }
  );
  if (!res.ok) {
    console.error("AIConsult: ElevenLabs signed URL request failed", res.status, await res.text());
    return NextResponse.json(
      { error: `ElevenLabs refused the call setup (status ${res.status}). Check the API key and agent ID.` },
      { status: 502 }
    );
  }
  const body = (await res.json()) as { signed_url?: string };
  if (!body.signed_url) {
    return NextResponse.json({ error: "ElevenLabs did not return a call link." }, { status: 502 });
  }
  return NextResponse.json({ mode: "signed", signedUrl: body.signed_url });
}
