import Link from "next/link";
import { Activity, Clock, Target, Trophy } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { SkillBarChart } from "@/components/charts/skill-bar-chart";
import { WeeklyProgressChart } from "@/components/charts/weekly-progress-chart";
import { StatCard } from "@/components/dashboard/stat-card";
import { StreakFlame } from "@/components/dashboard/streak-flame";
import { TodaysWorkoutCard } from "@/components/dashboard/todays-workout-card";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  demoProfile,
  demoProgress,
  motivationalQuotes,
  recentSessions,
  skillProgress,
  weeklyProgress
} from "@/lib/data/demo";
import type { PlayerProfile, ProgressMetric } from "@/types/hoopmind";

export default async function DashboardPage() {
  const supabase = await createServerSupabaseClient();
  let profile: PlayerProfile = demoProfile;
  let metrics: ProgressMetric = demoProgress;
  let sessions = recentSessions;

  if (supabase) {
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (user) {
      const [{ data: profileData }, { data: metricsData }, { data: sessionData }] =
        await Promise.all([
          supabase.from("users").select("*").eq("id", user.id).maybeSingle(),
          supabase.from("progress_metrics").select("*").eq("user_id", user.id).maybeSingle(),
          supabase
            .from("sessions")
            .select("created_at,duration,completed")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(3)
        ]);

      if (profileData) profile = profileData as PlayerProfile;
      if (metricsData) metrics = metricsData as ProgressMetric;
      if (sessionData?.length) {
        sessions = sessionData.map((session, index) => ({
          title: index === 0 ? "Latest HoopMind Session" : "Practice Session",
          duration: session.duration,
          completed: session.completed,
          date: new Date(session.created_at).toLocaleDateString("en", {
            month: "short",
            day: "numeric"
          })
        }));
      }
    }
  }

  const quote = motivationalQuotes[new Date().getDay() % motivationalQuotes.length];
  const totalHours = Math.round((metrics.total_sessions * profile.practice_duration) / 60);
  const weeklyCompletion = metrics.total_sessions > 0 ? 74 : 0;
  const weaknessProgress = metrics.total_sessions > 0 ? 61 : 0;

  return (
    <AppShell
      title={`Ready, ${profile.name || "Hooper"}?`}
      eyebrow="Dashboard"
      action={
        <Button asChild>
          <Link href="/session">Start Training</Link>
        </Button>
      }
    >
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Current streak"
          value={`${metrics.streak} days`}
          detail="Keep the flame alive"
          icon={Trophy}
        />
        <StatCard
          label="Total sessions"
          value={`${metrics.total_sessions}`}
          detail={`${totalHours} practice hours`}
          icon={Activity}
          tone="cyan"
        />
        <StatCard
          label="Shooting score"
          value={`${metrics.shooting_score}`}
          detail="Based on logged sessions"
          icon={Target}
          tone="lime"
        />
        <StatCard
          label="Daily duration"
          value={`${profile.practice_duration}m`}
          detail={`${profile.skill_level} ${profile.position}`}
          icon={Clock}
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <TodaysWorkoutCard />

        <Card className="p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <Badge variant="success">Streak focus</Badge>
              <h2 className="mt-3 font-display text-3xl font-semibold">Momentum</h2>
            </div>
            <StreakFlame streak={metrics.streak} />
          </div>
          <p className="leading-7 text-muted-foreground">{quote}</p>
          <div className="mt-5 grid gap-4">
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Weekly progress</span>
                <span className="text-primary">{weeklyCompletion}%</span>
              </div>
              <Progress value={weeklyCompletion} />
            </div>
            <div>
              <div className="mb-2 flex justify-between text-sm">
                <span>Weakness focus</span>
                <span className="text-muted-foreground">{profile.weaknesses[0]}</span>
              </div>
              <Progress value={weaknessProgress} />
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-display text-3xl font-semibold">Weekly progress</h2>
            <Badge variant="secondary">Minutes</Badge>
          </div>
          <WeeklyProgressChart data={weeklyProgress} />
        </Card>

        <Card className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-display text-3xl font-semibold">Skill balance</h2>
            <Badge variant="cyan">Scores</Badge>
          </div>
          <SkillBarChart data={skillProgress} />
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
        <Card className="p-5">
          <h2 className="font-display text-3xl font-semibold">Recent sessions</h2>
          <div className="mt-4 grid gap-3">
            {sessions.length ? (
              sessions.map((session) => (
                <div
                  key={`${session.title}-${session.date}`}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.035] p-4"
                >
                  <div>
                    <p className="font-semibold">{session.title}</p>
                    <p className="text-sm text-muted-foreground">{session.date}</p>
                  </div>
                  <p className="text-sm text-primary">{session.duration} min</p>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-white/10 bg-white/[0.035] p-4">
                <p className="font-semibold">No sessions yet</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Complete your first practice to start building history.
                </p>
              </div>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-5">
            <Badge>Weakness focus</Badge>
            <h2 className="mt-3 font-display text-3xl font-semibold">Today&apos;s emphasis</h2>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {profile.weaknesses.map((weakness) => (
              <div key={weakness} className="rounded-xl border border-primary/20 bg-primary/10 p-4">
                <p className="font-semibold text-primary">{weakness}</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  HoopMind will bias drill selection and coaching cues toward this area.
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
