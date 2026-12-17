import { BOOKING_URL, CONTACT_EMAIL, ASSESSMENT_PRICE } from "../lib/config";

// Copy rule for this page: only promises we make, never results we have not
// measured. No averages or client numbers appear here until real clients
// produce them.

const STEPS: [string, string][] = [
  [
    "1. Discovery call",
    "A 45-minute video call about how your week goes. It opens in your browser, so there is nothing to install.",
  ],
  [
    "2. Analysis",
    "We study the call and look for the tools that fit your business, your team and your budget.",
  ],
  [
    "3. Your report",
    "A short, visual report. For each problem it shows the tool that fixes it, what it costs, how long setup takes and the hours it saves.",
  ],
  [
    "4. Review call",
    "We go through every recommendation with you. You leave with a simple plan for your first four days.",
  ],
];

export default function Landing() {
  const bookHref = BOOKING_URL ? "#book" : CONTACT_EMAIL ? `mailto:${CONTACT_EMAIL}` : "#book";

  return (
    <main>
      <section style={{ background: "var(--ink)", color: "#fff", padding: "84px 0 90px" }}>
        <div className="container" style={{ maxWidth: 860 }}>
          <div className="kicker" style={{ color: "#7fd4bc" }}>AI Tools Assessment</div>
          <h1 style={{ color: "#fff" }}>
            Get 5 to 10 hours of your week back.
            <br />
            <span style={{ color: "#7fd4bc" }}>If we cannot find 5, you pay nothing.</span>
          </h1>
          <div style={{ marginTop: 26, display: "flex", alignItems: "baseline", gap: 14, flexWrap: "wrap" }}>
            <span style={{ fontSize: 84, fontWeight: 800, lineHeight: 1, color: "#7fd4bc", letterSpacing: "-0.02em" }}>
              ${ASSESSMENT_PRICE}
            </span>
            <span style={{ fontSize: 20, color: "#c3d2cd", fontWeight: 600 }}>
              one payment, with a full refund if we do not find you 5 hours a week
            </span>
          </div>
          <p className="sub" style={{ color: "#c3d2cd", marginTop: 18, fontSize: 19, maxWidth: 640 }}>
            We talk with you for 45 minutes about how your business runs. We find the
            jobs that eat your time. Then we recommend 3 to 7 ready-made AI tools that
            take that work off your plate. You do not need to code or hire anyone.
          </p>
          <div style={{ marginTop: 32, display: "flex", gap: 14, flexWrap: "wrap" }}>
            <a href={bookHref} className="btn" style={{ fontSize: 16, padding: "13px 26px" }}>
              Book your assessment
            </a>
            <a href="#how" className="btn secondary" style={{ fontSize: 16, padding: "13px 26px", borderColor: "#7fd4bc", color: "#7fd4bc" }}>
              How it works
            </a>
          </div>
        </div>
      </section>

      <section id="how" style={{ padding: "70px 0" }}>
        <div className="container">
          <div className="kicker">How it works</div>
          <h2>Four simple steps</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 18, marginTop: 28 }}>
            {STEPS.map(([title, body]) => (
              <div className="card" key={title}>
                <h3>{title}</h3>
                <p style={{ fontSize: 15, color: "var(--ink-soft)" }}>{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: "0 0 70px" }}>
        <div className="container">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 18 }}>
            <div className="card">
              <div style={{ fontSize: 40, fontWeight: 800, color: "var(--accent)" }}>5 to 10 hours</div>
              <p style={{ color: "var(--ink-soft)" }}>The time we aim to give back to you every week.</p>
            </div>
            <div className="card">
              <div style={{ fontSize: 40, fontWeight: 800, color: "var(--accent)" }}>3 to 7 tools</div>
              <p style={{ color: "var(--ink-soft)" }}>Tools that already exist, so you can start using them the same day.</p>
            </div>
            <div className="card">
              <div style={{ fontSize: 40, fontWeight: 800, color: "var(--accent)" }}>Full refund</div>
              <p style={{ color: "var(--ink-soft)" }}>If we cannot find you at least 5 hours a week, you get your money back.</p>
            </div>
          </div>
          <div className="notice ok" style={{ marginTop: 28, fontSize: 16 }}>
            The most you can lose is 45 minutes. If we cannot find you 5 hours a week,
            your payment comes back in full.
          </div>
        </div>
      </section>

      <section id="book" style={{ padding: "0 0 80px" }}>
        <div className="container">
          <div className="kicker">Ready?</div>
          <h2>Book your assessment call</h2>
          {BOOKING_URL ? (
            <>
              <p className="sub" style={{ marginTop: 8, marginBottom: 22 }}>
                Pick a time that suits you. We send you a video call link that opens in
                your browser.
              </p>
              <div className="card" style={{ padding: 0, overflow: "hidden" }}>
                <iframe
                  src={`${BOOKING_URL}${BOOKING_URL.includes("?") ? "&" : "?"}hide_gdpr_banner=1&primary_color=0e7a5f`}
                  title="Book your assessment"
                  style={{ width: "100%", height: 680, border: "none", display: "block" }}
                />
              </div>
              <p style={{ fontSize: 14, color: "var(--ink-soft)", marginTop: 12 }}>
                If the calendar does not load,{" "}
                <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer">
                  open the booking page in a new tab
                </a>
                .
              </p>
            </>
          ) : CONTACT_EMAIL ? (
            <p className="sub" style={{ marginTop: 8 }}>
              Send us an email at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and
              we will find a time that suits you.
            </p>
          ) : (
            <p className="sub" style={{ marginTop: 8 }}>Bookings open soon.</p>
          )}
        </div>
      </section>
    </main>
  );
}
