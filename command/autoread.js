// Powered by Mr Frank
const fs = require("fs");
const path = require("path");
const { dataFile } = require("../utils/paths.js");
const lightweightStore = require("../utils/lightweight_store.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const useDatabase = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL;
const dataFileResult = dataFile("autoread.json");
async function ensureDataFile() {
  if (useDatabase) {
    const setting = await lightweightStore.getSetting("global", "autoread");
    return (
      setting || {
        enabled: false,
      }
    );
  } else {
    if (!fs.existsSync(dataFileResult)) {
      const dirnameResult = path.dirname(dataFileResult);
      if (!fs.existsSync(dirnameResult)) {
        fs.mkdirSync(dirnameResult, {
          recursive: true,
        });
      }
      fs.writeFileSync(
        dataFileResult,
        JSON.stringify(
          {
            enabled: false,
          },
          null,
          2,
        ),
      );
    }
    return JSON.parse(fs.readFileSync(dataFileResult, "utf-8"));
  }
}
async function saveData(data) {
  if (useDatabase) {
    await lightweightStore.saveSetting("global", "autoread", data);
  } else {
    fs.writeFileSync(dataFileResult, JSON.stringify(data, null, 2));
  }
}
async function fn() {
  try {
    const enabled = await ensureDataFile();
    return enabled.enabled;
  } catch (err) {
    console.error("Error checking autoread status:", err);
    return false;
  }
}
function fn2(message, senderId) {
  if (!message.message) {
    return false;
  }
  const items = [
    "extendedTextMessage",
    "imageMessage",
    "videoMessage",
    "stickerMessage",
    "documentMessage",
    "audioMessage",
    "contactMessage",
    "locationMessage",
  ];
  for (const value of items) {
    if (message.message[value]?.contextInfo?.mentionedJid) {
      const mentionedJid = message.message[value].contextInfo.mentionedJid;
      if (mentionedJid.some((item) => item === senderId)) {
        return true;
      }
    }
  }
  const text =
    message.message.conversation ||
    message.message.extendedTextMessage?.text ||
    message.message.imageMessage?.caption ||
    message.message.videoMessage?.caption ||
    "";
  if (text) {
    const number = senderId.split("@")[0];
    if (text.includes("@" + number)) {
      return true;
    }
    const items2 = [global.botname?.toLowerCase(), "bot", "mega", "mega bot"];
    const parts = text.toLowerCase().split(/\s+/);
    if (items2.some((item) => parts.includes(item))) {
      return true;
    }
  }
  return false;
}
async function handleAutoread(sock, msg) {
  try {
    const setting = await lightweightStore.getSetting("global", "stealthMode");
    if (setting && setting.enabled) {
      console.log("👻 Stealth mode active - skipping read receipt");
      return false;
    }
  } catch (err) {}
  const flag2 = await fn();
  if (flag2) {
    const botJid = sock.user.id.split(":")[0] + "@s.whatsapp.net";
    const flag3 = fn2(msg, botJid);
    if (flag3) {
      return false;
    } else {
      try {
        const messageKey = {
          remoteJid: msg.key.remoteJid,
          id: msg.key.id,
          participant: msg.key.participant,
        };
        const options2 = messageKey;
        await sock.readMessages([options2]);
        return true;
      } catch (err) {
        console.error("Error marking message as read:", err);
        return false;
      }
    }
  }
  return false;
}
module.exports = {
  command: "autoread",
  aliases: ["read", "autoreadmsg"],
  category: "owner",
  description: "Toggle automatic message reading (blue ticks)",
  usage: ".autoread <on|off>",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    try {
      const enabled = await ensureDataFile();
      const option = args[0]?.toLowerCase();
      if (!option) {
        const setting = await lightweightStore.getSetting("global", "stealthMode");
        const enabled2 = setting && setting.enabled;
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text:
              "*📖 AUTOREAD STATUS*\n\n" +
              ("*Current Status:* " + (enabled.enabled ? "✅ Enabled" : "❌ Disabled") + "\n") +
              ("*Stealth Mode:* " +
                (enabled2 ? "👻 Active (overrides autoread)" : "❌ Inactive") +
                "\n") +
              ("*Storage:* " + (useDatabase ? "Database" : "File System") + "\n\n") +
              "*Commands:*\n• `.autoread on` - Enable auto-read\n• `.autoread off` - Disable auto-read\n\n*What it does:*\nWhen enabled, the bot automatically marks all messages as read (blue ticks).\n\n*Note:* Ghost mode takes priority over autoread. If ghost mode is active, no read receipts will be sent.",
            ...options,
          },
          sendOptions,
        );
        return;
      }
      if (option === "on" || option === "enable") {
        if (enabled.enabled) {
          const content = {
            text: "⚠️ *Autoread is already enabled*",
            ...options,
          };
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, content, sendOptions);
          return;
        }
        enabled.enabled = true;
        await saveData(enabled);
        const setting = await lightweightStore.getSetting("global", "stealthMode");
        const enabled2 = setting && setting.enabled;
        const content = {
          text:
            "✅ *Auto-read enabled!*\n\nAll messages will now be automatically marked as read." +
            (enabled2
              ? "\n\n⚠️ *Note:* Ghost mode is currently active and will override autoread."
              : ""),
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      } else if (option === "off" || option === "disable") {
        if (!enabled.enabled) {
          const content = {
            text: "⚠️ *Autoread is already disabled*",
            ...options,
          };
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, content, sendOptions);
          return;
        }
        enabled.enabled = false;
        await saveData(enabled);
        const content = {
          text: "❌ *Auto-read disabled!*\n\nMessages will no longer be automatically marked as read.",
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      } else {
        const content = {
          text: "❌ *Invalid option!*\n\nUse: `.autoread on/off`",
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      }
    } catch (err) {
      console.error("Error in autoread command:", err);
      const content = {
        text: "❌ *Error processing command!*",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
  isAutoreadEnabled: fn,
  isBotMentionedInMessage: fn2,
  handleAutoread,
};
module.exports.handleAutoread = handleAutoread;
