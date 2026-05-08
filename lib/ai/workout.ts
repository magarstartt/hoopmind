import OpenAI from "openai";
import { drillLibrary } from "@/lib/data/drills";
import { demoProfile } from "@/lib/data/demo";
import type { Drill, PlayerProfile, WorkoutPlan, WorkoutSection } from "@/types/hoopmind";

type GenerateWorkoutInput = {
  profile?: PlayerProfile | null;
  drills?: Drill[];
  previousSessions?: Array<{ created_at: string; duration: number; completed: boolean }>;
};

const workoutJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["title", "totalDuration", "motivation", "weaknessFocus", "sections"],
  properties: {
    title: { type: "string" },
    totalDuration: { type: "number" },
    motivation: { type: "string" },
    weaknessFocus: {
      type: "array",
      items: { type: "string" }
    },
    sections: {
      type: "array",
      minItems: 5,
      maxItems: 5,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "focus", "duration", "drills"],
        properties: {
          title: { type: "string" },
          focus: { type: "string" },
          duration: { type: "number" },
          drills: {
            type: "array",
            minItems: 1,
            maxItems: 3,
            items: {
              type: "object",
              additionalProperties: false,
              required: [
                "drillId",
                "name",
                "category",
                "duration",
                "reps",
                "coachingCue",
                "instructions"
              ],
              properties: {
                drillId: { type: "string" },
                name: { type: "string" },
                category: { type: "string" },
                duration: { type: "number" },
                reps: { type: "string" },
                coachingCue: { type: "string" },
                instructions: { type: "string" }
              }
            }
          }
        }
      }
    }
  }
};

export async function generatePersonalizedWorkout({
  profile = demoProfile,
  drills = drillLibrary,
  previousSessions = []
}: GenerateWorkoutInput): Promise<WorkoutPlan> {
  const resolvedProfile = profile ?? demoProfile;
  const resolvedDrills = drills.length ? drills : drillLibrary;

  if (!process.env.OPENAI_API_KEY) {
    return buildFallbackWorkout(resolvedProfile, resolvedDrills);
  }

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL ?? "gpt-5.5",
      instructions:
        "You are HoopMind, an expert basketball development coach. Generate realistic, progressive, safe workouts using only provided drill IDs. Keep the tone supportive, athletic, and precise.",
      input: [
        {
          role: "user",
          content: JSON.stringify({
            task: "Create today's personalized basketball workout.",
            constraints: {
              sections: ["Warmup", "Ball Handling", "Shooting", "Finishing", "Conditioning"],
              targetDurationMinutes: resolvedProfile.practice_duration,
              useOnlyProvidedDrills: true,
              avoidComputerVisionOrAdvancedAnalytics: true,
              phase: "Phase 1 MVP"
            },
            player: resolvedProfile,
            previousSessions,
            availableDrills: resolvedDrills.map((drill) => ({
              id: drill.id,
              name: drill.name,
              category: drill.category,
              difficulty: drill.difficulty,
              duration: drill.duration,
              instructions: drill.instructions,
              equipment: drill.equipment,
              focus_area: drill.focus_area
            }))
          })
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "hoopmind_workout_plan",
          strict: true,
          schema: workoutJsonSchema
        }
      }
    } as never);

    const outputText = response.output_text;
    const parsed = JSON.parse(outputText) as Omit<WorkoutPlan, "id" | "date">;

    return normalizeWorkoutPlan(parsed, resolvedProfile, resolvedDrills);
  } catch (error) {
    console.error("OpenAI workout generation failed:", error);
    return buildFallbackWorkout(resolvedProfile, resolvedDrills);
  }
}

function normalizeWorkoutPlan(
  plan: Omit<WorkoutPlan, "id" | "date">,
  profile: PlayerProfile,
  drills: Drill[]
): WorkoutPlan {
  const drillMap = new Map(drills.map((drill) => [drill.id, drill]));
  const sections = plan.sections.map((section) => ({
    ...section,
    drills: section.drills.map((workoutDrill) => {
      const source = drillMap.get(workoutDrill.drillId);
      return {
        ...workoutDrill,
        drillId: source?.id ?? workoutDrill.drillId,
        name: source?.name ?? workoutDrill.name,
        duration: Math.max(3, Math.round(workoutDrill.duration)),
        instructions: source?.instructions ?? workoutDrill.instructions
      };
    })
  }));

  return {
    id: `workout-${new Date().toISOString().slice(0, 10)}`,
    date: new Date().toISOString(),
    title: plan.title || `${profile.position} Skill Build`,
    totalDuration: Math.max(20, Math.round(plan.totalDuration || profile.practice_duration)),
    motivation: plan.motivation || "Sharp reps today. Make every minute count.",
    weaknessFocus: plan.weaknessFocus?.length ? plan.weaknessFocus : profile.weaknesses,
    sections
  };
}

export function buildFallbackWorkout(profile: PlayerProfile, drills: Drill[]): WorkoutPlan {
  const target = profile.practice_duration;
  const pool = drills
    .filter((drill) => drill.difficulty !== "Advanced" || profile.skill_level === "Advanced")
    .filter((drill) =>
      drill.equipment.every(
        (item) =>
          item === "None" ||
          profile.equipment_access.includes(item) ||
          (item === "Cones" && profile.equipment_access.includes("Court"))
      )
    );

  const preferred = [...pool].sort((a, b) => {
    const aWeakness = profile.weaknesses.some((weakness) =>
      `${a.focus_area} ${a.name}`.toLowerCase().includes(weakness.toLowerCase())
    );
    const bWeakness = profile.weaknesses.some((weakness) =>
      `${b.focus_area} ${b.name}`.toLowerCase().includes(weakness.toLowerCase())
    );
    return Number(bWeakness) - Number(aWeakness);
  });

  const sections: WorkoutSection[] = [
    sectionFromCategory("Warmup", "Movement prep and touch rhythm", 6, [
      {
        drillId: "cond-core-jump",
        name: "Core and Pop Finisher",
        category: "Warmup",
        duration: 6,
        reps: "3 rounds",
        coachingCue: "Wake up your feet before you chase speed.",
        instructions:
          "Move through quick feet, light jumps, and core taps. Stay springy and controlled."
      }
    ]),
    categorySection(preferred, "Ball Handling", "Build pressure-proof control", target),
    categorySection(preferred, "Shooting", "Create repeatable makes", target),
    categorySection(preferred, "Finishing", "Score through angles and balance", target),
    categorySection(preferred, "Conditioning", "Finish with game-speed stamina", target)
  ];

  const currentDuration = sections.reduce((sum, section) => sum + section.duration, 0);
  const scale = target / currentDuration;
  const balancedSections = sections.map((section, index) => {
    if (index === 0) return section;

    const duration = Math.max(5, Math.round(section.duration * scale));
    return {
      ...section,
      duration,
      drills: section.drills.map((drill) => ({
        ...drill,
        duration: Math.max(4, Math.round(drill.duration * scale))
      }))
    };
  });

  return {
    id: `demo-workout-${new Date().toISOString().slice(0, 10)}`,
    title: `${profile.position} ${profile.skill_level} Skill Builder`,
    date: new Date().toISOString(),
    totalDuration: balancedSections.reduce((sum, section) => sum + section.duration, 0),
    motivation: "No wasted reps today. Move with pace, track the details, and stack proof.",
    weaknessFocus: profile.weaknesses,
    sections: balancedSections
  };
}

function categorySection(
  drills: Drill[],
  category: WorkoutSection["drills"][number]["category"],
  focus: string,
  targetDuration: number
): WorkoutSection {
  const categoryDrills = drills.filter((drill) => drill.category === category).slice(0, 2);
  const fallback = drillLibrary.filter((drill) => drill.category === category).slice(0, 2);
  const selected = categoryDrills.length ? categoryDrills : fallback;
  const duration = Math.max(7, Math.round(targetDuration * 0.2));

  return sectionFromCategory(category, focus, duration, selected.map(drillToWorkoutDrill));
}

function sectionFromCategory(
  title: string,
  focus: string,
  duration: number,
  drills: WorkoutSection["drills"]
): WorkoutSection {
  return { title, focus, duration, drills };
}

function drillToWorkoutDrill(drill: Drill): WorkoutSection["drills"][number] {
  return {
    drillId: drill.id,
    name: drill.name,
    category: drill.category,
    duration: drill.duration,
    reps: drill.category === "Shooting" ? "Track makes and misses" : "Quality reps",
    coachingCue: cueForFocus(drill.focus_area),
    instructions: drill.instructions
  };
}

function cueForFocus(focus: string) {
  if (focus.toLowerCase().includes("weak")) return "Stay low and trust the off hand.";
  if (focus.toLowerCase().includes("shoot")) return "Same base, same release, every rep.";
  if (focus.toLowerCase().includes("condition")) return "Breathe early so your legs stay honest.";
  if (focus.toLowerCase().includes("def")) return "Win the first slide with your chest.";
  return "Control the pace before you turn it up.";
}
