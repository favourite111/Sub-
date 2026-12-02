// utils/fileType.js
/**
 * Lazy, version-agnostic file-type loader.
 *
 * WHY THIS EXISTS
 * ---------------
 * file-type v17+ is ESM-only — its package.json `exports` field has no `require`
 * condition, so a top-level `require("file-type")` throws at LOAD time:
 *     ERR_PACKAGE_PATH_NOT_EXPORTED
 *     No "exports" main defined in .../node_modules/file-type/package.json
 * which kills every plugin that imports it (url.js, tourl.js, resize.js …).
 *
 * This wrapper defers loading to `import()` — which resolves BOTH the old CJS
 * build (v16, exports `fromBuffer`) and the new ESM build (v17+, exports
 * `fileTypeFromBuffer`) — and normalises the API name. Requiring THIS module
 * never throws, so plugins load cleanly no matter which file-type is installed.
 *
 * USAGE
 * -----
 *   const { fileTypeFromBuffer } = require("../utils/fileType.js");
 *   const result = await fileTypeFromBuffer(buffer);   // → { ext, mime }
 */

let _detect = null;

async function loadFileType() {
  if (_detect) return _detect;
  const ft = await import("file-type");
  // v17+ → fileTypeFromBuffer ; v16 → fromBuffer ; CJS-namespace fallback
  _detect =
    ft.fileTypeFromBuffer ||
    ft.fromBuffer ||
    (ft.default && (ft.default.fileTypeFromBuffer || ft.default.fromBuffer));
  if (!_detect) {
    throw new Error("file-type: no buffer-detection function found in this version");
  }
  return _detect;
}

/** Detect the file type of a Buffer → Promise<{ ext, mime }>. */
async function fileTypeFromBuffer(buffer) {
  const detect = await loadFileType();
  return detect(buffer);
}

module.exports = { fileTypeFromBuffer };
