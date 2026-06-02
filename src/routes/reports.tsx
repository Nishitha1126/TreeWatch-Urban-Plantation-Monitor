import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line,
} from "recharts";
import { fetchTrees, fetchMaintenance, estimateCarbonKg } from "@/lib/treewatch";

export const Route = createFileRoute("/reports")({
  component: ReportsPage,
  head: () => ({ meta: [{ title: "Reports — TreeWatch" }] }),
});

const COLORS = ["var(--primary)", "var(--leaf)", "var(--sunset)", "var(--sky)", "var(--earth)"];

function ReportsPage() {
  const trees = useQuery({ queryKey: ["trees"], queryFn: fetchTrees });
  const records = useQuery({ queryKey: ["maintenance"], queryFn: fetchMaintenance });

  const speciesData = useMemo(() => {
    const m = new Map<string, number>();
    (trees.data ?? []).forEach((t: any) => m.set(t.species, (m.get(t.species) ?? 0) + 1));
    return Array.from(m, ([name, value]) => ({ name, value }));
  }, [trees.data]);

  const survivalByArea = useMemo(() => {
    const m = new Map<string, { total: number; alive: number }>();
    (trees.data ?? []).forEach((t: any) => {
      const k = t.locations?.area_name ?? "Unknown";
      const cur = m.get(k) ?? { total: 0, alive: 0 };
      cur.total += 1;
      if (t.status !== "dead") cur.alive += 1;
      m.set(k, cur);
    });
    return Array.from(m, ([area, v]) => ({ area, survival: Math.round((v.alive / v.total) * 100) }));
  }, [trees.data]);

  const carbonOverTime = useMemo(() => {
    const monthly = new Map<string, number>();
    (trees.data ?? []).forEach((t: any) => {
      const d = new Date(t.planting_date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthly.set(key, (monthly.get(key) ?? 0) + estimateCarbonKg(t.planting_date));
    });
    return Array.from(monthly).sort().map(([month, kg]) => ({ month, kg }));
  }, [trees.data]);

  const total = trees.data?.length ?? 0;
  const dead = trees.data?.filter((t: any) => t.status === "dead").length ?? 0;
  const survival = total ? Math.round(((total - dead) / total) * 100) : 0;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Reports & Analytics</h1>
        <p className="text-sm text-muted-foreground">{records.data?.length ?? 0} inspections recorded</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Species distribution">
          <div className="h-64">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={speciesData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={2}>
                  {speciesData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 grid grid-cols-2 gap-1.5 text-xs">
            {speciesData.map((s, i) => (
              <li key={s.name} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                <span className="text-muted-foreground">{s.name}</span>
                <span className="ml-auto font-medium">{s.value}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Survival rate by area" subtitle={`Overall ${survival}%`}>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={survivalByArea}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="area" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                <Tooltip />
                <Bar dataKey="survival" fill="var(--primary)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Carbon sequestration trend" subtitle="Cumulative kg CO₂ by month planted" className="lg:col-span-2">
          <div className="h-64">
            <ResponsiveContainer>
              <LineChart data={carbonOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit="kg" />
                <Tooltip />
                <Line dataKey="kg" stroke="var(--leaf)" strokeWidth={3} dot={{ fill: "var(--primary)" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Card({ title, subtitle, children, className = "" }: { title: string; subtitle?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-border/60 bg-card p-5 shadow-card ${className}`}>
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="text-base font-semibold">{title}</h2>
        {subtitle && <span className="text-xs text-muted-foreground">{subtitle}</span>}
      </div>
      {children}
    </div>
  );
}
