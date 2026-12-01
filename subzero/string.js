// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "string",
  aliases: ["textinfo", "textstats"],
  category: "info",
  description: "Get detailed info about a text string",
  usage: ".string <text>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const value = args?.join(" ")?.trim();
    if (!value) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "*Provide some text to analyze.*\nExample: .string What is AI",
        },
        sendOptions,
      );
    }
    try {
      const text =
        "https://discardapi.dpdns.org/api/tools/string?apikey=guru&text=" +
        encodeURIComponent(value);
      const { data } = await axios.get(text, {
        timeout: 10000,
      });
      if (!data?.status) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ Failed to analyze text.",
          },
          sendOptions,
        );
      }
      const text2 =
        "📝 *Text Analysis*\n\n" +
        ("✏️ Text: " + value + "\n") +
        ("🔠 Letters: " + data.letters + "\n") +
        ("🔢 Characters (including spaces): " + data.length + "\n") +
        ("📄 Words: " + data.words + "\n\n") +
        "💡 Tip: Keep your text concise for better readability!";
      const content = {
        text: text2,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("String plugin error:", err);
      if (err.code === "ECONNABORTED") {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "❌ Request timed out. Please try again later.",
          },
          sendOptions,
        );
      } else {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "❌ Failed to fetch text information.",
          },
          sendOptions,
        );
      }
    }
  },
};
