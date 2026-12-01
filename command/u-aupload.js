// Powered by Mr Frank
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
const fs = require("fs");
const path = require("path");
const { uploadFile } = require("../utils/uploaders.js");
module.exports = {
  command: "aupload",
  aliases: ["upall", "aup", "toall"],
  category: "upload",
  description: "Upload media to cloud and get URL",
  usage: ".aupload (reply to image/video/gif/sticker)",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      if (!quotedMessage) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "⚠️ Please reply to an image, video, GIF, or sticker!",
          },
          sendOptions,
        );
        return;
      }
      const replace = Object.keys(quotedMessage)[0];
      const items = ["imageMessage", "videoMessage", "stickerMessage", "documentMessage"];
      if (!items.includes(replace)) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "⚠️ Unsupported file type! Reply to image/video/gif/sticker/document",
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
          text: "Uploading to cloud...",
        },
        sendOptions,
      );
      const value = replace === "stickerMessage" ? "sticker" : replace.replace("Message", "");
      const stream = await downloadContentFromMessage(quotedMessage[replace], value);
      let fromResult = Buffer.from([]);
      for await (const value2 of stream) {
        fromResult = Buffer.concat([fromResult, value2]);
      }
      let text = "bin";
      if (replace === "imageMessage") {
        text = "jpg";
      } else if (replace === "videoMessage") {
        text = "mp4";
      } else if (replace === "stickerMessage") {
        text = "webp";
      } else if (replace === "documentMessage") {
        const text2 = quotedMessage[replace].fileName || "file";
        text = text2.split(".").pop() || "bin";
      }
      const joinedPath = path.join("./temp");
      if (!fs.existsSync(joinedPath)) {
        fs.mkdirSync(joinedPath, {
          recursive: true,
        });
      }
      const joinedPath2 = path.join(joinedPath, "upload_" + Date.now() + "." + text);
      fs.writeFileSync(joinedPath2, fromResult);
      const stats = fs.statSync(joinedPath2);
      const formatted = (stats.size / 1048576).toFixed(2);
      const uploadFileResult = await uploadFile(joinedPath2);
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "✅ *Upload Successful!*\n\n" +
            ("📊 *Service:* " + uploadFileResult.service + "\n") +
            ("📦 *Size:* " + formatted + " MB\n") +
            ("🔗 *URL:* " + uploadFileResult.url + "\n\n") +
            "_Click the link to view/download_",
        },
        sendOptions2,
      );
      fs.unlinkSync(joinedPath2);
    } catch (err) {
      console.error("Upload Error:", err);
      const content = {
        text: "❌ Upload failed!\n\nError: " + err.message,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
