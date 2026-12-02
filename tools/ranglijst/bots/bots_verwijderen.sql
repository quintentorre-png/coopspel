-- De acht botspelers van de ranglijst weghalen (Q 2-12). Plakken in Supabase > SQL Editor > Run.
-- Bots herken je aan hun spelercode: die begint altijd met b0700000- (zie bots.mjs).
delete from public.scores where speler::text like 'b0700000-%';
