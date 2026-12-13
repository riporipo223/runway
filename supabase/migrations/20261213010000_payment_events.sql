-- Payment webhooks can arrive twice or out of order.

alter table public.subscriptions add column last_event_at timestamptz;

-- One row per processed event, so a repeated delivery changes nothing.
create table public.payment_events (
  provider text not null,
  event_id text not null,
  occurred_at timestamptz not null,
  received_at timestamptz not null default now(),
  primary key (provider, event_id)
);

-- No policies: only the service role touches this table.
alter table public.payment_events enable row level security;
revoke all on public.payment_events from anon, authenticated;
grant all on public.payment_events to service_role;

-- Records the event and updates the subscription in one transaction.
create function public.apply_subscription_event(
  p_provider text,
  p_event_id text,
  p_occurred_at timestamptz,
  p_user_id uuid,
  p_plan public.subscription_plan,
  p_status public.subscription_status,
  p_provider_subscription_id text default null,
  p_current_period_end timestamptz default null
) returns text
language plpgsql set search_path = '' as $$
begin
  insert into public.payment_events (provider, event_id, occurred_at)
  values (p_provider, p_event_id, p_occurred_at)
  on conflict do nothing;
  if not found then
    return 'duplicate';
  end if;

  update public.subscriptions
     set plan = p_plan,
         status = p_status,
         provider = p_provider,
         provider_subscription_id = p_provider_subscription_id,
         current_period_end = p_current_period_end,
         last_event_at = p_occurred_at
   where user_id = p_user_id
     and (last_event_at is null or last_event_at < p_occurred_at);
  if found then
    return 'applied';
  end if;

  if not exists (select 1 from public.subscriptions where user_id = p_user_id) then
    -- Rolls the event back too, so the provider's retry is processed again.
    raise exception 'unknown user' using errcode = 'P0002';
  end if;
  return 'stale';
end;
$$;

revoke execute on function public.apply_subscription_event from public, anon, authenticated;
grant execute on function public.apply_subscription_event to service_role;
