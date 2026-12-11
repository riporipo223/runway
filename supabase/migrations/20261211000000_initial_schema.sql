-- Money is stored as whole rupiah in bigint columns.
-- Balances, amounts received and outstanding amounts are derived, never stored.

create type public.transaction_type as enum ('income', 'expense');
create type public.expense_scope as enum ('personal', 'business');
create type public.project_status as enum ('prospect', 'active', 'on_hold', 'completed', 'cancelled');
create type public.payment_kind as enum ('deposit', 'milestone', 'final');
create type public.recurrence_frequency as enum ('monthly', 'quarterly', 'yearly');
create type public.subscription_plan as enum ('free', 'pro');
create type public.subscription_status as enum ('active', 'trialing', 'past_due', 'canceled', 'expired');

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Tables ---------------------------------------------------------------------

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text check (char_length(full_name) <= 120),
  profession text check (char_length(profession) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.financial_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  opening_balance bigint not null default 0,
  opening_balance_date date not null default ((now() at time zone 'Asia/Jakarta')::date),
  tax_reserve_percent numeric(5, 2) not null default 0 check (tax_reserve_percent between 0 and 100),
  planned_monthly_savings bigint not null default 0 check (planned_monthly_savings >= 0),
  -- Used for runway until the user has enough history.
  estimated_monthly_personal_expense bigint check (estimated_monthly_personal_expense >= 0),
  estimated_monthly_business_expense bigint check (estimated_monthly_business_expense >= 0),
  runway_lookback_months smallint not null default 3 check (runway_lookback_months between 1 and 12),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subscriptions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  plan public.subscription_plan not null default 'free',
  status public.subscription_status not null default 'active',
  provider text,
  provider_subscription_id text,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, provider_subscription_id)
);

create table public.transaction_categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  type public.transaction_type not null,
  scope public.expense_scope,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Expense categories are personal or business; income categories are neither.
  check ((type = 'expense') = (scope is not null)),
  unique (id, type, user_id),
  unique (id, user_id)
);

create unique index transaction_categories_name_key
  on public.transaction_categories (user_id, type, lower(btrim(name)));

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 160),
  client_name text not null check (char_length(btrim(client_name)) between 1 and 160),
  value bigint not null check (value >= 0),
  start_date date,
  deadline date,
  status public.project_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (deadline is null or start_date is null or deadline >= start_date),
  unique (id, user_id)
);

create index projects_user_status_idx on public.projects (user_id, status);

-- A payment is "paid" when an income transaction points at it.
create table public.project_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  project_id uuid not null,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  kind public.payment_kind not null default 'milestone',
  amount bigint not null check (amount > 0),
  due_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Composite keys stop a row from referencing another user's record.
  foreign key (project_id, user_id) references public.projects (id, user_id) on delete cascade,
  unique (id, project_id, user_id)
);

create index project_payments_project_idx on public.project_payments (project_id);
create index project_payments_user_due_idx on public.project_payments (user_id, due_date);

create table public.recurring_obligations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category_id uuid,
  name text not null check (char_length(btrim(name)) between 1 and 120),
  amount bigint not null check (amount > 0),
  scope public.expense_scope not null,
  frequency public.recurrence_frequency not null default 'monthly',
  start_date date not null,
  end_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or end_date >= start_date),
  foreign key (category_id, user_id) references public.transaction_categories (id, user_id)
    on delete set null (category_id),
  unique (id, user_id)
);

create index recurring_obligations_user_idx on public.recurring_obligations (user_id);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  type public.transaction_type not null,
  amount bigint not null check (amount > 0),
  transaction_date date not null,
  description text check (char_length(description) <= 500),
  category_id uuid not null,
  project_id uuid,
  project_payment_id uuid unique,
  recurring_obligation_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (project_payment_id is null or (type = 'income' and project_id is not null)),
  check (recurring_obligation_id is null or type = 'expense'),
  -- Also guarantees that the category type matches the transaction type.
  foreign key (category_id, type, user_id)
    references public.transaction_categories (id, type, user_id),
  foreign key (project_id, user_id) references public.projects (id, user_id),
  foreign key (project_payment_id, project_id, user_id)
    references public.project_payments (id, project_id, user_id),
  foreign key (recurring_obligation_id, user_id)
    references public.recurring_obligations (id, user_id)
    on delete set null (recurring_obligation_id)
);

create index transactions_user_date_idx on public.transactions (user_id, transaction_date desc);
create index transactions_category_idx on public.transactions (category_id);
create index transactions_project_idx on public.transactions (project_id);

-- Deleting a project or payment keeps the money history and only unlinks it.
-- Skipped during cascades: on account deletion the transactions are removed too.
create function public.unlink_project_transactions() returns trigger
language plpgsql set search_path = '' as $$
begin
  update public.transactions
     set project_id = null, project_payment_id = null
   where project_id = old.id;
  return old;
end;
$$;

create function public.unlink_payment_transaction() returns trigger
language plpgsql set search_path = '' as $$
begin
  update public.transactions
     set project_payment_id = null
   where project_payment_id = old.id;
  return old;
end;
$$;

create trigger unlink_transactions before delete on public.projects
  for each row when (pg_trigger_depth() = 0)
  execute function public.unlink_project_transactions();
create trigger unlink_transaction before delete on public.project_payments
  for each row when (pg_trigger_depth() = 0)
  execute function public.unlink_payment_transaction();

-- New accounts ---------------------------------------------------------------

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (user_id, full_name)
  values (new.id, left(new.raw_user_meta_data ->> 'full_name', 120));

  insert into public.financial_settings (user_id) values (new.id);
  insert into public.subscriptions (user_id) values (new.id);

  insert into public.transaction_categories (user_id, name, type, scope, is_default)
  select new.id, c.name, c.type::public.transaction_type, c.scope::public.expense_scope, true
    from (values
      ('Pembayaran Proyek', 'income', null),
      ('Penjualan Aset Digital', 'income', null),
      ('Pemasukan Lainnya', 'income', null),
      ('Tempat Tinggal', 'expense', 'personal'),
      ('Makan & Minum', 'expense', 'personal'),
      ('Transportasi', 'expense', 'personal'),
      ('Kesehatan', 'expense', 'personal'),
      ('Hiburan', 'expense', 'personal'),
      ('Pribadi Lainnya', 'expense', 'personal'),
      ('Software & Langganan', 'expense', 'business'),
      ('Peralatan Kerja', 'expense', 'business'),
      ('Pemasaran', 'expense', 'business'),
      ('Subkontraktor', 'expense', 'business'),
      ('Pajak', 'expense', 'business'),
      ('Bisnis Lainnya', 'expense', 'business')
    ) as c (name, type, scope);

  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Timestamps, RLS and grants -------------------------------------------------

do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'financial_settings', 'subscriptions', 'transaction_categories',
    'projects', 'project_payments', 'recurring_obligations', 'transactions'
  ] loop
    execute format(
      'create trigger set_updated_at before update on public.%I
         for each row execute function public.set_updated_at()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format(
      'create policy "owner can read" on public.%I for select to authenticated
         using ((select auth.uid()) = user_id)', t);
    execute format('grant select on public.%I to authenticated', t);
  end loop;

  -- Rows created at signup: the owner may only edit them.
  foreach t in array array['profiles', 'financial_settings'] loop
    execute format(
      'create policy "owner can update" on public.%I for update to authenticated
         using ((select auth.uid()) = user_id)
         with check ((select auth.uid()) = user_id)', t);
    execute format('grant update on public.%I to authenticated', t);
  end loop;

  foreach t in array array[
    'transaction_categories', 'projects', 'project_payments',
    'recurring_obligations', 'transactions'
  ] loop
    execute format(
      'create policy "owner can insert" on public.%I for insert to authenticated
         with check ((select auth.uid()) = user_id)', t);
    execute format(
      'create policy "owner can update" on public.%I for update to authenticated
         using ((select auth.uid()) = user_id)
         with check ((select auth.uid()) = user_id)', t);
    execute format(
      'create policy "owner can delete" on public.%I for delete to authenticated
         using ((select auth.uid()) = user_id)', t);
    execute format('grant insert, update, delete on public.%I to authenticated', t);
  end loop;
end;
$$;

-- subscriptions has no write policy or grant: only trusted server code changes it.
