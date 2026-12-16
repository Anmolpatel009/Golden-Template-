# Global Admin Panel — Supabase foundation patch

This patch adds a minimal Supabase SSR and administrator-authentication foundation to the clean Next.js 16.3.1 scaffold. It only adds new files; it does not overwrite the existing root page, root layout, global stylesheet, or configuration.

## 0. Create a baseline checkpoint

The audit found no `.git` directory. Before applying changes, create a local Git checkpoint from the project root:

```powershell
git init
git add -A
git status --short
git commit -m "chore: baseline clean Next.js scaffold"
```

If Git requests an identity, configure your own local `user.name` and `user.email` first. These are local Git settings; do not copy placeholder identity values.

## 1. Install the matching Supabase packages

From the `admin-panel` project root, run:

```powershell
npm.cmd install @supabase/ssr@^0.12.7 @supabase/supabase-js@^2.111.0
```

## 2. Copy the patch files

Extract the ZIP into the `admin-panel` root, preserving folder structure. Merge folders when Windows asks. The patch adds:

- `.env.example`
- `proxy.ts`
- `lib/supabase/env.ts`
- `lib/supabase/client.ts`
- `lib/supabase/server.ts`
- `lib/supabase/proxy.ts`
- `lib/admin/auth.ts`
- `components/admin/sign-out-button.tsx`
- `app/login/page.tsx`
- `app/admin/layout.tsx`
- `app/admin/page.tsx`

## 3. Configure local environment

Copy `.env.example` to `.env.local` and set:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Use values from the same Supabase project whose schema and `is_admin()` function were audited. Do not use a service-role or secret key in a `NEXT_PUBLIC_` variable. Never commit `.env.local`.

## 4. Run checks

```powershell
npm.cmd run lint
npx.cmd tsc --noEmit
npm.cmd run build
```

Then start the app:

```powershell
npm.cmd run dev
```

Open `http://localhost:3000/login`, sign in with an existing Supabase Auth account whose `is_admin()` RPC returns true, and confirm `/admin` loads. Test a non-admin account too; it must be redirected to `/login`.

## Security notes

- `proxy.ts` refreshes the Supabase session only; it is not the authorization boundary.
- `requireAdmin()` checks the verified Supabase user and calls the database `is_admin()` RPC from the server.
- Any future Server Action, Route Handler, or data mutation must also enforce administrator authorization server-side. Do not rely on Proxy alone.
- The browser receives only the Supabase publishable key. Never put a service-role key in client code or any `NEXT_PUBLIC_` variable.
