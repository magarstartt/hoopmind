"use client";

import { FormEvent, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Brain, Loader2, Mail, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { createClientSupabaseClient } from "@/lib/supabase/client";

export function AuthForm() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    startTransition(async () => {
      const supabase = createClientSupabaseClient();

      if (!supabase) {
        window.localStorage.setItem("hoopmind.demoAuth", "true");
        router.push("/onboarding");
        return;
      }

      const result =
        mode === "login"
          ? await supabase.auth.signInWithPassword({ email, password })
          : await supabase.auth.signUp({ email, password });

      if (result.error) {
        setMessage(result.error.message);
        return;
      }

      router.push(mode === "signup" ? "/onboarding" : "/dashboard");
      router.refresh();
    });
  }

  return (
    <main className="grid min-h-screen place-items-center bg-background bg-radial-court px-4 py-10">
      <div className="fixed inset-0 -z-10 bg-court-grid bg-[length:44px_44px] opacity-[0.07]" />
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          HoopMind
        </Link>
        <Card className="overflow-hidden">
          <div className="border-b border-white/10 p-6">
            <div className="mb-5 grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground shadow-glow">
              <Brain className="size-5" />
            </div>
            <h1 className="font-display text-4xl font-semibold">
              {mode === "login" ? "Welcome back." : "Start training."}
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {mode === "login"
                ? "Log in to keep your workouts and progress synced."
                : "Create your player account and build your first profile."}
            </p>
          </div>

          <form onSubmit={onSubmit} className="grid gap-4 p-6">
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-white/[0.04] p-1">
              {(["login", "signup"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setMode(item)}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                    mode === item
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-white/10 hover:text-foreground"
                  }`}
                >
                  {item === "login" ? "Log in" : "Sign up"}
                </button>
              ))}
            </div>

            <Field label="Email">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  className="pl-10"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  placeholder="you@example.com"
                />
              </div>
            </Field>

            <Field label="Password">
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  className="pl-10"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  minLength={6}
                  placeholder="••••••••"
                />
              </div>
            </Field>

            {message ? (
              <p className="rounded-xl border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive-foreground">
                {message}
              </p>
            ) : null}

            <Button type="submit" size="lg" disabled={isPending}>
              {isPending ? <Loader2 className="animate-spin" /> : null}
              {mode === "login" ? "Log in" : "Create account"}
            </Button>
          </form>
        </Card>
      </div>
    </main>
  );
}
