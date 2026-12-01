// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "reverse",
  aliases: ["revt", "reversetext"],
  category: "tools",
  description: "Reverse any text",
  usage: ".reverse <text>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const value = args?.join(" ")?.trim();
    if (!value) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "Please provide text to reverse.\nExample: .reverse Hello World",
        },
        sendOptions,
      );
    }
    try {
      const text =
        "https://discardapi.dpdns.org/api/tools/reverse?apikey=guru&text=" +
        encodeURIComponent(value);
      const { data } = await axios.get(text, {
        timeout: 10000,
      });
      if (!data?.status || !data.result) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ Failed to reverse the text.",
          },
          sendOptions,
        );
      }
      const text2 = "*Reversed:* " + data.result;
      const content = {
        text: text2,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Reverse plugin error:", err);
      if (err.code === "ECONNABORTED") {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "❌ Request timed out. Please try again.",
          },
          sendOptions,
        );
      } else {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "❌ Failed to reverse the text.",
          },
          sendOptions,
        );
      }
    }
  },
};
