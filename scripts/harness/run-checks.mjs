#!/usr/bin/env node
/**
 * Unified verification runner for personal-blog.
 *
 * Modes:
 *   --mode fast (default): typecheck + targeted eslint on changed files + invariants
 *   --mode full:           typecheck + targeted eslint on changed files + invariants + next build
 *
 * Options:
 *   --lint-all    Lint the entire repository (including legacy untouched files)
 *   --skip-build  Skip `next build` in full mode
 *   --json        Emit machine-readable JSON report
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { REPO_ROOT, getChangedFiles } from "./shared.mjs";

function parseArgs(argv) {
  const opts = {
    mode: "fast",
    lintAll: false,
    skipBuild: false,
    json: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--mode" && argv[i + 1]) {
      opts.mode = argv[++i];
    } else if (arg.startsWith("--mode=")) {
      opts.mode = arg.slice("--mode=".length);
    } else if (arg === "--lint-all" || arg === "--all") {
      opts.lintAll = true;
    } else if (arg === "--skip-build") {
      opts.skipBuild = true;
    } else if (arg === "--json") {
      opts.json = true;
    }
  }
  return opts;
}

function runStep(name, cmd, args) {
  const start = performance.now();
  const proc = spawnSync(cmd, args, {
    cwd: REPO_ROOT,
    encoding: "utf8",
    env: process.env,
  });
  const durationMs = Math.round(performance.now() - start);
  const ok = proc.status === 0;
  const output = [proc.stdout, proc.stderr].filter(Boolean).join("\n").trim();
  return { name, ok, durationMs, status: proc.status, output };
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.mode !== "fast" && opts.mode !== "full") {
    console.error(`Unknown mode "${opts.mode}". Expected "fast" or "full".`);
    process.exit(2);
  }

  const totalStart = performance.now();
  const steps = [];

  // 1. TypeScript typecheck
  steps.push(runStep("typecheck", "pnpm", ["exec", "tsc", "--noEmit"]));

  // 2. ESLint (targeted on changed files by default, full repo with --lint-all)
  if (opts.lintAll) {
    steps.push(runStep("lint (all)", "pnpm", ["exec", "eslint", "."]));
  } else {
    const lintableChanged = getChangedFiles().filter((file) => {
      if (!/\.(ts|tsx|js|jsx|mjs|cjs)$/.test(file)) return false;
      if (file.startsWith(".next/") || file.startsWith(".harness/")) return false;
      return fs.existsSync(path.join(REPO_ROOT, file));
    });

    if (lintableChanged.length === 0) {
      steps.push({
        name: "lint (changed)",
        ok: true,
        durationMs: 0,
        status: 0,
        output: "Skipped (no modified JS/TS files)",
      });
    } else {
      steps.push(
        runStep("lint (changed)", "pnpm", [
          "exec",
          "eslint",
          ...lintableChanged,
        ]),
      );
    }
  }

  // 3. Repo & design-system invariants
  steps.push(
    runStep("invariants", process.execPath, [
      path.join(REPO_ROOT, "scripts/harness/check-invariants.mjs"),
    ]),
  );

  // 4. Production build (full mode only)
  if (opts.mode === "full" && !opts.skipBuild) {
    steps.push(runStep("build", "pnpm", ["build"]));
  }

  const totalMs = Math.round(performance.now() - totalStart);
  const allOk = steps.every((s) => s.ok);

  if (opts.json) {
    console.log(
      JSON.stringify(
        { ok: allOk, mode: opts.mode, durationMs: totalMs, steps },
        null,
        2,
      ),
    );
  } else {
    for (const step of steps) {
      const badge = step.ok ? "PASS" : "FAIL";
      console.log(`[${badge}] ${step.name} (${step.durationMs}ms)`);
      if (!step.ok && step.output) {
        console.log(
          step.output
            .split("\n")
            .map((line) => `  ${line}`)
            .join("\n"),
        );
      }
    }
    console.log(
      `\nHarness (${opts.mode}) ${allOk ? "PASSED" : "FAILED"} in ${(totalMs / 1000).toFixed(2)}s.`,
    );
  }

  process.exit(allOk ? 0 : 1);
}

main();
