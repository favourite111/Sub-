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
const dataFileResult = dataFile("antilinkSettings.json");
async function loadAntilinkSettings() {
  if (flag) {
    const getSetting = await lightweightStore.getSetting("global", "antilinkSettings");
    return getSetting || {};
  } else {
    if (fs.existsSync(dataFileResult)) {
      const fileContents = fs.readFileSync(dataFileResult);
      return JSON.parse(String(fileContents));
    }
    return {};
  }
}
async function saveAntilinkSettings(arg) {
  if (flag) {
    await lightweightStore.saveSetting("global", "antilinkSettings", arg);
  } else {
    fs.writeFileSync(dataFileResult, JSON.stringify(arg, null, 2));
  }
}
async function setAntilinkSetting(arg, arg2) {
  const loadAntilinkSettingsResult = await loadAntilinkSettings();
  loadAntilinkSettingsResult[arg] = arg2;
  await saveAntilinkSettings(loadAntilinkSettingsResult);
}
async function getAntilinkSetting(arg) {
  const loadAntilinkSettingsResult = await loadAntilinkSettings();
  return loadAntilinkSettingsResult[arg] || "off";
}
export { setAntilinkSetting, getAntilinkSetting, loadAntilinkSettings, saveAntilinkSettings };
