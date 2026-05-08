# HoopMind

HoopMind is a Phase 1 MVP for an AI-powered basketball training app. It includes a premium dark sports UI, Supabase auth/database integration, OpenAI-generated workouts, a practice session logger, progress views, and an AI coach chat.

## Tech

- Next.js 15 App Router
- TypeScript
- Tailwind CSS
- shadcn/ui-style local components
- Supabase auth and database
- OpenAI Responses API integration
- Recharts

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.local.example` to `.env.local` and add:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   OPENAI_API_KEY=
   OPENAI_MODEL=gpt-5.5
   ```

3. Run `supabase/schema.sql` in the Supabase SQL editor.

4. Start the app:

   ```bash
   npm run dev
   ```

Without environment variables, the app runs in demo mode with local profile storage and deterministic workout/chat fallbacks.
