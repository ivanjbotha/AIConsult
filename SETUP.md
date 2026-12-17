# Taking AIConsult live

The order to follow, and who does each step. Steps marked **Ivan** need his
own accounts, money or legal judgment, so nobody else does them.

## What exists today (checked 17 Dec 2026)

| Piece | State | How it was checked |
|---|---|---|
| Code | Builds clean on Next 15.5.31, 9 routes | `npm run build` on branch `launch-readiness` |
| GitHub | Default branch is still `claude/ai-business-youtube-transcript-35drcb` | `git ls-remote --symref origin HEAD` |
| Vercel project `ai-consult` | Exists, but every deployment so far is empty: Root Directory is not set to `platform`, so Vercel finds nothing to build and still reports Ready. Production branch is the old feature branch. No environment variables. Deployments are behind Vercel login | Vercel API and build logs, read only |
| Supabase project `AIConsult` (`xnczeofaxbaqdivzapex`, London) | **Paused** | Supabase API, read only |
| Booking link `calendly.com/ivanjbotha` | Returns 404 | HTTP check, 5 Aug 2026 |
| Payments | None built | Code search for stripe, lemon, checkout |
| ElevenLabs agent | Not confirmed to exist | No ID anywhere in code or Vercel |

## 1. Database (Ivan)

1. In Supabase, restore the paused `AIConsult` project. The free plan pauses
   projects that go unused for a while. A paid plan stops that; check the
   current price on supabase.com/pricing.
2. Open the SQL editor and run `supabase/migrations/0001_init.sql`.
3. Run `supabase/verify_rls.sql`. Each table should show `rls_enabled = true`,
   one policy, no rights for `anon`, and zero rows without an owner.
4. **Required before launch.** Under Authentication > Sign In / Providers,
   switch **off** "Allow new users to sign up". Then add your own workspace
   user under Authentication > Users and tick "Auto Confirm User". Calls only
   start for confirmed accounts. Hiding the sign-up button on the site is
   not enough: anyone with the public key could still create an account
   through Supabase directly. This switch is what stops that.

## 2. Booking and contact (Ivan)

Create the booking page (for example a Calendly event for the 45-minute
discovery call). Calendly can take payment at booking if you connect Stripe or
PayPal to it, which is the fastest way to get paid.

## 3. Payment (Ivan decides)

Nothing in the code takes money yet. Three ways, fastest first:

1. Payment at booking through Calendly with Stripe or PayPal. No code.
2. A payment link (Stripe or Lemon Squeezy) sent after the discovery call.
   No code. Lemon Squeezy is already used for Momentum.
3. Checkout built into the site. Needs a provider account first, then code.

The guarantee says a full refund if fewer than 5 hours a week are found. The
refund route needs to match whichever provider is chosen.

## 4. ElevenLabs discovery-call agent (Ivan creates the account)

1. In ElevenLabs, create a Conversational AI agent and paste in
   `templates/elevenlabs-agent-prompt.md`.
2. Keep the agent **private** (authentication on). Note its agent ID.
3. Create an API key with Conversational AI access only.
4. Both go into Vercel as `ELEVENLABS_AGENT_ID` and `ELEVENLABS_API_KEY`.
   The site then asks ElevenLabs for a short-lived signed link per call, so
   the agent ID alone is useless to anyone else.
5. Add `OWNER_EMAILS` in Vercel: the email of each workspace user allowed to
   start calls, separated by commas. Without the key or this list, the live
   site refuses every call.

## 5. Vercel (Ivan)

1. Project `ai-consult` > Settings > Environment Variables. Add every name in
   `platform/.env.example` with real values. Keys are typed there by you,
   never pasted into a chat.
2. Settings > General > Root Directory: `platform`.
3. Settings > Git > Production Branch: `main`.
4. In GitHub, AIConsult > Settings > Branches, set the default branch to `main`.
5. Merge `launch-readiness` into `main`. Vercel builds production from it.
6. Deployment Protection is on for every deployment except custom domains.
   Clients can only reach the site on a custom domain, or after protection is
   relaxed for production. Choose one.

## 6. Legal pages (Ivan)

Before strangers book: a privacy notice (the site stores names, emails, call
recordings and transcripts), terms for the $299 assessment including the
refund promise, and consent to record. The call screen already makes the
consultant tick that the client agreed to recording, and stores that tick
with the transcript.

## 7. Smoke test before the first client

On the production URL, signed in as yourself:

1. Add a test client.
2. Run a short in-app call, tick consent, end it. The transcript appears.
3. Generate a demo report. Every slide footer reads "SAMPLE DATA".
4. Create a client link, open it in a private window, then switch it off and
   confirm the link stops working.
5. Sign out, try `/dashboard`, and confirm it sends you to sign in.
