#!/usr/bin/env node
/**
 * QUICKCOM Client Initializer V1
 *
 * Hosted client setup:
 *   npm run setup:client
 *
 * Disposable local acceptance test (requires `supabase start` first):
 *   npm run setup:client -- --ci --local
 *
 * The local mode deliberately has no remote/link code path. It resets only the
 * local Supabase database, provisions a disposable Auth user, and runs the same
 * first-admin SQL used by hosted client setup.
 */
import { spawnSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { readFile, writeFile, mkdir, copyFile, access, unlink } from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { randomUUID } from "node:crypto";

const root = process.cwd();
const cli = process.platform === "win32" ? "npx.cmd" : "npx";
const prefix = ["--yes", "supabase@3.6.0"];
const rl = createInterface({ input: stdin, output: stdout });
const protectedSourceProjectRef = "ijcsgrpsvmxkbhefhehp";
const CI_ADMIN_EMAIL = "quickcom-ci-admin@example.test";

function run(args, options = {}) {
  const result = spawnSync(cli, [...prefix, ...args], {
    cwd: root,
    stdio: "inherit",
    shell: process.platform === "win32",
    env: process.env,
    ...options,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`Supabase CLI command failed: supabase ${args.join(" ")}`);
  }
}

function runCapture(args) {
  const result = spawnSync(cli, [...prefix, ...args], {
    cwd: root,
    encoding: "utf8",
    shell: process.platform === "win32",
    env: process.env,
  });
  if (result.error) throw result.error;
  return {
    status: result.status ?? 1,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
  };
}

function parseEnvValue(raw, key) {
  const line = raw
    .split(/\r?\n/)
    .find((entry) => new RegExp(`^\\s*(?:export\\s+)?${key}\\s*=`).test(entry));
  if (!line) return null;
  const value = line.slice(line.indexOf("=") + 1).trim();
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

function setEnvValue(raw, key, value) {
  const lines = raw.split(/\r?\n/);
  const matcher = new RegExp(`^\\s*(?:export\\s+)?${key}\\s*=`);
  const matching = lines.findIndex((line) => matcher.test(line));
  const replacement = `${key}=${value}`;
  if (matching >= 0) {
    lines[matching] = replacement;
    for (let i = lines.length - 1; i > matching; i--) {
      if (matcher.test(lines[i])) lines.splice(i, 1);
    }
  } else {
    if (lines.length && lines.at(-1) !== "") lines.push("");
    lines.push(replacement);
  }
  return lines.join("\n").replace(/\n+$/, "\n");
}

async function fileExists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

async function prompt(question) {
  return (await rl.question(question)).trim();
}

function isPublicSupabaseKey(key) {
  if (!key || key.startsWith("sb_secret_")) return false;
  if (key.startsWith("sb_publishable_")) return true;
  // Support the legacy anon JWT key, but reject service_role JWTs.
  const parts = key.split(".");
  if (parts.length !== 3) return false;
  try {
    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    return payload.role === "anon";
  } catch {
    return false;
  }
}

function buildFirstAdminSql(adminEmail) {
  const escapedEmail = adminEmail.replace(/'/g, "''");
  return `DO $quickcom_first_admin$\nDECLARE\n  v_admin_user_id uuid;\nBEGIN\n  SELECT id INTO v_admin_user_id\n  FROM auth.users\n  WHERE lower(email) = lower('${escapedEmail}')\n  ORDER BY created_at DESC\n  LIMIT 1;\n\n  IF v_admin_user_id IS NULL THEN\n    RAISE EXCEPTION 'No Supabase Auth user exists for the supplied email. Create/confirm this Auth user, then rerun npm run setup:client.';\n  END IF;\n\n  INSERT INTO public.admin_users (user_id)\n  VALUES (v_admin_user_id)\n  ON CONFLICT (user_id) DO NOTHING;\nEND;\n$quickcom_first_admin$;\n`;
}

async function provisionFirstAdmin(adminEmail, targetFlag) {
  const adminFile = path.join(os.tmpdir(), `quickcom-admin-${randomUUID()}.sql`);
  try {
    await writeFile(adminFile, buildFirstAdminSql(adminEmail), {
      encoding: "utf8",
      mode: 0o600,
    });
    console.log("\nGranting first administrator access to the existing Auth user...");
    run(["db", "query", targetFlag, "--yes", "--file", adminFile]);
  } finally {
    if (await fileExists(adminFile)) await unlink(adminFile);
  }
}

function assertLocalApiUrl(apiUrl) {
  let parsed;
  try {
    parsed = new URL(apiUrl);
  } catch {
    throw new Error("Supabase local API URL is missing or invalid. Start the local Supabase stack first.");
  }
  const localHosts = new Set(["127.0.0.1", "localhost", "::1", "[::1]"]);
  if (parsed.protocol !== "http:" || !localHosts.has(parsed.hostname)) {
    throw new Error(
      `Safety stop: CI/local mode only accepts a loopback HTTP Supabase URL; received host ${parsed.hostname}. No database command was run.`,
    );
  }
  return parsed.toString().replace(/\/+$/, "");
}

async function createLocalCiAuthUser(apiUrl, serviceRoleKey) {
  const response = await fetch(`${apiUrl}/auth/v1/admin/users`, {
    method: "POST",
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: CI_ADMIN_EMAIL,
      password: `${randomUUID()}-Aa9!`,
      email_confirm: true,
      user_metadata: { quickcom_ci_test: true },
    }),
  });

  if (!response.ok) {
    const detail = (await response.text()).slice(0, 800);
    throw new Error(
      `Could not create the disposable local Supabase Auth test user (HTTP ${response.status}): ${detail}`,
    );
  }
  console.log(`Created disposable local Auth user: ${CI_ADMIN_EMAIL}`);
}

async function runLocalCiSetup(baselinePath, envPath) {
  console.log("\nQUICKCOM — Fresh Client Acceptance Test (LOCAL ONLY)\n");
  console.log("Safety: this mode accepts loopback URLs only and never links or pushes to a hosted Supabase project.");

  let statusEnvOutput = "";

  const exportedApiUrl = process.env.API_URL;
  const exportedPublishableKey =
    process.env.PUBLISHABLE_KEY ?? process.env.ANON_KEY;
  const exportedServiceRoleKey =
    process.env.SERVICE_ROLE_KEY ?? process.env.SECRET_KEY;

  if (exportedApiUrl && exportedPublishableKey && exportedServiceRoleKey) {
    statusEnvOutput = [
      `API_URL=${exportedApiUrl}`,
      `PUBLISHABLE_KEY=${exportedPublishableKey}`,
      `SERVICE_ROLE_KEY=${exportedServiceRoleKey}`,
    ].join("\n");

    console.log("Using local Supabase credentials exported by GitHub Actions.");
  } else {
    const status = runCapture(["status", "-o", "env"]);

    if (status.status !== 0) {
      const diagnostic = [status.stderr, status.stdout]
        .filter(Boolean)
        .join("\n")
        .trim();

      throw new Error(
        `Could not read local Supabase status. ${diagnostic || "No CLI diagnostics were returned."}`
      );
    }

    statusEnvOutput = status.stdout;
  }

  const apiUrl = assertLocalApiUrl(
    parseEnvValue(statusEnvOutput, "API_URL")
  );

  const publishableKey =
    parseEnvValue(statusEnvOutput, "PUBLISHABLE_KEY") ??
    parseEnvValue(statusEnvOutput, "ANON_KEY");

  const serviceRoleKey =
    parseEnvValue(statusEnvOutput, "SERVICE_ROLE_KEY") ??
    parseEnvValue(statusEnvOutput, "SECRET_KEY");

  if (!isPublicSupabaseKey(publishableKey)) {
    throw new Error("Supabase local status did not return a valid publishable/anon key.");
  }
  if (!serviceRoleKey) {
    throw new Error("Supabase local status did not return a local service-role/secret key.");
  }

  const hadEnvFile = await fileExists(envPath);
  const originalEnv = hadEnvFile ? await readFile(envPath, "utf8") : null;
  let adminSetupStarted = false;

  try {
    let envRaw = originalEnv ?? "";
    envRaw = setEnvValue(envRaw, "NEXT_PUBLIC_SUPABASE_URL", apiUrl);
    envRaw = setEnvValue(envRaw, "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", publishableKey);
    await writeFile(envPath, envRaw, { encoding: "utf8", mode: 0o600 });

    if (parseEnvValue(envRaw, "NEXT_PUBLIC_SUPABASE_URL") !== apiUrl) {
      throw new Error("Local .env.local URL verification failed.");
    }
    if (parseEnvValue(envRaw, "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY") !== publishableKey) {
      throw new Error("Local .env.local publishable key verification failed.");
    }
    console.log("Verified local NEXT_PUBLIC Supabase configuration in .env.local.");

    console.log("\nResetting ONLY the local Supabase database and replaying migrations...");
    run(["db", "reset", "--local", "--no-seed"]);

    await createLocalCiAuthUser(apiUrl, serviceRoleKey);
    await provisionFirstAdmin(CI_ADMIN_EMAIL, "--local");
    adminSetupStarted = true;

    console.log("\nLOCAL CLIENT INITIALIZATION COMPLETED");
    console.log("Next: run `npm run test:client-setup` to verify schema, security, Storage, migration history and first-admin provisioning.");
    console.log("No hosted project was linked, read, or modified.");
  } finally {
    if (hadEnvFile) {
      await writeFile(envPath, originalEnv, { encoding: "utf8", mode: 0o600 });
    } else if (await fileExists(envPath)) {
      await unlink(envPath);
    }
    if (!adminSetupStarted) {
      console.log("Local setup did not complete. Temporary .env.local changes were restored.");
    } else {
      console.log("Temporary local .env.local configuration was restored after the test setup.");
    }
  }
}

async function runHostedClientSetup(baselinePath, envPath) {
  console.log("\nQUICKCOM — Fresh Client Initialization V1\n");
  console.log("This command is intended for a NEW client's fresh Supabase project.");
  console.log("It does not run against or modify the original GT-SOURCE development database.");
  console.log("The migration contains schema and empty Storage buckets only; no sample catalogue or storefront data.\n");

  const projectRef = await prompt("Supabase project reference: ");
  if (!/^[a-z0-9]{20}$/.test(projectRef)) {
    throw new Error("Project reference must be the 20-character lowercase ID shown in the Supabase dashboard URL.");
  }
  if (projectRef === protectedSourceProjectRef) {
    throw new Error("This is the populated GT-SOURCE development Supabase project. Initialization is blocked; use a fresh client Supabase project.");
  }

  const adminEmail = await prompt("Email of the Auth user who will become the first store administrator: ");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
    throw new Error("Enter a valid administrator email address.");
  }

  let envRaw = (await fileExists(envPath)) ? await readFile(envPath, "utf8") : "";
  const expectedUrl = `https://${projectRef}.supabase.co`;
  const existingUrl = parseEnvValue(envRaw, "NEXT_PUBLIC_SUPABASE_URL");
  const normalizedExistingUrl = existingUrl?.replace(/\/+$/, "");
  const protectedSourceUrl = `https://${protectedSourceProjectRef}.supabase.co`;
  if (normalizedExistingUrl === protectedSourceUrl) {
    throw new Error("This checkout's .env.local is connected to the populated GT-SOURCE development database. Run client initialization from a separate client clone; the source environment will not be overwritten.");
  }
  let publishableKey = parseEnvValue(envRaw, "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  if (publishableKey && !isPublicSupabaseKey(publishableKey)) {
    throw new Error("The existing NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is not a recognized public publishable/anon key. Do not expose a secret or service-role key in a NEXT_PUBLIC variable.");
  }

  if (normalizedExistingUrl !== expectedUrl || !publishableKey) {
    console.log("\nThe client app needs its public Supabase URL and publishable key in .env.local.");
    console.log("The URL is derived from the project reference. The publishable key is safe for browser use; never enter a secret/service-role key here.\n");
    publishableKey = await prompt("Supabase publishable key (sb_publishable_...): ");
    if (!isPublicSupabaseKey(publishableKey)) {
      throw new Error("A Supabase sb_publishable_ key or legacy anon JWT is required. Do not use a secret or service-role key.");
    }
    if (await fileExists(envPath)) {
      const backupDir = path.join(root, ".golden-template-backups", `client-init-env-${new Date().toISOString().replace(/[:.]/g, "-")}`);
      await mkdir(backupDir, { recursive: true });
      await copyFile(envPath, path.join(backupDir, ".env.local"));
      console.log(`Existing .env.local backed up to ${path.relative(root, backupDir)}.`);
    }
    envRaw = setEnvValue(envRaw, "NEXT_PUBLIC_SUPABASE_URL", expectedUrl);
    envRaw = setEnvValue(envRaw, "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", publishableKey);
    await writeFile(envPath, envRaw, { encoding: "utf8", mode: 0o600 });
    console.log("Updated only NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.");
  } else {
    console.log("Existing .env.local already points to this Supabase project; its publishable key will be retained.");
  }

  const confirmation = await prompt(`\nType INITIALIZE ${projectRef} to continue: `);
  if (confirmation !== `INITIALIZE ${projectRef}`) {
    throw new Error("Confirmation did not match. No database migration was run.");
  }

  console.log("\nChecking Supabase CLI authentication...");
  let who = runCapture(["whoami"]);
  if (who.status !== 0) {
    console.log("Supabase CLI is not logged in. Complete the Supabase login flow now.");
    run(["login"]);
    who = runCapture(["whoami"]);
    if (who.status !== 0) throw new Error("Supabase CLI login was not completed.");
  } else {
    console.log("Supabase CLI login is already available.");
  }

  console.log(`\nLinking this checkout to Supabase project ${projectRef}.`);
  console.log("The Supabase CLI may request the database password in its own secure prompt; do not put it in .env.local or share it.\n");
  run(["link", "--project-ref", projectRef]);

  console.log("\nPreviewing migration changes (no database changes in this step)...");
  run(["db", "push", "--dry-run", "--remote"]);

  const apply = await prompt(`\nType APPLY ${projectRef} to apply the database baseline: `);
  if (apply !== `APPLY ${projectRef}`) {
    throw new Error("Apply confirmation did not match. The database was not changed.");
  }

  console.log("\nApplying the fresh-client migration...");
  run(["db", "push", "--remote", "--yes"]);
  await provisionFirstAdmin(adminEmail, "--remote");

  console.log("\nRunning read-only database verification...");
  run([
    "db", "query", "--remote", "--read-only", "--output", "table",
    "--file", path.join(root, "scripts", "sql", "verify-client.sql"),
  ]);

  console.log("\nCLIENT INITIALIZATION FINISHED");
  console.log("Next: npm run dev, sign in with the provisioned Auth account, and verify /admin.");
  console.log("Catalogue, inventory, storefront content, orders and Storage objects should remain empty.");
}

async function main() {
  const args = process.argv.slice(2);
  const ciMode = args.includes("--ci");
  const localMode = args.includes("--local");
  const unknownArgs = args.filter((arg) => !["--ci", "--local"].includes(arg));
  if (unknownArgs.length) throw new Error(`Unsupported setup argument(s): ${unknownArgs.join(", ")}`);
  if (ciMode !== localMode) {
    throw new Error("Use both flags together for isolated local acceptance testing: --ci --local. Hosted setup uses no flags.");
  }

  const configPath = path.join(root, "supabase", "config.toml");
  const migrationDir = path.join(root, "supabase", "migrations");
  const baselinePath = path.join(migrationDir, "20261214000100_quickcom_client_baseline.sql");
  const envPath = path.join(root, ".env.local");

  if (!(await fileExists(configPath)) || !(await fileExists(baselinePath))) {
    throw new Error("Run this command from the Golden Template project root. Supabase config or baseline migration is missing.");
  }

  if (ciMode && localMode) {
    await runLocalCiSetup(baselinePath, envPath);
    return;
  }

  await runHostedClientSetup(baselinePath, envPath);
}

main()
  .catch((error) => {
    console.error(`\nCLIENT INITIALIZATION STOPPED: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => rl.close());
