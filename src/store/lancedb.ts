import * as lancedb from "@lancedb/lancedb";
import { Schema, Field, Float32, Utf8, Int32, FixedSizeList } from "apache-arrow";
import fs from "fs";
import { config } from "../config.js";

let _db: lancedb.Connection | null = null;
let _table: lancedb.Table | null = null;

// ── Schema ────────────────────────────────────────────────────────────────

export interface ChunkRecord {
  id:           string;
  text:         string;
  vector:       number[];
  source_file:  string;
  file_type:    string;
  chunk_index:  number;
}

const SCHEMA = new Schema([
  new Field("id",           new Utf8()),
  new Field("text",         new Utf8()),
  new Field("vector",       new FixedSizeList(1536, new Field("item", new Float32()))),
  new Field("source_file",  new Utf8()),
  new Field("file_type",    new Utf8()),
  new Field("chunk_index",  new Int32()),
]);

// ── Connection ────────────────────────────────────────────────────────────

async function getDb(): Promise<lancedb.Connection> {
  if (!_db) {
    fs.mkdirSync(config.lancedbPath, { recursive: true });
    _db = await lancedb.connect(config.lancedbPath);
  }
  return _db;
}

export async function getTable(): Promise<lancedb.Table> {
  if (_table) return _table;
  const db = await getDb();
  const names = await db.tableNames();

  if (names.includes(config.tableName)) {
    _table = await db.openTable(config.tableName);
  } else {
    _table = await db.createTable(config.tableName, [], { schema: SCHEMA });
    console.log(`[LanceDB] created table '${config.tableName}'`);
  }
  return _table;
}

// ── Upsert ────────────────────────────────────────────────────────────────

export async function upsertChunks(records: ChunkRecord[]): Promise<void> {
  if (records.length === 0) return;
  const table = await getTable();
  await table.add(records);
}

// ── Delete by source file ─────────────────────────────────────────────────

export async function deleteByFile(sourceFile: string): Promise<void> {
  const table = await getTable();
  await table.delete(`source_file = '${sourceFile.replace(/'/g, "\\'")}'`);
}

// ── Vector search ─────────────────────────────────────────────────────────

export interface SearchHit {
  text:        string;
  source_file: string;
  file_type:   string;
  chunk_index: number;
  score:       number;
}

export async function vectorSearch(
  queryVector: number[],
  topK: number = config.searchTopK,
  sourceFileFilter?: string
): Promise<SearchHit[]> {
  const table = await getTable();
  let query = table.vectorSearch(queryVector).limit(topK).select([
    "text", "source_file", "file_type", "chunk_index",
  ]);

  if (sourceFileFilter) {
    query = query.where(`source_file = '${sourceFileFilter.replace(/'/g, "\\'")}'`);
  }

  const rows = await query.toArray();
  return rows.map((r: any) => ({
    text:        r.text as string,
    source_file: r.source_file as string,
    file_type:   r.file_type as string,
    chunk_index: r.chunk_index as number,
    score:       r._distance != null ? 1 - r._distance : 0,
  }));
}

// ── Full-text search fallback ─────────────────────────────────────────────
// For exact keyword matches that vector search can miss

export async function keywordSearch(
  term: string,
  topK: number = config.searchTopK
): Promise<SearchHit[]> {
  const table = await getTable();
  const escaped = term.replace(/'/g, "\\'").toLowerCase();
  const rows = await table
    .query()
    .where(`lower(text) like '%${escaped}%'`)
    .limit(topK)
    .select(["text", "source_file", "file_type", "chunk_index"])
    .toArray();

  return rows.map((r: any) => ({
    text:        r.text as string,
    source_file: r.source_file as string,
    file_type:   r.file_type as string,
    chunk_index: r.chunk_index as number,
    score:       0.5, // fixed score for keyword hits
  }));
}

// ── Stats ─────────────────────────────────────────────────────────────────

export async function getVectorCount(): Promise<number> {
  const table = await getTable();
  return table.countRows();
}
