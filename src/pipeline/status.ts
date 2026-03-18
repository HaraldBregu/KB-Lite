import { getStats } from "../store/cache.js";
import { getVectorCount } from "../store/lancedb.js";

async function main() {
  const stats = getStats();
  const vectors = await getVectorCount().catch(() => 0);

  console.log("\n📊 Knowledge Base Status");
  console.log("─────────────────────────────");
  console.log(`  Files ingested : ${stats.totalFiles}`);
  console.log(`  Total chunks   : ${stats.totalChunks}`);
  console.log(`  Vectors stored : ${vectors}`);
  console.log(`  Total size     : ${stats.totalSizeMb} MB`);

  if (Object.keys(stats.byType).length > 0) {
    console.log("\n  By file type:");
    for (const [type, count] of Object.entries(stats.byType)) {
      console.log(`    ${type.padEnd(8)} ${count} file${count !== 1 ? "s" : ""}`);
    }
  }
  console.log();
}

main();
