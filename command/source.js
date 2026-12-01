// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "getpage",
  aliases: ["source", "viewsource"],
  category: "tools",
  description: "Get the raw HTML source of a website",
  usage: ".getpage <url>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const option = args[0];
    if (!option || !option.startsWith("http")) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "Provide a valid URL (include http/https).",
        },
        sendOptions,
      );
    }
    try {
      await sock.sendMessage(chatId, {
        text: "🌐 *Fetching source code...*",
      });
      const cached = await axios.get(option);
      const data = cached.data;
      const fromResult = Buffer.from(data, "utf-8");
      const options = {
        document: fromResult,
        mimetype: "text/html",
        fileName: "source.html",
        caption: "*Source code for:* " + option,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options, sendOptions);
    } catch (err) {
      await sock.sendMessage(chatId, {
        text: "❌ Failed to fetch source. The site might be protected.",
      });
    }
  },
};
