import { createFileRoute, Link } from "@tanstack/react-router";
import { cart, useCart } from "@/lib/cart-store";
import { formatUsd } from "@/lib/format";
import { resolveAssetUrl } from "@/lib/asset-url";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Cart — Chronos & Co." },
      { name: "description", content: "Review your selected timepieces before checkout." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const items = useCart();
  const subtotal = items.reduce((s, i) => s + i.price_cents, 0);

  return (
    <div className="mx-auto max-w-5xl px-6 py-24">
      <div className="mb-16">
        <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.3em] text-accent">
          Step 01 of 04
        </div>
        <h1 className="font-display text-5xl italic">Your Selection</h1>
      </div>

      {items.length === 0 ? (
        <div className="border-t border-border py-24 text-center">
          <p className="mb-8 text-muted-foreground">Your selection is empty.</p>
          <Link
            to="/collection"
            className="inline-block bg-foreground px-8 py-4 text-[11px] font-medium uppercase tracking-[0.2em] text-background"
          >
            Browse the Collection
          </Link>
        </div>
      ) : (
        <>
          <div className="border-t border-border">
            {items.map((i) => (
              <div
                key={i.id}
                className="flex items-center gap-8 border-b border-border py-8"
              >
                <div className="h-32 w-24 shrink-0 bg-stone-50">
                  <img
                    src={resolveAssetUrl(i.image)}
                    alt={`${i.maker} ${i.model}`}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex-1">
                  <div className="mb-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    {i.maker} &middot; Ref. {i.reference}
                  </div>
                  <div className="font-display text-2xl">{i.model}</div>
                </div>
                <div className="text-lg tracking-tight">{formatUsd(i.price_cents)}</div>
                <button
                  onClick={() => cart.remove(i.id)}
                  className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground hover:text-foreground"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="mt-16 flex flex-col items-end gap-8">
            <div className="w-full max-w-sm space-y-4">
              <div className="flex justify-between text-sm">
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  Subtotal
                </span>
                <span>{formatUsd(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  Insured Shipping
                </span>
                <span>Included</span>
              </div>
              <div className="flex justify-between border-t border-border pt-4">
                <span className="font-mono text-[10px] uppercase tracking-widest">
                  Total
                </span>
                <span className="font-display text-2xl">{formatUsd(subtotal)}</span>
              </div>
            </div>
            <Link
              to="/checkout"
              className="w-full max-w-sm bg-foreground py-5 text-center text-[11px] font-medium uppercase tracking-[0.2em] text-background transition-colors hover:bg-accent"
            >
              Proceed to Checkout
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
