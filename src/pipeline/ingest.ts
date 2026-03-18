import fs from "fs";
import path from "path";
import { glob } from "glob";
import { parseFile } from "../parsers/index.js";
import { chunkText } from "./chunk.js";
import { batchEmbed, estimateCost } from "./embed.js";
import { upsertChunks, deleteByFile } from "../store/lancedb.js";
import {
  contentHash,
  isUnchanged,
  markIngested,
  markDeleted,
} from "../store/cache.js";
import { config } from "../config.js";

// ── Main ingest ────────────────────────────────────────────────────────────

export async function ingestFolder(folderPath: string): Promise<void> {
  if (!fs.existsSync(folderPath)) {
    console.error(`❌ Folder not found: ${folderPath}`);
    process.exit(1);
  }

  const exts = config.supportedExtensions;
  const pattern = `${folderPath}/**/*.{${exts.join(",")}}`;
  const files = await glob(pattern, { nodir: true });

  if (files.length === 0) {
    console.log("No supported files found.");
    return;
  }

  // ── Dry-run: estimate cost before calling API ─────────────────────────
  const newFiles = files.filter((f) => !isUnchanged(f));
  console.log(`\n📂 Found ${files.length} files (${newFiles.length} new or changed)\n`);

  if (newFiles.length === 0) {
    console.log("✓ All files up-to-date. Nothing to ingest.");
    return;
  }

  // Estimate tokens before spending any money
  let estimatedTokens = 0;
  const fileMeta: Array<{ filePath: string; text: string; ext: string }> = [];

  process.stdout.write("  Scanning files…");
  for (const filePath of newFiles) {
    try {
      const text = await parseFile(filePath);
      const words = text.split(/\s+/).filter(Boolean).length;
      estimatedTokens += Math.ceil(words * 1.3);
      fileMeta.push({
        filePath,
        text,
        ext: path.extname(filePath).slice(1).toLowerCase(),
      });
    } catch (err: any) {
      console.warn(`\n  ⚠ Skip (parse error): ${path.basename(filePath)} — ${err.message}`);
    }
    process.stdout.write(".");
  }
  process.stdout.write("\n\n");

  const cost = estimateCost(estimatedTokens);
  console.log(`  Estimated tokens : ~${estimatedTokens.toLocaleString()}`);
  console.log(`  Estimated cost   : ${cost} (OpenAI text-embedding-3-small)`);
  console.log();

  // ── Process each file ─────────────────────────────────────────────────
  let totalChunks = 0;

  for (let i = 0; i < fileMeta.length; i++) {
    const { filePath, text, ext } = fileMeta[i];
    const fileName = path.basename(filePath);
    const prefix = `  [${i + 1}/${fileMeta.length}] ${fileName}`;

    try {
      // 1. Chunk
      const chunks = chunkText(text, filePath);
      if (chunks.length === 0) {
        console.log(`${prefix} — empty, skipping`);
        continue;
      }

      console.log(`${prefix} — ${chunks.length} chunks`);

      // 2. Embed (batched, cached)
      const vectors = await batchEmbed(chunks.map((c) => c.text));

      // 3. Delete old version from LanceDB (if re-ingesting)
      await deleteByFile(filePath);

      // 4. Upsert new chunks
      await upsertChunks(
        chunks.map((c, j) => ({
          id:          c.id,
          text:        c.text,
          vector:      vectors[j],
          source_file: filePath,
          file_type:   ext,
          chunk_index: c.index,
        }))
      );

      // 5. Update file cache
      const hash = contentHash(filePath);
      const sizeBytes = fs.statSync(filePath).size;
      markIngested(filePath, hash, chunks.length, ext, sizeBytes);
      totalChunks += chunks.length;
    } catch (err: any) {
      console.error(`  ✗ Failed: ${fileName} — ${err.message}`);
    }
  }

  console.log(`\n✅ Ingestion complete: ${totalChunks} chunks from ${fileMeta.length} files\n`);
}

// ── Handle deleted files ───────────────────────────────────────────────────

export async function removeFile(filePath: string): Promise<void> {
  await deleteByFile(filePath);
  markDeleted(filePath);
  console.log(`  ✓ Removed: ${path.basename(filePath)}`);
}

// ── CLI entry ──────────────────────────────────────────────────────────────

const folderPath = process.argv[2] ?? config.kbPath;
ingestFolder(folderPath);
