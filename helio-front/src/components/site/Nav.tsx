import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { MappleMark } from "./Logo";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/helio-api";

const links = [
  { to: "/how-it-works", label: "How it works" },
  { to: "/brains", label: "Brains" },
  { to: "/sources", label: "Sources" },
  { to: "/trust", label: "Trust" },
  { to: "/pricing", label: "Pricing" },
] as const;

const HIDE_DELAY_MS = 5000;
const SCROLL_THRESHOLD = 8;

export function Nav() {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const lastY = useRef(0);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    lastY.current = window.scrollY;

    const clearHideTimer = () => {
      if (hideTimer.current) {
        clearTimeout(hideTimer.current);
        hideTimer.current = null;
      }
    };

    const scheduleHide = () => {
      clearHideTimer();
      hideTimer.current = setTimeout(() => {
        if (!open && window.scrollY > 0) setVisible(false);
      }, HIDE_DELAY_MS);
    };

    const show = () => {
      setVisible(true);
      scheduleHide();
    };

    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY.current;
      lastY.current = y;

      if (y <= 0) {
        setVisible(true);
        scheduleHide();
        return;
      }

      if (Math.abs(delta) < SCROLL_THRESHOLD) {
        scheduleHide();
        return;
      }

      if (delta > 0 && !open) {
        setVisible(false);
        clearHideTimer();
      } else if (delta < 0) {
        show();
      }
    };

    const onActivity = () => {
      if (window.scrollY <= 0) {
        setVisible(true);
        scheduleHide();
        return;
      }
      if (visible) scheduleHide();
    };

    scheduleHide();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("mousemove", onActivity, { passive: true });
    window.addEventListener("touchstart", onActivity, { passive: true });
    window.addEventListener("keydown", onActivity);

    return () => {
      clearHideTimer();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("mousemove", onActivity);
      window.removeEventListener("touchstart", onActivity);
      window.removeEventListener("keydown", onActivity);
    };
  }, [open, visible]);

  const navVisible = visible || open;

  return (
    <header
      className={`fixed inset-x-0 top-4 z-50 flex justify-center px-4 transition-all duration-300 ease-out ${
        navVisible ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-6 opacity-0"
      }`}
    >
      <nav className="glass-strong flex w-full max-w-3xl items-center justify-between rounded-full py-1.5 pl-4 pr-1.5">
        <Link to="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <MappleMark className="size-6" />
          <span className="display text-[17px] tracking-tight">Mapple</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.to}>
              <Link
                to={l.to}
                className="rounded-full px-3.5 py-2 text-[13px] text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "text-foreground bg-glass-strong" }}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1">
          <Button asChild variant="default" size="sm" className="hidden md:inline-flex">
            <Link to={session?.authenticated ? "/workspace" : "/signup"}>{session?.authenticated ? "Workspace" : "Start free"}</Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </nav>

      {open && (
        <div className="glass-strong absolute inset-x-4 top-16 rounded-3xl p-3 md:hidden animate-in fade-in slide-in-from-top-2">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className="block rounded-2xl px-4 py-3 text-[17px] text-foreground hover:bg-glass-strong"
            >
              {l.label}
            </Link>
          ))}
          <Button asChild className="mt-2 w-full" size="lg">
            <Link to={session?.authenticated ? "/workspace" : "/signup"} onClick={() => setOpen(false)}>
              {session?.authenticated ? "Workspace" : "Start free"}
            </Link>
          </Button>
        </div>
      )}
    </header>
  );
}
