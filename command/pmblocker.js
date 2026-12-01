// Powered by Mr Frank
const fs = require("fs");
const lightweightStore = require("../utils/lightweight_store.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const useDatabase = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL || !!process.env.DATABASE_URL;
const text = "./data/pmblocker.json";
const text2 =
  "⚠️ Direct messages are blocked!\nYou cannot DM this bot. Please contact the owner in group chats only.";
async function loadData() {
  try {
    if (useDatabase) {
      const setting = await lightweightStore.getSetting("global", "pmblocker");
      if (!setting) {
        const options = {
          enabled: false,
          message: text2,
        };
        return options;
      }
      return {
        enabled: !!setting.enabled,
        message:
          typeof setting.message === "string" && setting.message.trim()
            ? setting.message
            : text2,
      };
    } else {
      if (!fs.existsSync(text)) {
        const options = {
          enabled: false,
          message: text2,
        };
        return options;
      }
      const fileContents = fs.readFileSync(text, "utf8");
      const parsed = JSON.parse(fileContents || "{}");
      return {
        enabled: !!parsed.enabled,
        message:
          typeof parsed.message === "string" && parsed.message.trim() ? parsed.message : text2,
      };
    }
  } catch {
    const options = {
      enabled: false,
      message: text2,
    };
    return options;
  }
}
async function ensureDataFile(arg, trim) {
  try {
    const message = await loadData();
    const options = {
      enabled: !!arg,
      message: typeof trim === "string" && trim.trim() ? trim : message.message,
    };
    if (useDatabase) {
      await lightweightStore.saveSetting("global", "pmblocker", options);
    } else {
      if (!fs.existsSync("./data")) {
        fs.mkdirSync("./data", {
          recursive: true,
        });
      }
      fs.writeFileSync(text, JSON.stringify(options, null, 2));
    }
  } catch (err) {
    console.error("Error writing PM blocker state:", err);
  }
}
module.exports = {
  command: "pmblocker",
  aliases: ["pmblock", "blockpm", "antipm"],
  category: "owner",
  description: "Block private messages and auto-block users who DM the bot",
  usage: ".pmblocker <on|off|status|setmsg>",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const value = await loadData();
    const option = args[0]?.toLowerCase();
    const sliceResult = args.slice(1);
    if (!option || !["on", "off", "status", "setmsg"].includes(option)) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "📵 *PM BLOCKER*\n\n" +
            ("*Storage:* " + (useDatabase ? "Database" : "File System") + "\n\n") +
            "*Commands:*\n• `.pmblocker on` - Enable DM blocking\n• `.pmblocker off` - Disable DM blocking\n• `.pmblocker status` - Current status\n• `.pmblocker setmsg <text>` - Set warning message\n\n" +
            ("*Current Status:* " + (value.enabled ? "✅ ENABLED" : "❌ DISABLED")),
        },
        sendOptions,
      );
      return;
    }
    if (option === "status") {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "📵 *PM BLOCKER STATUS*\n\n" +
            ("*Status:* " + (value.enabled ? "✅ ENABLED" : "❌ DISABLED") + "\n") +
            ("*Storage:* " + (useDatabase ? "Database" : "File System") + "\n\n") +
            ("*Warning Message:*\n" + value.message),
        },
        sendOptions,
      );
      return;
    }
    if (option === "setmsg") {
      const trimmed = sliceResult.join(" ").trim();
      if (!trimmed) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "*Please provide a message*\n\nUsage: `.pmblocker setmsg <your message>`",
          },
          sendOptions,
        );
        return;
      }
      await ensureDataFile(value.enabled, trimmed);
      const content = {
        text: "✅ *PM blocker message updated!*\n\n*New message:*\n" + trimmed,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      return;
    }
    const value2 = option === "on";
    await ensureDataFile(value2, undefined);
    const sendOptions = {
      quoted: msg,
    };
    await sock.sendMessage(
      chatId,
      {
        text:
          "📵 *PM Blocker " +
          (value2 ? "ENABLED" : "DISABLED") +
          "*\n\n" +
          ("" +
            (value2
              ? "✅ Users who DM the bot will be warned and blocked."
              : "❌ Private messages are now allowed.")),
      },
      sendOptions,
    );
  },
  readState: loadData,
  writeState: ensureDataFile,
};
