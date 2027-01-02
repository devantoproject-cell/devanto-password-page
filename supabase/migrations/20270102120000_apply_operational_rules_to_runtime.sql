-- Keep maximum debt age in whole calendar months; the invoice trigger uses an integer month interval.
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
  if v_user is null or not (
    public.is_admin()
    or exists (
      select 1 from public.user_roles ur
      where ur.user_id = v_user and ur.role = 'owner'
        and ur.is_active and not ur.is_deleted
    )
  ) then
    raise exception 'admin access required';
  end if;

  if p_visit_radius_km is null or p_visit_radius_km <= 0 or p_visit_radius_km > 100
     or p_max_debt_age_months is null or p_max_debt_age_months < 1
     or p_max_debt_age_months > 36 or p_max_debt_age_months <> trunc(p_max_debt_age_months)
     or p_effective_from is null or p_reason is null or length(trim(p_reason)) < 2 then
    raise exception 'invalid operational settings';
  end if;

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
    and effective_to is null and effective_from < p_effective_from;

  insert into public.operational_rule_versions(rule_key,numeric_value,effective_from,reason,created_by)
  values ('visit_radius_km',p_visit_radius_km,p_effective_from,trim(p_reason),v_user)
  returning id into v_visit;

  insert into public.operational_rule_versions(rule_key,numeric_value,effective_from,reason,created_by)
  values ('max_debt_age_months',p_max_debt_age_months,p_effective_from,trim(p_reason),v_user)
  returning id into v_debt;

  return next v_visit;
  return next v_debt;
end;
$$;

revoke all on function public.admin_set_operational_rules(numeric,numeric,date,text) from public;
grant execute on function public.admin_set_operational_rules(numeric,numeric,date,text) to authenticated;

-- Apply versioned admin operational settings to runtime visit and debt calculations.
-- Historical invoices are not rewritten; only new credit invoices use the current rule.
create or replace function public.current_operational_rule_value(
  p_rule_key text,
  p_as_of date default ((now() at time zone 'Africa/Cairo')::date)
) returns numeric
language sql
stable
security definer
set search_path = ''
as $$
  select v.numeric_value
  from public.operational_rule_versions v
  where p_rule_key in ('visit_radius_km', 'max_debt_age_months')
    and v.rule_key = p_rule_key
    and v.effective_from <= p_as_of
    and (v.effective_to is null or v.effective_to >= p_as_of)
  order by v.effective_from desc
  limit 1
$$;

revoke all on function public.current_operational_rule_value(text,date) from public;
grant execute on function public.current_operational_rule_value(text,date) to authenticated;

create or replace function public.apply_operational_credit_due_date()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_as_of date;
  v_months numeric;
begin
  if new.payment_method = 'credit' then
    v_as_of := (coalesce(new.created_at, now()) at time zone 'Africa/Cairo')::date;
    v_months := coalesce(public.current_operational_rule_value('max_debt_age_months', v_as_of), 3);
    if v_months <> trunc(v_months) or v_months < 1 or v_months > 36 then
      raise exception 'Invalid active maximum debt age rule';
    end if;
    new.due_date := v_as_of + pg_catalog.make_interval(months => v_months::integer);
  end if;
  return new;
end;
$$;

revoke all on function public.apply_operational_credit_due_date() from public;

drop trigger if exists trg_apply_operational_credit_due_date on public.invoices;
create trigger trg_apply_operational_credit_due_date
before insert on public.invoices
for each row execute function public.apply_operational_credit_due_date();

create or replace function public.get_nearby_customers(
  p_latitude double precision,
  p_longitude double precision
) returns table(
  id uuid,
  customer_code text,
  name text,
  phone text,
  governorate text,
  center text,
  address text,
  distance_meters double precision
)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_radius_meters double precision;
begin
  if auth.uid() is null or not public.is_current_user_active() then
    raise exception 'Access denied: active authenticated account required';
  end if;

  if not exists (
    select 1 from public.user_roles ur
    where ur.user_id = auth.uid() and ur.role in ('admin', 'rep')
  ) then
    raise exception 'Access denied';
  end if;

  if p_latitude is null or p_longitude is null
     or p_latitude not between -90 and 90
     or p_longitude not between -180 and 180 then
    raise exception 'Invalid GPS coordinates';
  end if;

  v_radius_meters := coalesce(
    public.current_operational_rule_value('visit_radius_km', (now() at time zone 'Africa/Cairo')::date),
    2
  )::double precision * 1000;

  return query
  select
    c.id,
    c.customer_code,
    c.name,
    c.phone,
    c.governorate,
    c.center,
    c.address,
    (
      2 * 6371000 * asin(sqrt(least(
        1::double precision,
        power(sin(radians(c.latitude - p_latitude) / 2), 2)
        + cos(radians(p_latitude))
        * cos(radians(c.latitude))
        * power(sin(radians(c.longitude - p_longitude) / 2), 2)
      )))
    )::double precision
  from public.customers c
  where c.status = 'active'
    and c.latitude is not null
    and c.longitude is not null
    and (
      2 * 6371000 * asin(sqrt(least(
        1::double precision,
        power(sin(radians(c.latitude - p_latitude) / 2), 2)
        + cos(radians(p_latitude))
        * cos(radians(c.latitude))
        * power(sin(radians(c.longitude - p_longitude) / 2), 2)
      )))
    ) <= v_radius_meters
    and (
      exists (
        select 1 from public.user_roles ur
        where ur.user_id = auth.uid() and ur.role = 'admin'
      )
      or exists (
        select 1 from public.customer_assignments ca
        where ca.customer_id = c.id
          and ca.rep_user_id = auth.uid()
          and ca.ended_at is null
      )
    )
  order by distance_meters asc, c.name asc;
end;
$function$;

create or replace function public.list_nearby_assigned_customers(
  p_rep_latitude double precision,
  p_rep_longitude double precision
) returns table(
  customer_id uuid,
  customer_code text,
  customer_name text,
  distance_meters integer
)
language plpgsql
stable
security definer
set search_path = ''
as $function$
declare
  v_radius_meters double precision;
begin
  if auth.uid() is null or not public.is_current_user_active()
     or not exists (
       select 1 from public.user_roles ur
       where ur.user_id = auth.uid()
         and ur.role = 'rep' and ur.is_active and not ur.is_deleted
     ) then
    raise exception 'Active sales representative required';
  end if;

  if p_rep_latitude is null or p_rep_longitude is null
     or p_rep_latitude not between -90 and 90
     or p_rep_longitude not between -180 and 180 then
    raise exception 'Valid current GPS coordinates are required';
  end if;

  v_radius_meters := coalesce(
    public.current_operational_rule_value('visit_radius_km', (now() at time zone 'Africa/Cairo')::date),
    2
  )::double precision * 1000;

  return query
  select
    c.id,
    c.customer_code,
    c.name,
    round((
      2 * 6371000 * asin(sqrt(least(
        1::double precision,
        power(sin(radians(c.latitude - p_rep_latitude) / 2), 2)
        + cos(radians(p_rep_latitude)) * cos(radians(c.latitude))
        * power(sin(radians(c.longitude - p_rep_longitude) / 2), 2)
      )))
    )::numeric)::integer
  from public.customers c
  join public.customer_assignments ca on ca.customer_id = c.id
  where ca.rep_user_id = auth.uid()
    and ca.ended_at is null
    and c.status = 'active'
    and c.latitude is not null
    and c.longitude is not null
    and (
      2 * 6371000 * asin(sqrt(least(
        1::double precision,
        power(sin(radians(c.latitude - p_rep_latitude) / 2), 2)
        + cos(radians(p_rep_latitude)) * cos(radians(c.latitude))
        * power(sin(radians(c.longitude - p_rep_longitude) / 2), 2)
      )))
    ) <= v_radius_meters
  order by 4;
end;
$function$;

create or replace view public.customer_debt_open_items as
select
  customer_id,
  customer_code,
  customer_name,
  source_type,
  source_id,
  debt_at,
  outstanding_amount,
  case
    when source_type = 'invoice' then
      ((debt_at at time zone 'Africa/Cairo')::date
        + pg_catalog.make_interval(months => coalesce(
            public.current_operational_rule_value(
              'max_debt_age_months',
              (debt_at at time zone 'Africa/Cairo')::date
            ),
            3
          )::integer))::date
    else debt_at::date
  end as due_date
from public.customer_debt_open_items_base b;
