# TDOC Document Versions

Portable build-time/runtime plugin for versioned Quartz documentation. It is self-contained, has no third-party dependencies, and can be moved to its own GitHub repository or published as an npm package.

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

All files with the same `tdoc-id` and version kind form one selector. Each file represents one version; do not put several comma-separated versions in one file. The build script marks the current revision, adds a selector that navigates to the selected document, and copies the runtime script into the site's static directory.

Each Markdown document controls its own visibility through `tdoc-version-status`. Documents marked `archived` are removed from the explorer's document index before the tree is built; folder names and folder locations do not determine visibility. Archived revisions remain published and directly reachable through the version selector, including when opened directly by URL.

## Run

```sh
node build.mjs quartz/content quartz/static /NEW-DESIGN/
```

Arguments:

1. Markdown content root.
2. Quartz static output directory.
3. Public site base path, including surrounding slashes. The default is `/`; the TDOC prototype uses `/NEW-DESIGN/`.

## External integration

The module does not depend on Quartz internals. To move it to a separate repository, preserve `build.mjs`, `runtime.js`, `package.json`, and this README. In a Quartz workflow, check out the plugin repository and run the CLI against the assembled content directory before `npx quartz build`. The same CLI can be published to npm and invoked with `npx`.
