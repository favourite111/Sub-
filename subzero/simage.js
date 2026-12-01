// Powered by Mr Frank
const sharp = require("sharp");
const fs = require("fs");
const fs2 = require("fs/promises");
const path = require("path");
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
const text = "./temp";
if (!fs.existsSync(text)) {
  fs.mkdirSync(text);
}
const callback = (filePath) => {
  setTimeout(async () => {
    try {
      await fs2.unlink(filePath);
      console.log("File deleted: " + filePath);
    } catch (err) {
      console.error("Failed to delete file:", err);
    }
  }, 10000);
};
module.exports = {
  command: "s2img",
  aliases: ["simage", "stoimg"],
  category: "stickers",
  description: "Convert a sticker to an image",
  usage: ".s2img (reply to a sticker)",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      if (!quotedMessage?.stickerMessage) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "⚠️ Reply to a sticker with .simage to convert it.",
          },
          sendOptions,
        );
        return;
      }
      const joinedPath = path.join(text, "sticker_" + Date.now() + ".webp");
      const joinedPath2 = path.join(text, "converted_image_" + Date.now() + ".png");
      const stream = await downloadContentFromMessage(quotedMessage.stickerMessage, "sticker");
      let fromResult = Buffer.from([]);
      for await (const value of stream) {
        fromResult = Buffer.concat([fromResult, value]);
      }
      await fs2.writeFile(joinedPath, fromResult);
      await sharp(joinedPath).toFormat("png").toFile(joinedPath2);
      const fileContents = await fs2.readFile(joinedPath2);
      const options = {
        image: fileContents,
        caption: "✨ Here is the converted image!",
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options, sendOptions);
      callback(joinedPath);
      callback(joinedPath2);
    } catch (err) {
      console.error("SImage Command Error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ An error occurred while converting the sticker.",
        },
        sendOptions,
      );
    }
  },
};
