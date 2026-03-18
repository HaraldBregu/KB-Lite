import fs from "fs";
import path from "path";
import crypto from "crypto";
import { config } from "../config.js";

export interface CacheEntry {
  contentHash: string;
  chunkCount: number;
  ingestedAt: string;
  fileType: string;
  sizeBytes: number;
}

type Cache = Record<string, CacheEntry>; // key = absolute file path

// ── Load / save ───────────────────────────────────────────────────────────

function load(): Cache {
  if (!fs.existsSync(config.cachePath)) return {};
  return JSON.parse(fs.readFileSync(config.cachePath, "utf-8")) as Cache;
}

function save(cache: Cache): void {
  const dir = path.dirname(config.cachePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(config.cachePath, JSON.stringify(cache, null, 2));
}

// ── Public API ────────────────────────────────────────────────────────────

export function contentHash(filePath: string): string {
  return crypto
    .createHash("md5")
    .update(fs.readFileSync(filePath))
    .digest("hex");
}

export function isUnchanged(filePath: string): boolean {
  const cache = load();
  const entry = cache[filePath];
  if (!entry) return false;
  return entry.contentHash === contentHash(filePath);
}

export function markIngested(
  filePath: string,
  hash: string,
  chunkCount: number,
  fileType: string,
  sizeBytes: number
): void {
  const cache = load();
  cache[filePath] = {
    contentHash: hash,
    chunkCount,
    ingestedAt: new Date().toISOString(),
    fileType,
    sizeBytes,
  };
  save(cache);
}

export function markDeleted(filePath: string): void {
  const cache = load();
  delete cache[filePath];
  save(cache);
}

export function getStats(): {
  totalFiles: number;
  totalChunks: number;
  totalSizeMb: number;
  byType: Record<string, number>;
} {
  const cache = load();
  const entries = Object.values(cache);
  const byType: Record<string, number> = {};
  for (const e of entries) {
    byType[e.fileType] = (byType[e.fileType] ?? 0) + 1;
  }
  return {
    totalFiles:  entries.length,
    totalChunks: entries.reduce((s, e) => s + e.chunkCount, 0),
    totalSizeMb: Math.round(entries.reduce((s, e) => s + e.sizeBytes, 0) / 1024 / 1024),
    byType,
  };
}
