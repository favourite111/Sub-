// Powered by Mr Frank
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
const fs = require("fs");
const path = require("path");
const { uploadToPixhost } = require("../utils/uploaders.js");
module.exports = {
  command: "pixhost",
  aliases: ["ph", "pix"],
  category: "upload",
  description: "Upload to Pixhost (images only)",
  usage: ".pixhost (reply to media or caption on media)",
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
          text: "Uploading to Pixhost...",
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
      const joinedPath2 = path.join(joinedPath, "pixhost_" + Date.now() + "." + text);
      fs.writeFileSync(joinedPath2, fromResult);
      const uploadToPixhostResult = await uploadToPixhost(joinedPath2);
      const content = {
        text: "✅ *Pixhost Upload Success!*\n\n🔗 " + uploadToPixhostResult.url,
      };
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions2);
      fs.unlinkSync(joinedPath2);
    } catch (err) {
      console.error("Pixhost Error:", err);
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
