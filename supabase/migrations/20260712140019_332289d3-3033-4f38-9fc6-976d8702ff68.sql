
CREATE TABLE public.watches (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  maker TEXT NOT NULL,
  model TEXT NOT NULL,
  reference TEXT NOT NULL,
  year INTEGER NOT NULL,
  material TEXT NOT NULL,
  case_size TEXT,
  movement TEXT,
  condition TEXT NOT NULL DEFAULT 'Excellent',
  price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
  description TEXT NOT NULL,
  images TEXT[] NOT NULL DEFAULT '{}',
  sold BOOLEAN NOT NULL DEFAULT false,
  featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.watches TO anon;
GRANT SELECT ON public.watches TO authenticated;
GRANT ALL ON public.watches TO service_role;

ALTER TABLE public.watches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Watches are publicly viewable"
  ON public.watches FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE TABLE public.orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  stripe_payment_intent_id TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending',
  contact_email TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  confirmation_email TEXT NOT NULL,
  shipping_address JSONB NOT NULL,
  line_items JSONB NOT NULL,
  subtotal_cents INTEGER NOT NULL,
  shipping_cents INTEGER NOT NULL DEFAULT 0,
  total_cents INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- No anon/authenticated grants: orders are written and read via server code with service_role only.
GRANT ALL ON public.orders TO service_role;

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Explicit deny policy so RLS blocks any Data API access even if grants were widened.
CREATE POLICY "Orders are not publicly readable"
  ON public.orders FOR SELECT
  TO anon, authenticated
  USING (false);

CREATE INDEX orders_payment_intent_idx ON public.orders (stripe_payment_intent_id);
