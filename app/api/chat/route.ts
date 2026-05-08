import { NextResponse } from "next/server";
import { generateCoachReply } from "@/lib/ai/coach";
import { demoProfile } from "@/lib/data/demo";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { ChatMessage, PlayerProfile } from "@/types/hoopmind";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    messages?: ChatMessage[];
    profile?: PlayerProfile;
  };

  const messages = body.messages?.slice(-12) ?? [];
  const supabase = await createServerSupabaseClient();
  let profile = body.profile ?? demoProfile;

  if (supabase) {
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (user) {
      const { data } = await supabase.from("users").select("*").eq("id", user.id).maybeSingle();
      if (data) profile = data as PlayerProfile;
    }
  }

  const reply = await generateCoachReply({ messages, profile });

  return NextResponse.json({
    message: {
      role: "assistant",
      content: reply
    }
  });
}
