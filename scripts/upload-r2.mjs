#!/usr/bin/env node
/**
 * Uploads optimized photobook images from public/images/<collection> to Cloudflare R2
 * using AWS SigV4 (no external SDK required).
 *
 * Usage:
 *   node scripts/upload-r2.mjs [--collections angkor,manaslu] [--overwrite] [--dry-run]
 */

import { createHash, createHmac } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = process.cwd();
const DEFAULT_COLLECTIONS = ["angkor", "manaslu"];
const CONCURRENCY = 6;

const MIME_TYPES = {
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".avif": "image/avif",
  ".mp4": "video/mp4",
};

function loadDotEnv(envPath) {
  if (!fs.existsSync(envPath)) return;
  const raw = fs.readFileSync(envPath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

function parseArgs(argv) {
  const opts = {
    collections: DEFAULT_COLLECTIONS,
    overwrite: false,
    dryRun: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--overwrite") opts.overwrite = true;
    else if (arg === "--dry-run") opts.dryRun = true;
    else if (arg === "--collections" && argv[i + 1]) {
      opts.collections = argv[++i]
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return opts;
}

function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full));
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

function hmacSha256(key, data) {
  return createHmac("sha256", key).update(data).digest();
}

function sha256Hex(data) {
  return createHash("sha256").update(data).digest("hex");
}

function encodeS3Path(key) {
  return key
    .split("/")
    .map((seg) => encodeURIComponent(seg))
    .join("/");
}

function signR2Request({
  method,
  host,
  bucket,
  key,
  payloadHash,
  extraHeaders = {},
  accessKeyId,
  secretAccessKey,
}) {
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const canonicalUri = `/${bucket}/${encodeS3Path(key)}`;

  const headersMap = {
    host,
    "x-amz-content-sha256": payloadHash,
    "x-amz-date": amzDate,
    ...Object.fromEntries(
      Object.entries(extraHeaders).map(([k, v]) => [k.toLowerCase(), String(v)]),
    ),
  };

  const sortedHeaderKeys = Object.keys(headersMap).sort();
  const canonicalHeaders = sortedHeaderKeys
    .map((k) => `${k}:${headersMap[k]}\n`)
    .join("");
  const signedHeaders = sortedHeaderKeys.join(";");

  const canonicalRequest = [
    method,
    canonicalUri,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const scope = `${dateStamp}/auto/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    scope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmacSha256(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmacSha256(kDate, "auto");
  const kService = hmacSha256(kRegion, "s3");
  const kSigning = hmacSha256(kService, "aws4_request");
  const signature = createHmac("sha256", kSigning)
    .update(stringToSign)
    .digest("hex");

  const authorization = `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

  const fetchHeaders = { ...headersMap, authorization };
  delete fetchHeaders.host;

  return {
    url: `https://${host}${canonicalUri}`,
    headers: fetchHeaders,
  };
}

async function objectExists(cfg, key) {
  const emptyHash = sha256Hex("");
  const { url, headers } = signR2Request({
    method: "HEAD",
    host: cfg.host,
    bucket: cfg.bucket,
    key,
    payloadHash: emptyHash,
    accessKeyId: cfg.accessKeyId,
    secretAccessKey: cfg.secretAccessKey,
  });
  const res = await fetch(url, { method: "HEAD", headers });
  if (res.status === 200) return true;
  if (res.status === 404) return false;
  throw new Error(`HEAD ${key} failed with status ${res.status}`);
}

async function uploadFile(cfg, filePath, key) {
  const body = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] ?? "application/octet-stream";
  const payloadHash = sha256Hex(body);

  const { url, headers } = signR2Request({
    method: "PUT",
    host: cfg.host,
    bucket: cfg.bucket,
    key,
    payloadHash,
    extraHeaders: {
      "content-type": contentType,
      "cache-control": "public, max-age=31536000, immutable",
    },
    accessKeyId: cfg.accessKeyId,
    secretAccessKey: cfg.secretAccessKey,
  });

  const res = await fetch(url, { method: "PUT", headers, body });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`PUT ${key} failed (${res.status}): ${text}`);
  }
}

async function main() {
  loadDotEnv(path.join(REPO_ROOT, ".env"));
  const opts = parseArgs(process.argv.slice(2));

  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET_NAME;

  if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
    console.error(
      "Missing required env vars: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME",
    );
    process.exit(1);
  }

  const cfg = {
    host: `${accountId}.r2.cloudflarestorage.com`,
    bucket,
    accessKeyId,
    secretAccessKey,
  };

  const tasks = [];
  for (const collection of opts.collections) {
    const baseDir = path.join(REPO_ROOT, "public/images", collection);
    const files = walkFiles(baseDir);
    for (const filePath of files) {
      const rel = path.relative(baseDir, filePath).replaceAll("\\", "/");
      tasks.push({ filePath, key: `${collection}/${rel}` });
    }
  }

  console.log(
    `Found ${tasks.length} files across [${opts.collections.join(", ")}] -> bucket "${bucket}"`,
  );
  if (opts.dryRun) {
    for (const t of tasks.slice(0, 10)) {
      console.log(`[dry-run] ${t.key}`);
    }
    if (tasks.length > 10) {
      console.log(`[dry-run] ... and ${tasks.length - 10} more`);
    }
    return;
  }

  let uploaded = 0;
  let skipped = 0;
  let failed = 0;
  let idx = 0;

  async function worker() {
    while (idx < tasks.length) {
      const task = tasks[idx++];
      try {
        if (!opts.overwrite && (await objectExists(cfg, task.key))) {
          skipped++;
          continue;
        }
        await uploadFile(cfg, task.filePath, task.key);
        uploaded++;
        if (uploaded % 20 === 0 || uploaded === tasks.length) {
          console.log(`Uploaded ${uploaded} (skipped ${skipped})...`);
        }
      } catch (err) {
        failed++;
        console.error(`Error on ${task.key}:`, err.message);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  console.log(
    `Done. Uploaded: ${uploaded}, Skipped: ${skipped}, Failed: ${failed}`,
  );
  if (failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
