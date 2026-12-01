// Powered by Mr Frank
module.exports = {
  command: "shayari",
  aliases: ["poetry", "shayar"],
  category: "quotes",
  description: "Get a random shayari",
  usage: ".shayari",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const response = await fetch("https://shizoapi.onrender.com/api/texts/shayari?apikey=shizo");
      const jsonResult = await response.json();
      if (!jsonResult || !jsonResult.result) {
        throw new Error("Invalid response from API");
      }
      const options = {
        buttonId: ".shayari",
        buttonText: {},
        type: 1,
      };
      options.buttonText.displayText = "Shayari 🪄";
      const options2 = {
        buttonId: ".roseday",
        buttonText: {},
        type: 1,
      };
      options2.buttonText.displayText = "🌹 RoseDay";
      const items = [options, options2];
      const content = {
        text: jsonResult.result,
        buttons: items,
        headerType: 1,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Shayari Command Error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to fetch shayari. Please try again later.",
        },
        sendOptions,
      );
    }
  },
};
