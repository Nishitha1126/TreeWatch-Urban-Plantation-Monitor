import { Link, Outlet } from "@tanstack/react-router";
import { LayoutDashboard, TreePine, Map as MapIcon, BarChart3, Users, LogIn, LogOut } from "lucide-react";
import { type ReactNode } from "react";
import { Toaster } from "sonner";
import { useAuth } from "@/lib/auth";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/trees", label: "Trees", icon: TreePine },
  { to: "/map", label: "Map", icon: MapIcon },
  { to: "/reports", label: "Reports", icon: BarChart3 },
  { to: "/community", label: "Community", icon: Users },
] as const;

export function AppShell({ children }: { children?: ReactNode }) {
  const { user, signOut } = useAuth();
  return (
    <div className="min-h-screen bg-gradient-canopy">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-hero text-primary-foreground shadow-soft">
              <TreePine className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <div className="text-base font-semibold">TreeWatch</div>
              <div className="text-[11px] text-muted-foreground">Urban Plantation Monitor</div>
            </div>
          </Link>
          <nav className="hidden md:flex items-center gap-1">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-accent hover:text-accent-foreground"
                activeProps={{ className: "bg-accent text-accent-foreground" }}
                activeOptions={{ exact: n.to === "/" }}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {user ? (
              <>
                <span className="hidden sm:inline text-xs text-muted-foreground max-w-[160px] truncate">{user.email}</span>
                <button onClick={() => signOut()} className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent">
                  <LogOut className="h-3.5 w-3.5" /> Sign out
                </button>
              </>
            ) : (
              <Link to="/login" className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-95">
                <LogIn className="h-3.5 w-3.5" /> Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 pb-28 md:pb-10">
        {children ?? <Outlet />}
      </main>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-background/95 backdrop-blur md:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5">
          {nav.map((n) => {
            const Icon = n.icon;
            return (
              <Link
                key={n.to}
                to={n.to}
                className="flex flex-col items-center gap-1 py-2.5 text-[11px] text-muted-foreground"
                activeProps={{ className: "text-primary" }}
                activeOptions={{ exact: n.to === "/" }}
              >
                <Icon className="h-5 w-5" />
                {n.label}
              </Link>
            );
          })}
        </div>
      </nav>
      <Toaster position="top-right" richColors />
    </div>
  );
}
