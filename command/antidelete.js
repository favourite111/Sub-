// Powered by Mr Frank
const fs = require("fs");
const path = require("path");
const { dataFile } = require("../utils/paths.js");
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
const { writeFile } = require("fs/promises");
const lightweightStore = require("../utils/lightweight_store.js");
const map = new Map();
const dataFileResult = dataFile("antidelete.json");
const joinedPath = path.join(process.cwd(), "temp");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const flag = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL;
if (!fs.existsSync(joinedPath)) {
  fs.mkdirSync(joinedPath, {
    recursive: true,
  });
}
const callback = (pathPart) => {
  try {
    const readdirSyncResult = fs.readdirSync(pathPart);
    let count = 0;
    for (const value of readdirSyncResult) {
      const joinedPath2 = path.join(pathPart, value);
      if (fs.statSync(joinedPath2).isFile()) {
        count += fs.statSync(joinedPath2).size;
      }
    }
    return count / 1048576;
  } catch (err) {
    console.error("Error getting folder size:", err);
    return 0;
  }
};
const callback2 = () => {
  try {
    const callbackResult = callback(joinedPath);
    if (callbackResult > 200) {
      const readdirSyncResult = fs.readdirSync(joinedPath);
      for (const value of readdirSyncResult) {
        const joinedPath2 = path.join(joinedPath, value);
        fs.unlinkSync(joinedPath2);
      }
    }
  } catch (err) {
    console.error("Temp cleanup error:", err);
  }
};
setInterval(callback2, 60000);
async function fileHelper() {
  try {
    if (flag) {
      const getSetting = await lightweightStore.getSetting("global", "antidelete");
      return (
        getSetting || {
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
async function fileHelper2(arg) {
  try {
    if (flag) {
      await lightweightStore.saveSetting("global", "antidelete", arg);
    } else {
      fs.writeFileSync(dataFileResult, JSON.stringify(arg, null, 2));
    }
  } catch (err) {
    console.error("Config save error:", err);
  }
}
async function storeMessage(sock, msg) {
  try {
    const enabled = await fileHelper();
    if (!enabled.enabled) {
      return;
    }
    if (!msg.key?.id) {
      return;
    }
    const id = msg.key.id;
    let text = "";
    let text2 = "";
    let text3 = "";
    let flag2 = false;
    const remoteJid = msg.key.participant || msg.key.remoteJid;
    const message =
      msg.message?.viewOnceMessageV2?.message || msg.message?.viewOnceMessage?.message;
    if (message) {
      if (message.imageMessage) {
        text2 = "image";
        text = message.imageMessage.caption || "";
        const stream = await downloadContentFromMessage(message.imageMessage, "image");
        let fromResult = Buffer.from([]);
        for await (const value of stream) {
          fromResult = Buffer.concat([fromResult, value]);
        }
        text3 = path.join(joinedPath, id + ".jpg");
        await writeFile(text3, fromResult);
        flag2 = true;
      } else if (message.videoMessage) {
        text2 = "video";
        text = message.videoMessage.caption || "";
        const stream = await downloadContentFromMessage(message.videoMessage, "video");
        let fromResult = Buffer.from([]);
        for await (const value of stream) {
          fromResult = Buffer.concat([fromResult, value]);
        }
        text3 = path.join(joinedPath, id + ".mp4");
        await writeFile(text3, fromResult);
        flag2 = true;
      }
    } else if (msg.message?.conversation) {
      text = msg.message.conversation;
    } else if (msg.message?.extendedTextMessage?.text) {
      text = msg.message.extendedTextMessage.text;
    } else if (msg.message?.imageMessage) {
      text2 = "image";
      text = msg.message.imageMessage.caption || "";
      const stream = await downloadContentFromMessage(msg.message.imageMessage, "image");
      let fromResult = Buffer.from([]);
      for await (const value of stream) {
        fromResult = Buffer.concat([fromResult, value]);
      }
      text3 = path.join(joinedPath, id + ".jpg");
      await writeFile(text3, fromResult);
    } else if (msg.message?.stickerMessage) {
      text2 = "sticker";
      const stream = await downloadContentFromMessage(msg.message.stickerMessage, "sticker");
      let fromResult = Buffer.from([]);
      for await (const value of stream) {
        fromResult = Buffer.concat([fromResult, value]);
      }
      text3 = path.join(joinedPath, id + ".webp");
      await writeFile(text3, fromResult);
    } else if (msg.message?.videoMessage) {
      text2 = "video";
      text = msg.message.videoMessage.caption || "";
      const stream = await downloadContentFromMessage(msg.message.videoMessage, "video");
      let fromResult = Buffer.from([]);
      for await (const value of stream) {
        fromResult = Buffer.concat([fromResult, value]);
      }
      text3 = path.join(joinedPath, id + ".mp4");
      await writeFile(text3, fromResult);
    } else if (msg.message?.audioMessage) {
      text2 = "audio";
      const text4 = msg.message.audioMessage.mimetype || "";
      const value = text4.includes("mpeg") ? "mp3" : text4.includes("ogg") ? "ogg" : "mp3";
      const stream = await downloadContentFromMessage(msg.message.audioMessage, "audio");
      let fromResult = Buffer.from([]);
      for await (const value2 of stream) {
        fromResult = Buffer.concat([fromResult, value2]);
      }
      text3 = path.join(joinedPath, id + "." + value);
      await writeFile(text3, fromResult);
    }
    map.set(id, {
      content: text,
      mediaType: text2,
      mediaPath: text3,
      sender: remoteJid,
      group: msg.key.remoteJid.endsWith("@g.us") ? msg.key.remoteJid : null,
      timestamp: new Date().toISOString(),
    });
    if (flag2 && text2 && fs.existsSync(text3)) {
      try {
        const text4 = sock.user.id.split(":")[0] + "@s.whatsapp.net";
        const value = remoteJid.split("@")[0];
        const options = {
          caption: "*Anti-ViewOnce " + text2 + "*\nFrom: @" + value,
          mentions: [remoteJid],
        };
        const options2 = options;
        if (text2 === "image") {
          const options3 = {
            url: text3,
          };
          const options4 = {
            image: options3,
            ...options2,
          };
          await sock.sendMessage(text4, options4);
        } else if (text2 === "video") {
          const options3 = {
            url: text3,
          };
          const options4 = {
            video: options3,
            ...options2,
          };
          await sock.sendMessage(text4, options4);
        }
        try {
          fs.unlinkSync(text3);
        } catch {}
      } catch (err) {}
    }
  } catch (err) {
    console.error("storeMessage error:", err);
  }
}
async function handleMessageRevocation(sock, msg) {
  try {
    const enabled = await fileHelper();
    if (!enabled.enabled) {
      return;
    }
    const id = msg.message.protocolMessage.key.id;
    const remoteJid = msg.participant || msg.key.participant || msg.key.remoteJid;
    const text = sock.user.id.split(":")[0] + "@s.whatsapp.net";
    if (remoteJid.includes(sock.user.id) || remoteJid === text) {
      return;
    }
    const cached = map.get(id);
    if (!cached) {
      return;
    }
    const sender = cached.sender;
    const value = sender.split("@")[0];
    const value2 = cached.group ? (await sock.groupMetadata(cached.group)).subject : "";
    const value3 = new Date().toLocaleString("en-US", {
      timeZone: process.env.TIMEZONE || "Asia/Karachi",
      hour12: true,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
    let value4 =
      "*🔰 ANTIDELETE REPORT 🔰*\n\n" +
      ("*🗑️ Deleted By:* @" + remoteJid.split("@")[0] + "\n") +
      ("*👤 Sender:* @" + value + "\n") +
      ("*📱 Number:* " + sender + "\n") +
      ("*🕒 Time:* " + value3 + "\n");
    if (value2) {
      value4 += "*👥 Group:* " + value2 + "\n";
    }
    if (cached.content) {
      value4 += "\n*💬 Deleted Message:*\n" + cached.content;
    }
    const content = {
      text: value4,
      mentions: [remoteJid, sender],
    };
    await sock.sendMessage(text, content);
    if (cached.mediaType && fs.existsSync(cached.mediaPath)) {
      const options = {
        caption: "*Deleted " + cached.mediaType + "*\nFrom: @" + value,
        mentions: [sender],
      };
      const options2 = options;
      try {
        switch (cached.mediaType) {
          case "image":
            const options3 = {
              url: cached.mediaPath,
            };
            const options4 = {
              image: options3,
              ...options2,
            };
            await sock.sendMessage(text, options4);
            break;
          case "sticker":
            const options5 = {
              url: cached.mediaPath,
            };
            const options6 = {
              sticker: options5,
              ...options2,
            };
            await sock.sendMessage(text, options6);
            break;
          case "video":
            const options7 = {
              url: cached.mediaPath,
            };
            const options8 = {
              video: options7,
              ...options2,
            };
            await sock.sendMessage(text, options8);
            break;
          case "audio":
            const options9 = {
              url: cached.mediaPath,
            };
            const options10 = {
              audio: options9,
              mimetype: "audio/mpeg",
              ptt: false,
              ...options2,
            };
            await sock.sendMessage(text, options10);
            break;
        }
      } catch (err) {
        const content2 = {
          text: "⚠️ Error sending media: " + err.message,
        };
        await sock.sendMessage(text, content2);
      }
      try {
        fs.unlinkSync(cached.mediaPath);
      } catch (err) {
        console.error("Media cleanup error:", err);
      }
    }
    map.delete(id);
  } catch (err) {
    console.error("handleMessageRevocation error:", err);
  }
}
module.exports = {
  command: "antidelete",
  aliases: ["antidel", "adel"],
  category: "owner",
  description: "Enable or disable antidelete feature to track deleted messages",
  usage: ".antidelete <on|off>",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const enabled = await fileHelper();
    const value = args[0]?.toLowerCase();
    if (!value) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "*🔰 ANTIDELETE SETUP 🔰*\n\n" +
            ("*Current Status:* " + (enabled.enabled ? "✅ Enabled" : "❌ Disabled") + "\n") +
            ("*Storage:* " + (flag ? "Database" : "File System") + "\n\n") +
            "*Commands:*\n• `.antidelete on` - Enable\n• `.antidelete off` - Disable\n\n*Features:*\n• Track deleted messages\n• Save deleted media\n• Auto-save ViewOnce media\n• Send reports to owner",
        },
        sendOptions,
      );
      return;
    }
    if (value === "on") {
      enabled.enabled = true;
      await fileHelper2(enabled);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "✅ *Antidelete enabled!*\n\n" +
            ("Storage: " + (flag ? "Database" : "File System") + "\n\n") +
            "The bot will now:\n• Track all messages\n• Monitor deleted messages\n• Save ViewOnce media\n• Send deletion reports to owner",
        },
        sendOptions,
      );
    } else if (value === "off") {
      enabled.enabled = false;
      await fileHelper2(enabled);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *Antidelete disabled!*\n\nThe bot will no longer track deleted messages.",
        },
        sendOptions,
      );
    } else {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *Invalid command*\n\nUse: `.antidelete on/off`",
        },
        sendOptions,
      );
    }
  },
  handleMessageRevocation,
  storeMessage,
  loadAntideleteConfig: fileHelper,
  saveAntideleteConfig: fileHelper2,
};
module.exports.storeMessage = storeMessage;
module.exports.handleMessageRevocation = handleMessageRevocation;
