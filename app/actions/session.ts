"use server";

import { revalidatePath } from "next/cache";
import type { PracticeLogPayload } from "@/types/hoopmind";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function completePracticeSession(payload: PracticeLogPayload) {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return { ok: true, mode: "demo" as const };
  }

  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, message: "Sign in to save this session." };
  }

  const { data: session, error: sessionError } = await supabase
    .from("sessions")
    .insert({
      user_id: user.id,
      duration: payload.workout.totalDuration,
      completed: true,
      notes: payload.notes,
      shooting_makes: payload.shootingMakes,
      shooting_misses: payload.shootingMisses
    })
    .select("id")
    .single();

  if (sessionError || !session) {
    return { ok: false, message: sessionError?.message ?? "Could not save session." };
  }

  const drillRows = payload.workout.sections.flatMap((section) =>
    section.drills.map((drill) => ({
      session_id: session.id,
      drill_id: drill.drillId,
      reps: drill.reps ?? null,
      duration: drill.duration,
      completed: payload.completedDrillIds.includes(drill.drillId)
    }))
  );

  if (drillRows.length) {
    await supabase.from("session_drills").insert(drillRows);
  }

  const { data: metrics } = await supabase
    .from("progress_metrics")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  const shotAttempts = payload.shootingMakes + payload.shootingMisses;
  const shootingLift = shotAttempts
    ? Math.round((payload.shootingMakes / shotAttempts) * 8)
    : 1;

  await supabase.from("progress_metrics").upsert({
    user_id: user.id,
    total_sessions: (metrics?.total_sessions ?? 0) + 1,
    streak: (metrics?.streak ?? 0) + 1,
    shooting_score: Math.min((metrics?.shooting_score ?? 50) + shootingLift, 99),
    ball_handling_score: Math.min((metrics?.ball_handling_score ?? 50) + 1, 99)
  });

  revalidatePath("/dashboard");
  revalidatePath("/progress");

  return { ok: true, mode: "supabase" as const };
}
