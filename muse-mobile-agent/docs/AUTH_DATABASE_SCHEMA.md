# Muse AI Auth Database Schema (Supabase)

## Scope

This project uses **Supabase Auth as the only authentication source of truth** for email/password signup and signin.

- No custom auth tables were created.
- No custom `public.users`, `public.profiles`, or authentication tables were added.
- No auth triggers/functions/migrations were added.
- Passwords and sessions are managed by Supabase Auth, not app tables.

## Source of Truth (Supabase-managed)

Use Supabase built-in auth objects/services only:

- `auth.users` — registered user identities/records (managed by Supabase Auth).
- Supabase Auth email/password credentials.
- Supabase Auth Sessions — issues/refreshes/revokes authenticated sessions.

Do not manually create/alter `auth.users` columns or internal Supabase auth tables.

## Auth Fields Used by Muse AI

The app reads/writes only Supabase-managed auth data:

- `auth.users.id` (UUID, Supabase-managed)
- `auth.users.email` (email identity)
- `auth.users.created_at` (Supabase-managed)
- `auth.users.email_confirmed_at` / confirmation state (Supabase-managed)
- `user_metadata.full_name` (provided at signup; stored in Supabase Auth user metadata)
- Session tokens/session object (Supabase Auth session)

## Email/Password Flow

- Signup calls `supabase.auth.signUp({ email, password, options: { data } })`.
- Signin calls `supabase.auth.signInWithPassword({ email, password })`.
- Signup stores the display name in Supabase Auth `user_metadata`; it does not create a public profile row.
- Email confirmations are disabled so signup returns a session immediately.
- Supabase Auth issues and persists the session. The app persists it using the configured Supabase client storage.

## Required Supabase Dashboard Configuration (No SQL migration)

Configure in Supabase Dashboard (Authentication settings):

1. **Email provider**
   - Authentication > Providers > Email: **Enabled**.

2. **Email confirmation**
   - Turn **Confirm email** off so signup returns an authenticated session immediately.
   - Signup does not wait for an email confirmation screen.

3. **Password policy**
   - Set the minimum length and password rules to match the app's signup validation.

4. **Signups**
   - Allow email signups.
   - Existing users sign in with their email and password.

5. **Sessions**
   - Use Supabase Auth session management defaults (refresh tokens managed by Supabase).
   - Client uses publishable/anon key only; no service-role key in app.

## Security Rules

- Supabase Auth manages `auth.users`, password hashes, and session internals.
- Client uses only `EXPO_PUBLIC_SUPABASE_URL` + publishable key (`EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`).
- Never expose service-role credentials to the mobile app.
- No direct client access/grants to internal auth tables.
- Never store passwords or session tokens in custom tables or logs.

## Verification Checklist (Supabase Dashboard)

- Confirm Email provider is enabled.
- Confirm email signups are allowed.
- Confirm **Confirm email** is disabled if signup should create a session immediately.
- Confirm new accounts appear under Authentication > Users.

## Runtime Verification (App Flows)

1. **Signup (new email)**
   - Submit name, email, password, and confirmation.
   - Account is created and a session is established immediately.
2. **Signin (existing email)**
   - Enter email and password.
   - The Supabase session is restored.
3. **Signout**
   - Sign out and confirm protected routes return to the welcome screen.

## Repo Notes

- `src/lib/supabase.ts` uses Supabase publishable key + AsyncStorage session persistence (client-safe).
- `src/services/auth.ts` uses Supabase Auth `signUp`, `signInWithPassword`, and signout APIs.
- No `public.users` or `public.profiles` table is needed for authentication. Add a profile table only if the product later needs app-owned profile fields.
