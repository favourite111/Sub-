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
const dataFileResult = dataFile("autoStatus.json");
if (!useDatabase && !fs.existsSync(dataFileResult)) {
  if (!fs.existsSync(path.dirname(dataFileResult))) {
    fs.mkdirSync(path.dirname(dataFileResult), {
      recursive: true,
    });
  }
  fs.writeFileSync(
    dataFileResult,
    JSON.stringify(
      {
        enabled: false,
        reactOn: false,
      },
      null,
      2,
    ),
  );
}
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
const options3 = {
  contextInfo: options2,
};
const options32 = options3;
async function loadData() {
  try {
    if (useDatabase) {
      const setting = await lightweightStore.getSetting("global", "autoStatus");
      return (
        setting || {
          enabled: false,
          reactOn: false,
        }
      );
    } else {
      const parsed = JSON.parse(fs.readFileSync(dataFileResult, "utf8"));
      const options4 = {
        enabled: !!parsed.enabled,
        reactOn: !!parsed.reactOn,
      };
      return options4;
    }
  } catch (err) {
    console.error("Error reading auto status config:", err);
    return {
      enabled: false,
      reactOn: false,
    };
  }
}
async function saveData(data) {
  try {
    if (useDatabase) {
      await lightweightStore.saveSetting("global", "autoStatus", data);
    } else {
      fs.writeFileSync(dataFileResult, JSON.stringify(data, null, 2));
    }
  } catch (err) {
    console.error("Error writing auto status config:", err);
  }
}
async function fn() {
  const enabled = await loadData();
  return enabled.enabled;
}
async function fn2() {
  const reactOn = await loadData();
  return reactOn.reactOn;
}
async function sendHelper(sock, arg) {
  try {
    const value = await fn2();
    if (!value) {
      return;
    }
    await sock.relayMessage(
      "status@broadcast",
      {
        reactionMessage: {
          key: {
            remoteJid: "status@broadcast",
            id: arg.id,
            participant: arg.participant || arg.remoteJid,
            fromMe: false,
          },
          text: "💚",
        },
      },
      {
        messageId: arg.id,
        statusJidList: [arg.remoteJid, arg.participant || arg.remoteJid],
      },
    );
    console.log("✅ Reacted to status");
  } catch (err) {
    console.error("❌ Error reacting to status:", err.message);
  }
}
async function timeHelper(sock, msg) {
  try {
    const value = await fn();
    if (!value) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
    if (msg.messages && msg.messages.length > 0) {
      const key = msg.messages[0];
      if (key.key && key.key.remoteJid === "status@broadcast") {
        try {
          await sock.readMessages([key.key]);
          console.log("✅ Viewed status from messages");
          await sendHelper(sock, key.key);
        } catch (err) {
          if (err.message?.includes("rate-overlimit")) {
            console.log("⚠️ Rate limit hit, waiting before retrying...");
            await new Promise((resolve) => setTimeout(resolve, 2000));
            await sock.readMessages([key.key]);
          } else {
            throw err;
          }
        }
        return;
      }
    }
    if (msg.key && msg.key.remoteJid === "status@broadcast") {
      try {
        await sock.readMessages([msg.key]);
        console.log("✅ Viewed status from key");
        await sendHelper(sock, msg.key);
      } catch (err) {
        if (err.message?.includes("rate-overlimit")) {
          console.log("⚠️ Rate limit hit, waiting before retrying...");
          await new Promise((resolve) => setTimeout(resolve, 2000));
          await sock.readMessages([msg.key]);
        } else {
          throw err;
        }
      }
      return;
    }
    if (msg.reaction && msg.reaction.key.remoteJid === "status@broadcast") {
      try {
        await sock.readMessages([msg.reaction.key]);
        console.log("✅ Viewed status from reaction");
        await sendHelper(sock, msg.reaction.key);
      } catch (err) {
        if (err.message?.includes("rate-overlimit")) {
          console.log("⚠️ Rate limit hit, waiting before retrying...");
          await new Promise((resolve) => setTimeout(resolve, 2000));
          await sock.readMessages([msg.reaction.key]);
        } else {
          throw err;
        }
      }
    }
  } catch (err) {
    console.error("❌ Error in auto status view:", err.message);
  }
}
module.exports = {
  command: "autostatus",
  aliases: ["autoview", "statusview"],
  category: "owner",
  description: "Automatically view and react to WhatsApp statuses",
  usage: ".autostatus <on|off|react on|react off>",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const value = await loadData();
      if (!args || args.length === 0) {
        const value2 = value.enabled ? "✅ Enabled" : "❌ Disabled";
        const value3 = value.reactOn ? "✅ Enabled" : "❌ Disabled";
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text:
              "🔄 *Auto Status Settings*\n\n" +
              ("📱 *Auto Status View:* " + value2 + "\n") +
              ("💫 *Status Reactions:* " + value3 + "\n") +
              ("🗄️ *Storage:* " + (useDatabase ? "Database" : "File System") + "\n\n") +
              "*Commands:*\n• `.autostatus on` - Enable auto view\n• `.autostatus off` - Disable auto view\n• `.autostatus react on` - Enable reaction\n• `.autostatus react off` - Disable reaction",
            ...options32,
          },
          sendOptions,
        );
        return;
      }
      const lower = args[0].toLowerCase();
      if (lower === "on") {
        value.enabled = true;
        await saveData(value);
        const content = {
          text: "✅ *Auto status view enabled!*\n\nBot will now automatically view all contact statuses.",
          ...options32,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      } else if (lower === "off") {
        value.enabled = false;
        await saveData(value);
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "❌ *Auto status view disabled!*\n\nBot will no longer automatically view statuses.",
            ...options32,
          },
          sendOptions,
        );
      } else if (lower === "react") {
        if (!args[1]) {
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(
            chatId,
            {
              text: "❌ *Please specify on/off for reactions!*\n\nUsage: `.autostatus react on/off`",
              ...options32,
            },
            sendOptions,
          );
          return;
        }
        const lower2 = args[1].toLowerCase();
        if (lower2 === "on") {
          value.reactOn = true;
          await saveData(value);
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(
            chatId,
            {
              text: "💫 *Status reactions enabled!*\n\nBot will now react to status updates with 💚",
              ...options32,
            },
            sendOptions,
          );
        } else if (lower2 === "off") {
          value.reactOn = false;
          await saveData(value);
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(
            chatId,
            {
              text: "❌ *Status reactions disabled!*\n\nBot will no longer react to status updates.",
              ...options32,
            },
            sendOptions,
          );
        } else {
          const content = {
            text: "❌ *Invalid reaction command!*\n\n",
            ...options32,
          };
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, content, sendOptions);
        }
      } else {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "❌ *Invalid command!*\n\n*Usage:*\n• `.autostatus on/off` - Enable/disable auto view\n• `.autostatus react on/off` - Enable/disable reactions",
            ...options32,
          },
          sendOptions,
        );
      }
    } catch (err) {
      console.error("Error in autostatus command:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *Error occurred while managing auto status!*\n\n" + ("Error: " + err.message),
          ...options32,
        },
        sendOptions,
      );
    }
  },
  handleStatusUpdate: timeHelper,
  isAutoStatusEnabled: fn,
  isStatusReactionEnabled: fn2,
  reactToStatus: sendHelper,
  readConfig: loadData,
  writeConfig: saveData,
};
