// Powered by Mr Frank
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
const fs = require("fs");
const path = require("path");
const { uploadToLitterbox } = require("../utils/uploaders.js");
module.exports = {
  command: "litterbox",
  aliases: ["tempup", "litter", "litr"],
  category: "upload",
  description: "Upload temporarily (1h/12h/24h/72h)",
  usage: ".litterbox <1h/12h/24h/72h> (reply to media)",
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
      const text = args[0] || "1h";
      const items2 = ["1h", "12h", "24h", "72h"];
      const value = items2.includes(text) ? text : "1h";
      const content = {
        text: "Uploading to Litterbox (" + value + ")...",
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      const value2 = replace === "stickerMessage" ? "sticker" : replace.replace("Message", "");
      const stream = await downloadContentFromMessage(quotedMessage[replace], value2);
      let fromResult = Buffer.from([]);
      for await (const value3 of stream) {
        fromResult = Buffer.concat([fromResult, value3]);
      }
      let text2 = "bin";
      if (replace === "imageMessage") {
        text2 = "jpg";
      } else if (replace === "videoMessage") {
        text2 = "mp4";
      } else if (replace === "stickerMessage") {
        text2 = "webp";
      } else if (quotedMessage[replace].fileName) {
        text2 = quotedMessage[replace].fileName.split(".").pop() || "bin";
      }
      const joinedPath = path.join("./temp");
      if (!fs.existsSync(joinedPath)) {
        fs.mkdirSync(joinedPath, {
          recursive: true,
        });
      }
      const joinedPath2 = path.join(joinedPath, "litterbox_" + Date.now() + "." + text2);
      fs.writeFileSync(joinedPath2, fromResult);
      const uploadToLitterboxResult = await uploadToLitterbox(joinedPath2, value);
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "✅ *Litterbox Upload Success!*\n\n" +
            ("⏰ *Expires:* " + uploadToLitterboxResult.expires + "\n") +
            ("🔗 *URL:* " + uploadToLitterboxResult.url + "\n\n") +
            ("_Link will expire after " + uploadToLitterboxResult.expires + "_"),
        },
        sendOptions2,
      );
      fs.unlinkSync(joinedPath2);
    } catch (err) {
      console.error("Litterbox Error:", err);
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
