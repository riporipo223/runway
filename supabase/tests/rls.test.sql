begin;
create extension if not exists pgtap with schema extensions;
select plan(21);

insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.test'),
  ('00000000-0000-0000-0000-00000000000b', 'b@example.test');

select is((select count(*) from public.transaction_categories
            where user_id = '00000000-0000-0000-0000-00000000000a'), 15::bigint,
          'signup copies default categories');
select is((select count(*) from public.subscriptions where plan = 'free'
            and user_id in ('00000000-0000-0000-0000-00000000000a',
                            '00000000-0000-0000-0000-00000000000b')), 2::bigint,
          'signup creates free subscriptions');

-- User B owns one project and one income transaction.
insert into public.projects (id, user_id, name, client_name, value) values
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-00000000000b', 'B', 'Klien', 1000);
insert into public.transactions (user_id, type, amount, transaction_date, category_id, project_id)
select user_id, 'income', 500, current_date, id, '00000000-0000-0000-0000-0000000000b1'
  from public.transaction_categories
 where user_id = '00000000-0000-0000-0000-00000000000b' and name = 'Pembayaran Proyek';

set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-00000000000a","role":"authenticated"}';

select is((select count(*) from public.projects), 0::bigint, 'A cannot see B projects');
select is((select count(*) from public.transactions), 0::bigint, 'A cannot see B transactions');
select is((select count(*) from public.profiles), 1::bigint, 'A sees only own profile');

update public.projects set name = 'stolen' where id = '00000000-0000-0000-0000-0000000000b1';
delete from public.transactions;
reset role;
select is((select name from public.projects where id = '00000000-0000-0000-0000-0000000000b1'),
          'B', 'A cannot update B project');
select is((select count(*) from public.transactions
            where user_id = '00000000-0000-0000-0000-00000000000b'), 1::bigint,
          'A cannot delete B transaction');
set local role authenticated;

select throws_ok(
  $$insert into public.projects (user_id, name, client_name, value)
    values ('00000000-0000-0000-0000-00000000000b', 'x', 'y', 1)$$,
  '42501', null, 'A cannot insert as B');

select throws_ok(
  $$insert into public.project_payments (project_id, title, amount)
    values ('00000000-0000-0000-0000-0000000000b1', 'x', 1)$$,
  '23503', null, 'A cannot attach a payment to B project');

select throws_ok($$update public.subscriptions set plan = 'pro'$$,
  '42501', null, 'user cannot upgrade own subscription');
select throws_ok(
  $$insert into public.subscriptions (user_id, plan)
    values ('00000000-0000-0000-0000-00000000000a', 'pro')$$,
  '42501', null, 'user cannot insert a subscription');

-- A: project, deposit, paid deposit.
insert into public.projects (id, name, client_name, value) values
  ('00000000-0000-0000-0000-0000000000a1', 'A', 'Klien', 1000);
insert into public.project_payments (id, project_id, title, kind, amount) values
  ('00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-0000000000a1', 'DP', 'deposit', 400);

select throws_ok(
  $$insert into public.transactions (type, amount, transaction_date, category_id)
    select 'expense', 1, current_date, id from public.transaction_categories
     where type = 'income' limit 1$$,
  '23503', null, 'category type must match transaction type');

select lives_ok(
  $$insert into public.transactions (type, amount, transaction_date, category_id, project_id, project_payment_id)
    select 'income', 400, current_date, id, '00000000-0000-0000-0000-0000000000a1',
           '00000000-0000-0000-0000-0000000000a2'
      from public.transaction_categories where name = 'Pembayaran Proyek'$$,
  'a payment can be marked as received');

select throws_ok(
  $$insert into public.transactions (type, amount, transaction_date, category_id, project_id, project_payment_id)
    select 'income', 400, current_date, id, '00000000-0000-0000-0000-0000000000a1',
           '00000000-0000-0000-0000-0000000000a2'
      from public.transaction_categories where name = 'Pembayaran Proyek'$$,
  '23505', null, 'a payment cannot be counted twice');

select lives_ok($$delete from public.projects where id = '00000000-0000-0000-0000-0000000000a1'$$,
  'project with received money can be deleted');
select is((select count(*) from public.transactions where project_id is null
            and project_payment_id is null and amount = 400), 1::bigint,
          'money history survives project deletion');

set local role anon;
set local request.jwt.claims = '{"role":"anon"}';
select throws_ok($$select * from public.transactions$$, '42501', null, 'anon has no access');
select throws_ok($$select * from public.profiles$$, '42501', null, 'anon cannot read profiles');
reset role;

select lives_ok($$delete from auth.users where id = '00000000-0000-0000-0000-00000000000b'$$,
  'account with data can be deleted');
select is((select count(*) from public.transactions
            where user_id = '00000000-0000-0000-0000-00000000000b'), 0::bigint,
          'account deletion removes transactions');
select is((select count(*) from public.projects
            where user_id = '00000000-0000-0000-0000-00000000000b'), 0::bigint,
          'account deletion removes projects');

select * from finish();
rollback;
