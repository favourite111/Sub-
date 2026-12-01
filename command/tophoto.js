// Powered by Mr Frank
const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const config = require("../config.js");
const footer = config.footer;
module.exports = {
  command: "tophoto",
  aliases: ["sticker2img", "stoimg", "s2i", "stickertoimage", "toimg"],
  category: "sticker",
  description: "Convert sticker to image",
  usage: ".tophoto (reply to sticker)",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      const stanzaId = msg.message?.extendedTextMessage?.contextInfo?.stanzaId;
      if (!quotedMessage?.stickerMessage) {
        const content = {
          text: "❌",
          key: msg.key,
        };
        const options = {
          react: content,
        };
        await sock.sendMessage(chatId, options);
        const content2 = {
          text:
            "🖼️ *Sticker to Image*\n\n❌ Please reply to a sticker message.\n\nExample: Reply to any sticker with .tophoto\n\n> " +
            footer,
        };
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(chatId, content2, sendOptions);
      }
      const content = {
        text: "⏳",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const sendOptions = {
        quoted: msg,
      };
      const sentMessage = await sock.sendMessage(
        chatId,
        {
          text: "🖼️ *Converting sticker to image...*\n\nPlease wait.",
        },
        sendOptions,
      );
      const options2 = {
        remoteJid: chatId,
        id: stanzaId,
        fromMe: false,
        participant:
          msg.message?.extendedTextMessage?.contextInfo?.participant || msg.key.participant,
      };
      const pollMessage = {
        key: options2,
        message: quotedMessage,
      };
      const downloadMediaMessageResult = await downloadMediaMessage(pollMessage, "buffer", {});
      if (!downloadMediaMessageResult) {
        throw new Error("Failed to download sticker");
      }
      const options3 = {
        delete: sentMessage.key,
      };
      await sock.sendMessage(chatId, options3);
      const options4 = {
        title: "🖼️ STICKER TO IMAGE",
        body: "Conversion Successful",
        thumbnailUrl: "https://i.postimg.cc/XNTmcqZ3/subzero-menu.png",
        mediaType: 1,
        sourceUrl: config.repoLink || "https://github.com/mrfr8nk/SUBZERO-MD",
        renderLargerThumbnail: false,
        showAdAttribution: false,
      };
      const options5 = {
        externalAdReply: options4,
      };
      const options6 = {
        image: downloadMediaMessageResult,
        caption: "🖼️ *Sticker converted to image*\n\n> " + footer,
        contextInfo: options5,
      };
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options6, sendOptions2);
      const content2 = {
        text: "✅",
        key: msg.key,
      };
      const options7 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options7);
    } catch (err) {
      console.error("Sticker to image error:", err);
      const content = {
        text: "❌",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const content2 = {
        text:
          "❌ *Error:* " +
          err.message +
          "\n\nPlease try again with a different sticker.\n\n> " +
          footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content2, sendOptions);
    }
  },
};
