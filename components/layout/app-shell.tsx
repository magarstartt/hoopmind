import Link from "next/link";
import { Brain, Dumbbell, Home, LineChart, MessageCircle, Timer } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/session", label: "Practice", icon: Timer },
  { href: "/progress", label: "Progress", icon: LineChart },
  { href: "/coach", label: "Coach", icon: MessageCircle }
];

export function AppShell({
  children,
  title,
  eyebrow,
  action
}: {
  children: React.ReactNode;
  title: string;
  eyebrow?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background bg-radial-court">
      <div className="fixed inset-0 -z-10 bg-court-grid bg-[length:44px_44px] opacity-[0.07]" />
      <aside className="fixed left-4 top-4 z-30 hidden h-[calc(100vh-2rem)] w-20 flex-col items-center justify-between rounded-2xl border border-white/10 bg-black/45 py-5 backdrop-blur-xl lg:flex">
        <Link
          href="/"
          className="grid size-11 place-items-center rounded-xl bg-primary text-primary-foreground shadow-glow"
          aria-label="HoopMind home"
        >
          <Brain className="size-5" />
        </Link>
        <nav className="grid gap-3">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group relative grid size-11 place-items-center rounded-xl text-muted-foreground transition hover:bg-white/10 hover:text-foreground"
              aria-label={item.label}
            >
              <item.icon className="size-5" />
              <span className="pointer-events-none absolute left-14 rounded-lg border border-white/10 bg-black px-2 py-1 text-xs opacity-0 shadow-xl transition group-hover:opacity-100">
                {item.label}
              </span>
            </Link>
          ))}
        </nav>
        <Dumbbell className="size-5 text-primary" />
      </aside>

      <main className="mx-auto w-full max-w-7xl px-4 pb-24 pt-5 sm:px-6 lg:pl-28 lg:pr-8">
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {eyebrow ? (
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-primary">
                {eyebrow}
              </p>
            ) : null}
            <h1 className="font-display text-4xl font-semibold tracking-normal sm:text-5xl">
              {title}
            </h1>
          </div>
          {action}
        </header>
        {children}
      </main>

      <nav className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-4 rounded-2xl border border-white/10 bg-black/80 p-2 backdrop-blur-xl lg:hidden">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-xs text-muted-foreground transition hover:bg-white/10 hover:text-foreground"
            )}
          >
            <item.icon className="size-4" />
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
