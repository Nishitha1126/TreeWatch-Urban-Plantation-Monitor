
DROP POLICY IF EXISTS locations_insert_authenticated ON public.locations;
DROP POLICY IF EXISTS locations_update_authenticated ON public.locations;

CREATE POLICY locations_insert_authenticated ON public.locations
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY locations_update_authenticated ON public.locations
  FOR UPDATE TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);
