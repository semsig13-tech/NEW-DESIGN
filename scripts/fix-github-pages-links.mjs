import fs from "node:fs"
import path from "node:path"

const publicDir = path.resolve("quartz/public")
const basePath = "/NEW-DESIGN/"

if (!fs.existsSync(publicDir)) {
  throw new Error(\`Quartz output directory not found: \${publicDir}\`)
}

let scanned = 0
let rewritten = 0
let unresolved = 0

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      walk(fullPath)
      continue
    }
    if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".html")) continue

    scanned++
    const html = fs.readFileSync(fullPath, "utf8")
    const updated = html.replace(/<a\b[^>]*>/gi, (tag) => {
      const slugMatch = tag.match(/\bdata-slug=(["'])(.*?)\1/i)
      if (!slugMatch) return tag

      const slug = slugMatch[2].replace(/^\/+|\/+$/g, "")
      if (!slug || slug.startsWith("http:") || slug.startsWith("https:")) return tag

      const standalone = path.join(publicDir, \`\${slug}.html\`)
      const folderIndex = path.join(publicDir, slug, "index.html")
      let target

      if (fs.existsSync(standalone)) {
        target = \`\${basePath}\${slug}.html\`
      } else if (fs.existsSync(folderIndex)) {
        target = \`\${basePath}\${slug}/\`
      } else {
        unresolved++
        console.warn(\`[pages-links] No emitted page for data-slug="\${slug}"\`)
        return tag
      }

      const hrefPattern = /\bhref=(["'])(.*?)\1/i
      if (!hrefPattern.test(tag)) return tag

      const nextTag = tag.replace(hrefPattern, (_match, quote) => \`href=\${quote}\${target}\${quote}\`)
      if (nextTag !== tag) rewritten++
      return nextTag
    })

    if (updated !== html) fs.writeFileSync(fullPath, updated)
  }
}

walk(publicDir)
console.log(\`[pages-links] Scanned \${scanned} HTML files; corrected \${rewritten} internal links; unresolved slugs: \${unresolved}.\`)
