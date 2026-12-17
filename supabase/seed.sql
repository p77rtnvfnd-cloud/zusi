-- Nur für die lokale Entwicklung (supabase db reset). Nicht in der echten Datenbank ausführen.
insert into public.dorms (id, name, city)
values ('00000000-0000-4000-8000-000000000001', 'Testwohnheim', 'Teststadt');
insert into public.invite_codes (code, dorm_id)
values ('ZUSI-TEST', '00000000-0000-4000-8000-000000000001');
