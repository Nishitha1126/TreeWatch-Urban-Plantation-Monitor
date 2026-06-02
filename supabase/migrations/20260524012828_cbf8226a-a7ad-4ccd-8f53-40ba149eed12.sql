
-- USERS (entity; not tied to auth for v1 demo)
CREATE TABLE public.users (
  user_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'citizen' CHECK (role IN ('admin','inspector','citizen')),
  email TEXT NOT NULL UNIQUE,
  phone_number TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.locations (
  location_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  area_name TEXT NOT NULL,
  address TEXT NOT NULL,
  latitude NUMERIC(9,6),
  longitude NUMERIC(9,6),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.trees (
  tree_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  species TEXT NOT NULL,
  location_id UUID NOT NULL REFERENCES public.locations(location_id) ON DELETE RESTRICT,
  user_id UUID NOT NULL REFERENCES public.users(user_id) ON DELETE RESTRICT,
  planting_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'healthy' CHECK (status IN ('healthy','at_risk','dead')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON public.trees(location_id);
CREATE INDEX ON public.trees(user_id);

CREATE TABLE public.maintenance_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tree_id UUID NOT NULL REFERENCES public.trees(tree_id) ON DELETE CASCADE,
  inspector_id UUID NOT NULL REFERENCES public.users(user_id) ON DELETE RESTRICT,
  inspection_date DATE NOT NULL DEFAULT CURRENT_DATE,
  health_status TEXT NOT NULL DEFAULT 'healthy' CHECK (health_status IN ('healthy','at_risk','dead')),
  height_cm NUMERIC(8,2),
  diameter_cm NUMERIC(8,2),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX ON public.maintenance_records(tree_id);

CREATE TABLE public.tree_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tree_id UUID NOT NULL REFERENCES public.trees(tree_id) ON DELETE CASCADE,
  uploader_id UUID REFERENCES public.users(user_id) ON DELETE SET NULL,
  photo_url TEXT NOT NULL,
  caption TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.adoptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tree_id UUID NOT NULL REFERENCES public.trees(tree_id) ON DELETE CASCADE,
  adopter_id UUID NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
  adopted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(tree_id, adopter_id)
);

CREATE TABLE public.issues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tree_id UUID NOT NULL REFERENCES public.trees(tree_id) ON DELETE CASCADE,
  reporter_id UUID REFERENCES public.users(user_id) ON DELETE SET NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_progress','resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS: open for demo
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maintenance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tree_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.adoptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.issues ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['users','locations','trees','maintenance_records','tree_photos','adoptions','issues']
  LOOP
    EXECUTE format('CREATE POLICY "public_read_%s" ON public.%I FOR SELECT USING (true);', t, t);
    EXECUTE format('CREATE POLICY "public_insert_%s" ON public.%I FOR INSERT WITH CHECK (true);', t, t);
    EXECUTE format('CREATE POLICY "public_update_%s" ON public.%I FOR UPDATE USING (true);', t, t);
  END LOOP;
END$$;
