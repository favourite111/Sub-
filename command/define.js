// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "define",
  aliases: ["dict", "urban"],
  category: "search",
  description: "Search a word on Dictionary",
  usage: ".define <word>",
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
          text: "*Please provide a word to search for.*\nExample: .define hello",
        },
        sendOptions,
      );
    }
    try {
      const text = "https://api.urbandictionary.com/v0/define?term=" + encodeURIComponent(value);
      const { data } = await axios.get(text);
      if (!data?.list || data.list.length === 0) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ Word not found in the dictionary.",
          },
          sendOptions,
        );
      }
      const value2 = data.list[0];
      const text2 = value2.definition || "No definition available";
      const value3 = value2.example ? "*Example:* " + value2.example : "";
      const value4 =
        "🔍 *Dictionary*\n\n*Word:* " + value + "\n*Definition:* " + text2 + "\n" + value3;
      const content = {
        text: value4,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Urban plugin error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to fetch definition.",
        },
        sendOptions,
      );
    }
  },
};
