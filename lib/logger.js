// Powered by Mr Frank
const fs = require("fs");
const path = require("path");
const joinedPath = path.join(process.cwd(), "logs");
if (!fs.existsSync(joinedPath)) {
  fs.mkdirSync(joinedPath, {
    recursive: true,
  });
}
const joinedPath2 = path.join(joinedPath, "error.log");
const count = 1048576;
const count2 = 3;
function fileHelper() {
  try {
    if (!fs.existsSync(joinedPath2)) {
      return;
    }
    const stats = fs.statSync(joinedPath2);
    if (stats.size < count) {
      return;
    }
    for (let extension = count2 - 1; extension >= 1; extension--) {
      const filePath = joinedPath2 + "." + extension;
      const value = joinedPath2 + "." + (extension + 1);
      if (fs.existsSync(filePath)) {
        fs.renameSync(filePath, value);
      }
    }
    fs.renameSync(joinedPath2, joinedPath2 + ".1");
  } catch (err) {
    console.error("Log rotation failed:", err.message);
  }
}
function writeErrorLog(arg) {
  try {
    fileHelper();
    fs.appendFileSync(joinedPath2, JSON.stringify(arg) + "\n");
  } catch (err) {
    console.error("Failed to write error log:", err.message);
  }
}
module.exports.writeErrorLog = writeErrorLog;
