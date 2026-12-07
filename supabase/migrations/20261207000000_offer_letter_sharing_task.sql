create or replace function ensure_offer_letter_sharing_task(p_domain_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into tasks (
    domain_id,
    title,
    slug,
    task_number,
    short_description,
    description,
    learning_objective,
    prerequisites,
    guide,
    tools,
    deliverables,
    evaluation_criteria,
    allowed_submission_types,
    difficulty,
    estimated_hours,
    due_days,
    is_active,
    is_required,
    display_order
  )
  values (
    p_domain_id,
    'Task 0: Download and share your offer letter on LinkedIn',
    'download-and-share-offer-letter',
    0,
    'Download your internship offer letter and share it in a LinkedIn post.',
    'Download your official internship offer letter from the dashboard, then share it in a LinkedIn post to announce your internship.',
    'Practice presenting your new internship professionally on LinkedIn.',
    'An active internship enrollment and a LinkedIn account.',
    '{
      "overview": "Sharing your offer letter is an opportunity to announce your new internship and celebrate the start of your learning journey.",
      "expected_output": "Your offer letter is downloaded and shared in a LinkedIn post.",
      "learning_objectives": ["Download your offer letter from your internship dashboard.", "Create a professional LinkedIn post announcing your internship."],
      "prerequisites": ["Sign in to your InternJourneys dashboard.", "Have access to a LinkedIn account."],
      "steps": [
        {"step": 1, "title": "Download your offer letter", "description": "Open your dashboard and select Download Offer Letter."},
        {"step": 2, "title": "Create a LinkedIn post", "description": "Write a short announcement about your internship and attach the downloaded offer letter if you wish."},
        {"step": 3, "title": "Mark the task complete", "description": "Return here after publishing your post and select Mark as completed."}
      ],
      "recommended_resources": [{"title": "Open LinkedIn", "url": "https://www.linkedin.com/"}],
      "submission_checklist": ["The offer letter has been downloaded.", "The internship announcement has been posted on LinkedIn."]
    }'::jsonb,
    '["InternJourneys dashboard", "LinkedIn"]'::jsonb,
    '["Downloaded internship offer letter", "LinkedIn internship announcement"]'::jsonb,
    '[]'::jsonb,
    '[]'::jsonb,
    'Beginner',
    null,
    null,
    true,
    true,
    0
  )
  on conflict (domain_id, slug) do update set
    title = excluded.title,
    task_number = excluded.task_number,
    short_description = excluded.short_description,
    description = excluded.description,
    learning_objective = excluded.learning_objective,
    prerequisites = excluded.prerequisites,
    guide = excluded.guide,
    tools = excluded.tools,
    deliverables = excluded.deliverables,
    evaluation_criteria = excluded.evaluation_criteria,
    allowed_submission_types = excluded.allowed_submission_types,
    difficulty = excluded.difficulty,
    estimated_hours = excluded.estimated_hours,
    due_days = excluded.due_days,
    is_active = excluded.is_active,
    is_required = excluded.is_required,
    display_order = excluded.display_order,
    updated_at = now();
end;
$$;

create or replace function add_offer_letter_sharing_task_to_domain()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform ensure_offer_letter_sharing_task(new.id);
  return new;
end;
$$;

drop trigger if exists domains_add_offer_letter_sharing_task on domains;
create trigger domains_add_offer_letter_sharing_task
after insert on domains
for each row execute function add_offer_letter_sharing_task_to_domain();

do $$
declare
  domain_record record;
begin
  for domain_record in select id from domains loop
    perform ensure_offer_letter_sharing_task(domain_record.id);
  end loop;
end;
$$;

insert into student_tasks (enrollment_id, task_id, student_id, status)
select ie.id, t.id, ie.student_id, 'AVAILABLE'
from internship_enrollments ie
join tasks t on t.domain_id = ie.domain_id
where ie.status = 'ACTIVE'
  and t.slug = 'download-and-share-offer-letter'
  and t.task_number = 0
on conflict (enrollment_id, task_id) do nothing;

create or replace function complete_offer_letter_sharing_task(target_student_task_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  current_student uuid := auth.uid();
  target_record record;
begin
  if current_student is null then
    raise exception 'Authentication required';
  end if;

  select st.id, st.enrollment_id, st.status, ie.status as enrollment_status
    into target_record
  from student_tasks st
  join tasks t on t.id = st.task_id
  join internship_enrollments ie on ie.id = st.enrollment_id
  where st.id = target_student_task_id
    and st.student_id = current_student
    and t.slug = 'download-and-share-offer-letter'
    and t.task_number = 0
    and t.is_required = true
  for update of st;

  if not found then
    raise exception 'Offer-letter task not found';
  end if;

  if target_record.status = 'VERIFIED' then
    return;
  end if;

  if target_record.enrollment_status <> 'ACTIVE' then
    raise exception 'This internship enrollment is not active';
  end if;

  if target_record.status not in ('AVAILABLE', 'IN_PROGRESS') then
    raise exception 'This task cannot be completed in its current state';
  end if;

  update student_tasks
  set status = 'VERIFIED',
      verified_at = now(),
      verification_reason = 'Student confirmed they downloaded and shared their offer letter on LinkedIn.'
  where id = target_student_task_id;

  perform unlock_next_task(target_record.enrollment_id);
end;
$$;

revoke all on function ensure_offer_letter_sharing_task(uuid) from public, anon, authenticated;
revoke all on function add_offer_letter_sharing_task_to_domain() from public, anon, authenticated;
revoke all on function complete_offer_letter_sharing_task(uuid) from public, anon;
grant execute on function complete_offer_letter_sharing_task(uuid) to authenticated;
