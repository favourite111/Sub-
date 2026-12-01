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
const dataFileResult = dataFile("autoreplies.json");
async function initConfig() {
  if (useDatabase) {
    const setting = await lightweightStore.getSetting("global", "autoreplies");
    return (
      setting || {
        enabled: true,
        replies: [],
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
            enabled: true,
            replies: [],
          },
          null,
          2,
        ),
      );
    }
    return JSON.parse(fs.readFileSync(dataFileResult, "utf-8"));
  }
}
async function saveConfig(data) {
  if (useDatabase) {
    await lightweightStore.saveSetting("global", "autoreplies", data);
  } else {
    fs.writeFileSync(dataFileResult, JSON.stringify(data, null, 2));
  }
}
async function handleAutoReply(sock, chatId, pushName, toLowerCase) {
  try {
    const initConfigResult = await initConfig();
    if (!initConfigResult.enabled || !initConfigResult.replies.length) {
      return false;
    }
    const trimmed = toLowerCase.toLowerCase().trim();
    for (const value of initConfigResult.replies) {
      const lower = value.trigger.toLowerCase();
      const value2 = value.exactMatch ? trimmed === lower : trimmed.includes(lower);
      if (value2) {
        const text = pushName.pushName || "there";
        const replaced = value.response.replace(/\{name\}/gi, text);
        const newsletterInfo = {
          newsletterJid: "120363319098372999@newsletter",
          newsletterName: "𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐌𝐃 𝐕7",
          serverMessageId: -1,
        };
        const options2 = {
          forwardingScore: 1,
          isForwarded: true,
          forwardedNewsletterMessageInfo: newsletterInfo,
        };
        const content = {
          text: replaced,
          contextInfo: options2,
        };
        const sendOptions = {
          quoted: pushName,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        return true;
      }
    }
  } catch (err) {
    console.error("[AUTOREPLY] Error:", err.message);
  }
  return false;
}

module.exports = {
  command: "autoreply",
  aliases: ["ar", "autorespond"],
  category: "owner",
  description: "Toggle the auto-reply system on or off",
  usage: ".autoreply <on|off>",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    try {
      const initConfigResult = await initConfig();
      const option = args[0]?.toLowerCase();
      if (!option) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text:
              "*🤖 AUTO-REPLY STATUS*\n\n" +
              ("*Status:* " + (initConfigResult.enabled ? "✅ Enabled" : "❌ Disabled") + "\n") +
              ("*Total Replies:* " + initConfigResult.replies.length + "\n") +
              ("*Storage:* " + (useDatabase ? "Database" : "File System") + "\n\n") +
              "*Commands:*\n• `.autoreply on` - Enable\n• `.autoreply off` - Disable\n• `.addreply` - Add a new trigger\n• `.delreply` - Remove a trigger\n• `.listreplies` - View all triggers",
            ...options,
          },
          sendOptions,
        );
      }
      if (option === "on" || option === "enable") {
        if (initConfigResult.enabled) {
          const content = {
            text: "⚠️ *Auto-reply is already enabled*",
            ...options,
          };
          const sendOptions = {
            quoted: msg,
          };
          return await sock.sendMessage(chatId, content, sendOptions);
        }
        initConfigResult.enabled = true;
        await saveConfig(initConfigResult);
        const content = {
          text: "✅ *Auto-reply enabled!*\n\nBot will now respond to configured triggers.",
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      if (option === "off" || option === "disable") {
        if (!initConfigResult.enabled) {
          const content = {
            text: "⚠️ *Auto-reply is already disabled*",
            ...options,
          };
          const sendOptions = {
            quoted: msg,
          };
          return await sock.sendMessage(chatId, content, sendOptions);
        }
        initConfigResult.enabled = false;
        await saveConfig(initConfigResult);
        const content = {
          text: "❌ *Auto-reply disabled!*\n\nBot will no longer respond to triggers.",
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      const content = {
        text: "❌ *Invalid option!*\n\nUse: `.autoreply on` or `.autoreply off`",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Error in autoreply command:", err);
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
  handleAutoReply,
  initConfig,
  saveConfig,
};
module.exports.handleAutoReply = handleAutoReply;
module.exports.initConfig = initConfig;
module.exports.saveConfig = saveConfig;
