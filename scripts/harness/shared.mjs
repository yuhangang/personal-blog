import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const REPO_ROOT = path.resolve(import.meta.dirname, "../..");
export const HARNESS_DIR = path.join(REPO_ROOT, ".harness");
export const ARTIFACTS_DIR = path.join(HARNESS_DIR, "artifacts");

/**
 * Canonical routes verified by the harness.
 * Keep in sync with active pages under src/app/.
 */
export const SITE_ROUTES = [
  { path: "/", name: "home", hasGlobalNav: true, photobook: false },
  { path: "/about", name: "about", hasGlobalNav: true, photobook: false },
  { path: "/resume", name: "resume", hasGlobalNav: true, photobook: false },
  { path: "/gallery", name: "gallery", hasGlobalNav: true, photobook: false },
  { path: "/angkor", name: "angkor", hasGlobalNav: false, photobook: true },
  { path: "/manaslu", name: "manaslu", hasGlobalNav: false, photobook: true },
  {
    path: "/pantai-timor",
    name: "pantai-timor",
    hasGlobalNav: false,
    photobook: true,
  },
];

export const ALL_ROUTE_PATHS = SITE_ROUTES.map((route) => route.path);

/**
 * Returns repo-relative paths for modified, staged, and untracked files.
 */
export function getChangedFiles(cwd = REPO_ROOT) {
  try {
    const out = execFileSync("git", ["status", "--porcelain", "-uall"], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    const files = [];
    for (const line of out.split("\n")) {
      if (!line.trim()) continue;
      // Porcelain v1 format: XY <path> (or XY <orig> -> <new>)
      const status = line.slice(0, 2);
      if (status.includes("D")) continue;
      let filePath = line.slice(3).trim();
      const renameIdx = filePath.indexOf(" -> ");
      if (renameIdx !== -1) {
        filePath = filePath.slice(renameIdx + 4).trim();
      }
      if (filePath.startsWith('"') && filePath.endsWith('"')) {
        filePath = filePath.slice(1, -1);
      }
      files.push(filePath);
    }
    return files;
  } catch {
    return [];
  }
}

/**
 * Maps a list of repo-relative changed files to the site routes they impact.
 */
export function resolveAffectedRoutes(changedFiles) {
  const routes = new Set();

  for (const raw of changedFiles) {
    const file = raw.replaceAll("\\", "/");

    if (
      file.startsWith("src/styles/") ||
      file === "src/app/globals.scss" ||
      file === "src/app/globals.css" ||
      file === "src/app/layout.tsx" ||
      file === "src/app/template.tsx" ||
      file.startsWith("src/components/common/Navigation/") ||
      file.startsWith("src/components/common/Footer/") ||
      file.startsWith("src/components/common/SmoothScroll/") ||
      file === "src/config/navigation.ts"
    ) {
      for (const route of ALL_ROUTE_PATHS) routes.add(route);
      continue;
    }

    if (file.startsWith("src/components/common/PhotoViewer/")) {
      routes.add("/angkor");
      routes.add("/manaslu");
      routes.add("/pantai-timor");
      continue;
    }

    if (file.startsWith("src/components/common/PageCover/")) {
      routes.add("/");
      routes.add("/about");
      continue;
    }

    if (
      file.startsWith("src/components/common/CinematicCover/") ||
      file === "src/config/galleryReel.ts"
    ) {
      routes.add("/gallery");
      continue;
    }

    if (file.startsWith("src/components/common/KertasActionList/")) {
      routes.add("/about");
      continue;
    }

    if (file === "src/data/experience.ts") {
      routes.add("/about");
      routes.add("/resume");
      continue;
    }

    if (file === "src/app/page.tsx" || file === "src/app/home.module.scss") {
      routes.add("/");
      continue;
    }

    if (file.startsWith("src/app/about/")) {
      routes.add("/about");
      continue;
    }

    if (
      file.startsWith("src/app/resume/") ||
      file.startsWith("src/app/resume-view/") ||
      file.startsWith("src/components/resume/")
    ) {
      routes.add("/resume");
      continue;
    }

    if (
      file.startsWith("src/app/gallery/") ||
      file.startsWith("src/components/gallery/") ||
      file === "src/config/gallery.ts"
    ) {
      routes.add("/gallery");
      continue;
    }

    if (
      file.startsWith("src/app/angkor/") ||
      file.startsWith("public/images/angkor/") ||
      file === "src/data/gallery/angkor.json"
    ) {
      routes.add("/angkor");
      routes.add("/gallery");
      continue;
    }

    if (
      file.startsWith("src/app/manaslu/") ||
      file.startsWith("public/images/manaslu/") ||
      file === "src/data/gallery/manaslu.json"
    ) {
      routes.add("/manaslu");
      routes.add("/gallery");
      continue;
    }

    if (
      file.startsWith("src/app/pantai-timor/") ||
      file.startsWith("src/components/pantai-timor/") ||
      file === "src/data/gallery/pantai-timor.json"
    ) {
      routes.add("/pantai-timor");
      routes.add("/gallery");
    }
  }

  return ALL_ROUTE_PATHS.filter((route) => routes.has(route));
}

/**
 * Recursively collects files under a directory matching an optional predicate.
 */
export function walkFiles(dir, predicate = () => true, ignoreDirs = new Set(["node_modules", ".next", ".git", ".harness"])) {
  const results = [];
  if (!fs.existsSync(dir)) return results;

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (ignoreDirs.has(entry.name)) continue;
      results.push(...walkFiles(path.join(dir, entry.name), predicate, ignoreDirs));
    } else if (entry.isFile()) {
      const fullPath = path.join(dir, entry.name);
      if (predicate(fullPath)) {
        results.push(fullPath);
      }
    }
  }
  return results;
}

/**
 * Resolves a usable Chrome / Chromium executable for Puppeteer.
 */
export async function resolveChromeExecutable(puppeteer) {
  const envCandidates = [
    process.env.CHROME_PATH,
    process.env.PUPPETEER_EXECUTABLE_PATH,
  ].filter(Boolean);

  for (const candidate of envCandidates) {
    if (fs.existsSync(candidate)) return candidate;
  }

  try {
    const defaultPath =
      typeof puppeteer?.executablePath === "function"
        ? await puppeteer.executablePath()
        : null;
    if (defaultPath && fs.existsSync(defaultPath)) {
      return defaultPath;
    }
  } catch {
    // Fall through to system / cache lookup.
  }

  const systemCandidates = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ];

  for (const candidate of systemCandidates) {
    if (fs.existsSync(candidate)) return candidate;
  }

  // Fallback to any previously cached Puppeteer Chrome binary.
  const cacheBase = path.join(os.homedir(), ".cache", "puppeteer", "chrome");
  if (fs.existsSync(cacheBase)) {
    const cachedBinaries = walkFiles(cacheBase, (filePath) => {
      const base = path.basename(filePath);
      return base === "Google Chrome for Testing" || base === "chrome";
    });
    if (cachedBinaries.length > 0) {
      return cachedBinaries.sort().at(-1);
    }
  }

  throw new Error(
    "No Chrome/Chromium executable found. Install Chrome, set CHROME_PATH, or run `pnpm exec puppeteer browsers install chrome`.",
  );
}
