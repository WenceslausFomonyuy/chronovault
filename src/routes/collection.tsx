import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useMemo } from "react";
import { z } from "zod";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { listWatches } from "@/lib/watches.functions";
import { formatUsd } from "@/lib/format";
import { resolveAssetUrl } from "@/lib/asset-url";

const watchesQuery = queryOptions({
  queryKey: ["watches"],
  queryFn: () => listWatches(),
});

const searchSchema = z.object({
  q: fallback(z.string(), "").default(""),
  maker: fallback(z.string(), "").default(""),
  min: fallback(z.number(), 0).default(0),
  max: fallback(z.number(), 0).default(0),
  sort: fallback(z.string(), "featured").default("featured"),
});

export const Route = createFileRoute("/collection")({
  validateSearch: zodValidator(searchSchema),
  head: () => ({
    meta: [
      { title: "Curated Collection — Chronos & Co." },
      {
        name: "description",
        content:
          "The full current inventory of authenticated pre-owned luxury watches, curated by Chronos & Co.",
      },
      { property: "og:title", content: "Curated Collection — Chronos & Co." },
      {
        property: "og:description",
        content: "Authenticated pre-owned timepieces, ready for their next century.",
      },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(watchesQuery),
  component: Collection,
});

function Collection() {
  const { data: watches } = useSuspenseQuery(watchesQuery);
  const { q, maker, min, max, sort } = Route.useSearch();
  const navigate = useNavigate({ from: "/collection" });

  const makers = useMemo(
    () => Array.from(new Set(watches.map((w) => w.maker))).sort(),
    [watches],
  );

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    let list = watches.filter((w) => {
      if (maker && w.maker !== maker) return false;
      const usd = w.price_cents / 100;
      if (min && usd < min) return false;
      if (max && usd > max) return false;
      if (term) {
        const hay = `${w.maker} ${w.model} ${w.reference} ${w.material} ${w.description}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price_cents - b.price_cents);
    else if (sort === "price-desc") list = [...list].sort((a, b) => b.price_cents - a.price_cents);
    else if (sort === "year-desc") list = [...list].sort((a, b) => b.year - a.year);
    return list;
  }, [watches, q, maker, min, max, sort]);

  const activeFilters = [
    q && { label: `“${q}”`, key: "q" as const },
    maker && { label: maker, key: "maker" as const },
    min && { label: `≥ $${min.toLocaleString()}`, key: "min" as const },
    max && { label: `≤ $${max.toLocaleString()}`, key: "max" as const },
  ].filter(Boolean) as { label: string; key: "q" | "maker" | "min" | "max" }[];

  const clearFilter = (key: "q" | "maker" | "min" | "max") =>
    navigate({ search: (prev: any) => ({ ...prev, [key]: key === "q" || key === "maker" ? "" : 0 }) });

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <div className="mb-10">
        <div className="mb-3 font-mono text-[10px] uppercase tracking-[0.3em] text-accent">
          The Archive
        </div>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h1 className="font-display text-5xl italic leading-none">Collection</h1>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
          </p>
        </div>
      </div>

      {/* Filter bar */}
      <div className="mb-8 grid gap-4 border-y border-border py-4 md:grid-cols-[1fr_auto_auto]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em]">
          <span className="text-muted-foreground">Maker</span>
          <button
            onClick={() => navigate({ search: (p: any) => ({ ...p, maker: "" }) })}
            className={`transition-colors ${!maker ? "border-b border-foreground pb-0.5" : "text-muted-foreground hover:text-foreground"}`}
          >
            All
          </button>
          {makers.map((m) => (
            <button
              key={m}
              onClick={() => navigate({ search: (p: any) => ({ ...p, maker: m }) })}
              className={`transition-colors ${maker === m ? "border-b border-foreground pb-0.5" : "text-muted-foreground hover:text-foreground"}`}
            >
              {m}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Sort
          <select
            value={sort}
            onChange={(e) => navigate({ search: (p: any) => ({ ...p, sort: e.target.value }) })}
            className="border border-border bg-transparent px-2 py-1.5 text-foreground focus:border-accent focus:outline-none"
          >
            <option value="featured">Featured</option>
            <option value="price-desc">Price · High to Low</option>
            <option value="price-asc">Price · Low to High</option>
            <option value="year-desc">Year · Newest</option>
          </select>
        </label>
      </div>

      {activeFilters.length > 0 && (
        <div className="mb-8 flex flex-wrap items-center gap-2 text-[11px]">
          <span className="font-mono uppercase tracking-[0.2em] text-muted-foreground">Filters:</span>
          {activeFilters.map((f) => (
            <button
              key={f.key}
              onClick={() => clearFilter(f.key)}
              className="group flex items-center gap-2 border border-border bg-stone-50 px-3 py-1.5 hover:border-accent"
            >
              {f.label}
              <span className="text-muted-foreground group-hover:text-accent">×</span>
            </button>
          ))}
          <button
            onClick={() => navigate({ search: {} })}
            className="ml-2 font-mono text-[10px] uppercase tracking-[0.2em] text-accent underline underline-offset-4"
          >
            Clear all
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="border border-dashed border-border py-24 text-center">
          <p className="font-display text-2xl italic">No pieces match your search.</p>
          <button
            onClick={() => navigate({ search: {} })}
            className="mt-6 border-b border-foreground pb-1 font-mono text-[10px] uppercase tracking-[0.2em]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((w) => (
            <Link key={w.id} to="/watch/$id" params={{ id: w.id }} className="group">
              <div className="mb-5 aspect-[4/5] overflow-hidden bg-stone-50 outline outline-1 -outline-offset-1 outline-black/5">
                <img
                  src={resolveAssetUrl(w.images[0])}
                  alt={`${w.maker} ${w.model}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                {w.year} · {w.reference}
              </div>
              <h3 className="font-display text-lg leading-tight">{w.maker}</h3>
              <div className="mb-2 text-sm text-foreground/80">{w.model}</div>
              <p className="text-sm font-medium">{formatUsd(w.price_cents)}</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
