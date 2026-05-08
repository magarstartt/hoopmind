import { AppShell } from "@/components/layout/app-shell";
import { PracticeSessionClient } from "@/components/session/practice-session-client";

export default function SessionPage() {
  return (
    <AppShell title="Practice Session" eyebrow="Train">
      <PracticeSessionClient />
    </AppShell>
  );
}
