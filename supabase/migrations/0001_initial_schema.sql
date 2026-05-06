-- Enums for type safety at the DB level
create type level_enum as enum ('L1', 'L2', 'Both');
create type strength_enum as enum ('Weak', 'Moderate', 'Strong');
create type promotion_signal_enum as enum ('Yes', 'Partial', 'No');
create type artifact_type_enum as enum (
  'email', 'doc', 'pdf', 'image', 'description', 'screenshot', 'other'
);

-- Main evidence table
create table public.evidence (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  artifact_type artifact_type_enum not null,
  description text not null check (char_length(description) between 10 and 500),
  dimensions jsonb not null,
  level level_enum not null,
  strength strength_enum not null,
  justification text not null check (char_length(justification) between 20 and 800),
  promotion_signal promotion_signal_enum not null,
  promotion_reason text not null check (char_length(promotion_reason) between 10 and 300),
  storage_object_path text
);

-- Indexes for common queries
create index idx_evidence_user_created on public.evidence (user_id, created_at desc);
create index idx_evidence_user_strength on public.evidence (user_id, strength);
create index idx_evidence_user_level on public.evidence (user_id, level);

-- Enable RLS
alter table public.evidence enable row level security;

-- Policies: users can only see and modify their own evidence
create policy "Users can view their own evidence"
  on public.evidence for select
  using (auth.uid() = user_id);

create policy "Users can insert their own evidence"
  on public.evidence for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own evidence"
  on public.evidence for update
  using (auth.uid() = user_id);

create policy "Users can delete their own evidence"
  on public.evidence for delete
  using (auth.uid() = user_id);

-- Coverage stats RPC for the dashboard
create or replace function public.get_coverage_stats(p_user_id uuid)
returns table (
  dimension text,
  total_count bigint,
  strong_count bigint,
  moderate_count bigint,
  weak_count bigint
) language sql stable as $$
  select
    dim.value as dimension,
    count(*) as total_count,
    count(*) filter (where strength = 'Strong') as strong_count,
    count(*) filter (where strength = 'Moderate') as moderate_count,
    count(*) filter (where strength = 'Weak') as weak_count
  from public.evidence,
       jsonb_array_elements_text(dimensions) as dim(value)
  where user_id = p_user_id
  group by dim.value;
$$;

-- Enable realtime publication for the evidence tab
alter publication supabase_realtime add table public.evidence;
