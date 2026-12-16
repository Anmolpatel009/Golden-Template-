# QUICKCOM Client Initialization E2E

## 1. Purpose

The GitHub Actions workflow validates fresh-client setup on a **disposable local Supabase stack** before template changes are accepted.

Workflow file:

```text
.github/workflows/client-initialization-e2e.yml
```

CI must execute the actual repository initializer and actual baseline migration. It must not substitute a simplified test-only schema or a mock database. It must never connect to Client One, another hosted client project, or the populated GT-SOURCE project.

## 2. Triggers and runner

The current workflow is configured for `push`, `pull_request` targeting `main`, and manual `workflow_dispatch`. It runs on `ubuntu-latest`, uses Node.js 24, installs dependencies with `npm ci`, and pins Supabase CLI 3.6.0 to match the initializer.

The workflow declares `contents: read` permissions and uses a concurrency group that cancels superseded runs for the same workflow/ref.

## 3. E2E job lifecycle

The workflow sequence is:

1. Check out the repository.
2. Set up Node.js 24 and npm caching.
3. Install lockfile-defined dependencies with `npm ci`.
4. Install Supabase CLI 3.6.0.
5. Start a disposable local Supabase stack.
6. Export and validate local Supabase credentials for subsequent steps.
7. Run the actual initializer in CI/local mode:
   ```bash
   npm run setup:client -- --ci --local
   ```
8. Run the database acceptance suite:
   ```bash
   npm run test:client-setup
   ```
9. Stop the local stack in an `if: always()` cleanup step.

No hosted client secrets or production database credentials are required by this job.

## 4. Starting the local stack

The workflow starts Supabase on a GitHub-hosted Ubuntu runner, where Docker is available. Current logic supports a committed lockfile or no lockfile:

```bash
if [ -s supabase/supabase.lock ]; then
  echo "Using pinned Supabase service versions."
  supabase start
else
  echo "No lockfile found. Using bundled Supabase CLI service versions."
  env -u CI supabase start
fi
```

Do not make `supabase/supabase.lock` a mandatory precondition unless the repository deliberately adopts and commits it. A previous failure was caused by requiring a lockfile even though Supabase startup had succeeded.

A Windows developer machine without Docker should not run this local-stack step. Use GitHub Actions for the full Docker-backed database test.

## 5. Local credential export and safety

After startup, the workflow runs:

```bash
supabase status -o env
```

The workflow parser accepts only `API_URL`, `PUBLISHABLE_KEY`, `ANON_KEY`, `SERVICE_ROLE_KEY`, and `SECRET_KEY`. It strips wrapping quotes, validates that the API URL uses HTTP and resolves only to loopback (`127.0.0.1`, `localhost`, or `[::1]`), checks that a public key and local privileged test key are present, and exports approved values through `GITHUB_ENV`.

The parser deliberately does not export `DB_URL`, which may contain a database password. It removes the temporary env file after parsing. Never weaken loopback validation or allow a hosted Supabase URL into this job.

The service-role/secret key exists only in the disposable local test environment. It must not be printed, uploaded as an artifact, or copied into a client `.env.local`.

## 6. Why CI invokes the actual initializer

The command:

```bash
npm run setup:client -- --ci --local
```

must exercise the repository's real initialization code against the local stack. CI mode must:

- accept only a loopback local Supabase API URL;
- use credentials exported by the preceding workflow step or the local CLI status output;
- never accept a hosted project URL or the GT-SOURCE project reference;
- use the same baseline migration as hosted onboarding;
- exercise first-admin provisioning against a disposable local Auth user;
- avoid writing CI-only credentials into tracked files;
- restore or clean temporary environment-file changes made by the CI path.

Do not turn CI mode into a shortcut that bypasses the initializer or applies a separately maintained schema.

## 7. Database acceptance tests

The workflow runs:

```bash
npm run test:client-setup
```

The package script invokes the Supabase CLI database-test command against the running local stack. Test source:

```text
supabase/tests/client-initialization.test.sql
```

The acceptance suite should protect the baseline contract:

- expected application tables exist;
- expected primary, unique, check, and foreign-key constraints exist;
- expected indexes and routines exist;
- expected application triggers exist;
- RLS is enabled for every application table;
- expected public and Storage policies exist;
- expected Storage buckets exist and are empty;
- first-admin association is present in the test fixture;
- application catalogue, inventory, order, profile, enquiry, and storefront-content tables remain empty;
- webhook table access remains restricted as designed.

When adding assertions, update the pgTAP plan count and keep assertions deterministic. The test must not depend on real client data or external production services.

## 8. Common failure modes

### Startup succeeds but a lockfile check fails

Do not assume startup failed. The workflow supports a missing `supabase/supabase.lock` and uses bundled CLI service versions in that case.

### Registry pulls or service startup are temporarily unavailable

Inspect the Supabase startup log. Distinguish transient image/registry failures from later initializer/test failures. Do not remove database assertions to make a startup issue appear green.

### Credential export fails

Check that `supabase status -o env` succeeded, that the API URL is loopback-only, and that both a public key and a local privileged test key are present. Never solve this by exporting a hosted project URL or production service-role key.

### Initializer rejects the local URL

The CI path must be passed `--ci --local` and receive credentials exported by the workflow. Do not weaken the local URL allowlist. Inspect the CI branch in `scripts/initialize-client.mjs`.

### SQL migration fails

Inspect the first PostgreSQL error and the relevant migration statement. In particular:

- create primary/unique/check constraints before foreign keys that depend on them;
- PL/pgSQL function openings use `AS $function$` (no semicolon between the opening delimiter and function body);
- closing delimiters use `$function$;`;
- preserve the intended function body and grants.

JavaScript syntax checks do not validate SQL. `git diff --check` does not validate SQL. The disposable Postgres E2E run is the integration check for migration execution.

### pgTAP test fails

Use the failed assertion and database state to identify whether the problem is in the migration or assertion. Keep the test plan count synchronized with actual assertions. Do not relax a test solely to make the workflow pass.

### Hosted Client One succeeded but CI is red

Hosted client setup and disposable CI setup exercise related but distinct paths. A successful hosted run does not prove the CI-local branch works. Fix the source initializer, workflow, or test and rerun CI.

## 9. Merge policy

The intent is for this workflow to act as a required acceptance check before merging to `main`. A workflow file alone does not make the check mandatory. Repository maintainers must configure branch protection or a repository ruleset for `main` to require the status check produced by this workflow.

Before merging, confirm:

1. the run corresponds to the intended commit;
2. the disposable Supabase stack starts;
3. the actual initializer finishes;
4. database acceptance tests pass;
5. cleanup runs;
6. no hosted client credentials or production database are referenced.

Do not merge a migration change based only on `npm run build`, `node --check`, or `git diff --check`. Those do not execute the SQL migration.

## 10. Security boundaries

- Do not store production Supabase PATs, database passwords, publishable keys, secret keys, or service-role keys in workflow YAML.
- Use only credentials generated by the disposable local stack.
- Keep `contents: read` unless a justified workflow feature requires more access.
- Do not upload `.env.local`, `.env.supabase.local`, or raw `supabase status -o env` output as artifacts.
- Keep cleanup guarded by `if: always()`.
- Keep the local URL allowlist strict; CI must refuse non-loopback targets.
