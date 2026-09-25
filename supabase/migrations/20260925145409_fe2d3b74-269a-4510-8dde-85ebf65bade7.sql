create type public.app_role as enum ('admin','supervisor','collector');

create table public.profiles (
  id uuid primary key,
  full_name text not null default '',
  email text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role app_role not null,
  unique (user_id, role)
);
grant select, insert, update, delete on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;

create or replace function public.is_staff(_user_id uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role in ('admin','supervisor')) $$;

create policy "Profiles readable by signed-in users" on public.profiles for select to authenticated using (true);
create policy "Users update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "Users insert own profile" on public.profiles for insert to authenticated with check (id = auth.uid());

create policy "Read own role or admin reads all" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.is_staff(auth.uid()));
create policy "Admins insert roles" on public.user_roles for insert to authenticated with check (public.has_role(auth.uid(),'admin'));
create policy "Admins update roles" on public.user_roles for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "Admins delete roles" on public.user_roles for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email,'@',1)), coalesce(new.email,''));
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  else
    insert into public.user_roles (user_id, role) values (new.id, 'collector');
  end if;
  return new;
end; $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.update_updated_at_column()
returns trigger language plpgsql set search_path = public
as $$ begin new.updated_at = now(); return new; end; $$;

create table public.debtors (
  id uuid primary key default gen_random_uuid(),
  ref_number text not null unique,
  customer_code text,
  name text not null,
  contact text not null default '',
  balance numeric not null default 0,
  currency text not null default 'TZS',
  reason text not null default '',
  status text not null default 'unreached',
  employer text,
  address text,
  id_number text,
  registered_date date not null default current_date,
  last_contact date,
  repayment_plan jsonb,
  assigned_to uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.debtors to authenticated;
grant all on public.debtors to service_role;
alter table public.debtors enable row level security;
create trigger debtors_updated before update on public.debtors for each row execute function public.update_updated_at_column();

create or replace function public.can_access_debtor(_debtor uuid)
returns boolean language sql stable security definer set search_path = public
as $$ select public.is_staff(auth.uid()) or exists (select 1 from public.debtors where id = _debtor and assigned_to = auth.uid()) $$;

create policy "View assigned or all for staff" on public.debtors for select to authenticated using (public.is_staff(auth.uid()) or assigned_to = auth.uid());
create policy "Staff add debtors" on public.debtors for insert to authenticated with check (public.is_staff(auth.uid()));
create policy "Staff or assignee update" on public.debtors for update to authenticated using (public.is_staff(auth.uid()) or assigned_to = auth.uid());
create policy "Admins delete debtors" on public.debtors for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  debtor_id uuid not null references public.debtors(id) on delete cascade,
  type text not null,
  date date not null default current_date,
  description text not null default '',
  outcome text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.activities to authenticated;
grant all on public.activities to service_role;
alter table public.activities enable row level security;
create policy "Access activities of accessible debtors" on public.activities for all to authenticated using (public.can_access_debtor(debtor_id)) with check (public.can_access_debtor(debtor_id));

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  debtor_id uuid not null references public.debtors(id) on delete cascade,
  amount numeric not null,
  date date not null default current_date,
  method text not null,
  reference text not null default '',
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.payments to authenticated;
grant all on public.payments to service_role;
alter table public.payments enable row level security;
create policy "Access payments of accessible debtors" on public.payments for all to authenticated using (public.can_access_debtor(debtor_id)) with check (public.can_access_debtor(debtor_id));

create table public.letters (
  id uuid primary key default gen_random_uuid(),
  debtor_id uuid not null references public.debtors(id) on delete cascade,
  template text not null,
  language text not null default 'en',
  title text not null,
  body text not null,
  status text not null default 'generated',
  sent_at timestamptz,
  delivered_at timestamptz,
  channel text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update, delete on public.letters to authenticated;
grant all on public.letters to service_role;
alter table public.letters enable row level security;
create trigger letters_updated before update on public.letters for each row execute function public.update_updated_at_column();
create policy "Access letters of accessible debtors" on public.letters for all to authenticated using (public.can_access_debtor(debtor_id)) with check (public.can_access_debtor(debtor_id));

create table public.org_settings (
  id int primary key default 1,
  company text not null default 'LLEKTA Recovery Ltd',
  address text not null default 'P.O. Box 1234, Dar es Salaam',
  phone text not null default '+255 700 000 000',
  email text not null default 'recovery@llekta.co.tz',
  signatory text not null default 'Head of Recoveries',
  updated_at timestamptz not null default now()
);
grant select, update on public.org_settings to authenticated;
grant all on public.org_settings to service_role;
alter table public.org_settings enable row level security;
create policy "Signed-in read settings" on public.org_settings for select to authenticated using (true);
create policy "Admins update settings" on public.org_settings for update to authenticated using (public.has_role(auth.uid(),'admin'));
insert into public.org_settings (id) values (1);