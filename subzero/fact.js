// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "fact",
  aliases: ["randomfact", "uselessfact"],
  category: "fun",
  description: "Get a random interesting fact",
  usage: ".fact",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const cached = await axios.get("https://uselessfacts.jsph.pl/random.json?language=en");
      const content = {
        text: cached.data.text,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Error fetching fact:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "Sorry, I could not fetch a fact right now.",
        },
        sendOptions,
      );
    }
  },
};
