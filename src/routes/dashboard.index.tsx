import { StudyBudgetPanel } from "@/components/dashboard/StudyBudgetPanel";
import { PracticePacePanel } from "@/components/dashboard/PracticePacePanel";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Flame,
  Target,
  Trophy,
  Timer,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  PlayCircle,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { StatCard } from "@/components/dashboard/StatCard";
import { ActivityInsights } from "@/components/dashboard/ActivityInsights";
import { ActivityGoals } from "@/components/dashboard/ActivityGoals";
import { PracticePlanner } from "@/components/dashboard/PracticePlanner";
import { weeklyActivity } from "@/lib/weekly-activity";
import { WeeklyChart } from "@/components/dashboard/WeeklyChart";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/dashboard/")({
  component: DashboardHome,
});

function DashboardHome() {
  const { user } = useAuth();
  const firstName =
    (user?.user_metadata?.full_name as string | undefined)?.split(" ")[0] ??
    user?.email?.split("@")[0] ??
    "there";

  const { data: profile } = useQuery({
    queryKey: ["profile", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user!.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const { data: completedCount } = useQuery({
    queryKey: ["progress-count", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { count, error } = await supabase
        .from("progress")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user!.id)
        .eq("completed", true);
      if (error) throw error;
      return count ?? 0;
    },
  });

  const { data: dailyChallenge, isLoading: loadingChallenge } = useQuery({
    queryKey: ["daily-challenge"],
    queryFn: async () => {
      // Deterministic "of the day" pick — same question for all users today.
      const { data, error } = await supabase
        .from("questions")
        .select("id, title, question, difficulty, category_id, interview_categories(name, slug)")
        .order("id")
        .limit(50);
      if (error) throw error;
      if (!data || data.length === 0) return null;
      const seed = new Date().toISOString().slice(0, 10);
      const idx = Array.from(seed).reduce((a, c) => a + c.charCodeAt(0), 0) % data.length;
      return data[idx];
    },
  });

  const { data: lastMock } = useQuery({
    queryKey: ["last-mock", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("mock_interviews")
        .select("id, started_at, status, score, interview_categories(name)")
        .eq("user_id", user!.id)
        .order("started_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      return data;
    },
  });

  const {
    data: activity,
    isError: activityError,
    isLoading: activityLoading,
  } = useQuery({
    queryKey: ["weekly-activity", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const since = new Date();
      since.setDate(since.getDate() - 6);
      since.setHours(0, 0, 0, 0);
      const [progress, mocks] = await Promise.all([
        supabase
          .from("progress")
          .select("completed_at")
          .eq("user_id", user!.id)
          .eq("completed", true)
          .gte("completed_at", since.toISOString()),
        supabase
          .from("mock_interviews")
          .select("completed_at, duration_minutes")
          .eq("user_id", user!.id)
          .eq("status", "completed")
          .gte("completed_at", since.toISOString()),
      ]);
      if (progress.error) throw progress.error;
      if (mocks.error) throw mocks.error;
      return weeklyActivity(progress.data ?? [], mocks.data ?? []);
    },
  });

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${firstName} 👋`}
        description="Track your progress, build consistency, and get ready for your next interview."
        actions={
          <Link to="/dashboard/mock">
            <Button className="bg-brand-gradient text-white hover:opacity-95">
              <PlayCircle className="mr-2 size-4" /> Start Mock Interview
            </Button>
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Daily Streak"
          value={`${profile?.daily_streak ?? 0}d`}
          icon={Flame}
          tone="warning"
          delta="Keep it up!"
        />
        <StatCard
          label="Completed"
          value={completedCount ?? 0}
          icon={CheckCircle2}
          tone="success"
        />
        <StatCard label="XP Earned" value={profile?.xp ?? 0} icon={Trophy} tone="primary" />
        <StatCard label="Study Time" value={`${profile?.total_study_minutes ?? 0}m`} icon={Timer} />
      </div>

      {user && (
        <PracticePlanner
          key={user.id}
          userId={user.id}
          weeklyCompleted={activity ? activity.reduce((sum, day) => sum + day.questions, 0) : null}
        />
      )}
      <StudyBudgetPanel />
      {activity && <PracticePacePanel days={activity} />}
      {activity && <ActivityInsights days={activity} />}
      {user && activity && (
        <ActivityGoals
          key={user.id}
          userId={user.id}
          days={activity.map((day) => ({ questions: day.questions, minutes: day.minutes }))}
        />
      )}
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-6 lg:col-span-2">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h3 className="text-lg font-bold">Weekly Activity</h3>
              <p className="text-xs text-muted-foreground">
                Questions completed and mock interview minutes
              </p>
            </div>
            <span className="text-xs text-muted-foreground">Last 7 days</span>
          </div>
          {activityLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : activityError ? (
            <p role="alert">Could not load activity.</p>
          ) : (
            <WeeklyChart data={activity ?? []} />
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
            <Sparkles className="size-3.5" /> Daily Challenge
          </div>
          {loadingChallenge ? (
            <div className="mt-4 space-y-3">
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-9 w-32" />
            </div>
          ) : dailyChallenge ? (
            <>
              <h3 className="mt-3 text-base font-bold leading-snug">{dailyChallenge.title}</h3>
              <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
                {dailyChallenge.question}
              </p>
              <div className="mt-3 flex gap-2">
                <span className="rounded-md bg-primary/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-primary">
                  {(dailyChallenge.interview_categories as { name?: string } | null)?.name ??
                    "General"}
                </span>
                <span className="rounded-md bg-warning/15 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-warning-foreground">
                  {dailyChallenge.difficulty}
                </span>
              </div>
              <Link to="/dashboard/questions" className="mt-5 inline-block">
                <Button size="sm" variant="outline">
                  Solve now <ArrowRight className="ml-2 size-3.5" />
                </Button>
              </Link>
            </>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              Your next daily challenge will be available soon.
            </p>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-6">
          <h3 className="text-lg font-bold">Continue Learning</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Resume your learning journey and keep building your interview skills.
          </p>
          {lastMock ? (
            <div className="mt-5 rounded-xl border border-border bg-secondary/50 p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-bold">
                    {(lastMock.interview_categories as { name?: string } | null)?.name ??
                      "Mock Interview"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(lastMock.started_at).toLocaleString()}
                  </p>
                </div>
                <span className="rounded-md bg-primary/10 px-2 py-1 text-xs font-bold uppercase tracking-wider text-primary">
                  {lastMock.status}
                </span>
              </div>
              <Link to="/dashboard/mock" className="mt-4 inline-block">
                <Button size="sm" className="bg-brand-gradient text-white">
                  Practice again <ArrowRight className="ml-2 size-3.5" />
                </Button>
              </Link>
            </div>
          ) : (
            <div className="mt-5 rounded-xl border border-dashed border-border p-6 text-center">
              <Target className="mx-auto size-6 text-muted-foreground" />
              <p className="mt-2 text-sm font-medium">No mock interviews yet</p>
              <p className="text-xs text-muted-foreground">
                Begin with a practice interview and build your confidence.
              </p>
              <Link to="/dashboard/mock" className="mt-4 inline-block">
                <Button size="sm" className="bg-brand-gradient text-white">
                  Start now
                </Button>
              </Link>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <h3 className="text-lg font-bold">Recent Activity</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Stay updated on your latest interview practice and progress.
          </p>
          <ul className="mt-5 space-y-3">
            {lastMock ? (
              <li className="text-sm">
                Latest interview: {lastMock.status} ·{" "}
                {new Date(lastMock.started_at).toLocaleDateString()}
              </li>
            ) : (
              <li className="text-sm text-muted-foreground">No interview activity yet.</li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}
