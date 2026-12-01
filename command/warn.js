// Powered by Mr Frank
const fs = require("fs");
const path = require("path");
const lightweightStore = require("../utils/lightweight_store.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const flag = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL || !!process.env.DATABASE_URL;
const joinedPath = path.join(process.cwd(), "data");
const joinedPath2 = path.join(joinedPath, "warnings.json");
function fileHelper() {
  if (!flag) {
    if (!fs.existsSync(joinedPath)) {
      fs.mkdirSync(joinedPath, {
        recursive: true,
      });
    }
    if (!fs.existsSync(joinedPath2)) {
      fs.writeFileSync(joinedPath2, JSON.stringify({}), "utf8");
    }
  }
}
async function fileHelper2() {
  if (flag) {
    const getSetting = await lightweightStore.getSetting("global", "warnings");
    return getSetting || {};
  } else {
    try {
      return JSON.parse(fs.readFileSync(joinedPath2, "utf8"));
    } catch (err) {
      return {};
    }
  }
}
async function fileHelper3(arg) {
  if (flag) {
    await lightweightStore.saveSetting("global", "warnings", arg);
  } else {
    fs.writeFileSync(joinedPath2, JSON.stringify(arg, null, 2));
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
  async handler(sock, message, args, arg) {
    const { chatId, senderId, channelInfo } = arg;
    try {
      fileHelper();
      let split;
      const mentionedJid = message.message?.extendedTextMessage?.contextInfo?.mentionedJid;
      if (mentionedJid && mentionedJid.length > 0) {
        split = mentionedJid[0];
      } else if (message.message?.extendedTextMessage?.contextInfo?.participant) {
        split = message.message.extendedTextMessage.contextInfo.participant;
      }
      if (!split) {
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
        const value = await fileHelper2();
        if (!value[chatId]) {
          value[chatId] = {};
        }
        if (!value[chatId][split]) {
          value[chatId][split] = 0;
        }
        value[chatId][split]++;
        await fileHelper3(value);
        const value2 =
          "*『 WARNING ALERT 』*\n\n" +
          ("👤 *Warned User:* @" + split.split("@")[0] + "\n") +
          ("⚠️ *Warning Count:* " + value[chatId][split] + "/3\n") +
          ("👑 *Warned By:* @" + senderId.split("@")[0] + "\n") +
          ("🗄️ *Storage:* " + (flag ? "Database" : "File System") + "\n\n") +
          ("📅 *Date:* " + new Date().toLocaleString());
        const content = {
          text: value2,
          mentions: [split, senderId],
          ...channelInfo,
        };
        await sock.sendMessage(chatId, content);
        if (value[chatId][split] >= 3) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
          await sock.groupParticipantsUpdate(chatId, [split], "remove");
          delete value[chatId][split];
          await fileHelper3(value);
          const text =
            "*『 AUTO-KICK 』*\n\n" +
            ("@" +
              split.split("@")[0] +
              " has been removed from the group after receiving 3 warnings! ⚠️");
          const content2 = {
            text,
            mentions: [split],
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
