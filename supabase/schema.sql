create extension if not exists pgcrypto;

create table if not exists public.students (
	id uuid primary key default gen_random_uuid(),
	name text not null,
	email text not null unique,
	department text not null,
	year text not null,
	avatar_url text,
	bio text,
	preferred_theme text not null default 'system' check (preferred_theme in ('light', 'dark', 'system')),
	created_at timestamptz not null default now()
);

alter table public.students
	add column if not exists preferred_theme text not null default 'system';

create table if not exists public.skills (
	id uuid primary key default gen_random_uuid(),
	student_id uuid not null references public.students(id) on delete cascade,
	name text not null,
	category text not null,
	proficiency text not null check (proficiency in ('Beginner', 'Intermediate', 'Advanced')),
	created_at timestamptz not null default now()
);

create table if not exists public.certifications (
	id uuid primary key default gen_random_uuid(),
	student_id uuid not null references public.students(id) on delete cascade,
	title text not null,
	issuer text not null,
	date text not null,
	url text,
	status text not null check (status in ('Pending', 'Verified', 'Rejected')),
	created_at timestamptz not null default now()
);

create table if not exists public.workshops (
	id uuid primary key default gen_random_uuid(),
	student_id uuid not null references public.students(id) on delete cascade,
	title text not null,
	date text not null,
	duration text not null,
	description text not null,
	status text not null check (status in ('Pending', 'Verified', 'Rejected')),
	created_at timestamptz not null default now()
);

create table if not exists public.badges (
	id uuid primary key default gen_random_uuid(),
	student_id uuid not null references public.students(id) on delete cascade,
	name text not null,
	icon text not null,
	description text not null,
	date_earned text not null,
	created_at timestamptz not null default now()
);

create table if not exists public.notifications (
	id uuid primary key default gen_random_uuid(),
	student_id uuid not null references public.students(id) on delete cascade,
	type text not null check (type in ('verification', 'reminder', 'achievement')),
	title text not null,
	description text not null,
	time text not null,
	read boolean not null default false,
	created_at timestamptz not null default now()
);

create unique index if not exists notifications_seed_unique
	on public.notifications (student_id, type, title, time);

alter table public.students enable row level security;
alter table public.skills enable row level security;
alter table public.certifications enable row level security;
alter table public.workshops enable row level security;
alter table public.badges enable row level security;
alter table public.notifications enable row level security;

drop policy if exists "allow read students" on public.students;
drop policy if exists "allow read skills" on public.skills;
drop policy if exists "allow read certifications" on public.certifications;
drop policy if exists "allow read workshops" on public.workshops;
drop policy if exists "allow read badges" on public.badges;
drop policy if exists "allow read notifications" on public.notifications;
drop policy if exists "allow write students" on public.students;
drop policy if exists "allow write skills" on public.skills;
drop policy if exists "allow write certifications" on public.certifications;
drop policy if exists "allow write workshops" on public.workshops;
drop policy if exists "allow write badges" on public.badges;
drop policy if exists "allow write notifications" on public.notifications;

create policy "allow read students" on public.students for select using (true);
create policy "allow read skills" on public.skills for select using (true);
create policy "allow read certifications" on public.certifications for select using (true);
create policy "allow read workshops" on public.workshops for select using (true);
create policy "allow read badges" on public.badges for select using (true);
create policy "allow read notifications" on public.notifications for select using (true);

create policy "allow write students" on public.students for all using (true) with check (true);
create policy "allow write skills" on public.skills for all using (true) with check (true);
create policy "allow write certifications" on public.certifications for all using (true) with check (true);
create policy "allow write workshops" on public.workshops for all using (true) with check (true);
create policy "allow write badges" on public.badges for all using (true) with check (true);
create policy "allow write notifications" on public.notifications for all using (true) with check (true);

insert into public.students (id, name, email, department, year, avatar_url, bio)
values (
	'11111111-1111-1111-1111-111111111111',
	'Adi Sharma',
	'adi@unistudent.edu',
	'Computer Science',
	'Final Year',
	null,
	'Focused on full-stack development and cloud technologies.'
)
on conflict (email) do update set
	name = excluded.name,
	department = excluded.department,
	year = excluded.year,
	avatar_url = excluded.avatar_url,
	bio = excluded.bio;

insert into public.skills (student_id, name, category, proficiency)
values
	('11111111-1111-1111-1111-111111111111', 'React', 'Frontend', 'Advanced'),
	('11111111-1111-1111-1111-111111111111', 'Python', 'Programming', 'Intermediate'),
	('11111111-1111-1111-1111-111111111111', 'PostgreSQL', 'Database', 'Intermediate')
on conflict do nothing;

insert into public.certifications (student_id, title, issuer, date, url, status)
values
	('11111111-1111-1111-1111-111111111111', 'React Developer Certificate', 'Coursera', '2025-11-12', null, 'Verified'),
	('11111111-1111-1111-1111-111111111111', 'AWS Cloud Foundations', 'AWS Academy', '2026-01-08', null, 'Pending')
on conflict do nothing;

insert into public.workshops (student_id, title, date, duration, description, status)
values
	('11111111-1111-1111-1111-111111111111', 'AI for Developers Bootcamp', '2026-02-10', '6h', 'Hands-on workshop on practical AI app integrations.', 'Pending'),
	('11111111-1111-1111-1111-111111111111', 'Placement Readiness Sprint', '2026-01-22', '3h', 'Resume review and mock interview workshop.', 'Verified')
on conflict do nothing;

insert into public.badges (student_id, name, icon, description, date_earned)
values
	('11111111-1111-1111-1111-111111111111', 'Quick Learner', 'sparkles', 'Completed first verified certification.', '2025-11-15')
on conflict do nothing;

insert into public.notifications (student_id, type, title, description, time, read)
values
	('11111111-1111-1111-1111-111111111111', 'verification', 'Certification Verified', 'Your React Developer Certificate has been verified.', '2h ago', false),
	('11111111-1111-1111-1111-111111111111', 'reminder', 'Workshop Reminder', 'Placement Readiness Sprint starts tomorrow at 10:00 AM.', '8h ago', false),
	('11111111-1111-1111-1111-111111111111', 'achievement', 'New Badge Unlocked', 'You earned the Quick Learner badge.', '1d ago', true)
on conflict do nothing;
