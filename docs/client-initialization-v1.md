# QUICKCOM Client Initialization V1

## 1. Purpose and supported use

The client initializer provisions the QUICKCOM database foundation in a **new, empty Supabase project for a new client**. Run it from the root of that client's separate Golden Template checkout:

```bash
npm run setup:client
```

The initializer uses the pinned Supabase CLI `3.6.0`, validates the target, configures the two public Supabase application values, links the project, previews the active baseline migration, requires explicit confirmation, applies the migration, associates an existing Supabase Auth user with `public.admin_users`, and runs read-only verification.

This is not a database repair, upgrade, merge, clone, or reset command. Do not use it against an existing store or the populated GT-SOURCE development project.

## 2. Environment separation

| Environment | Purpose | May run fresh-client baseline? |
|---|---|---|
| GT-SOURCE + original populated source project | Template development/reference data | **No** |
| Separate client checkout + new empty client Supabase project | Client onboarding | **Yes** |
| GitHub Actions disposable Supabase stack | Automated acceptance testing | **Yes, CI mode only** |

Every client must have its own repository checkout, Supabase project, Auth users, `.env.local`, project link, and deployment secrets. Never copy the source `.env.local` into a client checkout. The initializer blocks the known populated GT-SOURCE project reference and refuses to overwrite an `.env.local` that points to that source project.

## 3. Prerequisites

1. Create a new Supabase project for the client.
2. Confirm the onboarding Supabase user has access to the target organization/project.
3. Create and confirm the first administrator as a Supabase Auth user using the intended sign-in method.
4. Have the project reference and public publishable key available.
5. Have the database password available for the CLI's secure prompt, if requested.
6. Run from the application root of the client's separate checkout.
7. Confirm the active migrations directory contains the expected baseline and no unrelated pending migrations.

The first administrator must already exist in `auth.users`. The initializer does not create the Auth account or set its password; it associates the existing Auth user's UUID with `public.admin_users`.

## 4. Credentials and their purpose

| Credential | Purpose | Correct handling |
|---|---|---|
| Project reference | Identifies the Supabase project | Initializer prompt / CLI `--project-ref` |
| Publishable key (`sb_publishable_...`) | Browser-safe Supabase client access | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in client `.env.local` |
| Supabase Personal Access Token (PAT) | Supabase Management API and CLI authentication | `SUPABASE_ACCESS_TOKEN` environment variable or CLI credential store |
| Database password | Authenticates the CLI database connection if requested | Secure CLI prompt or protected secret store; never `.env.local` |
| Secret/service-role key | Privileged server-side access | Protected server environment only; never a `NEXT_PUBLIC_` variable |

A publishable key is not a PAT. A PAT is not a database password. Never paste credentials into Git, issues, screenshots, or chat.

## 5. Supabase account access and scoped PATs

Supabase supports PATs scoped to selected organizations/projects and permissions. A token cannot grant more access than the Supabase user who created it.

For this workflow:

- `supabase projects list` requires Projects read access for the relevant organization.
- `supabase link` requires read access to **Project Settings**, **API Keys**, and **API Key Secrets** for the target project.
- The PAT must be scoped to the organization/project that contains the client project.
- The user's own membership and role must allow the requested access.

Create the token in the Supabase Dashboard account's Access Tokens page and select only the access needed. Do not commit it.

### Scoped-token compatibility

Supabase documents that `supabase whoami` does not work with organization- or project-scoped PATs. A `403` from `whoami` with a scoped PAT does not by itself mean that the token is invalid. Pass `SUPABASE_ACCESS_TOKEN` to the CLI commands and validate the actual required operations using `projects list` and `link`. The initializer's authentication preflight must recognize a present token and must not insist on successful `whoami` before continuing.

Official references:

- [Supabase Personal Access Tokens](https://supabase.com/docs/guides/platform/personal-access-tokens)
- [Scoped PATs general availability](https://supabase.com/changelog/scoped-personal-access-tokens-ga)
- [Supabase CLI login and global flags](https://supabase.com/docs/reference/cli/global-flags)

### Store a PAT locally in Bash/Codespaces

Ensure `.env.supabase.local` is listed in `.gitignore`, then create the local file without echoing the token:

```bash
touch .gitignore
grep -qxF '.env.supabase.local' .gitignore || \
  printf '\n.env.supabase.local\n' >> .gitignore

umask 077
read -rsp "Paste Supabase Personal Access Token: " TOKEN
printf '\n'
printf 'SUPABASE_ACCESS_TOKEN=%q\n' "$TOKEN" > .env.supabase.local
unset TOKEN
chmod 600 .env.supabase.local

git check-ignore .env.supabase.local
```

The final command must print `.env.supabase.local`. If it does not, stop and fix `.gitignore`.

Load the token into the current Bash session when needed:

```bash
set -a
source ./.env.supabase.local
set +a
```

Confirm that the target project is visible:

```bash
npx --yes supabase@3.6.0 projects list
```

Then link the client checkout:

```bash
npx --yes supabase@3.6.0 link --project-ref <CLIENT_PROJECT_REF>
```

Replace the placeholder with the client's 20-character project reference. Supply the database password through the CLI's secure prompt if requested. Do not put it in `.env.local`. Remove the PAT from the current process environment when finished:

```bash
unset SUPABASE_ACCESS_TOKEN
```

In a later shell session, load it again with `source ./.env.supabase.local`. Never print the file contents.

## 6. Hosted client initialization flow

Run from the root of the separate client checkout:

```bash
npm run setup:client
```

The interactive flow asks for:

1. **Supabase project reference** — the 20-character lowercase project ID.
2. **First administrator email** — the email of the Auth user already present in this project's `auth.users`.
3. **Publishable key** — requested only if `.env.local` does not already point to this project with a recognized public key.
4. **Initialization confirmation** — type the exact phrase:

```text
INITIALIZE <CLIENT_PROJECT_REF>
```

The initializer derives the public project URL from the project reference. It updates only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local`, preserving unrelated entries. If it needs to update that file, it creates a local backup first. Never provide a secret or service-role key at the publishable-key prompt.

### Mandatory migration dry-run review

The initializer runs a remote dry run. For a clean new client, it should list only:

```text
20261214000100_quickcom_client_baseline.sql
```

Stop if it lists additional migrations, a different project, or anything inconsistent with the intended fresh-client setup. Do not confirm application until the target and migration list are checked.

### Apply confirmation

Only after reviewing the dry-run output, type:

```text
APPLY <CLIENT_PROJECT_REF>
```

The initializer then applies the remote migration, runs first-admin association SQL, and executes read-only verification.

Do not run `supabase db reset` against the hosted project. Do not delete migration history to force a re-run.

## 7. What the baseline installs

Active migration:

```text
supabase/migrations/20261214000100_quickcom_client_baseline.sql
```

The audited baseline creates 22 `public` application tables:

- `admin_users`
- `bulk_order_enquiries`
- `categories`
- `category_banners`
- `collection_banners`
- `gt_storefront_config_drafts`
- `gt_storefront_config_published`
- `homepage_banners`
- `homepage_sections`
- `inventory`
- `inventory_adjustments`
- `order_items`
- `order_status_history`
- `orders`
- `product_images`
- `products`
- `profiles`
- `razorpay_webhook_events`
- `storefront_media`
- `storefront_nav_cards`
- `subcategories`
- `wedding_return_gift_enquiries`

It also includes:

- audited primary keys, unique constraints, check constraints, foreign keys, and indexes;
- 23 application routines, including the current reserved-stock `adjust_inventory` implementation;
- four updated-at application triggers;
- 65 public application RLS policies;
- 11 `storage.objects` policies;
- RLS enabled on all 22 application tables;
- four empty Storage bucket definitions;
- minimal table grants derived from RLS policy commands, explicit function EXECUTE grants, and restricted default privileges.

The audited baseline includes `numeric(12,2)` product-price values and `varchar(6)` delivery PIN-code values.

### Intentionally excluded

The baseline does not seed products, categories, subcategories, inventory, adjustments, product-image rows, Storage objects, orders, order items, customer profiles, enquiries, homepage/storefront content, storefront configuration rows, Auth users, passwords, sessions, customer data, or source-development secrets.

The four Storage bucket definitions are infrastructure configuration only. No objects are inserted into `storage.objects`.

### Fresh-project guard

The migration refuses to proceed if any of the 22 application tables, any of the four application buckets, or any of the named Storage policies already exist. This is not an upgrade or repair migration.

## 8. Migration lineage

The audited live schema already reflects the application state represented by five earlier incremental migration files. Those five files are retained in Git under:

```text
supabase/migrations-archive/legacy-pre-baseline/
```

They are historical reference files outside the active Supabase CLI migration directory. The complete fresh-client snapshot is the active baseline. New migrations for this stream must use timestamps later than `20261214000100`.

Do not run `supabase db push` from this squashed baseline branch against the original populated GT-SOURCE development project. Its remote migration history is older and separate.

## 9. First administrator provisioning

The initializer uses the supplied email to find the existing Auth user and inserts that user's UUID into `public.admin_users` with an idempotent insert (`ON CONFLICT DO NOTHING`).

- Create and confirm the Auth user before initialization.
- Use the exact email associated with the intended administrator account.
- The initializer does not create the Auth user, invite it, set/reset its password, or change its sign-in method.
- If the Auth user is missing, create/confirm it and rerun the initializer. The baseline migration is tracked and the admin association is idempotent; do not delete migration history.

## 10. Read-only verification and expected result

After migration and admin association, the initializer runs:

```text
scripts/sql/verify-client.sql
```

The report should confirm the expected schema, policies, routines, triggers, Storage buckets, RLS state, first-admin association, and empty business data.

### Client One reference result

The hosted initialization of **GT-C1-ATITHI STUDIO** completed successfully on 16 December 2026. Its verification report showed:

| Check | Verified result |
|---|---:|
| Public application tables | 22 found / 22 expected |
| Application tables with RLS enabled | 22 |
| Public application policies | 65 |
| `storage.objects` policies | 11 |
| Application routines | 23 |
| Application triggers | 4 |
| Storage buckets | 4 |
| First-admin associations | 1 |
| Storage objects in application buckets | 0 |
| Webhook table RLS enabled | `true` |

The row-count report showed zero rows in products, categories, subcategories, inventory, orders, order items, profiles, product images, storefront content, banners, enquiries, and storefront configuration. `admin_users` had exactly one row for the first administrator.

This is the expected result: schema and access controls installed, first administrator associated, and business content empty.

## 11. Post-initialization smoke test

From the client application root:

```bash
npm run dev
```

Verify that the app starts, the homepage loads, the existing Auth user can sign in, `/admin` is accessible to the provisioned administrator, catalogue/inventory/order/storefront screens show empty states, and no unexpected Storage objects or sample content exist.

The database verification report is not a substitute for application-level login and UI smoke testing.

## 12. Troubleshooting

### `Access token not provided`

The CLI process does not have `SUPABASE_ACCESS_TOKEN`. In Bash/Codespaces:

```bash
set -a
source ./.env.supabase.local
set +a
```

Then retry. Never print the token.

### `whoami` returns 403 with a scoped PAT

This is expected for organization- or project-scoped PATs. Supabase documents that `whoami` is unsupported for scoped tokens. The initializer must skip the `whoami` check when `SUPABASE_ACCESS_TOKEN` is present and proceed to the actual CLI operation. Do not treat this response alone as proof that the token is invalid.

### `supabase link` returns 403 / insufficient privileges

Check that the PAT is scoped to the organization and target project, that the Supabase user has project access, and that the token has Project Settings read, API Keys read, and API Key Secrets read permissions. Creating another token without fixing access or scope will not help.

### `projects list` says the checkout is not linked

The listing can still succeed and show available projects. Confirm the target project reference is present, then run `supabase link --project-ref <CLIENT_PROJECT_REF>`.

### Bash commands pasted into Windows PowerShell

`read -rsp`, `source`, `export`, and `unset` are Bash commands. Run those examples in Bash/Codespaces or translate them to PowerShell. Do not paste a `PS C:\...>` prompt into Bash.

If PowerShell blocks `npm.ps1` because of execution policy, use:

```powershell
npm.cmd run setup:client
```

### Dry run lists more than the baseline

Do not apply. Inspect the active `supabase/migrations` directory, confirm the client checkout is current, and verify the local project link. A clean fresh-client dry run should list only `20261214000100_quickcom_client_baseline.sql`.

### First-admin provisioning says the Auth user is missing

Create and confirm the first Auth user in the correct client Supabase project. Verify the email, then rerun the initializer. Do not delete the successfully applied migration.

### Verification counts do not match

Preserve the report and compare it with section 10. Investigate the migration and test source before changing production data. Do not reset the remote project as a troubleshooting shortcut.

## 13. Operational boundaries

- Hosted `npm run setup:client` targets the hosted client Supabase project and does not require a local Docker stack.
- `npm run setup:client -- --ci --local` is for the disposable local Supabase stack in GitHub Actions, not the hosted client project.
- The Docker-backed E2E test runs on GitHub-hosted Ubuntu. A Windows workstation without Docker should not attempt `supabase start` locally.
- Never copy a client's credential file into GT-SOURCE or another client.
- Never commit real client project references, administrator email addresses, database passwords, PATs, publishable keys, or service-role keys.
