"use client";

// The 9-slide client report. Shared by the consultant view (/reports/[id])
// and the read-only client link (/r/[token]) so both always match.

import { computeTotals, money, ReportData } from "../lib/report";

export default function ReportDeck({ d }: { d: ReportData }) {
  const t = computeTotals(d);
  const footer = (n: number) => (
    <div className="slide-footer"><span>{d.prepared_by}</span><span>{n} / 9</span></div>
  );

  return (
    <div className="deck">
      {/* 1. Title */}
      <section className="slide title-slide">
        <div className="kicker">AI Tools Assessment</div>
        <h1>{d.client_name}</h1>
        <p className="sub" style={{ marginTop: 14 }}>
          Your plan to win back {t.hours} hours every week with tools that already exist.
        </p>
        <div className="title-meta">
          <div><div className="label">Date</div><div className="value">{d.date}</div></div>
          <div><div className="label">Business type</div><div className="value">{d.business_type}</div></div>
          <div><div className="label">Main focus</div><div className="value">{d.primary_focus}</div></div>
          <div><div className="label">Prepared by</div><div className="value">{d.prepared_by}</div></div>
        </div>
        {footer(1)}
      </section>

      {/* 2. Executive summary */}
      <section className="slide">
        <div className="kicker">Summary</div>
        <h2>What we found and what you get back</h2>
        <div className="exec-grid">
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div className="card" style={{ flex: 1 }}>
              <h3>What takes most of your time</h3>
              <ul className="pain-list">
                {d.executive_summary.pain_points.map((p, i) => <li key={i}>{p}</li>)}
              </ul>
            </div>
            <div className="card">
              <h3>What changes for you</h3>
              <p className="outcome">{d.executive_summary.main_outcome}</p>
            </div>
          </div>
          <div className="stat-stack">
            <div className="big-stat">
              <div className="num">{t.hours} hrs</div>
              <div className="lbl">Back in your week once these tools are set up</div>
            </div>
            <div className="focus-card">
              <h3 style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: ".12em", color: "var(--ink-soft)", marginBottom: 8 }}>Main focus</h3>
              <div className="focus">{d.primary_focus}</div>
              <div className="why">{d.primary_focus_description}</div>
            </div>
          </div>
        </div>
        {footer(2)}
      </section>

      {/* 3. Matrix */}
      <section className="slide">
        <div className="kicker">How we chose</div>
        <h2>Big gains for little effort come first</h2>
        <div className="matrix-wrap">
          <div className="quadrant q-quickwins">
            <h4>Quick wins (high impact, low effort)</h4>
            <p>This report is about these. You sign up and start using them the same day.</p>
            <ul>
              {d.recommendations.map((r, i) => <li key={i}><b>{r.tool}</b> for {r.pain_point.charAt(0).toLowerCase() + r.pain_point.slice(1)}</li>)}
            </ul>
          </div>
          <div className="quadrant q-major">
            <h4>Bigger projects (high impact, high effort)</h4>
            <p>Worth doing, but each one needs something built for you. We cover them later in this report.</p>
            <ul>
              {d.major_projects.length ? d.major_projects.map((p, i) => <li key={i}><b>{p.title}</b></li>) : <li>None for now. Your quick wins cover what we found.</li>}
            </ul>
          </div>
          <div className="quadrant q-dim">
            <h4>Small extras (low impact, low effort)</h4>
            <p>Nice to have. Do them when you have a spare moment.</p>
          </div>
          <div className="quadrant q-dim">
            <h4>Time sinks (low impact, high effort)</h4>
            <p>Best left alone. The effort is rarely worth it.</p>
          </div>
        </div>
        <p className="axis-note">Up means more impact on your business. Right means more effort to set up.</p>
        {footer(3)}
      </section>

      {/* 4. Quick wins */}
      <section className="slide">
        <div className="kicker">Your quick wins</div>
        <h2>Your quick wins at a glance</h2>
        <div style={{ flex: 1 }}>
          {d.recommendations.map((r, i) => (
            <div className="win-row" key={i}>
              <div className="pain">{r.pain_point}</div>
              <div className="arrow">→</div>
              <div className="tool">{r.tool}</div>
            </div>
          ))}
        </div>
        {footer(4)}
      </section>

      {/* 5. Recommended solutions */}
      <section className="slide">
        <div className="kicker">The tools</div>
        <h2>Recommended solutions</h2>
        <div className="rec-grid">
          {d.recommendations.map((r, i) => (
            <div className="rec-card" key={i}>
              <div className="rec-head">
                <span className="name">{r.tool}</span>
                <span className="lever">{r.lever}</span>
              </div>
              <div className="solves"><b>{r.pain_point}.</b> {r.description}</div>
              <div className="rec-stats">
                <span>Costs <b>{r.cost_per_month === 0 ? "Free" : `$${money(r.cost_per_month)}/mo`}</b></span>
                <span>Setup takes <b>{r.setup_time}</b></span>
                <span>Saves <b>{r.hours_saved_per_week} hrs/week</b></span>
              </div>
            </div>
          ))}
        </div>
        {footer(5)}
      </section>

      {/* 6. Quick start plan */}
      <section className="slide">
        <div className="kicker">Getting started</div>
        <h2>Your first four days, about 10 minutes a day</h2>
        <div className="days">
          {d.quick_start_plan.map((day, i) => (
            <div className="day-card" key={i}>
              <div className="day-num">Day {day.day}</div>
              <div className="day-tool">{day.tool}</div>
              <div className="day-action">{day.action}</div>
              <div className="day-time">{day.time_required}</div>
              <div className="day-benefit">{day.benefit}</div>
            </div>
          ))}
        </div>
        <p className="axis-note" style={{ marginTop: 16 }}>
          These four days set up the tools that save you the most time.
        </p>
        {footer(6)}
      </section>

      {/* 7. What comes after */}
      <section className="slide">
        <div className="kicker">Later on</div>
        <h2>What comes after quick wins</h2>
        <p className="sub" style={{ marginBottom: 20 }}>
          These came up in our conversation. Each would make a big difference, and each
          needs something built for you because no ready-made tool covers it.
        </p>
        <div style={{ flex: 1 }}>
          {d.major_projects.length ? d.major_projects.map((p, i) => (
            <div className="proj-card" key={i}>
              <div className="p-title">{p.title}</div>
              <div className="p-desc">{p.description}</div>
              {p.teaser && <div className="p-teaser">{p.teaser}</div>}
            </div>
          )) : (
            <div className="proj-card"><div className="p-desc">Your quick wins cover everything we found. We suggest a check-in after 90 days.</div></div>
          )}
        </div>
        {footer(7)}
      </section>

      {/* 8. Financial impact */}
      <section className="slide">
        <div className="kicker">The numbers</div>
        <h2>What this is worth to you each month</h2>
        <div className="roi-grid">
          <div className="roi-math">
            <div className="roi-line"><span className="l">Hours returned per week</span><span className="v">{t.hours} hrs</span></div>
            <div className="roi-line"><span className="l">Your hourly value</span><span className="v">${money(d.hourly_rate)}</span></div>
            <div className="roi-line"><span className="l">Monthly time value returned</span><span className="v">${money(t.monthlyTimeValue)}</span></div>
            <div className="roi-line minus"><span className="l">Total monthly tool cost</span><span className="v">−${money(t.toolCost)}</span></div>
          </div>
          <div className="roi-total">
            <div className="lbl">Value each month after tool costs</div>
            <div className="num">${money(t.netRoi)}</div>
            <div className="per">once the tools are in use</div>
          </div>
        </div>
        <p className="roi-note">
          We multiply the hours you get back each week by your hourly value and by 4.33
          weeks in a month, then take away what the tools cost.
          {t.netRoi >= (d.assessment_fee ?? 299)
            ? ` At this rate the one-time fee of $${money(d.assessment_fee ?? 299)} is covered in the first month.`
            : ` The one-time fee was $${money(d.assessment_fee ?? 299)}.`}
        </p>
        {footer(8)}
      </section>

      {/* 9. Next steps */}
      <section className="slide">
        <div className="kicker">Next steps</div>
        <h2>What to do now</h2>
        <ol className="steps-list">
          {d.next_steps.map((s, i) => <li key={i}>{s}</li>)}
        </ol>
        <div className="cta">
          Have a question about any of these tools, or want help setting them up?{" "}
          <b>Bring it to your review call.</b> We go through every tool together.
        </div>
        {footer(9)}
      </section>
    </div>
  );
}
