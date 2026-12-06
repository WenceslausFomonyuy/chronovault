import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { getWatch } from "@/lib/watches.functions";
import { formatUsd } from "@/lib/format";
import { resolveAssetUrl } from "@/lib/asset-url";
import { cart } from "@/lib/cart-store";
import { useState } from "react";

const watchQuery = (id: string) =>
  queryOptions({
    queryKey: ["watch", id],
    queryFn: () => getWatch({ data: { id } }),
  });

export const Route = createFileRoute("/watch/$id")({
  loader: async ({ context, params }) => {
    const watch = await context.queryClient.ensureQueryData(watchQuery(params.id));
    if (!watch) throw notFound();
    return watch;
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Not found — Chronos & Co." },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const title = `${loaderData.maker} ${loaderData.model} — Chronos & Co.`;
    const desc = loaderData.description.slice(0, 155);
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "product" },
      ],
    };
  },
  component: WatchDetail,
  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-md px-6 py-24 text-center">
      <h1 className="font-display text-3xl">Unable to load this piece</h1>
      <p className="mt-3 text-sm text-muted-foreground">{error.message}</p>
    </div>
  ),
  notFoundComponent: () => (
    <div className="mx-auto max-w-md px-6 py-24 text-center">
      <h1 className="font-display text-3xl">This piece is no longer available.</h1>
    </div>
  ),
});

function WatchDetail() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(watchQuery(id));
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);

  if (!data) return null;
  const w = data;

  const onAdd = () => {
    cart.add({
      id: w.id,
      maker: w.maker,
      model: w.model,
      reference: w.reference,
      price_cents: w.price_cents,
      image: w.images[0],
    });
    setAdded(true);
    setTimeout(() => navigate({ to: "/cart" }), 400);
  };

  return (
    <section className="border-t border-border py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-24 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="aspect-[4/5] w-full bg-stone-50 outline outline-1 -outline-offset-1 outline-black/5">
              <img
                src={resolveAssetUrl(w.images[0])}
                alt={`${w.maker} ${w.model}`}
                width={1000}
                height={1200}
                className="h-full w-full object-cover"
              />
            </div>
            {w.images.length > 1 && (
              <div className="grid grid-cols-2 gap-6">
                {w.images.slice(1, 3).map((src) => (
                  <div
                    key={src}
                    className="aspect-square bg-stone-50 outline outline-1 -outline-offset-1 outline-black/5"
                  >
                    <img
                      src={resolveAssetUrl(src)}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-12">
            <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.3em] text-accent">
              Certified Pre-Owned &middot; Ref. {w.reference}
            </div>
            <h1 className="mb-2 font-display text-5xl">{w.model}</h1>
            <div className="mb-6 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              {w.maker} &middot; {w.year}
            </div>
            <div className="mb-12 text-3xl font-light tracking-tight">
              {formatUsd(w.price_cents)}
            </div>

            <p className="mb-12 max-w-prose leading-relaxed text-muted-foreground">
              {w.description}
            </p>

            <div className="mb-12 space-y-4">
              {[
                ["Maker", w.maker],
                ["Year", String(w.year)],
                ["Material", w.material],
                ["Case", w.case_size ?? "—"],
                ["Movement", w.movement ?? "—"],
                ["Condition", w.condition],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex justify-between border-b border-border pb-3"
                >
                  <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    {label}
                  </span>
                  <span className="text-sm font-medium">{value}</span>
                </div>
              ))}
            </div>

            <button
              onClick={onAdd}
              disabled={w.sold || added}
              className="w-full bg-foreground py-5 text-[11px] font-medium uppercase tracking-[0.2em] text-background transition-colors hover:bg-accent disabled:opacity-50"
            >
              {w.sold ? "Sold" : added ? "Added — Opening Cart" : "Add to Collection"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
