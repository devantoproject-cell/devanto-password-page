-- Keep only the atomic paired operational-rules RPC used by the admin settings UI.
drop function if exists public.admin_set_operational_rule(text,numeric,date,text);
