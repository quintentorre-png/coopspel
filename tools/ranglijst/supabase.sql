-- Coop Fighter ranglijst. Eén keer plakken in Supabase > SQL Editor > Run.
-- Spelers kunnen de tabel NIET zelf beschrijven; alleen via de functie stuur_score (met grenzen).

create table if not exists public.scores (
  speler   uuid        not null,               -- willekeurige code per apparaat (geen account)
  wereld   text        not null,               -- nieuwwest, oost, zuidoost, noord, centraal
  naam     text        not null,
  punten   integer     not null,
  gemaakt  timestamptz not null default now(),
  primary key (speler, wereld)
);

create table if not exists public.inzendingen (  -- voor de snelheidsrem
  speler  uuid        not null,
  moment  timestamptz not null default now()
);
create index if not exists inzendingen_moment on public.inzendingen (moment);

alter table public.scores      enable row level security;
alter table public.inzendingen enable row level security;
-- Geen policies: niemand mag direct lezen of schrijven, alles loopt via de functies hieronder.
revoke all on public.scores, public.inzendingen from anon, authenticated;

-- Score insturen. Bewaart alleen je beste score per wereld.
create or replace function public.stuur_score(p_speler uuid, p_naam text, p_wereld text, p_punten integer)
returns void language plpgsql security definer set search_path = public as $$
declare
  maxi integer;
  schoon text;
begin
  maxi := case p_wereld
    when 'nieuwwest' then 40000
    when 'oost'      then 100000
    when 'zuidoost'  then 100000
    when 'noord'     then 100000
    when 'centraal'  then 100000
    else null end;
  if maxi is null then raise exception 'onbekende wereld'; end if;
  if p_punten is null or p_punten < 0 or p_punten > maxi then raise exception 'score buiten grenzen'; end if;

  schoon := left(btrim(regexp_replace(coalesce(p_naam, ''), '[<>{}[:cntrl:]]', '', 'g')), 14);
  if schoon = '' then schoon := 'buurtgenoot'; end if;

  -- Snelheidsrem: hoogstens 5 inzendingen per minuut per speler, en 120 per minuut voor iedereen samen.
  if (select count(*) from inzendingen where speler = p_speler and moment > now() - interval '1 minute') >= 5 then
    raise exception 'te snel';
  end if;
  if (select count(*) from inzendingen where moment > now() - interval '1 minute') >= 120 then
    raise exception 'te druk';
  end if;
  delete from inzendingen where moment < now() - interval '1 day';
  insert into inzendingen (speler) values (p_speler);

  insert into scores (speler, wereld, naam, punten) values (p_speler, p_wereld, schoon, p_punten)
  on conflict (speler, wereld) do update
    set punten  = greatest(scores.punten, excluded.punten),
        naam    = excluded.naam,
        gemaakt = case when excluded.punten > scores.punten then now() else scores.gemaakt end;
  -- Naam overal gelijk houden voor deze speler.
  update scores set naam = schoon where speler = p_speler;
end $$;

-- Ranglijst: top 10 plus jouw eigen plek. p_wereld = 'totaal' telt je beste per wereld op.
create or replace function public.ranglijst(p_wereld text, p_speler uuid default null)
returns table (plek bigint, naam text, punten bigint, ik boolean)
language sql stable security definer set search_path = public as $$
  with basis as (
    select speler, max(naam) as naam, sum(punten)::bigint as punten, min(gemaakt) as gemaakt
    from scores
    where p_wereld = 'totaal' or wereld = p_wereld
    group by speler
  ), gerangschikt as (
    select speler, naam, punten, rank() over (order by punten desc, gemaakt asc) as plek from basis
  )
  select plek, naam, punten, speler = p_speler as ik
  from gerangschikt
  where plek <= 10 or speler = p_speler
  order by plek
  limit 11;
$$;

revoke all on function public.stuur_score(uuid, text, text, integer) from public;
revoke all on function public.ranglijst(text, uuid) from public;
grant execute on function public.stuur_score(uuid, text, text, integer) to anon;
grant execute on function public.ranglijst(text, uuid) to anon;
