import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Heart, Camera, Flag, Sprout } from "lucide-react";
import { fetchTrees, fetchUsers, fetchIssues, fetchAdoptions } from "@/lib/treewatch";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/community")({
  component: CommunityPage,
  head: () => ({ meta: [{ title: "Community — TreeWatch" }] }),
});

type Tab = "adopt" | "photos" | "issues";

function CommunityPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>("adopt");

  const trees = useQuery({ queryKey: ["trees"], queryFn: fetchTrees });
  const users = useQuery({ queryKey: ["users"], queryFn: fetchUsers });
  const issues = useQuery({ queryKey: ["issues"], queryFn: fetchIssues });
  const adoptions = useQuery({ queryKey: ["adoptions"], queryFn: fetchAdoptions });

  const adopt = useMutation({
    mutationFn: async (v: { tree_id: string; adopter_id: string }) => {
      const { error } = await supabase.from("adoptions").insert(v);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["adoptions"] }); toast.success("Tree adopted 🌱"); },
    onError: (e: any) => toast.error(e.message),
  });

  const addPhoto = useMutation({
    mutationFn: async (v: { tree_id: string; uploader_id: string; photo_url: string; caption: string }) => {
      const { error } = await supabase.from("tree_photos").insert(v);
      if (error) throw error;
    },
    onSuccess: () => toast.success("Photo shared"),
    onError: (e: any) => toast.error(e.message),
  });

  const reportIssue = useMutation({
    mutationFn: async (v: { tree_id: string; reporter_id: string; description: string }) => {
      const { error } = await supabase.from("issues").insert(v);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["issues"] }); toast.success("Issue reported"); },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Community</h1>
        <p className="text-sm text-muted-foreground">Adopt a tree, share photos, and flag issues</p>
      </div>

      <div className="inline-flex rounded-xl border border-border/60 bg-card p-1 shadow-card">
        {([
          { k: "adopt", label: "Adopt", icon: Heart },
          { k: "photos", label: "Photos", icon: Camera },
          { k: "issues", label: "Issues", icon: Flag },
        ] as const).map((t) => (
          <button
            key={t.k}
            onClick={() => setTab(t.k)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${tab === t.k ? "bg-primary text-primary-foreground shadow-soft" : "text-muted-foreground hover:bg-accent"}`}
          >
            <t.icon className="h-4 w-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === "adopt" && (
        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-card">
            <h2 className="mb-3 text-base font-semibold">Available trees</h2>
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {(trees.data ?? []).slice(0, 8).map((t: any) => (
                <li key={t.tree_id} className="flex items-center justify-between rounded-xl bg-muted/60 p-3">
                  <div>
                    <div className="text-sm font-medium">{t.species}</div>
                    <div className="text-xs text-muted-foreground">{t.locations?.area_name}</div>
                  </div>
                  <select
                    className="rounded-lg border border-border bg-background px-2 py-1 text-xs"
                    defaultValue=""
                    onChange={(e) => e.target.value && adopt.mutate({ tree_id: t.tree_id, adopter_id: e.target.value })}
                  >
                    <option value="" disabled>Adopt as…</option>
                    {users.data?.map((u) => <option key={u.user_id} value={u.user_id}>{u.name}</option>)}
                  </select>
                </li>
              ))}
            </ul>
          </div>

          <aside className="rounded-2xl border border-border/60 bg-card p-5 shadow-card">
            <h2 className="mb-3 text-base font-semibold">Recent adoptions</h2>
            <ul className="space-y-2.5">
              {(adoptions.data ?? []).slice(0, 8).map((a: any) => (
                <li key={a.id} className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-[var(--leaf)]/15 to-transparent p-2.5 text-sm">
                  <Sprout className="h-4 w-4 text-primary" />
                  <span className="font-medium">{a.users?.name}</span>
                  <span className="text-muted-foreground">→ {a.trees?.species}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{a.trees?.locations?.area_name}</span>
                </li>
              ))}
              {(!adoptions.data || adoptions.data.length === 0) && (
                <li className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                  Be the first to adopt a tree.
                </li>
              )}
            </ul>
          </aside>
        </div>
      )}

      {tab === "photos" && (
        <form
          className="rounded-2xl border border-border/60 bg-card p-5 shadow-card"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            addPhoto.mutate({
              tree_id: String(f.get("tree_id")),
              uploader_id: String(f.get("uploader_id")),
              photo_url: String(f.get("photo_url")),
              caption: String(f.get("caption") ?? ""),
            });
            (e.currentTarget as HTMLFormElement).reset();
          }}
        >
          <h2 className="mb-3 text-base font-semibold">Share a growth photo</h2>
          <div className="grid gap-3 md:grid-cols-2">
            <Picker name="tree_id" label="Tree" options={(trees.data ?? []).map((t: any) => ({ value: t.tree_id, label: `${t.species} · ${t.locations?.area_name}` }))} />
            <Picker name="uploader_id" label="Uploader" options={(users.data ?? []).map((u) => ({ value: u.user_id, label: u.name }))} />
            <TextField name="photo_url" label="Photo URL" placeholder="https://…" required />
            <TextField name="caption" label="Caption" placeholder="Looking lush this week!" />
          </div>
          <button className="mt-4 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-soft">Upload</button>
        </form>
      )}

      {tab === "issues" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <form
            className="rounded-2xl border border-border/60 bg-card p-5 shadow-card"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              reportIssue.mutate({
                tree_id: String(f.get("tree_id")),
                reporter_id: String(f.get("reporter_id")),
                description: String(f.get("description")),
              });
              (e.currentTarget as HTMLFormElement).reset();
            }}
          >
            <h2 className="mb-3 text-base font-semibold">Report an issue</h2>
            <div className="space-y-3">
              <Picker name="tree_id" label="Tree" options={(trees.data ?? []).map((t: any) => ({ value: t.tree_id, label: `${t.species} · ${t.locations?.area_name}` }))} />
              <Picker name="reporter_id" label="Reporter" options={(users.data ?? []).map((u) => ({ value: u.user_id, label: u.name }))} />
              <TextField name="description" label="Description" placeholder="Broken branch, water needed, etc." required textarea />
            </div>
            <button className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[var(--sunset)] px-4 py-2 text-sm font-semibold text-white shadow-soft">
              <Flag className="h-4 w-4" /> Report
            </button>
          </form>

          <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-card">
            <h2 className="mb-3 text-base font-semibold">Recent issues</h2>
            <ul className="space-y-2.5">
              {(issues.data ?? []).map((i: any) => (
                <li key={i.id} className="rounded-xl bg-muted/60 p-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{i.trees?.species} · {i.trees?.locations?.area_name}</span>
                    <span className="text-[11px] uppercase text-muted-foreground">{i.status}</span>
                  </div>
                  <p className="mt-1 text-muted-foreground">{i.description}</p>
                </li>
              ))}
              {(!issues.data || issues.data.length === 0) && (
                <li className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                  No issues reported.
                </li>
              )}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

function Picker({ name, label, options }: { name: string; label: string; options: { value: string; label: string }[] }) {
  return (
    <label className="block">
      <div className="mb-1 text-xs font-medium text-muted-foreground">{label}</div>
      <select name={name} required className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm">
        <option value="">Select…</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

function TextField({ name, label, placeholder, required, textarea }: { name: string; label: string; placeholder?: string; required?: boolean; textarea?: boolean }) {
  return (
    <label className="block">
      <div className="mb-1 text-xs font-medium text-muted-foreground">{label}</div>
      {textarea ? (
        <textarea name={name} placeholder={placeholder} required={required} rows={3} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
      ) : (
        <input name={name} placeholder={placeholder} required={required} className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
      )}
    </label>
  );
}
