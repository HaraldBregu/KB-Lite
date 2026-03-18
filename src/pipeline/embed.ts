import OpenAI from "openai";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { config } from "../config.js";

const openai = new OpenAI({ apiKey: config.openaiApiKey });

// ── Disk-based embedding cache ────────────────────────────────────────────
// Avoids re-calling the API for identical text chunks.
// Stored as a flat JSON file alongside the LanceDB data.

const EMB_CACHE_PATH = path.join(
  path.dirname(config.cachePath),
  "embeddings.json"
);

type EmbCache = Record<string, number[]>; // md5(text) → vector

function loadEmbCache(): EmbCache {
  if (!fs.existsSync(EMB_CACHE_PATH)) return {};
  return JSON.parse(fs.readFileSync(EMB_CACHE_PATH, "utf-8")) as EmbCache;
}

function saveEmbCache(cache: EmbCache): void {
  const dir = path.dirname(EMB_CACHE_PATH);
  if (!dir) throw new Error("Invalid embedding cache path");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(EMB_CACHE_PATH, JSON.stringify(cache));
}

// ── Single embed ──────────────────────────────────────────────────────────

export async function embedText(text: string): Promise<number[]> {
  const key = crypto.createHash("md5").update(text).digest("hex");
  const cache = loadEmbCache();
  if (cache[key]) return cache[key];

  const res = await openai.embeddings.create({
    model: config.embeddingModel,
    input: text,
  });
  const vector = res.data[0].embedding;
  cache[key] = vector;
  saveEmbCache(cache);
  return vector;
}

// ── Batch embed — max 2048 inputs per API call ─────────────────────────────
// Checks local cache first, only calls API for misses.
// Shows a progress indicator for large batches.

export async function batchEmbed(
  texts: string[],
  batchSize = 256
): Promise<number[][]> {
  const cache = loadEmbCache();
  const results = new Array<number[]>(texts.length);
  const toEmbed: Array<{ idx: number; text: string; key: string }> = [];

  // Separate cache hits from misses
  for (let i = 0; i < texts.length; i++) {
    const key = crypto.createHash("md5").update(texts[i]).digest("hex");
    if (cache[key]) {
      results[i] = cache[key];
    } else {
      toEmbed.push({ idx: i, text: texts[i], key });
    }
  }

  if (toEmbed.length === 0) {
    console.log(`  ↳ all ${texts.length} embeddings served from cache`);
    return results;
  }

  console.log(
    `  ↳ embedding ${toEmbed.length} chunks (${texts.length - toEmbed.length} cached)…`
  );

  // Call API in batches
  for (let i = 0; i < toEmbed.length; i += batchSize) {
    const batch = toEmbed.slice(i, i + batchSize);
    const res = await openai.embeddings.create({
      model: config.embeddingModel,
      input: batch.map((b) => b.text),
    });

    for (let j = 0; j < batch.length; j++) {
      const vector = res.data[j].embedding;
      results[batch[j].idx] = vector;
      cache[batch[j].key] = vector;
    }

    const done = Math.min(i + batchSize, toEmbed.length);
    process.stdout.write(`\r  ↳ ${done}/${toEmbed.length} embedded`);
  }

  process.stdout.write("\n");
  saveEmbCache(cache);
  return results;
}

// ── Cost estimate ─────────────────────────────────────────────────────────

export function estimateCost(tokenCount: number): string {
  // text-embedding-3-small: $0.02 / 1M tokens
  const cost = (tokenCount / 1_000_000) * 0.02;
  return cost < 0.01 ? "< $0.01" : `$${cost.toFixed(3)}`;
}
