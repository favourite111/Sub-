// Powered by Mr Frank
const fs = require("fs");
const path = require("path");
const { dataFile } = require("../utils/paths.js");
const lightweightStore = require("../utils/lightweight_store.js");
const { channelInfo } = require("../utils/messageConfig.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const flag = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL || !!process.env.DATABASE_URL;
const dataFileResult = dataFile("antispam.json");
const map = new Map();
const map2 = new Map();
const count = 300000;
async function timeHelper(sock, chatId) {
  const cached = map2.get(chatId);
  if (cached && Date.now() - cached.fetchedAt < count) {
    return cached.participants;
  }
  try {
    const groupMetadataResult = await sock.groupMetadata(chatId);
    const items = groupMetadataResult?.participants || [];
    map2.set(chatId, {
      participants: items,
      fetchedAt: Date.now(),
    });
    return items;
  } catch (err) {
    return cached?.participants || [];
  }
}
function fn(some, split) {
  if (!split) {
    return false;
  }
  const value = split.split("@")[0].split(":")[0];
  return some.some((item) => {
    if (item.admin !== "admin" && item.admin !== "superadmin") {
      return false;
    }
    const text = item.id || "";
    const text2 = item.lid || "";
    const value2 = text.split("@")[0].split(":")[0];
    const value3 = text2.split("@")[0].split(":")[0];
    const value4 = item.phoneNumber ? item.phoneNumber.split("@")[0] : "";
    return (
      text === split || text2 === split || value2 === value || value3 === value || value4 === value
    );
  });
}
function fn2(some, user) {
  const text = user.user?.id || "";
  const text2 = user.user?.lid || "";
  const value = text.split("@")[0].split(":")[0];
  const value2 = text2.split("@")[0].split(":")[0];
  return some.some((item) => {
    if (item.admin !== "admin" && item.admin !== "superadmin") {
      return false;
    }
    const text3 = item.id || "";
    const text4 = item.lid || "";
    const value3 = text3.split("@")[0].split(":")[0];
    const value4 = text4.split("@")[0].split(":")[0];
    const value5 = item.phoneNumber ? item.phoneNumber.split("@")[0] : "";
    return (
      text3 === text ||
      text3 === text2 ||
      text4 === text2 ||
      text4 === text ||
      value3 === value ||
      value4 === value2 ||
      value3 === value2 ||
      value4 === value ||
      value5 === value
    );
  });
}
const DEFAULT_GROUP_CONFIG = {
  enabled: false,
  maxMessages: 5,
  windowSeconds: 5,
  action: "warn",
  warnCount: 3,
};
async function loadConfig() {
  try {
    if (flag) {
      const getSetting = await lightweightStore.getSetting("global", "antispam");
      return (
        getSetting || {
          groups: {},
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
              groups: {},
            },
            null,
            2,
          ),
        );
      }
      return JSON.parse(fs.readFileSync(dataFileResult, "utf-8"));
    }
  } catch {
    return {
      groups: {},
    };
  }
}
async function saveConfig(arg) {
  if (flag) {
    await lightweightStore.saveSetting("global", "antispam", arg);
  } else {
    fs.writeFileSync(dataFileResult, JSON.stringify(arg, null, 2));
  }
}
async function handleAntiSpam(sock, arg, key, split, arg2) {
  try {
    if (key.key.fromMe || arg2) {
      return false;
    }
    const loadConfigResult = await loadConfig();
    const value = loadConfigResult.groups[arg];
    if (!value || !value.enabled) {
      return false;
    }
    const value2 = await timeHelper(sock, arg);
    const value3 = fn2(value2, sock);
    const flag2 = fn(value2, split);
    if (flag2) {
      return false;
    }
    const now = Date.now();
    const number = value.windowSeconds * 1000;
    if (!map.has(arg)) {
      map.set(arg, new Map());
    }
    const cached = map.get(arg);
    if (!cached.has(split)) {
      const options = {
        count: 1,
        firstMessageTime: now,
        warns: 0,
      };
      cached.set(split, options);
      return false;
    }
    const cached2 = cached.get(split);
    if (now - cached2.firstMessageTime > number) {
      cached2.count = 1;
      cached2.firstMessageTime = now;
      return false;
    }
    cached2.count++;
    if (cached2.count <= value.maxMessages) {
      return false;
    }
    cached2.count = 0;
    cached2.firstMessageTime = now;
    if (value.action === "warn") {
      cached2.warns++;
      const value4 = value.warnCount - cached2.warns;
      try {
        if (value4 > 0) {
          await sock.sendMessage(arg, {
            text:
              "⚠️ @" +
              split.split("@")[0] +
              " *Stop spamming!*\n_Warning " +
              cached2.warns +
              "/" +
              value.warnCount +
              ". " +
              value4 +
              " more warn(s) before removal._",
            mentions: [split],
            ...channelInfo,
          });
        } else {
          cached2.warns = 0;
          if (!value3) {
            await sock.sendMessage(arg, {
              text:
                "⚠️ @" +
                split.split("@")[0] +
                " reached max warnings but bot needs admin rights to remove them.",
              mentions: [split],
              ...channelInfo,
            });
          } else {
            await sock.sendMessage(arg, {
              text: "🚫 @" + split.split("@")[0] + " has been *removed* for repeated spamming.",
              mentions: [split],
              ...channelInfo,
            });
            await new Promise((resolve) => setTimeout(resolve, 500));
            await sock.groupParticipantsUpdate(arg, [split], "remove");
          }
        }
      } catch (err) {
        console.error("[ANTISPAM] Failed to send warning:", err.message);
      }
      return true;
    }
    if (value.action === "kick") {
      if (!value3) {
        await sock.sendMessage(arg, {
          text: "⚠️ Spam from @" + split.split("@")[0] + " — bot needs admin to kick.",
          mentions: [split],
          ...channelInfo,
        });
      } else {
        await sock.sendMessage(arg, {
          text: "🚫 @" + split.split("@")[0] + " removed for spamming.",
          mentions: [split],
          ...channelInfo,
        });
        await sock.groupParticipantsUpdate(arg, [split], "remove");
      }
      return true;
    }
    if (value.action === "mute") {
      if (!value3) {
        await sock.sendMessage(arg, {
          text: "⚠️ Spam from @" + split.split("@")[0] + " — bot needs admin to mute.",
          mentions: [split],
          ...channelInfo,
        });
      } else {
        await sock.sendMessage(arg, {
          text: "🔇 @" + split.split("@")[0] + " removed for spamming.",
          mentions: [split],
          ...channelInfo,
        });
        await sock.groupParticipantsUpdate(arg, [split], "remove");
      }
      return true;
    }
    return false;
  } catch (err) {
    console.error("[ANTISPAM] Error:", err.message);
    return false;
  }
}
function invalidateGroupCache(arg) {
  map2.delete(arg);
  map.delete(arg);
}

module.exports = {
  command: "antispam",
  aliases: ["floodprotect", "antiflood"],
  category: "admin",
  description: "Configure anti-spam flood protection for the group",
  usage:
    ".antispam on/off | .antispam set <msgs> <seconds> | .antispam action <warn/kick/mute> | .antispam warns <n>",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    const flag2 = extra.isBotAdmin || false;
    const loadConfigResult = await loadConfig();
    const options2 = {
      ...DEFAULT_GROUP_CONFIG,
    };
    if (!loadConfigResult.groups[chatId]) {
      loadConfigResult.groups[chatId] = options2;
    }
    const value = loadConfigResult.groups[chatId];
    const value2 = args[0]?.toLowerCase();
    if (!value2 || value2 === "status") {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text:
            "*🛡️ ANTI-SPAM STATUS*\n\n" +
            ("*Status:* " + (value.enabled ? "✅ Enabled" : "❌ Disabled") + "\n") +
            ("*Limit:* " + value.maxMessages + " messages in " + value.windowSeconds + "s\n") +
            ("*Action:* " + value.action.toUpperCase() + "\n") +
            ("*Warn limit:* " + value.warnCount + " warns before kick\n") +
            ("*Bot is admin:* " + (flag2 ? "✅ Yes" : "❌ No (needed for kick/mute)") + "\n\n") +
            "*Commands:*\n• `.antispam on/off`\n• `.antispam set 5 10` — 5 msgs in 10s\n• `.antispam action warn/kick/mute`\n• `.antispam warns 3` — warns before kick",
          ...options,
        },
        sendOptions,
      );
    }
    if (value2 === "on" || value2 === "enable") {
      const content = {
        text: "⚠️ Anti-spam already enabled.",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      if (value.enabled) {
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      if (!flag2 && value.action !== "warn") {
        const content2 = {
          text: "⚠️ Bot is not admin — kick/mute won't work until bot is made admin.",
          ...options,
        };
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content2, sendOptions2);
      }
      value.enabled = true;
      await saveConfig(loadConfigResult);
      const sendOptions2 = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text:
            "✅ *Anti-spam enabled!*\nLimit: " +
            value.maxMessages +
            " msgs in " +
            value.windowSeconds +
            "s | Action: " +
            value.action.toUpperCase(),
          ...options,
        },
        sendOptions2,
      );
    }
    if (value2 === "off" || value2 === "disable") {
      const content = {
        text: "⚠️ Anti-spam already disabled.",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      if (!value.enabled) {
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      value.enabled = false;
      await saveConfig(loadConfigResult);
      const content2 = {
        text: "❌ *Anti-spam disabled.*",
        ...options,
      };
      const sendOptions2 = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content2, sendOptions2);
    }
    if (value2 === "set") {
      const number = parseInt(args[1], 10);
      const number2 = parseInt(args[2], 10);
      if (isNaN(number) || isNaN(number2) || number < 2 || number2 < 1) {
        const content = {
          text: "❌ Usage: `.antispam set <messages> <seconds>`\nExample: `.antispam set 5 10`",
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      value.maxMessages = number;
      value.windowSeconds = number2;
      await saveConfig(loadConfigResult);
      const content = {
        text: "✅ Limit: *" + number + " msgs* in *" + number2 + "s*",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    if (value2 === "action") {
      const toUpperCase = args[1]?.toLowerCase();
      if (!["warn", "kick", "mute"].includes(toUpperCase)) {
        const content = {
          text: "❌ Choose: `warn`, `kick`, or `mute`",
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      if (toUpperCase !== "warn" && !flag2) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text:
              "⚠️ Action set to *" +
              toUpperCase.toUpperCase() +
              "* but bot needs admin rights to execute it.",
            ...options,
          },
          sendOptions,
        );
      }
      value.action = toUpperCase;
      await saveConfig(loadConfigResult);
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "✅ Action: *" + toUpperCase.toUpperCase() + "*",
          ...options,
        },
        sendOptions,
      );
    }
    if (value2 === "warns") {
      const number = parseInt(args[1], 10);
      const sendOptions = {
        quoted: msg,
      };
      if (isNaN(number) || number < 1) {
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ Example: `.antispam warns 3`",
            ...options,
          },
          sendOptions,
        );
      }
      value.warnCount = number;
      await saveConfig(loadConfigResult);
      const content = {
        text: "✅ Warn limit: *" + number + "* before action.",
        ...options,
      };
      const sendOptions2 = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions2);
    }
    const content = {
      text: "❌ Unknown option. Use `.antispam status`",
      ...options,
    };
    const sendOptions = {
      quoted: msg,
    };
    return await sock.sendMessage(chatId, content, sendOptions);
  },
  handleAntiSpam,
  invalidateGroupCache,
};
module.exports.handleAntiSpam = handleAntiSpam;
module.exports.invalidateGroupCache = invalidateGroupCache;
module.exports.loadConfig = loadConfig;
module.exports.saveConfig = saveConfig;
module.exports.DEFAULT_GROUP_CONFIG = DEFAULT_GROUP_CONFIG;
