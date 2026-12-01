// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "islamic",
  aliases: ["islampic", "muslimpic"],
  category: "images",
  description: "Get a random Islamic image",
  usage: ".islamic",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const cached = await axios.get(
        "https://raw.githubusercontent.com/Mr Frank/Database/main/images/islamic.json",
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
        caption: "🕌 Islamic Image",
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options2, sendOptions);
    } catch (err) {
      console.error("Islamic image plugin error:", err);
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
