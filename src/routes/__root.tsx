import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useNavigate,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode, type FormEvent } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { cart, useCart, useCartHydration } from "../lib/cart-store";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="max-w-md text-center">
        <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-accent">
          Error 404
        </div>
        <h1 className="mt-6 font-display text-6xl leading-none">Not found.</h1>
        <p className="mt-6 text-sm text-muted-foreground">
          The piece you're looking for is no longer in the archive.
        </p>
        <Link
          to="/"
          className="mt-10 inline-flex items-center justify-center bg-foreground px-8 py-4 text-[11px] font-medium uppercase tracking-[0.2em] text-background transition-colors hover:bg-accent"
        >
          Return home
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="max-w-md text-center">
        <h1 className="font-display text-3xl">Something went wrong.</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Please try again in a moment.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="bg-foreground px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em] text-background"
          >
            Try again
          </button>
          <Link
            to="/"
            className="border border-foreground px-6 py-3 text-[11px] font-medium uppercase tracking-[0.2em]"
          >
            Home
          </Link>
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
      { title: "Chronos & Co. — Pre-Owned Timepieces" },
      {
        name: "description",
        content:
          "A curated archive of authenticated pre-owned luxury watches. Every piece is inspected, serviced, and prepared for its next century.",
      },
      { name: "author", content: "Chronos & Co." },
      { property: "og:title", content: "Chronos & Co. — Pre-Owned Timepieces" },
      {
        property: "og:description",
        content:
          "A curated archive of authenticated pre-owned luxury watches. Every piece is inspected, serviced, and prepared for its next century.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Chronos & Co. — Pre-Owned Timepieces" },
      { name: "twitter:description", content: "A curated archive of authenticated pre-owned luxury watches. Every piece is inspected, serviced, and prepared for its next century." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/186b94d9-dd78-4b32-b806-358996db962b/id-preview-3e15b6fa--a2ed3c73-9e63-4403-95a6-04cd0446350a.lovable.app-1783962529511.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/186b94d9-dd78-4b32-b806-358996db962b/id-preview-3e15b6fa--a2ed3c73-9e63-4403-95a6-04cd0446350a.lovable.app-1783962529511.png" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;1,700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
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

const TOP_BRANDS = [
  "Rolex",
  "Omega",
  "Patek Philippe",
  "Audemars Piguet",
  "Cartier",
  "IWC",
  "Jaeger-LeCoultre",
  "Tudor",
  "Breitling",
  "Panerai",
];

const PRICE_BUCKETS: { label: string; min?: number; max?: number }[] = [
  { label: "Under $5,000", max: 5000 },
  { label: "$5,000 – $15,000", min: 5000, max: 15000 },
  { label: "$15,000 – $50,000", min: 15000, max: 50000 },
  { label: "$50,000+", min: 50000 },
];

const CATEGORIES = [
  "Vintage",
  "Chronograph",
  "Dive",
  "Dress",
  "GMT",
  "Limited Edition",
];

function SiteHeader() {
  const items = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    navigate({ to: "/collection", search: q ? { q } : {} });
  };

  return (
    <header
      className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md"
      onMouseLeave={() => setMenuOpen(false)}
    >
      {/* Top thin bar */}
      <div className="border-b border-border/60">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-6 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          <span>Geneva · London · New York</span>
          <span className="hidden sm:block">Insured worldwide shipping · 14-day return</span>
        </div>
      </div>

      {/* Main nav */}
      <div className="mx-auto grid h-20 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-6 px-6">
        {/* Left links */}
        <nav className="flex items-center gap-6 text-[11px] font-medium uppercase tracking-[0.2em]">
          <button
            onMouseEnter={() => setMenuOpen(true)}
            onClick={() => setMenuOpen((v) => !v)}
            className={`border-b-2 pb-1 transition-colors ${menuOpen ? "border-accent text-foreground" : "border-transparent hover:text-accent"}`}
            aria-expanded={menuOpen}
          >
            Buy
          </button>
          <Link
            to="/collection"
            onMouseEnter={() => setMenuOpen(false)}
            className="border-b-2 border-transparent pb-1 hover:text-accent"
          >
            Collection
          </Link>
          <a
            href="#sell"
            onMouseEnter={() => setMenuOpen(false)}
            className="hidden border-b-2 border-transparent pb-1 hover:text-accent md:inline"
          >
            Sell
          </a>
        </nav>

        {/* Center logo */}
        <Link
          to="/"
          onMouseEnter={() => setMenuOpen(false)}
          className="flex flex-col items-center leading-none"
        >
          <span className="font-display text-2xl font-bold italic tracking-tighter">
            Chronos &amp; Co.
          </span>
          <span className="mt-1 font-mono text-[8px] uppercase tracking-[0.35em] text-muted-foreground">
            The Pre-Owned Watch Specialist
          </span>
        </Link>

        {/* Right: search + cart */}
        <div className="flex items-center justify-end gap-5">
          <form
            onSubmit={onSearch}
            onMouseEnter={() => setMenuOpen(false)}
            className="hidden items-center border-b border-foreground/60 focus-within:border-accent md:flex"
          >
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search maker, model, ref…"
              aria-label="Search watches"
              className="w-56 bg-transparent px-1 py-2 text-sm placeholder:text-muted-foreground focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="px-2 py-2 text-muted-foreground transition-colors hover:text-accent"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </button>
          </form>
          <Link
            to="/cart"
            onMouseEnter={() => setMenuOpen(false)}
            className="relative flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] hover:text-accent"
            aria-label={`Cart, ${items.length} items`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 7h12l-1.2 11.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8L6 7Z" />
              <path d="M9 7V5a3 3 0 0 1 6 0v2" />
            </svg>
            <span className="hidden sm:inline">Cart</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground px-1.5 text-[10px] text-background">
              {items.length}
            </span>
          </Link>
        </div>
      </div>

      {/* Mega menu */}
      {menuOpen && (
        <div
          onMouseEnter={() => setMenuOpen(true)}
          className="absolute inset-x-0 top-full border-b border-border bg-background shadow-[0_20px_40px_-30px_rgba(0,0,0,0.25)]"
        >
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-10 md:grid-cols-4">
            <div>
              <div className="mb-5 font-mono text-[10px] uppercase tracking-[0.3em] text-accent">
                Top Brands
              </div>
              <ul className="space-y-2.5 text-sm">
                {TOP_BRANDS.map((b) => (
                  <li key={b}>
                    <Link
                      to="/collection"
                      search={{ maker: b }}
                      onClick={() => setMenuOpen(false)}
                      className="text-foreground/80 transition-colors hover:text-accent"
                    >
                      {b}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                to="/collection"
                onClick={() => setMenuOpen(false)}
                className="mt-6 inline-block bg-foreground px-5 py-3 text-[10px] font-medium uppercase tracking-[0.2em] text-background hover:bg-accent"
              >
                View all brands →
              </Link>
            </div>

            <div>
              <div className="mb-5 font-mono text-[10px] uppercase tracking-[0.3em] text-accent">
                By Price
              </div>
              <ul className="space-y-2.5 text-sm">
                {PRICE_BUCKETS.map((p) => (
                  <li key={p.label}>
                    <Link
                      to="/collection"
                      search={{
                        ...(p.min ? { min: p.min } : {}),
                        ...(p.max ? { max: p.max } : {}),
                      }}
                      onClick={() => setMenuOpen(false)}
                      className="text-foreground/80 transition-colors hover:text-accent"
                    >
                      {p.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="mb-5 font-mono text-[10px] uppercase tracking-[0.3em] text-accent">
                Categories
              </div>
              <ul className="space-y-2.5 text-sm">
                {CATEGORIES.map((c) => (
                  <li key={c}>
                    <Link
                      to="/collection"
                      search={{ q: c }}
                      onClick={() => setMenuOpen(false)}
                      className="text-foreground/80 transition-colors hover:text-accent"
                    >
                      {c} Watches
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="mb-5 font-mono text-[10px] uppercase tracking-[0.3em] text-accent">
                Popular
              </div>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/collection" onClick={() => setMenuOpen(false)} className="text-foreground/80 hover:text-accent">
                    New Arrivals
                  </Link>
                </li>
                <li>
                  <Link to="/collection" search={{ maker: "Rolex" }} onClick={() => setMenuOpen(false)} className="text-foreground/80 hover:text-accent">
                    Rolex Watches
                  </Link>
                </li>
                <li>
                  <Link to="/collection" onClick={() => setMenuOpen(false)} className="text-foreground/80 hover:text-accent">
                    All Watches
                  </Link>
                </li>
                <li className="pt-2 font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                  Authenticated · Serviced · Insured
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-border bg-stone-50 px-6 py-24">
      <div className="mx-auto flex max-w-7xl flex-col items-center text-center">
        <div className="mb-8 font-display text-4xl italic">Chronos &amp; Co.</div>
        <div className="font-mono text-[10px] uppercase tracking-[0.4em] text-muted-foreground">
          Geneva &bull; London &bull; New York
        </div>
        <p className="mt-8 max-w-md text-sm text-muted-foreground">
          Every timepiece is authenticated by our master watchmakers and shipped
          fully insured. By appointment only.
        </p>
        <div className="mt-12 font-mono text-[10px] uppercase tracking-widest text-muted-foreground/60">
          &copy; {new Date().getFullYear()} Archival Luxury Group
        </div>
      </div>
    </footer>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  useCartHydration();

  useEffect(() => {
    cart.hydrateFromStorage();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <SiteHeader />
      <main className="min-h-[70vh]">
        <Outlet />
      </main>
      <SiteFooter />
    </QueryClientProvider>
  );
}
