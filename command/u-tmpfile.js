// Powered by Mr Frank
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
const fs = require("fs");
const path = require("path");
const { uploadToTmpfiles } = require("../utils/uploaders.js");
module.exports = {
  command: "tmpfiles",
  aliases: ["tmpf", "tfiles"],
  category: "upload",
  description: "Upload to Tmpfiles.org (temporary)",
  usage: ".tmpfiles (reply to media or caption on media)",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const documentMessage =
        msg.message?.imageMessage ||
        msg.message?.videoMessage ||
        msg.message?.stickerMessage ||
        msg.message?.documentMessage;
      const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      if (!documentMessage && !quotedMessage) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "⚠️ Please send media with caption or reply to media!",
          },
          sendOptions,
        );
        return;
      }
      const value = documentMessage ? msg.message : quotedMessage;
      const found = Object.keys(value).find((item) =>
        ["imageMessage", "videoMessage", "stickerMessage", "documentMessage"].includes(item),
      );
      if (!found) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "⚠️ Unsupported media type!",
          },
          sendOptions,
        );
        return;
      }
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "Uploading to Tmpfiles...",
        },
        sendOptions,
      );
      const value2 = found === "stickerMessage" ? "sticker" : found.replace("Message", "");
      const stream = await downloadContentFromMessage(value[found], value2);
      let fromResult = Buffer.from([]);
      for await (const value3 of stream) {
        fromResult = Buffer.concat([fromResult, value3]);
      }
      let text = "bin";
      if (found === "imageMessage") {
        text = "jpg";
      } else if (found === "videoMessage") {
        text = "mp4";
      } else if (found === "stickerMessage") {
        text = "webp";
      } else if (value[found].fileName) {
        text = value[found].fileName.split(".").pop() || "bin";
      }
      const joinedPath = path.join("./temp");
      if (!fs.existsSync(joinedPath)) {
        fs.mkdirSync(joinedPath, {
          recursive: true,
        });
      }
      const joinedPath2 = path.join(joinedPath, "tmpfiles_" + Date.now() + "." + text);
      fs.writeFileSync(joinedPath2, fromResult);
      const uploadToTmpfilesResult = await uploadToTmpfiles(joinedPath2);
      const content = {
        text:
          "✅ *Tmpfiles Upload Success!*\n\n🔗 Direct: " +
          uploadToTmpfilesResult.url +
          "\n📄 Page: " +
          uploadToTmpfilesResult.page_url,
      };
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions2);
      fs.unlinkSync(joinedPath2);
    } catch (err) {
      console.error("Tmpfiles Error:", err);
      const content = {
        text: "❌ Error: " + err.message,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
