#!/usr/bin/env node
/**
 * Headless Chromium verification harness for personal-blog (powered by Puppeteer).
 *
 * Checks rendered routes across desktop and mobile viewports:
 *   - HTTP 200 & non-empty content
 *   - Zero console errors and uncaught page errors
 *   - Zero failed same-origin / CDN network requests
 *   - Zero accidental document horizontal overflow
 *   - Visible above-the-fold images decoded cleanly
 *   - Mobile interactive tap-target audit (44px guideline)
 *   - Interactive smoke flows: Navigation menu dialog + PhotoViewer (open, ArrowRight, Index sheet, Escape)
 *   - Screenshot capture to .harness/artifacts/latest/ for visual review
 *
 * Usage:
 *   pnpm harness:verify                          # All routes, desktop + mobile
 *   pnpm harness:verify --changed                # Only routes impacted by git diff
 *   pnpm harness:verify --routes /,/gallery      # Specific routes
 *   pnpm harness:verify --url http://localhost:3200
 *   pnpm harness:verify --reduced-motion
 */

import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import puppeteer from "puppeteer";
import {
  ALL_ROUTE_PATHS,
  ARTIFACTS_DIR,
  REPO_ROOT,
  SITE_ROUTES,
  getChangedFiles,
  resolveAffectedRoutes,
  resolveChromeExecutable,
} from "./shared.mjs";

const VIEWPORT_PRESETS = {
  desktop: {
    name: "desktop",
    width: 1440,
    height: 900,
    isMobile: false,
    hasTouch: false,
  },
  mobile: {
    name: "mobile",
    width: 390,
    height: 844,
    isMobile: true,
    hasTouch: true,
  },
};

function parseArgs(argv) {
  const opts = {
    url: null,
    routes: null,
    changed: false,
    dev: false,
    viewports: ["desktop", "mobile"],
    reducedMotion: false,
    interactions: true,
    screenshots: true,
    strictTaps: false,
    json: false,
    outDir: path.join(ARTIFACTS_DIR, "latest"),
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--url" && argv[i + 1]) {
      opts.url = argv[++i].replace(/\/+$/, "");
    } else if (arg.startsWith("--url=")) {
      opts.url = arg.slice("--url=".length).replace(/\/+$/, "");
    } else if (arg === "--routes" && argv[i + 1]) {
      opts.routes = argv[++i]
        .split(",")
        .map((r) => r.trim())
        .filter(Boolean);
    } else if (arg.startsWith("--routes=")) {
      opts.routes = arg
        .slice("--routes=".length)
        .split(",")
        .map((r) => r.trim())
        .filter(Boolean);
    } else if (arg === "--viewports" && argv[i + 1]) {
      opts.viewports = argv[++i]
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
    } else if (arg.startsWith("--viewports=")) {
      opts.viewports = arg
        .slice("--viewports=".length)
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
    } else if (arg === "--out" && argv[i + 1]) {
      opts.outDir = path.resolve(REPO_ROOT, argv[++i]);
    } else if (arg === "--changed") {
      opts.changed = true;
    } else if (arg === "--dev") {
      opts.dev = true;
    } else if (arg === "--reduced-motion") {
      opts.reducedMotion = true;
    } else if (arg === "--no-interactions") {
      opts.interactions = false;
    } else if (arg === "--no-screenshots") {
      opts.screenshots = false;
    } else if (arg === "--strict-taps") {
      opts.strictTaps = true;
    } else if (arg === "--json") {
      opts.json = true;
    }
  }

  return opts;
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      const port = typeof addr === "object" && addr ? addr.port : 3456;
      server.close(() => resolve(port));
    });
  });
}

async function waitForServer(baseUrl, timeoutMs = 45000) {
  const deadline = Date.now() + timeoutMs;
  let lastError = null;

  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${baseUrl}/`, { redirect: "manual" });
      if (res.status >= 200 && res.status < 500) {
        return;
      }
    } catch (err) {
      lastError = err;
    }
    await new Promise((r) => setTimeout(r, 350));
  }

  throw new Error(
    `Timed out waiting for server at ${baseUrl} (${lastError?.message ?? "no response"})`,
  );
}

async function startLocalServer({ dev }) {
  const hasBuild = fs.existsSync(path.join(REPO_ROOT, ".next/BUILD_ID"));
  const useDev = dev || !hasBuild;
  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;
  const args = useDev
    ? ["dev", "--port", String(port)]
    : ["start", "--port", String(port)];

  const child = spawn("pnpm", args, {
    cwd: REPO_ROOT,
    detached: true,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, PORT: String(port) },
  });

  let stderrTail = "";
  child.stderr.on("data", (chunk) => {
    stderrTail = (stderrTail + chunk.toString()).slice(-1500);
  });

  const stop = () => {
    if (child.exitCode !== null) return;
    try {
      process.kill(-child.pid, "SIGTERM");
    } catch {
      try {
        child.kill("SIGTERM");
      } catch {
        // already stopped
      }
    }
  };

  try {
    await waitForServer(baseUrl);
  } catch (err) {
    stop();
    throw new Error(
      `Failed to start Next.js server (${useDev ? "dev" : "start"}): ${err.message}\n${stderrTail}`,
    );
  }

  return { baseUrl, mode: useDev ? "dev" : "start", stop };
}

function routeSlug(routePath) {
  if (routePath === "/") return "home";
  return routePath.replace(/^\/+/, "").replaceAll("/", "-");
}

function isOwnedOrigin(urlString, baseOrigin) {
  try {
    const parsed = new URL(urlString);
    return (
      parsed.origin === baseOrigin || parsed.hostname === "cdn.yuhangang.com"
    );
  } catch {
    return false;
  }
}

async function settlePage(page) {
  await page.evaluate(async () => {
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((r) => setTimeout(r, 2500)),
      ]);
    }
  });
  await new Promise((r) => setTimeout(r, 450));
}

async function auditRouteViewport(
  browser,
  baseUrl,
  routeSpec,
  viewport,
  opts,
) {
  const page = await browser.newPage();
  const baseOrigin = new URL(baseUrl).origin;
  const errors = [];
  const warnings = [];
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  try {
    await page.setViewport({
      width: viewport.width,
      height: viewport.height,
      deviceScaleFactor: 1,
      isMobile: viewport.isMobile,
      hasTouch: viewport.hasTouch,
    });

    if (opts.reducedMotion) {
      await page.emulateMediaFeatures([
        { name: "prefers-reduced-motion", value: "reduce" },
      ]);
    }

    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });

    page.on("response", (res) => {
      const status = res.status();
      if (status < 400) return;
      const url = res.url();
      const resourceType = res.request().resourceType();
      if (isOwnedOrigin(url, baseOrigin)) {
        failedRequests.push(`${status} ${resourceType} ${url}`);
      } else {
        warnings.push(`3P HTTP ${status}: ${url}`);
      }
    });

    page.on("requestfailed", (req) => {
      const errText = req.failure()?.errorText ?? "failed";
      const resourceType = req.resourceType();
      const url = req.url();
      // Ignore intentional aborts on media preload="none" or cancelled prefetch
      if (
        errText === "net::ERR_ABORTED" &&
        (resourceType === "media" || resourceType === "fetch")
      ) {
        return;
      }
      if (isOwnedOrigin(url, baseOrigin)) {
        failedRequests.push(`${errText} ${resourceType} ${url}`);
      } else {
        warnings.push(`3P request failed (${errText}): ${url}`);
      }
    });

    const targetUrl = `${baseUrl}${routeSpec.path}`;
    const response = await page.goto(targetUrl, {
      waitUntil: "load",
      timeout: 30000,
    });

    const httpStatus = response?.status() ?? 0;
    if (httpStatus !== 200 && httpStatus !== 304) {
      errors.push(`HTTP status ${httpStatus} (expected 200 or 304)`);
    }

    await settlePage(page);

    // Wait briefly for genuinely visible above-the-fold images to finish loading
    await page.evaluate(async () => {
      function isVisiblyInViewport(el) {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        let rect = el.getBoundingClientRect();
        let left = Math.max(0, rect.left);
        let right = Math.min(vw, rect.right);
        let top = Math.max(0, rect.top);
        let bottom = Math.min(vh, rect.bottom);

        let cur = el;
        while (cur && cur !== document.documentElement) {
          const style = window.getComputedStyle(cur);
          if (
            style.display === "none" ||
            style.visibility === "hidden" ||
            parseFloat(style.opacity || "1") === 0
          ) {
            return false;
          }
          if (cur !== el) {
            const ox = style.overflowX;
            const oy = style.overflowY;
            if (
              ox === "hidden" ||
              ox === "clip" ||
              ox === "auto" ||
              ox === "scroll" ||
              oy === "hidden" ||
              oy === "clip" ||
              oy === "auto" ||
              oy === "scroll"
            ) {
              const pRect = cur.getBoundingClientRect();
              left = Math.max(left, pRect.left);
              right = Math.min(right, pRect.right);
              top = Math.max(top, pRect.top);
              bottom = Math.min(bottom, pRect.bottom);
            }
          }
          if (right - left <= 2 || bottom - top <= 2) return false;
          cur = cur.parentElement;
        }
        return right - left > 2 && bottom - top > 2;
      }

      const imgs = Array.from(document.querySelectorAll("img")).filter(
        isVisiblyInViewport,
      );

      await Promise.all(
        imgs.map((img) => {
          if (img.complete) return Promise.resolve();
          return new Promise((resolve) => {
            const timer = setTimeout(resolve, 4000);
            const done = () => {
              clearTimeout(timer);
              resolve();
            };
            img.addEventListener("load", done, { once: true });
            img.addEventListener("error", done, { once: true });
          });
        }),
      );
    });

    const metrics = await page.evaluate((isMobile) => {
      const docEl = document.documentElement;
      const innerWidth = window.innerWidth;
      const scrollWidth = docEl.scrollWidth;
      const overflowPx = Math.max(0, scrollWidth - innerWidth);

      const main = document.querySelector("main") ?? document.body;
      const textLength = (main?.innerText ?? "").trim().length;

      // Check genuinely visible above-the-fold images (respecting ancestor overflow clips)
      const vh = window.innerHeight;
      const brokenImages = [];
      let visibleImagesChecked = 0;

      function isVisiblyInViewport(el) {
        const rect = el.getBoundingClientRect();
        let left = Math.max(0, rect.left);
        let right = Math.min(innerWidth, rect.right);
        let top = Math.max(0, rect.top);
        let bottom = Math.min(vh, rect.bottom);

        let cur = el;
        while (cur && cur !== document.documentElement) {
          const style = window.getComputedStyle(cur);
          if (
            style.display === "none" ||
            style.visibility === "hidden" ||
            parseFloat(style.opacity || "1") === 0
          ) {
            return false;
          }
          if (cur !== el) {
            const ox = style.overflowX;
            const oy = style.overflowY;
            if (
              ox === "hidden" ||
              ox === "clip" ||
              ox === "auto" ||
              ox === "scroll" ||
              oy === "hidden" ||
              oy === "clip" ||
              oy === "auto" ||
              oy === "scroll"
            ) {
              const pRect = cur.getBoundingClientRect();
              left = Math.max(left, pRect.left);
              right = Math.min(right, pRect.right);
              top = Math.max(top, pRect.top);
              bottom = Math.min(bottom, pRect.bottom);
            }
          }
          if (right - left <= 2 || bottom - top <= 2) return false;
          cur = cur.parentElement;
        }
        return right - left > 2 && bottom - top > 2;
      }

      for (const img of document.querySelectorAll("img")) {
        if (!isVisiblyInViewport(img)) continue;
        visibleImagesChecked++;
        const failed =
          (img.complete && img.naturalWidth === 0) ||
          (img.loading !== "lazy" && !img.complete);
        if (failed) {
          brokenImages.push(
            img.getAttribute("src") || img.alt || "<img without src>",
          );
        }
      }

      // Check mobile tap targets for header / nav controls
      const smallTapTargets = [];
      if (isMobile) {
        const controlSelectors =
          "header button, header a, nav button, nav a, [role='navigation'] button, [role='navigation'] a";
        for (const el of document.querySelectorAll(controlSelectors)) {
          const rect = el.getBoundingClientRect();
          const style = window.getComputedStyle(el);
          if (
            style.display === "none" ||
            style.visibility === "hidden" ||
            parseFloat(style.opacity || "1") === 0 ||
            rect.width === 0 ||
            rect.height === 0 ||
            rect.right <= 0 ||
            rect.left >= innerWidth ||
            rect.bottom <= 0 ||
            rect.top >= vh
          ) {
            continue;
          }
          if (rect.width < 43.5 || rect.height < 43.5) {
            const label =
              el.getAttribute("aria-label") ||
              el.textContent?.trim().slice(0, 32) ||
              el.tagName.toLowerCase();
            smallTapTargets.push({
              label,
              width: Math.round(rect.width),
              height: Math.round(rect.height),
            });
          }
        }
      }

      return {
        title: document.title,
        innerWidth,
        scrollWidth,
        overflowPx,
        textLength,
        visibleImagesChecked,
        brokenImages,
        smallTapTargets,
      };
    }, viewport.isMobile);

    if (metrics.overflowPx > 1) {
      errors.push(
        `Horizontal overflow: scrollWidth (${metrics.scrollWidth}) > innerWidth (${metrics.innerWidth}) by ${metrics.overflowPx}px`,
      );
    }

    if (metrics.textLength === 0) {
      errors.push("Rendered page has empty visible text");
    }

    for (const imgSrc of metrics.brokenImages) {
      errors.push(`Broken visible image: ${imgSrc}`);
    }

    for (const tap of metrics.smallTapTargets) {
      const msg = `Mobile tap target < 44px: "${tap.label}" (${tap.width}×${tap.height}px)`;
      if (opts.strictTaps) {
        errors.push(msg);
      } else {
        warnings.push(msg);
      }
    }

    for (const cErr of consoleErrors) {
      errors.push(`console.error: ${cErr}`);
    }
    for (const pErr of pageErrors) {
      errors.push(`pageerror: ${pErr}`);
    }
    for (const fReq of failedRequests) {
      errors.push(`network: ${fReq}`);
    }

    let screenshotPath = null;
    if (opts.screenshots) {
      const suffix = opts.reducedMotion ? "-reduced" : "";
      const filename = `${routeSlug(routeSpec.path)}-${viewport.name}${suffix}.png`;
      screenshotPath = path.join(opts.outDir, filename);
      await page.screenshot({ path: screenshotPath });
    }

    // Run interactive checks on desktop + mobile navigation
    const interactions = [];
    if (opts.interactions) {
      if (routeSpec.path === "/about") {
        interactions.push(await testGlobalNavigation(page, viewport));
      }
      if (routeSpec.photobook && viewport.name === "desktop") {
        interactions.push(
          await testPhotoViewerFlow(page, routeSpec, opts),
        );
      }
    }

    for (const inter of interactions) {
      if (!inter.ok) {
        errors.push(`interaction(${inter.name}): ${inter.error}`);
      }
    }

    return {
      route: routeSpec.path,
      viewport: viewport.name,
      ok: errors.length === 0,
      httpStatus,
      metrics,
      interactions,
      screenshot: screenshotPath
        ? path.relative(REPO_ROOT, screenshotPath)
        : null,
      errors,
      warnings,
    };
  } finally {
    await page.close();
  }
}

async function testGlobalNavigation(page, viewport) {
  const name = viewport.isMobile ? "navigation-drawer" : "navigation-links";
  try {
    if (!viewport.isMobile) {
      const visibleLinkCount = await page.evaluate(() => {
        const links = Array.from(
          document.querySelectorAll('nav[aria-label="Primary navigation"] a'),
        );
        return links.filter((el) => {
          const rect = el.getBoundingClientRect();
          const style = window.getComputedStyle(el);
          return (
            style.display !== "none" &&
            style.visibility !== "hidden" &&
            rect.width > 0 &&
            rect.height > 0
          );
        }).length;
      });
      if (visibleLinkCount < 3) {
        return {
          name,
          ok: false,
          error: `Expected >= 3 visible desktop nav links, found ${visibleLinkCount}`,
        };
      }
      return { name, ok: true, detail: `${visibleLinkCount} links visible` };
    }

    const trigger = await page.$('button[aria-label="Open navigation menu"]');
    if (!trigger) {
      return { name, ok: false, error: 'Missing "Open navigation menu" button' };
    }

    await trigger.click();
    await page.waitForSelector('dialog[aria-label="Site navigation"][open]', {
      timeout: 3000,
    });

    // Wait for the scroll-snap drawer sheet to settle in view before dismissing
    await page.waitForFunction(
      () => {
        const btn = document.querySelector(
          'button[aria-label="Close navigation menu"]',
        );
        if (!btn) return false;
        const rect = btn.getBoundingClientRect();
        return rect.width > 0 && rect.left >= 0 && rect.right <= window.innerWidth + 1;
      },
      { timeout: 3000 },
    );
    await new Promise((r) => setTimeout(r, 200));

    await page.keyboard.press("Escape");
    await page.waitForFunction(
      () => !document.querySelector('dialog[aria-label="Site navigation"][open]'),
      { timeout: 4000 },
    );

    return { name, ok: true };
  } catch (err) {
    return { name, ok: false, error: err.message };
  }
}

async function testPhotoViewerFlow(page, routeSpec, opts) {
  const name = "photo-viewer";
  try {
    // Open the first plate button in the photobook rail
    const opened = await page.evaluate(() => {
      const trigger = document.querySelector(
        'button[aria-label^="Open plate "], button[aria-haspopup="dialog"]',
      );
      if (!trigger) return false;
      trigger.click();
      return true;
    });

    if (!opened) {
      return { name, ok: false, error: "No plate trigger button found" };
    }

    await page.waitForSelector("dialog[open]", { timeout: 4000 });
    await new Promise((r) => setTimeout(r, 350));

    const firstHeading = await page.$eval("dialog[open] h1", (el) =>
      el.textContent?.trim() ?? "",
    );

    if (opts.screenshots) {
      const viewerShot = path.join(
        opts.outDir,
        `${routeSlug(routeSpec.path)}-viewer-desktop.png`,
      );
      await page.screenshot({ path: viewerShot });
    }

    // Advance one plate with ArrowRight
    await page.keyboard.press("ArrowRight");
    await new Promise((r) => setTimeout(r, 250));

    const secondHeading = await page.$eval("dialog[open] h1", (el) =>
      el.textContent?.trim() ?? "",
    );

    if (!firstHeading || firstHeading === secondHeading) {
      return {
        name,
        ok: false,
        error: `ArrowRight did not advance plate ("${firstHeading}" -> "${secondHeading}")`,
      };
    }

    // Toggle Contact Sheet via `i`
    await page.keyboard.press("i");
    await page.waitForSelector('dialog[open] button[aria-pressed="true"]', {
      timeout: 3000,
    });

    // Close via Escape
    await page.keyboard.press("Escape");
    await page.waitForFunction(() => !document.querySelector("dialog[open]"), {
      timeout: 4000,
    });

    return {
      name,
      ok: true,
      detail: `${firstHeading} -> ${secondHeading}, sheet + Escape OK`,
    };
  } catch (err) {
    return { name, ok: false, error: err.message };
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const start = performance.now();

  // Determine routes to test
  let routePaths;
  if (opts.routes && opts.routes.length > 0) {
    routePaths = opts.routes;
  } else if (opts.changed) {
    const affected = resolveAffectedRoutes(getChangedFiles());
    routePaths = affected.length > 0 ? affected : ALL_ROUTE_PATHS;
  } else {
    routePaths = ALL_ROUTE_PATHS;
  }

  const routeSpecs = routePaths.map((p) => {
    const normalized = p.startsWith("/") ? p : `/${p}`;
    return (
      SITE_ROUTES.find((r) => r.path === normalized) ?? {
        path: normalized,
        name: routeSlug(normalized),
        hasGlobalNav: true,
        photobook: false,
      }
    );
  });

  const viewports = opts.viewports.map((v) => {
    const preset = VIEWPORT_PRESETS[v];
    if (!preset) {
      throw new Error(
        `Unknown viewport "${v}". Supported: ${Object.keys(VIEWPORT_PRESETS).join(", ")}`,
      );
    }
    return preset;
  });

  // Prepare artifact output directory
  fs.rmSync(opts.outDir, { recursive: true, force: true });
  fs.mkdirSync(opts.outDir, { recursive: true });

  let serverHandle = null;
  let browser = null;

  const cleanup = async () => {
    if (browser) {
      try {
        await browser.close();
      } catch {
        // ignore
      }
      browser = null;
    }
    if (serverHandle) {
      serverHandle.stop();
      serverHandle = null;
    }
  };

  process.on("SIGINT", async () => {
    await cleanup();
    process.exit(130);
  });
  process.on("SIGTERM", async () => {
    await cleanup();
    process.exit(143);
  });

  try {
    let baseUrl = opts.url;
    let serverMode = "external";

    if (!baseUrl) {
      serverHandle = await startLocalServer({ dev: opts.dev });
      baseUrl = serverHandle.baseUrl;
      serverMode = serverHandle.mode;
    }

    const executablePath = await resolveChromeExecutable(puppeteer);
    browser = await puppeteer.launch({
      headless: true,
      executablePath,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const checks = [];
    for (const routeSpec of routeSpecs) {
      for (const viewport of viewports) {
        const result = await auditRouteViewport(
          browser,
          baseUrl,
          routeSpec,
          viewport,
          opts,
        );
        checks.push(result);
      }
    }

    const durationMs = Math.round(performance.now() - start);
    const ok = checks.every((c) => c.ok);
    const report = {
      ok,
      baseUrl,
      serverMode,
      reducedMotion: opts.reducedMotion,
      durationMs,
      artifactsDir: path.relative(REPO_ROOT, opts.outDir),
      checks,
    };

    const reportPath = path.join(opts.outDir, "report.json");
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + "\n");

    if (opts.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(
        `Browser verify (${serverMode} @ ${baseUrl}) — ${routeSpecs.length} route(s) × ${viewports.length} viewport(s)`,
      );
      for (const check of checks) {
        const badge = check.ok ? "PASS" : "FAIL";
        const interSummary = check.interactions
          .map((i) => `${i.name}:${i.ok ? "ok" : "fail"}`)
          .join(", ");
        const extra = [
          `overflow=${check.metrics.overflowPx}px`,
          `imgs=${check.metrics.visibleImagesChecked}`,
          interSummary ? `flows=[${interSummary}]` : null,
        ]
          .filter(Boolean)
          .join(" ");

        console.log(
          `[${badge}] ${check.route.padEnd(14)} ${check.viewport.padEnd(7)} ${extra}`,
        );
        for (const err of check.errors) {
          console.log(`  ERROR: ${err}`);
        }
        for (const warn of check.warnings) {
          console.log(`  WARN:  ${warn}`);
        }
      }
      console.log(
        `\nBrowser verification ${ok ? "PASSED" : "FAILED"} in ${(durationMs / 1000).toFixed(2)}s.`,
      );
      console.log(
        `Artifacts & report: ${path.relative(REPO_ROOT, opts.outDir)}/`,
      );
    }

    await cleanup();
    process.exit(ok ? 0 : 1);
  } catch (err) {
    await cleanup();
    console.error(`Browser verification error: ${err.message}`);
    process.exit(1);
  }
}

main();
