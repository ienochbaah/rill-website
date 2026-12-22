# RILL booking backend setup

The website's booking estimator and online request form are built. The private dashboard is also included. They require a Supabase project before online submissions can be enabled.

## 1. Create the Supabase project
Create a project in Supabase and open **Project Settings → API**. Copy the Project URL and the publishable/anon public key. Do not use the service_role key in the website.

## 2. Create the database
Open the Supabase SQL Editor and run `schema.sql`.

## 3. Configure the website
Edit `assets/rill-config.js` and set:
- `supabaseUrl` to the Project URL
- `supabaseAnonKey` to the public anon/publishable key

These values are intended to be public. Database security is enforced by row-level security in the SQL schema.

## 4. Create the administrator
In Supabase Authentication, create the RILL administrator user with a strong password. Copy that user's UUID, then run this SQL as project owner:

```sql
insert into public.rill_admins (user_id)
values ('PASTE-AUTH-USER-UUID-HERE');
```

Only users added to `rill_admins` can read or update booking requests. Do not add ordinary customers to this table.

## 5. Test before launch
Submit a test request from the website, confirm it appears in the private dashboard, update its status, and verify that a logged-out visitor cannot read requests. Keep the website noindex until the owner approves the provisional price ranges and the full booking flow has passed testing.
