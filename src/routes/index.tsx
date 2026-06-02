import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { TreePine, HeartPulse, Leaf, AlertTriangle, ArrowRight } from "lucide-react";
import { fetchTrees, fetchMaintenance, fetchIssues, estimateCarbonKg } from "@/lib/treewatch";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

function Stat({
  label, value, sub, icon: Icon, tone,
}: { label: string; value: string; sub?: string; icon: React.ElementType; tone: "primary" | "leaf" | "sunset" | "sky" }) {
  const toneMap = {
    primary: "bg-primary/10 text-primary",
    leaf: "bg-[var(--leaf)]/15 text-[color:var(--leaf)]",
    sunset: "bg-[var(--sunset)]/15 text-[color:var(--sunset)]",
    sky: "bg-[var(--sky)]/30 text-[color:var(--earth)]",
  } as const;
  return (
    <div className="rounded-2xl border border-border/60 bg-card p-4 shadow-card">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
          <div className="mt-1 text-2xl font-semibold">{value}</div>
          {sub && <div className="mt-0.5 text-xs text-muted-foreground">{sub}</div>}
        </div>
        <div className={`grid h-10 w-10 place-items-center rounded-xl ${toneMap[tone]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

function Dashboard() {
  const trees = useQuery({ queryKey: ["trees"], queryFn: fetchTrees });
  const records = useQuery({ queryKey: ["maintenance"], queryFn: fetchMaintenance });
  const issues = useQuery({ queryKey: ["issues"], queryFn: fetchIssues });

  const total = trees.data?.length ?? 0;
  const healthy = trees.data?.filter((t: any) => t.status === "healthy").length ?? 0;
  const atRisk = trees.data?.filter((t: any) => t.status === "at_risk").length ?? 0;
  const dead = trees.data?.filter((t: any) => t.status === "dead").length ?? 0;
  const survival = total ? Math.round(((total - dead) / total) * 100) : 0;
  const carbon = (trees.data ?? []).reduce((s: number, t: any) => s + estimateCarbonKg(t.planting_date), 0);

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-3xl bg-gradient-hero p-6 text-primary-foreground shadow-soft md:p-8">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur">
            <Leaf className="h-3.5 w-3.5" /> Live canopy
          </div>
          <h1 className="mt-3 text-3xl font-semibold md:text-4xl">Grow a greener city, one tree at a time.</h1>
          <p className="mt-2 text-sm text-primary-foreground/85 md:text-base">
            Monitor plantation drives, track health and growth, and rally the community around urban canopy goals.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link to="/trees" className="inline-flex items-center gap-1.5 rounded-xl bg-background px-4 py-2 text-sm font-medium text-foreground shadow-soft transition hover:translate-y-[-1px]">
              Register a tree <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/map" className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-4 py-2 text-sm font-medium backdrop-blur hover:bg-white/20">
              Open map
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Total trees" value={String(total)} icon={TreePine} tone="primary" sub={`${healthy} healthy`} />
        <Stat label="Survival rate" value={`${survival}%`} icon={HeartPulse} tone="leaf" sub={`${dead} lost`} />
        <Stat label="At risk" value={String(atRisk)} icon={AlertTriangle} tone="sunset" sub="Needs inspection" />
        <Stat label="CO₂ captured" value={`${(carbon / 1000).toFixed(1)} t`} icon={Leaf} tone="sky" sub="Estimated, lifetime" />
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Recent inspections</h2>
            <Link to="/reports" className="text-xs font-medium text-primary hover:underline">View reports</Link>
          </div>
          <ul className="mt-3 divide-y divide-border/60">
            {(records.data ?? []).slice(0, 6).map((r) => (
              <li key={r.id} className="flex items-center justify-between py-2.5 text-sm">
                <div>
                  <div className="font-medium">Inspection · {new Date(r.inspection_date).toLocaleDateString()}</div>
                  <div className="text-xs text-muted-foreground">
                    {r.height_cm ? `${Math.round(Number(r.height_cm))} cm` : "—"} · {r.notes ?? "No notes"}
                  </div>
                </div>
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${r.health_status === "healthy" ? "bg-[var(--leaf)]/20 text-[color:var(--primary)]" : r.health_status === "at_risk" ? "bg-[var(--sunset)]/20 text-[color:var(--sunset)]" : "bg-destructive/15 text-destructive"}`}>
                  {r.health_status.replace("_", " ")}
                </span>
              </li>
            ))}
            {records.data?.length === 0 && <li className="py-6 text-center text-sm text-muted-foreground">No inspections yet.</li>}
          </ul>
        </div>

        <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Open issues</h2>
            <Link to="/community" className="text-xs font-medium text-primary hover:underline">Community</Link>
          </div>
          <ul className="mt-3 space-y-2.5">
            {(issues.data ?? []).slice(0, 6).map((i: any) => (
              <li key={i.id} className="rounded-xl bg-muted/60 p-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{i.trees?.species ?? "Tree"} · {i.trees?.locations?.area_name ?? ""}</span>
                  <span className="text-[11px] uppercase text-muted-foreground">{i.status}</span>
                </div>
                <p className="mt-1 text-muted-foreground">{i.description}</p>
              </li>
            ))}
            {(!issues.data || issues.data.length === 0) && (
              <li className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                Nothing reported. The canopy is calm. 🌿
              </li>
            )}
          </ul>
        </div>
      </section>
    </div>
  );
}
