"use client";

// Read-only client view of one report, opened from a link the consultant
// creates. No sign-in. The database returns this one report and nothing else.

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import { ReportData } from "../../../lib/report";
import ReportDeck from "../../../components/ReportDeck";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function SharedReport() {
  const { token } = useParams<{ token: string }>();
  const [data, setData] = useState<ReportData | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");

  useEffect(() => {
    if (!UUID.test(token)) {
      setState("missing");
      return;
    }
    supabase.rpc("get_shared_report", { token }).then(({ data, error }) => {
      if (error || !data) {
        if (error) console.error("AIConsult: shared report lookup failed", error.message);
        setState("missing");
        return;
      }
      setData(data as ReportData);
      setState("ready");
    });
  }, [token]);

  if (state === "loading") {
    return (
      <main className="container" style={{ padding: 48 }}>
        <p style={{ color: "var(--ink-soft)" }}>Loading your report…</p>
      </main>
    );
  }
  if (state === "missing" || !data) {
    return (
      <main className="container" style={{ padding: 48, maxWidth: 640 }}>
        <h2>This link is not working</h2>
        <p className="sub" style={{ marginTop: 10 }}>
          The link may have been switched off or copied incompletely. Please ask the
          person who sent it for a new one.
        </p>
      </main>
    );
  }

  return (
    <main>
      <div className="container no-print" style={{ padding: "18px 24px", display: "flex", justifyContent: "flex-end" }}>
        <button className="btn small" onClick={() => window.print()}>Print or save as PDF</button>
      </div>
      <ReportDeck d={data} />
    </main>
  );
}
