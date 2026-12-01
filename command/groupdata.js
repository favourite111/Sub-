// Powered by Mr Frank
module.exports = {
  command: "gcmtdata",
  aliases: ["gcinfo", "groupinfo", "gcmetadata", "groupdata"],
  category: "group",
  description: "Get detailed info about the current group",
  usage: ".gcinfo",
  groupOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    try {
      const groupMetadataResult = await sock.groupMetadata(chatId);
      const joined = groupMetadataResult.participants
        .filter((item) => item.admin)
        .map((item) => "  • @" + item.id.split("@")[0])
        .join("\n");
      const value = groupMetadataResult.creation
        ? new Date(groupMetadataResult.creation * 1000).toLocaleDateString()
        : "Unknown";
      const length = groupMetadataResult.participants.length;
      const length2 = groupMetadataResult.participants.filter((item) => item.admin).length;
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "╔═══════════════════════╗\n║    📊 *GROUP INFO*       ║\n╚═══════════════════════╝\n\n" +
            ("*📛 Name:* " + groupMetadataResult.subject + "\n") +
            ("*📝 Description:*\n" + (groupMetadataResult.desc || "_No description_") + "\n\n") +
            ("*👥 Members:* " + length + "\n") +
            ("*👑 Admins:* " + length2 + "\n") +
            ("*📅 Created:* " + value + "\n") +
            ("*🆔 JID:* `" + groupMetadataResult.id + "`\n\n") +
            ("*👑 Admin List:*\n" + (joined || "_None_")),
          mentions: groupMetadataResult.participants
            .filter((item) => item.admin)
            .map((item) => item.id),
          ...options,
        },
        sendOptions,
      );
    } catch (err) {
      console.error("[GROUPMETADATA] Error:", err.message);
      const content = {
        text: "❌ Failed to fetch group info: " + err.message,
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
