-- JobPilot Database Schema
-- Run this in Supabase SQL Editor

-- Candidate profile, one per user
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  resume_file_url text,
  resume_raw_text text,
  parsed_profile jsonb,
  gmail_connected boolean default false,
  gmail_refresh_token text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Job applications
create table if not exists applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  company text not null,
  role_title text not null,
  source_site text,
  job_url text,
  job_description_raw text,
  status text default 'applied',
  date_applied date not null,
  last_status_update timestamptz default now(),
  fit_score integer,
  fit_reasoning jsonb,
  tailoring_suggestions jsonb,
  cover_letter_draft text,
  notes text,
  created_at timestamptz default now()
);

-- Agent activity log
create table if not exists agent_activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  application_id uuid references applications(id) on delete set null,
  action_type text not null,
  summary text not null,
  detail jsonb,
  created_at timestamptz default now()
);

-- Gmail-derived events
create table if not exists email_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  application_id uuid references applications(id) on delete set null,
  gmail_message_id text unique,
  classified_type text,
  extracted_data jsonb,
  processed boolean default false,
  received_at timestamptz,
  created_at timestamptz default now()
);

-- Weekly digests
create table if not exists digests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  week_start date,
  summary text,
  stats jsonb,
  created_at timestamptz default now()
);

-- Row Level Security
alter table profiles enable row level security;
alter table applications enable row level security;
alter table agent_activity enable row level security;
alter table email_events enable row level security;
alter table digests enable row level security;

-- Profiles policies
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

-- Applications policies
create policy "Users can view own applications" on applications for select using (auth.uid() = user_id);
create policy "Users can insert own applications" on applications for insert with check (auth.uid() = user_id);
create policy "Users can update own applications" on applications for update using (auth.uid() = user_id);
create policy "Users can delete own applications" on applications for delete using (auth.uid() = user_id);

-- Agent activity policies
create policy "Users can view own activity" on agent_activity for select using (auth.uid() = user_id);
create policy "Users can insert own activity" on agent_activity for insert with check (auth.uid() = user_id);

-- Email events policies
create policy "Users can view own email events" on email_events for select using (auth.uid() = user_id);
create policy "Users can insert own email events" on email_events for insert with check (auth.uid() = user_id);
create policy "Users can update own email events" on email_events for update using (auth.uid() = user_id);

-- Digests policies
create policy "Users can view own digests" on digests for select using (auth.uid() = user_id);
create policy "Users can insert own digests" on digests for insert with check (auth.uid() = user_id);

-- Storage bucket for resumes
insert into storage.buckets (id, name, public) values ('resumes', 'resumes', false)
on conflict (id) do nothing;

create policy "Users can upload own resumes" on storage.objects
  for insert with check (bucket_id = 'resumes' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can view own resumes" on storage.objects
  for select using (bucket_id = 'resumes' and auth.uid()::text = (storage.foldername(name))[1]);

-- Indexes
create index if not exists idx_applications_user_id on applications(user_id);
create index if not exists idx_applications_status on applications(status);
create index if not exists idx_agent_activity_user_id on agent_activity(user_id);
create index if not exists idx_agent_activity_created_at on agent_activity(created_at desc);
create index if not exists idx_email_events_user_id on email_events(user_id);
create index if not exists idx_digests_user_id on digests(user_id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
