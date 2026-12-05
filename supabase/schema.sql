create extension if not exists "uuid-ossp";

create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  avatar_url text,
  global_role text default 'user' check (global_role in ('owner', 'admin', 'moderator', 'user')),
  is_banned boolean default false,
  ban_reason text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.servers (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  icon_url text,
  owner_id uuid references public.profiles(id) on delete cascade not null,
  is_banned boolean default false,
  ban_reason text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.channels (
  id uuid default uuid_generate_v4() primary key,
  server_id uuid references public.servers(id) on delete cascade,
  name text not null,
  type text default 'text' check (type in ('text', 'voice', 'dm')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.messages (
  id uuid default uuid_generate_v4() primary key,
  channel_id uuid references public.channels(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table public.reports (
  id uuid default uuid_generate_v4() primary key,
  reporter_id uuid references public.profiles(id) on delete set null,
  target_type text not null check (target_type in ('user', 'server')),
  target_id uuid not null,
  target_name text not null,
  reason text not null,
  status text default 'open' check (status in ('open', 'resolved', 'dismissed')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.reports;
alter publication supabase_realtime add table public.profiles;
alter publication supabase_realtime add table public.servers;

-- Seed default Global DM Lobby channel
insert into public.channels (id, server_id, name, type)
values ('00000000-0000-0000-0000-000000000001', null, 'global-lobby', 'dm')
on conflict do nothing;

-- Auto-assign Owner role to Shahadah_Studios
create or replace function public.handle_new_user()
returns trigger as $$
declare
  uname text;
  assigned_role text := 'user';
begin
  uname := coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1));
  if lower(uname) = 'shahadah_studios' then
    assigned_role := 'owner';
  end if;

  insert into public.profiles (id, username, avatar_url, global_role)
  values (
    new.id,
    uname,
    'https://mc-heads.net' || uname || '/100',
    assigned_role
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.servers enable row level security;
alter table public.channels enable row level security;
alter table public.messages enable row level security;
alter table public.reports enable row level security;

create or replace function public.is_staff()
returns boolean as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and global_role in ('owner', 'admin', 'moderator')
  );
$$ language sql security definer;

create policy "Profiles viewable by all" on public.profiles for select using (true);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Staff can ban or promote" on public.profiles for update using (public.is_staff());

create policy "Non-banned servers viewable" on public.servers for select using (not is_banned or public.is_staff());
create policy "Users create servers" on public.servers for insert with check (auth.uid() = owner_id);
create policy "Staff or owner update server" on public.servers for update using (auth.uid() = owner_id or public.is_staff());

create policy "Channels viewable by all" on public.channels for select using (true);
create policy "Users create channels" on public.channels for insert with check (auth.role() = 'authenticated');

create policy "Messages viewable by authenticated" on public.messages for select using (auth.role() = 'authenticated');
create policy "Non-banned users send messages" on public.messages for insert with check (
  auth.uid() = user_id and not exists (select 1 from public.profiles where id = auth.uid() and is_banned = true)
);
create policy "Staff or author delete messages" on public.messages for delete using (auth.uid() = user_id or public.is_staff());

create policy "Users submit reports" on public.reports for insert with check (auth.uid() = reporter_id);
create policy "Staff view reports" on public.reports for select using (public.is_staff());
create policy "Staff update reports" on public.reports for update using (public.is_staff());
