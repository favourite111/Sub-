// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "joke",
  aliases: ["jokes", "funny"],
  category: "fun",
  description: "Get a random dad joke",
  usage: ".joke",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const cached = await axios.get("https://icanhazdadjoke.com/", {
        headers: {
          Accept: "application/json",
        },
      });
      const joke = cached.data.joke;
      const content = {
        text: "😂 " + joke,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Error fetching dad joke:", err);
      const sendOptions = {
        text: "Sorry, I could not fetch a joke right now. Please try again later.",
        quoted: msg,
      };
      await sock.sendMessage(chatId, sendOptions);
    }
  },
};
