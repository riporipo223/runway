begin;
create extension if not exists pgtap with schema extensions;
select plan(9);

insert into auth.users (id, email)
values ('00000000-0000-0000-0000-00000000000c', 'c@example.test');

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000c","role":"authenticated"}';

select throws_ok(
  $$select public.apply_subscription_event('scalev', 'x', now(),
     '00000000-0000-0000-0000-00000000000c', 'pro', 'active', 's', null)$$,
  '42501', null, 'a signed-in user cannot apply payment events');
select throws_ok($$select * from public.payment_events$$,
  '42501', null, 'a signed-in user cannot read payment events');

set local role service_role;

select is(public.apply_subscription_event('scalev', 'e1', '2026-01-02',
  '00000000-0000-0000-0000-00000000000c', 'pro', 'active', 'sub-1', null),
  'applied', 'first event applies');
select is(public.apply_subscription_event('scalev', 'e1', '2026-01-02',
  '00000000-0000-0000-0000-00000000000c', 'free', 'expired', 'sub-1', null),
  'duplicate', 'a repeated event is ignored');
select is(public.apply_subscription_event('scalev', 'e0', '2026-01-01',
  '00000000-0000-0000-0000-00000000000c', 'free', 'expired', 'sub-1', null),
  'stale', 'an older event does not overwrite a newer one');
select is((select plan::text from public.subscriptions
            where user_id = '00000000-0000-0000-0000-00000000000c'),
  'pro', 'the plan is still the newest one');

select throws_ok(
  $$select public.apply_subscription_event('scalev', 'e9', now(),
     '00000000-0000-0000-0000-0000000000ff', 'pro', 'active', 'sub-9', null)$$,
  'P0002', null, 'unknown users are reported');
select is((select count(*) from public.payment_events where event_id = 'e9'),
  0::bigint, 'a failed event is not marked as processed');
select is((select count(*) from public.payment_events), 2::bigint,
  'processed events are recorded once');

select * from finish();
rollback;
