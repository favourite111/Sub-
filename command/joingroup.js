// Powered by Mr Frank
module.exports = {
  command: "joingroup",
  aliases: ["join", "gcjoin", "groupinfo"],
  category: "owner",
  description: "Join a group via invite link or get group info from link",
  usage: ".joingroup <link or code>\n.groupinfo <link or code>",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    const lower = (extra.rawText || "").toLowerCase();
    const startsWith = lower.startsWith(".groupinfo");
    const option = args[0];
    if (!option) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text:
            "*" +
            (startsWith ? "🔍 GROUP INFO" : "🚪 JOIN GROUP") +
            "*\n\n*Usage:*\n• `.joingroup https://chat.whatsapp.com/XXXX`\n• `.joingroup XXXX` (code only)\n• `.groupinfo https://chat.whatsapp.com/XXXX` — get info without joining",
          ...options,
        },
        sendOptions,
      );
    }
    const trimmed = option.replace("https://chat.whatsapp.com/", "").trim();
    try {
      if (startsWith) {
        const groupGetInviteInfoResult = await sock.groupGetInviteInfo(trimmed);
        const count = groupGetInviteInfoResult.participants?.length || 0;
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text:
              "╔═══════════════════════╗\n║    🔍 *GROUP INFO*       ║\n╚═══════════════════════╝\n\n" +
              ("*Name:* " + (groupGetInviteInfoResult.subject || "Unknown") + "\n") +
              ("*Description:* " + (groupGetInviteInfoResult.desc || "None") + "\n") +
              ("*Members:* " + count + "\n") +
              ("*Created:* " +
                (groupGetInviteInfoResult.creation
                  ? new Date(groupGetInviteInfoResult.creation * 1000).toLocaleDateString()
                  : "Unknown") +
                "\n") +
              ("*JID:* `" + groupGetInviteInfoResult.id + "`"),
            ...options,
          },
          sendOptions,
        );
      } else {
        const groupAcceptInviteResult = await sock.groupAcceptInvite(trimmed);
        const content = {
          text: "✅ *Joined group successfully!*\n\nJID: `" + groupAcceptInviteResult + "`",
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
    } catch (err) {
      console.error("[JOINGROUP] Error:", err.message);
      const content = {
        text: "❌ Failed: " + err.message,
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
