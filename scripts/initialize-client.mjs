#!/usr/bin/env node
/**
 * QUICKCOM Client Initializer V1
 * Run from a fresh clone: npm run setup:client
 * - Connects Supabase CLI to one project.
 * - writes only the two public Supabase values in .env.local.
 * - applies the single fresh-client baseline migration.
 * - promotes an existing Auth user to the first store administrator.
 * - runs read-only verification.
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

function run(args, options = {}) {
  const result = spawnSync(cli, [...prefix, ...args], {
    cwd: root,
    stdio: "inherit",
    shell: process.platform === "win32",
    env: process.env,
    ...options,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`Supabase CLI command failed: supabase ${args.join(" ")}`);
}

function runCapture(args) {
  const result = spawnSync(cli, [...prefix, ...args], {
    cwd: root,
    encoding: "utf8",
    shell: process.platform === "win32",
    env: process.env,
  });
  if (result.error) throw result.error;
  return { status: result.status ?? 1, stdout: result.stdout ?? "", stderr: result.stderr ?? "" };
}

function parseEnvValue(raw, key) {
  const line = raw.split(/\r?\n/).find((entry) => new RegExp(`^\\s*(?:export\\s+)?${key}\\s*=`).test(entry));
  if (!line) return null;
  const value = line.slice(line.indexOf("=") + 1).trim();
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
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
  try { await access(p); return true; } catch { return false; }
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

async function main() {
  const configPath = path.join(root, "supabase", "config.toml");
  const migrationDir = path.join(root, "supabase", "migrations");
  const baselinePath = path.join(migrationDir, "20261214000100_quickcom_client_baseline.sql");
  const envPath = path.join(root, ".env.local");

  if (!(await fileExists(configPath)) || !(await fileExists(baselinePath))) {
    throw new Error("Run this command from the Golden Template project root. Supabase config or baseline migration is missing.");
  }

  console.log("\nQUICKCOM — Fresh Client Initialization V1\n");
  console.log("This command is intended for a NEW client's fresh Supabase project.");
  console.log("It does not run against or modify the original GT-SOURCE development database.");
  console.log("The migration contains schema and empty Storage buckets only; no sample catalogue or storefront data.\n");

  const projectRef = await prompt("Supabase project reference: ");
  if (!/^[a-z0-9]{20}$/.test(projectRef)) {
    throw new Error("Project reference must be the 20-character lowercase ID shown in the Supabase dashboard URL.");
  }
  const protectedSourceProjectRef = "ijcsgrpsvmxkbhefhehp";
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

  const escapedEmail = adminEmail.replace(/'/g, "''");
  const adminSql = `DO $quickcom_first_admin$\nDECLARE\n  v_admin_user_id uuid;\nBEGIN\n  SELECT id INTO v_admin_user_id\n  FROM auth.users\n  WHERE lower(email) = lower('${escapedEmail}')\n  ORDER BY created_at DESC\n  LIMIT 1;\n\n  IF v_admin_user_id IS NULL THEN\n    RAISE EXCEPTION 'No Supabase Auth user exists for the supplied email. Create/confirm this Auth user, then rerun npm run setup:client.';\n  END IF;\n\n  INSERT INTO public.admin_users (user_id)\n  VALUES (v_admin_user_id)\n  ON CONFLICT (user_id) DO NOTHING;\nEND;\n$quickcom_first_admin$;\n`;
  const tempDir = os.tmpdir();
  const adminFile = path.join(tempDir, `quickcom-admin-${randomUUID()}.sql`);
  try {
    await writeFile(adminFile, adminSql, { encoding: "utf8", mode: 0o600 });
    console.log("\nGranting first administrator access to the existing Auth user...");
    run(["db", "query", "--remote", "--yes", "--file", adminFile]);
  } finally {
    if (await fileExists(adminFile)) await unlink(adminFile);
  }

  console.log("\nRunning read-only database verification...");
  run(["db", "query", "--remote", "--read-only", "--output", "table", "--file", path.join(root, "scripts", "sql", "verify-client.sql")]);

  console.log("\nCLIENT INITIALIZATION FINISHED");
  console.log("Next: npm run dev, sign in with the provisioned Auth account, and verify /admin.");
  console.log("Catalogue, inventory, storefront content, orders and Storage objects should remain empty.");
}

main()
  .catch((error) => {
    console.error(`\nCLIENT INITIALIZATION STOPPED: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => rl.close());
