"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { supabase, Report } from "../../../lib/supabase";
import { ReportData } from "../../../lib/report";
import ReportDeck from "../../../components/ReportDeck";

export default function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [report, setReport] = useState<Report | null>(null);
  const [shareMsg, setShareMsg] = useState("");

  async function setSharing(on: boolean) {
    if (!report) return;
    setShareMsg("");
    const share_token = on ? crypto.randomUUID() : null;
    const { error } = await supabase.from("reports").update({ share_token }).eq("id", report.id);
    if (error) {
      setShareMsg(error.message);
      return;
    }
    setReport({ ...report, share_token });
    if (on) {
      const link = `${window.location.origin}/r/${share_token}`;
      await navigator.clipboard?.writeText(link).catch(() => {});
      setShareMsg("Client link created and copied.");
    } else {
      setShareMsg("Client link switched off. The old link no longer works.");
    }
  }

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.push("/login");
        return;
      }
      supabase.from("reports").select("*").eq("id", id).single().then(({ data }) => setReport(data as Report));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!report) {
    return (
      <main className="container" style={{ padding: 48 }}>
        <p style={{ color: "var(--ink-soft)" }}>Loading report…</p>
      </main>
    );
  }

  const d = report.report_data as ReportData;

  return (
    <main>
      <div className="container no-print" style={{ padding: "18px 24px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Link href={`/clients/${report.client_id}`} style={{ fontSize: 14 }}>← Back to client</Link>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", justifyContent: "flex-end" }}>
          {report.share_token ? (
            <>
              <input
                readOnly
                value={`${typeof window !== "undefined" ? window.location.origin : ""}/r/${report.share_token}`}
                onFocus={(e) => e.currentTarget.select()}
                style={{ width: 320, fontSize: 13, padding: "6px 10px" }}
                aria-label="Client link"
              />
              <button className="btn small secondary" onClick={() => setSharing(false)}>Switch off client link</button>
            </>
          ) : (
            <button className="btn small secondary" onClick={() => setSharing(true)}>Create client link</button>
          )}
          <button className="btn small" onClick={() => window.print()}>Print or save as PDF</button>
        </div>
      </div>
      {shareMsg && (
        <div className="container no-print" style={{ padding: "0 24px 12px", fontSize: 14, color: "var(--ink-soft)", textAlign: "right" }}>
          {shareMsg}
        </div>
      )}

      <ReportDeck d={d} />
    </main>
  );
}
