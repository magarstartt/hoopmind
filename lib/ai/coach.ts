import OpenAI from "openai";
import { demoProfile } from "@/lib/data/demo";
import type { ChatMessage, PlayerProfile } from "@/types/hoopmind";

export async function generateCoachReply({
  messages,
  profile
}: {
  messages: ChatMessage[];
  profile?: PlayerProfile | null;
}) {
  const resolvedProfile = profile ?? demoProfile;
  const latest = messages[messages.length - 1]?.content ?? "";

  if (!process.env.OPENAI_API_KEY) {
    return fallbackCoachReply(latest, resolvedProfile);
  }

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL ?? "gpt-5.5",
      instructions: [
        "You are HoopMind, a supportive AI basketball development coach.",
        "Answer basketball questions, explain drills, and give practical improvement advice.",
        "Adapt advice to the player's weaknesses, goals, position, skill level, and available equipment.",
        "Stay focused on Phase 1 coaching. Do not mention social feeds, leaderboards, payments, notifications, computer vision, or advanced analytics.",
        `Player profile: ${JSON.stringify(resolvedProfile)}`
      ].join("\n"),
      input: messages.map((message) => ({
        role: message.role,
        content: message.content
      })),
      text: {
        verbosity: "medium"
      }
    } as never);

    return response.output_text;
  } catch (error) {
    console.error("OpenAI coach chat failed:", error);
    return fallbackCoachReply(latest, resolvedProfile);
  }
}

function fallbackCoachReply(message: string, profile: PlayerProfile) {
  const lower = message.toLowerCase();
  const weakness = profile.weaknesses[0] ?? "consistency";

  if (lower.includes("shoot")) {
    return `For shooting, keep today's goal simple: same base, same pocket, same finish. Since ${weakness.toLowerCase()} is a focus, take 25 close makes first, then move back only when your release feels repeatable. Track makes and misses so your confidence comes from evidence.`;
  }

  if (lower.includes("handle") || lower.includes("dribble") || lower.includes("weak hand")) {
    return `Build your handle with pressure, not just patterns. Go 30 seconds weak-hand pounds, 30 seconds retreat dribbles, then 30 seconds attack moves. Eyes up the whole time. For a ${profile.position}, the ball has to feel calm before the defense does.`;
  }

  if (lower.includes("finish") || lower.includes("layup")) {
    return "Work finishes from both lane lines: inside-hand, outside-hand, then a floater. Your cue is balance before touch. If you drift, reset your angle and win the final two steps.";
  }

  return `Here is the coaching lens: pick one weakness, make it measurable, and train it at game speed. Today, put extra attention on ${weakness.toLowerCase()}. Give me your last workout result and I will tune the next drill block.`;
}
