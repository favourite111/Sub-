// Powered by Mr Frank
const axios = require("axios");
const form_data = require("form-data");
const fs = require("fs");
const path = require("path");
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
module.exports = {
  command: "invert",
  aliases: ["negative"],
  category: "tools",
  description: "Convert an image to negative",
  usage: "Reply to an image with .invert",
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
            text: "🤍 *Invert Image*\n\nReply to an image to convert it to negative\n\nUsage:\n.invert",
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
      const joinedPath = path.join(process.cwd(), "invert_" + Date.now() + ".jpg");
      fs.writeFileSync(joinedPath, fromResult);
      const form_data2 = new form_data();
      form_data2.append("apikey", "guru");
      form_data2.append("file", fs.createReadStream(joinedPath));
      const response = await axios.post(
        "https://discardapi.dpdns.org/api/image/invert",
        form_data2,
        {
          headers: form_data2.getHeaders(),
          responseType: "arraybuffer",
          timeout: 60000,
        },
      );
      fs.unlinkSync(joinedPath);
      if (!response?.data) {
        throw new Error("Negative conversion failed");
      }
      const joinedPath2 = path.join(process.cwd(), "invert_result_" + Date.now() + ".jpg");
      fs.writeFileSync(joinedPath2, response.data);
      const options2 = {
        url: joinedPath2,
      };
      const options3 = {
        image: options2,
      };
      options3.caption =
        "🤍 *Inverted Image*\n\n> " + require("../config.js").footer;
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options3, sendOptions);
      fs.unlinkSync(joinedPath2);
    } catch (err) {
      console.error("Invert Plugin Error:", err);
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
