// Powered by Mr Frank
const { uploadImage } = require("../utils/uploadImage.js");
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
async function fn(arg, arg2) {
  const stream = await downloadContentFromMessage(arg, arg2);
  let buffer = Buffer.alloc(0);
  for await (const value of stream) {
    buffer = Buffer.concat([buffer, value]);
  }
  return buffer;
}
module.exports = {
  command: "length",
  aliases: ["filelength", "resize"],
  category: "tools",
  description: "Send an image or video with a custom file length",
  usage: ".length <size> (reply to media)",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const value = args?.join(" ")?.trim();
    try {
      let value2;
      let value3;
      const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      if (quotedMessage) {
        if (quotedMessage.imageMessage) {
          value2 = quotedMessage.imageMessage;
          value3 = "image";
        } else if (quotedMessage.videoMessage) {
          value2 = quotedMessage.videoMessage;
          value3 = "video";
        }
      }
      if (!value2) {
        if (msg.message?.imageMessage) {
          value2 = msg.message.imageMessage;
          value3 = "image";
        } else if (msg.message?.videoMessage) {
          value2 = msg.message.videoMessage;
          value3 = "video";
        }
      }
      if (!value2) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "*⚠️ Reply to an image or video.*",
          },
          sendOptions,
        );
      }
      if (!value || isNaN(value)) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "*🔢 Provide numeric file size.*\nExample: .length 999999",
          },
          sendOptions,
        );
      }
      const value4 = await fn(value2, value3);
      const uploadImageResult = await uploadImage(value4);
      const options = {
        url: uploadImageResult,
      };
      const options2 = {
        url: uploadImageResult,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        value3 === "image"
          ? {
              image: options,
              caption: "Here you go",
              fileLength: value,
            }
          : {
              video: options2,
              caption: "Here you go",
              fileLength: value,
            },
        sendOptions,
      );
    } catch (err) {
      console.error("FileLength plugin error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to process media.",
        },
        sendOptions,
      );
    }
  },
};
