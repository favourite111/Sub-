// Powered by Mr Frank
module.exports = {
  command: "tagnotadmin",
  aliases: ["tagmembers", "tagnon"],
  category: "admin",
  description: "Tag all non-admin members in the group",
  usage: ".tagnotadmin",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, quoted, args, extra) {
    const { chatId, channelInfo } = extra;
    try {
      const groupMetadataResult = await sock.groupMetadata(chatId);
      const items = groupMetadataResult.participants || [];
      const mapped = items.filter((item) => !item.admin).map((item) => item.id);
      if (mapped.length === 0) {
        const content = {
          text: "No non-admin members to tag.",
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        return;
      }
      let text = "🔊 *Hello Everyone:*\n\n";
      mapped.forEach((senderId) => {
        text += "@" + senderId.split("@")[0] + "\n";
      });
      const content = {
        text,
        mentions: mapped,
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Error in tagnotadmin command:", err);
      const content = {
        text: "Failed to tag non-admin members.",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
