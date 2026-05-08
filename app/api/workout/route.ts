import { NextResponse } from "next/server";
import { generatePersonalizedWorkout } from "@/lib/ai/workout";
import { drillLibrary } from "@/lib/data/drills";
import { demoProfile } from "@/lib/data/demo";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { Drill, PlayerProfile } from "@/types/hoopmind";

export const runtime = "nodejs";

export async function GET() {
  return createWorkoutResponse();
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { profile?: PlayerProfile };
  return createWorkoutResponse(body.profile);
}

async function createWorkoutResponse(profileFromClient?: PlayerProfile) {
  const supabase = await createServerSupabaseClient();
  let profile = profileFromClient ?? demoProfile;
  let drills: Drill[] = drillLibrary;
  let previousSessions: Array<{ created_at: string; duration: number; completed: boolean }> = [];

  if (supabase) {
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (user) {
      const [{ data: profileData }, { data: drillData }, { data: sessionData }] =
        await Promise.all([
          supabase.from("users").select("*").eq("id", user.id).maybeSingle(),
          supabase.from("drills").select("*"),
          supabase
            .from("sessions")
            .select("created_at,duration,completed")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(8)
        ]);

      if (profileData) profile = profileData as PlayerProfile;
      if (drillData?.length) drills = drillData as Drill[];
      previousSessions = sessionData ?? [];
    }
  }

  const workout = await generatePersonalizedWorkout({
    profile,
    drills,
    previousSessions
  });

  return NextResponse.json(workout);
}
