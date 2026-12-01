// Powered by Mr Frank
const axios = require("axios");
const form_data = require("form-data");
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
async function fn(message) {
  const quotedMessage = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
  const imageMessage = quotedMessage?.imageMessage || message.message?.imageMessage;
  if (!imageMessage) {
    return null;
  }
  const stream = await downloadContentFromMessage(imageMessage, "image");
  const items = [];
  for await (const value of stream) {
    items.push(value);
  }
  return Buffer.concat(items);
}
module.exports = {
  command: "removebg",
  aliases: ["rmbg", "bgremove"],
  category: "tools",
  description: "Remove background from an image",
  usage: ".removebg (reply to image or send image with caption)",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const value = await fn(msg);
      if (!value) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "📸 *Remove Background*\n\nUsage:\n• Reply to an image with `.removebg`\n• Send image with caption `.removebg`",
          },
          sendOptions,
        );
      }
      const REMOVEBG_KEY = process.env.REMOVEBG_KEY;
      if (!REMOVEBG_KEY) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ RemoveBG API key not configured.",
          },
          sendOptions,
        );
      }
      const form_data2 = new form_data();
      form_data2.append("size", "auto");
      form_data2.append("image_file", value, {
        filename: "image.jpg",
        contentType: "image/jpeg",
      });
      const response = await axios.post("https://api.remove.bg/v1.0/removebg", form_data2, {
        headers: {
          ...form_data2.getHeaders(),
          "X-Api-Key": REMOVEBG_KEY,
        },
        responseType: "arraybuffer",
        timeout: 60000,
      });
      const options = {
        image: response.data,
        caption: "✨ *Background removed successfully*\n\n𝗣𝗢𝗪𝗘𝗥𝗘𝗗 𝗕𝗬 𝗠𝗘𝗚𝗔-𝗠𝗗",
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options, sendOptions);
    } catch (err) {
      console.error("RemoveBG Error:", err?.response?.data || err.message);
      let text = "❌ Failed to remove background.";
      if (err.response?.status === 402) {
        text = "💳 API quota exceeded.";
      } else if (err.response?.status === 401) {
        text = "🔑 Invalid API key.";
      } else if (err.code === "ECONNABORTED") {
        text = "⏰ Request timeout. Try again.";
      }
      const content = {
        text,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
