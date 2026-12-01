// Powered by Mr Frank
module.exports = {
  command: "flirt",
  aliases: ["flirty", "pickuplines"],
  category: "fun",
  description: "Get a random flirt message",
  usage: ".flirt",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const text = "shizo";
      const response = await fetch("https://shizoapi.onrender.com/api/texts/flirt?apikey=" + text);
      if (!response.ok) {
        throw await response.text();
      }
      const jsonResult = await response.json();
      const content = {
        text: jsonResult.result,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Error in flirt command:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to get flirt message. Please try again later!",
        },
        sendOptions,
      );
    }
  },
};
