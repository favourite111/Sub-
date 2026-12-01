// Powered by Mr Frank
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
module.exports = {
  command: "viewonce",
  aliases: ["viewmedia", "vv"],
  category: "general",
  description: "Re-send a view-once image or video.",
  usage: ".viewonce (reply to a view-once media)",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      const imageMessage = quotedMessage?.imageMessage;
      const videoMessage = quotedMessage?.videoMessage;
      if (imageMessage && imageMessage.viewOnce) {
        const stream = await downloadContentFromMessage(imageMessage, "image");
        let fromResult = Buffer.from([]);
        for await (const value of stream) {
          fromResult = Buffer.concat([fromResult, value]);
        }
        const options = {
          image: fromResult,
          fileName: "media.jpg",
          caption: imageMessage.caption || "",
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options, sendOptions);
      } else if (videoMessage && videoMessage.viewOnce) {
        const stream = await downloadContentFromMessage(videoMessage, "video");
        let fromResult = Buffer.from([]);
        for await (const value of stream) {
          fromResult = Buffer.concat([fromResult, value]);
        }
        const options = {
          video: fromResult,
          fileName: "media.mp4",
          caption: videoMessage.caption || "",
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options, sendOptions);
      } else {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "*Please reply to a view-once image or video.*",
          },
          sendOptions,
        );
      }
    } catch (err) {
      console.error("Error in viewonceCommand:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to retrieve the view-once media. Please try again later.",
        },
        sendOptions,
      );
    }
  },
};
