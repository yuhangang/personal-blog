#!/usr/bin/env node
/**
 * Fast, deterministic repo invariant checks for personal-blog.
 * Enforces the concrete rules documented in AGENTS.md so regressions fail
 * loudly in <1s without needing a full browser run.
 */

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { REPO_ROOT, walkFiles } from "./shared.mjs";

const args = new Set(process.argv.slice(2));
const JSON_OUTPUT = args.has("--json");

const results = [];

function recordCheck(name, errors, details = {}) {
  results.push({
    name,
    ok: errors.length === 0,
    errors,
    details,
  });
}

function rel(filePath) {
  return path.relative(REPO_ROOT, filePath).replaceAll("\\", "/");
}

function publicAssetExists(webPath) {
  const clean = webPath.split("?")[0].split("#")[0];
  const fullPath = path.join(REPO_ROOT, "public", clean.replace(/^\/+/, ""));
  return fs.existsSync(fullPath);
}

/**
 * Resolves an import specifier (`./foo`, `../bar`, `@/baz`) to an existing file.
 */
function resolveModuleImport(fromFile, specifier) {
  let base;
  if (specifier.startsWith("@/")) {
    base = path.join(REPO_ROOT, "src", specifier.slice(2));
  } else if (specifier.startsWith(".")) {
    base = path.resolve(path.dirname(fromFile), specifier);
  } else {
    return null;
  }

  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.js`,
    `${base}.mjs`,
    `${base}.scss`,
    `${base}.css`,
    path.join(base, "index.ts"),
    path.join(base, "index.tsx"),
    path.join(base, "index.js"),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  return null;
}

/**
 * Collects all files reachable from active App Router entrypoints and config/data modules.
 */
function collectReachableSourceFiles() {
  const appDir = path.join(REPO_ROOT, "src/app");
  const seeds = [
    ...walkFiles(appDir, (filePath) => {
      const r = rel(filePath);
      if (/\/_[^/]+/.test(r)) return false;
      return /\/(page|layout|template|error|not-found|loading)\.(ts|tsx)$/.test(
        r,
      );
    }),
    ...walkFiles(path.join(REPO_ROOT, "src/config"), (f) =>
      /\.(ts|tsx)$/.test(f),
    ),
    ...walkFiles(path.join(REPO_ROOT, "src/data"), (f) =>
      /\.(ts|tsx)$/.test(f),
    ),
  ];

  const visited = new Set();
  const queue = [...seeds];
  const importRegex =
    /(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g;

  while (queue.length > 0) {
    const filePath = queue.pop();
    if (!filePath || visited.has(filePath) || !fs.existsSync(filePath)) continue;
    visited.add(filePath);

    if (!/\.(ts|tsx|js|mjs)$/.test(filePath)) continue;
    const content = fs.readFileSync(filePath, "utf8");
    let match;
    while ((match = importRegex.exec(content)) !== null) {
      const spec = match[1] || match[2];
      const resolved = resolveModuleImport(filePath, spec);
      if (resolved && !visited.has(resolved)) {
        queue.push(resolved);
      }
    }
  }

  return [...visited];
}

/**
 * 1. Local media asset integrity + photobook story consistency
 */
async function checkMediaAndStories() {
  const errors = [];
  let checkedAssets = 0;

  // 1a. Validate Angkor & Manaslu story exports directly via Node native TS
  const storySpecs = [
    {
      name: "angkor",
      file: path.join(REPO_ROOT, "src/app/angkor/story.ts"),
      exportKey: "ANGKOR_PLATES",
    },
    {
      name: "manaslu",
      file: path.join(REPO_ROOT, "src/app/manaslu/story.ts"),
      exportKey: "MANASLU_PLATES",
    },
  ];

  for (const spec of storySpecs) {
    try {
      const mod = await import(pathToFileURL(spec.file).href);
      const plates = mod[spec.exportKey];
      if (!Array.isArray(plates) || plates.length === 0) {
        errors.push(`${rel(spec.file)}: ${spec.exportKey} is empty or missing`);
        continue;
      }

      const seenIds = new Set();
      plates.forEach((plate, expectedIdx) => {
        if (plate.index !== expectedIdx) {
          errors.push(
            `${spec.name} plate ${plate.id}: index ${plate.index} !== expected ${expectedIdx}`,
          );
        }
        if (seenIds.has(plate.id)) {
          errors.push(`${spec.name}: duplicate plate id "${plate.id}"`);
        }
        seenIds.add(plate.id);

        if (!(plate.ratio > 0.2 && plate.ratio < 5)) {
          errors.push(
            `${spec.name} plate ${plate.id}: suspicious aspect ratio ${plate.ratio}`,
          );
        }

        for (const field of ["src", "thumb"]) {
          const assetPath = plate[field];
          if (typeof assetPath === "string" && assetPath.startsWith("/")) {
            checkedAssets++;
            if (!publicAssetExists(assetPath)) {
              errors.push(
                `${spec.name} plate ${plate.id} missing public asset for ${field}: ${assetPath}`,
              );
            }
          }
        }
      });
    } catch (err) {
      errors.push(`Failed loading ${rel(spec.file)}: ${err.message}`);
    }
  }

  // 1b. Scan reachable active source files for literal /images/... and /videos/... references
  const codeFiles = collectReachableSourceFiles();
  const assetRegex = /["'](\/(?:images|videos)\/[^"'$?\s]+)["']/g;
  const checkedLiteralPaths = new Set();

  for (const filePath of codeFiles) {
    const content = fs.readFileSync(filePath, "utf8");
    let match;
    while ((match = assetRegex.exec(content)) !== null) {
      const assetPath = match[1];
      if (assetPath.endsWith("/")) continue;
      checkedLiteralPaths.add(assetPath);
      if (!publicAssetExists(assetPath)) {
        errors.push(`${rel(filePath)}: missing public asset ${assetPath}`);
      }
    }
  }

  recordCheck("media-assets", errors, {
    reachableFilesScanned: codeFiles.length,
    storyAssetsChecked: checkedAssets,
    literalAssetsChecked: checkedLiteralPaths.size,
  });
}

/**
 * 2. Internal routes, navigation config, and photobook registration
 */
async function checkRoutesAndNav() {
  const errors = [];

  // Discover live App Router routes under src/app/**/page.{ts,tsx}
  const appDir = path.join(REPO_ROOT, "src/app");
  const pageFiles = walkFiles(appDir, (filePath) =>
    /\/page\.(ts|tsx)$/.test(filePath),
  );

  const liveRoutes = new Set();
  for (const pageFile of pageFiles) {
    const dirRel = path.relative(appDir, path.dirname(pageFile)).replaceAll("\\", "/");
    const segments = dirRel ? dirRel.split("/") : [];
    // Skip Next.js private folders (_folder)
    if (segments.some((seg) => seg.startsWith("_"))) continue;
    // Strip route groups ((group))
    const publicSegments = segments.filter(
      (seg) => !(seg.startsWith("(") && seg.endsWith(")")),
    );
    const route = "/" + publicSegments.join("/");
    liveRoutes.add(route === "/" ? "/" : route.replace(/\/+$/, ""));
  }

  // Check navigation.ts exports
  const navFile = path.join(REPO_ROOT, "src/config/navigation.ts");
  const navMod = await import(pathToFileURL(navFile).href);
  const allNavItems = [
    ...(navMod.NAV_LINKS ?? []),
    ...(navMod.FOOTER_EXPLORE_LINKS ?? []),
    ...(navMod.FOOTER_LINKS ?? []),
  ];

  for (const item of allNavItems) {
    if (typeof item.href === "string" && item.href.startsWith("/")) {
      const route = item.href.split("#")[0].split("?")[0] || "/";
      if (!liveRoutes.has(route)) {
        errors.push(
          `src/config/navigation.ts: internal href "${item.href}" ("${item.label}") has no matching page.tsx`,
        );
      }
    }
  }

  // Check GALLERY_PROJECTS internal hrefs from src/config/gallery.ts
  const galleryConfig = fs.readFileSync(
    path.join(REPO_ROOT, "src/config/gallery.ts"),
    "utf8",
  );
  const galleryBlockMatch = galleryConfig.match(
    /export const GALLERY_PROJECTS[\s\S]*?=\s*\[([\s\S]*?)\];/,
  );
  const galleryHrefs = [];
  if (!galleryBlockMatch) {
    errors.push("src/config/gallery.ts: could not locate GALLERY_PROJECTS");
  } else {
    const hrefRegex = /href:\s*["'](\/[^"']+)["']/g;
    let match;
    while ((match = hrefRegex.exec(galleryBlockMatch[1])) !== null) {
      galleryHrefs.push(match[1]);
      if (!liveRoutes.has(match[1])) {
        errors.push(
          `src/config/gallery.ts: GALLERY_PROJECTS href "${match[1]}" has no matching page.tsx`,
        );
      }
    }
  }

  // Ensure every gallery photobook route is registered in Navigation HIDDEN_ROUTES and FOOTER_EXPLORE_LINKS
  const navComponentSrc = fs.readFileSync(
    path.join(REPO_ROOT, "src/components/common/Navigation/Navigation.tsx"),
    "utf8",
  );
  const hiddenRoutesMatch = navComponentSrc.match(
    /HIDDEN_ROUTES\s*=\s*new Set\(\[([\s\S]*?)\]\)/,
  );
  const hiddenRoutes = new Set();
  if (hiddenRoutesMatch) {
    for (const m of hiddenRoutesMatch[1].matchAll(/["'](\/[^"']+)["']/g)) {
      hiddenRoutes.add(m[1]);
    }
  }

  const footerHrefs = new Set(
    (navMod.FOOTER_EXPLORE_LINKS ?? []).map((item) => item.href),
  );

  for (const href of galleryHrefs) {
    if (!hiddenRoutes.has(href)) {
      errors.push(
        `Navigation.tsx: photobook route "${href}" is missing from HIDDEN_ROUTES`,
      );
    }
    if (!footerHrefs.has(href)) {
      errors.push(
        `src/config/navigation.ts: photobook route "${href}" is missing from FOOTER_EXPLORE_LINKS`,
      );
    }
  }

  recordCheck("route-links", errors, {
    liveRoutes: [...liveRoutes].sort(),
    galleryProjects: galleryHrefs,
  });
}

/**
 * 3. Kertas & Dakwat design system and global shell guardrails
 */
function checkDesignSystem() {
  const errors = [];

  const kertasPath = path.join(REPO_ROOT, "src/styles/_kertas.scss");
  const kertas = fs.readFileSync(kertasPath, "utf8");
  const requiredTokens = [
    "--kertas-ground",
    "--dakwat",
    "--dakwat-2",
    "--dakwat-3",
    "--retro-yellow",
    "--column",
    "--footer-width",
    "--tap",
    "--font-kertas-serif",
    "--font-kertas-sans",
  ];
  for (const token of requiredTokens) {
    if (!kertas.includes(`${token}:`)) {
      errors.push(`src/styles/_kertas.scss: missing required token "${token}"`);
    }
  }

  const globalsScss = fs.readFileSync(
    path.join(REPO_ROOT, "src/app/globals.scss"),
    "utf8",
  );
  if (!globalsScss.includes("@include kertas-root-tokens")) {
    errors.push("src/app/globals.scss: missing `@include kertas-root-tokens`");
  }
  if (!globalsScss.includes("overflow-x: clip")) {
    errors.push("src/app/globals.scss: body must preserve `overflow-x: clip`");
  }
  if (/prefers-color-scheme\s*:\s*dark/.test(globalsScss)) {
    errors.push(
      "src/app/globals.scss: OS dark-mode media query is disallowed (see AGENTS.md)",
    );
  }

  const globalsCss = fs.readFileSync(
    path.join(REPO_ROOT, "src/app/globals.css"),
    "utf8",
  );
  if (!globalsCss.includes("color-scheme: light")) {
    errors.push("src/app/globals.css: html must preserve `color-scheme: light`");
  }
  if (/prefers-color-scheme\s*:\s*dark/.test(globalsCss)) {
    errors.push(
      "src/app/globals.css: OS dark-mode media query is disallowed (see AGENTS.md)",
    );
  }

  // Enforce photobook route focus ring rule: no raw `outline: none` / `outline: 0`
  // in active photobook stylesheets unless annotated `/* harness-allow: outline */`.
  const protectedStyleDirs = [
    path.join(REPO_ROOT, "src/app/pantai-timor"),
    path.join(REPO_ROOT, "src/app/angkor"),
    path.join(REPO_ROOT, "src/app/manaslu"),
    path.join(REPO_ROOT, "src/app/about"),
    path.join(REPO_ROOT, "src/app/resume"),
  ];

  for (const dir of protectedStyleDirs) {
    const styleFiles = walkFiles(dir, (f) => /\.(scss|css)$/.test(f));
    for (const filePath of styleFiles) {
      const lines = fs.readFileSync(filePath, "utf8").split("\n");
      lines.forEach((line, idx) => {
        if (
          /outline\s*:\s*(none|0)\b/.test(line) &&
          !line.includes("harness-allow: outline")
        ) {
          // Allow inside `:focus:not(:focus-visible)` block (look back up to 3 lines)
          const context = lines.slice(Math.max(0, idx - 3), idx + 1).join("\n");
          if (!context.includes(":not(:focus-visible)")) {
            errors.push(
              `${rel(filePath)}:${idx + 1}: disallowed \`outline: none/0\` (preserve accessible focus rings)`,
            );
          }
        }
      });
    }
  }

  recordCheck("design-system", errors, {
    requiredTokensChecked: requiredTokens.length,
  });
}

/**
 * 4. Agent documentation pointer integrity & harness config validity
 */
function checkAgentDocsAndConfigs() {
  const errors = [];

  // Verify CLAUDE.md exists and points to AGENTS.md
  const claudeMdPath = path.join(REPO_ROOT, "CLAUDE.md");
  if (!fs.existsSync(claudeMdPath)) {
    errors.push("Missing root CLAUDE.md pointer to AGENTS.md");
  } else {
    const claudeMd = fs.readFileSync(claudeMdPath, "utf8");
    if (!claudeMd.includes("AGENTS.md")) {
      errors.push("CLAUDE.md must reference AGENTS.md as the single source of truth");
    }
  }

  // Verify JSON configs parse cleanly
  const jsonConfigs = [
    ".agents/hooks.json",
    ".claude/settings.json",
    ".claude/launch.json",
  ];
  for (const relCfg of jsonConfigs) {
    const full = path.join(REPO_ROOT, relCfg);
    if (!fs.existsSync(full)) {
      errors.push(`Missing harness config file: ${relCfg}`);
      continue;
    }
    try {
      JSON.parse(fs.readFileSync(full, "utf8"));
    } catch (err) {
      errors.push(`Invalid JSON in ${relCfg}: ${err.message}`);
    }
  }

  // Verify backticked repo paths inside AGENTS.md / CLAUDE.md / workspace SKILL.md still exist
  const docFiles = [
    ...walkFiles(REPO_ROOT, (f) => {
      const base = path.basename(f);
      return base === "AGENTS.md" || base === "CLAUDE.md";
    }),
    ...walkFiles(path.join(REPO_ROOT, ".agents/skills"), (f) =>
      f.endsWith(".md"),
    ),
  ];

  // Match backticked paths rooted in real workspace folders; skip globs, placeholders, and Next.js generated docs.
  const pathRegex =
    /`((?:src|public|scripts|\.agents|\.claude)\/[A-Za-z0-9._/@-]+)`/g;

  let checkedPointers = 0;
  for (const docFile of docFiles) {
    const content = fs.readFileSync(docFile, "utf8");
    let match;
    while ((match = pathRegex.exec(content)) !== null) {
      const refPath = match[1].replace(/\/+$/, "");
      if (
        refPath.includes("*") ||
        refPath.includes("<") ||
        refPath.includes(">") ||
        refPath.includes("...")
      ) {
        continue;
      }
      checkedPointers++;
      const resolved = path.join(REPO_ROOT, refPath);
      if (!fs.existsSync(resolved)) {
        errors.push(
          `${rel(docFile)}: stale path reference \`${match[1]}\` does not exist`,
        );
      }
    }
  }

  recordCheck("agent-docs", errors, {
    docsScanned: docFiles.length,
    pointersChecked: checkedPointers,
  });
}

async function main() {
  const start = performance.now();
  await checkMediaAndStories();
  await checkRoutesAndNav();
  checkDesignSystem();
  checkAgentDocsAndConfigs();

  const durationMs = Math.round(performance.now() - start);
  const allOk = results.every((r) => r.ok);

  if (JSON_OUTPUT) {
    console.log(
      JSON.stringify({ ok: allOk, durationMs, checks: results }, null, 2),
    );
  } else {
    for (const check of results) {
      const badge = check.ok ? "PASS" : "FAIL";
      console.log(`[${badge}] ${check.name}`);
      for (const err of check.errors) {
        console.log(`  - ${err}`);
      }
    }
    console.log(
      `\nInvariants ${allOk ? "passed" : "failed"} (${results.filter((r) => r.ok).length}/${results.length}) in ${durationMs}ms.`,
    );
  }

  process.exit(allOk ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
