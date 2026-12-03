import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import {
  analyticsConfig,
  choose,
  consent,
  CONSENT_EVENT,
  paths,
  privacySignal,
  track,
} from "@/lib/analytics";

export function Analytics() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [choice, setChoice] = useState<ReturnType<typeof consent>>(null);
  const [available, setAvailable] = useState(false);
  useEffect(() => {
    let mounted = true;
    void analyticsConfig().then((value) => {
      if (mounted) {
        setAvailable(value);
        setChoice(consent());
      }
    });
    const update = () => setChoice(consent());
    window.addEventListener(CONSENT_EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      mounted = false;
      window.removeEventListener(CONSENT_EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);
  useEffect(() => {
    if (!available || choice !== "allowed" || !paths.has(pathname)) return;
    track("page_viewed", pathname);
    if (pathname === "/") track("landing_viewed", pathname);
    if (pathname === "/pricing") track("pricing_viewed", pathname);
    if (pathname === "/signup") track("signup_started", pathname);
    const click = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!target) return;
      const url = new URL(target.getAttribute("href")!, location.origin);
      if (url.origin !== location.origin) return;
      const feature = (
        {
          "/signup": "start_free",
          "/access": "get_started",
          "/pricing": "pricing",
          "/how-it-works": "demo",
        } as Record<string, string>
      )[url.pathname];
      if (feature) track("cta_clicked", pathname, feature);
    };
    const error = () => track("client_error", pathname);
    document.addEventListener("click", click);
    window.addEventListener("error", error);
    window.addEventListener("unhandledrejection", error);
    return () => {
      document.removeEventListener("click", click);
      window.removeEventListener("error", error);
      window.removeEventListener("unhandledrejection", error);
    };
  }, [available, choice, pathname]);
  const promptPaths = [
    "/",
    "/pricing",
    "/features",
    "/brains",
    "/how-it-works",
    "/sources",
    "/trust",
  ];
  if (!available || choice !== null || privacySignal() || !promptPaths.includes(pathname))
    return null;
  return (
    <aside className="analytics-consent" aria-label="Analytics preferences">
      <p>
        Help improve Mapple with optional usage analytics. No session recordings.{" "}
        <a href="/privacy#analytics">Privacy details</a>
      </p>
      <div>
        <button className="button" onClick={() => choose("denied")}>
          Decline
        </button>
        <button className="button primary" onClick={() => choose("allowed")}>
          Allow analytics
        </button>
      </div>
    </aside>
  );
}

export function AnalyticsPreferences() {
  const [choice, setChoice] = useState<ReturnType<typeof consent>>(null);
  useEffect(() => {
    setChoice(consent());
    const update = () => setChoice(consent());
    window.addEventListener(CONSENT_EVENT, update);
    return () => window.removeEventListener(CONSENT_EVENT, update);
  }, []);
  return (
    <section id="analytics" className="shell page-content analytics-preferences">
      <h2 className="section-title">Analytics preferences</h2>
      <p>
        Optional browser events measure page visits and selected calls to action. They use a random
        visitor ID and exclude form contents, documents, query strings and payment details. Session
        replay is disabled. Essential account, usage and billing records support the service
        independently.
      </p>
      <p className="form-help" role="status">
        Browser analytics: {choice === "allowed" ? "allowed" : "off"}.
        {privacySignal()
          ? " Your browser privacy signal is respected."
          : " You can change this at any time."}
      </p>
      <div className="button-row">
        <button className="button" onClick={() => choose("denied")}>
          Turn off analytics
        </button>
        <button className="button" disabled={privacySignal()} onClick={() => choose("allowed")}>
          Allow analytics
        </button>
      </div>
    </section>
  );
}
