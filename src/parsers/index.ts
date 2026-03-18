import fs from "fs";
import path from "path";

// ── Main router ───────────────────────────────────────────────────────────

export async function parseFile(filePath: string): Promise<string> {
  const ext = path.extname(filePath).slice(1).toLowerCase();
  const buffer = fs.readFileSync(filePath);

  switch (ext) {
    // ── Plain text formats ───────────────────────────────────────────
    case "txt":
    case "md":
    case "markdown":
    case "yaml":
    case "yml":
    case "xml":
    case "ts":
    case "js":
    case "py":
    case "java":
    case "sh":
    case "sql":
      return buffer.toString("utf-8");

    // ── JSON — pretty-print so it chunks as readable text ────────────
    case "json":
      try {
        const parsed = JSON.parse(buffer.toString("utf-8"));
        return JSON.stringify(parsed, null, 2);
      } catch {
        return buffer.toString("utf-8");
      }

    // ── HTML — strip tags, keep text ────────────────────────────────
    case "html":
    case "htm": {
      const { load } = await import("cheerio");
      const $ = load(buffer.toString("utf-8"));
      $("script, style, nav, footer, head, noscript").remove();
      // Preserve heading structure
      $("h1,h2,h3,h4,h5,h6").each((_, el) => {
        const tag = el.tagName.toUpperCase();
        $(el).prepend(`\n## ${tag}: `);
      });
      return $("body").text().replace(/\n{3,}/g, "\n\n").trim();
    }

    // ── PDF — text extraction (text-based PDFs only) ─────────────────
    case "pdf": {
      const pdfParse = (await import("pdf-parse")).default;
      const data = await pdfParse(buffer);
      return data.text;
    }

    // ── DOCX — Word documents ────────────────────────────────────────
    case "docx": {
      const mammoth = await import("mammoth");
      const { value } = await mammoth.extractRawText({ buffer });
      return value;
    }

    // ── CSV — kept as-is (text-readable) ────────────────────────────
    case "csv":
      return buffer.toString("utf-8");

    // ── Excel — convert each sheet to CSV text ───────────────────────
    case "xlsx":
    case "xls": {
      const XLSX = await import("xlsx");
      const wb = XLSX.read(buffer, { type: "buffer" });
      return wb.SheetNames.map((name) => {
        const csv = XLSX.utils.sheet_to_csv(wb.Sheets[name]);
        return `=== Sheet: ${name} ===\n${csv}`;
      }).join("\n\n");
    }

    // ── Fallback: try UTF-8 text ─────────────────────────────────────
    default:
      try {
        const text = buffer.toString("utf-8");
        if (/\uFFFD/.test(text)) throw new Error("binary");
        return text;
      } catch {
        throw new Error(`Unsupported or binary file: ${path.basename(filePath)}`);
      }
  }
}
