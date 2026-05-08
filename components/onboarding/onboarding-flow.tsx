"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { saveOnboardingProfile } from "@/app/actions/onboarding";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { equipmentOptions, weaknessOptions } from "@/lib/data/drills";
import { demoProfile } from "@/lib/data/demo";
import { usePlayerProfile } from "@/hooks/use-player-profile";
import type { PlayerProfile, Position, SkillLevel } from "@/types/hoopmind";

const skillLevels: SkillLevel[] = ["Beginner", "Intermediate", "Advanced"];
const positions: Position[] = ["PG", "SG", "SF", "PF", "C"];

export function OnboardingFlow() {
  const router = useRouter();
  const { setProfile } = usePlayerProfile();
  const [step, setStep] = useState(0);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [profile, setDraft] = useState<PlayerProfile>({
    ...demoProfile,
    name: "",
    age: 16,
    weaknesses: ["Weak hand"],
    goal: "",
    equipment_access: ["Ball", "Hoop", "Court"]
  });

  const progress = ((step + 1) / 3) * 100;

  function updateProfile(patch: Partial<PlayerProfile>) {
    setDraft((current) => ({ ...current, ...patch }));
  }

  function toggleArray(key: "weaknesses" | "equipment_access", value: string) {
    setDraft((current) => {
      const selected = current[key].includes(value)
        ? current[key].filter((item) => item !== value)
        : [...current[key], value];

      return { ...current, [key]: selected };
    });
  }

  function submit() {
    setError("");

    if (!profile.name.trim() || !profile.goal.trim()) {
      setError("Add your name and goal so HoopMind can tune the plan.");
      return;
    }

    startTransition(async () => {
      setProfile(profile);
      const result = await saveOnboardingProfile(profile);

      if (!result.ok) {
        setError(result.message ?? "Could not save profile.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    });
  }

  return (
    <main className="min-h-screen bg-background bg-radial-court px-4 py-8">
      <div className="fixed inset-0 -z-10 bg-court-grid bg-[length:44px_44px] opacity-[0.07]" />
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-primary">
            Player setup
          </p>
          <h1 className="mt-2 font-display text-5xl font-semibold tracking-normal">
            Build your training profile.
          </h1>
          <div className="mt-5">
            <Progress value={progress} />
          </div>
        </div>

        <Card className="overflow-hidden">
          <div className="border-b border-white/10 p-5">
            <p className="text-sm text-muted-foreground">Step {step + 1} of 3</p>
            <h2 className="mt-1 font-display text-3xl font-semibold">
              {step === 0 && "Player basics"}
              {step === 1 && "Skill profile"}
              {step === 2 && "Training setup"}
            </h2>
          </div>

          <div className="grid gap-5 p-5">
            {step === 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Player name">
                  <Input
                    value={profile.name}
                    onChange={(event) => updateProfile({ name: event.target.value })}
                    placeholder="Your name"
                  />
                </Field>
                <Field label="Age">
                  <Input
                    type="number"
                    min={8}
                    max={80}
                    value={profile.age}
                    onChange={(event) => updateProfile({ age: Number(event.target.value) })}
                  />
                </Field>
                <Field label="Skill level" className="md:col-span-2">
                  <Segmented
                    options={skillLevels}
                    value={profile.skill_level}
                    onChange={(value) => updateProfile({ skill_level: value as SkillLevel })}
                  />
                </Field>
                <Field label="Position" className="md:col-span-2">
                  <Segmented
                    options={positions}
                    value={profile.position}
                    onChange={(value) => updateProfile({ position: value as Position })}
                  />
                </Field>
              </div>
            ) : null}

            {step === 1 ? (
              <div className="grid gap-5">
                <Field label="Weaknesses" hint="Pick the areas HoopMind should emphasize.">
                  <OptionGrid
                    options={weaknessOptions}
                    selected={profile.weaknesses}
                    onToggle={(value) => toggleArray("weaknesses", value)}
                  />
                </Field>
                <Field label="Primary goal">
                  <Textarea
                    value={profile.goal}
                    onChange={(event) => updateProfile({ goal: event.target.value })}
                    placeholder="Example: Become a more consistent scorer off the dribble."
                  />
                </Field>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="grid gap-5">
                <Field label="Practice duration">
                  <div className="grid gap-3">
                    <input
                      type="range"
                      min={20}
                      max={90}
                      step={5}
                      value={profile.practice_duration}
                      onChange={(event) =>
                        updateProfile({ practice_duration: Number(event.target.value) })
                      }
                      className="accent-primary"
                    />
                    <p className="font-display text-3xl font-semibold">
                      {profile.practice_duration} minutes
                    </p>
                  </div>
                </Field>
                <Field label="Equipment access">
                  <OptionGrid
                    options={equipmentOptions}
                    selected={profile.equipment_access}
                    onToggle={(value) => toggleArray("equipment_access", value)}
                  />
                </Field>
              </div>
            ) : null}

            {error ? (
              <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm">
                {error}
              </p>
            ) : null}
          </div>

          <div className="flex justify-between gap-3 border-t border-white/10 p-5">
            <Button
              type="button"
              variant="secondary"
              disabled={step === 0 || isPending}
              onClick={() => setStep((current) => Math.max(0, current - 1))}
            >
              Back
            </Button>
            {step < 2 ? (
              <Button type="button" onClick={() => setStep((current) => current + 1)}>
                Continue <ArrowRight />
              </Button>
            ) : (
              <Button type="button" onClick={submit} disabled={isPending}>
                {isPending ? <Loader2 className="animate-spin" /> : <Check />}
                Save profile
              </Button>
            )}
          </div>
        </Card>
      </div>
    </main>
  );
}

function Segmented({
  options,
  value,
  onChange
}: {
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
            value === option
              ? "border-primary bg-primary text-primary-foreground shadow-glow"
              : "border-white/10 bg-white/[0.035] text-muted-foreground hover:bg-white/10 hover:text-foreground"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function OptionGrid({
  options,
  selected,
  onToggle
}: {
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {options.map((option) => {
        const active = selected.includes(option);
        return (
          <button
            key={option}
            type="button"
            onClick={() => onToggle(option)}
            className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold transition ${
              active
                ? "border-primary bg-primary/15 text-primary"
                : "border-white/10 bg-white/[0.035] text-muted-foreground hover:bg-white/10 hover:text-foreground"
            }`}
          >
            {option}
            {active ? <Check className="size-4" /> : null}
          </button>
        );
      })}
    </div>
  );
}
