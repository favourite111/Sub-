// Powered by Mr Frank
module.exports = {
  command: "unmute",
  aliases: ["unsilence"],
  category: "admin",
  description: "Unmute the group",
  usage: ".unmute",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, quoted, args, extra) {
    const { chatId, channelInfo } = extra;
    try {
      await sock.groupSettingUpdate(chatId, "not_announcement");
      const content = {
        text: "The group has been unmuted.",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Error unmuting group:", err);
      const content = {
        text: "Failed to unmute the group.",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
