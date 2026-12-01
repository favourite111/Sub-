// Powered by Mr Frank
module.exports = {
  command: "forwarded",
  aliases: ["viral", "fakeforward"],
  category: "tools",
  description: 'Send text with a fake "Frequently Forwarded" tag',
  usage: ".viral <text> OR reply to a message",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      let text = "";
      const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      if (quotedMessage) {
        text =
          quotedMessage.conversation ||
          quotedMessage.extendedTextMessage?.text ||
          quotedMessage.imageMessage?.caption ||
          quotedMessage.videoMessage?.caption ||
          "";
      }
      if (!text || text.trim() === "") {
        text = args?.join(" ") || "";
      }
      if (!text || text.trim() === "") {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "Please provide text or reply to a message to forward.",
          },
          sendOptions,
        );
      }
      const content = {
        text,
        contextInfo: {
          isForwarded: true,
          forwardingScore: 999,
        },
      };
      await sock.sendMessage(chatId, content);
    } catch (err) {
      console.error("Forwarding Spoof Error:", err);
      await sock.sendMessage(chatId, {
        text: "❌ Failed to spoof forwarding.",
      });
    }
  },
};
