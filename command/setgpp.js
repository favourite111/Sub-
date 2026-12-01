// Powered by Mr Frank
const fs = require("fs");
const path = require("path");
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
module.exports = {
  command: "setgpp",
  aliases: ["setgpic", "grouppp", "setgrouppic"],
  category: "admin",
  description: "Change group profile picture",
  usage: ".setgpp (reply to image)",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const stickerMessage = quotedMessage?.imageMessage || quotedMessage?.stickerMessage;
    if (!stickerMessage) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *Please reply to an image or sticker*\n\nUsage: Reply to an image with `.setgpp`",
        },
        sendOptions,
      );
      return;
    }
    try {
      const joinedPath = path.join(process.cwd(), "tmp");
      if (!fs.existsSync(joinedPath)) {
        fs.mkdirSync(joinedPath, {
          recursive: true,
        });
      }
      const stream = await downloadContentFromMessage(stickerMessage, "image");
      let fromResult = Buffer.from([]);
      for await (const value of stream) {
        fromResult = Buffer.concat([fromResult, value]);
      }
      const joinedPath2 = path.join(joinedPath, "gpp_" + Date.now() + ".jpg");
      fs.writeFileSync(joinedPath2, fromResult);
      const options = {
        url: joinedPath2,
      };
      await sock.updateProfilePicture(chatId, options);
      try {
        fs.unlinkSync(joinedPath2);
      } catch (err) {}
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "✅ *Group profile picture updated successfully!*",
        },
        sendOptions,
      );
    } catch (err) {
      console.error("Error updating group photo:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *Failed to update group profile picture*\n\nMake sure the bot is an admin and the image is valid.",
        },
        sendOptions,
      );
    }
  },
};
