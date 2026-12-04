-- Jalankan seluruh SQL ini di Supabase > SQL Editor.
create table if not exists public.pockets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  type text not null check (type in ('income','expense')),
  created_at timestamptz not null default now()
);
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  pocket_id uuid references public.pockets(id) on delete set null,
  type text not null check (type in ('income','expense')),
  amount numeric(14,2) not null check (amount > 0),
  note text,
  transaction_date date not null default current_date,
  created_at timestamptz not null default now()
);
alter table public.pockets enable row level security;
alter table public.transactions enable row level security;
drop policy if exists "Users manage own pockets" on public.pockets;
create policy "Users manage own pockets" on public.pockets
for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage own transactions" on public.transactions;
create policy "Users manage own transactions" on public.transactions
for all to authenticated using (auth.uid() = user_id) with check (
  auth.uid() = user_id and (
    pocket_id is null or exists (
      select 1 from public.pockets p where p.id = pocket_id and p.user_id = auth.uid()
    )
  )
);
grant select, insert, update, delete on public.pockets to authenticated;
grant select, insert, update, delete on public.transactions to authenticated;
-- Penting: jangan pernah menaruh service_role key di kode browser.
