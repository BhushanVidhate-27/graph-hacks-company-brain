import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import { authDestination } from "@/lib/session";
import { Eye, EyeOff } from "lucide-react";
import { MappleMark } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Log in — Mapple" },
      {
        name: "description",
        content: "Log in to your Mapple account to access your company brain.",
      },
      { property: "og:title", content: "Log in to Mapple" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Login,
});

function Login() {
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await api.auth.login({
        email: String(form.get("email") || "").trim(),
        password: String(form.get("password") || ""),
      });
      window.location.assign(authDestination());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not sign in.");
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
          <h1 className="display mt-8 text-4xl text-foreground">Log in</h1>
          <p className="mt-2 text-[15px] text-muted-foreground">
            Welcome back — access your company brain.
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="id">Email or username</Label>
              <Input
                id="id"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="jane@company.com"
                className="h-11 rounded-xl border-glass-border bg-glass"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="pw">Password</Label>
                <Link to="/forgot-password" className="text-[12px] text-solar hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="pw"
                  name="password"
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  placeholder="••••••••"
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
            </div>
            {error && (
              <p className="notice error" role="alert">
                {error}
              </p>
            )}
            <Button type="submit" size="lg" variant="solar" className="w-full" disabled={busy}>
              {busy ? "Logging in…" : "Log in"}
            </Button>
          </form>

          <p className="mt-6 text-center text-[14px] text-muted-foreground">
            Don’t have an account?{" "}
            <a
              href={"/signup?next=" + encodeURIComponent(authDestination())}
              className="text-solar hover:underline"
            >
              Sign up
            </a>
          </p>
        </div>

        <div className="grid gap-4">
          <div className="glass rounded-[32px] p-7">
            <p className="eyebrow">New feature</p>
            <h2 className="display mt-3 text-3xl text-foreground">
              Answers your AI tools can trust
            </h2>
            <p className="mt-3 text-[15px] text-muted-foreground">
              Connect Mapple via APIs/MCP so ChatGPT, Claude, Cursor, and agents work from the same
              verified company knowledge.
            </p>
            <Button asChild variant="glass" className="mt-5">
              <Link to="/features">See features</Link>
            </Button>
          </div>
          <div className="glass rounded-[32px] p-7">
            <p className="text-[15px] text-foreground">
              Open a matching passage and check its source before relying on an answer.
            </p>
            <p className="mt-3 text-[13px] text-muted-foreground">Source-based retrieval</p>
          </div>
          <Link to="/blog-post" className="glass block rounded-[32px] p-7 hover:bg-glass-strong">
            <p className="eyebrow">From the blog</p>
            <p className="mt-3 text-[20px] font-medium text-foreground">
              Why every company needs a brain
            </p>
            <p className="mt-2 text-[14px] text-muted-foreground">
              Scattered knowledge, trust, and AI-ready context — a practical take.
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
