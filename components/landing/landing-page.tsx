import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Brain,
  CheckCircle2,
  Dumbbell,
  MessageCircle,
  Play,
  Timer
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { WeeklyProgressChart } from "@/components/charts/weekly-progress-chart";
import { previewWeeklyProgress } from "@/lib/data/demo";

const features = [
  {
    title: "Daily AI workouts",
    description: "Practice blocks adapt around your level, goals, equipment, and weak spots.",
    icon: Brain
  },
  {
    title: "Skill-first tracking",
    description: "Log sessions, shooting makes, misses, notes, and completion in one flow.",
    icon: BarChart3
  },
  {
    title: "Coach in your pocket",
    description: "Ask for drill explanations, scoring advice, and motivation between workouts.",
    icon: MessageCircle
  }
];

const steps = [
  "Build your player profile",
  "Generate today's practice",
  "Train and log the details",
  "Let HoopMind tune the next rep"
];

export function LandingPage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="relative isolate flex min-h-[86svh] overflow-hidden">
        <Image
          src="/images/hoopmind-hero.png"
          alt="Futuristic basketball court with orange training lights"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(6,7,10,0.96),rgba(6,7,10,0.72)_44%,rgba(6,7,10,0.18)_82%)]" />
        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-background to-transparent" />

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col justify-between px-4 py-6 sm:px-6 lg:px-8">
          <nav className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground shadow-glow">
                <Brain className="size-5" />
              </span>
              <span className="font-display text-2xl font-semibold">HoopMind</span>
            </Link>
            <div className="hidden items-center gap-3 sm:flex">
              <Button asChild variant="ghost">
                <Link href="/auth">Sign In</Link>
              </Button>
              <Button asChild>
                <Link href="/onboarding">Start Training</Link>
              </Button>
            </div>
          </nav>

          <div className="max-w-3xl pb-8 pt-20 sm:pt-28 lg:pt-36">
            <Badge className="mb-5">AI-powered player development</Badge>
            <h1 className="text-balance font-display text-6xl font-semibold leading-[0.95] tracking-normal sm:text-7xl lg:text-8xl">
              Train Smarter. Hoop Better.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground sm:text-xl">
              Your AI basketball coach for daily drills, progress tracking, and skill development.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/onboarding">
                  Start Training <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/dashboard">
                  <Play /> View Demo
                </Link>
              </Button>
            </div>
          </div>

          <div className="grid max-w-4xl gap-3 pb-4 sm:grid-cols-3">
            {[
              ["45", "minute plans"],
              ["25", "seeded drills"],
              ["5", "skill tracks"]
            ].map(([value, label]) => (
              <div
                key={label}
                className="rounded-2xl border border-white/10 bg-black/35 p-4 backdrop-blur-md"
              >
                <p className="font-display text-3xl font-semibold">{value}</p>
                <p className="text-sm text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto grid max-w-7xl gap-4 px-4 py-12 sm:px-6 lg:grid-cols-3 lg:px-8">
        {features.map((feature) => (
          <Card
            key={feature.title}
            className="p-5 transition duration-200 hover:-translate-y-1 hover:border-primary/30"
          >
            <div className="mb-5 grid size-12 place-items-center rounded-xl border border-primary/25 bg-primary/10 text-primary">
              <feature.icon className="size-5" />
            </div>
            <h2 className="font-display text-2xl font-semibold">{feature.title}</h2>
            <p className="mt-3 leading-7 text-muted-foreground">{feature.description}</p>
          </Card>
        ))}
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <div>
          <Badge variant="cyan">How it works</Badge>
          <h2 className="mt-4 font-display text-4xl font-semibold tracking-normal">
            A coach loop for the daily grind.
          </h2>
          <p className="mt-4 leading-7 text-muted-foreground">
            HoopMind keeps the MVP focused on solo training: profile, practice, progress, and advice.
          </p>
        </div>
        <div className="grid gap-3">
          {steps.map((step, index) => (
            <div
              key={step}
              className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.035] p-4"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-sm font-black text-primary-foreground">
                {index + 1}
              </span>
              <p className="font-medium">{step}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8">
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/10 p-5">
            <div>
              <Badge>Practice preview</Badge>
              <h2 className="mt-3 font-display text-3xl font-semibold">Today&apos;s workout</h2>
            </div>
            <Timer className="size-7 text-primary" />
          </div>
          <div className="grid gap-4 p-5">
            {[
              ["Warmup", "Movement prep", 15],
              ["Ball Handling", "Weak-hand control", 38],
              ["Shooting", "Catch-and-shoot rhythm", 62],
              ["Finishing", "Lane touch", 78]
            ].map(([label, focus, value]) => (
              <div key={label}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-medium">{label}</span>
                  <span className="text-muted-foreground">{focus}</span>
                </div>
                <Progress value={Number(value)} />
              </div>
            ))}
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/10 p-5">
            <div>
              <Badge variant="cyan">AI coaching preview</Badge>
              <h2 className="mt-3 font-display text-3xl font-semibold">Coach notes</h2>
            </div>
            <Dumbbell className="size-7 text-court-cyan" />
          </div>
          <div className="grid gap-4 p-5">
            <div className="rounded-2xl bg-white/[0.045] p-4">
              <p className="text-sm leading-6 text-muted-foreground">
                “Your weak hand work is trending up. Keep the ball outside your frame on drives and
                finish the final two steps with balance.”
              </p>
            </div>
            <WeeklyProgressChart data={previewWeeklyProgress} />
            <div className="flex items-center gap-2 text-sm text-court-lime">
              <CheckCircle2 className="size-4" />
              Phase 1 scope: solo training, progress, and coaching.
            </div>
          </div>
        </Card>
      </section>
    </main>
  );
}
