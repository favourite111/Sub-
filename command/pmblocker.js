// Powered by Mr Frank
const fs = require("fs");
const lightweightStore = require("../utils/lightweight_store.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const flag = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL || !!process.env.DATABASE_URL;
const text = "./data/pmblocker.json";
const text2 =
  "⚠️ Direct messages are blocked!\nYou cannot DM this bot. Please contact the owner in group chats only.";
async function fileHelper() {
  try {
    if (flag) {
      const getSettingResult = await lightweightStore.getSetting("global", "pmblocker");
      if (!getSettingResult) {
        const options = {
          enabled: false,
          message: text2,
        };
        return options;
      }
      return {
        enabled: !!getSettingResult.enabled,
        message:
          typeof getSettingResult.message === "string" && getSettingResult.message.trim()
            ? getSettingResult.message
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
async function fileHelper2(arg, trim) {
  try {
    const message = await fileHelper();
    const options = {
      enabled: !!arg,
      message: typeof trim === "string" && trim.trim() ? trim : message.message,
    };
    if (flag) {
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
    const value = await fileHelper();
    const search = args[0]?.toLowerCase();
    const sliceResult = args.slice(1);
    if (!search || !["on", "off", "status", "setmsg"].includes(search)) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "📵 *PM BLOCKER*\n\n" +
            ("*Storage:* " + (flag ? "Database" : "File System") + "\n\n") +
            "*Commands:*\n• `.pmblocker on` - Enable DM blocking\n• `.pmblocker off` - Disable DM blocking\n• `.pmblocker status` - Current status\n• `.pmblocker setmsg <text>` - Set warning message\n\n" +
            ("*Current Status:* " + (value.enabled ? "✅ ENABLED" : "❌ DISABLED")),
        },
        sendOptions,
      );
      return;
    }
    if (search === "status") {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "📵 *PM BLOCKER STATUS*\n\n" +
            ("*Status:* " + (value.enabled ? "✅ ENABLED" : "❌ DISABLED") + "\n") +
            ("*Storage:* " + (flag ? "Database" : "File System") + "\n\n") +
            ("*Warning Message:*\n" + value.message),
        },
        sendOptions,
      );
      return;
    }
    if (search === "setmsg") {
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
      await fileHelper2(value.enabled, trimmed);
      const content = {
        text: "✅ *PM blocker message updated!*\n\n*New message:*\n" + trimmed,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      return;
    }
    const value2 = search === "on";
    await fileHelper2(value2, undefined);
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
  readState: fileHelper,
  writeState: fileHelper2,
};
