// Powered by Mr Frank
const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const sharp = require("sharp");
module.exports = {
  command: "blur",
  aliases: ["blurimg", "blurpic"],
  category: "tools",
  description: "Apply a blur effect to an image",
  usage: ".blur (reply to an image or send image with caption)",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    try {
      let value;
      if (quotedMessage?.imageMessage) {
        const options = {
          imageMessage: quotedMessage.imageMessage,
        };
        const options2 = {
          message: options,
        };
        const options22 = options2;
        value = await downloadMediaMessage(options22, "buffer", {});
      } else if (msg.message?.imageMessage) {
        value = await downloadMediaMessage(msg, "buffer", {}, {});
      } else {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "Please reply to an image or send an image with caption `.blur`",
          },
          sendOptions,
        );
        return;
      }
      const toBufferResult = await sharp(value)
        .resize(800, 800, {
          fit: "inside",
          withoutEnlargement: true,
        })
        .jpeg({
          quality: 80,
        })
        .toBuffer();
      const toBufferResult2 = await sharp(toBufferResult).blur(10).toBuffer();
      const newsletterInfo = {
        newsletterJid: "120363319098372999@newsletter",
        newsletterName: "MEGA MD",
        serverMessageId: -1,
      };
      const options2 = {
        forwardingScore: 1,
        isForwarded: true,
        forwardedNewsletterMessageInfo: newsletterInfo,
      };
      const options3 = {
        image: toBufferResult2,
        caption: "✨ *Image Blurred Successfully!*",
        contextInfo: options2,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options3, sendOptions);
    } catch (err) {
      console.error("Error in blur command:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to blur image. Please try again later.",
        },
        sendOptions,
      );
    }
  },
};
