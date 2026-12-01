// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "wyr",
  aliases: ["wouldyourather"],
  category: "quotes",
  description: "Get a Would You Rather question",
  usage: ".wyr",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const cached = await axios.get("https://discardapi.dpdns.org/api/quote/wyr?apikey=guru");
      if (!cached.data || cached.data.status !== true) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ Failed to fetch question.",
          },
          sendOptions,
        );
      }
      const text = cached.data.question?.option1 || "Option 1 not found";
      const text2 = cached.data.question?.option2 || "Option 2 not found";
      const text3 = cached.data.creator || "Unknown";
      const value = "🤔 *Would You Rather*\n\n◍ " + text + "\n◍ " + text2;
      const content = {
        text: value,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("WYR plugin error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Error while fetching question.",
        },
        sendOptions,
      );
    }
  },
};
