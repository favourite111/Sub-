// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "coding",
  aliases: ["codingimg", "programming", "programmingimg"],
  category: "images",
  description: "Get a random programming image",
  usage: ".coding",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const cached = await axios.get(
        "https://raw.githubusercontent.com/Mr Frank/Database/main/images/coding.json",
      );
      if (!cached.data || !Array.isArray(cached.data) || cached.data.length === 0) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ Failed to fetch image.",
          },
          sendOptions,
        );
      }
      const picked = cached.data[Math.floor(Math.random() * cached.data.length)];
      const options = {
        url: picked,
      };
      const options2 = {
        image: options,
        caption: "💻 Programming Image",
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options2, sendOptions);
    } catch (err) {
      console.error("Programming image plugin error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Error while fetching image.",
        },
        sendOptions,
      );
    }
  },
};
