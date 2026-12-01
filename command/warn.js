// Powered by Mr Frank
const fs = require("fs");
const path = require("path");
const lightweightStore = require("../utils/lightweight_store.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const useDatabase = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL || !!process.env.DATABASE_URL;
const dirPath = path.join(process.cwd(), "data");
const filePath = path.join(dirPath, "warnings.json");
function ensureDataFile() {
  if (!useDatabase) {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, {
        recursive: true,
      });
    }
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify({}), "utf8");
    }
  }
}
async function loadData() {
  if (useDatabase) {
    const setting = await lightweightStore.getSetting("global", "warnings");
    return setting || {};
  } else {
    try {
      return JSON.parse(fs.readFileSync(filePath, "utf8"));
    } catch (err) {
      return {};
    }
  }
}
async function saveData(data) {
  if (useDatabase) {
    await lightweightStore.saveSetting("global", "warnings", data);
  } else {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  }
}
module.exports = {
  command: "warn",
  aliases: ["warning"],
  category: "admin",
  description: "Warn a user (auto-kick after 3 warnings)",
  usage: ".warn [@user] or reply to message",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, message, args, extra) {
    const { chatId, senderId, channelInfo } = extra;
    try {
      ensureDataFile();
      let targetJid;
      const mentionedJid = message.message?.extendedTextMessage?.contextInfo?.mentionedJid;
      if (mentionedJid && mentionedJid.length > 0) {
        targetJid = mentionedJid[0];
      } else if (message.message?.extendedTextMessage?.contextInfo?.participant) {
        targetJid = message.message.extendedTextMessage.contextInfo.participant;
      }
      if (!targetJid) {
        const content = {
          text: "❌ Error: Please mention the user or reply to their message to warn!",
          ...channelInfo,
        };
        const sendOptions = {
          quoted: message,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 1000));
      try {
        const value = await loadData();
        if (!value[chatId]) {
          value[chatId] = {};
        }
        if (!value[chatId][targetJid]) {
          value[chatId][targetJid] = 0;
        }
        value[chatId][targetJid]++;
        await saveData(value);
        const number =
          "*『 WARNING ALERT 』*\n\n" +
          ("👤 *Warned User:* @" + targetJid.split("@")[0] + "\n") +
          ("⚠️ *Warning Count:* " + value[chatId][targetJid] + "/3\n") +
          ("👑 *Warned By:* @" + senderId.split("@")[0] + "\n") +
          ("🗄️ *Storage:* " + (useDatabase ? "Database" : "File System") + "\n\n") +
          ("📅 *Date:* " + new Date().toLocaleString());
        const content = {
          text: number,
          mentions: [targetJid, senderId],
          ...channelInfo,
        };
        await sock.sendMessage(chatId, content);
        if (value[chatId][targetJid] >= 3) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
          await sock.groupParticipantsUpdate(chatId, [targetJid], "remove");
          delete value[chatId][targetJid];
          await saveData(value);
          const text =
            "*『 AUTO-KICK 』*\n\n" +
            ("@" +
              targetJid.split("@")[0] +
              " has been removed from the group after receiving 3 warnings! ⚠️");
          const content2 = {
            text,
            mentions: [targetJid],
            ...channelInfo,
          };
          await sock.sendMessage(chatId, content2);
        }
      } catch (err) {
        console.error("Error in warn command:", err);
        const content = {
          text: "❌ Failed to warn user!",
          ...channelInfo,
        };
        const sendOptions = {
          quoted: message,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      }
    } catch (err) {
      console.error("Error in warn command:", err);
      if (err.data === 429) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        try {
          const content = {
            text: "❌ Rate limit reached. Please try again in a few seconds.",
            ...channelInfo,
          };
          const sendOptions = {
            quoted: message,
          };
          await sock.sendMessage(chatId, content, sendOptions);
        } catch (err2) {
          console.error("Error sending retry message:", err2);
        }
      } else {
        try {
          const content = {
            text: "❌ Failed to warn user. Make sure the bot is admin and has sufficient permissions.",
            ...channelInfo,
          };
          const sendOptions = {
            quoted: message,
          };
          await sock.sendMessage(chatId, content, sendOptions);
        } catch (err2) {
          console.error("Error sending error message:", err2);
        }
      }
    }
  },
};
