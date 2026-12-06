import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

const SearchSchema = z.object({ order: z.string().uuid().optional().catch(undefined) });

export const Route = createFileRoute("/checkout/success")({
  validateSearch: (search) => SearchSchema.parse(search),
  head: () => ({
    meta: [
      { title: "Request Received — Chronos & Co." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Success,
});

function Success() {
  const { order } = Route.useSearch();
  return (
    <div className="mx-auto max-w-2xl px-6 py-32 text-center">
      <div className="mb-6 font-mono text-[10px] uppercase tracking-[0.3em] text-accent">
        Reservation Received
      </div>
      <h1 className="mb-8 font-display text-5xl italic leading-tight">
        Thank you.
      </h1>
      <p className="mb-12 text-lg leading-relaxed text-muted-foreground">
        Your request has been logged with our concierge. We will contact you
        within one business day at the email address you provided to confirm
        availability and share secure payment instructions.
      </p>
      {order && (
        <div className="mb-12 inline-block border border-border bg-stone-50 px-8 py-4">
          <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
            Reference
          </div>
          <div className="mt-1 font-mono text-sm">{order.slice(0, 8).toUpperCase()}</div>
        </div>
      )}
      <div>
        <Link
          to="/"
          className="inline-block border-b border-foreground pb-1 text-[10px] uppercase tracking-widest"
        >
          Return home
        </Link>
      </div>
    </div>
  );
}
