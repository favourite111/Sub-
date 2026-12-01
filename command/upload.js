// Powered by Mr Frank
const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const axios = require("axios");
const form_data = require("form-data");
const fs_extra = require("fs-extra");
const path = require("path");
const os = require("os");
const config = require("../config.js");
const { sendButtons } = require("../utils/buttons.js");
const footer = config.footer;
const text = "https://i.postimg.cc/XNTmcqZ3/subzero-menu.png";
const options = {
  BASE_URL: "https://media.mrfrankofc.gleeze.com",
  API_KEY: "subzero",
  DEFAULT_PATH: "ice/",
};
function fn(includes) {
  const options2 = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/gif": ".gif",
    "image/webp": ".webp",
    "video/mp4": ".mp4",
    "video/quicktime": ".mov",
    "video/x-matroska": ".mkv",
    "video/x-msvideo": ".avi",
    "audio/mpeg": ".mp3",
    "audio/mp4": ".m4a",
    "audio/ogg": ".ogg",
    "audio/wav": ".wav",
    "application/pdf": ".pdf",
    "application/zip": ".zip",
    "application/x-zip-compressed": ".zip",
    "application/x-rar-compressed": ".rar",
    "application/json": ".json",
    "text/plain": ".txt",
    "text/javascript": ".js",
    "text/css": ".css",
    "text/html": ".html",
    "application/xml": ".xml",
    "application/vnd.ms-excel": ".xls",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
    "application/msword": ".doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  };
  for (const [item, item2] of Object.entries(options2)) {
    if (includes.includes(item)) {
      return item2;
    }
  }
  return ".bin";
}
function mathHelper(arg) {
  if (arg === 0) {
    return "0 Bytes";
  }
  const count = 1024;
  const items = ["Bytes", "KB", "MB", "GB"];
  const number = Math.floor(Math.log(arg) / Math.log(count));
  return parseFloat((arg / Math.pow(count, number)).toFixed(2)) + " " + items[number];
}
function fileHelper(filePath) {
  if (filePath && fs_extra.existsSync(filePath)) {
    try {
      fs_extra.unlinkSync(filePath);
    } catch (err) {
      console.error("Temp file cleanup failed:", err);
    }
  }
}
module.exports = {
  command: "cdn",
  aliases: ["upload", "cdnup", "cdn-upload"],
  category: "utility",
  description: "Upload files to CDN with custom names",
  usage: ".cdn <filename> (reply to media)",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    let filePath = null;
    const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const stanzaId = msg.message?.extendedTextMessage?.contextInfo?.stanzaId;
    if (!quotedMessage || !stanzaId) {
      const content = {
        text:
          "╭━━━〔 *📤 CDN UPLOADER* 〕━━━┈\n┃\n┃ ⬆️ *Please reply to a media file*\n┃\n┣━━━〔 *📋 USAGE* 〕━━━┈\n┃\n┃ • Reply to any media with .cdn\n┃ • Optional: .cdn filename\n┃\n┣━━━〔 *✨ EXAMPLES* 〕━━━┈\n┃\n┃ • .cdn (reply to image)\n┃ • .cdn myphoto (reply to image)\n┃ • .cdn video123 (reply to video)\n┃\n┣━━━〔 *ℹ️ INFO* 〕━━━┈\n┃\n┃ Supported formats:\n┃ Images, Videos, Audio, PDF, \n┃ Documents, Archives, and more\n┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━┈\n> " +
          footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(chatId, content, sendOptions);
    }
    const items = ["imageMessage", "videoMessage", "audioMessage", "documentMessage"];
    const found = items.find((item) => quotedMessage[item]);
    if (!found) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "❌ *Please reply to a valid media file (image, video, audio, or document).*",
        },
        sendOptions,
      );
    }
    const content = {
      text: "⬆️",
      key: msg.key,
    };
    const options2 = {
      react: content,
    };
    await sock.sendMessage(chatId, options2);
    try {
      const mimetype = quotedMessage[found];
      const text2 = mimetype.mimetype || "";
      const content2 = {
        text: "📤 *Uploading to CDN...*\n\n📁 *Type:* " + text2 + "\n⏳ Please wait...",
      };
      const sendOptions = {
        quoted: msg,
      };
      const sentMessage = await sock.sendMessage(chatId, content2, sendOptions);
      const options3 = {
        remoteJid: chatId,
        id: stanzaId,
        fromMe: false,
        participant:
          msg.message?.extendedTextMessage?.contextInfo?.participant || msg.key.participant,
      };
      const pollMessage = {
        key: options3,
        message: quotedMessage,
      };
      const downloadMediaMessageResult = await downloadMediaMessage(pollMessage, "buffer", {});
      if (!downloadMediaMessageResult) {
        throw new Error("Failed to download media");
      }
      const value = mathHelper(downloadMediaMessageResult.length);
      const content3 = {
        text:
          "📤 *Uploading to CDN...*\n\n📁 *Type:* " +
          text2 +
          "\n📦 *Size:* " +
          value +
          "\n\n⏳ Uploading...",
        edit: sentMessage.key,
      };
      await sock.sendMessage(chatId, content3);
      filePath = path.join(os.tmpdir(), "cdn_" + Date.now());
      fs_extra.writeFileSync(filePath, downloadMediaMessageResult);
      const value2 = fn(text2);
      let value3;
      const trimmed = args.join(" ").trim();
      if (trimmed && trimmed.length > 0) {
        const replaced = trimmed.replace(/[^\w.-]/g, "_");
        value3 = "" + replaced + value2;
      } else {
        const text3 = text2.split("/")[0] || "file";
        value3 = text3 + "_" + Date.now() + value2;
      }
      const form_data2 = new form_data();
      form_data2.append("file", fs_extra.createReadStream(filePath), value3);
      form_data2.append("path", options.DEFAULT_PATH);
      const response = await axios.post(options.BASE_URL + "/upload", form_data2, {
        headers: {
          ...form_data2.getHeaders(),
          "X-API-Key": options.API_KEY,
        },
        timeout: 60000,
        maxContentLength: 104857600,
      });
      if (!response.data?.success) {
        throw new Error(response.data?.message || "Upload failed");
      }
      const url = response.data.cdnUrl || response.data.url;
      const options4 = {
        delete: sentMessage.key,
      };
      await sock.sendMessage(chatId, options4);
      const text3 =
        "╭━━━〔 *📤 UPLOAD SUCCESS* 〕━━━┈\n┃\n┃ ✅ *File uploaded successfully!*\n┃\n┣━━━〔 *📊 STATISTICS* 〕━━━┈\n┃\n" +
        ("┃ 🔖 *Filename:* `" + value3 + "`\n") +
        ("┃ 📦 *Size:* " + value + "\n") +
        ("┃ 📁 *Type:* " + (text2.split("/")[1]?.toUpperCase() || "Unknown") + "\n") +
        "┃\n┣━━━〔 *🔗 CDN URL* 〕━━━┈\n┃\n" +
        ("┃ `" + url + "`\n") +
        "┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━┈";
      const content4 = {
        name: "cta_copy",
        text: "📋 Copy URL",
        copy_code: url,
      };
      const content5 = {
        name: "cta_url",
        text: "🌐 Open File",
        url,
      };
      const content6 = {
        text: text3,
        footer,
        buttons: [content4, content5],
      };
      await sendButtons(sock, chatId, content6, msg);
      const content7 = {
        text: "✅",
        key: msg.key,
      };
      const options5 = {
        react: content7,
      };
      await sock.sendMessage(chatId, options5);
    } catch (err) {
      console.error("CDN Upload Error:", err);
      const content2 = {
        text: "❌",
        key: msg.key,
      };
      const options3 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options3);
      let message = err.message;
      if (err.code === "ECONNABORTED") {
        message = "Upload timeout. File may be too large.";
      } else if (err.response?.status === 413) {
        message = "File too large (max 100MB).";
      } else if (err.response?.status === 401) {
        message = "Invalid API key.";
      } else if (err.response?.status === 403) {
        message = "Access forbidden.";
      }
      const content3 = {
        text: "❌ *Upload Failed*\n\nError: " + message + "\n\n> " + footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content3, sendOptions);
    } finally {
      if (filePath) {
        fileHelper(filePath);
      }
    }
  },
};
