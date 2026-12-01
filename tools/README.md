# tools/ — ESM → CJS conversion helpers

These scripts were used to convert this project from ESM to CommonJS.
They can be reused to convert future ESM plugins (e.g. from upstream releases).

## Setup (one-time)

    npm install --no-save @babel/parser @babel/traverse

## Convert a file or folder

    node tools/convert-esm-to-cjs.mjs ./command
    node tools/cleanup-pass.mjs ./command

The converter is AST-based (Babel) and makes surgical text edits — it does NOT
reformat your code. It handles: import/export syntax, import.meta.url boilerplate,
createRequire, dynamic `await import()` → `require()`.

Known special cases (already handled for the core files):
- `@whiskeysockets/baileys` and `chalk` are ESM-only; the converter emits
  `require("pkg").default` patterns which work on Node >= 20.19 (require(esm)).
- `file-type` is pinned to v16 (CJS). The converter does NOT rewrite its API name.
