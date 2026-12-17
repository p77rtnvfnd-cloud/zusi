-- ============================================================
-- Zusi – echte Version
-- Wohnheime, Einladungscodes, Profile, Pläne zu dritt, Chat,
-- Melden/Blockieren. Alle Rechte laufen über Row Level Security
-- und wenige geprüfte Funktionen; der Browser bekommt nur den
-- öffentlichen (anon/publishable) Schlüssel.
-- ============================================================

-- ---------- Tabellen ----------

create table public.dorms (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  city text not null check (char_length(city) between 2 and 60),
  created_at timestamptz not null default now()
);

create table public.invite_codes (
  code text primary key check (code = upper(code) and char_length(code) between 4 and 32),
  dorm_id uuid not null references public.dorms on delete cascade,
  max_uses int not null default 300 check (max_uses > 0),
  uses int not null default 0,
  expires_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  dorm_id uuid not null references public.dorms,
  first_name text not null check (char_length(btrim(first_name)) between 1 and 30),
  age int check (age between 18 and 99),
  adult_confirmed_at timestamptz not null,
  -- welche Fassung der Nutzungsbedingungen akzeptiert wurde (Nachweis)
  terms_version text not null,
  terms_accepted_at timestamptz not null,
  hobbies text[] not null default '{}' check (cardinality(hobbies) <= 5),
  photo_path text,
  photo_after_confirm boolean not null default true,
  show_age boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.plans (
  id uuid primary key default gen_random_uuid(),
  dorm_id uuid not null references public.dorms,
  creator_id uuid not null default auth.uid() references public.profiles on delete cascade,
  activity text not null check (char_length(btrim(activity)) between 2 and 60),
  starts_at timestamptz not null,
  cost_cents int not null default 0 check (cost_cents between 0 and 20000),
  cost_note text check (char_length(cost_note) <= 80),
  area text not null check (char_length(btrim(area)) between 2 and 40),
  place text not null check (char_length(btrim(place)) between 3 and 100),
  blurb text check (char_length(blurb) <= 300),
  status text not null default 'open' check (status in ('open', 'full', 'cancelled')),
  rematch_of uuid references public.plans on delete set null,
  created_at timestamptz not null default now()
);
create index plans_dorm_start on public.plans (dorm_id, starts_at);

create table public.plan_members (
  plan_id uuid not null references public.plans on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  joined_at timestamptz not null default now(),
  confirmed_at timestamptz,
  primary key (plan_id, user_id)
);
create index plan_members_user on public.plan_members (user_id);

create table public.plan_passes (
  plan_id uuid not null references public.plans on delete cascade,
  user_id uuid not null references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (plan_id, user_id)
);

create table public.messages (
  id bigint generated always as identity primary key,
  plan_id uuid not null references public.plans on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index messages_plan on public.messages (plan_id, id);

create table public.blocks (
  blocker uuid not null default auth.uid() references public.profiles on delete cascade,
  blocked uuid not null references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked),
  check (blocker <> blocked)
);

create table public.reports (
  id bigint generated always as identity primary key,
  reporter uuid not null default auth.uid() references public.profiles on delete cascade,
  reported_user uuid references public.profiles on delete set null,
  plan_id uuid references public.plans on delete set null,
  message_id bigint references public.messages on delete set null,
  reason text not null check (char_length(btrim(reason)) between 3 and 1000),
  status text not null default 'open' check (status in ('open', 'done')),
  created_at timestamptz not null default now()
);

-- ---------- Hilfsfunktionen (laufen mit Rechten des Besitzers, prüfen selbst) ----------

create function public.my_dorm() returns uuid
language sql stable security definer set search_path = public, pg_temp as $$
  select dorm_id from public.profiles where id = auth.uid()
$$;

create function public.is_member(p_plan uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from public.plan_members where plan_id = p_plan and user_id = auth.uid())
$$;

create function public.is_blocked_between(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (
    select 1 from public.blocks
    where (blocker = a and blocked = b) or (blocker = b and blocked = a)
  )
$$;

-- Runde „steht“: drei Mitglieder und alle haben bestätigt
create function public.group_stands(p_plan uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select count(*) = 3 and count(confirmed_at) = 3
  from public.plan_members where plan_id = p_plan
$$;

-- Darf viewer das Foto von owner sehen?
create function public.can_see_photo(viewer uuid, owner uuid) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select viewer = owner or exists (
    select 1
    from public.plan_members a
    join public.plan_members b on b.plan_id = a.plan_id
    join public.plans p on p.id = a.plan_id
    join public.profiles o on o.id = owner
    where a.user_id = viewer and b.user_id = owner
      and p.status = 'full'
      and (not o.photo_after_confirm or public.group_stands(p.id))
      and not public.is_blocked_between(viewer, owner)
  )
$$;

-- ---------- Row Level Security ----------

alter table public.dorms enable row level security;
alter table public.invite_codes enable row level security;
alter table public.profiles enable row level security;
alter table public.plans enable row level security;
alter table public.plan_members enable row level security;
alter table public.plan_passes enable row level security;
alter table public.messages enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;

-- Nicht angemeldete Besucherinnen sehen nichts
revoke all on all tables in schema public from anon;
revoke all on all functions in schema public from anon, public;

create policy "eigenes Wohnheim" on public.dorms for select to authenticated
  using (id = public.my_dorm());

-- invite_codes: kein direkter Zugriff, nur über redeem_invite()

create policy "eigenes Profil lesen" on public.profiles for select to authenticated
  using (id = auth.uid());
create policy "eigenes Profil ändern" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
revoke insert, update, delete on public.profiles from authenticated;
grant update (first_name, age, hobbies, photo_path, photo_after_confirm, show_age) on public.profiles to authenticated;

alter table public.plans alter column dorm_id set default public.my_dorm();

create policy "Pläne im eigenen Wohnheim" on public.plans for select to authenticated
  using (
    dorm_id = public.my_dorm()
    and (public.is_member(id) or (status = 'open' and rematch_of is null and not public.is_blocked_between(auth.uid(), creator_id)))
  );
create policy "Plan aushängen" on public.plans for insert to authenticated
  with check (
    creator_id = auth.uid() and dorm_id = public.my_dorm() and status = 'open'
    and rematch_of is null and starts_at > now()
  );
revoke insert, update, delete on public.plans from authenticated;
grant insert (dorm_id, creator_id, activity, starts_at, cost_cents, cost_note, area, place, blurb) on public.plans to authenticated;

create policy "Mitglieder sehen ihre Runde" on public.plan_members for select to authenticated
  using (public.is_member(plan_id));
revoke insert, update, delete on public.plan_members from authenticated;

create policy "eigene Absagen" on public.plan_passes for select to authenticated
  using (user_id = auth.uid());
create policy "Absage setzen" on public.plan_passes for insert to authenticated
  with check (user_id = auth.uid());
create policy "Absage zurücknehmen" on public.plan_passes for delete to authenticated
  using (user_id = auth.uid());
revoke update on public.plan_passes from authenticated;

create policy "Chat lesen" on public.messages for select to authenticated
  using (public.is_member(plan_id));
create policy "Chat schreiben" on public.messages for insert to authenticated
  with check (
    user_id = auth.uid() and public.is_member(plan_id)
    and exists (select 1 from public.plans p where p.id = plan_id and p.status = 'full')
  );
revoke update, delete on public.messages from authenticated;

create policy "eigene Blockierungen" on public.blocks for select to authenticated
  using (blocker = auth.uid());
create policy "blockieren" on public.blocks for insert to authenticated
  with check (blocker = auth.uid());
create policy "Blockierung aufheben" on public.blocks for delete to authenticated
  using (blocker = auth.uid());

create policy "melden" on public.reports for insert to authenticated
  with check (reporter = auth.uid());
revoke select, update, delete on public.reports from authenticated;

-- ---------- Abläufe ----------

-- Beitreten mit Einladungscode: legt das Profil an
create function public.redeem_invite(p_code text, p_first_name text, p_adult boolean, p_terms_version text, p_age int default null)
returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_code public.invite_codes;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  if not coalesce(p_adult, false) then raise exception 'adult_required'; end if;
  if coalesce(btrim(p_terms_version), '') = '' then raise exception 'terms_required'; end if;
  if exists (select 1 from public.profiles where id = auth.uid()) then raise exception 'already_joined'; end if;

  select * into v_code from public.invite_codes
   where code = upper(btrim(p_code)) for update;
  if not found or not v_code.active or v_code.uses >= v_code.max_uses
     or (v_code.expires_at is not null and v_code.expires_at < now()) then
    raise exception 'invalid_code';
  end if;

  insert into public.profiles (id, dorm_id, first_name, age, adult_confirmed_at, terms_version, terms_accepted_at)
  values (auth.uid(), v_code.dorm_id, btrim(p_first_name), p_age, now(), btrim(p_terms_version), now());
  update public.invite_codes set uses = uses + 1 where code = v_code.code;
  return v_code.dorm_id;
end $$;

-- Wer einen Plan aushängt, hat automatisch den ersten Streifen
create function public.add_creator_as_member() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  insert into public.plan_members (plan_id, user_id) values (new.id, new.creator_id);
  return new;
end $$;
create trigger plans_creator_member after insert on public.plans
  for each row when (new.rematch_of is null) execute function public.add_creator_as_member();

-- „Bin dabei“: einen Streifen abreißen
create function public.join_plan(p_plan uuid) returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_plan public.plans;
  v_count int;
begin
  select * into v_plan from public.plans where id = p_plan for update;
  if not found or v_plan.dorm_id is distinct from public.my_dorm() then raise exception 'not_found'; end if;
  if v_plan.rematch_of is not null then raise exception 'not_found'; end if;
  if public.is_member(p_plan) then
    return (select count(*) from public.plan_members where plan_id = p_plan);
  end if;
  if v_plan.status <> 'open' or v_plan.starts_at <= now() then raise exception 'plan_closed'; end if;
  if exists (select 1 from public.plan_members m where m.plan_id = p_plan
             and public.is_blocked_between(auth.uid(), m.user_id)) then
    raise exception 'plan_closed';
  end if;

  select count(*) into v_count from public.plan_members where plan_id = p_plan;
  if v_count >= 3 then raise exception 'plan_full'; end if;

  insert into public.plan_members (plan_id, user_id) values (p_plan, auth.uid());
  delete from public.plan_passes where plan_id = p_plan and user_id = auth.uid();
  v_count := v_count + 1;
  if v_count = 3 then update public.plans set status = 'full' where id = p_plan; end if;
  return v_count;
end $$;

-- Streifen zurückgeben (vor dem Termin)
create function public.leave_plan(p_plan uuid) returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_plan public.plans;
  v_left int;
begin
  select * into v_plan from public.plans where id = p_plan for update;
  if not found or not public.is_member(p_plan) then raise exception 'not_found'; end if;
  delete from public.plan_members where plan_id = p_plan and user_id = auth.uid();
  select count(*) into v_left from public.plan_members where plan_id = p_plan;
  if v_left = 0 or v_plan.rematch_of is not null then
    update public.plans set status = 'cancelled' where id = p_plan;
  elsif v_plan.status = 'full' then
    update public.plans set status = case when starts_at > now() then 'open' else 'cancelled' end where id = p_plan;
    -- Wer schon bestätigt hat, bestätigt in neuer Besetzung erneut
    update public.plan_members set confirmed_at = null where plan_id = p_plan;
  end if;
end $$;

-- Treffen bestätigen (erst, wenn die Runde voll ist)
create function public.confirm_plan(p_plan uuid) returns int
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_status text;
begin
  select status into v_status from public.plans where id = p_plan;
  if not found or not public.is_member(p_plan) then raise exception 'not_found'; end if;
  if v_status <> 'full' then raise exception 'not_full'; end if;
  update public.plan_members set confirmed_at = coalesce(confirmed_at, now())
   where plan_id = p_plan and user_id = auth.uid();
  return (select count(confirmed_at) from public.plan_members where plan_id = p_plan);
end $$;

-- „Nochmal mit der Runde?“: neuer Plan nur für dieselben drei
create function public.propose_rematch(p_plan uuid, p_activity text, p_starts_at timestamptz, p_place text, p_area text default null)
returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_old public.plans;
  v_new uuid;
begin
  select * into v_old from public.plans where id = p_plan;
  if not found or not public.is_member(p_plan) then raise exception 'not_found'; end if;
  if not public.group_stands(p_plan) then raise exception 'group_not_ready'; end if;
  if p_starts_at <= now() then raise exception 'in_past'; end if;

  insert into public.plans (dorm_id, creator_id, activity, starts_at, area, place, status, rematch_of)
  values (v_old.dorm_id, auth.uid(), btrim(p_activity), p_starts_at, coalesce(nullif(btrim(p_area), ''), v_old.area),
          btrim(p_place), 'full', p_plan)
  returning id into v_new;

  insert into public.plan_members (plan_id, user_id, confirmed_at)
  select v_new, m.user_id, case when m.user_id = auth.uid() then now() end
    from public.plan_members m where m.plan_id = p_plan;
  return v_new;
end $$;

-- Pinnwand: offene Pläne im Wohnheim und die eigenen Runden
create function public.feed()
returns table (
  id uuid, activity text, starts_at timestamptz, cost_cents int, cost_note text, area text, place text,
  blurb text, status text, creator_id uuid, rematch_of uuid,
  member_ids uuid[], member_names text[], confirmed_count int, i_am_member boolean, i_passed boolean
)
language sql stable security definer set search_path = public, pg_temp as $$
  select p.id, p.activity, p.starts_at, p.cost_cents, p.cost_note, p.area, p.place, p.blurb, p.status,
         p.creator_id, p.rematch_of,
         array_agg(m.user_id order by m.joined_at),
         array_agg(pr.first_name order by m.joined_at),
         count(m.confirmed_at)::int,
         bool_or(m.user_id = auth.uid()),
         exists (select 1 from public.plan_passes x where x.plan_id = p.id and x.user_id = auth.uid())
    from public.plans p
    join public.plan_members m on m.plan_id = p.id
    join public.profiles pr on pr.id = m.user_id
   where p.dorm_id = public.my_dorm()
     and p.status <> 'cancelled'
     and p.starts_at > now() - interval '2 days'
   group by p.id
  having bool_or(m.user_id = auth.uid())
      or (p.status = 'open' and p.rematch_of is null and p.starts_at > now()
          and not bool_or(public.is_blocked_between(auth.uid(), m.user_id)))
   order by p.starts_at
$$;

-- Wer ist in meiner Runde? Alter, Hobbys und Foto nur für Mitglieder und nach den Regeln der Person
create function public.plan_people(p_plan uuid)
returns table (user_id uuid, first_name text, age int, hobbies text[], photo_path text, confirmed boolean, is_me boolean)
language sql stable security definer set search_path = public, pg_temp as $$
  select pr.id, pr.first_name,
         case when pr.show_age or pr.id = auth.uid() then pr.age end,
         pr.hobbies,
         case when public.can_see_photo(auth.uid(), pr.id) then pr.photo_path end,
         m.confirmed_at is not null,
         pr.id = auth.uid()
    from public.plan_members m
    join public.profiles pr on pr.id = m.user_id
   where m.plan_id = p_plan and public.is_member(p_plan)
   order by m.joined_at
$$;

-- Konto vollständig löschen (Profil, Streifen, Nachrichten folgen per Kaskade).
-- Das Foto löscht die App vorher über die Speicher-Schnittstelle.
create function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth, pg_temp as $$
declare
  v_plan uuid;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  -- offene Runden wieder freigeben
  for v_plan in select plan_id from public.plan_members where user_id = auth.uid() loop
    perform public.leave_plan(v_plan);
  end loop;
  delete from auth.users where id = auth.uid();
end $$;

-- Auskunft (Art. 15 DSGVO) und Datenübertragbarkeit (Art. 20): alles, was über mich gespeichert ist
create function public.export_my_data() returns jsonb
language sql stable security definer set search_path = public, auth, pg_temp as $$
  select jsonb_build_object(
    'exportiert_am', now(),
    'konto', (select jsonb_build_object('email', email, 'angelegt', created_at, 'letzte_anmeldung', last_sign_in_at)
                from auth.users where id = auth.uid()),
    'profil', (select to_jsonb(p) from public.profiles p where p.id = auth.uid()),
    'wohnheim', (select to_jsonb(d) from public.dorms d where d.id = public.my_dorm()),
    'eigene_plaene', coalesce((select jsonb_agg(to_jsonb(pl)) from public.plans pl where pl.creator_id = auth.uid()), '[]'),
    'runden', coalesce((select jsonb_agg(jsonb_build_object('plan', m.plan_id, 'aktivitaet', pl.activity, 'termin', pl.starts_at,
                                                           'beigetreten', m.joined_at, 'bestaetigt', m.confirmed_at))
                          from public.plan_members m join public.plans pl on pl.id = m.plan_id
                         where m.user_id = auth.uid()), '[]'),
    'absagen', coalesce((select jsonb_agg(jsonb_build_object('plan', plan_id, 'am', created_at))
                           from public.plan_passes where user_id = auth.uid()), '[]'),
    'nachrichten', coalesce((select jsonb_agg(jsonb_build_object('plan', plan_id, 'text', body, 'am', created_at) order by id)
                               from public.messages where user_id = auth.uid()), '[]'),
    'blockiert', coalesce((select jsonb_agg(jsonb_build_object('am', created_at)) from public.blocks where blocker = auth.uid()), '[]'),
    'meldungen', coalesce((select jsonb_agg(jsonb_build_object('grund', reason, 'am', created_at, 'status', status))
                             from public.reports where reporter = auth.uid()), '[]')
  )
$$;

-- Löschfristen (siehe datenschutz/DATENSCHUTZ-PAKET.md). Täglich per pg_cron ausführen.
create function public.cleanup_old_data() returns jsonb
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_msgs int; v_plans int; v_passes int; v_reports int;
begin
  -- Chat 30 Tage nach dem Treffen
  delete from public.messages m using public.plans p
   where p.id = m.plan_id and p.starts_at < now() - interval '30 days';
  get diagnostics v_msgs = row_count;
  -- Pläne (mit Mitgliedern) 90 Tage nach dem Termin, abgesagte nach 7 Tagen
  delete from public.plans
   where starts_at < now() - interval '90 days'
      or (status = 'cancelled' and starts_at < now() - interval '7 days');
  get diagnostics v_plans = row_count;
  delete from public.plan_passes x using public.plans p where p.id = x.plan_id and p.starts_at < now();
  get diagnostics v_passes = row_count;
  -- erledigte Meldungen nach 12 Monaten
  delete from public.reports where status = 'done' and created_at < now() - interval '12 months';
  get diagnostics v_reports = row_count;
  return jsonb_build_object('nachrichten', v_msgs, 'plaene', v_plans, 'absagen', v_passes, 'meldungen', v_reports);
end $$;

revoke execute on all functions in schema public from anon, public;
grant execute on function
  public.my_dorm(), public.is_member(uuid), public.is_blocked_between(uuid, uuid), public.group_stands(uuid),
  public.can_see_photo(uuid, uuid), public.redeem_invite(text, text, boolean, text, int), public.join_plan(uuid),
  public.leave_plan(uuid), public.confirm_plan(uuid), public.propose_rematch(uuid, text, timestamptz, text, text),
  public.feed(), public.plan_people(uuid), public.delete_my_account(), public.export_my_data()
to authenticated;
-- cleanup_old_data() bleibt bewusst ohne Freigabe für die App: nur Datenbank/pg_cron
revoke execute on function public.cleanup_old_data() from anon, authenticated;

-- ---------- Fotos (privater Speicher) ----------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', false, 524288, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "eigenes Foto hochladen" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "eigenes Foto ersetzen" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "eigenes Foto löschen" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Fotos nach den Regeln der Person" on storage.objects for select to authenticated
  using (
    bucket_id = 'avatars'
    and public.can_see_photo(auth.uid(), ((storage.foldername(name))[1])::uuid)
  );

-- ---------- Echtzeit-Chat ----------

alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.plan_members;
