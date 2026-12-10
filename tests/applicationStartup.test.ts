import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { createServer } from "node:net";
import { once } from "node:events";
import path from "node:path";
import { test } from "node:test";
import assert from "node:assert/strict";

const projectRoot = process.cwd();
const nextBinary = path.join(projectRoot, "node_modules", "next", "dist", "bin", "next");
const startupTimeoutMs = 120_000;
const defaultDevServerUrl = "http://localhost:3000";

async function findFreePort(): Promise<number> {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  server.close();
  await once(server, "close");
  if (address === null || typeof address === "string") {
    throw new Error("Could not determine a free port");
  }
  return address.port;
}

function startDevServer(port: number): ChildProcess {
  return spawn(process.execPath, [nextBinary, "dev", "--port", String(port), "--hostname", "127.0.0.1"], {
    cwd: projectRoot,
    stdio: "ignore",
  });
}

function stopProcessTree(child: ChildProcess): void {
  if (child.pid === undefined || child.exitCode !== null) {
    return;
  }
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
  } else {
    child.kill("SIGTERM");
  }
}

async function waitUntilReady(baseUrl: string, child: ChildProcess): Promise<void> {
  const deadline = Date.now() + startupTimeoutMs;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`Dev server exited early with code ${child.exitCode}`);
    }
    try {
      await fetch(baseUrl, { signal: AbortSignal.timeout(60_000) });
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  throw new Error(`Dev server was not ready within ${startupTimeoutMs} ms`);
}

async function respondsAsThisApplication(baseUrl: string): Promise<boolean> {
  try {
    const response = await fetch(`${baseUrl}/api/downtimes`, { signal: AbortSignal.timeout(10_000) });
    return response.ok;
  } catch {
    return false;
  }
}

async function findRunningServerUrl(): Promise<string | undefined> {
  const configuredUrl = process.env.TEST_BASE_URL;
  if (configuredUrl !== undefined && configuredUrl !== "") {
    return configuredUrl;
  }
  return (await respondsAsThisApplication(defaultDevServerUrl)) ? defaultDevServerUrl : undefined;
}

async function assertApplicationResponds(baseUrl: string): Promise<void> {
  const homePageResponse = await fetch(`${baseUrl}/`);
  assert.equal(homePageResponse.status, 200);

  const downtimesResponse = await fetch(`${baseUrl}/api/downtimes`);
  assert.equal(downtimesResponse.status, 200);
  const downtimesBody: unknown = await downtimesResponse.json();
  assert.ok(typeof downtimesBody === "object" && downtimesBody !== null && "downtimes" in downtimesBody);
  assert.ok(Array.isArray(downtimesBody.downtimes));
}

test("application starts and serves the home page and the downtimes API", { timeout: 240_000 }, async () => {
  const runningServerUrl = await findRunningServerUrl();
  if (runningServerUrl !== undefined) {
    await assertApplicationResponds(runningServerUrl);
    return;
  }

  const port = await findFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const devServer = startDevServer(port);

  try {
    await waitUntilReady(baseUrl, devServer);
    await assertApplicationResponds(baseUrl);
  } finally {
    stopProcessTree(devServer);
  }
});
