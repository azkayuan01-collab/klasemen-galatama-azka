-- Jalankan seluruh isi file ini di Supabase SQL Editor.
create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('Solo','Duo','Clan')),
  points integer not null default 0 check (points >= 0),
  catch_time timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.fish_types (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  points integer not null check (points >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.point_history (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references public.participants(id) on delete cascade,
  fish_type_id uuid references public.fish_types(id) on delete set null,
  fish_name text not null,
  points integer not null,
  created_at timestamptz not null default now()
);

create or replace function public.award_fish_points(participant_id uuid, fish_type_id uuid)
returns void
language plpgsql
security invoker
set search_path = public
as $$
declare
  selected_fish public.fish_types%rowtype;
begin
  select * into selected_fish from public.fish_types where id = fish_type_id;
  if not found then raise exception 'Jenis ikan tidak ditemukan'; end if;

  update public.participants
  set points = points + selected_fish.points,
      catch_time = coalesce(catch_time, now())
  where id = participant_id;

  if not found then raise exception 'Peserta tidak ditemukan'; end if;

  insert into public.point_history(participant_id, fish_type_id, fish_name, points)
  values (participant_id, fish_type_id, selected_fish.name, selected_fish.points);
end;
$$;

alter table public.participants enable row level security;
alter table public.fish_types enable row level security;
alter table public.point_history enable row level security;

-- Data klasemen dan jenis ikan dapat dibaca publik.
create policy "public read participants" on public.participants for select using (true);
create policy "public read fish types" on public.fish_types for select using (true);

-- Semua perubahan hanya untuk pengguna yang login melalui Supabase Auth.
create policy "authenticated manage participants" on public.participants
for all to authenticated using (true) with check (true);
create policy "authenticated manage fish types" on public.fish_types
for all to authenticated using (true) with check (true);
create policy "authenticated read history" on public.point_history
for select to authenticated using (true);
create policy "authenticated insert history" on public.point_history
for insert to authenticated with check (true);

grant execute on function public.award_fish_points(uuid, uuid) to authenticated;

-- Aktifkan realtime untuk tabel yang dilihat peserta.
alter publication supabase_realtime add table public.participants;
alter publication supabase_realtime add table public.fish_types;

-- Contoh jenis ikan awal (ubah sesuai aturan lomba kamu).
insert into public.fish_types(name, points) values
('Secret', 100), ('Big', 50), ('Shiny', 30)
on conflict (name) do nothing;
