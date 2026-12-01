// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "news",
  aliases: ["headlines", "latestnews"],
  category: "info",
  description: "Get the latest top 5 news headlines from the US",
  usage: ".news",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const text = "dcd720a6f1914e2d9dba9790c188c08c";
      const cached = await axios.get(
        "https://newsapi.org/v2/top-headlines?country=us&apiKey=" + text,
      );
      if (!cached.data || !cached.data.articles) {
        throw new Error("Invalid API response");
      }
      const sliceResult = cached.data.articles.slice(0, 5);
      if (sliceResult.length === 0) {
        const sendOptions = {
          text: "❌ No news found at the moment. Please try again later.",
          quoted: msg,
        };
        await sock.sendMessage(chatId, sendOptions);
        return;
      }
      let text2 = "📰 *Latest News*:\n\n";
      sliceResult.forEach((entry, entry2) => {
        text2 +=
          entry2 +
          1 +
          ". *" +
          entry.title +
          "*\n" +
          (entry.description || "No description") +
          "\n\n";
      });
      await sock.sendMessage(chatId, {
        text: text2.trim(),
        quoted: msg,
      });
    } catch (err) {
      console.error("News Command Error:", err);
      const sendOptions = {
        text: "❌ Sorry, I could not fetch news right now. Please try again later.",
        quoted: msg,
      };
      await sock.sendMessage(chatId, sendOptions);
    }
  },
};
