create or replace function public.admin_monthly_revenue()
returns numeric
language plpgsql
security definer
set search_path = public
as $$
declare
  month_start timestamptz;
  next_month_start timestamptz;
  revenue numeric;
begin
  if not is_admin() then
    raise exception 'Admin access required';
  end if;

  month_start := date_trunc('month', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata';
  next_month_start := month_start + interval '1 month';

  select coalesce(sum(amount), 0)
    into revenue
  from public.payments
  where status = 'Completed'
    and coalesce(paid_at, created_at) >= month_start
    and coalesce(paid_at, created_at) < next_month_start;

  return revenue;
end;
$$;

revoke all on function public.admin_monthly_revenue() from public, anon;
grant execute on function public.admin_monthly_revenue() to authenticated;
