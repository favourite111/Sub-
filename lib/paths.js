// Powered by Mr Frank
const path = require("path");
const DATA_DIR = path.join(process.cwd(), "data");
const ASSETS_DIR = path.join(process.cwd(), "assets");
const TEMP_DIR = path.join(process.cwd(), "temp");
const SESSION_DIR = path.join(process.cwd(), "session");
const dataFile = (arg) => path.join(DATA_DIR, arg);
module.exports.DATA_DIR = DATA_DIR;
module.exports.ASSETS_DIR = ASSETS_DIR;
module.exports.TEMP_DIR = TEMP_DIR;
module.exports.SESSION_DIR = SESSION_DIR;
module.exports.dataFile = dataFile;
