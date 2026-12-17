create table if not exists public.payment_settings (
  id text primary key default 'default' check (id = 'default'),
  base_price_rupees integer not null default 199 check (base_price_rupees in (199, 149, 99, 49)),
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

insert into public.payment_settings (id, base_price_rupees)
values ('default', 199)
on conflict (id) do nothing;

alter table public.payment_settings enable row level security;

drop policy if exists "anyone read payment settings" on public.payment_settings;
create policy "anyone read payment settings"
  on public.payment_settings
  for select
  to anon, authenticated
  using (true);

do $$
declare
  function_definition text;
  previous_message constant text := 'Pay the ₹199 certificate fee (or ₹99 with a valid coupon) for your current domain first';
  generic_message constant text := 'Pay the certificate fee for your current domain first';
begin
  select pg_get_functiondef('public.advance_student_to_next_domain(uuid)'::regprocedure)
    into function_definition;

  if function_definition is not null and position(previous_message in function_definition) > 0 then
    function_definition := replace(function_definition, previous_message, generic_message);
    execute function_definition;
  end if;
exception
  when undefined_function then
    null;
end
$$;
