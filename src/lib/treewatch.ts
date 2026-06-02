import { supabase } from "@/integrations/supabase/client";

export type Tree = {
  tree_id: string;
  species: string;
  location_id: string;
  user_id: string;
  planting_date: string;
  status: "healthy" | "at_risk" | "dead";
};
export type Location = {
  location_id: string;
  area_name: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
};
export type User = {
  user_id: string;
  name: string;
  role: "admin" | "inspector" | "citizen";
  email: string;
  phone_number: string | null;
};
export type MaintenanceRecord = {
  id: string;
  tree_id: string;
  inspector_id: string;
  inspection_date: string;
  health_status: "healthy" | "at_risk" | "dead";
  height_cm: number | null;
  diameter_cm: number | null;
  notes: string | null;
};

export async function fetchTrees() {
  const { data, error } = await supabase
    .from("trees")
    .select("*, locations(area_name), users(name)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function fetchLocations(): Promise<Location[]> {
  const { data, error } = await supabase.from("locations").select("*").order("area_name");
  if (error) throw error;
  return (data ?? []) as Location[];
}

export async function fetchUsers(): Promise<User[]> {
  const { data, error } = await supabase.from("users").select("*").order("name");
  if (error) throw error;
  return (data ?? []) as User[];
}

export async function fetchMaintenance(): Promise<MaintenanceRecord[]> {
  const { data, error } = await supabase
    .from("maintenance_records")
    .select("*")
    .order("inspection_date", { ascending: false });
  if (error) throw error;
  return (data ?? []) as MaintenanceRecord[];
}

export async function fetchIssues() {
  const { data, error } = await supabase
    .from("issues")
    .select("*, trees(species, locations(area_name))")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function fetchAdoptions() {
  const { data, error } = await supabase
    .from("adoptions")
    .select("*, trees(species, locations(area_name)), users(name)")
    .order("adopted_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

// Rough sequestration estimate: 22kg CO2/year per mature tree, scaled by age.
export function estimateCarbonKg(planting_date: string) {
  const years = Math.max(0.25, (Date.now() - new Date(planting_date).getTime()) / (365.25 * 86400000));
  return Math.round(Math.min(years, 25) * 22);
}
