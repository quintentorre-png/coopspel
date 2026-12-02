-- Coop Fighter ranglijst, uitbreiding (Q 2-12): top 50 plus jouw eigen plek, om doorheen te scrollen.
-- Eén keer plakken in Supabase > SQL Editor > Run. De oude functie 'ranglijst' blijft gewoon bestaan.
create or replace function public.ranglijst_lang(p_wereld text, p_speler uuid default null, p_aantal integer default 50)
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
  where plek <= least(greatest(coalesce(p_aantal, 50), 1), 100) or speler = p_speler
  order by plek
  limit least(greatest(coalesce(p_aantal, 50), 1), 100) + 1;
$$;

revoke all on function public.ranglijst_lang(text, uuid, integer) from public;
grant execute on function public.ranglijst_lang(text, uuid, integer) to anon;
