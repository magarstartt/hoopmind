import { Flame } from "lucide-react";

export function StreakFlame({ streak }: { streak: number }) {
  return (
    <div className="relative grid size-12 place-items-center rounded-2xl border border-primary/30 bg-primary/10">
      <span className="absolute inset-0 rounded-2xl bg-primary/20 blur-xl" />
      <Flame className="relative size-6 animate-flame fill-primary text-primary" />
      <span className="absolute -right-2 -top-2 rounded-full bg-court-lime px-1.5 py-0.5 text-[10px] font-black text-black">
        {streak}
      </span>
    </div>
  );
}
