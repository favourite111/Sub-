// Powered by Mr Frank
module.exports = {
  command: "dare",
  aliases: ["truthordare", "challenge"],
  category: "games",
  description: "Get a random dare",
  usage: ".dare",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const text = "shizo";
      const response = await fetch("https://shizoapi.onrender.com/api/texts/dare?apikey=" + text);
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
      console.error("Error in dare command:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to get dare. Please try again later!",
        },
        sendOptions,
      );
    }
  },
};
