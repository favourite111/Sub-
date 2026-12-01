// ESM → CJS codemod for SUBZERO-MD
// Surgical text edits guided by a real Babel AST parse (keeps original formatting).
import fs from "fs";
import path from "path";
import { parse } from "@babel/parser";
import _traverse from "@babel/traverse";
const traverse = _traverse.default ?? _traverse;

const ROOT = process.argv[2];
if (!ROOT) {
  console.error("usage: node convert-to-cjs.mjs <root>");
  process.exit(1);
}

const SKIP_DIRS = new Set(["node_modules", ".git", "session", "temp", "data", "logs"]);

// Node builtins: plain require() for every import form
const BUILTINS = new Set([
  "fs", "path", "os", "url", "util", "crypto", "zlib", "child_process", "readline",
  "http", "https", "stream", "events", "buffer", "process", "net", "tls", "dns",
  "assert", "querystring", "timers", "worker_threads", "perf_hooks", "v8", "vm", "module",
  "fs/promises", "stream/promises", "util/types",
]);

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(full, out);
    } else if (entry.isFile() && (entry.name.endsWith(".js") || entry.name.endsWith(".js.disabled"))) {
      out.push(full);
    }
  }
  return out;
}

function isImportCall(node) {
  return (
    node &&
    (node.type === "ImportExpression" ||
      (node.type === "CallExpression" && node.callee && node.callee.type === "Import"))
  );
}
function importArg(node) {
  return node.type === "ImportExpression" ? node.source : node.arguments[0];
}
function isImportMeta(node) {
  return node && node.type === "MemberExpression" && node.object && node.object.type === "MetaProperty";
}
function reqTextFor(arg, src) {
  if (!arg) return `require(/* dynamic */)`;
  if (arg.type === "StringLiteral") return `require(${JSON.stringify(arg.value)})`;
  // pathToFileURL(X).href  →  require(X)
  if (
    arg.type === "MemberExpression" &&
    arg.property && arg.property.name === "href" &&
    arg.object && arg.object.type === "CallExpression" &&
    arg.object.callee && arg.object.callee.name === "pathToFileURL" &&
    arg.object.arguments.length === 1
  ) {
    return `require(${src.slice(arg.object.arguments[0].start, arg.object.arguments[0].end)})`;
  }
  return `require(${src.slice(arg.start, arg.end)})`;
}
function delEdit(src, stmt) {
  let end = stmt.end;
  if (src[end] === "\n") end += 1; // swallow the trailing newline so no blank line remains
  return { start: stmt.start, end, text: "" };
}
function namedText(nms) {
  return nms
    .map((s) => {
      const imported = s.imported.name ?? s.imported.value;
      const local = s.local.name;
      return imported === local ? imported : `${imported}: ${local}`;
    })
    .join(", ");
}

const report = { converted: [], unchanged: [], notes: [], errors: [] };
const files = walk(ROOT);

for (const file of files) {
  const rel = path.relative(ROOT, file);
  const src = fs.readFileSync(file, "utf8");
  let ast;
  try {
    ast = parse(src, {
      sourceType: "module",
      plugins: ["dynamicImport", "importMeta", "topLevelAwait"],
      errorRecovery: false,
    });
  } catch (err) {
    report.errors.push(`${rel}: PARSE FAIL: ${err.message}`);
    continue;
  }

  const edits = [];
  const appended = [];
  const notes = [];

  traverse(ast, {
    ImportDeclaration(p) {
      const node = p.node;
      const spec = node.source.value;
      const defs = node.specifiers.filter((s) => s.type === "ImportDefaultSpecifier");
      const nss = node.specifiers.filter((s) => s.type === "ImportNamespaceSpecifier");
      const nms = node.specifiers.filter((s) => s.type === "ImportSpecifier");
      const lines = [];

      // named specifier imported as `default` behaves like a default import
      const defaultNamed = nms.filter((s) => (s.imported.name ?? s.imported.value) === "default");
      if (defaultNamed.length) {
        notes.push(`default-as-named in import from ${spec}`);
      }

      if (spec === "@whiskeysockets/baileys") {
        if (defs.length) lines.push(`const ${defs[0].local.name} = require("${spec}").default;`);
        const rest = nms.filter((s) => (s.imported.name ?? s.imported.value) !== "default");
        if (rest.length) lines.push(`const { ${namedText(rest)} } = require("${spec}");`);
        if (nss.length) lines.push(`const ${nss[0].local.name} = require("${spec}");`);
      } else if (BUILTINS.has(spec)) {
        if (nss.length) lines.push(`const ${nss[0].local.name} = require("${spec}");`);
        if (defs.length) lines.push(`const ${defs[0].local.name} = require("${spec}");`);
        if (nms.length) lines.push(`const { ${namedText(nms)} } = require("${spec}");`);
      } else if (spec === "chalk" && defs.length) {
        lines.push(`const ${defs[0].local.name} = require("chalk").default;`);
        const rest = nms.filter((s) => (s.imported.name ?? s.imported.value) !== "default");
        if (rest.length) lines.push(`const { ${namedText(rest)} } = require("chalk");`);
      } else if (spec === "awesome-phonenumber" && defs.length) {
        const d = defs[0].local.name;
        lines.push(`const ${d} = require("awesome-phonenumber").default ?? require("awesome-phonenumber");`);
        const rest = nms.filter((s) => (s.imported.name ?? s.imported.value) !== "default");
        if (rest.length) lines.push(`const { ${namedText(rest)} } = require("awesome-phonenumber");`);
      } else {
        if (nss.length) lines.push(`const ${nss[0].local.name} = require("${spec}");`);
        if (defs.length && nms.length) {
          lines.push(`const ${defs[0].local.name} = require("${spec}").default ?? require("${spec}");`);
          lines.push(`const { ${namedText(nms)} } = require("${spec}");`);
        } else if (defs.length) {
          lines.push(`const ${defs[0].local.name} = require("${spec}");`);
        } else if (nms.length) {
          lines.push(`const { ${namedText(nms)} } = require("${spec}");`);
        }
      }
      if (!lines.length) lines.push(`require("${spec}");`);
      edits.push({ start: node.start, end: node.end, text: lines.join("\n") });
    },

    ExportDefaultDeclaration(p) {
      const node = p.node;
      edits.push({ start: node.start, end: node.declaration.start, text: "module.exports = " });
    },

    ExportNamedDeclaration(p) {
      const node = p.node;
      if (node.source) {
        notes.push(`REEXPORT (export ... from) at offset ${node.start} — NOT converted`);
        return;
      }
      if (node.declaration) {
        edits.push({ start: node.start, end: node.declaration.start, text: "" });
        const decl = node.declaration;
        const names = [];
        if (decl.type === "VariableDeclaration") {
          for (const d of decl.declarations) {
            if (d.id.type === "Identifier") names.push(d.id.name);
            else notes.push(`destructured export at offset ${node.start} — check manually`);
          }
        } else if (decl.id) {
          names.push(decl.id.name);
        }
        for (const n of names) appended.push(`module.exports.${n} = ${n};`);
      } else if (node.specifiers && node.specifiers.length) {
        edits.push({ start: node.start, end: node.end, text: "" });
        for (const s of node.specifiers) {
          appended.push(`module.exports.${s.exported.name} = ${s.local.name};`);
        }
      }
    },

    MemberExpression(p) {
      const node = p.node;
      if (
        node.property && node.property.name === "default" &&
        node.object && node.object.type === "AwaitExpression" &&
        isImportCall(node.object.argument)
      ) {
        const arg = importArg(node.object.argument);
        edits.push({ start: node.start, end: node.end, text: reqTextFor(arg, src) });
        p.skip();
      }
    },

    AwaitExpression(p) {
      const node = p.node;
      if (isImportCall(node.argument)) {
        const arg = importArg(node.argument);
        edits.push({ start: node.start, end: node.end, text: reqTextFor(arg, src) });
        p.skip();
      }
    },

    VariableDeclarator(p) {
      const node = p.node;
      const init = node.init;

      // const { default: X } = await import("Y")  →  const X = require("Y");
      if (
        node.id.type === "ObjectPattern" &&
        node.id.properties.length === 1 &&
        node.id.properties[0].type === "ObjectProperty" &&
        (node.id.properties[0].key.name ?? node.id.properties[0].key.value) === "default" &&
        node.id.properties[0].value.type === "Identifier" &&
        init && init.type === "AwaitExpression" && isImportCall(init.argument)
      ) {
        const arg = importArg(init.argument);
        const localName = node.id.properties[0].value.name;
        edits.push({ start: node.start, end: node.end, text: `${localName} = ${reqTextFor(arg, src)}` });
        p.skip();
        return;
      }

      // const __filename = fileURLToPath(import.meta.url);   → delete (native __filename)
      if (
        init && init.type === "CallExpression" &&
        init.callee && init.callee.name === "fileURLToPath" &&
        init.arguments[0] && isImportMeta(init.arguments[0]) &&
        node.id.type === "Identifier" && node.id.name === "__filename"
      ) {
        const stmt = p.parentPath.node;
        if (stmt.declarations && stmt.declarations.length === 1) {
          edits.push(delEdit(src, stmt));
          p.skip();
        } else {
          notes.push(`multi-declarator __filename at offset ${node.start} — check manually`);
        }
        return;
      }

      // const __dirname = dirname(__filename);   → delete (native __dirname)
      if (
        init && init.type === "CallExpression" &&
        init.callee && init.callee.name === "dirname" &&
        init.arguments[0] && init.arguments[0].type === "Identifier" &&
        init.arguments[0].name === "__filename" &&
        node.id.type === "Identifier" && node.id.name === "__dirname"
      ) {
        const stmt = p.parentPath.node;
        if (stmt.declarations && stmt.declarations.length === 1) {
          edits.push(delEdit(src, stmt));
          p.skip();
        } else {
          notes.push(`multi-declarator __dirname at offset ${node.start} — check manually`);
        }
        return;
      }
    },

    CallExpression(p) {
      const node = p.node;
      // createRequire(import.meta.url)
      if (
        node.callee && node.callee.type === "Identifier" && node.callee.name === "createRequire" &&
        node.arguments[0] && isImportMeta(node.arguments[0])
      ) {
        const parent = p.parentPath;
        // const require = createRequire(import.meta.url);  → delete (native require)
        if (
          parent.node.type === "VariableDeclarator" &&
          parent.node.id.type === "Identifier" &&
          parent.node.id.name === "require"
        ) {
          const stmt = parent.parentPath.node;
          if (stmt.declarations && stmt.declarations.length === 1) {
            edits.push(delEdit(src, stmt));
            p.skip();
            return;
          }
          notes.push(`multi-declarator require at offset ${node.start} — check manually`);
        }
        // everything else: createRequire(import.meta.url) → require
        edits.push({ start: node.start, end: node.end, text: "require" });
      }
    },
  });

  if (!edits.length && !appended.length) {
    report.unchanged.push(rel);
    continue;
  }

  // overlap guard
  const sorted = [...edits].sort((a, b) => b.start - a.start);
  let prevStart = Infinity;
  let overlap = false;
  for (const e of sorted) {
    if (e.end > prevStart) overlap = true;
    prevStart = e.start;
  }
  if (overlap) {
    report.errors.push(`${rel}: OVERLAPPING EDITS — skipped file`);
    continue;
  }

  let out = src;
  for (const e of sorted) {
    out = out.slice(0, e.start) + e.text + out.slice(e.end);
  }
  if (appended.length) {
    out = out.trimEnd() + "\n" + appended.join("\n") + "\n";
  }

  fs.writeFileSync(file, out);
  report.converted.push(rel);
  if (notes.length) report.notes.push(`${rel}: ${notes.join(" | ")}`);
}

console.log(`📦 Converted: ${report.converted.length} files`);
console.log(`⏭️  Unchanged (no ESM syntax): ${report.unchanged.length} files`);
if (report.notes.length) {
  console.log(`\n📝 NOTES (${report.notes.length}):`);
  for (const n of report.notes) console.log("  - " + n);
}
if (report.errors.length) {
  console.log(`\n❌ ERRORS (${report.errors.length}):`);
  for (const e of report.errors) console.log("  - " + e);
}
fs.writeFileSync(
  path.join(path.dirname(new URL(import.meta.url).pathname), "conversion-report.json"),
  JSON.stringify(report, null, 2)
);
console.log("\nReport written to conversion-report.json");
