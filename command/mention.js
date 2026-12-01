// Powered by Mr Frank
const fs = require("fs");
const path = require("path");
const { dataFile } = require("../utils/paths.js");
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
const lightweightStore = require("../utils/lightweight_store.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const flag = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL;
const dataFileResult = dataFile("mention.json");
async function fileHelper() {
  try {
    if (flag) {
      const getSettingResult = await lightweightStore.getSetting("global", "mention");
      if (
        getSettingResult &&
        typeof getSettingResult.assetPath === "string" &&
        getSettingResult.assetPath.endsWith("assets/mention_default.webp")
      ) {
        const options = {
          enabled: !!getSettingResult.enabled,
          assetPath: "",
          type: "text",
        };
        return options;
      }
      return (
        getSettingResult || {
          enabled: false,
          assetPath: "",
          type: "text",
        }
      );
    } else {
      const fileContents = fs.readFileSync(dataFileResult, "utf8");
      const parsed = JSON.parse(fileContents);
      if (
        parsed &&
        typeof parsed.assetPath === "string" &&
        parsed.assetPath.endsWith("assets/mention_default.webp")
      ) {
        const options = {
          enabled: !!parsed.enabled,
          assetPath: "",
          type: "text",
        };
        return options;
      }
      return parsed;
    }
  } catch {
    return {
      enabled: false,
      assetPath: "",
      type: "text",
    };
  }
}
async function fileHelper2(arg) {
  if (flag) {
    await lightweightStore.saveSetting("global", "mention", arg);
  } else {
    const joinedPath = path.join(process.cwd(), "data");
    if (!fs.existsSync(joinedPath)) {
      fs.mkdirSync(joinedPath, {
        recursive: true,
      });
    }
    fs.writeFileSync(dataFileResult, JSON.stringify(arg, null, 2));
  }
}
async function fileHelper3(assetPath) {
  try {
    const joinedPath = path.join(process.cwd(), assetPath.assetPath);
    if (assetPath.assetPath.endsWith("mention_default.webp") && !fs.existsSync(joinedPath)) {
      const joinedPath2 = path.join(process.cwd(), "assets", "stickintro.webp");
      if (fs.existsSync(joinedPath2)) {
        fs.copyFileSync(joinedPath2, joinedPath);
      } else {
        const dirnameResult = path.dirname(joinedPath);
        if (!fs.existsSync(dirnameResult)) {
          fs.mkdirSync(dirnameResult, {
            recursive: true,
          });
        }
        fs.writeFileSync(
          joinedPath.replace(".webp", ".txt"),
          "Default mention sticker not available",
        );
      }
    }
  } catch (err) {
    console.warn("ensureDefaultSticker failed:", err?.message || err);
  }
}
async function handleMentionDetection(sock, endsWith, msg) {
  try {
    if (msg.key?.fromMe) {
      return;
    }
    if (!endsWith?.endsWith("@g.us")) {
      return;
    }
    const value = await fileHelper();
    await fileHelper3(value);
    if (!value.enabled) {
      return;
    }
    const text = sock.user?.id || sock.user?.jid || "";
    if (!text) {
      return;
    }
    const replace = text.split("@")[0].split(":")[0];
    const items = [replace + "@s.whatsapp.net", replace + "@whatsapp.net", text];
    const options = msg.message || {};
    const filtered = [
      options.extendedTextMessage?.contextInfo,
      options.imageMessage?.contextInfo,
      options.videoMessage?.contextInfo,
      options.documentMessage?.contextInfo,
      options.stickerMessage?.contextInfo,
      options.buttonsResponseMessage?.contextInfo,
      options.listResponseMessage?.contextInfo,
    ].filter(Boolean);
    let items2 = [];
    for (const mentionedJid of filtered) {
      if (Array.isArray(mentionedJid.mentionedJid)) {
        items2 = items2.concat(mentionedJid.mentionedJid);
      }
    }
    const filtered2 = [options.extendedTextMessage?.mentionedJid, options.mentionedJid].filter(
      Array.isArray,
    );
    for (const value2 of filtered2) {
      items2 = items2.concat(value2);
    }
    if (!items2.length) {
      const text2 = (
        options.conversation ||
        options.extendedTextMessage?.text ||
        options.imageMessage?.caption ||
        options.videoMessage?.caption ||
        ""
      ).toString();
      if (text2) {
        const replaced = replace.replace(/[-\s]/g, "");
        const regExp = new RegExp("@?" + replaced + "\b");
        if (!regExp.test(text2.replace(/\s+/g, ""))) {
          return;
        }
      } else {
        return;
      }
    }
    const someResult = items2.some((item) => items.includes(item));
    if (!someResult) {
      return;
    }
    if (!value.assetPath) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        endsWith,
        {
          text: "Hi",
        },
        sendOptions,
      );
      return;
    }
    const joinedPath = path.join(process.cwd(), value.assetPath);
    if (!fs.existsSync(joinedPath)) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        endsWith,
        {
          text: "Hi",
        },
        sendOptions,
      );
      return;
    }
    try {
      if (value.type === "sticker") {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          endsWith,
          {
            sticker: fs.readFileSync(joinedPath),
          },
          sendOptions,
        );
        return;
      }
      const options2 = {};
      if (value.type === "image") {
        options2.image = fs.readFileSync(joinedPath);
      } else if (value.type === "video") {
        options2.video = fs.readFileSync(joinedPath);
        if (value.gifPlayback) {
          options2.gifPlayback = true;
        }
      } else if (value.type === "audio") {
        options2.audio = fs.readFileSync(joinedPath);
        if (value.mimetype) {
          options2.mimetype = value.mimetype;
        } else {
          options2.mimetype = "audio/mpeg";
        }
        if (typeof value.ptt === "boolean") {
          options2.ptt = value.ptt;
        }
      } else if (value.type === "text") {
        options2.text = fs.readFileSync(joinedPath, "utf8");
      } else {
        options2.text = "Hi";
      }
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(endsWith, options2, sendOptions);
    } catch (err) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        endsWith,
        {
          text: "Hi",
        },
        sendOptions,
      );
    }
  } catch (err) {
    console.error("handleMentionDetection error:", err);
  }
}
async function sendHelper(sock, arg, message, arg2) {
  const sendOptions = {
    quoted: message,
  };
  if (!arg2) {
    return sock.sendMessage(
      arg,
      {
        text: "❌ *Only Owner or Sudo can use this command*",
      },
      sendOptions,
    );
  }
  const contextInfo = message.message?.extendedTextMessage?.contextInfo;
  const quotedMessage = contextInfo?.quotedMessage;
  const sendOptions2 = {
    quoted: message,
  };
  if (!quotedMessage) {
    return sock.sendMessage(
      arg,
      {
        text: "❌ *Reply to a message or media*\n\nSupported: text, sticker, image, video, audio",
      },
      sendOptions2,
    );
  }
  let text = "sticker";
  let length;
  let value;
  const sendOptions3 = {
    quoted: message,
  };
  if (quotedMessage.stickerMessage) {
    value = "stickerMessage";
    text = "sticker";
  } else if (quotedMessage.imageMessage) {
    value = "imageMessage";
    text = "image";
  } else if (quotedMessage.videoMessage) {
    value = "videoMessage";
    text = "video";
  } else if (quotedMessage.audioMessage) {
    value = "audioMessage";
    text = "audio";
  } else if (quotedMessage.documentMessage) {
    value = "documentMessage";
    text = "file";
  } else if (quotedMessage.conversation || quotedMessage.extendedTextMessage?.text) {
    text = "text";
  } else {
    return sock.sendMessage(
      arg,
      {
        text: "❌ *Unsupported media type*\n\nReply to: text, sticker, image, video, or audio",
      },
      sendOptions3,
    );
  }
  if (text === "text") {
    length = Buffer.from(
      quotedMessage.conversation || quotedMessage.extendedTextMessage?.text || "",
      "utf8",
    );
    const sendOptions4 = {
      quoted: message,
    };
    if (!length.length) {
      return sock.sendMessage(
        arg,
        {
          text: "❌ *Empty text*",
        },
        sendOptions4,
      );
    }
  } else {
    try {
      const value2 = quotedMessage[value];
      if (!value2) {
        throw new Error("No media");
      }
      const value3 = text === "sticker" ? "sticker" : text;
      const stream = await downloadContentFromMessage(value2, value3);
      const items = [];
      for await (const value4 of stream) {
        items.push(value4);
      }
      length = Buffer.concat(items);
    } catch (err) {
      console.error("download error", err);
      const sendOptions4 = {
        quoted: message,
      };
      return sock.sendMessage(
        arg,
        {
          text: "❌ *Failed to download media*",
        },
        sendOptions4,
      );
    }
  }
  if (length.length > 1048576) {
    const sendOptions4 = {
      quoted: message,
    };
    return sock.sendMessage(
      arg,
      {
        text: "❌ *File too large*\n\nMaximum size: 1 MB",
      },
      sendOptions4,
    );
  }
  let text2 = (value ? quotedMessage[value]?.mimetype : undefined) || "";
  const flag2 = !!quotedMessage.audioMessage?.ptt;
  const flag3 = !!quotedMessage.videoMessage?.gifPlayback;
  let text3 = "bin";
  if (text === "sticker") {
    text3 = "webp";
  } else if (text === "image") {
    text3 = text2.includes("png") ? "png" : "jpg";
  } else if (text === "video") {
    text3 = "mp4";
  } else if (text === "audio") {
    if (text2.includes("ogg") || text2.includes("opus")) {
      text3 = "ogg";
      text2 = "audio/ogg; codecs=opus";
    } else if (text2.includes("mpeg") || text2.includes("mp3")) {
      text3 = "mp3";
      text2 = "audio/mpeg";
    } else if (text2.includes("aac")) {
      text3 = "aac";
      text2 = "audio/aac";
    } else if (text2.includes("wav")) {
      text3 = "wav";
      text2 = "audio/wav";
    } else if (text2.includes("m4a") || text2.includes("mp4")) {
      text3 = "m4a";
      text2 = "audio/mp4";
    } else {
      text3 = "mp3";
      text2 = "audio/mpeg";
    }
  } else if (text === "text") {
    text3 = "txt";
  }
  const assetPath = await fileHelper();
  try {
    const joinedPath = path.join(process.cwd(), "assets");
    if (fs.existsSync(joinedPath)) {
      const readdirSyncResult = fs.readdirSync(joinedPath);
      for (const startsWith of readdirSyncResult) {
        if (startsWith.startsWith("mention_custom.")) {
          try {
            fs.unlinkSync(path.join(joinedPath, startsWith));
          } catch {}
        }
      }
    }
    if (
      assetPath.assetPath &&
      assetPath.assetPath.startsWith("assets/") &&
      !assetPath.assetPath.endsWith("mention_default.webp")
    ) {
      const joinedPath2 = path.join(process.cwd(), assetPath.assetPath);
      if (fs.existsSync(joinedPath2)) {
        try {
          fs.unlinkSync(joinedPath2);
        } catch {}
      }
    }
  } catch (err) {
    console.warn("cleanup previous assets failed:", err?.message || err);
  }
  const text4 = "mention_custom." + text3;
  const joinedPath = path.join(process.cwd(), "assets");
  if (!fs.existsSync(joinedPath)) {
    fs.mkdirSync(joinedPath, {
      recursive: true,
    });
  }
  const joinedPath2 = path.join(joinedPath, text4);
  try {
    fs.writeFileSync(joinedPath2, length);
  } catch (err) {
    console.error("write error", err);
    const sendOptions4 = {
      quoted: message,
    };
    return sock.sendMessage(
      arg,
      {
        text: "❌ *Failed to save file*",
      },
      sendOptions4,
    );
  }
  const value2 = await fileHelper();
  value2.assetPath = path.join("assets", text4);
  value2.type = text;
  if (text === "audio") {
    value2.mimetype = text2;
  }
  if (text === "audio") {
    value2.ptt = flag2;
  }
  if (text === "video") {
    value2.gifPlayback = flag3;
  }
  await fileHelper2(value2);
  const content = {
    text:
      "✅ *Mention reply updated!*\n\nType: " +
      text +
      "\nStorage: " +
      (flag ? "Database" : "File System"),
  };
  const sendOptions4 = {
    quoted: message,
  };
  return sock.sendMessage(arg, content, sendOptions4);
}
module.exports = {
  command: "mention",
  aliases: ["setmention", "mentionreply"],
  category: "owner",
  description: "Toggle or set custom mention reply",
  usage: ".mention <on|off> or .setmention (reply to media)",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const search = args[0]?.toLowerCase();
    if (!search || !["on", "off"].includes(search)) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "❌ *Invalid usage*\n\nUsage: `.mention on|off`",
        },
        sendOptions,
      );
    }
    const enabled = await fileHelper();
    enabled.enabled = search === "on";
    await fileHelper2(enabled);
    const content = {
      text:
        "✅ *Mention reply " +
        (enabled.enabled ? "enabled" : "disabled") +
        "*\n\nStorage: " +
        (flag ? "Database" : "File System"),
    };
    const sendOptions = {
      quoted: msg,
    };
    return sock.sendMessage(chatId, content, sendOptions);
  },
  handleMentionDetection,
  setMentionCommand: sendHelper,
};
module.exports.handleMentionDetection = handleMentionDetection;
