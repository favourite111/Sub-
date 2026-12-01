// Powered by Mr Frank
const axios = require("axios");
const form_data = require("form-data");
const fs = require("fs");
const path = require("path");
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
module.exports = {
  command: "readqr",
  aliases: ["qrread", "decodeqr"],
  category: "tools",
  description: "Read QR code from an image",
  usage: "Reply to an image with .readqr",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      if (!quotedMessage?.imageMessage) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "🧾 *QR Reader*\n\n📌 Reply to an image that contains a QR code\n\nUsage:\n.readqr",
          },
          sendOptions,
        );
      }
      const content = {
        text: "🔍",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const stream = await downloadContentFromMessage(quotedMessage.imageMessage, "image");
      let fromResult = Buffer.from([]);
      for await (const value of stream) {
        fromResult = Buffer.concat([fromResult, value]);
      }
      const joinedPath = path.join(process.cwd(), "qr_" + Date.now() + ".png");
      fs.writeFileSync(joinedPath, fromResult);
      const form_data2 = new form_data();
      form_data2.append("apikey", "guru");
      form_data2.append("image", fs.createReadStream(joinedPath));
      const response = await axios.post(
        "https://discardapi.dpdns.org/api/tools/readqr",
        form_data2,
        {
          headers: form_data2.getHeaders(),
          timeout: 60000,
        },
      );
      fs.unlinkSync(joinedPath);
      if (!response?.data?.status) {
        throw new Error("Decode failed");
      }
      const content2 = {
        text:
          "✅ *QR Code Decoded*\n\n📄 *Result:*\n```\n" +
          response.data.result +
          "\n```\n\n👤 " +
          response.data.creator +
          "\n",
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content2, sendOptions);
    } catch (err) {
      console.error("QR Reader Error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to read QR code. Please try a clearer image.",
        },
        sendOptions,
      );
    }
  },
};
