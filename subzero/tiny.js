// Powered by Mr Frank
module.exports = {
  command: "tinyurl",
  aliases: ["shorten", "tiny"],
  category: "tools",
  description: "Shorten a URL using TinyURL",
  usage: ".tinyurl <url>",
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
          text: "*Please provide a URL to shorten.*\nExample: .tinyurl https://example.com",
        },
        sendOptions,
      );
    }
    try {
      const response = await fetch(
        "https://tinyurl.com/api-create.php?url=" + encodeURIComponent(value),
      );
      const textResult = await response.text();
      if (!textResult) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ Error: Could not generate a short URL.",
          },
          sendOptions,
        );
      }
      const value2 =
        "✨ *YOUR SHORT URL*\n\n" +
        ("🔗 *Original Link:*\n" + value + "\n\n") +
        ("✂️ *Shortened URL:*\n" + textResult);
      const content = {
        text: value2,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("TinyURL plugin error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to shorten URL.",
        },
        sendOptions,
      );
    }
  },
};
