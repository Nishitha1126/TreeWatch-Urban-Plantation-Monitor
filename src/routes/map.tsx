import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { MapPin } from "lucide-react";
import { fetchTrees, fetchLocations } from "@/lib/treewatch";

export const Route = createFileRoute("/map")({
  component: MapPage,
  head: () => ({ meta: [{ title: "Map — TreeWatch" }] }),
});

function MapPage() {
  const trees = useQuery({ queryKey: ["trees"], queryFn: fetchTrees });
  const locations = useQuery({ queryKey: ["locations"], queryFn: fetchLocations });
  const [hover, setHover] = useState<string | null>(null);

  const points = useMemo(() => {
    const locs = locations.data ?? [];
    if (locs.length === 0) return [];
    const lats = locs.map((l) => Number(l.latitude ?? 0));
    const lngs = locs.map((l) => Number(l.longitude ?? 0));
    const minLat = Math.min(...lats), maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
    const padLat = (maxLat - minLat) * 0.2 || 0.01;
    const padLng = (maxLng - minLng) * 0.2 || 0.01;
    return locs.map((l) => {
      const x = ((Number(l.longitude) - (minLng - padLng)) / ((maxLng + padLng) - (minLng - padLng))) * 100;
      const y = 100 - ((Number(l.latitude) - (minLat - padLat)) / ((maxLat + padLat) - (minLat - padLat))) * 100;
      const count = (trees.data ?? []).filter((t: any) => t.location_id === l.location_id).length;
      const atRisk = (trees.data ?? []).filter((t: any) => t.location_id === l.location_id && t.status !== "healthy").length;
      return { ...l, x, y, count, atRisk };
    });
  }, [locations.data, trees.data]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Canopy map</h1>
        <p className="text-sm text-muted-foreground">Plantation clusters across registered locations</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-[color:var(--sky)]/30 via-background to-[color:var(--leaf)]/15 shadow-card">
          {/* grid */}
          <svg className="absolute inset-0 h-full w-full opacity-40" viewBox="0 0 100 100" preserveAspectRatio="none">
            {Array.from({ length: 10 }).map((_, i) => (
              <g key={i} stroke="currentColor" strokeWidth="0.1" className="text-muted-foreground">
                <line x1={i * 10} y1="0" x2={i * 10} y2="100" />
                <line x1="0" y1={i * 10} x2="100" y2={i * 10} />
              </g>
            ))}
          </svg>
          {points.map((p) => {
            const size = Math.max(28, Math.min(90, 24 + p.count * 7));
            return (
              <button
                key={p.location_id}
                style={{ left: `${p.x}%`, top: `${p.y}%`, width: size, height: size }}
                onMouseEnter={() => setHover(p.location_id)}
                onMouseLeave={() => setHover(null)}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition"
              >
                <span className="absolute inset-0 animate-ping rounded-full bg-[var(--leaf)]/30" />
                <span className={`relative grid h-full w-full place-items-center rounded-full text-xs font-bold text-primary-foreground shadow-soft ${p.atRisk > 0 ? "bg-[var(--sunset)]" : "bg-primary"}`}>
                  {p.count}
                </span>
              </button>
            );
          })}
          <div className="absolute bottom-3 left-3 flex items-center gap-3 rounded-xl border border-border/60 bg-background/90 px-3 py-1.5 text-xs backdrop-blur">
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-primary" /> Healthy cluster</span>
            <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[var(--sunset)]" /> Needs attention</span>
          </div>
        </div>

        <aside className="rounded-3xl border border-border/60 bg-card p-4 shadow-card">
          <h2 className="text-sm font-semibold">Locations</h2>
          <ul className="mt-2 divide-y divide-border/60">
            {points.map((p) => (
              <li
                key={p.location_id}
                onMouseEnter={() => setHover(p.location_id)}
                onMouseLeave={() => setHover(null)}
                className={`flex items-center justify-between gap-2 py-3 text-sm transition ${hover === p.location_id ? "bg-accent/60 rounded-lg px-2" : ""}`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <MapPin className="h-4 w-4 shrink-0 text-primary" />
                  <div className="min-w-0">
                    <div className="truncate font-medium">{p.area_name}</div>
                    <div className="truncate text-xs text-muted-foreground">{p.address}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold">{p.count}</div>
                  <div className="text-[11px] text-muted-foreground">{p.atRisk} at risk</div>
                </div>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
