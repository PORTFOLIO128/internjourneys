create or replace function public.admin_student_overview_page(
  p_filter_date date,
  p_search text,
  p_limit integer,
  p_offset integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb;
  search_term text := nullif(btrim(p_search), '');
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;
  if p_limit is null or p_offset is null or p_limit < 1 or p_limit > 100 or p_offset < 0 then
    raise exception 'Invalid pagination parameters';
  end if;

  with matching as (
    select
      p.id,
      p.full_name,
      p.initials,
      coalesce(u.email, '') as email,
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
      order by ie.created_at desc, ie.id desc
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
      and (
        search_term is null
        or p.full_name ilike '%' || search_term || '%'
        or u.email ilike '%' || search_term || '%'
        or coalesce(p.phone, '') ilike '%' || search_term || '%'
        or coalesce(p.college, '') ilike '%' || search_term || '%'
        or p.id::text ilike '%' || search_term || '%'
        or ('CAI-' || upper(substr(p.id::text, 1, 8))) ilike '%' || search_term || '%'
        or exists (
          select 1
          from public.internship_enrollments ie_search
          join public.domains d_search on d_search.id = ie_search.domain_id
          where ie_search.student_id = p.id
            and d_search.name ilike '%' || search_term || '%'
        )
      )
  ),
  page_rows as (
    select *
    from matching
    order by created_at desc, id desc
    limit p_limit + 1
    offset p_offset
  ),
  visible_rows as (
    select *
    from page_rows
    order by created_at desc, id desc
    limit p_limit
  ),
  items as (
    select
      v.*,
      coalesce(progress.domain_count, 0) as domain_count,
      coalesce(progress.completed_domain_count, 0) as completed_domain_count,
      coalesce(progress.domain_names, array[]::text[]) as domain_names
    from visible_rows v
    left join lateral (
      select
        count(distinct ie.domain_id)::integer as domain_count,
        count(distinct ie.domain_id) filter (where ie.status = 'COMPLETED')::integer as completed_domain_count,
        coalesce(
          array_agg(distinct history_domain.name order by history_domain.name)
            filter (where history_domain.name is not null),
          array[]::text[]
        ) as domain_names
      from public.internship_enrollments ie
      left join public.domains history_domain on history_domain.id = ie.domain_id
      where ie.student_id = v.id
    ) progress on true
  )
  select jsonb_build_object(
    'items', coalesce((select jsonb_agg(to_jsonb(items) order by items.created_at desc, items.id desc) from items), '[]'::jsonb),
    'has_more', (select count(*) > p_limit from page_rows)
  )
  into result;

  return result;
end;
$$;

create or replace function public.admin_payment_overview_page(
  p_filter_date date,
  p_status text,
  p_search text,
  p_limit integer,
  p_offset integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb;
  search_term text := nullif(btrim(p_search), '');
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;
  if p_status is not null and p_status not in ('Pending', 'Completed', 'Failed', 'Refunded') then
    raise exception 'Invalid payment status filter';
  end if;
  if p_limit is null or p_offset is null or p_limit < 1 or p_limit > 100 or p_offset < 0 then
    raise exception 'Invalid pagination parameters';
  end if;

  with matching as (
    select
      py.id,
      py.student_id,
      py.amount,
      py.currency,
      py.purpose,
      py.status,
      py.created_at,
      py.provider_order_id,
      py.provider_payment_id,
      prof.full_name as student_name
    from public.payments py
    join public.profiles prof on prof.id = py.student_id
    join auth.users u on u.id = py.student_id
    where (p_status is null or py.status = p_status)
      and (
        p_filter_date is null
        or (
          py.created_at >= (p_filter_date::timestamp at time zone 'Asia/Kolkata')
          and py.created_at < ((p_filter_date + 1)::timestamp at time zone 'Asia/Kolkata')
        )
      )
      and (
        search_term is null
        or coalesce(prof.full_name, '') ilike '%' || search_term || '%'
        or py.student_id::text ilike '%' || search_term || '%'
        or ('CAI-' || upper(substr(py.student_id::text, 1, 8))) ilike '%' || search_term || '%'
        or coalesce(py.purpose, '') ilike '%' || search_term || '%'
      )
  ),
  page_rows as (
    select *
    from matching
    order by created_at desc nulls last, id desc
    limit p_limit + 1
    offset p_offset
  ),
  summary as (
    select
      count(*)::integer as total_count,
      count(*) filter (where status = 'Completed')::integer as completed_count,
      count(*) filter (where status = 'Pending')::integer as pending_count,
      coalesce(sum(amount) filter (where status = 'Completed'), 0) as completed_amount,
      coalesce(sum(amount) filter (where status = 'Pending'), 0) as pending_amount
    from matching
  )
  select jsonb_build_object(
    'items', coalesce((
      select jsonb_agg(to_jsonb(page_rows) order by page_rows.created_at desc nulls last, page_rows.id desc)
      from (select * from page_rows limit p_limit) page_rows
    ), '[]'::jsonb),
    'has_more', (select count(*) > p_limit from page_rows),
    'summary', to_jsonb(summary)
  )
  into result
  from summary;

  return result;
end;
$$;

create or replace function public.admin_certificate_access_page(
  p_date_basis text,
  p_date_split text,
  p_date_value text,
  p_completion_filter text,
  p_payment_filter text,
  p_search text,
  p_limit integer,
  p_offset integer
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb;
  search_term text := nullif(btrim(p_search), '');
  selected_date date;
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;
  if p_date_basis is null or p_date_basis not in ('joined', 'payment')
    or p_date_split is null or p_date_split not in ('all', 'month', 'year', 'date')
    or p_completion_filter is null or p_completion_filter not in ('all', 'complete', 'incomplete')
    or p_payment_filter is null or p_payment_filter not in ('all', 'paid', 'unpaid') then
    raise exception 'Invalid certificate access filter';
  end if;
  if p_limit is null or p_offset is null or p_limit < 1 or p_limit > 100 or p_offset < 0 then
    raise exception 'Invalid pagination parameters';
  end if;
  if p_date_split = 'date' and coalesce(p_date_value, '') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
    raise exception 'A valid date is required';
  end if;
  if p_date_split = 'month' and coalesce(p_date_value, '') !~ '^[0-9]{4}-[0-9]{2}$' then
    raise exception 'A valid month is required';
  end if;
  if p_date_split = 'year' and coalesce(p_date_value, '') !~ '^[0-9]{4}$' then
    raise exception 'A valid year is required';
  end if;
  if p_date_split = 'date' then
    selected_date := p_date_value::date;
  end if;

  with base as (
    select
      p.id as student_id,
      coalesce(p.full_name, 'Student') as student_name,
      coalesce(u.email, '') as email,
      p.phone,
      p.college,
      p.graduation_year,
      p.created_at,
      coalesce(d.name, 'Not enrolled') as domain_name,
      ie.id as enrollment_id,
      ie.status as enrollment_status,
      coalesce(progress.required_task_count, 0) as required_task_count,
      coalesce(progress.verified_task_count, 0) as verified_task_count,
      coalesce(progress.required_task_count, 0) = coalesce(progress.verified_task_count, 0)
        and ie.id is not null as tasks_complete,
      coalesce(payment_summary.payment_completed, false) as payment_completed,
      case
        when coalesce(payment_summary.payment_completed, false) then 'Paid'
        when latest_payment.status = 'Completed' then 'Completed manually'
        else coalesce(latest_payment.status, 'Not paid')
      end as payment_status,
      latest_payment.amount as payment_amount,
      latest_payment.provider as payment_provider,
      latest_payment.created_at as payment_created_at,
      latest_payment.paid_at,
      latest_payment.provider_payment_id,
      latest_payment.provider_order_id,
      (override.student_id is not null) as admin_override,
      override.granted_at as override_granted_at,
      override.granted_by as override_granted_by,
      override.note as override_note,
      certificate_state.status as certificate_status,
      (
        coalesce(certificate_state.status, 'PENDING') <> 'REVOKED'
        and (
          override.student_id is not null
          or (
            ie.id is not null
            and coalesce(payment_summary.payment_completed, false)
            and coalesce(progress.required_task_count, 0) = coalesce(progress.verified_task_count, 0)
          )
        )
      ) as access_unlocked,
      coalesce(ie.start_date, (p.created_at at time zone 'Asia/Kolkata')::date) as joined_date,
      coalesce(
        (latest_payment.paid_at at time zone 'Asia/Kolkata')::date,
        (latest_payment.created_at at time zone 'Asia/Kolkata')::date
      ) as payment_date,
      issued_certificate.id as certificate_id_row,
      issued_certificate.domain_id as issued_certificate_domain_id,
      issued_certificate.enrollment_id as issued_certificate_enrollment_id,
      issued_certificate.certificate_id,
      issued_certificate.issue_date,
      issued_certificate.status as issued_certificate_status,
      issued_certificate.student_name as issued_student_name,
      issued_certificate.domain_name as issued_domain_name,
      issued_certificate.verification_url
    from public.profiles p
    join auth.users u on u.id = p.id
    left join lateral (
      select ie.id, ie.domain_id, ie.status, ie.start_date
      from public.internship_enrollments ie
      where ie.student_id = p.id
      order by ie.created_at desc, ie.id desc
      limit 1
    ) ie on true
    left join public.domains d on d.id = ie.domain_id
    left join lateral (
      select
        count(*) filter (where t.is_required)::integer as required_task_count,
        count(*) filter (where t.is_required and st.status = 'VERIFIED')::integer as verified_task_count
      from public.student_tasks st
      join public.tasks t on t.id = st.task_id
      where st.enrollment_id = ie.id
    ) progress on true
    left join lateral (
      select public.certificate_payment_is_verified(p.id, ie.id) as payment_completed
    ) payment_summary on true
    left join lateral (
      select py.status, py.amount, py.provider, py.created_at, py.paid_at,
             py.provider_payment_id, py.provider_order_id
      from public.payments py
      where py.student_id = p.id
        and py.enrollment_id = ie.id
        and py.purpose = 'Certificate fee'
      order by (
        py.provider in ('razorpay', 'cashfree')
        and py.status = 'Completed'
        and py.provider_payment_id is not null
      ) desc, py.created_at desc
      limit 1
    ) latest_payment on true
    left join public.certificate_access_overrides override on override.student_id = p.id
    left join lateral (
      select c.status
      from public.certificates c
      where c.student_id = p.id
        and c.enrollment_id is not distinct from ie.id
      order by c.created_at desc, c.id desc
      limit 1
    ) certificate_state on true
    left join lateral (
      select c.id, c.certificate_id, c.issue_date, c.status, c.student_id, c.domain_id,
             c.enrollment_id, c.student_name,
             c.domain_name, c.verification_url
      from public.certificates c
      where c.student_id = p.id
        and c.status = 'ISSUED'
      order by (c.enrollment_id is not distinct from ie.id) desc, c.created_at desc, c.id desc
      limit 1
    ) issued_certificate on true
    where p.role = 'student'
  ),
  matching as materialized (
    select *
    from base b
    where (p_completion_filter = 'all'
      or (p_completion_filter = 'complete' and b.tasks_complete)
      or (p_completion_filter = 'incomplete' and not b.tasks_complete))
      and (p_payment_filter = 'all'
        or (p_payment_filter = 'paid' and b.payment_completed)
        or (p_payment_filter = 'unpaid' and not b.payment_completed))
      and (
        p_date_split = 'all'
        or (
          p_date_basis = 'joined'
          and (
            (p_date_split = 'date' and b.joined_date = selected_date)
            or (p_date_split = 'month' and to_char(b.joined_date, 'YYYY-MM') = p_date_value)
            or (p_date_split = 'year' and to_char(b.joined_date, 'YYYY') = p_date_value)
          )
        )
        or (
          p_date_basis = 'payment'
          and (
            (p_date_split = 'date' and b.payment_date = selected_date)
            or (p_date_split = 'month' and to_char(b.payment_date, 'YYYY-MM') = p_date_value)
            or (p_date_split = 'year' and to_char(b.payment_date, 'YYYY') = p_date_value)
          )
        )
      )
      and (
        search_term is null
        or b.student_name ilike '%' || search_term || '%'
        or coalesce(b.email, '') ilike '%' || search_term || '%'
        or b.student_id::text ilike '%' || search_term || '%'
        or ('CAI-' || upper(substr(b.student_id::text, 1, 8))) ilike '%' || search_term || '%'
        or b.domain_name ilike '%' || search_term || '%'
        or coalesce(b.phone, '') ilike '%' || search_term || '%'
        or coalesce(b.college, '') ilike '%' || search_term || '%'
        or coalesce(b.certificate_id, '') ilike '%' || search_term || '%'
      )
  ),
  page_rows as (
    select *
    from matching
    order by created_at desc, student_id desc
    limit p_limit + 1
    offset p_offset
  ),
  summary as (
    select
      count(*)::integer as total_count,
      count(*) filter (where payment_completed)::integer as paid_count,
      count(*) filter (where access_unlocked)::integer as unlocked_count,
      count(*) filter (where admin_override)::integer as override_count
    from matching
  )
  select jsonb_build_object(
    'items', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'access', jsonb_build_object(
            'student_id', r.student_id,
            'student_name', r.student_name,
            'email', r.email,
            'domain_name', r.domain_name,
            'enrollment_id', r.enrollment_id,
            'enrollment_status', r.enrollment_status,
            'required_task_count', r.required_task_count,
            'verified_task_count', r.verified_task_count,
            'tasks_complete', r.tasks_complete,
            'payment_completed', r.payment_completed,
            'payment_status', r.payment_status,
            'payment_amount', r.payment_amount,
            'payment_provider', r.payment_provider,
            'payment_created_at', r.payment_created_at,
            'paid_at', r.paid_at,
            'provider_payment_id', r.provider_payment_id,
            'provider_order_id', r.provider_order_id,
            'admin_override', r.admin_override,
            'override_granted_at', r.override_granted_at,
            'override_granted_by', r.override_granted_by,
            'override_note', r.override_note,
            'certificate_status', r.certificate_status,
            'access_unlocked', r.access_unlocked
          ),
          'profile', jsonb_build_object(
            'name', r.student_name,
            'internId', 'CAI-' || upper(substr(r.student_id::text, 1, 8)),
            'joinedOn', coalesce(r.joined_date::text, '—'),
            'phone', coalesce(r.phone, ''),
            'college', coalesce(r.college, ''),
            'graduationYear', coalesce(r.graduation_year, '')
          ),
          'certificate', case
            when r.certificate_id_row is null then null
            else jsonb_build_object(
              'id', r.certificate_id_row,
              'certificate_id', r.certificate_id,
              'issue_date', r.issue_date,
              'status', r.issued_certificate_status,
              'student_id', r.student_id,
              'domain_id', r.issued_certificate_domain_id,
              'enrollment_id', r.issued_certificate_enrollment_id,
              'student_name', coalesce(r.issued_student_name, r.student_name),
              'domain_name', coalesce(r.issued_domain_name, r.domain_name),
              'verification_url', r.verification_url
            )
          end
        )
        order by r.created_at desc, r.student_id desc
      )
      from (select * from page_rows limit p_limit) r
    ), '[]'::jsonb),
    'has_more', (select count(*) > p_limit from page_rows),
    'summary', to_jsonb(summary)
  )
  into result
  from summary;

  return result;
end;
$$;

revoke all on function public.admin_student_overview_page(date, text, integer, integer) from public, anon;
revoke all on function public.admin_payment_overview_page(date, text, text, integer, integer) from public, anon;
revoke all on function public.admin_certificate_access_page(text, text, text, text, text, text, integer, integer) from public, anon;
grant execute on function public.admin_student_overview_page(date, text, integer, integer) to authenticated;
grant execute on function public.admin_payment_overview_page(date, text, text, integer, integer) to authenticated;
grant execute on function public.admin_certificate_access_page(text, text, text, text, text, text, integer, integer) to authenticated;

create index if not exists payments_created_at_id_desc_idx
  on public.payments (created_at desc, id desc);
create index if not exists payments_status_created_at_id_desc_idx
  on public.payments (status, created_at desc, id desc);
create index if not exists payments_completed_revenue_at_idx
  on public.payments ((coalesce(paid_at, created_at)))
  where status = 'Completed';
create index if not exists internship_enrollments_student_created_at_id_desc_idx
  on public.internship_enrollments (student_id, created_at desc, id desc);
create index if not exists profiles_student_created_at_id_desc_idx
  on public.profiles (created_at desc, id desc)
  where role = 'student';
create index if not exists payments_student_enrollment_purpose_created_at_desc_idx
  on public.payments (student_id, enrollment_id, purpose, created_at desc);
create index if not exists certificates_student_enrollment_created_at_desc_idx
  on public.certificates (student_id, enrollment_id, created_at desc);
