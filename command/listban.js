// Powered by Mr Frank
const fs = require("fs");
const lightweightStore = require("../utils/lightweight_store.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const useDatabase = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL;
const text = "./data/banned.json";
async function loadData() {
  if (useDatabase) {
    const setting = await lightweightStore.getSetting("global", "banned");
    return setting || [];
  } else {
    if (fs.existsSync(text)) {
      return JSON.parse(fs.readFileSync(text, "utf-8"));
    }
    return [];
  }
}
module.exports = {
  command: "listban",
  aliases: ["banlist", "bannedusers"],
  category: "owner",
  description: "List all banned users",
  usage: ".listban",
  strictOwnerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const senderIsOwnerOrSudo = msg.key.fromMe || extra.senderIsOwnerOrSudo;
    if (!senderIsOwnerOrSudo) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "_❗ This Command Can Only Be Used By My Owner!_",
        },
        sendOptions,
      );
      return;
    }
    try {
      const value = await loadData();
      const items = [...new Set(value)];
      if (items.length === 0) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "✅ No banned users found.",
          },
          sendOptions,
        );
        return;
      }
      let text2 = "`⛔ Banned Users:`\n\n";
      items.forEach((senderId, entry2) => {
        text2 += entry2 + 1 + ". " + senderId.replace("@s.whatsapp.net", "") + "\n";
      });
      const options = {
        image: {
          url: "https://files.catbox.moe/18il7k.jpg",
        },
        caption: text2,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options, sendOptions);
    } catch (err) {
      console.error(err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Error: " + err.message,
        },
        sendOptions,
      );
    }
  },
};
