-- Reuse the existing audited public.set_commission_rate RPC.
drop function if exists public.admin_set_commission_rate(numeric,date,text);
