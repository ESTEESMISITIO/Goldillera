-- Ejecutar una sola vez en Supabase > SQL Editor. No contiene correos ni secretos.
create type public.app_role as enum ('admin', 'scorekeeper', 'viewer');
create type public.match_status as enum ('scheduled', 'live', 'finished', 'postponed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role public.app_role not null default 'viewer',
  created_at timestamptz not null default now()
);
create table public.teams (
  id uuid primary key default gen_random_uuid(), name text not null unique, short_name text not null, crest_url text, created_at timestamptz not null default now()
);
create table public.players (
  id uuid primary key default gen_random_uuid(), full_name text not null, shirt_number integer, photo_url text, active boolean not null default true, created_at timestamptz not null default now()
);
create table public.championships (
  id uuid primary key default gen_random_uuid(), name text not null, season integer, starts_on date, ends_on date, created_at timestamptz not null default now()
);
create table public.matches (
  id uuid primary key default gen_random_uuid(), championship_id uuid references public.championships(id) on delete set null,
  team_id uuid references public.teams(id) on delete set null, match_date date not null, kick_off time, venue text,
  home_label text not null, away_label text not null, home_score integer, away_score integer,
  status public.match_status not null default 'scheduled', created_at timestamptz not null default now()
);
-- La nómina del campeonato es independiente de la formación de cada partido.
create table public.championship_rosters (
  championship_id uuid not null references public.championships(id) on delete cascade,
  team_id uuid not null references public.teams(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  primary key (championship_id, team_id, player_id)
);
create table public.match_lineups (
  match_id uuid not null references public.matches(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  is_starter boolean not null default false, started_second_half boolean not null default false,
  primary key (match_id, player_id)
);
create table public.match_events (
  id uuid primary key default gen_random_uuid(), match_id uuid not null references public.matches(id) on delete cascade,
  player_id uuid references public.players(id) on delete set null, minute integer check (minute between 0 and 150),
  event_type text not null check (event_type in ('goal','own_goal','yellow','red','substitution_in','substitution_out')),
  related_player_id uuid references public.players(id) on delete set null, created_at timestamptz not null default now()
);

alter table public.profiles enable row level security; alter table public.teams enable row level security; alter table public.players enable row level security; alter table public.championships enable row level security; alter table public.matches enable row level security; alter table public.championship_rosters enable row level security; alter table public.match_lineups enable row level security; alter table public.match_events enable row level security;
create function public.is_staff() returns boolean language sql stable security definer set search_path = public as $$ select exists(select 1 from public.profiles where id=auth.uid() and role in ('admin','scorekeeper')) $$;
create function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$ select exists(select 1 from public.profiles where id=auth.uid() and role='admin') $$;
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$ begin insert into public.profiles(id, display_name) values(new.id, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1))) on conflict do nothing; return new; end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

create policy "members read profiles" on public.profiles for select to authenticated using (true);
create policy "admins manage profiles" on public.profiles for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "members read sporting data" on public.teams for select to authenticated using (true);
create policy "members read players" on public.players for select to authenticated using (true);
create policy "members read championships" on public.championships for select to authenticated using (true);
create policy "members read matches" on public.matches for select to authenticated using (true);
create policy "members read rosters" on public.championship_rosters for select to authenticated using (true);
create policy "members read lineups" on public.match_lineups for select to authenticated using (true);
create policy "members read events" on public.match_events for select to authenticated using (true);
create policy "staff manage teams" on public.teams for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff manage players" on public.players for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff manage championships" on public.championships for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff manage matches" on public.matches for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff manage rosters" on public.championship_rosters for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff manage lineups" on public.match_lineups for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff manage events" on public.match_events for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Tras iniciar sesión con el correo administrador, asigna el rol solo una vez:
-- update public.profiles set role = 'admin' where id = 'UUID_DEL_USUARIO_ADMIN';
