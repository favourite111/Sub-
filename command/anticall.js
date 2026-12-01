// Powered by Mr Frank
const lightweightStore = require("../utils/lightweight_store.js");
const fs = require("fs");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const flag = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL;
const text = "./data/anticall.json";
async function fileHelper() {
  try {
    if (flag) {
      const getSetting = await lightweightStore.getSetting("global", "anticall");
      return (
        getSetting || {
          enabled: false,
        }
      );
    } else {
      if (!fs.existsSync(text)) {
        return {
          enabled: false,
        };
      }
      const fileContents = fs.readFileSync(text, "utf8");
      const parsed = JSON.parse(fileContents || "{}");
      const options = {
        enabled: !!parsed.enabled,
      };
      return options;
    }
  } catch {
    return {
      enabled: false,
    };
  }
}
async function fileHelper2(arg) {
  try {
    if (flag) {
      const options = {
        enabled: !!arg,
      };
      await lightweightStore.saveSetting("global", "anticall", options);
    } else {
      if (!fs.existsSync("./data")) {
        fs.mkdirSync("./data", {
          recursive: true,
        });
      }
      const options = {
        enabled: !!arg,
      };
      fs.writeFileSync(text, JSON.stringify(options, null, 2));
    }
  } catch (err) {
    console.error("Error writing anticall state:", err);
  }
}
module.exports = {
  command: "anticall",
  aliases: ["acall", "callblock"],
  category: "owner",
  description: "Enable or disable auto-blocking of incoming calls",
  usage: ".anticall <on|off|status>",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const enabled = await fileHelper();
    const lower = args.join(" ").trim().toLowerCase();
    if (!lower || !["on", "off", "status"].includes(lower)) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text:
            "*ANTICALL SETTINGS*\n\n📵 Auto-block incoming calls\n\n*Usage:*\n• `.anticall on` - Enable\n• `.anticall off` - Disable\n• `.anticall status` - Current status\n\n" +
            ("*Current Status:* " + (enabled.enabled ? "✅ ENABLED" : "❌ DISABLED") + "\n") +
            ("*Storage:* " + (flag ? "Database" : "File System")),
        },
        sendOptions,
      );
    }
    if (lower === "status") {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text:
            "📵 *Anticall Status*\n\n" +
            ("Current: " + (enabled.enabled ? "✅ *ENABLED*" : "❌ *DISABLED*") + "\n") +
            ("Storage: " + (flag ? "Database" : "File System") + "\n\n") +
            ("" +
              (enabled.enabled
                ? "All incoming calls will be rejected and blocked."
                : "Incoming calls are allowed.")),
        },
        sendOptions,
      );
    }
    const value = lower === "on";
    await fileHelper2(value);
    const sendOptions = {
      quoted: msg,
    };
    await sock.sendMessage(
      chatId,
      {
        text:
          "📵 *Anticall " +
          (value ? "ENABLED" : "DISABLED") +
          "*\n\n" +
          ("" +
            (value
              ? "✅ Incoming calls will now be rejected and blocked automatically."
              : "❌ Incoming calls are now allowed.")),
      },
      sendOptions,
    );
  },
  readState: fileHelper,
  writeState: fileHelper2,
};
