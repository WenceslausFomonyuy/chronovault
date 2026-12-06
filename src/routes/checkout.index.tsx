import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { z } from "zod";
import { cart, useCart } from "@/lib/cart-store";
import { formatUsd } from "@/lib/format";
import { createReservation } from "@/lib/orders.functions";

export const Route = createFileRoute("/checkout/")({
  head: () => ({
    meta: [
      { title: "Checkout — Chronos & Co." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Checkout,
});

type Step = 0 | 1 | 2 | 3;
const STEPS = ["Contact", "Delivery", "Payment", "Review"] as const;

const ContactSchema = z.object({
  contact_email: z.string().trim().email("Enter a valid email"),
  contact_phone: z.string().trim().min(4, "Enter a valid phone"),
});
const AddressSchema = z.object({
  line1: z.string().trim().min(2, "Required"),
  line2: z.string().trim().optional().default(""),
  city: z.string().trim().min(1, "Required"),
  region: z.string().trim().min(1, "Required"),
  postal_code: z.string().trim().min(1, "Required"),
  country: z.string().trim().min(2, "Required"),
});
const PaymentSchema = z.object({
  confirmation_email: z.string().trim().email("Enter a valid email"),
});

function Checkout() {
  const items = useCart();
  const navigate = useNavigate();
  const submit = useServerFn(createReservation);

  const [step, setStep] = useState<Step>(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const [contact, setContact] = useState({ contact_email: "", contact_phone: "" });
  const [addr, setAddr] = useState({
    line1: "",
    line2: "",
    city: "",
    region: "",
    postal_code: "",
    country: "",
  });
  const [payment, setPayment] = useState({ confirmation_email: "" });
  const [terms, setTerms] = useState(false);

  const subtotal = items.reduce((s, i) => s + i.price_cents, 0);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <h1 className="mb-4 font-display text-3xl">Your selection is empty.</h1>
        <Link
          to="/collection"
          className="inline-block bg-foreground px-6 py-3 text-[11px] uppercase tracking-[0.2em] text-background"
        >
          Browse the Collection
        </Link>
      </div>
    );
  }

  const validate = (s: Step): boolean => {
    setErrors({});
    if (s === 0) {
      const r = ContactSchema.safeParse(contact);
      if (!r.success) {
        setErrors(fieldErrors(r.error));
        return false;
      }
    } else if (s === 1) {
      const r = AddressSchema.safeParse(addr);
      if (!r.success) {
        setErrors(fieldErrors(r.error));
        return false;
      }
    } else if (s === 2) {
      const r = PaymentSchema.safeParse(payment);
      if (!r.success) {
        setErrors(fieldErrors(r.error));
        return false;
      }
    }
    return true;
  };

  const next = () => {
    if (validate(step) && step < 3) setStep((step + 1) as Step);
  };
  const back = () => setStep(Math.max(0, step - 1) as Step);

  const onSubmit = async () => {
    if (!terms) {
      setServerError("Please accept the terms to continue.");
      return;
    }
    setServerError(null);
    setSubmitting(true);
    try {
      const res = await submit({
        data: {
          ...contact,
          ...payment,
          shipping: addr,
          items: items.map((i) => ({ id: i.id })),
          terms_accepted: true,
        },
      });
      cart.clear();
      navigate({ to: "/checkout/success", search: { order: res.orderId } });
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-16 px-6 py-24 lg:grid-cols-[1fr_360px]">
      <div>
        {/* Progress */}
        <div className="mb-4 font-mono text-[10px] uppercase tracking-[0.3em] text-accent">
          Step {String(step + 1).padStart(2, "0")} / 04 &middot; {STEPS[step]}
        </div>
        <div className="mb-16 flex gap-2">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 ${i <= step ? "bg-foreground" : "bg-border"}`}
            />
          ))}
        </div>

        {step === 0 && (
          <div className="animate-fade-up space-y-8">
            <h2 className="font-display text-4xl">Contact</h2>
            <Field
              label="Email"
              value={contact.contact_email}
              onChange={(v) => setContact({ ...contact, contact_email: v })}
              type="email"
              error={errors.contact_email}
              placeholder="you@example.com"
            />
            <Field
              label="Phone"
              value={contact.contact_phone}
              onChange={(v) => setContact({ ...contact, contact_phone: v })}
              error={errors.contact_phone}
              placeholder="+1 555 123 4567"
            />
          </div>
        )}

        {step === 1 && (
          <div className="animate-fade-up space-y-8">
            <h2 className="font-display text-4xl">Delivery</h2>
            <p className="text-sm text-muted-foreground">
              All pieces ship fully insured with signature required.
            </p>
            <Field
              label="Street address"
              value={addr.line1}
              onChange={(v) => setAddr({ ...addr, line1: v })}
              error={errors.line1}
            />
            <Field
              label="Apt / Suite (optional)"
              value={addr.line2}
              onChange={(v) => setAddr({ ...addr, line2: v })}
            />
            <div className="grid grid-cols-2 gap-8">
              <Field
                label="City"
                value={addr.city}
                onChange={(v) => setAddr({ ...addr, city: v })}
                error={errors.city}
              />
              <Field
                label="Region / State"
                value={addr.region}
                onChange={(v) => setAddr({ ...addr, region: v })}
                error={errors.region}
              />
              <Field
                label="Postal code"
                value={addr.postal_code}
                onChange={(v) => setAddr({ ...addr, postal_code: v })}
                error={errors.postal_code}
              />
              <Field
                label="Country"
                value={addr.country}
                onChange={(v) => setAddr({ ...addr, country: v })}
                error={errors.country}
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-fade-up">
            <h2 className="mb-8 font-display text-4xl">Payment Coordination</h2>
            <div className="mb-8 border border-border bg-stone-50 p-8">
              <label className="mb-4 block font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                Confirmation Email
              </label>
              <input
                type="email"
                value={payment.confirmation_email}
                onChange={(e) =>
                  setPayment({ confirmation_email: e.target.value })
                }
                placeholder="collector@archives.com"
                className="w-full border-b border-foreground bg-transparent py-3 text-xl outline-none placeholder:text-stone-400"
              />
              {errors.confirmation_email && (
                <p className="mt-2 text-xs text-destructive">
                  {errors.confirmation_email}
                </p>
              )}
              <p className="mt-8 text-sm leading-relaxed text-muted-foreground">
                Due to the high-value nature of our inventory, all transactions
                are finalised via secure wire transfer or private link.{" "}
                <span className="font-medium text-foreground">
                  Contact us to proceed with payment.
                </span>{" "}
                Our concierge will reach out within one business day with a
                formal invoice and secure payment instructions.
              </p>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-fade-up space-y-8">
            <h2 className="font-display text-4xl">Review</h2>
            <div className="space-y-6 border-t border-border pt-6">
              <ReviewRow label="Email" value={contact.contact_email} />
              <ReviewRow label="Phone" value={contact.contact_phone} />
              <ReviewRow
                label="Shipping to"
                value={`${addr.line1}${addr.line2 ? ", " + addr.line2 : ""}, ${addr.city}, ${addr.region} ${addr.postal_code}, ${addr.country}`}
              />
              <ReviewRow label="Confirmation email" value={payment.confirmation_email} />
            </div>
            <label className="flex cursor-pointer items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={terms}
                onChange={(e) => setTerms(e.target.checked)}
                className="mt-1 h-4 w-4 accent-foreground"
              />
              <span className="text-muted-foreground">
                I understand this submits a reservation request. A concierge
                will contact me within one business day to confirm availability
                and provide secure payment instructions. No card is charged at
                this step.
              </span>
            </label>
            {serverError && (
              <p className="text-sm text-destructive">{serverError}</p>
            )}
          </div>
        )}

        <div className="mt-16 flex items-center gap-6">
          {step === 3 ? (
            <button
              onClick={onSubmit}
              disabled={submitting}
              className="flex-1 bg-foreground py-5 text-[11px] font-medium uppercase tracking-[0.2em] text-background transition-colors hover:bg-accent disabled:opacity-50"
            >
              {submitting ? "Submitting…" : "Submit Reservation Request"}
            </button>
          ) : (
            <button
              onClick={next}
              className="flex-1 bg-foreground py-5 text-[11px] font-medium uppercase tracking-[0.2em] text-background transition-colors hover:bg-accent"
            >
              Continue
            </button>
          )}
          {step > 0 && (
            <button
              onClick={back}
              className="border-b border-foreground text-[10px] uppercase tracking-widest"
            >
              Go Back
            </button>
          )}
        </div>
      </div>

      {/* Summary */}
      <aside className="border border-border bg-stone-50 p-8">
        <div className="mb-6 font-mono text-[10px] uppercase tracking-[0.3em] text-accent">
          Order Summary
        </div>
        <ul className="space-y-4 border-b border-border pb-6">
          {items.map((i) => (
            <li key={i.id} className="flex justify-between gap-4 text-sm">
              <div>
                <div className="font-display text-lg">{i.model}</div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  {i.maker}
                </div>
              </div>
              <div className="shrink-0 tracking-tight">
                {formatUsd(i.price_cents)}
              </div>
            </li>
          ))}
        </ul>
        <div className="space-y-2 pt-6">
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
          <div className="mt-4 flex items-end justify-between border-t border-border pt-4">
            <span className="font-mono text-[10px] uppercase tracking-widest">
              Total
            </span>
            <span className="font-display text-2xl">{formatUsd(subtotal)}</span>
          </div>
        </div>
        <p className="mt-6 text-xs italic text-muted-foreground">
          Payment is coordinated privately with our concierge after your request
          is received. No card is charged online.
        </p>
      </aside>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  error,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  error?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="mb-3 block font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border-b border-foreground bg-transparent py-3 outline-none placeholder:text-stone-400"
      />
      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-8 border-b border-border pb-3">
      <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
      <span className="text-right text-sm">{value}</span>
    </div>
  );
}

function fieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path[issue.path.length - 1];
    if (typeof key === "string" && !out[key]) out[key] = issue.message;
  }
  return out;
}
