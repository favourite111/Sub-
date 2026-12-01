// Powered by Mr Frank
const fs = require("fs");
const lightweightStore = require("../utils/lightweight_store.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const useDatabase = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL || !!process.env.DATABASE_URL;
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
async function ensureDataFile(data) {
  if (useDatabase) {
    await lightweightStore.saveSetting("global", "banned", data);
  } else {
    if (!fs.existsSync("./data")) {
      fs.mkdirSync("./data", {
        recursive: true,
      });
    }
    fs.writeFileSync(text, JSON.stringify(data, null, 2));
  }
}
module.exports = {
  command: "unban",
  aliases: ["pardon"],
  category: "admin",
  description: "Unban a user from using the bot",
  usage: ".unban [@user] or reply to message",
  ownerOnly: false,
  async handler(sock, msg, args, extra) {
    const { chatId, isGroup, channelInfo, senderIsOwnerOrSudo, isSenderAdmin, isBotAdmin } = extra;
    if (isGroup) {
      if (!isBotAdmin) {
        const content = {
          text: "Please make the bot an admin to use .unban",
          ...channelInfo,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        return;
      }
      if (!isSenderAdmin && !msg.key.fromMe && !senderIsOwnerOrSudo) {
        const content = {
          text: "Only group admins can use .unban",
          ...channelInfo,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        return;
      }
    } else if (!msg.key.fromMe && !senderIsOwnerOrSudo) {
      const content = {
        text: "Only owner/sudo can use .unban in private chat",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      return;
    }
    let targetJid;
    if (msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.length > 0) {
      targetJid = msg.message.extendedTextMessage.contextInfo.mentionedJid[0];
    } else if (msg.message?.extendedTextMessage?.contextInfo?.participant) {
      targetJid = msg.message.extendedTextMessage.contextInfo.participant;
    }
    if (!targetJid) {
      const content = {
        text: "Please mention the user or reply to their message to unban!",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      return;
    }
    try {
      const value = await loadData();
      const indexOfResult = value.indexOf(targetJid);
      if (indexOfResult > -1) {
        value.splice(indexOfResult, 1);
        await ensureDataFile(value);
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text:
              "✅ Successfully unbanned @" +
              targetJid.split("@")[0] +
              "!\n\nStorage: " +
              (useDatabase ? "Database" : "File System"),
            mentions: [targetJid],
            ...channelInfo,
          },
          sendOptions,
        );
      } else {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "@" + targetJid.split("@")[0] + " is not banned!",
            mentions: [targetJid],
            ...channelInfo,
          },
          sendOptions,
        );
      }
    } catch (err) {
      console.error("Error in unban command:", err);
      const content = {
        text: "Failed to unban user!",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
