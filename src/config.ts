import "dotenv/config";

export const config = {
  // API key
  openaiApiKey: process.env.OPENAI_API_KEY ?? "",

  // Paths
  kbPath:       process.env.KB_PATH       ?? "./my-knowledge-base",
  lancedbPath:  process.env.LANCEDB_PATH  ?? "./.kb-store/lancedb",
  cachePath:    process.env.CACHE_PATH    ?? "./.kb-store/cache.json",

  // Embedding model — 1536 dims, $0.02/1M tokens
  embeddingModel: "text-embedding-3-small" as const,
  embeddingDim:   1536,

  // Chunking
  chunkSize:    parseInt(process.env.CHUNK_SIZE    ?? "512"),
  chunkOverlap: parseInt(process.env.CHUNK_OVERLAP ?? "64"),

  // Retrieval
  searchTopK: parseInt(process.env.SEARCH_TOP_K ?? "6"),

  // LanceDB table name
  tableName: "chunks",

  // Text file extensions handled natively (no ML parser needed)
  supportedExtensions: [
    "txt", "md", "markdown",  // plain text
    "pdf",                     // text-based PDFs
    "docx",                    // Word documents
    "html", "htm",             // web pages
    "csv",                     // spreadsheets as text
    "xlsx", "xls",             // Excel (converted to CSV text)
    "json",                    // structured data
    "yaml", "yml",             // config files
    "ts", "js", "py", "java",  // source code files
    "xml",
  ],
};
