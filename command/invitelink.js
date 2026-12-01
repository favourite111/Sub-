// Powered by Mr Frank
module.exports = {
  command: "invitelink",
  aliases: ["invite", "grouplink", "gclink", "revokeinvite", "resetlink"],
  category: "group",
  description: "Get or revoke the group invite link",
  usage: ".invitelink — get link\n.revokeinvite — reset link",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    const lower = (extra.rawText || "").toLowerCase();
    const flag = extra.isBotAdmin || false;
    const startsWith =
      lower.startsWith(".revokeinvite") ||
      lower.startsWith(".resetlink") ||
      args[0]?.toLowerCase() === "revoke";
    if (startsWith && !flag) {
      const content = {
        text: "❌ Bot needs to be an admin to revoke the invite link.",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    try {
      if (startsWith) {
        const groupRevokeInviteResult = await sock.groupRevokeInvite(chatId);
        const content = {
          text:
            "🔄 *Invite link reset!*\n\n*New Link:*\nhttps://chat.whatsapp.com/" +
            groupRevokeInviteResult,
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      } else {
        const groupInviteCodeResult = await sock.groupInviteCode(chatId);
        const content = {
          text:
            "🔗 *Group Invite Link*\n\nhttps://chat.whatsapp.com/" +
            groupInviteCodeResult +
            "\n\n_Use `.revokeinvite` to reset this link._",
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
    } catch (err) {
      console.error("[INVITELINK] Error:", err.message);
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
