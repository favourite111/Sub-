// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "cyberimg",
  aliases: ["cyber", "cyberspace"],
  category: "images",
  description: "Get a random cyberspace image",
  usage: ".cyberimg",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const cached = await axios.get(
        "https://raw.githubusercontent.com/Mr Frank/Database/main/images/cyberspace.json",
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
        caption: "🌐 Cyberspace Image",
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options2, sendOptions);
    } catch (err) {
      console.error("Cyberspace image plugin error:", err);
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
