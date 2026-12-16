create extension if not exists pgcrypto;

create table if not exists public.student_feedback (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users(id) on delete cascade,
  student_name text not null,
  student_email text,
  intern_id text,
  domain_name text,
  rating integer not null check (rating between 1 and 5),
  category text not null check (
    category in (
      'General',
      'Tasks & Content',
      'Dashboard & UI',
      'Certificate & Payment',
      'Bug Report',
      'Feature Request'
    )
  ),
  subject text not null,
  message text not null,
  status text not null default 'NEW' check (status in ('NEW', 'REVIEWED', 'RESOLVED')),
  admin_note text,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_student_feedback_student_id
  on public.student_feedback(student_id, created_at desc);

create index if not exists idx_student_feedback_status_created_at
  on public.student_feedback(status, created_at desc);

drop trigger if exists student_feedback_set_updated_at on public.student_feedback;
create trigger student_feedback_set_updated_at
  before update on public.student_feedback
  for each row execute function public.set_updated_at();

alter table public.student_feedback enable row level security;

drop policy if exists "students read own feedback" on public.student_feedback;
create policy "students read own feedback"
  on public.student_feedback
  for select
  using (student_id = auth.uid() or public.is_admin());

drop policy if exists "students insert own feedback" on public.student_feedback;
create policy "students insert own feedback"
  on public.student_feedback
  for insert
  with check (student_id = auth.uid());

drop policy if exists "admins update feedback" on public.student_feedback;
create policy "admins update feedback"
  on public.student_feedback
  for update
  using (public.is_admin())
  with check (public.is_admin());

revoke all on public.student_feedback from anon;
grant select, insert on public.student_feedback to authenticated;

create or replace function public.submit_student_feedback(
  p_rating integer,
  p_category text,
  p_subject text,
  p_message text,
  p_domain_name text default null,
  p_intern_id text default null
)
returns public.student_feedback
language plpgsql
security definer
set search_path = public
as $$
declare
  current_student uuid := auth.uid();
  v_name text;
  v_email text;
  v_domain text;
  v_intern_id text;
  v_subject text := btrim(coalesce(p_subject, ''));
  v_message text := btrim(coalesce(p_message, ''));
  created_row public.student_feedback%rowtype;
begin
  if current_student is null then
    raise exception 'Authentication required';
  end if;

  if p_rating is null or p_rating < 1 or p_rating > 5 then
    raise exception 'Please choose a star rating from 1 to 5.';
  end if;

  if char_length(v_subject) < 3 or char_length(v_subject) > 150 then
    raise exception 'Subject must be between 3 and 150 characters.';
  end if;

  if char_length(v_message) < 5 or char_length(v_message) > 2000 then
    raise exception 'Feedback message must be between 5 and 2000 characters.';
  end if;

  select p.full_name, u.email
    into v_name, v_email
  from public.profiles p
  join auth.users u on u.id = p.id
  where p.id = current_student;

  if v_name is null then
    v_name := 'Student';
  end if;

  select d.name
    into v_domain
  from public.internship_enrollments ie
  join public.domains d on d.id = ie.domain_id
  where ie.student_id = current_student
  order by ie.created_at desc
  limit 1;

  v_domain := coalesce(nullif(btrim(p_domain_name), ''), v_domain, 'Not Enrolled');
  v_intern_id := coalesce(nullif(btrim(p_intern_id), ''), 'CAI-' || upper(substr(current_student::text, 1, 8)));

  insert into public.student_feedback (
    student_id,
    student_name,
    student_email,
    intern_id,
    domain_name,
    rating,
    category,
    subject,
    message
  )
  values (
    current_student,
    v_name,
    v_email,
    v_intern_id,
    v_domain,
    p_rating,
    p_category,
    v_subject,
    v_message
  )
  returning * into created_row;

  return created_row;
end;
$$;

create or replace function public.admin_feedback_page(
  p_status text default null,
  p_search text default null,
  p_limit integer default 50,
  p_offset integer default 0
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status text := nullif(upper(btrim(coalesce(p_status, ''))), '');
  v_search text := nullif(btrim(coalesce(p_search, '')), '');
  v_result jsonb;
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;

  if p_limit is null or p_offset is null or p_limit < 1 or p_limit > 100 or p_offset < 0 then
    raise exception 'Invalid pagination parameters';
  end if;

  with summary_stats as (
    select
      count(*)::integer as total_count,
      count(*) filter (where status = 'NEW')::integer as new_count,
      count(*) filter (where status = 'REVIEWED')::integer as reviewed_count,
      count(*) filter (where status = 'RESOLVED')::integer as resolved_count,
      coalesce(round(avg(rating)::numeric, 1), 0)::numeric as avg_rating
    from public.student_feedback
  ),
  matching as (
    select *
    from public.student_feedback f
    where (v_status is null or v_status = 'ALL' or f.status = v_status)
      and (
        v_search is null
        or f.student_name ilike '%' || v_search || '%'
        or coalesce(f.student_email, '') ilike '%' || v_search || '%'
        or coalesce(f.intern_id, '') ilike '%' || v_search || '%'
        or coalesce(f.domain_name, '') ilike '%' || v_search || '%'
        or f.category ilike '%' || v_search || '%'
        or f.subject ilike '%' || v_search || '%'
        or f.message ilike '%' || v_search || '%'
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
  )
  select jsonb_build_object(
    'items', coalesce((select jsonb_agg(to_jsonb(v) order by v.created_at desc, v.id desc) from visible_rows v), '[]'::jsonb),
    'has_more', (select count(*) > p_limit from page_rows),
    'summary', (select to_jsonb(s) from summary_stats s)
  ) into v_result;

  return v_result;
end;
$$;

create or replace function public.admin_update_feedback_status(
  p_feedback_id uuid,
  p_status text,
  p_admin_note text default null
)
returns public.student_feedback
language plpgsql
security definer
set search_path = public
as $$
declare
  v_status text := upper(btrim(coalesce(p_status, '')));
  updated_row public.student_feedback%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;

  if v_status not in ('NEW', 'REVIEWED', 'RESOLVED') then
    raise exception 'Invalid feedback status';
  end if;

  update public.student_feedback
  set status = v_status,
      admin_note = nullif(btrim(coalesce(p_admin_note, '')), ''),
      reviewed_by = auth.uid(),
      reviewed_at = now()
  where id = p_feedback_id
  returning * into updated_row;

  if not found then
    raise exception 'Feedback item not found';
  end if;

  return updated_row;
end;
$$;

revoke all on function public.submit_student_feedback(integer, text, text, text, text, text) from public, anon;
grant execute on function public.submit_student_feedback(integer, text, text, text, text, text) to authenticated;

revoke all on function public.admin_feedback_page(text, text, integer, integer) from public, anon;
grant execute on function public.admin_feedback_page(text, text, integer, integer) to authenticated;

revoke all on function public.admin_update_feedback_status(uuid, text, text) from public, anon;
grant execute on function public.admin_update_feedback_status(uuid, text, text) to authenticated;
