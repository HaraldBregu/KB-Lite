import chokidar from "chokidar";
import path from "path";
import { ingestFolder, removeFile } from "./pipeline/ingest";
import { isUnchanged } from "./store/cache";
import { config } from "./config";

export function startWatcher(folderPath: string = config.kbPath): void {
  const exts = config.supportedExtensions.map((e) => `.${e}`);

  console.log(`\n👁  Watching: ${folderPath}`);

  const watcher = chokidar.watch(folderPath, {
    persistent: true,
    ignoreInitial: true,           // don't reprocess on startup (use npm run ingest)
    ignored: /(^|[\/\\])\../,
    awaitWriteFinish: { stabilityThreshold: 800, pollInterval: 100 },
  });

  const handle = async (filePath: string, event: string) => {
    const ext = path.extname(filePath).toLowerCase();
    if (!exts.includes(ext)) return;

    if (event === "unlink") {
      console.log(`\n🗑  Deleted: ${path.basename(filePath)}`);
      await removeFile(filePath).catch(console.error);
      return;
    }

    if (isUnchanged(filePath)) return; // content hasn't changed

    console.log(`\n📄 ${event === "add" ? "New" : "Changed"}: ${path.basename(filePath)}`);
    // Re-ingest just the single changed file by pointing at its parent dir
    // (ingestFolder will skip unchanged siblings due to hash check)
    await ingestFolder(path.dirname(filePath)).catch(console.error);
  };

  watcher
    .on("add",    (p) => handle(p, "add"))
    .on("change", (p) => handle(p, "change"))
    .on("unlink", (p) => handle(p, "unlink"))
    .on("error",  (err) => console.error("[Watcher]", err));

  process.on("SIGINT", () => { watcher.close(); process.exit(0); });
}
