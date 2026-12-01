// Powered by Mr Frank
module.exports = {
  command: "8ball",
  aliases: ["eightball", "magic8ball"],
  category: "fun",
  description: "Ask the magic 8-ball a question",
  usage: ".8ball Will I be rich?",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const joined = args.join(" ");
      if (!joined) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "🎱 Please ask a question!",
          },
          sendOptions,
        );
        return;
      }
      const items = [
        "Yes, definitely!",
        "No way!",
        "Ask again later.",
        "It is certain.",
        "Very doubtful.",
        "Without a doubt.",
        "My reply is no.",
        "Signs point to yes.",
      ];
      const picked = items[Math.floor(Math.random() * items.length)];
      const content = {
        text: "🎱 *Question:* " + joined + "\n\n*Answer:* " + picked,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Error in 8ball command:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Something went wrong with the magic 8-ball!",
        },
        sendOptions,
      );
    }
  },
};
