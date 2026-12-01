// Powered by Mr Frank
const lightweightStore = require("../utils/lightweight_store.js");
const fs = require("fs");
const { dataFile } = require("../utils/paths.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const flag = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL;
const dataFileResult = dataFile("antiedit.json");
const map = new Map();
function storeMessage(arg, arg2, arg3) {
  if (!arg || !arg2) {
    return;
  }
  if (!map.has(arg)) {
    map.set(arg, new Map());
  }
  const parsed = JSON.parse(JSON.stringify(arg3));
  map.get(arg).set(arg2, parsed);
  setTimeout(() => {
    const cached = map.get(arg);
    if (cached) {
      cached.delete(arg2);
      if (cached.size === 0) {
        map.delete(arg);
      }
    }
  }, 86400000);
}
function fn(arg, arg2) {
  return map.get(arg)?.get(arg2) ?? null;
}
async function fileHelper() {
  try {
    if (flag) {
      const getSetting = await lightweightStore.getSetting("global", "antiedit");
      return (
        getSetting || {
          mode: "false",
        }
      );
    } else {
      if (!fs.existsSync(dataFileResult)) {
        return {
          mode: "false",
        };
      }
      return JSON.parse(fs.readFileSync(dataFileResult, "utf-8"));
    }
  } catch {
    return {
      mode: "false",
    };
  }
}
async function fileHelper2(arg) {
  try {
    if (flag) {
      await lightweightStore.saveSetting("global", "antiedit", arg);
    } else {
      fs.writeFileSync(dataFileResult, JSON.stringify(arg, null, 2));
    }
  } catch (err) {
    console.error("Antiedit config save error:", err);
  }
}
async function handleEditedMessage(sock, msg) {
  try {
    const mode = await fileHelper();
    const text = mode.mode || "false";
    if (text === "false") {
      return;
    }
    const protocolMessage = msg.message?.protocolMessage;
    if (!protocolMessage?.editedMessage) {
      return;
    }
    const id = protocolMessage.key?.id;
    const remoteJid = msg.key?.remoteJid || protocolMessage.key?.remoteJid;
    const text2 = msg.key?.participant || msg.key?.remoteJid || "";
    if (!remoteJid || !id) {
      return;
    }
    const editedMessage = protocolMessage.editedMessage;
    const text3 =
      editedMessage.conversation ||
      editedMessage.extendedTextMessage?.text ||
      editedMessage.imageMessage?.caption ||
      editedMessage.videoMessage?.caption ||
      editedMessage.documentMessage?.caption ||
      "";
    if (!text3) {
      return;
    }
    const value = fn(remoteJid, id);
    const value2 = value
      ? value.message?.conversation ||
        value.message?.extendedTextMessage?.text ||
        value.message?.imageMessage?.caption ||
        value.message?.videoMessage?.caption ||
        value.message?.documentMessage?.caption ||
        ""
      : "";
    const text22 = value?.key?.participant || value?.key?.remoteJid || text2;
    const value3 = text22.split("@")[0];
    const value4 = text2.split("@")[0];
    const endsWith = remoteJid.endsWith("@g.us");
    const value5 = new Date().toLocaleString("en-US", {
      timeZone: process.env.TIMEZONE || "Africa/Harare",
      hour12: true,
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    const value6 =
      "*✏️ ANTI-EDIT ALERT ✏️*\n\n" +
      ("*👤 Sent By:* @" + value3 + "\n") +
      (endsWith && value4 !== value3 ? "*✏️ Edited By:* @" + value4 + "\n" : "") +
      ("*🕒 Time:* " + value5 + "\n") +
      (endsWith ? "*👥 Chat:* Group\n" : "*💬 Chat:* Private\n") +
      ("\n*📄 Old Message:*\n" +
        (value2 || "_Not available (bot was offline when message was sent)_") +
        "\n") +
      ("\n*📝 New Message:*\n" + text3);
    const value7 = sock.user.id.includes("@")
      ? sock.user.id
      : sock.user.id.split(":")[0] + "@s.whatsapp.net";
    const items = [...new Set([text22, text2].filter(Boolean))];
    if (text === "private") {
      const content = {
        text: value6,
        mentions: items,
      };
      await sock.sendMessage(value7, content);
    } else if (text === "chat" || text === "true") {
      const content = {
        text: value6,
        mentions: items,
      };
      await sock.sendMessage(remoteJid, content);
    }
    console.log(
      '[ANTIEDIT] Edit captured | old: "' + (value2 || "N/A") + '" → new: "' + text3 + '"',
    );
  } catch (err) {
    console.error("[ANTIEDIT] handleEditedMessage error:", err);
  }
}
module.exports = {
  command: "antiedit",
  aliases: ["ae"],
  category: "owner",
  description: "Track and forward edited messages",
  usage: ".antiedit on|chat|private|off",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const mode = await fileHelper();
    const text = mode.mode || "false";
    const value = args[0]?.toLowerCase();
    const value2 =
      text === "private" ? "🔒 PRIVATE" : text === "chat" || text === "true" ? "💬 CHAT" : "❌ OFF";
    if (!value) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text:
            "*✏️ ANTI-EDIT SETTINGS*\n\n" +
            ("*Current Status:* " + value2 + "\n\n") +
            "*Commands:*\n• *.antiedit on* — Enable (same chat)\n• *.antiedit private* — Forward edits to owner only\n• *.antiedit off* — Disable\n\n*Modes:*\n📌 *chat* — Show edited message in same chat\n🔒 *private* — Send only to owner's inbox",
        },
        sendOptions,
      );
    }
    if (value === "on" || value === "chat" || value === "true") {
      await fileHelper2({
        mode: "chat",
      });
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "✅ *Anti-edit enabled (CHAT MODE)*\n\nEdited messages will be reported in the same chat.",
        },
        sendOptions,
      );
    }
    if (value === "private") {
      await fileHelper2({
        mode: "private",
      });
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "🔒 *Anti-edit enabled (PRIVATE MODE)*\n\nEdited messages will be forwarded to the owner's inbox only.",
        },
        sendOptions,
      );
    }
    if (value === "off" || value === "false") {
      await fileHelper2({
        mode: "false",
      });
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "❌ *Anti-edit disabled.*\n\nEdited messages will no longer be tracked.",
        },
        sendOptions,
      );
    }
    const sendOptions = {
      quoted: msg,
    };
    return sock.sendMessage(
      chatId,
      {
        text: "❌ Invalid option. Use: *.antiedit on*, *.antiedit private*, or *.antiedit off*",
      },
      sendOptions,
    );
  },
  loadAntieditConfig: fileHelper,
  saveAntieditConfig: fileHelper2,
};
module.exports.storeMessage = storeMessage;
module.exports.handleEditedMessage = handleEditedMessage;
