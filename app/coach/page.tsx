import { AppShell } from "@/components/layout/app-shell";
import { CoachChat } from "@/components/coach/coach-chat";

export default function CoachPage() {
  return (
    <AppShell title="AI Coach" eyebrow="Advice">
      <CoachChat />
    </AppShell>
  );
}
