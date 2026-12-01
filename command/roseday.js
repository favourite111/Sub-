// Powered by Mr Frank
module.exports = {
  command: "roseday",
  aliases: ["rose", "rosequote"],
  category: "quotes",
  description: "Get a random Rose Day message/quote",
  usage: ".roseday",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const response = await fetch("https://api.princetechn.com/api/fun/roseday?apikey=prince");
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
      console.error("RoseDay Command Error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to get Rose Day quote. Please try again later!",
        },
        sendOptions,
      );
    }
  },
};
