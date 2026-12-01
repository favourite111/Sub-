// Powered by Mr Frank
module.exports = {
  command: "setgname",
  aliases: ["setname", "groupname"],
  category: "admin",
  description: "Change group name",
  usage: ".setgname <new name>",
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
          text: "❌ *Please provide a group name*\n\nUsage: `.setgname <new name>`",
        },
        sendOptions,
      );
      return;
    }
    try {
      await sock.groupUpdateSubject(chatId, trimmed);
      const content = {
        text: "✅ *Group name updated to:*\n" + trimmed,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Error updating group name:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *Failed to update group name*\n\nMake sure the bot is an admin.",
        },
        sendOptions,
      );
    }
  },
};
