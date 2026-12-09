create table if not exists certificate_coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  creator_name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint certificate_coupons_code_format check (code ~ '^[A-Z0-9][A-Z0-9_-]{2,39}$'),
  constraint certificate_coupons_creator_name_not_empty check (length(btrim(creator_name)) > 0)
);

alter table certificate_coupons enable row level security;

alter table payments
  add column if not exists coupon_id uuid references certificate_coupons(id) on delete restrict,
  add column if not exists coupon_code text,
  add column if not exists coupon_creator_name text,
  add column if not exists student_email text;

create index if not exists idx_payments_certificate_coupon_completed
  on payments(coupon_id, paid_at desc)
  where coupon_id is not null and status = 'Completed';

