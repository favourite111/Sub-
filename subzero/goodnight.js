// Powered by Mr Frank
module.exports = {
  command: "goodnight",
  aliases: ["gn", "night"],
  category: "quotes",
  description: "Send a random good night message",
  usage: ".goodnight",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const text = "shizo";
      const response = await fetch(
        "https://shizoapi.onrender.com/api/texts/lovenight?apikey=" + text,
      );
      if (!response.ok) {
        throw new Error(await response.text());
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
      console.error("Goodnight plugin error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to get goodnight message. Please try again later!",
        },
        sendOptions,
      );
    }
  },
};
