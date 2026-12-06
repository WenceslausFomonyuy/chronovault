import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { listWatches } from "@/lib/watches.functions";
import { formatUsd } from "@/lib/format";
import { resolveAssetUrl } from "@/lib/asset-url";
import heroImage from "@/assets/hero-macro.jpg";

const watchesQuery = queryOptions({
  queryKey: ["watches"],
  queryFn: () => listWatches(),
});

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(watchesQuery),
  component: Index,
});

function Index() {
  const { data: watches } = useSuspenseQuery(watchesQuery);
  const featured = watches.filter((w) => w.featured).slice(0, 3);

  return (
    <div>
      {/* Hero */}
      <header className="mx-auto max-w-7xl px-6 pt-24 pb-12">
        <div className="grid items-end gap-12 lg:grid-cols-12">
          <div className="animate-fade-up lg:col-span-7">
            <img
              src={heroImage}
              alt="A vintage gold watch dial in dramatic light"
              width={1600}
              height={1200}
              className="aspect-[4/3] w-full object-cover outline outline-1 -outline-offset-1 outline-black/5"
            />
          </div>
          <div className="animate-fade-up pb-8 lg:col-span-5 [animation-delay:150ms]">
            <div className="mb-6 font-mono text-[10px] uppercase tracking-[0.3em] text-accent">
              Est. Geneva
            </div>
            <h1 className="mb-8 text-balance font-display text-6xl leading-[0.9] tracking-tighter lg:text-7xl">
              The Weight of <span className="italic">Heritage</span>.
            </h1>
            <p className="mb-8 max-w-md text-pretty leading-relaxed text-muted-foreground">
              A curated selection of pre-owned timepieces that define eras. Each
              piece is inspected, authenticated, and prepared for its next
              century.
            </p>
            <Link
              to="/collection"
              className="inline-block bg-foreground px-8 py-4 text-[11px] font-medium uppercase tracking-[0.2em] text-background transition-all hover:bg-accent"
            >
              Explore Collection
            </Link>
          </div>
        </div>
      </header>

      {/* Featured */}
      <section className="border-t border-border py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-16 flex items-end justify-between">
            <div>
              <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.3em] text-accent">
                The Archive
              </div>
              <h2 className="font-display text-4xl italic">Currently Featured</h2>
            </div>
            <Link
              to="/collection"
              className="border-b border-foreground pb-1 text-[10px] uppercase tracking-widest"
            >
              View all pieces
            </Link>
          </div>
          <div className="grid gap-x-8 gap-y-16 md:grid-cols-3">
            {featured.map((w) => (
              <Link
                key={w.id}
                to="/watch/$id"
                params={{ id: w.id }}
                className="group"
              >
                <div className="mb-6 aspect-[4/5] overflow-hidden bg-stone-50 outline outline-1 -outline-offset-1 outline-black/5">
                  <img
                    src={resolveAssetUrl(w.images[0])}
                    alt={`${w.maker} ${w.model}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="mb-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  {w.year} &middot; {w.maker}
                </div>
                <h3 className="mb-2 font-display text-xl">{w.model}</h3>
                <p className="text-sm text-muted-foreground">
                  {formatUsd(w.price_cents)}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="border-t border-border bg-stone-50 py-24">
        <div className="mx-auto grid max-w-7xl gap-16 px-6 lg:grid-cols-2">
          <div>
            <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.3em] text-accent">
              The House
            </div>
            <h2 className="mb-8 font-display text-5xl leading-tight">
              Provenance you can hold.
            </h2>
          </div>
          <div className="space-y-6 text-muted-foreground">
            <p>
              Every timepiece in the archive is authenticated by our master
              watchmakers in Geneva. We inspect the movement, verify the case
              and dial, and service each piece to a standard higher than the
              manufacture's own.
            </p>
            <p>
              We work quietly. Our clients are private collectors, established
              patrons, and those beginning their first considered acquisition.
              Discretion, insured shipping, and a right of return are extended
              to all.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
