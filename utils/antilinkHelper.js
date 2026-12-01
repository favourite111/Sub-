// Powered by Mr Frank
const fs = require("fs");
const { dataFile } = require("./paths.js");
const lightweightStore = require("./lightweight_store.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const useDatabase = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL || !!process.env.DATABASE_URL;
const dataFileResult = dataFile("antilinkSettings.json");
async function loadAntilinkSettings() {
  if (useDatabase) {
    const setting = await lightweightStore.getSetting("global", "antilinkSettings");
    return setting || {};
  } else {
    if (fs.existsSync(dataFileResult)) {
      const fileContents = fs.readFileSync(dataFileResult);
      return JSON.parse(String(fileContents));
    }
    return {};
  }
}
async function saveAntilinkSettings(data) {
  if (useDatabase) {
    await lightweightStore.saveSetting("global", "antilinkSettings", data);
  } else {
    fs.writeFileSync(dataFileResult, JSON.stringify(data, null, 2));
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
module.exports.setAntilinkSetting = setAntilinkSetting;
module.exports.getAntilinkSetting = getAntilinkSetting;
module.exports.loadAntilinkSettings = loadAntilinkSettings;
module.exports.saveAntilinkSettings = saveAntilinkSettings;
