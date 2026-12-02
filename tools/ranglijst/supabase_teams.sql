-- Coop Fighter ranglijst, uitbreiding (Q 2-12): aparte lijsten voor solo, teams van 2 en teams van 3.
-- Eén keer plakken in Supabase > SQL Editor > Run. Veilig om nog eens te draaien.
--
-- Een teamscore staat in dezelfde tabel, met de teamgrootte achter de wereld: 'oost_2', 'oost_3'.
-- Het team heeft een eigen code (uit de codes van de spelers samen) en een naam als 'Q & Bart'.
-- 'totaal' = alleen solo, 'totaal_2' = alle teams van 2, 'totaal_3' = alle teams van 3.

create or replace function public.stuur_score(p_speler uuid, p_naam text, p_wereld text, p_punten integer)
returns void language plpgsql security definer set search_path = public as $$
declare
  maxi integer;
  basis text;
  team integer := 1;
  schoon text;
begin
  basis := split_part(p_wereld, '_', 1);
  if p_wereld like '%\_%' then
    team := case split_part(p_wereld, '_', 2) when '2' then 2 when '3' then 3 else null end;
    if team is null or p_wereld <> basis || '_' || team then raise exception 'onbekende wereld'; end if;
  end if;
  maxi := case basis
    when 'nieuwwest' then 40000
    when 'oost'      then 100000
    when 'zuidoost'  then 100000
    when 'noord'     then 100000
    when 'centraal'  then 100000
    else null end;
  if maxi is null then raise exception 'onbekende wereld'; end if;
  maxi := maxi * team;                                   -- een team telt de punten van iedereen op
  if p_punten is null or p_punten < 0 or p_punten > maxi then raise exception 'score buiten grenzen'; end if;

  schoon := left(btrim(regexp_replace(coalesce(p_naam, ''), '[<>{}[:cntrl:]]', '', 'g')), case when team > 1 then 32 else 14 end);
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
  update scores set naam = schoon where speler = p_speler;
end $$;

-- Welke rijen horen bij een lijst: 'oost' / 'oost_2' precies, 'totaal' / 'totaal_2' / 'totaal_3' alle werelden van die grootte.
create or replace function public.hoort_bij(p_lijst text, p_wereld text)
returns boolean language sql immutable as $$
  select case
    when p_lijst = 'totaal'   then p_wereld not like '%\_%'
    when p_lijst = 'totaal_2' then p_wereld like '%\_2'
    when p_lijst = 'totaal_3' then p_wereld like '%\_3'
    else p_wereld = p_lijst end;
$$;

create or replace function public.ranglijst_lang(p_wereld text, p_speler uuid default null, p_aantal integer default 50)
returns table (plek bigint, naam text, punten bigint, ik boolean)
language sql stable security definer set search_path = public as $$
  with basis as (
    select speler, max(naam) as naam, sum(punten)::bigint as punten, min(gemaakt) as gemaakt
    from scores
    where hoort_bij(p_wereld, wereld)
    group by speler
  ), gerangschikt as (
    select speler, naam, punten, rank() over (order by punten desc, gemaakt asc) as plek from basis
  )
  select plek, naam, punten, speler = p_speler as ik
  from gerangschikt
  where plek <= least(greatest(coalesce(p_aantal, 50), 1), 100) or speler = p_speler
  order by plek
  limit least(greatest(coalesce(p_aantal, 50), 1), 100) + 1;
$$;

-- De oude top 10 ook: teams niet meer meetellen in het solo-totaal.
create or replace function public.ranglijst(p_wereld text, p_speler uuid default null)
returns table (plek bigint, naam text, punten bigint, ik boolean)
language sql stable security definer set search_path = public as $$
  select * from public.ranglijst_lang(p_wereld, p_speler, 10);
$$;

revoke all on function public.stuur_score(uuid, text, text, integer) from public;
revoke all on function public.ranglijst_lang(text, uuid, integer) from public;
revoke all on function public.ranglijst(text, uuid) from public;
grant execute on function public.stuur_score(uuid, text, text, integer) to anon;
grant execute on function public.ranglijst_lang(text, uuid, integer) to anon;
grant execute on function public.ranglijst(text, uuid) to anon;
