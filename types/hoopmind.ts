export type SkillLevel = "Beginner" | "Intermediate" | "Advanced";
export type Position = "PG" | "SG" | "SF" | "PF" | "C";
export type DrillCategory =
  | "Shooting"
  | "Ball Handling"
  | "Finishing"
  | "Defense"
  | "Conditioning";

export type Difficulty = "Beginner" | "Intermediate" | "Advanced";

export type PlayerProfile = {
  id?: string;
  name: string;
  age: number;
  skill_level: SkillLevel;
  position: Position;
  weaknesses: string[];
  goal: string;
  practice_duration: number;
  equipment_access: string[];
};

export type Drill = {
  id: string;
  name: string;
  category: DrillCategory;
  difficulty: Difficulty;
  duration: number;
  instructions: string;
  equipment: string[];
  focus_area: string;
};

export type WorkoutDrill = {
  drillId: string;
  name: string;
  category: DrillCategory | "Warmup";
  duration: number;
  reps?: string;
  coachingCue: string;
  instructions: string;
};

export type WorkoutSection = {
  title: string;
  focus: string;
  duration: number;
  drills: WorkoutDrill[];
};

export type WorkoutPlan = {
  id: string;
  title: string;
  date: string;
  totalDuration: number;
  motivation: string;
  weaknessFocus: string[];
  sections: WorkoutSection[];
};

export type PracticeLogPayload = {
  workout: WorkoutPlan;
  notes: string;
  shootingMakes: number;
  shootingMisses: number;
  completedDrillIds: string[];
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type ProgressMetric = {
  user_id?: string;
  total_sessions: number;
  streak: number;
  shooting_score: number;
  ball_handling_score: number;
};
