// Powered by Mr Frank
const fs = require("fs");
const { dataFile } = require("./paths.js");
const lightweightStore = require("./lightweight_store.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const useDatabase = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL || !!process.env.DATABASE_URL;
const dataFileResult = dataFile("userGroupData.json");
async function loadCommandReactState() {
  try {
    if (useDatabase) {
      const setting = await lightweightStore.getSetting("global", "userGroupData");
      return setting?.autoReaction || false;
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
async function addCommandReaction(sock, msg) {
  if (!flag2) {
    return;
  }
  if (!msg?.key?.id) {
    return;
  }
  await sock.sendMessage(msg.key.remoteJid, {
    react: {
      text: "⏳",
      key: msg.key,
    },
  });
}
async function setCommandReactState(arg) {
  flag2 = arg;
  try {
    if (useDatabase) {
      const setting = (await lightweightStore.getSetting("global", "userGroupData")) || {};
      setting.autoReaction = arg;
      await lightweightStore.saveSetting("global", "userGroupData", setting);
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
module.exports.addCommandReaction = addCommandReaction;
module.exports.setCommandReactState = setCommandReactState;
module.exports.loadCommandReactState = loadCommandReactState;
