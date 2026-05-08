import { Activity, Clock, Flame, Target } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PracticeCalendar } from "@/components/charts/practice-calendar";
import { SkillBarChart } from "@/components/charts/skill-bar-chart";
import { WeeklyProgressChart } from "@/components/charts/weekly-progress-chart";
import { StatCard } from "@/components/dashboard/stat-card";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { demoProfile, demoProgress, skillProgress, weeklyProgress } from "@/lib/data/demo";
import type { PlayerProfile, ProgressMetric } from "@/types/hoopmind";

export default async function ProgressPage() {
  const supabase = await createServerSupabaseClient();
  let profile: PlayerProfile = demoProfile;
  let metrics: ProgressMetric = demoProgress;

  if (supabase) {
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (user) {
      const [{ data: profileData }, { data: metricsData }] = await Promise.all([
        supabase.from("users").select("*").eq("id", user.id).maybeSingle(),
        supabase.from("progress_metrics").select("*").eq("user_id", user.id).maybeSingle()
      ]);

      if (profileData) profile = profileData as PlayerProfile;
      if (metricsData) metrics = metricsData as ProgressMetric;
    }
  }

  const totalHours = Math.round((metrics.total_sessions * profile.practice_duration) / 60);
  const shotAccuracy = Math.round((metrics.shooting_score / 100) * 74);
  const weakestAreas =
    metrics.total_sessions === 0
      ? [
          { label: profile.weaknesses[0] ?? "Weak hand", value: 0 },
          { label: profile.weaknesses[1] ?? "Shooting consistency", value: 0 },
          { label: "Finishing under fatigue", value: 0 }
        ]
      : [
          { label: profile.weaknesses[0] ?? "Weak hand", value: 58 },
          { label: profile.weaknesses[1] ?? "Defense", value: 64 },
          { label: "Finishing under fatigue", value: 69 }
        ];

  return (
    <AppShell title="Progress" eyebrow="Development">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Practice streak" value={`${metrics.streak}`} detail="days active" icon={Flame} />
        <StatCard
          label="Total sessions"
          value={`${metrics.total_sessions}`}
          detail="logged workouts"
          icon={Activity}
          tone="cyan"
        />
        <StatCard
          label="Practice hours"
          value={`${totalHours}`}
          detail="estimated court time"
          icon={Clock}
          tone="lime"
        />
        <StatCard
          label="Shooting trend"
          value={`${shotAccuracy}%`}
          detail="current make target"
          icon={Target}
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <Badge>Improvement chart</Badge>
              <h2 className="mt-3 font-display text-3xl font-semibold">Weekly training load</h2>
            </div>
          </div>
          <WeeklyProgressChart data={weeklyProgress} />
        </Card>

        <Card className="p-5">
          <div className="mb-5">
            <Badge variant="success">Practice calendar</Badge>
            <h2 className="mt-3 font-display text-3xl font-semibold">Last 28 days</h2>
          </div>
          <PracticeCalendar />
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-display text-3xl font-semibold">Most trained skills</h2>
            <Badge variant="cyan">Score</Badge>
          </div>
          <SkillBarChart data={skillProgress} />
        </Card>

        <Card className="p-5">
          <div className="mb-5">
            <Badge>Weakest areas</Badge>
            <h2 className="mt-3 font-display text-3xl font-semibold">Next focus blocks</h2>
          </div>
          <div className="grid gap-4">
            {weakestAreas.map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex justify-between text-sm">
                  <span>{item.label}</span>
                  <span className="text-muted-foreground">{item.value}/100</span>
                </div>
                <Progress value={item.value} />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
