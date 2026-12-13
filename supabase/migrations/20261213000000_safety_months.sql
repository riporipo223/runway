-- Months of expenses kept aside when estimating what is safe to spend.
alter table public.financial_settings
  add column safety_months smallint not null default 3
  check (safety_months between 0 and 24);
