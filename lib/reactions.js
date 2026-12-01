// Powered by Mr Frank
import { fileURLToPath } from "url";
import { dirname } from "path";
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
import fs from "fs";
import { dataFile } from "./paths.js";
import lightweightStore from "./lightweight_store.js";
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const flag = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL || !!process.env.DATABASE_URL;
const dataFileResult = dataFile("userGroupData.json");
async function loadCommandReactState() {
  try {
    if (flag) {
      const getSettingResult = await lightweightStore.getSetting("global", "userGroupData");
      return getSettingResult?.autoReaction || false;
    } else if (fs.existsSync(dataFileResult)) {
      const parsed = JSON.parse(fs.readFileSync(dataFileResult, "utf-8").toString());
      return parsed.autoReaction || false;
    }
  } catch {}
  return false;
}
let flag2 = false;
loadCommandReactState().then((arg) => {
  flag2 = arg;
});
async function addCommandReaction(sock, key) {
  if (!flag2) {
    return;
  }
  if (!key?.key?.id) {
    return;
  }
  await sock.sendMessage(key.key.remoteJid, {
    react: {
      text: "⏳",
      key: key.key,
    },
  });
}
async function setCommandReactState(arg) {
  flag2 = arg;
  try {
    if (flag) {
      const options = (await lightweightStore.getSetting("global", "userGroupData")) || {};
      options.autoReaction = arg;
      await lightweightStore.saveSetting("global", "userGroupData", options);
    } else {
      let options = {};
      if (fs.existsSync(dataFileResult)) {
        options = JSON.parse(fs.readFileSync(dataFileResult, "utf-8").toString());
      }
      options.autoReaction = arg;
      fs.writeFileSync(dataFileResult, JSON.stringify(options, null, 2));
    }
  } catch (err) {
    console.error("Error saving command react state:", err);
  }
}
export { addCommandReaction, setCommandReactState, loadCommandReactState };
