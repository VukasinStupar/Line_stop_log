import path from "node:path";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createTemporaryDirectory,
  removeTemporaryDirectory,
  startDevServer,
  stopServer,
  type RunningServer,
} from "./testServerHelpers";

const defaultDevServerUrl = "http://localhost:3000";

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

  const temporaryDirectory = createTemporaryDirectory("startup");
  let devServer: RunningServer | undefined;
  try {
    devServer = await startDevServer(path.join(temporaryDirectory, "startup.db"));
    await assertApplicationResponds(devServer.baseUrl);
  } finally {
    if (devServer !== undefined) {
      stopServer(devServer);
    }
    removeTemporaryDirectory(temporaryDirectory);
  }
});
