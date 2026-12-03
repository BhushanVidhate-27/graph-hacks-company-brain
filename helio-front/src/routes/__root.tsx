import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Search } from "lucide-react";

import appCss from "../styles.css?url";
import { Nav } from "@/components/site/Nav";
import { Footer } from "@/components/site/Footer";
import { Toaster } from "@/components/ui/sonner";
import { MappleMark } from "@/components/site/Logo";
import { RotatingBrain } from "@/components/site/RotatingBrain";
import { Analytics } from "@/components/site/Analytics";
import "@/founder.css";

function NotFoundComponent() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4">
      <div
        className="grid-lines pointer-events-none absolute inset-0 opacity-30"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 size-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-solar/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="glass relative max-w-lg rounded-3xl p-10 text-center">
        <Link to="/" className="mx-auto inline-flex items-center gap-2">
          <MappleMark className="size-7" />
          <span className="display text-xl tracking-tight text-foreground">Mapple</span>
        </Link>
        <p className="mt-6 text-[13px] font-medium text-solar">404 · Page not found</p>
        <h1 className="display mt-2 text-6xl text-silver-gradient sm:text-7xl">
          This memory doesn&apos;t exist.
        </h1>
        <p className="mx-auto mt-4 max-w-sm text-[15px] text-muted-foreground">
          The page you’re looking for may have moved, been renamed, or never existed. Try heading
          home, searching, or getting in touch.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/85"
          >
            Go home
          </Link>
          <Link
            to="/search"
            className="glass inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-foreground"
          >
            <Search className="size-4" /> Search
          </Link>
          <Link
            to="/contact"
            className="glass inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-medium text-foreground"
          >
            Contact us
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="glass max-w-md rounded-3xl p-10 text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/85"
          >
            Try again
          </button>
          <a
            href="/"
            className="glass inline-flex items-center justify-center rounded-full px-5 py-2 text-sm font-medium text-foreground"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Mapple — The Company Brain" },
      {
        name: "description",
        content:
          "Mapple is a centralized, intelligent company brain — shared knowledge your team and AI tools can trust, with answers traced to sources.",
      },
      { name: "author", content: "Mapple" },
      { name: "theme-color", content: "#000000" },
      { property: "og:title", content: "Mapple — The Company Brain" },
      {
        property: "og:description",
        content:
          "Shared, continuously updated company knowledge for your team and AI tools — grounded in sources.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap",
      },
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const [founder, setFounder] = useState(false);
  useEffect(() => {
    // The static SPA shell is prerendered at /. Read the committed browser URL
    // after hydration and navigation, rather than its prerendered route state.
    const sync = () => setFounder(window.location.pathname.replace(/\/$/, "") === "/founder");
    sync();
    return router.subscribe("onResolved", sync);
  }, [router]);

  return (
    <QueryClientProvider client={queryClient}>
      {!founder && <RotatingBrain />}
      {!founder && <Nav />}
      <main className="relative z-10 min-h-screen">
        <Outlet />
      </main>
      {!founder && (
        <div className="relative z-10">
          <Footer />
        </div>
      )}
      <Analytics />
      <Toaster theme="dark" position="bottom-center" />
    </QueryClientProvider>
  );
}
