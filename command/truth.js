// Powered by Mr Frank
module.exports = {
  command: "truth",
  aliases: ["truthdare"],
  category: "games",
  description: "Get a random truth from the Shizo API.",
  usage: ".truth",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const text = "shizo";
      const response = await fetch("https://shizoapi.onrender.com/api/texts/truth?apikey=" + text);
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
      console.error("Error in truth command:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to get truth. Please try again later!",
        },
        sendOptions,
      );
    }
  },
};
