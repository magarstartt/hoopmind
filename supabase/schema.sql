-- HoopMind Phase 1 MVP schema
-- Run this in the Supabase SQL editor, then paste the seed block below it.

create extension if not exists pgcrypto;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  age integer not null check (age between 8 and 80),
  skill_level text not null check (skill_level in ('Beginner', 'Intermediate', 'Advanced')),
  position text not null check (position in ('PG', 'SG', 'SF', 'PF', 'C')),
  weaknesses text[] not null default '{}',
  goal text not null,
  practice_duration integer not null check (practice_duration between 10 and 180),
  equipment_access text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.drills (
  id text primary key,
  name text not null,
  category text not null check (category in ('Shooting', 'Ball Handling', 'Finishing', 'Defense', 'Conditioning')),
  difficulty text not null check (difficulty in ('Beginner', 'Intermediate', 'Advanced')),
  duration integer not null check (duration > 0),
  instructions text not null,
  equipment text[] not null default '{}',
  focus_area text not null
);

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  duration integer not null check (duration > 0),
  completed boolean not null default false,
  notes text,
  shooting_makes integer not null default 0,
  shooting_misses integer not null default 0
);

create table if not exists public.session_drills (
  session_id uuid not null references public.sessions(id) on delete cascade,
  drill_id text not null references public.drills(id),
  reps text,
  duration integer not null check (duration > 0),
  completed boolean not null default false,
  primary key (session_id, drill_id)
);

create table if not exists public.progress_metrics (
  user_id uuid primary key references public.users(id) on delete cascade,
  total_sessions integer not null default 0,
  streak integer not null default 0,
  shooting_score integer not null default 50 check (shooting_score between 0 and 100),
  ball_handling_score integer not null default 50 check (ball_handling_score between 0 and 100),
  updated_at timestamptz not null default now()
);

alter table public.users enable row level security;
alter table public.drills enable row level security;
alter table public.sessions enable row level security;
alter table public.session_drills enable row level security;
alter table public.progress_metrics enable row level security;

create policy "Players can view their profile"
  on public.users for select
  using (auth.uid() = id);

create policy "Players can create their profile"
  on public.users for insert
  with check (auth.uid() = id);

create policy "Players can update their profile"
  on public.users for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "Everyone can read drills"
  on public.drills for select
  using (true);

create policy "Players can view their sessions"
  on public.sessions for select
  using (auth.uid() = user_id);

create policy "Players can create their sessions"
  on public.sessions for insert
  with check (auth.uid() = user_id);

create policy "Players can update their sessions"
  on public.sessions for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Players can view their session drills"
  on public.session_drills for select
  using (
    exists (
      select 1 from public.sessions
      where sessions.id = session_drills.session_id
      and sessions.user_id = auth.uid()
    )
  );

create policy "Players can create their session drills"
  on public.session_drills for insert
  with check (
    exists (
      select 1 from public.sessions
      where sessions.id = session_drills.session_id
      and sessions.user_id = auth.uid()
    )
  );

create policy "Players can view their progress metrics"
  on public.progress_metrics for select
  using (auth.uid() = user_id);

create policy "Players can create their progress metrics"
  on public.progress_metrics for insert
  with check (auth.uid() = user_id);

create policy "Players can update their progress metrics"
  on public.progress_metrics for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

insert into public.drills (id, name, category, difficulty, duration, instructions, equipment, focus_area)
values
  ('shoot-spot-form', 'Five-Spot Form Shooting', 'Shooting', 'Beginner', 8, 'Shoot close-range form shots from both corners, wings, and the middle. Hold your follow-through and track clean makes.', array['Ball','Hoop'], 'Shooting consistency'),
  ('shoot-one-more', 'One More Catch-and-Shoot', 'Shooting', 'Intermediate', 10, 'Start on the wing, toss or receive to yourself, step into the pass, and shoot on balance. Reset with game pace.', array['Ball','Hoop'], 'Footwork'),
  ('shoot-free-throw-pressure', 'Pressure Free Throws', 'Shooting', 'Beginner', 6, 'Shoot sets of two free throws. If you miss both, sprint to half court and back before the next pair.', array['Ball','Hoop'], 'Shooting consistency'),
  ('shoot-curl-pop', 'Curl and Pop Series', 'Shooting', 'Advanced', 12, 'Sprint into curl cuts and pop-outs from both sides. Square your shoulders before release.', array['Ball','Hoop','Cone'], 'Off-ball shooting'),
  ('shoot-midrange-fatigue', 'Fatigue Midrange Ladder', 'Shooting', 'Intermediate', 10, 'Make two shots at each midrange spot before moving. Add a short sprint after every miss.', array['Ball','Hoop'], 'Shot stamina'),
  ('handle-pound-cross', 'Pound-Cross Control', 'Ball Handling', 'Beginner', 7, 'Alternate 20 strong pound dribbles with 20 low crossovers. Keep hips loaded and eyes up.', array['Ball'], 'Weak hand'),
  ('handle-two-ball-rhythm', 'Two-Ball Rhythm Series', 'Ball Handling', 'Advanced', 9, 'Perform same-time, alternating, high-low, and cross rhythm patterns for 45 seconds each.', array['Two balls'], 'Coordination'),
  ('handle-retreat-attack', 'Retreat to Attack', 'Ball Handling', 'Intermediate', 9, 'Attack forward for three dribbles, retreat with protection, then re-attack with a change of direction.', array['Ball','Cone'], 'Pressure handling'),
  ('handle-weak-hand-lane', 'Weak-Hand Lane Pushes', 'Ball Handling', 'Beginner', 8, 'Dribble baseline to half court using only your weak hand. Change speed every five dribbles.', array['Ball'], 'Weak hand'),
  ('handle-combo-escape', 'Combo Escape Package', 'Ball Handling', 'Advanced', 11, 'Chain between-the-legs, behind-the-back, and in-out dribbles into a separation step and shot or drive.', array['Ball','Hoop'], 'Separation'),
  ('finish-mikan', 'Reverse Mikan Touch', 'Finishing', 'Beginner', 6, 'Alternate reverse layups under the rim. Keep the ball high and finish with soft touch on both sides.', array['Ball','Hoop'], 'Finishing'),
  ('finish-euro-step', 'Euro Step Angles', 'Finishing', 'Intermediate', 9, 'Attack from the wing, take a hard first step, shift laterally, and finish outside the imaginary defender.', array['Ball','Hoop','Cone'], 'Finishing angles'),
  ('finish-contact-pad', 'Contact Finish Balance', 'Finishing', 'Advanced', 10, 'Absorb light body contact or self-bump with a pad before finishing. Land balanced and under control.', array['Ball','Hoop','Pad'], 'Contact finishing'),
  ('finish-floater-lane', 'Lane Floater Touch', 'Finishing', 'Intermediate', 8, 'Use one- and two-foot floaters from both lane lines. Release high before reaching the charge circle.', array['Ball','Hoop'], 'Paint touch'),
  ('finish-weak-hand-rim', 'Weak-Hand Rim Reads', 'Finishing', 'Beginner', 8, 'Drive from both wings and finish with only your weak hand. Mix inside-hand and outside-hand releases.', array['Ball','Hoop'], 'Weak hand'),
  ('def-slide-mirror', 'Mirror Slide Bursts', 'Defense', 'Beginner', 7, 'Slide laterally between two cones, touch the outside line, and keep chest square without crossing feet.', array['Cones'], 'Defense'),
  ('def-closeout-contain', 'Closeout to Contain', 'Defense', 'Intermediate', 8, 'Sprint halfway, chop your feet, contest with high hand, then slide two beats to contain the drive.', array['Cones'], 'Closeouts'),
  ('def-rebound-hit', 'Hit-Find-Get Rebounds', 'Defense', 'Intermediate', 7, 'Simulate a box out, locate the ball, and explode to rebound. Reset quickly for repeated reps.', array['Ball','Hoop'], 'Rebounding'),
  ('def-stunt-recover', 'Stunt and Recover', 'Defense', 'Advanced', 9, 'Stunt toward the lane, recover to the corner cone, then close out under control with active hands.', array['Cones'], 'Team defense'),
  ('def-screen-navigation', 'Screen Navigation Footwork', 'Defense', 'Advanced', 10, 'Use cones as screens. Practice chase, slide-through, and rear-view contest footwork at game speed.', array['Cones'], 'Guard defense'),
  ('cond-suicide-tempo', 'Tempo Line Suicides', 'Conditioning', 'Intermediate', 10, 'Sprint to each court line and back. Keep each rep within a consistent time window.', array['Court'], 'Conditioning'),
  ('cond-17s', 'Controlled 17s', 'Conditioning', 'Advanced', 9, 'Run sideline-to-sideline 17 times with controlled breathing. Rest 60 seconds between sets.', array['Court'], 'Conditioning'),
  ('cond-defensive-intervals', 'Defensive Stance Intervals', 'Conditioning', 'Beginner', 6, 'Hold defensive stance for 20 seconds, slide for 20 seconds, rest 20 seconds. Repeat six rounds.', array['Court'], 'Conditioning'),
  ('cond-shot-sprint', 'Shot Sprint Recovery', 'Conditioning', 'Intermediate', 10, 'Shoot from a spot, sprint to half court, sprint back, and shoot again. Track makes under fatigue.', array['Ball','Hoop'], 'Game stamina'),
  ('cond-core-jump', 'Core and Pop Finisher', 'Conditioning', 'Beginner', 7, 'Alternate plank shoulder taps, squat jumps, and quick feet. Keep movements crisp and controlled.', array['None'], 'Athletic base')
on conflict (id) do update set
  name = excluded.name,
  category = excluded.category,
  difficulty = excluded.difficulty,
  duration = excluded.duration,
  instructions = excluded.instructions,
  equipment = excluded.equipment,
  focus_area = excluded.focus_area;
