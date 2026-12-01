// Powered by Mr Frank
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
const fs = require("fs");
const path = require("path");
const { uploadToFreeimage } = require("../utils/uploaders.js");
module.exports = {
  command: "freeimage",
  aliases: ["fimg", "freeimg"],
  category: "upload",
  description: "Upload to Freeimage.host",
  usage: ".freeimage (reply to image)",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      if (!quotedMessage?.imageMessage) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "⚠️ Please reply to an image!",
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
          text: "Uploading to Freeimage...",
        },
        sendOptions,
      );
      const stream = await downloadContentFromMessage(quotedMessage.imageMessage, "image");
      let fromResult = Buffer.from([]);
      for await (const value of stream) {
        fromResult = Buffer.concat([fromResult, value]);
      }
      const joinedPath = path.join("./temp");
      if (!fs.existsSync(joinedPath)) {
        fs.mkdirSync(joinedPath, {
          recursive: true,
        });
      }
      const joinedPath2 = path.join(joinedPath, "freeimage_" + Date.now() + ".jpg");
      fs.writeFileSync(joinedPath2, fromResult);
      const uploadToFreeimageResult = await uploadToFreeimage(joinedPath2);
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "✅ *Freeimage Upload Success!*\n\n" +
            ("🔗 *URL:* " + uploadToFreeimageResult.url + "\n") +
            ("🖼️ *Display:* " + uploadToFreeimageResult.display_url + "\n") +
            ("🗑️ *Delete:* " + uploadToFreeimageResult.delete_url),
        },
        sendOptions2,
      );
      fs.unlinkSync(joinedPath2);
    } catch (err) {
      console.error("Freeimage Error:", err);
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
