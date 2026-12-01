// Powered by Mr Frank
module.exports = {
  command: "pinchat",
  aliases: ["pin", "unpin", "unpinchat"],
  category: "owner",
  description: "Pin or unpin the current chat",
  usage: ".pinchat pin | .pinchat unpin",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    const lower = (extra.rawText || "").toLowerCase();
    const flag = !lower.startsWith(".unpin");
    try {
      const options2 = {
        pin: flag,
      };
      await sock.chatModify(options2, chatId);
      const content = {
        text: flag ? "📌 *Chat pinned!*" : "📌 *Chat unpinned!*",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("[PINCHAT] Error:", err.message);
      const content = {
        text: "❌ Failed to " + (flag ? "pin" : "unpin") + " chat: " + err.message,
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
