import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

// Starts an ElevenLabs discovery-call session for a signed-in consultant.
//
// With ELEVENLABS_API_KEY set, the agent can stay private: this route asks
// ElevenLabs for a short-lived signed URL, so the agent cannot be used by
// anyone who only knows its ID. Without the key it falls back to a public
// agent ID, which works but lets anyone with the ID spend your call minutes.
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

  if (!apiKey) {
    console.warn("AIConsult: ELEVENLABS_API_KEY is not set, using the public agent ID.");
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
