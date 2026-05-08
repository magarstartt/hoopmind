"use client";

import { FormEvent, useRef, useState, useTransition } from "react";
import { Bot, Loader2, Send, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { usePlayerProfile } from "@/hooks/use-player-profile";
import type { ChatMessage } from "@/types/hoopmind";

const starterMessages: ChatMessage[] = [
  {
    role: "assistant",
    content:
      "I’m HoopMind. Ask me about your shot, handle, finishing, defense, conditioning, or how to attack today’s workout."
  }
];

const prompts = [
  "How do I fix my weak hand?",
  "Give me a shooting routine for consistency.",
  "Explain closeout defense.",
  "Motivate me before practice."
];

export function CoachChat() {
  const { profile } = usePlayerProfile();
  const [messages, setMessages] = useState<ChatMessage[]>(starterMessages);
  const [input, setInput] = useState("");
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function sendMessage(event?: FormEvent<HTMLFormElement>, forced?: string) {
    event?.preventDefault();
    const content = (forced ?? input).trim();
    if (!content) return;

    const nextMessages: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setInput("");

    startTransition(async () => {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages, profile })
      });
      const data = (await response.json()) as { message: ChatMessage };
      setMessages((current) => [...current, data.message]);
    });
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[0.78fr_1.22fr]">
      <Card className="p-5">
        <Badge>Coach profile</Badge>
        <h2 className="mt-3 font-display text-3xl font-semibold">{profile.position} development</h2>
        <p className="mt-3 leading-7 text-muted-foreground">
          HoopMind tunes advice around your skill level, goals, duration, equipment, and weak spots.
        </p>
        <div className="mt-5 grid gap-3">
          {profile.weaknesses.map((weakness) => (
            <button
              key={weakness}
              type="button"
              onClick={() => sendMessage(undefined, `Help me improve ${weakness.toLowerCase()}.`)}
              className="rounded-xl border border-white/10 bg-white/[0.035] px-4 py-3 text-left text-sm font-semibold transition hover:border-primary/30 hover:bg-primary/10"
            >
              {weakness}
            </button>
          ))}
        </div>
      </Card>

      <Card className="flex min-h-[72vh] flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 p-5">
          <div>
            <Badge variant="cyan">AI Coach</Badge>
            <h2 className="mt-3 font-display text-3xl font-semibold">HoopMind Chat</h2>
          </div>
          <Bot className="size-7 text-court-cyan" />
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((message, index) => {
            const assistant = message.role === "assistant";
            return (
              <div
                key={`${message.role}-${index}`}
                className={`flex gap-3 ${assistant ? "justify-start" : "justify-end"}`}
              >
                {assistant ? (
                  <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <Bot className="size-4" />
                  </div>
                ) : null}
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                    assistant
                      ? "border border-white/10 bg-white/[0.045] text-foreground"
                      : "bg-primary text-primary-foreground"
                  }`}
                >
                  {message.content}
                </div>
                {!assistant ? (
                  <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-court-cyan/10 text-court-cyan">
                    <User className="size-4" />
                  </div>
                ) : null}
              </div>
            );
          })}
          {isPending ? (
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-primary" />
              Coach is watching the tape in its head...
            </div>
          ) : null}
        </div>

        <div className="border-t border-white/10 p-4">
          <div className="mb-3 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            {prompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(undefined, prompt)}
                className="shrink-0 rounded-full border border-white/10 bg-white/[0.035] px-3 py-1.5 text-xs text-muted-foreground transition hover:border-primary/30 hover:text-foreground"
              >
                {prompt}
              </button>
            ))}
          </div>
          <form ref={formRef} onSubmit={sendMessage} className="flex gap-3">
            <Textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask your coach..."
              className="min-h-12 resize-none"
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  formRef.current?.requestSubmit();
                }
              }}
            />
            <Button type="submit" size="icon" disabled={isPending || !input.trim()} aria-label="Send">
              <Send />
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
