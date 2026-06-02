
-- USERS: remove public access entirely (PII). Authenticated users may read/update their own row only.
DROP POLICY IF EXISTS public_insert_users ON public.users;
DROP POLICY IF EXISTS public_read_users ON public.users;
DROP POLICY IF EXISTS public_update_users ON public.users;

CREATE POLICY users_select_own ON public.users
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY users_insert_self ON public.users
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY users_update_own ON public.users
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id AND role = (SELECT role FROM public.users WHERE user_id = auth.uid()));

-- LOCATIONS: keep public read; writes require authentication.
DROP POLICY IF EXISTS public_insert_locations ON public.locations;
DROP POLICY IF EXISTS public_update_locations ON public.locations;

CREATE POLICY locations_insert_authenticated ON public.locations
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY locations_update_authenticated ON public.locations
  FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

-- TREES: keep public read; writes require auth, ownership enforced.
DROP POLICY IF EXISTS public_insert_trees ON public.trees;
DROP POLICY IF EXISTS public_update_trees ON public.trees;

CREATE POLICY trees_insert_own ON public.trees
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY trees_update_own ON public.trees
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- MAINTENANCE RECORDS: keep public read; writes require auth, inspector ownership enforced.
DROP POLICY IF EXISTS public_insert_maintenance_records ON public.maintenance_records;
DROP POLICY IF EXISTS public_update_maintenance_records ON public.maintenance_records;

CREATE POLICY maintenance_insert_own ON public.maintenance_records
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = inspector_id);

CREATE POLICY maintenance_update_own ON public.maintenance_records
  FOR UPDATE TO authenticated
  USING (auth.uid() = inspector_id)
  WITH CHECK (auth.uid() = inspector_id);

-- TREE PHOTOS: keep public read; writes require auth, uploader ownership enforced.
DROP POLICY IF EXISTS public_insert_tree_photos ON public.tree_photos;
DROP POLICY IF EXISTS public_update_tree_photos ON public.tree_photos;

CREATE POLICY tree_photos_insert_own ON public.tree_photos
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = uploader_id);

CREATE POLICY tree_photos_update_own ON public.tree_photos
  FOR UPDATE TO authenticated
  USING (auth.uid() = uploader_id)
  WITH CHECK (auth.uid() = uploader_id);

-- ADOPTIONS: keep public read; adopter ownership enforced on writes.
DROP POLICY IF EXISTS public_insert_adoptions ON public.adoptions;
DROP POLICY IF EXISTS public_update_adoptions ON public.adoptions;

CREATE POLICY adoptions_insert_own ON public.adoptions
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = adopter_id);

CREATE POLICY adoptions_update_own ON public.adoptions
  FOR UPDATE TO authenticated
  USING (auth.uid() = adopter_id)
  WITH CHECK (auth.uid() = adopter_id);

-- ISSUES: keep public read; reporter ownership enforced on insert; updates limited to reporter.
DROP POLICY IF EXISTS public_insert_issues ON public.issues;
DROP POLICY IF EXISTS public_update_issues ON public.issues;

CREATE POLICY issues_insert_own ON public.issues
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY issues_update_own ON public.issues
  FOR UPDATE TO authenticated
  USING (auth.uid() = reporter_id)
  WITH CHECK (auth.uid() = reporter_id);
