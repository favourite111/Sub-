// Powered by Mr Frank
const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const axios = require("axios");
const form_data = require("form-data");
const { fromBuffer: fileTypeFromBuffer } = require("file-type");
const { sendButtons } = require("../utils/buttons.js");
const config = require("../config.js");
async function fn(arg, arg2) {
  const options = {
    logger: arg2.logger,
    reuploadRequest: arg2.updateMediaMessage,
  };
  return await downloadMediaMessage(arg, "buffer", {}, options);
}
function fn2(msg) {
  const contextInfo = msg.message?.extendedTextMessage?.contextInfo;
  if (!contextInfo?.quotedMessage) {
    return null;
  }
  const messageKey = {
    remoteJid: msg.key.remoteJid,
    fromMe: false,
    id: contextInfo.stanzaId,
    participant: contextInfo.participant,
  };
  const pollMessage = {
    key: messageKey,
    message: contextInfo.quotedMessage,
  };
  return pollMessage;
}
module.exports = {
  command: "tourl",
  aliases: ["mediaurl", "geturl"],
  category: "tools",
  description: "Upload media and get a direct URL (via Catbox)",
  usage: ".tourl (reply to any media)",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      let value = null;
      if (
        msg.message?.imageMessage ||
        msg.message?.videoMessage ||
        msg.message?.audioMessage ||
        msg.message?.stickerMessage ||
        msg.message?.documentMessage
      ) {
        value = msg;
      }
      if (!value) {
        const value2 = fn2(msg);
        if (value2) {
          value = value2;
        }
      }
      if (!value) {
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(
          chatId,
          {
            text: "📤 *To URL Uploader*\n\nReply to any media (image, video, audio, sticker, document) with `.tourl`",
          },
          sendOptions,
        );
      }
      const content = {
        text: "⬆️",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const length = await fn(value, sock);
      if (!length) {
        throw new Error("Failed to download media");
      }
      if (length.length > 209715200) {
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(
          chatId,
          {
            text: "❌ File exceeds 200 MB limit.",
          },
          sendOptions,
        );
      }
      const fileTypeFromBufferResult = await fileTypeFromBuffer(length);
      if (!fileTypeFromBufferResult) {
        throw new Error("Could not detect file type");
      }
      const form_data2 = new form_data();
      form_data2.append("reqtype", "fileupload");
      form_data2.append("fileToUpload", length, "upload." + fileTypeFromBufferResult.ext);
      const response = await axios.post("https://catbox.moe/user/api.php", form_data2, {
        headers: form_data2.getHeaders(),
        timeout: 60000,
      });
      const data = response.data;
      if (typeof data !== "string" || !data.startsWith("https://")) {
        throw new Error("Upload returned invalid URL");
      }
      const formatted = (length.length / 1024 / 1024).toFixed(2);
      await sendButtons(
        sock,
        chatId,
        {
          text:
            "✅ *Upload Successful!*\n\n" +
            ("🔗 *URL:* `" + data + "`\n") +
            ("📦 *Size:* " + formatted + " MB\n") +
            ("📁 *Type:* " + fileTypeFromBufferResult.mime),
          footer: config.footer,
          buttons: [
            {
              name: "cta_copy",
              text: "📋 Copy URL",
              copy_code: data,
            },
            {
              name: "cta_url",
              text: "🌐 Open URL",
              url: data,
            },
          ],
        },
        msg,
      );
      const content2 = {
        text: "✅",
        key: msg.key,
      };
      const options2 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options2);
    } catch (err) {
      console.error("tourl error:", err);
      const content = {
        text: "❌",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const content2 = {
        text: "❌ Upload failed: " + err.message,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content2, sendOptions);
    }
  },
};
