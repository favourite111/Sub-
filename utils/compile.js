// Powered by Mr Frank
const { exec } = require("child_process");
const { promisify } = require("util");
const fs = require("fs");
const path = require("path");
const promisifyResult = promisify(exec);
const joinedPath = path.join(process.cwd(), "utils");
const joinedPath2 = path.join(joinedPath, "bin");
const items = [
  {
    src: "dna.cpp",
    bin: "dna",
  },
  {
    src: "cipher.cpp",
    bin: "cipher",
  },
  {
    src: "rle.cpp",
    bin: "rle",
  },
  {
    src: "analyze.cpp",
    bin: "analyze",
  },
];
async function compileAll() {
  if (!fs.existsSync(joinedPath2)) {
    fs.mkdirSync(joinedPath2, {
      recursive: true,
    });
  }
  for (const { src, bin } of items) {
    const joinedPath3 = path.join(joinedPath, src);
    const joinedPath4 = path.join(joinedPath2, bin);
    if (!fs.existsSync(joinedPath3)) {
      console.warn("[compile] Source not found: " + joinedPath3);
      continue;
    }
    if (fs.existsSync(joinedPath4)) {
      const mtimeMs = fs.statSync(joinedPath3).mtimeMs;
      const mtimeMs2 = fs.statSync(joinedPath4).mtimeMs;
      if (mtimeMs2 >= mtimeMs) {
        console.log("[compile] " + bin + " up to date");
        continue;
      }
    }
    try {
      console.log("[compile] Compiling " + src + "...");
      await promisifyResult('g++ -O2 -std=c++17 -o "' + joinedPath4 + '" "' + joinedPath3 + '"', {
        timeout: 30000,
      });
      fs.chmodSync(joinedPath4, 493);
      console.log("[compile] ✓ " + bin + " compiled");
    } catch (err) {
      console.error("[compile] ✗ Failed to compile " + src + ": " + (err.stderr || err.message));
    }
  }
}
function getBin(arg) {
  return path.join(joinedPath2, arg);
}
module.exports.compileAll = compileAll;
module.exports.getBin = getBin;
