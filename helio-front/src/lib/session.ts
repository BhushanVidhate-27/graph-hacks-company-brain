export function authDestination(fallback = "/workspace"): string {
  if (typeof window === "undefined") return fallback;
  const next = new URLSearchParams(window.location.search).get("next");
  if (!next || !next.startsWith("/") || next.startsWith("//")) return fallback;
  try {
    const url = new URL(next, location.origin);
    if (
      url.origin === location.origin &&
      ["/workspace", "/account", "/founder", "/pay", "/billing", "/team-settings", "/accept-invite", "/payment/success"].includes(
        url.pathname,
      )
    )
      return url.pathname + url.search + url.hash;
  } catch {
    /* Untrusted destinations fall back to the workspace. */
  }
  return fallback;
}
export function paymentUrl(value: string): string {
  const url = new URL(value, location.origin);
  if (url.protocol !== "https:" && url.origin !== location.origin)
    throw new Error("The payment service returned an invalid link.");
  return url.href;
}
