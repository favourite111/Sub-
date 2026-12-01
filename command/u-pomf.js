// Powered by Mr Frank
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
const fs = require("fs");
const path = require("path");
const { uploadToPomf2 } = require("../utils/uploaders.js");
module.exports = {
  command: "pomf",
  aliases: ["lain"],
  category: "upload",
  description: "Upload to Pomf.lain.la (1GB, permanent)",
  usage: ".pomf (reply to media)",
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
            text: "⚠️ Please reply to media!",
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
            text: "⚠️ Unsupported type!",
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
          text: "Uploading to Pomf...",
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
      } else if (quotedMessage[replace].fileName) {
        text = quotedMessage[replace].fileName.split(".").pop() || "bin";
      }
      const joinedPath = path.join("./temp");
      if (!fs.existsSync(joinedPath)) {
        fs.mkdirSync(joinedPath, {
          recursive: true,
        });
      }
      const joinedPath2 = path.join(joinedPath, "pomf_" + Date.now() + "." + text);
      fs.writeFileSync(joinedPath2, fromResult);
      const uploadToPomf2Result = await uploadToPomf2(joinedPath2);
      const content = {
        text: "✅ *Pomf Upload Success!*\n\n🔗 " + uploadToPomf2Result.url,
      };
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions2);
      fs.unlinkSync(joinedPath2);
    } catch (err) {
      console.error("Pomf Error:", err);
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
