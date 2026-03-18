import readline from "readline";
import path from "path";
import { askStreaming } from "./index.js";
import { getStats } from "../store/cache.js";
import { getVectorCount } from "../store/lancedb.js";

// ── Terminal colours ──────────────────────────────────────────────────────

const C = {
  reset:  "\x1b[0m",
  bold:   "\x1b[1m",
  dim:    "\x1b[2m",
  cyan:   "\x1b[36m",
  green:  "\x1b[32m",
  yellow: "\x1b[33m",
  gray:   "\x1b[90m",
  blue:   "\x1b[34m",
};

// ── Banner ────────────────────────────────────────────────────────────────

async function printBanner() {
  console.clear();
  console.log(`${C.bold}${C.cyan}
  ╔══════════════════════════════════════════╗
  ║   KB Lite  ·  OpenAI + LanceDB            ║
  ╚══════════════════════════════════════════╝${C.reset}
`);

  try {
    const stats = getStats();
    const vectors = await getVectorCount();
    console.log(`  ${C.dim}Knowledge base:${C.reset}`);
    console.log(`  ${C.cyan}Files   ${C.reset}${stats.totalFiles}`);
    console.log(`  ${C.cyan}Chunks  ${C.reset}${stats.totalChunks} (${vectors} vectors in LanceDB)`);
    console.log(`  ${C.cyan}Size    ${C.reset}${stats.totalSizeMb} MB`);
    if (Object.keys(stats.byType).length > 0) {
      const types = Object.entries(stats.byType)
        .map(([t, n]) => `${t}(${n})`)
        .join("  ");
      console.log(`  ${C.cyan}Types   ${C.reset}${types}`);
    }
  } catch {
    console.log(`  ${C.yellow}Run 'npm run ingest' first to populate the knowledge base.${C.reset}`);
  }

  console.log(`
  ${C.dim}Commands: /stats  /clear  /exit${C.reset}
`);
}

// ── REPL ──────────────────────────────────────────────────────────────────

async function main() {
  await printBanner();

  const rl = readline.createInterface({
    input:  process.stdin,
    output: process.stdout,
    prompt: `${C.bold}${C.cyan}You › ${C.reset}`,
  });

  rl.prompt();

  rl.on("line", async (line) => {
    const query = line.trim();
    if (!query) { rl.prompt(); return; }

    // Built-in commands
    if (query === "/exit" || query === "/quit") {
      console.log(`\n${C.dim}Goodbye!${C.reset}\n`);
      process.exit(0);
    }
    if (query === "/clear") { await printBanner(); rl.prompt(); return; }
    if (query === "/stats") {
      const stats = getStats();
      const vectors = await getVectorCount().catch(() => 0);
      console.log(`\n${C.bold}Stats${C.reset}`);
      console.log(`  Files   : ${stats.totalFiles}`);
      console.log(`  Chunks  : ${stats.totalChunks} (${vectors} vectors)`);
      console.log(`  Size    : ${stats.totalSizeMb} MB`);
      console.log(`  Types   : ${JSON.stringify(stats.byType)}\n`);
      rl.prompt();
      return;
    }

    // Agent query
    console.log();
    const t0 = Date.now();
    let searchCount = 0;

    try {
      const { sources } = await askStreaming(
        query,
        (token) => process.stdout.write(token),
        (q, n) => {
          searchCount = n;
          process.stdout.write(
            `\n${C.gray}[search ${n}] ${q}${C.reset}\n\n`
          );
        }
      );

      const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
      console.log("\n");

      if (sources.length > 0) {
        console.log(`${C.dim}Sources:`);
        sources.forEach((s) => console.log(`  · ${path.basename(s)}`));
        console.log(C.reset);
      }

      console.log(
        `${C.gray}${elapsed}s · ${searchCount} search${searchCount !== 1 ? "es" : ""}${C.reset}\n`
      );
    } catch (err: any) {
      console.error(`\n${C.yellow}Error: ${err.message}${C.reset}\n`);
    }

    rl.prompt();
  });

  rl.on("close", () => process.exit(0));
}

main();
