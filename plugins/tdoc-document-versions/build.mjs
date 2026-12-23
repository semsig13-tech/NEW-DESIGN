#!/usr/bin/env node
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const contentRoot = path.resolve(process.argv[2] || "quartz/content")
const staticRoot = path.resolve(process.argv[3] || "quartz/static")
const basePath = (process.argv[4] || process.env.TDOC_BASE_PATH || "/").replace(/\/*$/, "/")
const pluginDir = path.dirname(fileURLToPath(import.meta.url))

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name)
    return entry.isDirectory() ? walk(full) : entry.isFile() && entry.name.endsWith(".md") ? [full] : []
  })
}

function readField(frontmatter, name) {
  const match = frontmatter.split(/\r?\n/).find((line) => line.startsWith(name + ":"))
  if (!match) return ""
  return match.slice(name.length + 1).trim().replace(/^["'](.*)["']$/, "$1")
}

function writeField(frontmatter, name, value) {
  const lines = frontmatter.split(/\r?\n/)
  const index = lines.findIndex((line) => line.startsWith(name + ":"))
  const line = name + ': "' + value + '"'
  if (index >= 0) lines[index] = line
  else lines.push(line)
  return lines.join("\n")
}

function versionCompare(a, b) {
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" })
}

function pageUrl(file) {
  const relative = path.relative(contentRoot, file).split(path.sep).join("/")
  const isIndex = relative === "index.md" || relative.endsWith("/index.md")
  const slug = relative.replace(/\.md$/i, "").replace(/(^|\/)index$/i, "")
  return isIndex ? basePath + slug.replace(/\/+$/g, "") + "/" : basePath + slug + ".html"
}

function escapeAttribute(value) {
  return String(value).replace(/&/g, "&amp;").replace(/'/g, "&#39;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}

const records = []
for (const file of walk(contentRoot)) {
  const source = fs.readFileSync(file, "utf8")
  const fm = source.match(/^---\s*\n([\s\S]*?)\n---\s*\n?/)
  if (!fm) continue

  const id = readField(fm[1], "tdoc-id")
  const fwVersion = readField(fm[1], "FW version")
  const docVersion = readField(fm[1], "tdoc-version")
  const version = fwVersion || docVersion
  if (!id || !version) continue

  records.push({
    file,
    source,
    frontmatter: fm[1],
    frontmatterBlock: fm[0],
    id,
    version,
    kind: fwVersion ? "fw" : "document",
    status: readField(fm[1], "tdoc-version-status").toLowerCase(),
    date: readField(fm[1], "tdoc-version-date"),
    url: pageUrl(file),
  })
}

const groups = new Map()
for (const record of records) {
  const key = record.id + "::" + record.kind
  if (!groups.has(key)) groups.set(key, [])
  groups.get(key).push(record)
}

let processed = 0
const archivedSlugs = []
for (const group of groups.values()) {
  if (group.length < 2) continue

  if (group.some((record) => record.version.includes(","))) {
    throw new Error("Each versioned document must have one scalar version value: " + group.map((record) => record.file).join(", "))
  }

  const explicitCurrent = group.filter((record) => record.status === "current")
  if (explicitCurrent.length > 1) {
    throw new Error("More than one current revision for tdoc-id " + group[0].id)
  }
  const current = explicitCurrent[0] || [...group].sort((a, b) => versionCompare(b.version, a.version))[0]

  const versions = group
    .map((record) => ({
      version: record.version,
      url: record.url,
      current: record.file === current.file,
      date: record.date,
      label: record.kind === "fw"
        ? "FW " + record.version + (record.file === current.file ? " · текущая" : " · архивная")
        : record.version + (record.file === current.file ? " · текущая" : " · архивная") + (record.date ? " · " + record.date : ""),
    }))
    .sort((a, b) => Number(b.current) - Number(a.current) || versionCompare(b.version, a.version))

  for (const record of group) {
    if (record.file !== current.file) {
      archivedSlugs.push(path.relative(contentRoot, record.file).split(path.sep).join("/").slice(0, -3))
    }
    let frontmatter = record.frontmatter
    frontmatter = writeField(frontmatter, "tdoc-version-status", record.file === current.file ? "current" : "archived")
    const updatedBlock = record.frontmatterBlock.replace(record.frontmatter, frontmatter)
    const body = record.source.slice(record.frontmatterBlock.length)
    const marker = '<div class="tdoc-document-version-source" data-version-kind="' + record.kind +
      '" data-versions=\'' + escapeAttribute(JSON.stringify(versions)) + '\' hidden></div>\n' +
      '<script src="' + basePath + 'static/tdoc-document-versions.js"></script>\n\n'
    const cleanBody = body.replace(/<div class="tdoc-document-version-source"[\s\S]*?<\/div>\s*/i, "")
      .replace(/<script src="[^"]*\/static\/tdoc-document-versions\.js"><\/script>\s*/i, "")
    fs.writeFileSync(record.file, updatedBlock + marker + cleanBody)
    processed++
  }
}

// Build the archive index from each document's own frontmatter status.
// This also covers archived documents that are not part of a version selector.
archivedSlugs.length = 0
for (const file of walk(contentRoot)) {
  const source = fs.readFileSync(file, "utf8")
  const fm = source.match(/^---\\s*\\n([\\s\\S]*?)\\n---\\s*\\n?/)
  if (!fm || readField(fm[1], "tdoc-version-status").toLowerCase() !== "archived") continue
  archivedSlugs.push(path.relative(contentRoot, file).split(path.sep).join("/").slice(0, -3))
}

const libraryIndex = path.join(contentRoot, "library", "index.md")
if (fs.existsSync(libraryIndex)) {
  const source = fs.readFileSync(libraryIndex, "utf8")
  const encoded = escapeAttribute(JSON.stringify(archivedSlugs))
  const updated = source.replace(/data-archived-slugs=(["'])[^"']*["']/i, "data-archived-slugs='" + encoded + "'")
  if (updated !== source) fs.writeFileSync(libraryIndex, updated)
}

fs.mkdirSync(staticRoot, { recursive: true })
fs.copyFileSync(path.join(pluginDir, "runtime.js"), path.join(staticRoot, "tdoc-document-versions.js"))
console.log("[tdoc-document-versions] Processed " + processed + " documents in " + [...groups.values()].filter((group) => group.length > 1).length + " version groups; excluded " + archivedSlugs.length + " archived revisions from the library tree.")
