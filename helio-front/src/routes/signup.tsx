import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import { authDestination } from "@/lib/session";
import { Eye, EyeOff, Check } from "lucide-react";
import { MappleMark } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Sign up — Mapple" },
      {
        name: "description",
        content: "Create a Mapple account and start building your company brain.",
      },
      { property: "og:title", content: "Sign up for Mapple" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Signup,
});

function strength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}

function Signup() {
  const [show, setShow] = useState(false);
  const [pw, setPw] = useState("");
  const s = useMemo(() => strength(pw), [pw]);
  const labels = ["Weak", "Fair", "Good", "Strong"];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await api.auth.signup({
        name: String(form.get("name") || "").trim(),
        email: String(form.get("email") || "").trim(),
        password: pw,
      });
      window.location.assign(authDestination());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create your account.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="px-4 pt-32 pb-20 sm:pt-40">
      <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="glass rounded-[32px] p-8 sm:p-10">
          <Link to="/" className="inline-flex items-center gap-2">
            <MappleMark className="size-7" />
            <span className="display text-xl tracking-tight">Mapple</span>
          </Link>
          <h1 className="display mt-8 text-4xl text-foreground">Create your account</h1>
          <p className="mt-2 text-[15px] text-muted-foreground">
            Start building a shared, verified company brain — connect sources, invite your team, and
            give AI tools trusted context.
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="signup-name">Your name</Label>
              <Input
                id="signup-name"
                name="name"
                autoComplete="name"
                required
                maxLength={80}
                className="h-11 rounded-xl border-glass-border bg-glass"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Work email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="jane@company.com"
                className="h-11 rounded-xl border-glass-border bg-glass"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="npw">Password</Label>
              <div className="relative">
                <Input
                  id="npw"
                  minLength={8}
                  maxLength={200}
                  type={show ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                  placeholder="Create a password"
                  className="h-11 rounded-xl border-glass-border bg-glass pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  aria-label={show ? "Hide password" : "Show password"}
                >
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              <div className="mt-2 flex gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className={`h-1.5 flex-1 rounded-full ${i < s ? "bg-solar" : "bg-glass-border"}`}
                  />
                ))}
              </div>
              <p className="text-[12px] text-muted-foreground">
                Strength: {pw ? labels[Math.max(0, s - 1)] : "—"} · Use 8+ characters with a mix of
                letters, numbers, and symbols.
              </p>
            </div>
            {error && (
              <p className="notice error" role="alert">
                {error}
              </p>
            )}
            <Button type="submit" size="lg" variant="solar" className="w-full" disabled={busy}>
              {busy ? "Creating account…" : "Create account"}
            </Button>
          </form>

          <p className="mt-6 text-center text-[14px] text-muted-foreground">
            Already have an account?{" "}
            <a
              href={"/login?next=" + encodeURIComponent(authDestination())}
              className="text-solar hover:underline"
            >
              Log in
            </a>
          </p>
        </div>

        <div className="grid gap-4">
          <div className="glass rounded-[32px] p-7">
            <p className="eyebrow">Plans & trial</p>
            <h2 className="display mt-3 text-3xl text-foreground">Start free, grow when ready</h2>
            <ul className="mt-4 space-y-2 text-[14px] text-muted-foreground">
              {[
                "Free plan available — no charge to get started",
                "Current plan prices and limits are shown on the pricing page",
                "Any trial period and billing date will be shown clearly before you’re charged",
              ].map((t) => (
                <li key={t} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-solar" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <Button asChild variant="glass" className="mt-5">
              <Link to="/pricing">View pricing</Link>
            </Button>
          </div>
          <div className="glass rounded-[32px] p-7">
            <p className="text-[13px] text-muted-foreground">Built around your knowledge</p>
            <p className="mt-2 display text-4xl text-foreground">Three brains</p>
            <p className="mt-1 text-[14px] text-muted-foreground">
              Personal context, agent memory and company knowledge.
            </p>
          </div>
          <div className="glass rounded-[32px] p-7">
            <p className="text-[15px] text-foreground">
              Keep personal sources private and give agents scoped access to the context they need.
            </p>
            <p className="mt-3 text-[13px] text-muted-foreground">
              Mapple access boundaries · Operations lead
            </p>
            <Link
              to="/blog-post"
              className="mt-4 inline-block text-[13px] text-solar hover:underline"
            >
              Read: Why every company needs a brain →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
