import { useEffect, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { PageHero } from "./PageHero";
import { SignInPrompt } from "./AccountPages";
import { request, useSession } from "@/lib/helio-api";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
function useLinkToken() {
  const [token, setToken] = useState("");
  useEffect(() => {
    const params = new URLSearchParams(location.hash.slice(1));
    setToken(params.get("token") || "");
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
  }, []);
  return token;
}
export function RecoveryPage({ reset = false }: { reset?: boolean }) {
  const token = useLinkToken();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const result = await request<{ message: string }>(
        reset ? "/api/auth/reset-password" : "/api/auth/forgot-password",
        reset
          ? { token, password: String(fields.get("password")) }
          : { email: String(fields.get("email")).trim() },
      );
      setNotice(result.message);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHero
        eyebrow="Account recovery"
        title={reset ? "Choose a new password." : "Get back to your knowledge."}
        sub={
          reset
            ? "Reset links expire after 30 minutes and can be used once."
            : "Enter your account email to request a secure password reset link."
        }
      />
      <div className="shell page-content">
        <form className="form-panel form-fields narrow-form glass" onSubmit={submit}>
          {notice ? (
            <>
              <p role="status" className="notice">
                {notice}
              </p>
              <a className="button primary" href="/login">
                Back to login
              </a>
            </>
          ) : (
            <>
              {reset ? (
                <label>
                  New password
                  <input
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    maxLength={200}
                  />
                </label>
              ) : (
                <label>
                  Email address
                  <input name="email" type="email" autoComplete="email" required />
                </label>
              )}
              {error && (
                <p className="notice error" role="alert">
                  {error}
                </p>
              )}
              <button className="button primary" disabled={busy || (reset && !token)}>
                {busy ? "Please wait…" : reset ? "Update password" : "Send reset link"}
              </button>
              {reset && !token && (
                <p className="notice">
                  Open the complete reset link from your email, or{" "}
                  <a className="text-link" href="/forgot-password">
                    request a new link
                  </a>
                  .
                </p>
              )}
            </>
          )}
        </form>
      </div>
    </>
  );
}
export function AcceptInvitePage() {
  const token = useLinkToken();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const invitation = useQuery({
    queryKey: ["helio-invitation", token],
    queryFn: () =>
      request<{ email: string; account_name: string; role: string }>("/api/auth/invitation", {
        token,
      }),
    enabled: !!token,
    retry: false,
    refetchOnWindowFocus: false,
  });
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      await request("/api/auth/accept-invite", {
        token,
        name: String(fields.get("name")).trim(),
        password: String(fields.get("password")),
      });
      location.assign("/workspace");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHero
        eyebrow="Team invitation"
        title="Join your team’s memory."
        sub={
          invitation.data
            ? invitation.data.account_name +
              " has invited " +
              invitation.data.email +
              " as " +
              invitation.data.role +
              "."
            : "Create an account using your invitation link."
        }
      />
      <div className="shell page-content">
        {invitation.error ? (
          <p className="notice error" role="alert">
            {invitation.error.message}
          </p>
        ) : !token ? (
          <p className="notice">Open the full invitation link supplied by your account owner.</p>
        ) : invitation.isPending ? (
          <p className="loading">Checking your invitation…</p>
        ) : (
          <form className="form-panel form-fields narrow-form glass" onSubmit={submit}>
            <label>
              Your name
              <input name="name" autoComplete="name" required maxLength={80} />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={200}
              />
            </label>
            <p className="form-help">
              Your email and account role come from the invitation. Your account is created in this
              team’s workspace.
            </p>
            {error && (
              <p className="notice error" role="alert">
                {error}
              </p>
            )}
            <button className="button primary" disabled={busy}>
              {busy ? "Joining…" : "Accept invitation"}
            </button>
          </form>
        )}
      </div>
    </>
  );
}
interface TeamData {
  members: { id: string; name: string; email: string; role: string }[];
  invites: { id: string; email: string; role: string; expires_at: string }[];
}
export function TeamPage() {
  const session = useSession();
  const allowed =
    !!session.data?.authenticated && ["owner", "admin"].includes(session.data.user?.role || "");
  const team = useQuery({
    queryKey: ["helio-team"],
    queryFn: () => request<TeamData>("/api/team"),
    enabled: allowed,
    retry: false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [url, setUrl] = useState("");
  const [notice, setNotice] = useState("");
  async function invite(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const fields = new FormData(element);
    setBusy(true);
    setError("");
    setUrl("");
    setNotice("");
    try {
      const result = await request<{ invite: { invite_url: string }; email_delivered: boolean }>(
        "/api/team/invite",
        Object.fromEntries(fields),
      );
      setUrl(result.invite.invite_url);
      setNotice(
        result.email_delivered
          ? "Invitation email delivered. You can also copy the link."
          : "Invitation created. Email was not delivered; copy this link and share it with your teammate.",
      );
      element.reset();
      await team.refetch();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function revoke(id: string) {
    setBusy(true);
    setError("");
    try {
      await request("/api/team/invites/" + encodeURIComponent(id), undefined, "DELETE");
      setUrl("");
      await team.refetch();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHero
        eyebrow="Account team"
        title="A shared understanding."
        sub="Invite teammates with an explicit role. Personal brains stay private to their owners."
      />
      <div className="shell page-content">
        {session.isPending ? (
          <p className="loading">Loading your session…</p>
        ) : session.error ? (
          <p className="notice error" role="alert">
            {session.error.message}
          </p>
        ) : !session.data?.authenticated ? (
          <SignInPrompt />
        ) : !allowed ? (
          <p className="notice">Only account owners and admins can manage this team.</p>
        ) : (
          <>
            <form className="form-panel form-fields glass" onSubmit={invite}>
              <h2>Invite a teammate</h2>
              <label>
                Email address
                <input name="email" type="email" required maxLength={254} />
              </label>
              <label>
                Role
                <select name="role">
                  <option value="reader">Reader</option>
                  <option value="editor">Editor</option>
                  <option value="admin">Admin</option>
                  <option value="billing">Billing</option>
                </select>
              </label>
              <div>
                <button className="button primary" disabled={busy}>
                  {busy ? "Creating invitation…" : "Create invitation"}
                </button>
              </div>
            </form>
            {notice && (
              <p className="notice" role="status">
                {notice}
              </p>
            )}
            {url && (
              <label>
                Invitation link
                <input readOnly value={url} onFocus={(event) => event.currentTarget.select()} />
              </label>
            )}
            {error && (
              <p className="notice error" role="alert">
                {error}
              </p>
            )}
            {team.isPending ? (
              <p className="loading">Loading team…</p>
            ) : team.error ? (
              <p className="notice error" role="alert">
                {team.error.message}
              </p>
            ) : (
              <>
                <h2 className="section-title">Members</h2>
                {team.data.members.map((member) => (
                  <div className="document-row" key={member.id}>
                    <div>
                      {member.name}
                      <small>{member.email}</small>
                    </div>
                    <span>{member.role}</span>
                  </div>
                ))}
                <h2 className="section-title">Pending invitations</h2>
                {!team.data.invites.length ? (
                  <p className="notice">No pending invitations.</p>
                ) : (
                  team.data.invites.map((invite) => (
                    <div key={invite.id} className="document-row">
                      <div>
                        {invite.email}
                        <small>
                          {invite.role} · Expires {new Date(invite.expires_at).toLocaleDateString()}
                        </small>
                      </div>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button className="text-button" disabled={busy}>
                            Revoke
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Revoke this invitation?</AlertDialogTitle>
                            <AlertDialogDescription>
                              The invitation link will stop working immediately.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Keep invitation</AlertDialogCancel>
                            <AlertDialogAction onClick={() => revoke(invite.id)}>
                              Revoke invitation
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  ))
                )}
              </>
            )}
          </>
        )}
      </div>
    </>
  );
}
