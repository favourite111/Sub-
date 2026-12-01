// Powered by Mr Frank
const lightweightStore = require("../utils/lightweight_store.js");
const fs = require("fs");
const path = require("path");
const { dataFile } = require("../utils/paths.js");
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
const config = require("../config.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const useDatabase = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL;
const dataFileResult = dataFile("antiviewonce.json");
const dirPath = path.join(process.cwd(), "temp");
const footer = config.footer;
const ownerNumber = config.ownerNumber;
if (!fs.existsSync(dirPath)) {
  fs.mkdirSync(dirPath, {
    recursive: true,
  });
}
async function loadData() {
  try {
    if (useDatabase) {
      const setting = await lightweightStore.getSetting("global", "antiviewonce");
      return (
        setting || {
          enabled: false,
        }
      );
    } else {
      if (!fs.existsSync(dataFileResult)) {
        return {
          enabled: false,
        };
      }
      return JSON.parse(fs.readFileSync(dataFileResult, "utf-8"));
    }
  } catch {
    return {
      enabled: false,
    };
  }
}
async function saveData(data) {
  try {
    if (useDatabase) {
      await lightweightStore.saveSetting("global", "antiviewonce", data);
    } else {
      fs.writeFileSync(dataFileResult, JSON.stringify(data, null, 2));
    }
  } catch (err) {
    console.error("Antiviewonce config save error:", err);
  }
}
function fn(arg) {
  if (!arg) {
    return false;
  }
  if (arg.imageMessage?.viewOnce) {
    return true;
  }
  if (arg.videoMessage?.viewOnce) {
    return true;
  }
  if (arg.audioMessage?.viewOnce) {
    return true;
  }
  if (arg.viewOnceMessageV2?.message) {
    return true;
  }
  if (arg.viewOnceMessageV2Extension?.message) {
    return true;
  }
  if (arg.viewOnceMessage?.message) {
    return true;
  }
  if (arg.ephemeralMessage?.message?.viewOnceMessageV2?.message) {
    return true;
  }
  if (arg.ephemeralMessage?.message?.viewOnceMessage?.message) {
    return true;
  }
  if (arg.ephemeralMessage?.message?.viewOnceMessageV2Extension?.message) {
    return true;
  }
  return false;
}
async function handleViewOnceMessage(sock, msg) {
  try {
    const enabled = await loadData();
    if (msg.key?.fromMe) {
      return;
    }
    const message = msg.message;
    if (!message) {
      return;
    }
    const flag2 = fn(message);
    if (flag2) {
      try {
        await sock.sendMessage(msg.key.remoteJid, {
          react: {
            text: "👁️",
            key: msg.key,
          },
        });
        console.log("👁️ Reacted to view-once message");
      } catch (err) {
        console.error("Failed to react to view-once message:", err);
      }
    }
    if (!enabled.enabled) {
      return;
    }
    let value = null;
    if (message.viewOnceMessageV2?.message) {
      value = message.viewOnceMessageV2.message;
    } else if (message.viewOnceMessageV2Extension?.message) {
      value = message.viewOnceMessageV2Extension.message;
    } else if (message.viewOnceMessage?.message) {
      value = message.viewOnceMessage.message;
    } else if (message.ephemeralMessage?.message?.viewOnceMessageV2?.message) {
      value = message.ephemeralMessage.message.viewOnceMessageV2.message;
    } else if (message.ephemeralMessage?.message?.viewOnceMessage?.message) {
      value = message.ephemeralMessage.message.viewOnceMessage.message;
    } else if (message.ephemeralMessage?.message?.viewOnceMessageV2Extension?.message) {
      value = message.ephemeralMessage.message.viewOnceMessageV2Extension.message;
    } else if (message.imageMessage?.viewOnce) {
      value = message;
    } else if (message.videoMessage?.viewOnce) {
      value = message;
    } else if (message.audioMessage?.viewOnce) {
      value = message;
    }
    if (!value) {
      return;
    }
    const remoteJid = msg.key?.participant || msg.key?.remoteJid;
    const number = remoteJid?.split("@")[0] || "Unknown";
    let ownerNumber2 = ownerNumber;
    if (!ownerNumber2.includes("@")) {
      ownerNumber2 = ownerNumber2.includes("@s.whatsapp.net")
        ? ownerNumber2
        : ownerNumber2 + "@s.whatsapp.net";
    }
    const remoteJid2 = msg.key?.remoteJid;
    const isGroup = remoteJid2?.endsWith("@g.us");
    let value3 = isGroup ? "Group" : "Private Chat";
    if (isGroup) {
      try {
        const catchResult = await sock.groupMetadata(remoteJid2).catch(() => null);
        if (catchResult?.subject) {
          value3 = catchResult.subject;
        }
      } catch {}
    }
    const caption =
      "*👁️ Anti-ViewOnce*\n\n" +
      ("*From:* @" + number + "\n") +
      ("*Chat:* " + value3 + "\n") +
      ("*Type:* " + (isGroup ? "Group" : "Private") + "\n") +
      ("*Time:* " + new Date().toLocaleString() + "\n\n") +
      ("> " + footer);
    const items = [remoteJid];
    if (value.imageMessage) {
      try {
        const stream = await downloadContentFromMessage(value.imageMessage, "image");
        let fromResult = Buffer.from([]);
        for await (const value4 of stream) {
          fromResult = Buffer.concat([fromResult, value4]);
        }
        const options = {
          image: fromResult,
          caption,
          mentions: items,
        };
        await sock.sendMessage(ownerNumber2, options);
        console.log("✅ View-once image from " + number + " forwarded to owner");
      } catch (err) {
        console.error("Error downloading image:", err);
      }
    } else if (value.videoMessage) {
      try {
        const stream = await downloadContentFromMessage(value.videoMessage, "video");
        let fromResult = Buffer.from([]);
        for await (const value4 of stream) {
          fromResult = Buffer.concat([fromResult, value4]);
        }
        const options = {
          video: fromResult,
          caption,
          mentions: items,
        };
        await sock.sendMessage(ownerNumber2, options);
        console.log("✅ View-once video from " + number + " forwarded to owner");
      } catch (err) {
        console.error("Error downloading video:", err);
      }
    } else if (value.audioMessage) {
      try {
        const stream = await downloadContentFromMessage(value.audioMessage, "audio");
        let fromResult = Buffer.from([]);
        for await (const value4 of stream) {
          fromResult = Buffer.concat([fromResult, value4]);
        }
        const options = {
          audio: fromResult,
          mimetype: value.audioMessage.mimetype || "audio/mpeg",
          ptt: value.audioMessage.ptt || false,
          caption,
        };
        await sock.sendMessage(ownerNumber2, options);
        console.log("✅ View-once audio from " + number + " forwarded to owner");
      } catch (err) {
        console.error("Error downloading audio:", err);
      }
    }
  } catch (err) {
    console.error("handleViewOnceMessage error:", err);
  }
}
module.exports = {
  command: "antiviewonce",
  aliases: ["avv", "antiview"],
  category: "owner",
  description: "Auto-forward view-once media to owner inbox",
  usage: ".antiviewonce on|off",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const enabled = await loadData();
    const option = args[0]?.toLowerCase();
    let ownerNumber2 = config.ownerNumber;
    if (!ownerNumber2.includes("@")) {
      ownerNumber2 = ownerNumber2.includes("@s.whatsapp.net")
        ? ownerNumber2
        : ownerNumber2 + "@s.whatsapp.net";
    }
    const number = ownerNumber2.split("@")[0];
    if (!option) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text:
            "*👁️ ANTI-VIEWONCE*\n\n" +
            ("*Status:* " + (enabled.enabled ? "✅ Enabled" : "❌ Disabled") + "\n") +
            ("*Owner:* @" + number + "\n\n") +
            "*Commands:*\n• *.antiviewonce on* — Enable\n• *.antiviewonce off* — Disable\n\nWhen enabled, all view-once images, videos, and voice notes sent in any chat will be:\n1️⃣ 👁️ Automatically reacted with 👁️ emoji\n2️⃣ 📨 Forwarded to the owner's inbox\n\n" +
            ("> " + footer),
          mentions: [ownerNumber2],
        },
        sendOptions,
      );
    }
    if (option === "on" || option === "enable" || option === "true") {
      await saveData({
        enabled: true,
      });
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text:
            "✅ *Anti-ViewOnce enabled!*\n\nNow when someone sends a view-once message:\n• 👁️ Bot will react with 👁️ emoji\n" +
            ("• 📨 Media will be forwarded to @" + number + "'s inbox\n\n") +
            ("> " + footer),
          mentions: [ownerNumber2],
        },
        sendOptions,
      );
    }
    if (option === "off" || option === "disable" || option === "false") {
      await saveData({
        enabled: false,
      });
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text:
            "❌ *Anti-ViewOnce disabled.*\n\nBot will no longer react to or forward view-once messages.\n\n" +
            ("> " + footer),
        },
        sendOptions,
      );
    }
    const content = {
      text: "❌ Invalid option. Use: *.antiviewonce on* or *.antiviewonce off*\n\n> " + footer,
    };
    const sendOptions = {
      quoted: msg,
    };
    return sock.sendMessage(chatId, content, sendOptions);
  },
  loadConfig: loadData,
  saveConfig: saveData,
};
module.exports.handleViewOnceMessage = handleViewOnceMessage;
