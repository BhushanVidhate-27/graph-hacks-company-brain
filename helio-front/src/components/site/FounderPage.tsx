import { useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, LockKeyhole, RefreshCw } from "lucide-react";
import { request, useSession } from "@/lib/helio-api";
import { MappleMark } from "./Logo";
import { SignInPrompt } from "./AccountPages";
import "@/founder.css";

type Row = { event: string; source: string; count: number; visitors: number };
interface Overview {
  generated_at: string;
  days: number;
  since: string;
  summary: {
    users: number;
    accounts: number;
    active_users: number;
    paying_accounts: number;
    open_feedback: number;
    suspended_accounts: number;
  };
  events: Row[];
  cohort: { event: string; count: number }[];
  daily: { day: string; count: number }[];
  features: { feature: string; count: number }[];
  payments: { currency: string; amount_minor: number; count: number }[];
  expenses: {
    id: string;
    category: string;
    amount_minor: number;
    currency: string;
    month: string;
  }[];
  expense_totals: { currency: string; amount_minor: number }[];
  expense_month: string;
  revenue_note: string;
  feedback: {
    id: string;
    account_id: string;
    category: string;
    message: string;
    status: string;
    created_at: string;
  }[];
  errors: { route: string; method: string; status: number; count: number; last_seen: string }[];
  audit: { actor: string; action: string; target: string; created_at: string }[];
  analytics: { enabled: boolean; retention_days: number };
}
interface Accounts {
  items: {
    id: string;
    name: string;
    email: string;
    plan: string;
    status: string;
    suspended: number;
    last_login_at: string | null;
    cancel_at_period_end: number;
  }[];
  total: number;
  page_size: number;
  page: number;
}
const labels: Record<string, string> = {
  signup_completed: "Signed up",
  onboarding_completed: "Finished onboarding",
  first_action_completed: "Retrieved a source",
  payment_succeeded: "Made a payment",
  landing_viewed: "Landing visits",
  page_viewed: "Page views",
  pricing_viewed: "Pricing visits",
  signup_started: "Signup visits",
  cta_clicked: "CTA clicks",
  client_error: "Browser errors",
  upload: "Source uploads",
  retrieve: "Brain searches",
  original: "Source downloads",
  question: "Answered questions",
  agent_key: "Agent keys created",
  storage: "Storage connections",
};
const number = (n: number) => new Intl.NumberFormat().format(n);
const date = (value: string | null) => (value ? new Date(value).toLocaleString() : "Never");
const money = (n: number, currency: string) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency }).format(n / 100);

export function FounderPage() {
  const session = useSession();
  const client = useQueryClient();
  const [days, setDays] = useState(30);
  const [section, setSection] = useState("Overview");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [costMonth, setCostMonth] = useState(new Date().toISOString().slice(0, 7));
  const [confirm, setConfirm] = useState("");
  const eligible = session.data?.authenticated && session.data?.founder === true;
  const access = useQuery({
    queryKey: ["founder-access"],
    queryFn: () => request<{ unlocked: boolean; mfa_configured: boolean }>("/api/founder/access"),
    enabled: !!eligible,
    retry: false,
    staleTime: 0,
    refetchInterval: 30_000,
  });
  const unlocked = !!eligible && access.data?.unlocked === true;
  const overview = useQuery({
    queryKey: ["founder-overview", days, costMonth],
    queryFn: () =>
      request<Overview>(`/api/founder/overview?days=${days}&expense_month=${costMonth}`),
    enabled: unlocked,
    retry: false,
    staleTime: 30_000,
  });
  const accounts = useQuery({
    queryKey: ["founder-accounts", filter, page],
    queryFn: () =>
      request<Accounts>(`/api/founder/accounts?search=${encodeURIComponent(filter)}&page=${page}`),
    enabled: unlocked && section === "Accounts",
    retry: false,
  });
  async function mutate(path: string, body?: unknown, method?: string) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await request(path, body, method);
      setCode("");
      setConfirm("");
      await client.invalidateQueries({ queryKey: ["founder-access"] });
      await client.invalidateQueries({ queryKey: ["founder-overview"] });
      await client.invalidateQueries({ queryKey: ["founder-accounts"] });
      if (path.endsWith("/lock")) {
        client.removeQueries({ queryKey: ["founder-overview"] });
        client.removeQueries({ queryKey: ["founder-accounts"] });
      }
      setMessage("Changes saved.");
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  async function addExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const amount = Number(fields.get("amount"));
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter an amount greater than zero.");
      return;
    }
    if (
      await mutate("/api/founder/expenses", {
        category: fields.get("category"),
        currency: fields.get("currency"),
        month: fields.get("month"),
        amount_minor: Math.round(amount * 100),
      })
    )
      form.reset();
  }
  const data = overview.data;
  return (
    <div className="founder-shell">
      <header className="founder-top">
        <a href="/" className="founder-brand">
          <MappleMark className="size-6" />
          Mapple
        </a>
        <a className="text-link" href="/account">
          Your account <ArrowUpRight size={14} />
        </a>
      </header>
      <div className="founder-title">
        <div>
          <h1>Founder workspace</h1>
          <p>Product activity, customers and operations.</p>
        </div>
        {unlocked && (
          <button
            className="button"
            disabled={busy}
            onClick={() => void mutate("/api/founder/lock", {})}
          >
            <LockKeyhole size={16} />
            Forget this browser
          </button>
        )}
      </div>
      {session.isPending ? (
        <p className="loading" role="status">
          Checking access…
        </p>
      ) : session.error ? (
        <p className="notice error" role="alert">
          {session.error.message}
        </p>
      ) : !session.data?.authenticated ? (
        <SignInPrompt />
      ) : !session.data.founder ? (
        <div className="notice">
          <h2>Founder access required</h2>
          <p>
            This workspace is private. Your account owner role does not grant platform access. A
            deployment operator must grant your user ID and configure your authenticator.
          </p>
          <p className="form-help">
            Your user ID: <code>{session.data.user?.id}</code>
          </p>
        </div>
      ) : access.isPending ? (
        <p className="loading">Checking founder access…</p>
      ) : access.error ? (
        <div className="notice error" role="alert">
          {access.error.message}
          <button className="text-button" onClick={() => void access.refetch()}>
            Retry
          </button>
        </div>
      ) : !unlocked ? (
        <section className="founder-unlock form-panel">
          <LockKeyhole size={22} />
          <h2>Verify this browser</h2>
          <p className="form-help">
            Enter your authenticator code to open the dashboard and recognize this browser on future sign-ins.
          </p>
          {!access.data?.mfa_configured ? (
            <p className="notice">
              Your authenticator is not configured. Ask the deployment operator to finish founder
              MFA setup.
            </p>
          ) : (
            <form
              className="form-fields"
              onSubmit={(e) => {
                e.preventDefault();
                void mutate("/api/founder/unlock", { code });
              }}
            >
              <label>
                Authenticator code
                <input
                  required
                  type="text"
                  autoComplete="one-time-code"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                />
              </label>
              <button className="button primary" disabled={busy}>
                {busy ? "Verifying…" : "Unlock workspace"}
              </button>
            </form>
          )}
        </section>
      ) : (
        <>
          <nav className="founder-tabs" aria-label="Founder sections">
            {["Overview", "Accounts", "Feedback", "Costs", "Activity"].map((tab) => (
              <button
                key={tab}
                aria-pressed={section === tab}
                onClick={() => {
                  setSection(tab);
                  setError("");
                  setMessage("");
                }}
              >
                {tab}
                {tab === "Feedback" && data?.summary.open_feedback
                  ? ` (${data.summary.open_feedback})`
                  : ""}
              </button>
            ))}
          </nav>
          <div className="founder-tools">
            <label>
              Reporting period
              <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
                <option value={7}>Last 7 days</option>
                <option value={30}>Last 30 days</option>
                <option value={90}>Last 90 days</option>
              </select>
            </label>
            <button
              className="button"
              disabled={overview.isFetching}
              onClick={() => {
                void overview.refetch();
                if (section === "Accounts") void accounts.refetch();
              }}
            >
              <RefreshCw size={15} />
              Refresh
            </button>
            <p>{data ? `Updated ${date(data.generated_at)} · UTC reporting` : "Loading data…"}</p>
          </div>
          {overview.isPending ? (
            <p className="loading" role="status">
              Loading business activity…
            </p>
          ) : overview.error ? (
            <div className="notice error" role="alert">
              <p>{overview.error.message}</p>
              <button className="text-button" onClick={() => void access.refetch()}>
                Check access and try again
              </button>
            </div>
          ) : (
            data && (
              <>
                {section === "Overview" && (
                  <>
                    <dl className="founder-stats">
                      {[
                        ["Total users", data.summary.users],
                        ["Accounts", data.summary.accounts],
                        ["Active users", data.summary.active_users],
                        ["Paying accounts", data.summary.paying_accounts],
                      ].map(([label, value]) => (
                        <div key={label}>
                          <dt>{label}</dt>
                          <dd>{number(Number(value))}</dd>
                        </div>
                      ))}
                    </dl>
                    <p className="founder-caption">
                      Active users completed a server-recorded brain action in this period. Paying
                      accounts have a confirmed payment recorded since analytics was installed and
                      an active paid plan.
                    </p>
                    <section className="founder-section">
                      <div className="founder-section-heading">
                        <h2>Brain activity</h2>
                        <span>
                          {number(data.daily.reduce((n, row) => n + row.count, 0))} actions
                        </span>
                      </div>
                      <ActivityChart daily={data.daily} />
                    </section>
                    <div className="founder-columns">
                      <section className="founder-section">
                        <h2>Signup cohort</h2>
                        <p className="founder-caption">
                          Accounts created in this period. Each milestone is measured independently;
                          this is not an ordered visitor funnel.
                        </p>
                        <ol className="founder-funnel">
                          {data.cohort.map((row) => (
                            <li key={row.event}>
                              <span>{labels[row.event]}</span>
                              <strong>{number(row.count)}</strong>
                              <span>
                                {data.cohort[0]?.count
                                  ? Math.round((row.count / data.cohort[0].count) * 100)
                                  : 0}
                                %
                              </span>
                            </li>
                          ))}
                        </ol>
                      </section>
                      <section className="founder-section">
                        <h2>Feature usage</h2>
                        {data.features.length ? (
                          <dl className="founder-list">
                            {data.features.map((row) => (
                              <div key={row.feature}>
                                <dt>{labels[row.feature] || row.feature}</dt>
                                <dd>{number(row.count)}</dd>
                              </div>
                            ))}
                          </dl>
                        ) : (
                          <Empty>No brain actions in this period yet.</Empty>
                        )}
                      </section>
                    </div>
                    <section className="founder-section">
                      <h2>Consented browser activity</h2>
                      <p className="founder-caption">
                        {data.analytics.enabled
                          ? "Opt-in collection is enabled."
                          : "Browser collection is disabled."}{" "}
                        Events are retained for {data.analytics.retention_days} days. Visitor counts
                        use random browser IDs, exclude people who opt out, and can include bots.
                      </p>
                      {data.events.some((e) => e.source === "client") ? (
                        <div className="founder-observations">
                          {data.events
                            .filter((e) => e.source === "client")
                            .map((row) => (
                              <div key={row.event}>
                                <span>{labels[row.event] || row.event}</span>
                                <strong>{number(row.count)}</strong>
                                <small>{number(row.visitors)} browser IDs</small>
                              </div>
                            ))}
                        </div>
                      ) : (
                        <Empty>No consented browser events yet.</Empty>
                      )}
                    </section>
                  </>
                )}
                {section === "Accounts" && (
                  <section className="founder-section">
                    <h2>Customer accounts</h2>
                    <form
                      className="search-form"
                      onSubmit={(e) => {
                        e.preventDefault();
                        setPage(1);
                        setFilter(search);
                      }}
                    >
                      <label className="sr-only" htmlFor="account-search">
                        Account name or owner email
                      </label>
                      <input
                        id="account-search"
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Account name or owner email"
                      />
                      <button className="button">Search accounts</button>
                    </form>
                    {accounts.isPending ? (
                      <p className="loading">Loading accounts…</p>
                    ) : accounts.error ? (
                      <p className="notice error" role="alert">
                        {accounts.error.message}
                      </p>
                    ) : (
                      accounts.data && (
                        <>
                          <p className="form-help">
                            {number(accounts.data.total)} accounts · page {page}
                          </p>
                          <div
                            className="table-scroll"
                            tabIndex={0}
                            role="region"
                            aria-label="Customer account table"
                          >
                            <table>
                              <thead>
                                <tr>
                                  <th scope="col">Account</th>
                                  <th scope="col">Plan & status</th>
                                  <th scope="col">Last login</th>
                                  <th scope="col">Access</th>
                                </tr>
                              </thead>
                              <tbody>
                                {accounts.data.items.map((row) => (
                                  <tr key={row.id}>
                                    <td>
                                      <strong>{row.name}</strong>
                                      <small>{row.email}</small>
                                    </td>
                                    <td>
                                      {row.plan || "free"}
                                      <small>
                                        {row.status || "active"}
                                        {row.cancel_at_period_end ? " · ending" : ""}
                                      </small>
                                    </td>
                                    <td>{date(row.last_login_at)}</td>
                                    <td>
                                      {row.suspended ? (
                                        <button
                                          className="text-button"
                                          disabled={busy}
                                          onClick={() =>
                                            void mutate(
                                              `/api/founder/accounts/${row.id}/suspension`,
                                              { suspended: false },
                                            )
                                          }
                                        >
                                          Restore access
                                        </button>
                                      ) : confirm === row.id ? (
                                        <div>
                                          <p className="form-help">This signs out every member.</p>
                                          <button
                                            className="text-button founder-danger"
                                            disabled={busy}
                                            onClick={() =>
                                              void mutate(
                                                `/api/founder/accounts/${row.id}/suspension`,
                                                { suspended: true },
                                              )
                                            }
                                          >
                                            Confirm suspension
                                          </button>
                                          <button
                                            className="text-button"
                                            onClick={() => setConfirm("")}
                                          >
                                            Cancel
                                          </button>
                                        </div>
                                      ) : (
                                        <button
                                          className="text-button"
                                          disabled={busy || row.id === session.data?.account?.id}
                                          onClick={() => setConfirm(row.id)}
                                        >
                                          Suspend
                                        </button>
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          {!accounts.data.items.length && (
                            <Empty>No accounts match this search.</Empty>
                          )}
                          <div className="button-row">
                            <button
                              className="button"
                              disabled={page === 1}
                              onClick={() => setPage((n) => n - 1)}
                            >
                              Previous
                            </button>
                            <button
                              className="button"
                              disabled={page * 25 >= accounts.data.total}
                              onClick={() => setPage((n) => n + 1)}
                            >
                              Next
                            </button>
                          </div>
                        </>
                      )
                    )}
                  </section>
                )}
                {section === "Feedback" && (
                  <section className="founder-section">
                    <h2>Customer feedback</h2>
                    <p className="founder-caption">
                      Latest 50 submissions from signed-in customers.
                    </p>
                    {data.feedback.length ? (
                      <div>
                        {data.feedback.map((row) => (
                          <article className="founder-feedback" key={row.id}>
                            <div>
                              <strong>
                                {row.category} · {row.status}
                              </strong>
                              <small>
                                {date(row.created_at)} · {row.account_id}
                              </small>
                              <p>{row.message}</p>
                            </div>
                            <button
                              className="button"
                              disabled={busy}
                              onClick={() =>
                                void mutate(`/api/founder/feedback/${row.id}`, {
                                  status: row.status === "open" ? "resolved" : "open",
                                })
                              }
                            >
                              {row.status === "open" ? "Mark resolved" : "Reopen"}
                            </button>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <Empty>
                        Feedback will appear here when a customer sends it from their account.
                      </Empty>
                    )}
                  </section>
                )}
                {section === "Costs" && (
                  <section className="founder-section">
                    <h2>Payments & costs</h2>
                    <p className="founder-caption">{data.revenue_note}</p>
                    <label className="founder-cost-month">
                      Cost month
                      <input
                        type="month"
                        value={costMonth}
                        onChange={(event) => {
                          if (event.target.value) setCostMonth(event.target.value);
                        }}
                      />
                    </label>
                    <div className="founder-columns">
                      <div>
                        <h3>Captured payments · selected period</h3>
                        {data.payments.length ? (
                          <dl className="founder-list">
                            {data.payments.map((row) => (
                              <div key={row.currency}>
                                <dt>{row.count} captured orders</dt>
                                <dd>{money(row.amount_minor, row.currency)}</dd>
                              </div>
                            ))}
                          </dl>
                        ) : (
                          <Empty>No captured one-time orders recorded in this period.</Empty>
                        )}
                        <p className="form-help">
                          Use the payment provider for invoices, refunds and the full recurring
                          billing ledger.
                        </p>
                      </div>
                      <div>
                        <h3>Recorded costs · {data.expense_month}</h3>
                        <dl className="founder-list">
                          {data.expense_totals.map((total) => (
                            <div key={total.currency}>
                              <dt>{total.currency} total</dt>
                              <dd>{money(total.amount_minor, total.currency)}</dd>
                            </div>
                          ))}
                        </dl>
                        {data.expenses.length ? (
                          <ul className="founder-costs">
                            {data.expenses.map((row) => (
                              <li key={row.id}>
                                <span>{row.category}</span>
                                <strong>{money(row.amount_minor, row.currency)}</strong>
                                <button
                                  className="text-button"
                                  disabled={busy}
                                  aria-label={`Remove ${row.category} expense`}
                                  onClick={() =>
                                    void mutate(
                                      `/api/founder/expenses/${row.id}`,
                                      undefined,
                                      "DELETE",
                                    )
                                  }
                                >
                                  Remove
                                </button>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <Empty>
                            No costs recorded for this month. This does not mean there were no
                            expenses.
                          </Empty>
                        )}
                      </div>
                    </div>
                    <h3 className="section-title">Record a cost</h3>
                    <form className="form-fields founder-expense-form" onSubmit={addExpense}>
                      <label>
                        Category
                        <select name="category">
                          <option value="hosting">Hosting</option>
                          <option value="database">Database</option>
                          <option value="ai">AI</option>
                          <option value="email">Email</option>
                          <option value="payments">Payment fees</option>
                          <option value="other">Other</option>
                        </select>
                      </label>
                      <label>
                        Amount
                        <input
                          name="amount"
                          type="number"
                          min="0.01"
                          step="0.01"
                          max="10000000"
                          required
                          placeholder="0.00"
                        />
                      </label>
                      <label>
                        Currency
                        <select name="currency">
                          <option>INR</option>
                          <option>USD</option>
                          <option>EUR</option>
                          <option>GBP</option>
                        </select>
                      </label>
                      <label>
                        Month
                        <input
                          key={data.expense_month}
                          name="month"
                          type="month"
                          required
                          defaultValue={data.expense_month}
                        />
                      </label>
                      <button className="button primary" disabled={busy}>
                        {busy ? "Saving…" : "Record cost"}
                      </button>
                    </form>
                  </section>
                )}
                {section === "Activity" && (
                  <>
                    <section className="founder-section">
                      <h2>Service errors</h2>
                      <p className="founder-caption">
                        HTTP 5xx counts grouped by route. Request contents, query strings and
                        exception messages are excluded.
                      </p>
                      {data.errors.length ? (
                        <div className="table-scroll">
                          <table>
                            <thead>
                              <tr>
                                <th>Route</th>
                                <th>Status</th>
                                <th>Count</th>
                                <th>Last seen</th>
                              </tr>
                            </thead>
                            <tbody>
                              {data.errors.map((row) => (
                                <tr key={`${row.method}${row.route}${row.status}`}>
                                  <td>
                                    <code>
                                      {row.method} {row.route}
                                    </code>
                                  </td>
                                  <td>{row.status}</td>
                                  <td>{row.count}</td>
                                  <td>{date(row.last_seen)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <Empty>No server errors recorded in this period.</Empty>
                      )}
                    </section>
                    <section className="founder-section">
                      <h2>Founder audit trail</h2>
                      <p className="founder-caption">
                        Latest 30 access and administration actions.
                      </p>
                      <div
                        className="table-scroll"
                        tabIndex={0}
                        role="region"
                        aria-label="Founder audit table"
                      >
                        <table>
                          <thead>
                            <tr>
                              <th>Action</th>
                              <th>Founder</th>
                              <th>Target</th>
                              <th>Time</th>
                            </tr>
                          </thead>
                          <tbody>
                            {data.audit.map((row, i) => (
                              <tr key={i}>
                                <td>{row.action}</td>
                                <td>{row.actor}</td>
                                <td>{row.target || "—"}</td>
                                <td>{date(row.created_at)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </section>
                  </>
                )}
              </>
            )
          )}
        </>
      )}
      {error && (
        <p className="notice error" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="founder-status" role="status">
          {message}
        </p>
      )}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="founder-empty">{children}</p>;
}
function ActivityChart({ daily }: { daily: Overview["daily"] }) {
  const max = Math.max(0, ...daily.map((row) => row.count));
  const scale = Math.max(1, max);
  const width = 760 / daily.length;
  return (
    <>
      <svg
        className="founder-chart"
        viewBox="0 0 800 165"
        preserveAspectRatio="none"
        role="img"
        aria-label={`Daily successful brain actions. Peak ${max} actions. ${daily[0]?.day} to ${daily.at(-1)?.day}.`}
      >
        <line x1="30" y1="155" x2="790" y2="155" stroke="currentColor" opacity="0.2" />
        {daily.map((row, i) => (
          <rect
            key={row.day}
            x={30 + i * width}
            y={155 - (row.count / scale) * 130}
            width={Math.max(1, width - 3)}
            height={row.count ? (row.count / scale) * 130 : 1}
            fill={row.count ? "var(--solar)" : "#ffffff20"}
          >
            <title>
              {row.day}: {row.count} actions
            </title>
          </rect>
        ))}
      </svg>
      <div className="founder-chart-labels">
        <span>{daily[0]?.day}</span>
        <span>{daily.at(-1)?.day}</span>
      </div>
      <details>
        <summary className="text-button">View daily counts</summary>
        <div className="table-scroll founder-daily-table">
          <table>
            <thead>
              <tr>
                <th>Date (UTC)</th>
                <th>Brain actions</th>
              </tr>
            </thead>
            <tbody>
              {daily.map((row) => (
                <tr key={row.day}>
                  <td>{row.day}</td>
                  <td>{row.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
