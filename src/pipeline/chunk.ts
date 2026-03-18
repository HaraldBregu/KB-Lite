import crypto from "crypto";
import { config } from "../config.js";

export interface Chunk {
  id:         string;
  text:       string;
  index:      number;
  tokenCount: number;
}

// ── Token count approximation (~1.3 tokens/word for English) ──────────────

function tokenCount(text: string): number {
  return Math.ceil(text.split(/\s+/).filter(Boolean).length * 1.3);
}

// ── Sentence-aware chunker ────────────────────────────────────────────────
// Splits on sentence boundaries to keep semantic units intact.
// Falls back to word boundaries if sentences are very long.

export function chunkText(
  text: string,
  sourceFile: string,
  chunkSize  = config.chunkSize,
  overlap    = config.chunkOverlap
): Chunk[] {
  const cleanText = text.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (!cleanText) return [];

  // Split into sentences (handles . ! ? followed by space/newline)
  const sentences = cleanText
    .split(/(?<=[.!?])\s+(?=[A-Z"])|(?<=\n\n)/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: Chunk[] = [];
  let buffer: string[] = [];
  let bufTokens = 0;

  for (const sentence of sentences) {
    const sTokns = tokenCount(sentence);

    // If adding this sentence would exceed the chunk size, flush
    if (bufTokens + sTokns > chunkSize && buffer.length > 0) {
      const text = buffer.join(" ");
      chunks.push(makeChunk(text, sourceFile, chunks.length));

      // Keep the last few sentences as overlap for the next chunk
      const overlapWords = Math.ceil(overlap / 1.3);
      const bufWords = buffer.join(" ").split(/\s+/);
      const keptWords = bufWords.slice(-overlapWords);
      buffer = keptWords.length > 0 ? [keptWords.join(" ")] : [];
      bufTokens = tokenCount(buffer.join(" "));
    }

    buffer.push(sentence);
    bufTokens += sTokns;
  }

  // Flush remaining
  if (buffer.length > 0) {
    chunks.push(makeChunk(buffer.join(" "), sourceFile, chunks.length));
  }

  return chunks;
}

function makeChunk(text: string, sourceFile: string, index: number): Chunk {
  const id = crypto
    .createHash("sha256")
    .update(`${sourceFile}::${index}::${text.slice(0, 32)}`)
    .digest("hex")
    .slice(0, 32);

  return { id, text: text.trim(), index, tokenCount: tokenCount(text) };
}
