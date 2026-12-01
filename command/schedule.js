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
const dataFileResult = dataFile("schedules.json");
async function loadSchedules() {
  try {
    if (useDatabase) {
      const setting = await lightweightStore.getSetting("global", "schedules");
      return setting || [];
    } else {
      if (!fs.existsSync(dataFileResult)) {
        const dirnameResult = path.dirname(dataFileResult);
        if (!fs.existsSync(dirnameResult)) {
          fs.mkdirSync(dirnameResult, {
            recursive: true,
          });
        }
        fs.writeFileSync(dataFileResult, JSON.stringify([], null, 2));
      }
      return JSON.parse(fs.readFileSync(dataFileResult, "utf-8"));
    }
  } catch {
    return [];
  }
}
async function saveSchedules(data) {
  if (useDatabase) {
    await lightweightStore.saveSetting("global", "schedules", data);
  } else {
    fs.writeFileSync(dataFileResult, JSON.stringify(data, null, 2));
  }
}
function generateId() {
  return Math.random().toString(36).substring(2, 7).toUpperCase();
}
function parseTime(match) {
  const date = new Date();
  const matchResult = match.match(/^(?:(\d+)h)?(?:(\d+)m)?$/i);
  if (matchResult && (matchResult[1] || matchResult[2])) {
    const number = parseInt(matchResult[1] || "0", 10);
    const number2 = parseInt(matchResult[2] || "0", 10);
    if (number === 0 && number2 === 0) {
      return null;
    }
    return new Date(date.getTime() + (number * 60 + number2) * 60 * 1000);
  }
  const matchResult2 = match.match(/^(\d{1,2}):(\d{2})(am|pm)?$/i);
  if (matchResult2) {
    let number = parseInt(matchResult2[1], 10);
    const number2 = parseInt(matchResult2[2], 10);
    const value = matchResult2[3]?.toLowerCase();
    if (value === "pm" && number < 12) {
      number += 12;
    }
    if (value === "am" && number === 12) {
      number = 0;
    }
    const date2 = new Date(date);
    date2.setHours(number, number2, 0, 0);
    if (date2.getTime() <= date.getTime()) {
      date2.setDate(date2.getDate() + 1);
    }
    return date2;
  }
  return null;
}
function formatTimeLeft(arg) {
  if (arg <= 0) {
    return "now";
  }
  const number = Math.floor(arg / 1000);
  const number2 = Math.floor(number / 3600);
  const number3 = Math.floor((number % 3600) / 60);
  const number4 = number % 60;
  const items = [];
  if (number2) {
    items.push(number2 + "h");
  }
  if (number3) {
    items.push(number3 + "m");
  }
  if (number4 || items.length === 0) {
    items.push(number4 + "s");
  }
  return items.join(" ");
}
let flag2 = false;
function startSchedulerEngine(sock) {
  if (flag2) {
    return;
  }
  flag2 = true;
  setInterval(async () => {
    try {
      const now = Date.now();
      const loadSchedulesResult = await loadSchedules();
      const items = [];
      let flag3 = false;
      for (const value of loadSchedulesResult) {
        if (now >= value.sendAt) {
          try {
            const newsletterInfo = {
              newsletterJid: "120363319098372999@newsletter",
              newsletterName: "MEGA MD",
              serverMessageId: -1,
            };
            const options2 = {
              forwardingScore: 1,
              isForwarded: true,
              forwardedNewsletterMessageInfo: newsletterInfo,
            };
            await sock.sendMessage(value.chatId, {
              text: value.message,
              contextInfo: options2,
            });
            console.log("[SCHEDULE] ✅ Sent message ID:" + value.id + " to " + value.chatId);
          } catch (err) {
            console.error("[SCHEDULE] ❌ Failed to send ID:" + value.id + ": " + err.message);
          }
          flag3 = true;
        } else {
          items.push(value);
        }
      }
      if (flag3) {
        await saveSchedules(items);
      }
    } catch (err) {
      console.error("[SCHEDULE] Engine error:", err.message);
    }
  }, 10000);
}

module.exports = {
  command: "schedule",
  aliases: ["sched", "remind", "remindme"],
  category: "utility",
  description: "Schedule a message to be sent later in this chat",
  usage: ".schedule <time> <message>\nTime: 10m | 2h | 1h30m | 14:30 | 10:30am",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const remoteJid = extra.senderId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    startSchedulerEngine(sock);
    if (!args || args.length < 2) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "*⏰ SCHEDULE A MESSAGE*\n\n*Usage:*\n`.schedule <time> <message>`\n\n*Time formats:*\n• `10m` → in 10 minutes\n• `2h` → in 2 hours\n• `1h30m` → in 1 hour 30 minutes\n• `14:30` → today at 2:30 PM\n• `10:30am` → today at 10:30 AM\n\n*Examples:*\n`.schedule 10m Good morning everyone!`\n`.schedule 2h Team meeting starting now!`\n`.schedule 14:30 Don't forget the call!`",
          ...options,
        },
        sendOptions,
      );
    }
    const option = args[0];
    const trimmed = args.slice(1).join(" ").trim();
    if (!trimmed) {
      const content = {
        text: "❌ Please provide a message after the time.\n\nExample: `.schedule 10m Hello!`",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const parseTimeResult = parseTime(option);
    if (!parseTimeResult) {
      const content = {
        text:
          "❌ Invalid time format: *" + option + "*\n\nValid: `10m` `2h` `1h30m` `14:30` `10:30am`",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const loadSchedulesResult = await loadSchedules();
    const options2 = {
      id: generateId(),
      chatId,
      senderId: remoteJid,
      message: trimmed,
      sendAt: parseTimeResult.getTime(),
      createdAt: Date.now(),
    };
    loadSchedulesResult.push(options2);
    await saveSchedules(loadSchedulesResult);
    const formatTimeLeftResult = formatTimeLeft(parseTimeResult.getTime() - Date.now());
    const toLocaleTimeStringResult = parseTimeResult.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const sendOptions = {
      quoted: msg,
    };
    await sock.sendMessage(
      chatId,
      {
        text:
          "✅ *Message Scheduled!*\n\n" +
          ("📌 *ID:* " + options2.id + "\n") +
          ("⏳ *Sends in:* " + formatTimeLeftResult + " (at " + toLocaleTimeStringResult + ")\n") +
          ("💬 *Message:* " + trimmed + "\n\n") +
          ("_Use .schedulecancel " + options2.id + " to cancel_"),
        ...options,
      },
      sendOptions,
    );
  },
};
module.exports.startSchedulerEngine = startSchedulerEngine;
module.exports.loadSchedules = loadSchedules;
module.exports.saveSchedules = saveSchedules;
module.exports.generateId = generateId;
module.exports.parseTime = parseTime;
module.exports.formatTimeLeft = formatTimeLeft;
