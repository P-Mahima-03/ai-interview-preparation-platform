import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const Route = createFileRoute("/dashboard")({
  beforeLoad: async () => {
    if (typeof window === "undefined") return;
    const { data } = await supabase.auth.getSession();
    if (!data.session) {
      throw redirect({ to: "/auth", search: { mode: "signin" } });
    }
  },
  component: DashboardLayout,
});

function DashboardLayout() {
  const { user, loading } = useAuth();
  if (loading || !user)
    return (
      <div role="status" className="p-8 text-center">
        {loading ? "Checking session…" : "Please sign in to continue."}
      </div>
    );
  return (
    <DashboardShell>
      <Outlet />
    </DashboardShell>
  );
}
