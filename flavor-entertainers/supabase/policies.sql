alter table user_roles enable row level security;
alter table services enable row level security;
alter table performers enable row level security;
alter table bookings enable row level security;
alter table messages enable row level security;
alter table message_templates enable row level security;
alter table performer_earnings enable row level security;
alter table service_extensions enable row level security;
alter table payment_requests enable row level security;
alter table audit_log enable row level security;

-- Helper: function to get current role
create or replace function app_role() returns text language sql stable as $$
  select coalesce((select role from user_roles where user_id = auth.uid()), 'customer');
$$;

-- SERVICES: public read, admin write
create policy "services: read all" on services
for select using (true);
create policy "services: admin write" on services
for insert with check (app_role() = 'admin');
create policy "services: admin update" on services
for update using (app_role() = 'admin');

-- PERFORMERS: admin full; performer self read
create policy "performers: admin all" on performers
for all using (app_role() = 'admin') with check (app_role() = 'admin');
create policy "performers: self read" on performers
for select using (user_id = auth.uid());

-- BOOKINGS: admin full; performer read assigned
create policy "bookings: admin all" on bookings
for all using (app_role() = 'admin') with check (app_role() = 'admin');
create policy "bookings: performer read assigned" on bookings
for select using (
  app_role() = 'performer' and
  performer_id = (select id from performers where user_id = auth.uid())
);

-- Messages: admin all; performer read
create policy "messages: admin all" on messages
for all using (app_role() = 'admin') with check (app_role() = 'admin');
create policy "messages: performer read" on messages
for select using (
  app_role() = 'performer' and
  booking_id in (
    select id from bookings where performer_id = (
      select id from performers where user_id = auth.uid()
    )
  )
);

-- Earnings/Extensions/Payments: admin full; performer read own
create policy "earnings: admin all" on performer_earnings
for all using (app_role() = 'admin') with check (app_role() = 'admin');
create policy "earnings: performer read own" on performer_earnings
for select using (
  app_role() = 'performer' and
  performer_id in (
    select id from performers where user_id = auth.uid()
  )
);

create policy "extensions: admin all" on service_extensions
for all using (app_role() = 'admin') with check (app_role() = 'admin');
create policy "extensions: performer create for assigned" on service_extensions
for insert with check (
  app_role() = 'performer' and
  booking_id in (
    select id from bookings where performer_id = (
      select id from performers where user_id = auth.uid()
    )
  )
);
create policy "extensions: performer read own bookings" on service_extensions
for select using (
  app_role() = 'performer' and
  booking_id in (
    select id from bookings where performer_id = (
      select id from performers where user_id = auth.uid()
    )
  )
);

create policy "payment_requests: admin all" on payment_requests
for all using (app_role() = 'admin') with check (app_role() = 'admin');
create policy "payment_requests: performer create/read own" on payment_requests
for select using (
  app_role() = 'performer' and performer_id in (
    select id from performers where user_id = auth.uid()
  )
) for insert with check (
  app_role() = 'performer' and performer_id in (
    select id from performers where user_id = auth.uid()
  )
);