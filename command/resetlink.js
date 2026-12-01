// Powered by Mr Frank
module.exports = {
  command: "resetlink",
  aliases: ["revoke", "newlink"],
  category: "admin",
  description: "Reset group invite link",
  usage: ".resetlink",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, quoted, args, extra) {
    const { chatId, channelInfo } = extra;
    try {
      const groupRevokeInviteResult = await sock.groupRevokeInvite(chatId);
      const content = {
        text:
          "✅ Group link has been successfully reset\n\n🔗 New link:\nhttps://chat.whatsapp.com/" +
          groupRevokeInviteResult,
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Error in resetlink command:", err);
      const content = {
        text: "Failed to reset group link!",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
