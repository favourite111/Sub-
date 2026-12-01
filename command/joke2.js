// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "joke2",
  aliases: ["funny2", "jokes2"],
  category: "fun",
  description: "Get a random general joke",
  usage: ".joke2",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const cached = await axios.get(
        "https://raw.githubusercontent.com/Mr Frank/Database/main/text/random_jokes.txt",
      );
      if (!cached.data) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ Failed to fetch joke.",
          },
          sendOptions,
        );
      }
      const filtered = cached.data.split("\n").filter((text) => text.trim() !== "");
      if (filtered.length === 0) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ No jokes available.",
          },
          sendOptions,
        );
      }
      const picked = filtered[Math.floor(Math.random() * filtered.length)];
      const content = {
        text: "😂 *Joke*\n\n" + picked,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Joke plugin error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Error while fetching joke.",
        },
        sendOptions,
      );
    }
  },
};
