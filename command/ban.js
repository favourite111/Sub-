// Powered by Mr Frank
const fs = require("fs");
const lightweightStore = require("../utils/lightweight_store.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const useDatabase = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL || !!process.env.DATABASE_URL;
const text = "./data/banned.json";
async function getBannedUsers() {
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
async function saveBannedUsers(data) {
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
async function isUserBanned(search) {
  const getBannedUsersResult = await getBannedUsers();
  return getBannedUsersResult.includes(search);
}
module.exports = {
  command: "ban",
  aliases: ["out", "banr"],
  category: "admin",
  description: "Ban a user from using the bot",
  usage: ".ban @user or reply to message",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    const isGroup = extra.isGroup;
    let targetJid;
    if (msg.message?.extendedTextMessage?.contextInfo?.mentionedJid?.length > 0) {
      targetJid = msg.message.extendedTextMessage.contextInfo.mentionedJid[0];
    } else if (msg.message?.extendedTextMessage?.contextInfo?.participant) {
      targetJid = msg.message.extendedTextMessage.contextInfo.participant;
    }
    if (!targetJid) {
      const content = {
        text: "❌ *Please mention a user or reply to their message*\n\nUsage: `.ban @user` or reply with `.ban`",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      return;
    }
    try {
      const botJid = sock.user.id.split(":")[0] + "@s.whatsapp.net";
      if (targetJid === botJid || targetJid === botJid.replace("@s.whatsapp.net", "@lid")) {
        const content = {
          text: "❌ *Cannot ban the bot account*",
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        return;
      }
    } catch (err) {}
    try {
      const getBannedUsersResult = await getBannedUsers();
      if (!getBannedUsersResult.includes(targetJid)) {
        getBannedUsersResult.push(targetJid);
        await saveBannedUsers(getBannedUsersResult);
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text:
              "🚫 *User Banned Successfully!*\n\n@" +
              targetJid.split("@")[0] +
              " has been banned from using the bot.\n\n" +
              ("*Storage:* " + (useDatabase ? "Database" : "File System")),
            mentions: [targetJid],
            ...options,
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
            text: "⚠️ *Already Banned*\n\n@" + targetJid.split("@")[0] + " is already banned!",
            mentions: [targetJid],
            ...options,
          },
          sendOptions,
        );
      }
    } catch (err) {
      console.error("Error in ban command:", err);
      const content = {
        text: "❌ *Failed to ban user!*\n\nPlease try again.",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
module.exports.getBannedUsers = getBannedUsers;
module.exports.saveBannedUsers = saveBannedUsers;
module.exports.isUserBanned = isUserBanned;
