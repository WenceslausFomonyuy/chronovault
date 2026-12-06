import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const AddressSchema = z.object({
  line1: z.string().trim().min(2).max(200),
  line2: z.string().trim().max(200).optional().default(""),
  city: z.string().trim().min(1).max(100),
  region: z.string().trim().min(1).max(100),
  postal_code: z.string().trim().min(1).max(20),
  country: z.string().trim().min(2).max(60),
});

const LineItemInputSchema = z.object({
  id: z.string().uuid(),
});

const CreateOrderSchema = z.object({
  contact_email: z.string().trim().email().max(255),
  contact_phone: z.string().trim().min(4).max(40),
  confirmation_email: z.string().trim().email().max(255),
  shipping: AddressSchema,
  items: z.array(LineItemInputSchema).min(1).max(20),
  terms_accepted: z.literal(true),
});

export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;

export const createReservation = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => CreateOrderSchema.parse(data))
  .handler(async ({ data }): Promise<{ orderId: string; total_cents: number }> => {
    // Load admin client inside handler — client.server.ts must NOT be imported at
    // module scope of a *.functions.ts file (it would ship to the browser bundle).
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    // Server-side price recomputation: never trust client-provided prices.
    const ids = data.items.map((i) => i.id);
    const { data: rows, error } = await supabaseAdmin
      .from("watches")
      .select("id, maker, model, reference, price_cents, sold")
      .in("id", ids);
    if (error) throw new Error(error.message);
    if (!rows || rows.length !== ids.length) {
      throw new Error("One or more selected pieces are no longer available.");
    }
    if (rows.some((r) => r.sold)) {
      throw new Error("One or more selected pieces have just been sold.");
    }

    const line_items = rows.map((r) => ({
      id: r.id,
      maker: r.maker,
      model: r.model,
      reference: r.reference,
      price_cents: r.price_cents,
    }));
    const subtotal_cents = line_items.reduce((s, r) => s + r.price_cents, 0);
    const shipping_cents = 0; // insured shipping included
    const total_cents = subtotal_cents + shipping_cents;

    const { data: inserted, error: insertError } = await supabaseAdmin
      .from("orders")
      .insert({
        status: "reservation_requested",
        contact_email: data.contact_email,
        contact_phone: data.contact_phone,
        confirmation_email: data.confirmation_email,
        shipping_address: data.shipping,
        line_items,
        subtotal_cents,
        shipping_cents,
        total_cents,
      })
      .select("id")
      .single();
    if (insertError) throw new Error(insertError.message);

    return { orderId: inserted.id, total_cents };
  });
