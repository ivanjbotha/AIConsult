"use client";

import { createClient } from "@supabase/supabase-js";

// The publishable key is designed to be public. Data security is enforced by
// Postgres Row Level Security, defined in supabase/migrations: every row
// carries an owner_id and each policy checks it against auth.uid().
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_KEY ?? "";
export const SUPABASE_CONFIGURED = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);

if (!SUPABASE_CONFIGURED && typeof window !== "undefined") {
  console.error(
    "AIConsult: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_KEY are not set. Sign-in and the workspace will not work. See platform/.env.example."
  );
}

// A placeholder keeps the public landing page rendering when the database is
// not configured. Every workspace call then fails with a visible error.
export const supabase = createClient(
  SUPABASE_URL || "https://supabase-not-configured.invalid",
  SUPABASE_PUBLISHABLE_KEY || "missing-key"
);

export type Client = {
  id: string;
  business_name: string;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  business_type: string | null;
  employees: number | null;
  hourly_rate: number | null;
  status: string;
  notes: string | null;
  created_at: string;
};

export type Call = {
  id: string;
  client_id: string;
  call_type: string;
  source: string;
  transcript: string | null;
  duration_seconds: number | null;
  created_at: string;
};

export type Report = {
  id: string;
  client_id: string;
  report_data: any;
  hours_per_week: number | null;
  monthly_net_roi: number | null;
  share_token?: string | null;
  status: string;
  created_at: string;
};

export const CLIENT_STATUSES = [
  "lead",
  "discovery",
  "analysis",
  "report",
  "review",
  "client",
] as const;
