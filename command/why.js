// Powered by Mr Frank
const axios = require("axios");
async function timeHelper(arg, arg2 = 3, delay = 2000) {
  let count = 0;
  while (count < arg2) {
    try {
      const { data } = await axios.get(arg);
      return data;
    } catch (err) {
      count++;
      console.error("[WHY] Attempt " + count + " failed:", err.message);
      if (count >= arg2) {
        throw new Error("Max retries reached");
      }
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}
module.exports = {
  command: "why",
  aliases: ["whyme", "question"],
  category: "fun",
  description: "Get a random “why” question from the API",
  usage: ".why",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const why = await timeHelper("https://nekos.life/api/v2/why");
      if (!why?.why?.trim()) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ Invalid response from API. Try again.",
          },
          sendOptions,
        );
      }
      const content = {
        text: "🤔 *Why?*\n\n" + why.why,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Why plugin error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to fetch question. Try again later.",
        },
        sendOptions,
      );
    }
  },
};
