import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: "inherit", ...options });
    child.once("error", reject);
    child.once("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} ${args.join(" ")} exited with ${String(code)}`));
    });
  });
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (!address || typeof address === "string") {
        server.close();
        reject(new Error("Boş port ayrılamadı."));
        return;
      }
      const { port } = address;
      server.close((error) => (error ? reject(error) : resolve(port)));
    });
  });
}

async function waitFor(url, timeoutMs = 120_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) return response;
    } catch {
      // Container startup is expected to refuse connections briefly.
    }
    await new Promise((resolve) => setTimeout(resolve, 1_000));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function cookieHeader(response) {
  const values = response.headers.getSetCookie?.() ?? [response.headers.get("set-cookie")];
  return values
    .filter(Boolean)
    .map((value) => value.split(";", 1)[0])
    .join("; ");
}

const keep = process.argv.includes("--keep");
const directory = await mkdtemp(join(tmpdir(), "ohhike-deploy-smoke-"));
const envPath = join(directory, ".env");
const project = `ohhike-smoke-${process.pid}`;
const webPort = await freePort();
const landingPort = await freePort();
const webOrigin = `http://127.0.0.1:${webPort}`;
const compose = [
  "compose",
  "--file",
  "deploy/compose.yml",
  "--env-file",
  envPath,
  "--project-name",
  project,
];

await writeFile(
  envPath,
  [
    `BETTER_AUTH_SECRET=${randomBytes(48).toString("base64url")}`,
    `WEB_ORIGIN=${webOrigin}`,
    `LANDING_ORIGIN=http://127.0.0.1:${landingPort}`,
    `OHHIKE_WEB_PORT=${webPort}`,
    `OHHIKE_LANDING_PORT=${landingPort}`,
    "OHHIKE_IMAGE_PREFIX=ohhike-smoke",
    "OHHIKE_IMAGE_TAG=local",
    "DEFAULT_TIMEZONE=UTC",
    "SIGN_UP_ENABLED=true",
    "TRUST_PROXY=1",
    "LOG_LEVEL=warn",
    "",
  ].join("\n"),
  { mode: 0o600 },
);

try {
  await run("docker", [...compose, "config", "--quiet"]);
  await run("docker", [...compose, "up", "--detach", "--build"]);

  await waitFor(`${webOrigin}/healthz`);
  await waitFor(`${webOrigin}/api/v1/system/ready`);
  await waitFor(`http://127.0.0.1:${landingPort}/healthz`);

  const email = `release-smoke-${Date.now()}@ohhike.local`;
  const signup = await fetch(`${webOrigin}/api/auth/sign-up/email`, {
    body: JSON.stringify({ email, name: "Release Smoke", password: "release-smoke-password" }),
    headers: { "content-type": "application/json", origin: webOrigin },
    method: "POST",
  });
  if (!signup.ok) throw new Error(`Signup failed with ${signup.status}: ${await signup.text()}`);
  const cookie = cookieHeader(signup);
  if (!cookie) throw new Error("Signup did not return a session cookie.");

  const activity = await fetch(`${webOrigin}/api/v1/activities`, {
    body: JSON.stringify({
      durationSeconds: 600,
      kind: "walk",
      startedAt: new Date().toISOString(),
    }),
    headers: { "content-type": "application/json", cookie, origin: webOrigin },
    method: "POST",
  });
  if (!activity.ok)
    throw new Error(`Activity create failed with ${activity.status}: ${await activity.text()}`);

  await run("docker", [
    ...compose,
    "run",
    "--rm",
    "--no-deps",
    "api",
    "node",
    "dist/db/backup.cli.js",
    "/data/backups/release-smoke.sqlite",
  ]);
  await run("docker", [
    ...compose,
    "run",
    "--rm",
    "--no-deps",
    "api",
    "node",
    "dist/db/restore.cli.js",
    "/data/backups/release-smoke.sqlite",
    "/data/restored-release-smoke.sqlite",
  ]);

  await run("docker", [...compose, "restart", "api"]);
  await waitFor(`${webOrigin}/api/v1/system/ready`);
  const me = await fetch(`${webOrigin}/api/v1/me`, { headers: { cookie } });
  if (!me.ok) throw new Error(`Persistent session check failed with ${me.status}.`);

  console.info(
    "Deploy smoke passed: web, landing, migration, auth, persistence, backup and restore.",
  );
} finally {
  if (keep) {
    console.info(`Containers kept for inspection with project name: ${project}`);
    console.info(`Environment file: ${envPath}`);
  } else {
    await run("docker", [...compose, "down", "--volumes", "--remove-orphans"]).catch(
      () => undefined,
    );
    await rm(directory, { force: true, recursive: true });
  }
}
