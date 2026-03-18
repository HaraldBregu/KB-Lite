# KB Lite

Lightweight local RAG for text files. No Docker. No servers. No GPU needed.

## Stack

| Layer | Technology | Why |
|---|---|---|
| Parsing | Native TypeScript | Text files need no ML parser |
| Embeddings | OpenAI `text-embedding-3-small` API | ~$0.02/1M tokens — your whole KB costs cents |
| Vector store | **LanceDB** (embedded, in-process) | No server, stores to a local folder |
| File tracking | JSON file | No Postgres needed at this scale |
| Agent | OpenAI GPT-4o + tool use | Multi-hop search, citations, streaming |

## Supported file types

`txt` `md` `markdown` `pdf` `docx` `html` `htm` `csv` `xlsx` `xls`
`json` `yaml` `yml` `ts` `js` `py` `java` `xml` `sql` `sh`

## Setup

### 1. Install

```bash
npm install
cp .env.example .env
```

Edit `.env` — set `OPENAI_API_KEY` and `KB_PATH`.

### 2. Ingest your files

```bash
npm run ingest
# or point at a specific folder:
npm run ingest /path/to/your/files
```

On first run it will show you the estimated OpenAI cost before spending anything.
Re-runs are safe — unchanged files are automatically skipped via content hash.

### 3. Ask questions

```bash
npm run agent
```

### 4. Check status

```bash
npm run status
```

## Cost estimate

| KB size | Estimated one-time cost | Re-ingestion (unchanged files) |
|---|---|---|
| 100 MB | ~$0.10 | $0.00 (cached) |
| 500 MB | ~$0.50 | $0.00 (cached) |
| 1 GB   | ~$1.00 | $0.00 (cached) |

Embeddings are cached locally — you never pay twice for the same text.

## Project structure

```
kb-lite/
├── src/
│   ├── config.ts                  ← all settings
│   ├── watcher.ts                 ← auto-ingest on file changes
│   ├── parsers/index.ts           ← per-extension text extraction
│   ├── pipeline/
│   │   ├── chunk.ts               ← sentence-aware chunker
│   │   ├── embed.ts               ← OpenAI batch embeddings + disk cache
│   │   ├── ingest.ts              ← main ingestion script
│   │   └── status.ts              ← KB stats
│   ├── store/
│   │   ├── lancedb.ts             ← vector search (embedded LanceDB)
│   │   └── cache.ts               ← file tracking (JSON)
│   └── agent/
│       ├── retrieval.ts           ← hybrid vector + keyword search
│       ├── index.ts               ← OpenAI tool-use agent
│       └── cli.ts                 ← interactive terminal
├── .env.example
└── package.json
```

## Local storage layout

```
.kb-store/
├── cache.json          ← which files have been ingested (hash + chunk count)
├── embeddings.json     ← embedding cache (never re-embed the same text)
└── lancedb/            ← LanceDB vector store (plain folder, like SQLite)
    └── chunks.lance
```

All data lives in `.kb-store/`. Delete it to start fresh.

## Auto-watch (optional)

To automatically re-ingest files when they change, import and call the watcher:

```typescript
import { startWatcher } from "./src/watcher.js";
startWatcher("/path/to/kb");
```

## Upgrade path

When you outgrow this setup:

| Bottleneck | Upgrade |
|---|---|
| Embedding cost | Switch to local `bge-small-en-v1.5` via `@xenova/transformers` |
| Query quality | Add `bge-reranker` cross-encoder reranker |
| Scale (> 10GB) | Swap LanceDB for Qdrant (local Docker) |
| Many file types | Add Docling microservice for images/PDFs |




Good test questions to try once ingested:

"What's the parental leave policy?"
"How do I roll back a deployment in NovaDeploy?"
"What's the difference between IC3 and IC4?"
"What is NovaTech's NRR and how has it trended?"
"What's on the roadmap for NovaMonitor in Q4?"
"A deployment is stuck in Pending — what should I check?"
"What are the on-call compensation terms?"