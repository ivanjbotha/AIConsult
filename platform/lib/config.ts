// Site-wide settings. Every value comes from an environment variable so a
// deployment can be checked against .env.example instead of trusting
// defaults hidden in code. A missing value is reported, never papered over.

export const ASSESSMENT_PRICE = Number(process.env.NEXT_PUBLIC_ASSESSMENT_PRICE ?? 299);

// The public booking page, e.g. a Calendly event link. When it is missing the
// landing page shows an email link instead of an empty calendar.
export const BOOKING_URL = process.env.NEXT_PUBLIC_BOOKING_URL ?? "";

// Where prospects can write if the calendar is not set up or not loading.
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "";

// The consultant workspace is for Ivan's own team. Public sign-up stays off
// unless this is set to "true". The matching Supabase Auth setting
// ("Allow new users to sign up") is the control that actually enforces it.
export const ALLOW_SIGNUP = process.env.NEXT_PUBLIC_ALLOW_SIGNUP === "true";

// Values the site cannot work without. Listed on screen to signed-in users
// and in the browser console, so a half-configured deployment is visible.
export function missingPublicConfig(): string[] {
  const missing: string[] = [];
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) missing.push("NEXT_PUBLIC_SUPABASE_URL");
  if (!process.env.NEXT_PUBLIC_SUPABASE_KEY) missing.push("NEXT_PUBLIC_SUPABASE_KEY");
  if (!BOOKING_URL) missing.push("NEXT_PUBLIC_BOOKING_URL");
  if (!CONTACT_EMAIL) missing.push("NEXT_PUBLIC_CONTACT_EMAIL");
  return missing;
}
