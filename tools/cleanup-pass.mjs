// Post-conversion cleanup: collapse redundant `require(X) || (require(X))`
// and drop now-unused specifiers from generated builtin require lines.
import fs from "fs";
import path from "path";

const ROOT = process.argv[2];
const SKIP = new Set(["node_modules", ".git", "session", "temp", "data", "logs"]);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!SKIP.has(e.name)) walk(full, out);
    } else if (e.isFile() && (e.name.endsWith(".js") || e.name.endsWith(".js.disabled"))) {
      out.push(full);
    }
  }
  return out;
}

const report = { filesChanged: 0, collapsed: [], removed: [] };

for (const file of walk(ROOT)) {
  const rel = path.relative(ROOT, file);
  let src = fs.readFileSync(file, "utf8");
  const before = src;

  // 1) `= require(X) || (require(X))` → `= require(X)`
  src = src.replace(/=\s*require\(([^()]+)\)\s*\|\|\s*\(require\(\1\)\)/g, (m, inner) => {
    report.collapsed.push(`${rel}: ${inner}`);
    return `= require(${inner})`;
  });

  // 2) drop unused specifiers from `const { ... } = require("url"|"module"|"path");`
  const lines = src.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^const \{ ([^}]+) \} = require\("(url|module|path)"\);$/);
    if (!m) continue;
    const names = m[1].split(",").map((s) => s.trim()).filter(Boolean);
    const keep = names.filter((n) => {
      const count = (src.match(new RegExp("\\b" + n.replace(/[$]/g, "\\$") + "\\b", "g")) || []).length;
      return count > 1;
    });
    if (keep.length === names.length) continue;
    report.removed.push(`${rel}: ${m[2]} → [${keep.join(", ")}]`);
    lines[i] = keep.length ? `const { ${keep.join(", ")} } = require("${m[2]}");` : null;
  }
  src = lines.filter((l) => l !== null).join("\n");

  if (src !== before) {
    fs.writeFileSync(file, src);
    report.filesChanged++;
  }
}

console.log("files changed:", report.filesChanged);
console.log("collapsed redundant logicals:", report.collapsed.length);
for (const c of report.collapsed) console.log("  - " + c);
console.log("import lines adjusted:", report.removed.length);
for (const r of report.removed) console.log("  - " + r);
