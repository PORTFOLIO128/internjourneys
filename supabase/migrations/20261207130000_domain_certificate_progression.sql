alter table public.payments
  add column if not exists enrollment_id uuid
  references public.internship_enrollments(id) on delete set null;

update public.payments py
set enrollment_id = coalesce(
  (
    select c.enrollment_id
    from public.certificates c
    where c.student_id = py.student_id
      and c.enrollment_id is not null
      and c.status = 'ISSUED'
    order by abs(extract(epoch from (c.created_at - coalesce(py.paid_at, py.created_at))))
    limit 1
  ),
  (
    select ie.id
    from public.internship_enrollments ie
    where ie.student_id = py.student_id
    order by ie.created_at desc
    limit 1
  )
)
where py.purpose = 'Certificate fee'
  and py.enrollment_id is null;

create index if not exists idx_payments_student_enrollment_purpose_status
  on public.payments(student_id, enrollment_id, purpose, status);

create or replace function public.certificate_payment_is_verified(
  p_student_id uuid,
  p_enrollment_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.payments py
    where py.student_id = p_student_id
      and py.enrollment_id = p_enrollment_id
      and py.purpose = 'Certificate fee'
      and py.provider in ('razorpay', 'cashfree')
      and py.provider_payment_id is not null
      and py.status = 'Completed'
  );
$$;

revoke all on function public.certificate_payment_is_verified(uuid, uuid)
  from public, anon, authenticated;

create or replace function public.create_enrollment_for_student(
  p_student_id uuid,
  p_domain_id uuid
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  new_enrollment_id uuid;
  first_student_task_id uuid;
begin
  insert into public.internship_enrollments (student_id, domain_id, expected_end_date)
  select p_student_id, d.id, current_date + (d.duration_weeks * 7)
  from public.domains d
  where d.id = p_domain_id
    and d.is_active = true
  returning id into new_enrollment_id;

  if new_enrollment_id is null then
    raise exception 'Domain is not available';
  end if;

  insert into public.student_tasks (enrollment_id, task_id, student_id, status)
  select new_enrollment_id, t.id, p_student_id, 'IN_PROGRESS'
  from public.tasks t
  where t.domain_id = p_domain_id
    and t.is_active = true
  order by t.display_order asc, t.task_number asc;

  select st.id
    into first_student_task_id
  from public.student_tasks st
  join public.tasks t on t.id = st.task_id
  where st.enrollment_id = new_enrollment_id
    and t.is_required = true
  order by t.display_order asc, t.task_number asc
  limit 1;

  update public.student_tasks
    set status = 'AVAILABLE'
  where id = first_student_task_id;

  return new_enrollment_id;
end;
$$;

revoke all on function public.create_enrollment_for_student(uuid, uuid)
  from public, anon, authenticated;

create or replace function public.create_internship_enrollment(requested_domain_id uuid)
returns table(enrollment_id uuid, domain_id uuid, status text)
language plpgsql
security definer
set search_path = public
as $$
declare
  current_student uuid := auth.uid();
  new_enrollment_id uuid;
begin
  if current_student is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1 from public.profiles p
    where p.id = current_student and p.role = 'student'
  ) then
    raise exception 'Only student accounts can enroll';
  end if;

  perform pg_advisory_xact_lock(hashtext(current_student::text));

  if exists (
    select 1 from public.internship_enrollments ie
    where ie.student_id = current_student and ie.status = 'ACTIVE'
  ) then
    raise exception 'You already have an active internship';
  end if;

  if exists (
    select 1 from public.internship_enrollments ie
    where ie.student_id = current_student
  ) then
    raise exception 'Complete the current domain and receive its certificate before enrolling again';
  end if;

  if not exists (
    select 1 from public.domains d
    where d.id = requested_domain_id and d.is_active = true
  ) then
    raise exception 'Domain is not available';
  end if;

  new_enrollment_id := public.create_enrollment_for_student(current_student, requested_domain_id);

  return query select new_enrollment_id, requested_domain_id, 'ACTIVE'::text;
end;
$$;

revoke all on function public.create_internship_enrollment(uuid) from public, anon, authenticated;
grant execute on function public.create_internship_enrollment(uuid) to authenticated;

create or replace function public.advance_student_to_next_domain(p_requested_domain_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  current_student uuid := auth.uid();
  current_enrollment record;
  required_task_count integer := 0;
  verified_task_count integer := 0;
begin
  if current_student is null then
    raise exception 'Authentication required';
  end if;

  if not exists (
    select 1 from public.profiles p
    where p.id = current_student and p.role = 'student'
  ) then
    raise exception 'Only student accounts can advance domains';
  end if;

  perform pg_advisory_xact_lock(hashtext(current_student::text));

  select ie.id, ie.domain_id, ie.status
    into current_enrollment
  from public.internship_enrollments ie
  where ie.student_id = current_student
  order by ie.created_at desc
  limit 1
  for update;

  if current_enrollment.id is null then
    raise exception 'Enroll in a domain before advancing';
  end if;

  if current_enrollment.status = 'CANCELLED' then
    raise exception 'A cancelled domain enrollment cannot be used to advance';
  end if;

  if not exists (
    select 1 from public.domains d
    where d.id = p_requested_domain_id and d.is_active = true
  ) then
    raise exception 'The selected domain is not currently available';
  end if;

  if p_requested_domain_id = current_enrollment.domain_id
    or exists (
      select 1 from public.internship_enrollments ie
      where ie.student_id = current_student and ie.domain_id = p_requested_domain_id
    ) then
    raise exception 'You are already enrolled in this domain';
  end if;

  select
    count(*) filter (where t.is_required)::integer,
    count(*) filter (where t.is_required and st.status = 'VERIFIED')::integer
    into required_task_count, verified_task_count
  from public.student_tasks st
  join public.tasks t on t.id = st.task_id
  where st.enrollment_id = current_enrollment.id;

  if required_task_count = 0 or verified_task_count <> required_task_count then
    raise exception 'Complete and verify every required task in your current domain first';
  end if;

  if not public.certificate_payment_is_verified(current_student, current_enrollment.id) then
    raise exception 'Pay the ₹199 certificate fee (or ₹99 with a valid coupon) for your current domain first';
  end if;

  if not exists (
    select 1 from public.certificates c
    where c.student_id = current_student
      and c.enrollment_id = current_enrollment.id
      and c.status = 'ISSUED'
  ) then
    raise exception 'Receive your current domain certificate before advancing';
  end if;

  update public.internship_enrollments
    set status = 'COMPLETED'
  where id = current_enrollment.id
    and status = 'ACTIVE';

  return public.create_enrollment_for_student(current_student, p_requested_domain_id);
end;
$$;

revoke all on function public.advance_student_to_next_domain(uuid) from public, anon;
grant execute on function public.advance_student_to_next_domain(uuid) to authenticated;

create or replace function public.admin_student_domain_progress()
returns table (
  student_id uuid,
  domain_count integer,
  completed_domain_count integer,
  domain_names text[]
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;

  return query
    select
      p.id,
      count(distinct ie.domain_id)::integer,
      count(distinct ie.domain_id) filter (where ie.status = 'COMPLETED')::integer,
      coalesce(
        array_agg(distinct d.name order by d.name) filter (where d.name is not null),
        array[]::text[]
      )
    from public.profiles p
    left join public.internship_enrollments ie on ie.student_id = p.id
    left join public.domains d on d.id = ie.domain_id
    where p.role = 'student'
    group by p.id;
end;
$$;

revoke all on function public.admin_student_domain_progress() from public, anon;
grant execute on function public.admin_student_domain_progress() to authenticated;

create or replace function public.get_student_certificate_access(p_verification_base_url text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  current_student uuid := auth.uid();
  enrollment_record record;
  existing_certificate record;
  certificate_code text;
  verification_link text;
  is_overridden boolean := false;
  payment_completed boolean := false;
  latest_payment_status text;
  required_task_count integer := 0;
  verified_task_count integer := 0;
  tasks_complete boolean := false;
  access_reason text;
begin
  if current_student is null then
    raise exception 'Authentication required';
  end if;

  perform pg_advisory_xact_lock(hashtext(current_student::text));

  select ie.id, ie.domain_id, ie.expected_end_date,
         coalesce(d.name, 'Internship') as domain_name,
         coalesce(p.full_name, 'Student') as student_name
    into enrollment_record
  from public.profiles p
  left join lateral (
    select ie.id, ie.domain_id, ie.expected_end_date
    from public.internship_enrollments ie
    where ie.student_id = current_student
    order by ie.created_at desc
    limit 1
  ) ie on true
  left join public.domains d on d.id = ie.domain_id
  where p.id = current_student;

  select exists (
    select 1 from public.certificate_access_overrides o
    where o.student_id = current_student
  ) into is_overridden;

  payment_completed := public.certificate_payment_is_verified(current_student, enrollment_record.id);

  select py.status into latest_payment_status
  from public.payments py
  where py.student_id = current_student
    and py.enrollment_id = enrollment_record.id
    and py.purpose = 'Certificate fee'
  order by py.created_at desc
  limit 1;

  if enrollment_record.id is not null then
    select
      count(*) filter (where t.is_required)::integer,
      count(*) filter (where t.is_required and st.status = 'VERIFIED')::integer
      into required_task_count, verified_task_count
    from public.student_tasks st
    join public.tasks t on t.id = st.task_id
    where st.enrollment_id = enrollment_record.id;
    tasks_complete := required_task_count = verified_task_count;
  end if;

  select c.* into existing_certificate
  from public.certificates c
  where c.student_id = current_student
    and c.enrollment_id is not distinct from enrollment_record.id
  order by c.created_at desc
  limit 1;

  if found and existing_certificate.status = 'REVOKED' then
    return jsonb_build_object(
      'eligible', false,
      'reason', 'certificate_revoked',
      'payment_completed', payment_completed,
      'payment_status', coalesce(latest_payment_status, 'Not paid'),
      'required_task_count', required_task_count,
      'verified_task_count', verified_task_count,
      'tasks_complete', tasks_complete
    );
  end if;

  if is_overridden then
    access_reason := null;
  elsif enrollment_record.id is null then
    access_reason := 'enrollment_required';
  elsif not payment_completed then
    access_reason := 'payment_required';
  elsif not tasks_complete then
    access_reason := 'tasks_incomplete';
  end if;

  if access_reason is not null then
    if existing_certificate.id is not null and existing_certificate.status = 'ISSUED' then
      update public.certificates
      set status = 'PENDING', issue_date = null
      where id = existing_certificate.id;
    end if;

    return jsonb_build_object(
      'eligible', false,
      'reason', access_reason,
      'payment_completed', payment_completed,
      'payment_status', coalesce(latest_payment_status, 'Not paid'),
      'required_task_count', required_task_count,
      'verified_task_count', verified_task_count,
      'tasks_complete', tasks_complete
    );
  end if;

  verification_link := rtrim(p_verification_base_url, '/') || '/';

  if existing_certificate.id is not null then
    update public.certificates
    set status = 'ISSUED',
        issue_date = coalesce(issue_date, current_date),
        student_name = coalesce(student_name, enrollment_record.student_name),
        domain_name = coalesce(domain_name, enrollment_record.domain_name),
        verification_url = coalesce(verification_url, verification_link || certificate_id)
    where id = existing_certificate.id
    returning * into existing_certificate;
  else
    certificate_code := 'IJAS-' || extract(year from current_date)::text || '-'
      || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
    insert into public.certificates (
      student_id, enrollment_id, domain_id, certificate_id, issue_date,
      end_date, verification_url, student_name, domain_name, status
    ) values (
      current_student, enrollment_record.id, enrollment_record.domain_id,
      certificate_code, current_date, enrollment_record.expected_end_date,
      verification_link || certificate_code, enrollment_record.student_name,
      enrollment_record.domain_name, 'ISSUED'
    ) returning * into existing_certificate;
  end if;

  return jsonb_build_object(
    'eligible', true,
    'payment_completed', payment_completed,
    'payment_status', coalesce(latest_payment_status, 'Not paid'),
    'required_task_count', required_task_count,
    'verified_task_count', verified_task_count,
    'tasks_complete', tasks_complete,
    'certificate', to_jsonb(existing_certificate)
  );
end;
$$;

revoke all on function public.get_student_certificate_access(text) from public, anon;
grant execute on function public.get_student_certificate_access(text) to authenticated;

create or replace function public.admin_certificate_access_overview()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  result jsonb;
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;

  select coalesce(jsonb_agg(to_jsonb(t)), '[]'::jsonb)
    into result
  from (
    select
      p.id as student_id,
      p.full_name as student_name,
      u.email,
      coalesce(d.name, 'Not enrolled') as domain_name,
      ie.id as enrollment_id,
      ie.status as enrollment_status,
      coalesce(progress.required_task_count, 0) as required_task_count,
      coalesce(progress.verified_task_count, 0) as verified_task_count,
      coalesce(progress.required_task_count, 0) = coalesce(progress.verified_task_count, 0)
        and ie.id is not null as tasks_complete,
      public.certificate_payment_is_verified(p.id, ie.id) as payment_completed,
      case
        when public.certificate_payment_is_verified(p.id, ie.id) then 'Paid'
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
      certificate.status as certificate_status,
      (
        coalesce(certificate.status, 'PENDING') <> 'REVOKED'
        and (
          override.student_id is not null
          or (
            ie.id is not null
            and public.certificate_payment_is_verified(p.id, ie.id)
            and coalesce(progress.required_task_count, 0) = coalesce(progress.verified_task_count, 0)
          )
        )
      ) as access_unlocked
    from public.profiles p
    join auth.users u on u.id = p.id
    left join lateral (
      select ie.id, ie.domain_id, ie.status
      from public.internship_enrollments ie
      where ie.student_id = p.id
      order by ie.created_at desc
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
      order by c.created_at desc
      limit 1
    ) certificate on true
    where p.role = 'student'
    order by p.created_at desc
  ) t;

  return result;
end;
$$;

create or replace function public.set_certificate_access_override(
  p_student_id uuid,
  p_enabled boolean,
  p_note text,
  p_verification_base_url text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  student_record record;
  certificate_record record;
  payment_completed boolean := false;
  tasks_complete boolean := false;
  required_task_count integer := 0;
  verified_task_count integer := 0;
  certificate_code text;
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;

  select p.id, p.full_name, ie.id as enrollment_id, ie.domain_id,
         ie.expected_end_date, coalesce(d.name, 'Internship') as domain_name
    into student_record
  from public.profiles p
  left join lateral (
    select ie.id, ie.domain_id, ie.expected_end_date
    from public.internship_enrollments ie
    where ie.student_id = p.id
    order by ie.created_at desc
    limit 1
  ) ie on true
  left join public.domains d on d.id = ie.domain_id
  where p.id = p_student_id and p.role = 'student'
  for update of p;

  if not found then
    raise exception 'Student not found';
  end if;

  select c.* into certificate_record
  from public.certificates c
  where c.student_id = p_student_id
    and c.enrollment_id is not distinct from student_record.enrollment_id
  order by c.created_at desc
  limit 1;

  if p_enabled then
    if found and certificate_record.status = 'REVOKED' then
      raise exception 'A revoked certificate cannot be unlocked';
    end if;

    insert into public.certificate_access_overrides (student_id, granted_by, granted_at, note)
    values (p_student_id, auth.uid(), now(), nullif(trim(p_note), ''))
    on conflict (student_id) do update
      set granted_by = excluded.granted_by,
          granted_at = excluded.granted_at,
          note = excluded.note;

    if certificate_record.id is not null then
      update public.certificates
      set status = 'ISSUED',
          issue_date = coalesce(issue_date, current_date),
          student_name = coalesce(student_name, student_record.full_name),
          domain_name = coalesce(domain_name, student_record.domain_name),
          verification_url = coalesce(
            verification_url,
            rtrim(p_verification_base_url, '/') || '/' || certificate_id
          )
      where id = certificate_record.id;
    else
      certificate_code := 'IJAS-' || extract(year from current_date)::text || '-'
        || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
      insert into public.certificates (
        student_id, enrollment_id, domain_id, certificate_id, issue_date,
        end_date, verification_url, student_name, domain_name, status
      ) values (
        p_student_id, student_record.enrollment_id, student_record.domain_id,
        certificate_code, current_date, student_record.expected_end_date,
        rtrim(p_verification_base_url, '/') || '/' || certificate_code,
        student_record.full_name, student_record.domain_name, 'ISSUED'
      );
    end if;
  else
    delete from public.certificate_access_overrides where student_id = p_student_id;

    if certificate_record.id is not null and certificate_record.status <> 'REVOKED' then
      payment_completed := public.certificate_payment_is_verified(
        p_student_id,
        student_record.enrollment_id
      );

      if student_record.enrollment_id is not null then
        select
          count(*) filter (where t.is_required)::integer,
          count(*) filter (where t.is_required and st.status = 'VERIFIED')::integer
          into required_task_count, verified_task_count
        from public.student_tasks st
        join public.tasks t on t.id = st.task_id
        where st.enrollment_id = student_record.enrollment_id;
        tasks_complete := required_task_count = verified_task_count;
      end if;

      update public.certificates
      set status = case
            when payment_completed and tasks_complete then 'ISSUED'
            else 'PENDING'
          end,
          issue_date = case
            when payment_completed and tasks_complete then coalesce(issue_date, current_date)
            else null
          end
      where id = certificate_record.id;
    end if;
  end if;

  return jsonb_build_object('success', true, 'enabled', p_enabled);
end;
$$;

drop function if exists public.review_domain_change_request(uuid, text);
drop function if exists public.admin_list_domain_change_requests();
drop function if exists public.get_student_domain_change_requests();
drop function if exists public.request_domain_change(uuid);
drop table if exists public.domain_change_requests;
