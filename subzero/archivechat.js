// Powered by Mr Frank
module.exports = {
  command: "archivechat",
  aliases: ["archive", "unarchive", "unarchivechat"],
  category: "owner",
  description: "Archive or unarchive the current chat",
  usage: ".archivechat <archive|unarchive>",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    const text = extra.rawText || "";
    const startsWith = text.toLowerCase().startsWith(".unarchive");
    const value = args[0]?.toLowerCase() || (startsWith ? "unarchive" : "archive");
    if (!["archive", "unarchive"].includes(value)) {
      const content = {
        text: "*📦 ARCHIVE CHAT*\n\n*Usage:*\n• `.archivechat archive` — Archive this chat\n• `.archivechat unarchive` — Unarchive this chat\n\n_Or use aliases: `.archive` / `.unarchive`_",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const value2 = value === "archive";
    try {
      const msg2 = msg;
      const options2 = {
        key: msg2.key,
        messageTimestamp: msg2.messageTimestamp,
      };
      const options3 = {
        archive: value2,
        lastMessages: [options2],
      };
      await sock.chatModify(options3, chatId);
      const content = {
        text: value2 ? "📦 *Chat archived!*" : "📂 *Chat unarchived!*",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("[ARCHIVECHAT] Error:", err.message);
      const content = {
        text: "❌ Failed to " + value + " chat: " + err.message,
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
