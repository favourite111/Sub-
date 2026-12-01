// Powered by Mr Frank
const lightweightStore = require("../utils/lightweight_store.js");
const fs = require("fs");
const { dataFile } = require("../utils/paths.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const useDatabase = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL;
const dataFileResult = dataFile("sticker_commands.json");
async function loadData() {
  if (useDatabase) {
    const setting = await lightweightStore.getSetting("global", "stickerCommands");
    return setting || {};
  } else {
    try {
      if (!fs.existsSync(dataFileResult)) {
        return {};
      }
      return JSON.parse(fs.readFileSync(dataFileResult, "utf8"));
    } catch {
      return {};
    }
  }
}
module.exports = {
  command: "listcmd",
  aliases: ["cmdlist"],
  category: "owner",
  description: "List all sticker commands",
  usage: ".listcmd",
  async handler(sock, quoted, args, extra) {
    const { chatId } = extra;
    const value = await loadData();
    const entries = Object.entries(value);
    if (entries.length === 0) {
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "✳️ No sticker commands found",
        },
        sendOptions,
      );
    }
    const joined = entries
      .map(
        ([key, value], item) =>
          item + 1 + ". " + (value.locked ? "*(blocked)* " + key : key) + " : " + value.text,
      )
      .join("\n");
    const filtered = entries
      .map(([, value]) => value.mentionedJid)
      .flat()
      .filter(Boolean);
    const content = {
      text:
        "*CUSTOM STICKER COMMANDS*\n\n▢ *Info:* Custom commands set via .setcmd\n\n──────────────────\n" +
        joined,
      mentions: filtered,
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(chatId, content, sendOptions);
  },
};
