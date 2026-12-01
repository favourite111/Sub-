// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "quote2",
  aliases: ["quotes2", "randomquote"],
  category: "quotes",
  description: "Get a random inspirational quote",
  usage: ".quote2",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const cached = await axios.get("https://discardapi.dpdns.org/api/quotes/random?apikey=guru");
      if (!cached.data || cached.data.status !== true) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ Failed to fetch quote.",
          },
          sendOptions,
        );
      }
      const text = cached.data.result?.quote || "No quote found.";
      const text2 = cached.data.creator || "Unknown";
      const text3 = "💬 *Random Quote*\n\n" + text;
      const content = {
        text: text3,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Quote plugin error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Error while fetching quote.",
        },
        sendOptions,
      );
    }
  },
};
