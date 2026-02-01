-- Create a table for user profiles (stores resume info)
create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  resume_text text,
  raw_file_url text, -- URL to the file in storage
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create a table for job scans (stores JD and results)
create table public.scans (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete cascade not null,
  jd_content text, -- The text of the JD
  match_results jsonb, -- { match_score, missing_skills, vibe_check }
  surgery_results jsonb, -- { rewritten_bullets, power_words, elevator_pitch }
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.scans enable row level security;

-- Create policies (for demonstration, allowing anonymous access for now, but should be restricted in prod)
-- Ideally, we would link profiles to auth.users if authentication was fully implemented.
-- For this "Vibe Check" tool, we might allow public insert/read for the session if we don't force login.
-- Let's assume we want to allow anyone to create a profile and scan for now (Open Tool).

create policy "Allow public insert to profiles"
on public.profiles for insert
to anon
with check (true);

create policy "Allow public select to profiles"
on public.profiles for select
to anon
using (true);

create policy "Allow public insert to scans"
on public.scans for insert
to anon
with check (true);

create policy "Allow public select to scans"
on public.scans for select
to anon
using (true);

-- Storage bucket setup (conceptual)
-- insert into storage.buckets (id, name, public) values ('resumes', 'resumes', true);
