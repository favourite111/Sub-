// Powered by Mr Frank
const fs = require("fs");
const lightweightStore = require("./lightweight_store.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const useDatabase = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL || !!process.env.DATABASE_URL;
const text = "./data/banned.json";
async function isBanned(search) {
  try {
    if (useDatabase) {
      const setting = await lightweightStore.getSetting("global", "banned");
      return (setting || []).includes(search);
    } else {
      if (!fs.existsSync(text)) {
        return false;
      }
      const parsed = JSON.parse(fs.readFileSync(text, "utf8"));
      return parsed.includes(search);
    }
  } catch (err) {
    console.error("Error checking banned status:", err);
    return false;
  }
}
module.exports.isBanned = isBanned;
