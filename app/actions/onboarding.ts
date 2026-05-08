"use server";

import { revalidatePath } from "next/cache";
import type { PlayerProfile } from "@/types/hoopmind";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function saveOnboardingProfile(profile: PlayerProfile) {
  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    return { ok: true, mode: "demo" as const };
  }

  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, message: "Sign in to save your training profile." };
  }

  const { error } = await supabase.from("users").upsert({
    id: user.id,
    name: profile.name,
    age: profile.age,
    skill_level: profile.skill_level,
    position: profile.position,
    weaknesses: profile.weaknesses,
    goal: profile.goal,
    practice_duration: profile.practice_duration,
    equipment_access: profile.equipment_access
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  await supabase.from("progress_metrics").upsert({
    user_id: user.id,
    total_sessions: 0,
    streak: 0,
    shooting_score: 50,
    ball_handling_score: 50
  });

  revalidatePath("/dashboard");
  revalidatePath("/progress");

  return { ok: true, mode: "supabase" as const };
}
