// Powered by Mr Frank
const axios = require("axios");
const form_data = require("form-data");
const fs = require("fs");
const path = require("path");
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
module.exports = {
  command: "sharpen",
  aliases: ["enhance"],
  category: "tools",
  description: "Convert an image to sharpen",
  usage: "Reply to an image with .sharpen",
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
            text: "🩵 *Sharpen Image*\n\nReply to an image to convert it to sepia\n\nUsage:\n.sharpen",
          },
          sendOptions,
        );
      }
      const content = {
        text: "🔄",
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
      const joinedPath = path.join(process.cwd(), "sepia_" + Date.now() + ".jpg");
      fs.writeFileSync(joinedPath, fromResult);
      const form_data2 = new form_data();
      form_data2.append("apikey", "guru");
      form_data2.append("file", fs.createReadStream(joinedPath));
      const response = await axios.post(
        "https://discardapi.dpdns.org/api/image/sharpen",
        form_data2,
        {
          headers: form_data2.getHeaders(),
          responseType: "arraybuffer",
          timeout: 60000,
        },
      );
      fs.unlinkSync(joinedPath);
      if (!response?.data) {
        throw new Error("Sharpen conversion failed");
      }
      const joinedPath2 = path.join(process.cwd(), "sepia_result_" + Date.now() + ".jpg");
      fs.writeFileSync(joinedPath2, response.data);
      const options2 = {
        url: joinedPath2,
      };
      const options3 = {
        image: options2,
        caption: "🩵 *Sharpen Image*\n\n𝙿𝚛𝚘𝚌𝚎𝚜𝚜𝚎𝚍 𝚋𝚢: 𝙼𝙴𝙶𝙰-𝙼𝙳",
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options3, sendOptions);
      fs.unlinkSync(joinedPath2);
    } catch (err) {
      console.error("Sharpen Plugin Error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to convert image to sepia. Make sure the image is clear and try again.",
        },
        sendOptions,
      );
    }
  },
};
