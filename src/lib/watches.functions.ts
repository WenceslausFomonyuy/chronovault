import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";

function publicClient() {
  return createClient<Database>(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: {
        storage: undefined,
        persistSession: false,
        autoRefreshToken: false,
      },
    },
  );
}

export type Watch = {
  id: string;
  maker: string;
  model: string;
  reference: string;
  year: number;
  material: string;
  case_size: string | null;
  movement: string | null;
  condition: string;
  price_cents: number;
  description: string;
  images: string[];
  sold: boolean;
  featured: boolean;
};

export const listWatches = createServerFn({ method: "GET" }).handler(
  async (): Promise<Watch[]> => {
    const supabase = publicClient();
    const { data, error } = await supabase
      .from("watches")
      .select(
        "id, maker, model, reference, year, material, case_size, movement, condition, price_cents, description, images, sold, featured",
      )
      .order("featured", { ascending: false })
      .order("price_cents", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as Watch[];
  },
);

export const getWatch = createServerFn({ method: "GET" })
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data }): Promise<Watch | null> => {
    const supabase = publicClient();
    const { data: row, error } = await supabase
      .from("watches")
      .select(
        "id, maker, model, reference, year, material, case_size, movement, condition, price_cents, description, images, sold, featured",
      )
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (row as Watch) ?? null;
  });
