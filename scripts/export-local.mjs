// Build a static browser-only copy without changing the source API route.
import { cpSync, mkdtempSync, rmSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
const stage = mkdtempSync(join(tmpdir(), "jobworthy-"));
try {
  for (const name of [
    "app",
    "components",
    "lib",
    "types",
    "tsconfig.json",
    "postcss.config.mjs",
    "next.config.ts",
    "package.json",
    "package-lock.json",
    "node_modules",
  ]) {
    cpSync(name, join(stage, name), {
      recursive: true,
      verbatimSymlinks: true,
    });
  }
  rmSync(join(stage, "app/api"), { recursive: true });
  execFileSync(
    process.execPath,
    [join(stage, "node_modules/next/dist/bin/next"), "build"],
    {
      cwd: stage,
      stdio: "inherit",
      env: { ...process.env, NEXT_PUBLIC_LOCAL_ONLY: "1" },
    },
  );
  mkdirSync("out", { recursive: true });
  cpSync(join(stage, "out"), "out", { recursive: true });
} finally {
  rmSync(stage, { recursive: true, force: true });
}
