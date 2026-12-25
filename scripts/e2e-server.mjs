import { spawn } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  cpSync,
} from "node:fs";
import { parseEnv } from "node:util";

const localEnv = parseEnv(readFileSync(".env.local", "utf8"));
const testEnv = parseEnv(readFileSync(".env.test", "utf8"));

const env = {
  ...process.env,
  ...localEnv,
  ...testEnv,
  BETTER_AUTH_URL: "http://127.0.0.1:3100",
  E2E_TEST: "true",
  HOSTNAME: "127.0.0.1",
  PORT: "3100",
};

delete env.NODE_OPTIONS;

if (env.MONGODB_DB_NAME !== "kanban_test") {
  throw new Error("E2E server must use the kanban_test database.");
}

if (!existsSync(".next/standalone/server.js")) {
  throw new Error(
    "Standalone server not found. Run pnpm build before E2E tests."
  );
}

// Include static assets in the standalone deployment.
if (existsSync("public")) {
  cpSync("public", ".next/standalone/public", {
    recursive: true,
  });
}

if (existsSync(".next/static")) {
  mkdirSync(".next/standalone/.next", {
    recursive: true,
  });

  cpSync(".next/static", ".next/standalone/.next/static", {
    recursive: true,
  });
}

console.log("Starting E2E server at http://127.0.0.1:3100");

const next = spawn(
  process.execPath,
  [".next/standalone/server.js"],
  {
    env,
    stdio: "inherit",
  }
);

next.on("error", (error) => {
  console.error("Failed to start E2E server:", error);
  process.exitCode = 1;
});

next.on("exit", (code, signal) => {
  process.exitCode = code ?? (signal ? 1 : 0);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    if (next.exitCode === null && next.signalCode === null) {
      next.kill(signal);
    }
  });
}
