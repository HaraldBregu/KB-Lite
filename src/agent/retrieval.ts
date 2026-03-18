import { embedText } from "../pipeline/embed.js";
import { vectorSearch, keywordSearch } from "../store/lancedb.js";
import { config } from "../config.js";

export interface Context {
  text:       string;
  sourceFile: string;
  fileType:   string;
  score:      number;
}

// ── Main retrieval ─────────────────────────────────────────────────────────

export async function retrieve(
  query: string,
  topK: number = config.searchTopK
): Promise<Context[]> {
  // 1. Embed the query
  const queryVec = await embedText(query);

  // 2. Vector search — semantic matches
  const vectorHits = await vectorSearch(queryVec, topK);

  // 3. Keyword fallback — catches exact matches that vector search misses
  //    (product codes, names, specific IDs, etc.)
  const keywordHits = await keywordSearch(extractKeyTerms(query), Math.ceil(topK / 2));

  // 4. Merge & deduplicate by text, prefer higher score
  const seen = new Set<string>();
  const merged: Context[] = [];

  for (const hit of [...vectorHits, ...keywordHits]) {
    const key = hit.source_file + "::" + hit.chunk_index;
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push({
      text:       hit.text,
      sourceFile: hit.source_file,
      fileType:   hit.file_type,
      score:      hit.score,
    });
  }

  // 5. Re-score: boost chunks that contain exact query terms
  const reranked = rerank(query, merged);

  return reranked.slice(0, topK);
}

// ── Lightweight reranker (term overlap) ───────────────────────────────────

function rerank(query: string, chunks: Context[]): Context[] {
  const terms = query
    .toLowerCase()
    .split(/\W+/)
    .filter((w) => w.length > 3);

  return chunks
    .map((c) => {
      const lc = c.text.toLowerCase();
      const termBoost = terms.reduce(
        (acc, t) => acc + (lc.includes(t) ? 0.08 : 0),
        0
      );
      return { ...c, score: c.score + termBoost };
    })
    .sort((a, b) => b.score - a.score);
}

// ── Extract meaningful terms for keyword search ───────────────────────────

const STOPWORDS = new Set([
  "what","when","where","who","how","why","the","and","for","that",
  "this","with","from","are","was","were","have","has","had","not",
  "but","can","will","would","could","should","does","did","about",
]);

function extractKeyTerms(query: string): string {
  return query
    .toLowerCase()
    .split(/\W+/)
    .filter((w) => w.length > 3 && !STOPWORDS.has(w))
    .slice(0, 4) // take top 4 meaningful terms
    .join(" ");
}
