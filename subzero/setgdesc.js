// Powered by Mr Frank
module.exports = {
  command: "setgdesc",
  aliases: ["setdesc", "groupdesc"],
  category: "admin",
  description: "Change group description",
  usage: ".setgdesc <new description>",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *Please provide a description*\n\nUsage: `.setgdesc <description>`",
        },
        sendOptions,
      );
      return;
    }
    try {
      await sock.groupUpdateDescription(chatId, trimmed);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "✅ *Group description updated successfully!*",
        },
        sendOptions,
      );
    } catch (err) {
      console.error("Error updating group description:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *Failed to update group description*\n\nMake sure the bot is an admin.",
        },
        sendOptions,
      );
    }
  },
};
