// Powered by Mr Frank
const fs = require("fs");
const path = require("path");
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
const isOwner = require("../utils/isOwner.js");
module.exports = {
  command: "setpp",
  aliases: ["setppic", "setdp"],
  category: "owner",
  description: "Set or update the bot profile picture (owner only)",
  usage: ".setpp (reply to an image)",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const remoteJid = msg.key.participant || msg.key.remoteJid;
      const isOwnerResult = await isOwner(remoteJid, sock, chatId);
      if (!msg.key.fromMe && !isOwnerResult) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "*This command is only available for the owner!*",
          },
          sendOptions,
        );
        return;
      }
      const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      if (!quotedMessage) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "⚠️ Please reply to an image with the .setpp command!",
          },
          sendOptions,
        );
        return;
      }
      const stickerMessage = quotedMessage.imageMessage || quotedMessage.stickerMessage;
      if (!stickerMessage) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "*The replied message must contain an image!*",
          },
          sendOptions,
        );
        return;
      }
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
      const joinedPath2 = path.join(joinedPath, "profile_" + Date.now() + ".jpg");
      fs.writeFileSync(joinedPath2, fromResult);
      const options = {
        url: joinedPath2,
      };
      await sock.updateProfilePicture(sock.user.id, options);
      fs.unlinkSync(joinedPath2);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "✅ Successfully updated bot profile picture!",
        },
        sendOptions,
      );
    } catch (err) {
      console.error("SetPP Command Error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to update profile picture!",
        },
        sendOptions,
      );
    }
  },
};
