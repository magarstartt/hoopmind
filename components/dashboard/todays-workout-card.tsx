"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, Timer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { usePlayerProfile } from "@/hooks/use-player-profile";
import { formatMinutes } from "@/lib/utils";
import type { WorkoutPlan } from "@/types/hoopmind";

export function TodaysWorkoutCard() {
  const { profile, ready } = usePlayerProfile();
  const [workout, setWorkout] = useState<WorkoutPlan | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ready) return;

    let active = true;

    async function loadWorkout() {
      setLoading(true);
      const response = await fetch("/api/workout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile })
      });
      const data = (await response.json()) as WorkoutPlan;
      if (active) {
        setWorkout(data);
        setLoading(false);
      }
    }

    loadWorkout();

    return () => {
      active = false;
    };
  }, [profile, ready]);

  return (
    <Card className="overflow-hidden">
      <div className="flex items-start justify-between gap-4 border-b border-white/10 p-5">
        <div>
          <Badge>Today&apos;s workout</Badge>
          <h2 className="mt-3 font-display text-3xl font-semibold">
            {loading ? "Building your plan" : workout?.title}
          </h2>
        </div>
        <div className="grid size-12 place-items-center rounded-2xl border border-primary/30 bg-primary/10 text-primary">
          <Sparkles className="size-5" />
        </div>
      </div>

      <div className="p-5">
        {loading || !workout ? (
          <div className="grid gap-3">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        ) : (
          <div className="grid gap-4">
            <p className="leading-7 text-muted-foreground">{workout.motivation}</p>
            <div className="grid gap-3">
              {workout.sections.slice(0, 4).map((section) => (
                <div
                  key={section.title}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.035] px-4 py-3"
                >
                  <div>
                    <p className="font-semibold">{section.title}</p>
                    <p className="text-sm text-muted-foreground">{section.focus}</p>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-primary">
                    <Timer className="size-4" />
                    {formatMinutes(section.duration)}
                  </div>
                </div>
              ))}
            </div>
            <Button asChild>
              <Link href="/session">
                Start session <ArrowRight />
              </Link>
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
