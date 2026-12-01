// Powered by Mr Frank
const fs = require("fs");
const path = require("path");
const dirPath = path.join(process.cwd(), "logs");
if (!fs.existsSync(dirPath)) {
  fs.mkdirSync(dirPath, {
    recursive: true,
  });
}
const filePath = path.join(dirPath, "error.log");
const count = 1048576;
const count2 = 3;
function fileHelper() {
  try {
    if (!fs.existsSync(filePath)) {
      return;
    }
    const stats = fs.statSync(filePath);
    if (stats.size < count) {
      return;
    }
    for (let extension = count2 - 1; extension >= 1; extension--) {
      const filePath = filePath + "." + extension;
      const value = filePath + "." + (extension + 1);
      if (fs.existsSync(filePath)) {
        fs.renameSync(filePath, value);
      }
    }
    fs.renameSync(filePath, filePath + ".1");
  } catch (err) {
    console.error("Log rotation failed:", err.message);
  }
}
function writeErrorLog(data) {
  try {
    fileHelper();
    fs.appendFileSync(filePath, JSON.stringify(data) + "\n");
  } catch (err) {
    console.error("Failed to write error log:", err.message);
  }
}
module.exports.writeErrorLog = writeErrorLog;
