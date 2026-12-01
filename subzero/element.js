// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "element",
  aliases: ["atom", "periodictable"],
  category: "search",
  description: "Get information about a chemical element",
  usage: ".element <name or symbol>",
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
          text: "*Provide element name or symbol.*\nExample: .element H",
        },
        sendOptions,
      );
    }
    try {
      const { data } = await axios.get(
        "https://api.popcat.xyz/periodic-table?element=" + encodeURIComponent(value),
      );
      if (!data?.name) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ Element not found.",
          },
          sendOptions,
        );
      }
      const caption =
        "🧪 *Element Info*\n" +
        ("• Name: " + data.name + "\n") +
        ("• Symbol: " + data.symbol + "\n") +
        ("• Atomic #: " + data.atomic_number + "\n") +
        ("• Atomic Mass: " + data.atomic_mass + "\n") +
        ("• Period: " + data.period + "\n") +
        ("• Phase: " + data.phase + "\n") +
        ("• Discovered By: " + (data.discovered_by || "Unknown") + "\n\n") +
        ("📘 Summary:\n" + data.summary);
      const options = {
        url: data.image,
      };
      const options2 = {
        image: options,
        caption,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options2, sendOptions);
    } catch (err) {
      console.error("Element plugin error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to fetch element info.",
        },
        sendOptions,
      );
    }
  },
};
