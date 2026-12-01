// Powered by Mr Frank
module.exports = {
  command: "quote",
  aliases: ["quotes", "quotetext"],
  category: "quotes",
  description: "Get a random quote",
  usage: ".quote",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const text = "shizo";
      const response = await fetch("https://shizoapi.onrender.com/api/texts/quotes?apikey=" + text);
      if (!response.ok) {
        throw await response.text();
      }
      const jsonResult = await response.json();
      const result = jsonResult.result;
      const content = {
        text: result,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Quote Command Error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to get quote. Please try again later!",
        },
        sendOptions,
      );
    }
  },
};
