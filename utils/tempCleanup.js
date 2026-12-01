// Powered by Mr Frank
const fs = require("fs");
const path = require("path");
function fileHelper() {
  const joinedPath = path.join(process.cwd(), "temp");
  if (!fs.existsSync(joinedPath)) {
    return;
  }
  fs.readdir(joinedPath, (arg, args) => {
    if (arg) {
      console.error("Error reading temp directory:", arg);
      return;
    }
    let count = 0;
    const now = Date.now();
    const count2 = 3600000;
    args.forEach((entry) => {
      const joinedPath2 = path.join(joinedPath, entry);
      fs.stat(joinedPath2, (arg2, mtimeMs) => {
        if (arg2) {
          return;
        }
        if (now - mtimeMs.mtimeMs > count2) {
          fs.unlink(joinedPath2, (arg3) => {
            if (!arg3) {
              count++;
              console.log("Cleaned temp file: " + entry);
            }
          });
        }
      });
    });
    if (count > 0) {
      console.log("Cleaned " + count + " temp files");
    }
  });
}
fileHelper();
setInterval(fileHelper, 3600000);
const options = {
  cleanupTempFiles: fileHelper,
};
module.exports = options;
