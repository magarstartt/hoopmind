"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { CheckCircle2, Loader2, Pause, Play, RotateCcw, Save, Sparkles } from "lucide-react";
import { completePracticeSession } from "@/app/actions/session";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { usePlayerProfile } from "@/hooks/use-player-profile";
import { cn, formatMinutes } from "@/lib/utils";
import type { WorkoutDrill, WorkoutPlan } from "@/types/hoopmind";

export function PracticeSessionClient() {
  const { profile, ready } = usePlayerProfile();
  const [workout, setWorkout] = useState<WorkoutPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDrillId, setSelectedDrillId] = useState<string>("");
  const [completed, setCompleted] = useState<string[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const [notes, setNotes] = useState("");
  const [makes, setMakes] = useState(0);
  const [misses, setMisses] = useState(0);
  const [celebrating, setCelebrating] = useState(false);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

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
      const firstDrill = data.sections.flatMap((section) => section.drills)[0];
      if (active) {
        setWorkout(data);
        setSelectedDrillId(firstDrill?.drillId ?? "");
        setSecondsLeft((firstDrill?.duration ?? 0) * 60);
        setLoading(false);
      }
    }

    loadWorkout();

    return () => {
      active = false;
    };
  }, [profile, ready]);

  const drills = useMemo(
    () => workout?.sections.flatMap((section) => section.drills) ?? [],
    [workout]
  );
  const selectedDrill = drills.find((drill) => drill.drillId === selectedDrillId) ?? drills[0];
  const completionValue = drills.length ? (completed.length / drills.length) * 100 : 0;

  useEffect(() => {
    if (!running || secondsLeft <= 0) return;

    const interval = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current <= 1) {
          setRunning(false);
          return 0;
        }
        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [running, secondsLeft]);

  function selectDrill(drill: WorkoutDrill) {
    setSelectedDrillId(drill.drillId);
    setSecondsLeft(drill.duration * 60);
    setRunning(false);
  }

  function toggleComplete(drillId: string) {
    setCompleted((current) =>
      current.includes(drillId)
        ? current.filter((item) => item !== drillId)
        : [...current, drillId]
    );
  }

  function saveSession() {
    if (!workout) return;
    setMessage("");

    startTransition(async () => {
      const result = await completePracticeSession({
        workout,
        notes,
        shootingMakes: makes,
        shootingMisses: misses,
        completedDrillIds: completed
      });

      if (!result.ok) {
        setMessage(result.message ?? "Could not save session.");
        return;
      }

      setCelebrating(true);
      setMessage(
        result.mode === "demo"
          ? "Session complete in demo mode."
          : "Session saved. Your next workout will adapt from this."
      );
      window.setTimeout(() => setCelebrating(false), 2600);
    });
  }

  const minutes = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (secondsLeft % 60).toString().padStart(2, "0");

  return (
    <div className="relative grid gap-5 xl:grid-cols-[0.75fr_1.25fr]">
      {celebrating ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 px-4 backdrop-blur-sm">
          <div className="animate-slide-up rounded-2xl border border-primary/30 bg-card p-8 text-center shadow-glow-strong">
            <Sparkles className="mx-auto mb-4 size-12 text-primary" />
            <h2 className="font-display text-5xl font-semibold">Workout complete.</h2>
            <p className="mt-3 text-muted-foreground">Clean work. The next plan gets smarter.</p>
          </div>
        </div>
      ) : null}

      <Card className="overflow-hidden">
        <div className="border-b border-white/10 p-5">
          <Badge>Practice timer</Badge>
          <h2 className="mt-3 font-display text-6xl font-semibold tabular-nums">
            {minutes}:{seconds}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {selectedDrill?.name ?? "Loading workout"}
          </p>
        </div>

        <div className="grid gap-4 p-5">
          <div className="grid grid-cols-3 gap-2">
            <Button
              type="button"
              onClick={() => setRunning((current) => !current)}
              disabled={!selectedDrill}
            >
              {running ? <Pause /> : <Play />}
              {running ? "Pause" : "Start"}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => selectedDrill && setSecondsLeft(selectedDrill.duration * 60)}
              disabled={!selectedDrill}
            >
              <RotateCcw />
              Reset
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => selectedDrill && toggleComplete(selectedDrill.drillId)}
              disabled={!selectedDrill}
            >
              <CheckCircle2 />
              Done
            </Button>
          </div>

          <div>
            <div className="mb-2 flex justify-between text-sm">
              <span>Session completion</span>
              <span className="text-primary">{Math.round(completionValue)}%</span>
            </div>
            <Progress value={completionValue} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-2 text-sm font-medium">
              Makes
              <Input
                type="number"
                min={0}
                value={makes}
                onChange={(event) => setMakes(Number(event.target.value))}
              />
            </label>
            <label className="grid gap-2 text-sm font-medium">
              Misses
              <Input
                type="number"
                min={0}
                value={misses}
                onChange={(event) => setMisses(Number(event.target.value))}
              />
            </label>
          </div>

          <label className="grid gap-2 text-sm font-medium">
            Session notes
            <Textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="What felt sharp? What needs another block?"
            />
          </label>

          {message ? (
            <p className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-muted-foreground">
              {message}
            </p>
          ) : null}

          <Button onClick={saveSession} disabled={!workout || isPending} size="lg">
            {isPending ? <Loader2 className="animate-spin" /> : <Save />}
            Complete workout
          </Button>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 p-5">
          <div>
            <Badge variant="cyan">Workout breakdown</Badge>
            <h2 className="mt-3 font-display text-3xl font-semibold">
              {loading || !workout ? "Loading plan" : workout.title}
            </h2>
          </div>
          {workout ? (
            <p className="rounded-xl bg-primary/10 px-3 py-2 text-sm text-primary">
              {formatMinutes(workout.totalDuration)}
            </p>
          ) : null}
        </div>

        <div className="grid gap-4 p-5">
          {loading || !workout ? (
            <>
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </>
          ) : (
            workout.sections.map((section) => (
              <section key={section.title} className="rounded-2xl border border-white/10 p-4">
                <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-display text-2xl font-semibold">{section.title}</h3>
                    <p className="text-sm text-muted-foreground">{section.focus}</p>
                  </div>
                  <Badge variant="secondary">{formatMinutes(section.duration)}</Badge>
                </div>

                <div className="grid gap-2">
                  {section.drills.map((drill) => {
                    const active = selectedDrill?.drillId === drill.drillId;
                    const done = completed.includes(drill.drillId);

                    return (
                      <button
                        key={drill.drillId}
                        type="button"
                        onClick={() => selectDrill(drill)}
                        className={cn(
                          "rounded-xl border p-4 text-left transition hover:border-primary/35 hover:bg-white/[0.05]",
                          active ? "border-primary/50 bg-primary/10" : "border-white/10",
                          done && "border-court-lime/35 bg-court-lime/10"
                        )}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold">{drill.name}</p>
                            <p className="mt-2 text-sm leading-6 text-muted-foreground">
                              {drill.instructions}
                            </p>
                            <p className="mt-2 text-xs text-primary">{drill.coachingCue}</p>
                          </div>
                          <div
                            className={cn(
                              "grid size-6 shrink-0 place-items-center rounded-full border",
                              done
                                ? "border-court-lime bg-court-lime text-black"
                                : "border-white/20"
                            )}
                          >
                            {done ? <CheckCircle2 className="size-4" /> : null}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
