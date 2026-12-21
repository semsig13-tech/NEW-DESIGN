import fs from "node:fs";
import path from "node:path";

const root = process.argv[2] || "quartz/content";
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : entry.isFile() && entry.name.endsWith(".md") ? [full] : [];
  });
}
let injected = 0;
for (const file of walk(root)) {
  const source = fs.readFileSync(file, "utf8");
  const frontmatter = source.match(/^---\s*\n([\s\S]*?)\n---\s*\n?/);
  if (!frontmatter) continue;
  const line = frontmatter[1].split(/\r?\n/).find((item) => /^FW version\s*:/.test(item));
  if (!line) continue;
  const raw = line.replace(/^FW version\s*:\s*/, "").trim().replace(/^["']|["']$/g, "");
  const values = raw.replace(/^\[|\]$/g, "").split(",").map((item) => item.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
  if (!values.length) continue;
  const marker = '<div class="tdoc-fw-version-source" data-fw-versions="' + values.join(",") + '" hidden></div>\n\n';
  const body = source.slice(frontmatter[0].length);
  if (body.includes("tdoc-fw-version-source")) continue;
  fs.writeFileSync(file, frontmatter[0] + marker + body);
  injected++;
}
console.log("Injected FW version metadata into " + injected + " Markdown files.");
