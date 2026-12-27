-- The roles that every Supabase project has.
create role anon nologin noinherit;
create role authenticated nologin noinherit;
create role service_role nologin noinherit bypassrls;
create role authenticator login password 'test' noinherit;
grant anon, authenticated, service_role to authenticator;
create role supabase_auth_admin login password 'test' createrole noinherit;
create schema auth authorization supabase_auth_admin;
alter role supabase_auth_admin set search_path = 'auth';
grant usage on schema auth to anon, authenticated, service_role;
grant usage on schema public to anon, authenticated, service_role;
-- Supabase also gives new tables in "public" to these roles, so the test must show that our rules undo that.
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
