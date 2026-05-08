import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = "orange"
}: {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone?: "orange" | "cyan" | "lime";
}) {
  const toneClass = {
    orange: "bg-primary/[0.12] text-primary border-primary/25",
    cyan: "bg-court-cyan/10 text-court-cyan border-court-cyan/25",
    lime: "bg-court-lime/10 text-court-lime border-court-lime/25"
  }[tone];

  return (
    <Card className="p-4 transition duration-200 hover:-translate-y-1 hover:border-primary/30">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 font-display text-3xl font-semibold">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
        </div>
        <div className={cn("rounded-xl border p-2.5", toneClass)}>
          <Icon className="size-5" />
        </div>
      </div>
    </Card>
  );
}
