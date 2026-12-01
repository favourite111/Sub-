// Powered by Mr Frank
const fs = require("fs");
const { dataFile } = require("../utils/paths.js");
const lightweightStore = require("../utils/lightweight_store.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const useDatabase = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL || !!process.env.DATABASE_URL;
const dataFileResult = dataFile("warnings.json");
async function loadData() {
  if (useDatabase) {
    const setting = await lightweightStore.getSetting("global", "warnings");
    return setting || {};
  } else {
    if (!fs.existsSync(dataFileResult)) {
      fs.writeFileSync(dataFileResult, JSON.stringify({}), "utf8");
    }
    const fileContents = fs.readFileSync(dataFileResult, "utf8");
    return JSON.parse(fileContents);
  }
}
module.exports = {
  command: "warnings",
  aliases: ["checkwarn", "warncount"],
  category: "group",
  description: "Check warning count of a user",
  usage: ".warnings [@user]",
  groupOnly: true,
  async handler(sock, message, args, extra) {
    const { chatId, channelInfo } = extra;
    const items = message.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
    if (items.length === 0) {
      const content = {
        text: "Please mention a user to check warnings.",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: message,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      return;
    }
    const item = items[0];
    const value = await loadData();
    const count = (value[chatId] && value[chatId][item]) || 0;
    const sendOptions = {
      quoted: message,
    };
    await sock.sendMessage(
      chatId,
      {
        text:
          "@" +
          item.split("@")[0] +
          " has " +
          count +
          " warning(s).\n\nStorage: " +
          (useDatabase ? "Database" : "File System"),
        mentions: [item],
        ...channelInfo,
      },
      sendOptions,
    );
  },
};
