-- Close the previous operational-rule interval atomically before inserting the next version.
-- Existing values and historical records remain unchanged; only effective_to is bounded.
create or replace function public.admin_set_operational_rules(
  p_visit_radius_km numeric,
  p_max_debt_age_months numeric,
  p_effective_from date,
  p_reason text
) returns setof uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_visit uuid;
  v_debt uuid;
begin
  if v_user is null
     or not (
       public.is_admin()
       or exists (
         select 1 from public.user_roles ur
         where ur.user_id = v_user
           and ur.role = 'owner'
           and ur.is_active
           and not ur.is_deleted
       )
     ) then
    raise exception 'admin access required';
  end if;

  if p_visit_radius_km is null or p_visit_radius_km <= 0 or p_visit_radius_km > 100
     or p_max_debt_age_months is null or p_max_debt_age_months < 1 or p_max_debt_age_months > 36
     or p_effective_from is null
     or p_reason is null or length(trim(p_reason)) < 2 then
    raise exception 'invalid operational settings';
  end if;

  -- Serialize changes so two administrators cannot create overlapping versions.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext('devanto_operational_rule_versions'));

  if exists (
    select 1 from public.operational_rule_versions
    where rule_key in ('visit_radius_km', 'max_debt_age_months')
      and effective_from >= p_effective_from
  ) then
    raise exception 'effective date must be later than all existing versions';
  end if;

  update public.operational_rule_versions
     set effective_to = p_effective_from - 1
   where rule_key in ('visit_radius_km', 'max_debt_age_months')
     and effective_to is null
     and effective_from < p_effective_from;

  insert into public.operational_rule_versions(rule_key, numeric_value, effective_from, reason, created_by)
  values ('visit_radius_km', p_visit_radius_km, p_effective_from, trim(p_reason), v_user)
  returning id into v_visit;

  insert into public.operational_rule_versions(rule_key, numeric_value, effective_from, reason, created_by)
  values ('max_debt_age_months', p_max_debt_age_months, p_effective_from, trim(p_reason), v_user)
  returning id into v_debt;

  return next v_visit;
  return next v_debt;
end;
$$;

revoke all on function public.admin_set_operational_rules(numeric, numeric, date, text) from public;
grant execute on function public.admin_set_operational_rules(numeric, numeric, date, text) to authenticated;
