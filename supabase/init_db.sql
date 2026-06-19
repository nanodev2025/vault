-- init_db.sql
-- Script de création des tables, contraintes, triggers et policies RLS pour Supabase
-- Mobile-First SaaS RH: organizations, profiles, invitations, schedules, documents, leave_requests

-- Extensions
create extension if not exists "pgcrypto";

-- -----------------------------------
-- Table: organizations
-- -----------------------------------
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  stripe_customer_id text,
  subscription_status text,
  employee_count int default 0,
  inserted_at timestamptz default now()
);

-- NOTE: organizations est la table racine. RLS laissée désactivée pour permettre l'onboarding.

-- -----------------------------------
-- Table: profiles (référence auth.users)
-- -----------------------------------
create table if not exists public.profiles (
  id uuid primary key,
  organization_id uuid not null references public.organizations(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  job_title text,
  role text not null check (role in ('admin','employee')) default 'employee',
  status text default 'active',
  inserted_at timestamptz default now()
);

create index if not exists idx_profiles_organization_id on public.profiles(organization_id);

-- -----------------------------------
-- Table: invitations
-- -----------------------------------
create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  token uuid not null default gen_random_uuid(),
  email text not null,
  expires_at timestamptz not null default (now() + interval '15 days'),
  status text default 'pending',
  created_by uuid references public.profiles(id),
  inserted_at timestamptz default now()
);
create index if not exists idx_invitations_token on public.invitations(token);
create index if not exists idx_invitations_org on public.invitations(organization_id);

-- -----------------------------------
-- Table: schedules
-- -----------------------------------
create table if not exists public.schedules (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  start_time timestamptz not null,
  end_time timestamptz not null,
  description text,
  inserted_at timestamptz default now()
);
create index if not exists idx_schedules_org_user on public.schedules(organization_id, user_id);
create index if not exists idx_schedules_start on public.schedules(start_time);

-- -----------------------------------
-- Table: documents
-- -----------------------------------
create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete set null,
  title text,
  storage_path text not null,
  requires_signature boolean default false,
  sig_x numeric,
  sig_y numeric,
  sig_page int,
  signed_at timestamptz,
  inserted_at timestamptz default now()
);
create index if not exists idx_documents_org on public.documents(organization_id);
create index if not exists idx_documents_user on public.documents(user_id);

-- -----------------------------------
-- Table: leave_requests
-- -----------------------------------
create table if not exists public.leave_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  status text not null check (status in ('pending','approved','rejected')) default 'pending',
  created_at timestamptz default now()
);
create index if not exists idx_leave_requests_org on public.leave_requests(organization_id);
create index if not exists idx_leave_requests_user on public.leave_requests(user_id);

-- -----------------------------------
-- Trigger: tenir `employee_count` à jour dans organizations
-- -----------------------------------
create or replace function public.refresh_organization_employee_count() returns trigger as $$
begin
  update public.organizations set employee_count = (
    select count(*) from public.profiles p where p.organization_id = NEW.organization_id
  ) where id = NEW.organization_id;
  return NEW;
end;
$$ language plpgsql security definer;

create trigger trg_profiles_after_insert_update
after insert or delete on public.profiles
for each row execute function public.refresh_organization_employee_count();

-- Note: delete trigger uses OLD; the function reads NEW.organization_id which may be null on delete.
-- Provide safer triggers:
create or replace function public.refresh_organization_employee_count_on_delete() returns trigger as $$
begin
  update public.organizations set employee_count = (
    select count(*) from public.profiles p where p.organization_id = COALESCE(OLD.organization_id, NEW.organization_id)
  ) where id = COALESCE(OLD.organization_id, NEW.organization_id);
  return COALESCE(NEW, OLD);
end;
$$ language plpgsql security definer;

drop trigger if exists trg_profiles_after_ins_upd on public.profiles;
create trigger trg_profiles_after_ins_upd
after insert or update on public.profiles
for each row execute function public.refresh_organization_employee_count();

drop trigger if exists trg_profiles_after_delete on public.profiles;
create trigger trg_profiles_after_delete
after delete on public.profiles
for each row execute function public.refresh_organization_employee_count_on_delete();

-- -----------------------------------
-- RLS Policies
-- -----------------------------------
-- Helper: requester_org() expression used inline in policies
-- We use a subselect: (select organization_id from public.profiles where id = auth.uid())

-- PROFILES: permettre aux membres de la même organisation de lire la table.
alter table public.profiles enable row level security;

create policy "profiles_select_same_org" on public.profiles for select using (
  organization_id = (select organization_id from public.profiles where id = auth.uid())
);

-- Insert: allow if the caller is creating their own profile OR the caller is admin of the same organization
create policy "profiles_insert" on public.profiles for insert with check (
  (
    id = auth.uid()
  )
  or (
    (select role from public.profiles where id = auth.uid()) = 'admin'
    and organization_id = (select organization_id from public.profiles where id = auth.uid())
  )
);

-- Update: allow self-update, and allow admins of the same org to update any profile of that org
create policy "profiles_update" on public.profiles for update using (
  organization_id = (select organization_id from public.profiles where id = auth.uid())
) with check (
  (
    id = auth.uid()
  )
  or (
    (select role from public.profiles where id = auth.uid()) = 'admin'
    and organization_id = (select organization_id from public.profiles where id = auth.uid())
  )
);

-- DELETE: only admins of the same org
create policy "profiles_delete" on public.profiles for delete using (
  (select role from public.profiles where id = auth.uid()) = 'admin'
  and organization_id = (select organization_id from public.profiles where id = auth.uid())
);

-- INVITATIONS: only members of the same organization (admins create invites)
alter table public.invitations enable row level security;
create policy "invitations_select_same_org" on public.invitations for select using (
  organization_id = (select organization_id from public.profiles where id = auth.uid())
);
create policy "invitations_insert_admins" on public.invitations for insert with check (
  (select role from public.profiles where id = auth.uid()) = 'admin'
  and organization_id = (select organization_id from public.profiles where id = auth.uid())
);
create policy "invitations_update_admins" on public.invitations for update using (
  (select role from public.profiles where id = auth.uid()) = 'admin'
  and organization_id = (select organization_id from public.profiles where id = auth.uid())
) with check (
  (select role from public.profiles where id = auth.uid()) = 'admin'
  and organization_id = (select organization_id from public.profiles where id = auth.uid())
);

-- SCHEDULES: members of the same org can view; employees can only modify their own schedules; admins can modify all in org
alter table public.schedules enable row level security;
create policy "schedules_select_same_org" on public.schedules for select using (
  organization_id = (select organization_id from public.profiles where id = auth.uid())
);
create policy "schedules_insert_self_or_admin" on public.schedules for insert with check (
  (
    user_id = auth.uid() and organization_id = (select organization_id from public.profiles where id = auth.uid())
  )
  or (
    (select role from public.profiles where id = auth.uid()) = 'admin' and organization_id = (select organization_id from public.profiles where id = auth.uid())
  )
);
create policy "schedules_update_self_or_admin" on public.schedules for update using (
  organization_id = (select organization_id from public.profiles where id = auth.uid())
) with check (
  (
    user_id = auth.uid()
  )
  or (
    (select role from public.profiles where id = auth.uid()) = 'admin'
  )
);
create policy "schedules_delete_admin_only" on public.schedules for delete using (
  (select role from public.profiles where id = auth.uid()) = 'admin'
  and organization_id = (select organization_id from public.profiles where id = auth.uid())
);

-- DOCUMENTS: Admins see all docs of their org; employees see only their own docs
alter table public.documents enable row level security;
create policy "documents_select_org_or_owner" on public.documents for select using (
  organization_id = (select organization_id from public.profiles where id = auth.uid())
  and (
    (select role from public.profiles where id = auth.uid()) = 'admin'
    or user_id = auth.uid()
  )
);
create policy "documents_insert_admin_or_self" on public.documents for insert with check (
  (
    user_id = auth.uid() and organization_id = (select organization_id from public.profiles where id = auth.uid())
  )
  or (
    (select role from public.profiles where id = auth.uid()) = 'admin' and organization_id = (select organization_id from public.profiles where id = auth.uid())
  )
);
create policy "documents_update_admin_or_owner" on public.documents for update using (
  organization_id = (select organization_id from public.profiles where id = auth.uid())
) with check (
  (
    user_id = auth.uid()
  )
  or (
    (select role from public.profiles where id = auth.uid()) = 'admin'
  )
);
create policy "documents_delete_admin_only" on public.documents for delete using (
  (select role from public.profiles where id = auth.uid()) = 'admin'
  and organization_id = (select organization_id from public.profiles where id = auth.uid())
);

-- LEAVE_REQUESTS: employees can create and view their own requests; admins can view and manage all in the org
alter table public.leave_requests enable row level security;
create policy "leave_select" on public.leave_requests for select using (
  organization_id = (select organization_id from public.profiles where id = auth.uid())
  and (
    user_id = auth.uid() or (select role from public.profiles where id = auth.uid()) = 'admin'
  )
);
create policy "leave_insert_self" on public.leave_requests for insert with check (
  user_id = auth.uid() and organization_id = (select organization_id from public.profiles where id = auth.uid())
);
create policy "leave_update_admin_or_self" on public.leave_requests for update using (
  organization_id = (select organization_id from public.profiles where id = auth.uid())
) with check (
  user_id = auth.uid() or (select role from public.profiles where id = auth.uid()) = 'admin'
);
create policy "leave_delete_admin_only" on public.leave_requests for delete using (
  (select role from public.profiles where id = auth.uid()) = 'admin'
  and organization_id = (select organization_id from public.profiles where id = auth.uid())
);

-- -----------------------------------
-- Storage: créer bucket `documents` et policies sur storage.objects
-- -----------------------------------
-- Créez le bucket (via SQL function) :
select storage.create_bucket('documents', false);

-- Activer RLS sur storage.objects
alter table storage.objects enable row level security;

-- Policy: lecture dans le bucket documents si metadata.organization_id correspond
create policy "storage_documents_select_same_org" on storage.objects for select using (
  bucket_id = 'documents'
  and metadata ->> 'organization_id' = (select organization_id::text from public.profiles where id = auth.uid())
);

-- Policy: insert (upload) dans documents si metadata.organizatio\n-- Allow upload when metadata.organization_id equals requester's org
create policy "storage_documents_insert_same_org" on storage.objects for insert with check (
  bucket_id = 'documents'
  and metadata ->> 'organization_id' = (select organization_id::text from public.profiles where id = auth.uid())
  and (
    metadata ->> 'user_id' = auth.uid()
    or (select role from public.profiles where id = auth.uid()) = 'admin'
  )
);

-- Policy: delete/update only for admins of the org or the owner (uploader)
create policy "storage_documents_manage" on storage.objects for update, delete using (
  bucket_id = 'documents'
  and (
    (select role from public.profiles where id = auth.uid()) = 'admin'
    and metadata ->> 'organization_id' = (select organization_id::text from public.profiles where id = auth.uid())
  )
  or (
    metadata ->> 'user_id' = auth.uid()
  )
);

-- -----------------------------------
-- Indexes additionnels
-- -----------------------------------
create index if not exists idx_storage_objects_bucket on storage.objects(bucket_id);

-- FIN

-- Notes & recommandations:
-- 1) Lors des uploads vers Supabase Storage, ajoutez systématiquement `metadata: { organization_id, user_id }`.
-- 2) Si vous utilisez JWT custom claims pour `organization_id`, adaptez les policies pour lire directement la claim.
-- 3) Testez chaque policy via Supabase SQL Editor en simulant des requêtes avec `auth.uid()` approprié.
-- 4) Pour l'onboarding (création d'organisation + profile admin), vous devrez utiliser la `service_role` key côté Edge Function/Backend pour écrire l'organisation d'abord, puis créer le profile admin associé.
