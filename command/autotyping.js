// Powered by Mr Frank
const fs = require("fs");
const path = require("path");
const { dataFile } = require("../utils/paths.js");
const lightweightStore = require("../utils/lightweight_store.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const useDatabase = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL || !!process.env.DATABASE_URL;
const dataFileResult = dataFile("autotyping.json");
async function ensureDataFile() {
  if (useDatabase) {
    const setting = await lightweightStore.getSetting("global", "autotyping");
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
    await lightweightStore.saveSetting("global", "autotyping", data);
  } else {
    fs.writeFileSync(dataFileResult, JSON.stringify(data, null, 2));
  }
}
async function fn() {
  try {
    const enabled = await ensureDataFile();
    return enabled.enabled;
  } catch (err) {
    console.error("Error checking autotyping status:", err);
    return false;
  }
}
async function fn2() {
  try {
    const setting = await lightweightStore.getSetting("global", "stealthMode");
    return setting && setting.enabled;
  } catch (err) {
    return false;
  }
}
async function handleAutotypingForMessage(sock, arg, length) {
  const flag2 = await fn2();
  if (flag2) {
    return false;
  }
  const flag3 = await fn();
  if (flag3) {
    try {
      await sock.presenceSubscribe(arg);
      await sock.sendPresenceUpdate("available", arg);
      await new Promise((resolve) => setTimeout(resolve, 500));
      await sock.sendPresenceUpdate("composing", arg);
      const maxResult = Math.max(3000, Math.min(8000, length.length * 150));
      await new Promise((resolve) => setTimeout(resolve, maxResult));
      await sock.sendPresenceUpdate("composing", arg);
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await sock.sendPresenceUpdate("paused", arg);
      return true;
    } catch (err) {
      console.error("Error sending typing indicator:", err);
      return false;
    }
  }
  return false;
}
async function timeHelper(sock, arg) {
  const flag2 = await fn2();
  if (flag2) {
    return false;
  }
  const flag3 = await fn();
  if (flag3) {
    try {
      await sock.presenceSubscribe(arg);
      await sock.sendPresenceUpdate("available", arg);
      await new Promise((resolve) => setTimeout(resolve, 500));
      await sock.sendPresenceUpdate("composing", arg);
      const count = 3000;
      await new Promise((resolve) => setTimeout(resolve, count));
      await sock.sendPresenceUpdate("composing", arg);
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await sock.sendPresenceUpdate("paused", arg);
      return true;
    } catch (err) {
      console.error("Error sending command typing indicator:", err);
      return false;
    }
  }
  return false;
}
async function showTypingAfterCommand(sock, arg) {
  const flag2 = await fn2();
  if (flag2) {
    return false;
  }
  const flag3 = await fn();
  if (flag3) {
    try {
      await sock.presenceSubscribe(arg);
      await sock.sendPresenceUpdate("composing", arg);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      await sock.sendPresenceUpdate("paused", arg);
      return true;
    } catch (err) {
      console.error("Error sending post-command typing indicator:", err);
      return false;
    }
  }
  return false;
}
module.exports = {
  command: "autotyping",
  aliases: ["typing", "autotype"],
  category: "owner",
  description: "Toggle auto-typing indicator when bot is processing messages",
  usage: ".autotyping <on|off>",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    try {
      const enabled = await ensureDataFile();
      const option = args[0]?.toLowerCase();
      if (!option) {
        const value2 = await fn2();
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text:
              "*⌨️ AUTOTYPING STATUS*\n\n" +
              ("*Current Status:* " + (enabled.enabled ? "✅ Enabled" : "❌ Disabled") + "\n") +
              ("*Ghost Mode:* " + (value2 ? "👻 Active (blocks typing)" : "❌ Inactive") + "\n") +
              ("*Storage:* " + (useDatabase ? "Database" : "File System") + "\n\n") +
              '*Commands:*\n• `.autotyping on` - Enable auto-typing\n• `.autotyping off` - Disable auto-typing\n\n*What it does:*\nWhen enabled, the bot will show "typing..." indicator while processing messages and commands.\n\n*Note:* Ghost mode overrides autotyping to maintain stealth.',
            ...options,
          },
          sendOptions,
        );
        return;
      }
      if (option === "on" || option === "enable") {
        if (enabled.enabled) {
          const content = {
            text: "⚠️ *Autotyping is already enabled*",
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
        const value2 = await fn2();
        const content = {
          text:
            "✅ *Auto-typing enabled!*\n\nThe bot will now show typing indicator while processing." +
            (value2
              ? "\n\n⚠️ *Ghost mode is active* - typing indicators are currently blocked."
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
            text: "⚠️ *Autotyping is already disabled*",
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
          text: "❌ *Auto-typing disabled!*\n\nThe bot will no longer show typing indicator.",
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      } else {
        const content = {
          text: "❌ *Invalid option!*\n\nUse: `.autotyping on/off`",
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      }
    } catch (err) {
      console.error("Error in autotyping command:", err);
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
  isAutotypingEnabled: fn,
  handleAutotypingForMessage,
  handleAutotypingForCommand: timeHelper,
  showTypingAfterCommand,
};
module.exports.handleAutotypingForMessage = handleAutotypingForMessage;
module.exports.showTypingAfterCommand = showTypingAfterCommand;
