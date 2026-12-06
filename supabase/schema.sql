-- Enable pgvector extension
create extension if not exists vector;

-- 1. User Profiles
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  preferred_language text default 'en',
  created_at timestamptz default now()
);

-- 2. Crop Analyses
create table if not exists crop_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  crop text not null,
  growth_stage text,
  farmer_symptoms text,
  language text default 'en',
  image_path text,
  visual_report text not null,
  advisory_json jsonb not null,
  created_at timestamptz default now()
);

-- 3. Weather Snapshots
create table if not exists weather_snapshots (
  id uuid primary key default gen_random_uuid(),
  analysis_id uuid references crop_analyses(id) on delete cascade,
  temperature numeric,
  humidity numeric,
  precipitation numeric,
  is_simulated boolean default false,
  forecast_time timestamptz default now()
);

-- 4. Agricultural Knowledge Base Documents (768 dims for Gemini text-embedding-004)
create table if not exists agricultural_documents (
  id bigserial primary key,
  content text not null,
  source_title text not null,
  source_url text,
  page_number integer,
  crop text,
  disease text,
  language text default 'en',
  published_date date,
  embedding vector(768) not null,
  created_at timestamptz default now()
);

create index if not exists agricultural_documents_embedding_idx
  on agricultural_documents
  using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

-- 5. Chat Sessions & Messages
create table if not exists chat_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  analysis_id uuid references crop_analyses(id) on delete cascade,
  created_at timestamptz default now()
);

create table if not exists chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references chat_sessions(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz default now()
);

-- Vector Similarity Search Function
create or replace function match_agricultural_documents (
  query_embedding vector(768),
  match_count int default 5,
  filter_crop text default null,
  filter_disease text default null
)
returns table (
  id bigint,
  content text,
  source_title text,
  source_url text,
  page_number integer,
  crop text,
  disease text,
  similarity float
)
language sql stable
as $$
  select
    d.id,
    d.content,
    d.source_title,
    d.source_url,
    d.page_number,
    d.crop,
    d.disease,
    1 - (d.embedding <=> query_embedding) as similarity
  from agricultural_documents d
  where (filter_crop is null or lower(d.crop) = lower(filter_crop))
    and (filter_disease is null or lower(d.disease) = lower(filter_disease))
  order by d.embedding <=> query_embedding
  limit match_count;
$$;

-- Enable Row Level Security (RLS)
alter table profiles enable row level security;
alter table crop_analyses enable row level security;
alter table weather_snapshots enable row level security;
alter table chat_sessions enable row level security;
alter table chat_messages enable row level security;
alter table agricultural_documents enable row level security;

-- Policies
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

create policy "Users can read own analyses" on crop_analyses for select using (auth.uid() = user_id or user_id is null);
create policy "Users can insert own analyses" on crop_analyses for insert with check (auth.uid() = user_id or user_id is null);

create policy "Public read access to agricultural documents" on agricultural_documents for select using (true);

-- Server access grants
grant usage on schema public to anon, authenticated, service_role;
grant all on table crop_analyses, weather_snapshots, agricultural_documents to service_role;
grant all on all sequences in schema public to service_role;
grant select on agricultural_documents to anon, authenticated;
grant insert, select on crop_analyses, weather_snapshots to anon, authenticated;
