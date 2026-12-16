# QUICKCOM Client Initialization V1

## Purpose

This is the reusable, fresh-client database setup built inside GT-SOURCE. Run it once in a newly cloned client repository against that client's fresh Supabase project:

```bash
npm run setup:client
```

The command uses the pinned Supabase CLI 3.6.0, previews the single baseline migration, asks for explicit confirmation, applies it, associates an existing Supabase Auth user with `public.admin_users`, and runs read-only verification. It blocks the known populated GT-SOURCE development project reference and refuses to overwrite a `.env.local` that points to that source project.

## Client prerequisites

1. Create a fresh Supabase project for the client.
2. Create/confirm the first administrator in Supabase Authentication (email/password or the configured auth method).
3. Have the project reference and public publishable key available.
4. Have a Supabase CLI account login available. The command invokes `npx --yes supabase@3.6.0 login` if needed.
5. Know the project's database password for the Supabase CLI link prompt. It is not written to `.env.local` or committed.

The initializer writes only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local`, preserving other entries and making a local backup first. Never supply a secret/service-role key.

## What the baseline creates

- 22 empty `public` application tables.
- Constraints and indexes from the audited GT-SOURCE database.
- 23 application routines from the live schema, with the current GT-SOURCE reserved-stock `adjust_inventory` implementation.
- Four updated-at triggers.
- 65 audited RLS policies across the public application tables and 11 audited `storage.objects` policies; RLS is enabled on all 22 application tables.
- Four empty Storage bucket definitions.
- Minimal table grants derived from RLS policy commands, explicit function EXECUTE grants, and restricted default privileges.

## What it deliberately does not copy

- Products, categories, subcategories, inventory or adjustments.
- Product image rows or Storage objects.
- Orders, order items, customer profiles or enquiries.
- Homepage banners/sections, nav cards or storefront media rows.
- Draft or published storefront configuration rows.
- Auth users, passwords, sessions or customer data.
- Development environment secrets.

The four Storage bucket definitions are infrastructure configuration, not uploaded content. The baseline inserts no objects into `storage.objects`.

## Fresh-project guard

The migration refuses to run if any of the 22 target application tables, any of the four application buckets, or any of the named Storage policies already exist. It must not be used to overwrite or repair an existing store. It is for a new client Supabase project only.

## Migration lineage / current five migration files

The live schema audit already reflects the application state represented by the current five incremental migration files. To prevent replaying those changes on top of the complete snapshot, the installer moves those five files to `supabase/migrations-archive/legacy-pre-baseline/`. They remain in Git as historical reference but are outside the active CLI migration directory. New migrations should be timestamped after `20261214000100`.

This is a fresh-client baseline stream. Do not run `supabase db push` from this squashed branch against the original GT-SOURCE development database. Its existing remote migration history is older and separate; no change is made to that database by installing these repository files.

## Important operational notes

- If migration push succeeds but first-admin provisioning fails because the Auth user does not exist yet, create/confirm that Auth user and rerun `npm run setup:client`. The migration is tracked and will not be applied twice; admin provisioning is idempotent.
- The legacy `public.reset_catalog()` and legacy payment creator are intentionally not granted to API roles. The current admin UI uses `admin_reset_catalog(...)`.
- `razorpay_webhook_events` has RLS enabled and receives no anon/authenticated table grants. Service-role backend processing only.
- The baseline uses the actual audited `numeric(12,2)` and `varchar(6)` types.
