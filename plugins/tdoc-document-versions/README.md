# TDOC Document Versions

Standalone build-time/runtime module for versioned Quartz documents.

## Frontmatter contract

Each revision is a separate Markdown document. Revisions in one family share `tdoc-id` and use exactly one scalar version field:

- `FW version: "78"` for firmware-specific editions; or
- `tdoc-version: "2.4"` for document revisions.

Optional fields:

- `tdoc-version-status: current | archived` — if omitted, the highest version is treated as current.
- `tdoc-version-date: "2026-12-21"` — shown in the selector for document revisions.

Example:

```yaml
tdoc-id: CM15-FW-GUIDE
FW version: "78"
```

All files with the same `tdoc-id` and version kind form one selector. The build script marks the current revision and emits a selector that navigates to the selected document. Archived revisions remain published but are omitted from the explorer by the TDOC custom-explorer integration.

## Integration

```sh
node build.mjs quartz/content quartz/static
```

Copy `runtime.js` to `quartz/static/tdoc-document-versions.js`. The build script injects the required metadata marker and runtime script tag into each versioned page.

The module has no Quartz runtime dependency and can be moved to a separate repository or wrapped as an external Quartz plugin.
