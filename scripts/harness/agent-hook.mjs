#!/usr/bin/env node
/**
 * Non-blocking cross-agent hook helper shared by Antigravity (.agents/hooks.json)
 * and Claude Code (.claude/settings.json).
 *
 * Strictly advisory: never denies or blocks commands, always exits 0.
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {
  REPO_ROOT,
  getChangedFiles,
  resolveAffectedRoutes,
} from "./shared.mjs";

function parseArgs(argv) {
  const opts = { agent: "claude", event: "session-start" };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--agent" && argv[i + 1]) {
      opts.agent = argv[++i];
    } else if (argv[i] === "--event" && argv[i + 1]) {
      opts.event = argv[++i];
    }
  }
  return opts;
}

function readStdinJson() {
  try {
    const raw = fs.readFileSync(0, "utf8").trim();
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function emitContext(agent, event, message) {
  if (!message) {
    if (agent === "antigravity") {
      console.log("{}");
    }
    return;
  }

  if (agent === "antigravity") {
    console.log(
      JSON.stringify({
        injectSteps: [
          {
            systemMessage: {
              systemMessage: message,
            },
          },
        ],
      }),
    );
    return;
  }

  // Claude Code hook output format
  const hookEventName =
    event === "post-edit" ? "PostToolUse" : "SessionStart";
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName,
        additionalContext: message,
      },
    }),
  );
}

function handleSessionStart(agent) {
  const changed = getChangedFiles();
  const affectedRoutes = resolveAffectedRoutes(changed);
  const routesHint =
    affectedRoutes.length > 0
      ? ` Currently impacted routes: ${affectedRoutes.join(", ")}.`
      : "";

  const message =
    `Site harness active: run \`pnpm harness:fast\` (typecheck + changed lint + invariants), ` +
    `\`pnpm harness:verify --changed\` (Puppeteer desktop/mobile audit + screenshots in \`.harness/artifacts/latest/\`), ` +
    `and \`pnpm harness:check\` before finishing.${routesHint}`;

  emitContext(agent, "session-start", message);
}

function handlePostEdit(agent) {
  const payload = readStdinJson();
  const rawPath =
    payload?.tool_input?.file_path ??
    payload?.tool_input?.path ??
    payload?.toolCall?.args?.Path ??
    "";

  if (!rawPath) {
    emitContext(agent, "post-edit", "");
    return;
  }

  const relPath = path.isAbsolute(rawPath)
    ? path.relative(REPO_ROOT, rawPath).replaceAll("\\", "/")
    : rawPath.replaceAll("\\", "/");

  const notes = [];

  // Run ultra-fast (~50ms) invariant check whenever source or agent docs change
  if (
    relPath.startsWith("src/") ||
    relPath.endsWith("AGENTS.md") ||
    relPath === "CLAUDE.md"
  ) {
    const proc = spawnSync(
      process.execPath,
      [path.join(REPO_ROOT, "scripts/harness/check-invariants.mjs"), "--json"],
      { cwd: REPO_ROOT, encoding: "utf8" },
    );
    if (proc.status !== 0 && proc.stdout) {
      try {
        const report = JSON.parse(proc.stdout);
        const failures = (report.checks ?? [])
          .filter((c) => !c.ok)
          .flatMap((c) => c.errors.slice(0, 3).map((e) => `[${c.name}] ${e}`));
        if (failures.length > 0) {
          notes.push(`Harness invariant failure:\n- ${failures.join("\n- ")}`);
        }
      } catch {
        // Ignore parse failures in advisory hook
      }
    }
  }

  // Surface route-specific guide reminders only when invariant failed or editing bespoke routes
  const affected = resolveAffectedRoutes([relPath]);
  if (notes.length > 0 && affected.length > 0) {
    notes.push(
      `Verify rendered changes with: \`pnpm harness:verify --routes ${affected.join(",")}\``,
    );
  }

  emitContext(agent, "post-edit", notes.join("\n"));
}

try {
  const { agent, event } = parseArgs(process.argv.slice(2));
  if (event === "post-edit") {
    handlePostEdit(agent);
  } else {
    handleSessionStart(agent);
  }
} catch {
  // Advisory hook must never fail or block the agent loop.
}
process.exit(0);
