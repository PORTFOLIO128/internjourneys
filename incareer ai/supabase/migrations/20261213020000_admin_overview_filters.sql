create or replace function public.admin_student_overview_filtered(p_filter_date date)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  if not is_admin() then
    raise exception 'Admin access required';
  end if;

  select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb)
    into result
  from (
    select
      p.id,
      p.full_name,
      p.initials,
      u.email,
      p.phone,
      p.college,
      p.graduation_year,
      p.created_at,
      enrollment.status as enrollment_status,
      d.name as domain,
      enrollment.start_date
    from public.profiles p
    join auth.users u on u.id = p.id
    left join lateral (
      select ie.status, ie.domain_id, ie.start_date
      from public.internship_enrollments ie
      where ie.student_id = p.id
      order by ie.created_at desc
      limit 1
    ) enrollment on true
    left join public.domains d on d.id = enrollment.domain_id
    where p.role = 'student'
      and (
        p_filter_date is null
        or coalesce(
          enrollment.start_date::date,
          (p.created_at at time zone 'Asia/Kolkata')::date
        ) = p_filter_date
      )
    order by p.created_at desc
  ) t;

  return result;
end;
$$;

create or replace function public.admin_payment_overview_filtered(
  p_filter_date date,
  p_status text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  if not is_admin() then
    raise exception 'Admin access required';
  end if;

  if p_status is not null and p_status not in ('Pending', 'Completed', 'Failed', 'Refunded') then
    raise exception 'Invalid payment status filter';
  end if;

  select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb)
    into result
  from (
    select
      py.id,
      py.amount,
      py.currency,
      py.purpose,
      py.status,
      py.created_at,
      py.provider_order_id,
      py.provider_payment_id,
      p.full_name as student_name,
      u.email
    from public.payments py
    join public.profiles p on p.id = py.student_id
    join auth.users u on u.id = py.student_id
    where (p_status is null or py.status = p_status)
      and (
        p_filter_date is null
        or (
          py.created_at >= (p_filter_date::timestamp at time zone 'Asia/Kolkata')
          and py.created_at < ((p_filter_date + 1)::timestamp at time zone 'Asia/Kolkata')
        )
      )
    order by py.created_at desc
  ) t;

  return result;
end;
$$;

revoke all on function public.admin_student_overview_filtered(date) from public, anon;
revoke all on function public.admin_payment_overview_filtered(date, text) from public, anon;
grant execute on function public.admin_student_overview_filtered(date) to authenticated;
grant execute on function public.admin_payment_overview_filtered(date, text) to authenticated;
