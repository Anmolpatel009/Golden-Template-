# QUICKCOM Golden Template

Reusable Next.js commerce and administration foundation for initializing independent client storefronts on Supabase.

This repository is **GT-SOURCE**, the reusable template source of truth. It contains the application foundation, database baseline, client initializer, and automated fresh-database acceptance workflow. Each client deployment must use a separate repository checkout, Supabase project, credentials, and environment configuration.

> **Scope:** This repository documents QUICKCOM Golden Template and its client-onboarding workflow only. Client-specific credentials and private environment values do not belong in Git.

## What this repository provides

- Reusable Next.js administration and storefront foundation.
- Supabase application schema, constraints, indexes, routines, triggers, RLS policies, and Storage bucket definitions.
- Fresh-client initializer (`npm run setup:client`).
- Read-only post-install verification.
- GitHub Actions workflow that starts a disposable Supabase stack and exercises the actual initializer and database tests.

## Repository operating model

### GT-SOURCE

GT-SOURCE is the template-development repository. Build and validate reusable changes here. The original populated GT-SOURCE Supabase project is protected by the initializer and must not be treated as a fresh-client target.

### Client repositories

A client is initialized from a separate clone/repository. Each client has its own Supabase project, `.env.local`, Supabase project link, Auth users, first administrator, deployment secrets, and hosting configuration. Never copy GT-SOURCE `.env.local`, Supabase credentials, or production data into a client checkout.

## Quick start

### Develop GT-SOURCE

```bash
npm ci
npm run dev
```

Build validation:

```bash
npm run build
```

Use the scripts declared in `package.json` as the authoritative list of available commands.

### Initialize a new client

Run only from the root of the client's separate Golden Template checkout, after creating a fresh Supabase project and the first Auth user:

```bash
npm run setup:client
```

The initializer asks for the client project reference and first administrator email, configures only the public Supabase application values in `.env.local`, links the project, previews the migration, requires an explicit `APPLY` confirmation, applies the baseline, promotes the existing Auth user, and runs read-only verification.

Read [Client Initialization V1](docs/client-initialization-v1.md) before using this command.

### Run the automated fresh-database test

The Docker-backed local Supabase E2E workflow runs on a GitHub-hosted Ubuntu runner:

```text
QUICKCOM Client Initialization E2E
```

It starts a disposable Supabase stack, exports loopback-only test credentials, runs the real initializer in CI/local mode, executes database acceptance tests, and stops the stack. Read [Client Initialization CI](docs/client-initialization-ci.md).

A successful hosted client deployment does **not** by itself prove the GitHub Actions E2E workflow passed. Check the Actions run separately.

## Fresh-client database baseline

The active migration is:

```text
supabase/migrations/20261214000100_quickcom_client_baseline.sql
```

It represents the audited application schema and includes:

- 22 `public` application tables;
- audited constraints and indexes;
- 23 application routines, including the current reserved-stock `adjust_inventory` implementation;
- four updated-at application triggers;
- 65 public application RLS policies;
- 11 `storage.objects` policies;
- RLS enabled on all 22 application tables;
- four empty Storage bucket definitions;
- minimal table grants derived from RLS policy commands, explicit function EXECUTE grants, and restricted default privileges.

The baseline does not seed catalogue, store content, customer data, orders, Auth users, or Storage objects. The only expected application row created during initialization is the `admin_users` association for the first administrator.

Five earlier incremental migration files are retained in `supabase/migrations-archive/legacy-pre-baseline/` as historical reference, outside the active CLI migration directory. New migrations should be timestamped after `20261214000100`.

**Do not run `supabase db push` from this squashed baseline branch against the original populated GT-SOURCE development database.** Its remote migration history is older and separate from the fresh-client stream.

## Verified reference deployment: Client One

The first fresh-client reference deployment was completed for **GT-C1-ATITHI STUDIO** on 16 December 2026. Client-specific project references, organization identifiers, administrator email addresses, and keys are intentionally omitted from shared documentation.

The hosted initializer completed and read-only verification reported:

| Verification | Result |
|---|---:|
| Public application tables found / expected | 22 / 22 |
| Application tables with RLS enabled | 22 |
| Public application policies | 65 |
| Storage object policies | 11 |
| Application routines | 23 |
| Application triggers | 4 |
| Storage buckets | 4 |
| First administrator associations | 1 |
| Storage objects in application buckets | 0 |

All reported business-content tables were empty: products, categories, subcategories, inventory, orders, order items, profiles, product images, banners, storefront media, enquiries, and storefront configuration. `admin_users` contained the single expected administrator association.

This is evidence that the **hosted Client One initialization** completed. It does not prove that the GitHub Actions disposable-database workflow passed; verify that run independently.

## Security rules

- Never commit `.env.local`, `.env.supabase.local`, database passwords, Personal Access Tokens, service-role keys, or secret API keys.
- Keep `.env.supabase.local` in `.gitignore` in any working checkout that uses it.
- Use a project-scoped Supabase PAT with only the required permissions.
- `supabase link` requires read access to Project Settings, API Keys, and API Key Secrets for the target project.
- Scoped PATs do not support `supabase whoami`; validate with the actual required commands, such as `supabase projects list` and `supabase link`.
- Never put a secret/service-role key in a `NEXT_PUBLIC_` variable.
- Revoke and replace any token that has been exposed.
- Never reset or overwrite an existing client production database during fresh-client onboarding.

## Documentation

- [Client Initialization V1](docs/client-initialization-v1.md) — prerequisites, Supabase permissions, token handling, initializer flow, baseline contents, verification, and troubleshooting.
- [Client Initialization CI](docs/client-initialization-ci.md) — GitHub Actions workflow, disposable Supabase stack, CI mode, test responsibilities, and failure diagnosis.
- [Audits](docs/audits/) — schema and application readiness reviews.
- [Implementation notes](docs/implementation/) — feature-specific implementation records.

## Source-of-truth files

| Area | File |
|---|---|
| Client initializer | `scripts/initialize-client.mjs` |
| Baseline migration | `supabase/migrations/20261214000100_quickcom_client_baseline.sql` |
| Read-only verification SQL | `scripts/sql/verify-client.sql` |
| Database acceptance tests | `supabase/tests/client-initialization.test.sql` |
| CI workflow | `.github/workflows/client-initialization-e2e.yml` |
| Supabase CLI project configuration | `supabase/config.toml` |

When documentation and implementation differ, checked-in code and workflow are authoritative. Update documentation in the same change as behavior changes.
