import { cn } from "@/lib/utils";

const days = Array.from({ length: 28 }, (_, index) => {
  const intensity = 0;
  return { day: index + 1, intensity };
});

export function PracticeCalendar() {
  return (
    <div className="grid grid-cols-7 gap-2">
      {days.map((day) => (
        <div
          key={day.day}
          className={cn(
            "aspect-square rounded-lg border border-white/10 text-[10px]",
            day.intensity === 0 && "bg-white/[0.04]",
            day.intensity === 1 && "bg-primary/15",
            day.intensity === 2 && "bg-primary/35 shadow-glow",
            day.intensity === 3 && "bg-court-lime/70 text-black"
          )}
          title={`Day ${day.day}`}
        />
      ))}
    </div>
  );
}
