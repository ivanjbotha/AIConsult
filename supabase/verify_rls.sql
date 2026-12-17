-- Run after the migration to confirm the security setup on the live project.
-- Expected: rls_enabled = true for all three tables, one policy each, and no
-- privileges at all for the anon role.

select c.relname as table_name, c.relrowsecurity as rls_enabled
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relname in ('clients', 'calls', 'reports')
order by 1;

select tablename, policyname, roles, cmd
from pg_policies
where schemaname = 'public' and tablename in ('clients', 'calls', 'reports')
order by 1, 2;

select table_name, privilege_type
from information_schema.role_table_grants
where table_schema = 'public' and grantee = 'anon'
  and table_name in ('clients', 'calls', 'reports');

-- Rows created before owner_id existed have no owner and are invisible to
-- everyone under these policies. This count should be zero.
select 'clients' as t, count(*) from public.clients where owner_id is null
union all select 'calls', count(*) from public.calls where owner_id is null
union all select 'reports', count(*) from public.reports where owner_id is null;
