# RILL booking backend
1. Create a Supabase project.
2. Copy the Project URL and public anon/publishable key from Project Settings → API.
3. Run schema.sql in the SQL Editor.
4. Put the Project URL and public key in assets/rill-config.js. Never use the service_role key in the website.
5. Create an administrator in Supabase Authentication. Add the user's UUID to public.rill_admins using: insert into public.rill_admins(user_id) values ('USER-UUID');
6. Test public submission, admin login and row-level security before launch.
Current guide rates are provisional and must be approved before the site is made indexable.