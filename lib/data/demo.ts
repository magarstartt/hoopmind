import type { PlayerProfile, ProgressMetric } from "@/types/hoopmind";

export const demoProfile: PlayerProfile = {
  name: "Hooper",
  age: 16,
  skill_level: "Intermediate",
  position: "SG",
  weaknesses: ["Weak hand", "Shooting consistency"],
  goal: "Build a reliable scoring package and stronger on-ball confidence.",
  practice_duration: 45,
  equipment_access: ["Ball", "Hoop", "Cones", "Court"]
};

export const demoProgress: ProgressMetric = {
  total_sessions: 0,
  streak: 0,
  shooting_score: 0,
  ball_handling_score: 0
};

export const weeklyProgress = [
  { day: "Mon", minutes: 0, makes: 0 },
  { day: "Tue", minutes: 0, makes: 0 },
  { day: "Wed", minutes: 0, makes: 0 },
  { day: "Thu", minutes: 0, makes: 0 },
  { day: "Fri", minutes: 0, makes: 0 },
  { day: "Sat", minutes: 0, makes: 0 },
  { day: "Sun", minutes: 0, makes: 0 }
];

export const previewWeeklyProgress = [
  { day: "Mon", minutes: 42, makes: 38 },
  { day: "Tue", minutes: 35, makes: 31 },
  { day: "Wed", minutes: 48, makes: 47 },
  { day: "Thu", minutes: 25, makes: 22 },
  { day: "Fri", minutes: 45, makes: 44 },
  { day: "Sat", minutes: 52, makes: 51 },
  { day: "Sun", minutes: 30, makes: 29 }
];

export const skillProgress = [
  { skill: "Shooting", score: 0 },
  { skill: "Handle", score: 0 },
  { skill: "Finishing", score: 0 },
  { skill: "Defense", score: 0 },
  { skill: "Conditioning", score: 0 }
];

export const recentSessions: Array<{
  title: string;
  duration: number;
  completed: boolean;
  date: string;
}> = [];

export const motivationalQuotes = [
  "Stack sharp reps. Confidence follows evidence.",
  "Win the next possession before you worry about the next level.",
  "Feet set, eyes calm, finish the rep.",
  "Your weak hand is not weak. It is under-trained."
];
