import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { PageHero } from "./PageHero";
import { api } from "@/lib/api";
import { useSession } from "@/lib/helio-api";
import { FeedbackForm } from "./FeedbackForm";
export function SignInPrompt() {
  const next = typeof window === "undefined" ? "/workspace" : location.pathname + location.search;
  return (
    <div className="notice">
      <p>Log in to access your brains and account services.</p>
      <div className="button-row">
        <a className="button primary" href={"/login?next=" + encodeURIComponent(next)}>
          Log in
        </a>
        <a className="button" href={"/signup?next=" + encodeURIComponent(next)}>
          Create an account
        </a>
      </div>
    </div>
  );
}
export function AccountPage() {
  const session = useSession();
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function logout() {
    setBusy(true);
    try {
      await api.auth.logout();
      client.clear();
      location.assign("/login");
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }
  const me = session.data;
  return (
    <>
      <PageHero
        eyebrow="Your account"
        title="Your account."
        sub="Your profile, workspace and current usage."
      />
      <div className="shell page-content">
        {session.isPending ? (
          <p className="loading">Loading your account…</p>
        ) : session.error ? (
          <p className="notice error" role="alert">
            {session.error.message}
          </p>
        ) : !me?.authenticated ? (
          <SignInPrompt />
        ) : (
          <>
            <h2 className="text-3xl">{me.user?.name}</h2>
            <p className="text-muted-foreground">{me.user?.email}</p>
            <div className="account-summary">
              <div>
                <p>Account</p>
                <strong>{me.account?.name}</strong>
              </div>
              <div>
                <p>Current plan</p>
                <strong>{me.plan?.name}</strong>
              </div>
              <div>
                <p>Questions used</p>
                <strong>
                  {me.usage?.questions_used ?? 0} / {me.usage?.questions_limit ?? "Unlimited"}
                </strong>
              </div>
            </div>
            <div className="button-row">
              <a className="button primary" href="/workspace">
                Open workspace
              </a>
              <a className="button" href="/billing">
                Plan & billing
              </a>
              <a className="button" href="/team-settings">
                Team
              </a>
              {me.founder && <a className="button" href="/founder">Founder workspace</a>}
              <button className="button" disabled={busy} onClick={logout}>
                {busy ? "Logging out…" : "Log out"}
              </button>
            </div>
            {error && (
              <p className="notice error" role="alert">
                {error}
              </p>
            )}
            <FeedbackForm />
          </>
        )}
      </div>
    </>
  );
}
