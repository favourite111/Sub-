// Powered by Mr Frank
const axios = require("axios");
const { channelInfo } = require("../utils/messageConfig.js");
module.exports = {
  command: "wiki",
  aliases: ["wikipedia"],
  category: "search",
  description: "Search Wikipedia for a topic!",
  usage: ".wiki <query>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const content = {
        text: "*Enter what you want to search for on Wikipedia.*\nExample: .wiki Pakistan",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const replaced = trimmed.replace(/ /g, "_");
    try {
      const cached = await axios.get(
        "https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(replaced),
        {
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) MEGA-BOT/1.0",
            "Accept-Language": "en",
          },
        },
      );
      const data = cached.data;
      if (data.extract) {
        const content = {
          text:
            "▢ *Wikipedia*\n\n‣ Search: " +
            data.title +
            "\n\n" +
            data.extract +
            "\n\nRead more: " +
            data.content_urls.desktop.page,
          ...channelInfo,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      } else {
        const content = {
          text: "⚠️ No results found.",
          ...channelInfo,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      }
    } catch (err) {
      console.error("Wikipedia plugin error:", err.message || err);
      const content = {
        text: "⚠️ No results found or Wikipedia blocked the request.",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
