// Only explicit enums and a random consented visitor ID leave the browser.
// No autocapture, referrers, query strings, form values or session recordings.
export type Consent = "allowed" | "denied" | null;
const CHOICE = "mapple.analytics.choice";
const VISITOR = "mapple.analytics.visitor";
export const CONSENT_EVENT = "mapple-analytics-consent";
export const paths = new Set([
  "/",
  "/brains",
  "/trust",
  "/pricing",
  "/features",
  "/how-it-works",
  "/sources",
  "/login",
  "/signup",
  "/pages",
  "/privacy",
  "/terms",
  "/contact",
  "/faq",
  "/workspace",
  "/account",
  "/billing",
  "/pay",
  "/payment/success",
  "/payment/cancel",
  "/team-settings",
]);
let enabled = false;
const base = (import.meta.env["VITE_API_URL"] || "").replace(/\/$/, "");
export function privacySignal() {
  return (
    typeof navigator !== "undefined" &&
    (navigator.doNotTrack === "1" ||
      (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true)
  );
}
export function consent(): Consent {
  if (typeof window === "undefined") return null;
  if (privacySignal()) return "denied";
  try {
    const value = localStorage.getItem(CHOICE);
    return value === "allowed" || value === "denied" ? value : null;
  } catch {
    return "denied";
  }
}
export function choose(value: Exclude<Consent, null>) {
  try {
    localStorage.setItem(CHOICE, value);
    if (value === "denied") localStorage.removeItem(VISITOR);
  } catch {
    /* Storage-disabled browsers stay opted out. */
  }
  window.dispatchEvent(new Event(CONSENT_EVENT));
}
function visitor(): string | undefined {
  if (!enabled || consent() !== "allowed") return;
  try {
    let id = localStorage.getItem(VISITOR);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(VISITOR, id);
    }
    return id;
  } catch {
    return;
  }
}
export function visitorHeaders(): Record<string, string> {
  const id = visitor();
  return id ? { "X-Mapple-Visitor": id } : {};
}
export async function analyticsConfig() {
  try {
    const response = await fetch(base + "/api/analytics/config", { credentials: "omit" });
    const config = response.ok ? await response.json() : { enabled: false };
    enabled = config.enabled === true;
  } catch {
    enabled = false;
  }
  return enabled;
}
export function track(
  event:
    | "page_viewed"
    | "landing_viewed"
    | "pricing_viewed"
    | "signup_started"
    | "cta_clicked"
    | "client_error",
  path = location.pathname,
  feature = "",
) {
  const id = visitor();
  if (!id || !paths.has(path)) return;
  void fetch(base + "/api/analytics/events", {
    method: "POST",
    credentials: "omit",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: crypto.randomUUID(),
      visitor_id: id,
      event,
      path,
      feature,
      consent: true,
    }),
  }).catch(() => {});
}
