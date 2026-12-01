// Powered by Mr Frank
module.exports = {
  command: "meme",
  aliases: ["cheems", "memes"],
  category: "fun",
  description: "Get a random cheems meme with buttons for another meme or joke",
  usage: ".meme",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const response = await fetch("https://shizoapi.onrender.com/api/memes/cheems?apikey=shizo");
      if (!response.ok) {
        throw new Error("API request failed with status " + response.status);
      }
      const cached = response.headers.get("content-type");
      if (cached && cached.includes("image")) {
        const fromResult = Buffer.from(await response.arrayBuffer());
        const options = {
          buttonId: ".meme",
          buttonText: {},
          type: 1,
        };
        options.buttonText.displayText = "🎭 Another Meme";
        const options2 = {
          buttonId: ".joke",
          buttonText: {},
          type: 1,
        };
        options2.buttonText.displayText = "😄 Joke";
        const items = [options, options2];
        const options3 = {
          image: fromResult,
          caption: "🐕 > Here's your cheems meme!",
          buttons: items,
          headerType: 1,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options3, sendOptions);
      } else {
        const sendOptions = {
          text: "❌ The API did not return a valid image.",
          quoted: msg,
        };
        await sock.sendMessage(chatId, sendOptions);
      }
    } catch (err) {
      console.error("Meme Command Error:", err);
      const sendOptions = {
        text: "❌ Failed to fetch meme. Please try again later.",
        quoted: msg,
      };
      await sock.sendMessage(chatId, sendOptions);
    }
  },
};
