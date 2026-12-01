// Powered by Mr Frank
module.exports = {
  command: "gcleave",
  aliases: ["leavegroup", "groupleave", "leavegc"],
  category: "owner",
  description: "Make the bot leave a group",
  usage: ".groupleave — leave current group\n.groupleave <jid> — leave specific group",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    const value = args[0]?.includes("@g.us") ? args[0] : chatId;
    if (!value.endsWith("@g.us")) {
      const content = {
        text: "❌ This command only works in groups.\n\nTo leave a specific group: `.groupleave 1234567890-1234567890@g.us`",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    try {
      const content = {
        text: "👋 *Bot is leaving the group.*\n\n_Goodbye everyone!_",
        ...options,
      };
      await sock.sendMessage(value, content);
      await new Promise((resolve) => setTimeout(resolve, 500));
      await sock.groupLeave(value);
      if (value !== chatId) {
        const content2 = {
          text: "✅ Left group: `" + value + "`",
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content2, sendOptions);
      }
    } catch (err) {
      console.error("[GROUPLEAVE] Error:", err.message);
      const content = {
        text: "❌ Failed to leave group: " + err.message,
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
