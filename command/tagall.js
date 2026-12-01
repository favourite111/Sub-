// Powered by Mr Frank
module.exports = {
  command: "tagall",
  aliases: ["everyone", "all"],
  category: "admin",
  description: "Tag all group members with their usernames",
  usage: ".tagall",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, quoted, args, extra) {
    const { chatId, channelInfo } = extra;
    try {
      const groupMetadataResult = await sock.groupMetadata(chatId);
      const participants = groupMetadataResult.participants;
      if (!participants || participants.length === 0) {
        const content = {
          text: "No participants found in the group.",
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        return;
      }
      let text = "🔊 *Hello Everyone:*\n\n";
      participants.forEach((entry) => {
        text += "@" + entry.id.split("@")[0] + "\n";
      });
      await sock.sendMessage(chatId, {
        text,
        mentions: participants.map((item) => item.id),
        ...channelInfo,
      });
    } catch (err) {
      console.error("Error in tagall command:", err);
      const content = {
        text: "Failed to tag all members.",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
