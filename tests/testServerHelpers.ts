import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { once } from "node:events";
import { tmpdir } from "node:os";
import path from "node:path";

export const projectRoot = process.cwd();

const nextBinary = path.join(projectRoot, "node_modules", "next", "dist", "bin", "next");
const tsxBinary = path.join(projectRoot, "node_modules", "tsx", "dist", "cli.mjs");
const migrationScript = path.join(projectRoot, "scripts", "migrate.ts");
const serverReadyTimeoutMs = 120_000;

export type CommandResult = { exitCode: number | null; output: string };

export function createTemporaryDirectory(prefix: string): string {
  return mkdtempSync(path.join(tmpdir(), `line-stop-log-${prefix}-`));
}

export function removeTemporaryDirectory(directory: string): void {
  rmSync(directory, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 });
}

export async function findFreePort(): Promise<number> {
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

function environmentWithDatabase(databasePath: string): NodeJS.ProcessEnv {
  return { ...process.env, DATABASE_PATH: databasePath };
}

export function runNodeCommand(args: string[], databasePath: string): Promise<CommandResult> {
  const child = spawn(process.execPath, args, {
    cwd: projectRoot,
    env: environmentWithDatabase(databasePath),
    stdio: ["ignore", "pipe", "pipe"],
  });
  let output = "";
  child.stdout?.on("data", (chunk: Buffer) => (output += chunk.toString()));
  child.stderr?.on("data", (chunk: Buffer) => (output += chunk.toString()));
  return new Promise((resolve, reject) => {
    child.on("error", reject);
    child.on("close", (exitCode) => resolve({ exitCode, output }));
  });
}

export async function applyMigrations(databasePath: string): Promise<void> {
  const result = await runNodeCommand([tsxBinary, migrationScript], databasePath);
  if (result.exitCode !== 0) {
    throw new Error(`Migrations failed:\n${result.output}`);
  }
}

export async function buildForProduction(databasePath: string): Promise<void> {
  const result = await runNodeCommand([nextBinary, "build"], databasePath);
  if (result.exitCode !== 0) {
    throw new Error(`next build failed:\n${result.output}`);
  }
}

export type RunningServer = { baseUrl: string; process: ChildProcess };

async function startNextServer(command: "dev" | "start", databasePath: string): Promise<RunningServer> {
  const port = await findFreePort();
  const child = spawn(
    process.execPath,
    [nextBinary, command, "--port", String(port), "--hostname", "127.0.0.1"],
    { cwd: projectRoot, env: environmentWithDatabase(databasePath), stdio: "ignore" },
  );
  const server = { baseUrl: `http://127.0.0.1:${port}`, process: child };
  try {
    await waitUntilServerResponds(server);
  } catch (error) {
    stopServer(server);
    throw error;
  }
  return server;
}

export function startDevServer(databasePath: string): Promise<RunningServer> {
  return startNextServer("dev", databasePath);
}

export function startProductionServer(databasePath: string): Promise<RunningServer> {
  return startNextServer("start", databasePath);
}

async function waitUntilServerResponds(server: RunningServer): Promise<void> {
  const deadline = Date.now() + serverReadyTimeoutMs;
  while (Date.now() < deadline) {
    if (server.process.exitCode !== null) {
      throw new Error(`Server exited early with code ${server.process.exitCode}`);
    }
    try {
      await fetch(server.baseUrl, { signal: AbortSignal.timeout(60_000) });
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  throw new Error(`Server was not ready within ${serverReadyTimeoutMs} ms`);
}

export function stopServer(server: RunningServer): void {
  const { pid, exitCode } = server.process;
  if (pid === undefined || exitCode !== null) {
    return;
  }
  if (process.platform === "win32") {
    spawnSync("taskkill", ["/pid", String(pid), "/T", "/F"], { stdio: "ignore" });
  } else {
    server.process.kill("SIGTERM");
  }
}
