import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, LockKeyhole } from "lucide-react";
import { PageHero } from "./PageHero";
import { SignInPrompt } from "./AccountPages";
import { api, ApiError, formatPrice, type Plan, type PlanId, type BillingSetup } from "@/lib/api";
import { request, useSession } from "@/lib/helio-api";
import { paymentUrl } from "@/lib/session";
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

interface Catalog {
  plans: Plan[];
  billing: BillingSetup & { checkout_ready?: boolean };
}
interface PaymentConfirmation {
  state: "confirmed" | "pending" | "failed";
  plan?: string;
  message?: string;
}
interface Invoice {
  id: string;
  number?: string;
  amount: number;
  currency: string;
  status: string;
  created_at: string;
  url?: string | null;
}
type CheckoutWidget = { open(): void; on?(event: string, handler: () => void): void };
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => CheckoutWidget;
  }
}
let widgetScript: Promise<void> | null = null;
function loadRazorpay(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  if (!widgetScript)
    widgetScript = new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => {
        if (window.Razorpay) resolve();
        else {
          widgetScript = null;
          script.remove();
          reject(new Error("The secure checkout could not start."));
        }
      };
      script.onerror = () => {
        widgetScript = null;
        script.remove();
        reject(new Error("The secure checkout could not load. Please try again."));
      };
      document.body.appendChild(script);
    });
  return widgetScript;
}
export function useCatalog() {
  return useQuery({
    queryKey: ["helio-catalog"],
    queryFn: api.plans.list as () => Promise<Catalog>,
    staleTime: 60000,
    retry: false,
  });
}
function checkoutError(error: unknown): string {
  if (
    error instanceof ApiError &&
    ["billing_not_configured", "missing_price", "invalid_amount"].includes(error.code || "")
  )
    return "Payments are not available for this plan yet. Please contact Mapple or try again later.";
  return error instanceof Error ? error.message : "Could not start checkout. Please try again.";
}
function selectedPlan(): PlanId | null {
  if (typeof window === "undefined") return null;
  const plan = new URLSearchParams(location.search).get("plan");
  return plan === "starter" || plan === "professional" ? plan : null;
}
function price(plan: Plan, billing?: Catalog["billing"]) {
  const inr = billing?.provider === "razorpay" ? billing.prices_inr?.[plan.id] : undefined;
  return typeof inr === "number"
    ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(inr)
    : formatPrice(plan);
}
function cadence(plan: Plan, billing?: Catalog["billing"]) {
  return plan.price_monthly === null
    ? ""
    : plan.price_monthly === 0
      ? "/ month"
      : billing?.provider === "razorpay" && !billing.subscriptions
        ? "/ 30 days"
        : "/ month";
}
export function PricingPage() {
  const catalog = useCatalog();
  return (
    <>
      <PageHero
        eyebrow="Plans"
        title="Start with the knowledge you have."
        sub="Personal, agent and company brains on every plan. Choose the capacity you need."
      />
      <div className="shell page-content">
        {catalog.isPending ? (
          <p className="loading">Loading current plans…</p>
        ) : catalog.error ? (
          <p role="alert" className="notice error">
            {catalog.error.message}{" "}
            <button className="text-button" onClick={() => catalog.refetch()}>
              Try again
            </button>
          </p>
        ) : (
          <>
            <div className="plan-grid">
              {catalog.data.plans.map((plan) => (
                <article
                  className={"plan-card glass " + (plan.id === "professional" ? "featured" : "")}
                  key={plan.id}
                >
                  <h2>{plan.name}</h2>
                  <p>{plan.tagline}</p>
                  <div className="plan-price">
                    {price(plan, catalog.data.billing)}{" "}
                    <small>{cadence(plan, catalog.data.billing)}</small>
                  </div>
                  <ul>
                    {plan.features.map((feature) => (
                      <li key={feature}>
                        <Check size={15} />
                        <span>
                          {feature.includes("SSO") || feature.includes("SLA")
                            ? "Discuss " + feature + " requirements"
                            : feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <a
                    className={"button " + (plan.id === "free" ? "primary" : "")}
                    href={
                      plan.id === "free"
                        ? "/signup"
                        : plan.id === "enterprise"
                          ? "/contact"
                          : "/pay?plan=" + plan.id
                    }
                  >
                    {plan.id === "enterprise"
                      ? "Contact Mapple"
                      : plan.id === "free"
                        ? "Start free"
                        : "Choose " + plan.name}
                  </a>
                </article>
              ))}
            </div>
            <p className="form-help">
              Current prices and limits come from the Mapple service. Provider storage charges are
              separate. Taxes and any provider-supported discounts are shown in secure checkout.
            </p>
          </>
        )}
      </div>
    </>
  );
}
export function CheckoutPage() {
  const catalog = useCatalog();
  const session = useSession();
  const [chosen, setChosen] = useState<PlanId | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => setChosen(selectedPlan()), []);
  const plan = catalog.data?.plans.find((item) => item.id === chosen);
  const billing = catalog.data?.billing;
  const canPay =
    !!session.data?.authenticated &&
    ["owner", "admin", "billing"].includes(session.data.user?.role || "");
  async function pay() {
    if (!plan || busy) return;
    if (!session.data?.authenticated) {
      location.assign("/login?next=" + encodeURIComponent("/pay?plan=" + plan.id));
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (billing?.provider !== "razorpay") {
        const result = await request<{ url?: string; mode?: string; message?: string }>(
          "/api/billing/checkout",
          {
            plan: plan.id,
            success_url: location.origin + "/payment/success?session_id={CHECKOUT_SESSION_ID}",
            cancel_url: location.origin + "/payment/cancel?plan=" + plan.id,
          },
        );
        if (result.url) location.assign(paymentUrl(result.url));
        else throw new Error("Secure checkout is unavailable. Your plan has not changed.");
      } else {
        const order = await api.razorpay.order(plan.id, false);
        if (order.manual_activation)
          throw new Error(
            "Automatic checkout is not available for this plan yet. Contact Mapple before making a payment.",
          );
        if (order.url) {
          location.assign(paymentUrl(order.url));
          return;
        }
        if (!order.ok || !order.order_id || !order.key_id || !order.amount || !order.currency)
          throw new Error("Could not create a secure payment order.");
        await loadRazorpay();
        const Widget = window.Razorpay;
        if (!Widget) throw new Error("Secure checkout is unavailable.");
        await new Promise<void>((resolve) => {
          let submitted = false;
          const widget = new Widget({
            key: order.key_id,
            order_id: order.order_id,
            amount: order.amount,
            currency: order.currency,
            name: "Mapple",
            description:
              plan.name + (billing?.subscriptions ? " subscription" : " · 30 days of access"),
            prefill: order.prefill,
            theme: { color: "#ff3b30" },
            modal: {
              ondismiss: () => {
                if (!submitted) setNotice("Checkout was closed. Your plan has not changed.");
                resolve();
              },
            },
            handler: async (response: {
              razorpay_order_id: string;
              razorpay_payment_id: string;
              razorpay_signature: string;
            }) => {
              submitted = true;
              try {
                await api.razorpay.verify(response);
                location.assign("/payment/success?order_id=" + encodeURIComponent(order.order_id!));
              } catch (e) {
                setError(checkoutError(e));
              } finally {
                resolve();
              }
            },
          });
          widget.on?.("payment.failed", () =>
            setError("The payment could not be completed. You can retry in checkout or close it."),
          );
          widget.open();
        });
      }
    } catch (e) {
      setError(checkoutError(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHero
        eyebrow="Secure payment"
        title="Your next step with Mapple."
        sub="Review your plan, then continue to the payment provider. Mapple never asks you to enter card details here."
      />
      <div className="shell page-content">
        {catalog.isPending || session.isPending ? (
          <p className="loading">Loading checkout…</p>
        ) : catalog.error || session.error ? (
          <p className="notice error" role="alert">
            {(catalog.error || session.error)?.message}
          </p>
        ) : !plan ? (
          <>
            <p className="notice">Choose the plan you want to review.</p>
            <div className="button-row">
              {catalog.data?.plans
                .filter((item) => item.id === "starter" || item.id === "professional")
                .map((item) => (
                  <a key={item.id} className="button" href={"/pay?plan=" + item.id}>
                    {item.name}
                  </a>
                ))}
            </div>
          </>
        ) : (
          <div className="checkout-grid">
            <article className="glass checkout-summary">
              <h2>{plan.name}</h2>
              <div className="plan-price">
                {price(plan, billing)} <small>{cadence(plan, billing)}</small>
              </div>
              <p>{plan.tagline}</p>
              <ul>
                {plan.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              <a href="/pricing" className="text-link">
                Compare plans
              </a>
            </article>
            <section className="glass checkout-action">
              <h2>Confirm your plan.</h2>
              <p>
                {billing?.provider === "razorpay" && !billing.subscriptions
                  ? "This purchase provides 30 days of access. It does not renew automatically."
                  : "This is a recurring subscription. Manage renewal and cancellation from billing."}
              </p>
              <p className="form-help">
                <LockKeyhole size={16} className="inline-block mr-2" />
                Payment details are handled by{" "}
                {billing?.provider === "razorpay" ? "Razorpay" : "Stripe"}. Access changes after
                server-side payment confirmation.
              </p>
              {!session.data?.authenticated ? (
                <SignInPrompt />
              ) : !canPay ? (
                <p className="notice">
                  An account owner, admin or billing member must make this purchase.
                </p>
              ) : billing?.checkout_ready === false || !billing?.configured ? (
                <p className="notice">
                  Payments are not available on this deployment yet.{" "}
                  <a href="/contact" className="text-link">
                    Contact Mapple
                  </a>
                  .
                </p>
              ) : (
                <button className="button primary" disabled={busy} onClick={pay}>
                  {busy ? "Waiting for secure checkout…" : "Continue to secure checkout"}
                </button>
              )}
              {error && (
                <p className="notice error" role="alert">
                  {error}
                </p>
              )}
              {notice && (
                <p className="notice" role="status">
                  {notice}
                </p>
              )}
            </section>
          </div>
        )}
      </div>
    </>
  );
}
export function PaymentResultPage({ cancelled = false }: { cancelled?: boolean }) {
  const session = useSession();
  const client = useQueryClient();
  const [params, setParams] = useState<string | null>(null);
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const data = new URLSearchParams();
    for (const key of ["session_id", "order_id"])
      if (query.get(key)) data.set(key, query.get(key)!);
    setParams(data.toString());
  }, []);
  const confirmation = useQuery({
    queryKey: ["helio-payment-confirmation", params],
    queryFn: () => request<PaymentConfirmation>("/api/billing/confirmation?" + params),
    enabled: !cancelled && !!session.data?.authenticated && params !== null,
    retry: false,
    refetchInterval: (query) => (query.state.data?.state === "pending" ? 3000 : false),
  });
  useEffect(() => {
    if (confirmation.data?.state === "confirmed")
      void client.invalidateQueries({ queryKey: ["helio-session"] });
  }, [confirmation.data?.state, client]);
  const confirmed = confirmation.data?.state === "confirmed";
  return (
    <>
      <PageHero
        eyebrow="Payment"
        title={
          cancelled
            ? "Checkout closed."
            : confirmed
              ? "Your plan is ready."
              : "Checking your payment."
        }
        sub={
          cancelled
            ? "You can return to pricing when you are ready. If you submitted a payment, check billing before retrying."
            : confirmed
              ? "The server has confirmed your account’s subscription."
              : "We confirm your account with the payment service before showing an upgrade as complete."
        }
      />
      <div className="shell page-content">
        {!session.isPending && !session.data?.authenticated ? (
          <SignInPrompt />
        ) : (
          !cancelled && (
            <div aria-live="polite">
              {confirmation.error ? (
                <p className="notice error" role="alert">
                  {confirmation.error.message}
                </p>
              ) : (
                <p className="notice">
                  {confirmation.data?.message || "Waiting for payment confirmation…"}
                </p>
              )}
              {!confirmed && (
                <button
                  className="button"
                  disabled={confirmation.isFetching}
                  onClick={() => confirmation.refetch()}
                >
                  Check again
                </button>
              )}
            </div>
          )
        )}
        <div className="button-row">
          <a className="button primary" href={confirmed ? "/workspace" : "/billing"}>
            {confirmed ? "Open workspace" : "View billing"}
          </a>
          <a className="button" href="/pricing">
            View plans
          </a>
        </div>
      </div>
    </>
  );
}
export function BillingPage() {
  const session = useSession();
  const client = useQueryClient();
  const me = session.data;
  const canManage =
    !!me?.authenticated && ["owner", "admin", "billing"].includes(me.user?.role || "");
  const history = useQuery({
    queryKey: ["helio-billing-history"],
    queryFn: () => request<{ items: Invoice[] }>("/api/billing/history"),
    enabled: canManage,
    retry: false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  async function manage(cancel = false) {
    setBusy(true);
    setError("");
    try {
      if (cancel) {
        const result = await api.razorpay.cancel(undefined, true);
        setNotice(result.message || "Cancellation is scheduled for the end of the billing period.");
        await client.invalidateQueries({ queryKey: ["helio-session"] });
      } else {
        const result = await api.billing.portal();
        if (result.url) location.assign(paymentUrl(result.url));
        else throw new Error(result.message || "The billing portal is unavailable.");
      }
    } catch (e) {
      setError(checkoutError(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <PageHero
        eyebrow="Billing"
        title="Your plan and payments."
        sub="Your current subscription and payment history, loaded from your account."
      />
      <div className="shell page-content">
        {session.isPending ? (
          <p className="loading">Loading billing…</p>
        ) : session.error ? (
          <p className="notice error" role="alert">
            {session.error.message}
          </p>
        ) : !me?.authenticated ? (
          <SignInPrompt />
        ) : (
          <>
            <div className="account-summary">
              <div>
                <p>Plan</p>
                <strong>{me.plan?.name}</strong>
              </div>
              <div>
                <p>Subscription</p>
                <strong>{me.subscription?.status || "active"}</strong>
              </div>
              <div>
                <p>Current period ends</p>
                <strong>
                  {me.subscription?.current_period_end
                    ? new Date(me.subscription.current_period_end).toLocaleDateString()
                    : "No renewal scheduled"}
                </strong>
              </div>
            </div>
            <div className="button-row">
              <a className="button primary" href="/pricing">
                Compare plans
              </a>
              {canManage && me.billing?.provider === "stripe" && me.account?.stripe_customer_id && (
                <button className="button" disabled={busy} onClick={() => manage()}>
                  Manage subscription & invoices
                </button>
              )}
              {canManage &&
                me.billing?.provider === "razorpay" &&
                !!me.subscription?.payment_subscription_id && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <button className="button" disabled={busy}>
                        Cancel renewal
                      </button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Cancel subscription renewal?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Your provider will schedule cancellation for the end of the current
                          billing period.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Keep subscription</AlertDialogCancel>
                        <AlertDialogAction onClick={() => manage(true)}>
                          Cancel renewal
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
            </div>
            {error && (
              <p className="notice error" role="alert">
                {error}
              </p>
            )}
            {notice && (
              <p className="notice" role="status">
                {notice}
              </p>
            )}
            <section className="billing-history">
              <h2>Payment history</h2>
              {!canManage ? (
                <p className="notice">
                  Payment details are available to account owners, admins and billing members.
                </p>
              ) : history.isPending ? (
                <p className="loading">Loading payments…</p>
              ) : history.error ? (
                <p className="notice error" role="alert">
                  {history.error.message}{" "}
                  <button className="text-button" onClick={() => history.refetch()}>
                    Try again
                  </button>
                </p>
              ) : !history.data?.items.length ? (
                <p className="notice">No payments have been recorded for this account.</p>
              ) : (
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>Date</th>
                        <th>Reference</th>
                        <th>Amount</th>
                        <th>Status</th>
                        <th>Receipt</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.data.items.map((item) => (
                        <tr key={item.id}>
                          <td>{new Date(item.created_at).toLocaleDateString()}</td>
                          <td>{item.number || item.id}</td>
                          <td>
                            {new Intl.NumberFormat("en-US", {
                              style: "currency",
                              currency: item.currency,
                            }).format(item.amount / 100)}
                          </td>
                          <td>{item.status}</td>
                          <td>
                            {item.url && item.url.startsWith("https://") ? (
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-link"
                              >
                                Open receipt
                              </a>
                            ) : (
                              "—"
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </>
  );
}
