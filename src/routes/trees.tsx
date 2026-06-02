import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, TreePine, Ruler, Activity, X, LogIn } from "lucide-react";
import { fetchTrees, fetchLocations, fetchUsers, estimateCarbonKg } from "@/lib/treewatch";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/trees")({
  component: TreesPage,
  head: () => ({ meta: [{ title: "Trees — TreeWatch" }] }),
});

const SPECIES = ["Neem", "Peepal", "Banyan", "Gulmohar", "Ashoka", "Mango", "Jamun", "Tamarind"];

function TreesPage() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [recOpen, setRecOpen] = useState<string | null>(null);

  const trees = useQuery({ queryKey: ["trees"], queryFn: fetchTrees });
  const locations = useQuery({ queryKey: ["locations"], queryFn: fetchLocations });
  const users = useQuery({ queryKey: ["users"], queryFn: fetchUsers });

  const addTree = useMutation({
    mutationFn: async (vals: { species: string; location_id: string; planting_date: string }) => {
      if (!user) throw new Error("Sign in required");
      const { error } = await supabase.from("trees").insert({ ...vals, user_id: user.id });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["trees"] });
      toast.success("Tree registered");
      setOpen(false);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const addRecord = useMutation({
    mutationFn: async (vals: { tree_id: string; health_status: string; height_cm: number; diameter_cm: number; notes: string }) => {
      if (!user) throw new Error("Sign in required");
      const { error: e1 } = await supabase.from("maintenance_records").insert({ ...vals, inspector_id: user.id, inspection_date: new Date().toISOString().slice(0, 10) });
      if (e1) throw e1;
      const { error: e2 } = await supabase.from("trees").update({ status: vals.health_status }).eq("tree_id", vals.tree_id);
      if (e2) throw e2;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["trees"] });
      qc.invalidateQueries({ queryKey: ["maintenance"] });
      toast.success("Growth recorded");
      setRecOpen(null);
    },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Trees</h1>
          <p className="text-sm text-muted-foreground">{trees.data?.length ?? 0} registered across the city</p>
        </div>
        {user ? (
          <button onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-soft hover:opacity-95">
            <Plus className="h-4 w-4" /> Register tree
          </button>
        ) : (
          <Link to="/login" className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground shadow-soft hover:opacity-95">
            <LogIn className="h-4 w-4" /> Sign in to register
          </Link>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {(trees.data ?? []).map((t: any) => (
          <div key={t.tree_id} className="group rounded-2xl border border-border/60 bg-card p-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-soft">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--leaf)]/15 text-[color:var(--primary)]">
                  <TreePine className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-semibold">{t.species}</div>
                  <div className="text-xs text-muted-foreground">{t.locations?.area_name}</div>
                </div>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${t.status === "healthy" ? "bg-[var(--leaf)]/20 text-[color:var(--primary)]" : t.status === "at_risk" ? "bg-[var(--sunset)]/20 text-[color:var(--sunset)]" : "bg-destructive/15 text-destructive"}`}>
                {t.status.replace("_", " ")}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-lg bg-muted/60 p-2">
                <div className="text-muted-foreground">Planted</div>
                <div className="font-medium">{new Date(t.planting_date).toLocaleDateString()}</div>
              </div>
              <div className="rounded-lg bg-muted/60 p-2">
                <div className="text-muted-foreground">By</div>
                <div className="truncate font-medium">{t.users?.name ?? "—"}</div>
              </div>
              <div className="rounded-lg bg-muted/60 p-2">
                <div className="text-muted-foreground">CO₂</div>
                <div className="font-medium">{estimateCarbonKg(t.planting_date)} kg</div>
              </div>
            </div>
            <button onClick={() => setRecOpen(t.tree_id)} className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-border/70 bg-background px-3 py-2 text-xs font-medium text-foreground transition hover:bg-accent">
              <Ruler className="h-3.5 w-3.5" /> Record growth
            </button>
          </div>
        ))}
      </div>

      {open && (
        <Modal title="Register a new tree" onClose={() => setOpen(false)}>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              addTree.mutate({
                species: String(f.get("species")),
                location_id: String(f.get("location_id")),
                planting_date: String(f.get("planting_date")),
              });
            }}
          >
            <Field label="Species">
              <select name="species" required className="input">
                {SPECIES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Location">
              <select name="location_id" required className="input">
                {locations.data?.map((l) => <option key={l.location_id} value={l.location_id}>{l.area_name}</option>)}
              </select>
            </Field>
            <div className="rounded-lg bg-muted/60 p-2 text-xs text-muted-foreground">
              Registered as <span className="font-medium text-foreground">{user?.email ?? "(signed-in user)"}</span>
            </div>
            <Field label="Planting date">
              <input type="date" name="planting_date" required defaultValue={new Date().toISOString().slice(0, 10)} className="input" />
            </Field>
            <button className="btn-primary w-full">{addTree.isPending ? "Saving…" : "Register tree"}</button>
          </form>
        </Modal>
      )}

      {recOpen && (
        <Modal title="Record growth & health" onClose={() => setRecOpen(null)}>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              addRecord.mutate({
                tree_id: recOpen,
                health_status: String(f.get("health_status")),
                height_cm: Number(f.get("height_cm")),
                diameter_cm: Number(f.get("diameter_cm")),
                notes: String(f.get("notes") ?? ""),
              });
            }}
          >
            <div className="rounded-lg bg-muted/60 p-2 text-xs text-muted-foreground">
              Inspecting as <span className="font-medium text-foreground">{user?.email ?? "(signed-in user)"}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Height (cm)"><input name="height_cm" type="number" min={0} required className="input" /></Field>
              <Field label="Diameter (cm)"><input name="diameter_cm" type="number" min={0} step="0.1" required className="input" /></Field>
            </div>
            <Field label="Health status">
              <select name="health_status" required className="input">
                <option value="healthy">Healthy</option>
                <option value="at_risk">At risk</option>
                <option value="dead">Dead</option>
              </select>
            </Field>
            <Field label="Notes"><textarea name="notes" rows={3} className="input" placeholder="Observations" /></Field>
            <button className="btn-primary w-full"><Activity className="mr-1 inline h-4 w-4" />{addRecord.isPending ? "Saving…" : "Save record"}</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="mb-1 text-xs font-medium text-muted-foreground">{label}</div>
      {children}
      <style>{`
        .input{width:100%;border:1px solid var(--color-border);background:var(--color-background);border-radius:.625rem;padding:.55rem .7rem;font-size:.875rem;outline:none}
        .input:focus{border-color:var(--color-primary);box-shadow:0 0 0 3px color-mix(in oklab, var(--color-primary) 20%, transparent)}
        .btn-primary{background:var(--color-primary);color:var(--color-primary-foreground);font-weight:600;font-size:.875rem;padding:.65rem 1rem;border-radius:.75rem}
        .btn-primary:hover{opacity:.95}
      `}</style>
    </label>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 p-0 backdrop-blur-sm md:items-center md:p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-t-3xl bg-card p-5 shadow-soft md:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold">{title}</h3>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"><X className="h-4 w-4" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
