// Powered by Mr Frank
module.exports = {
  command: "gcset",
  aliases: ["gsetting", "groupset", "gpset"],
  category: "admin",
  description: "Change group settings (lock/unlock messages or settings)",
  usage: ".gcset <setting>",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    const flag = extra.isBotAdmin || false;
    if (!flag) {
      const content = {
        text: "❌ Bot needs to be an admin to change group settings.",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const option = args[0]?.toLowerCase();
    if (!option) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "╔════════════════╗\n║⚙️ *GROUP SETTINGS*   ║\n╚════════════════╝\n\n📌 *Usage:* `.gcset <option>`\n\n────────────────────\n*💬 MESSAGE PERMISSIONS*\n🔒 *lock* — Only admins can send messages\n\n🔓 *unlock* — Everyone can send messages\n\n*🛠️ SETTINGS PERMISSIONS*\n🔒 *lockset* — Only admins can edit group info\n\n🔓 *unlockset* — Everyone can edit group info\n────────────────────",
          ...options,
        },
        sendOptions,
      );
    }
    const options2 = {
      lock: {
        value: "announcement",
        label: "🔒 Only admins can send messages",
      },
      unlock: {
        value: "not_announcement",
        label: "🔓 Everyone can send messages",
      },
      lockset: {
        value: "locked",
        label: "🔒 Only admins can edit group info",
      },
      unlockset: {
        value: "unlocked",
        label: "🔓 Everyone can edit group info",
      },
    };
    const value2 = options2[option];
    if (!value2) {
      const content = {
        text: "❌ Unknown setting: *" + option + "*\n\nUse `.groupsettings` to see options.",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    try {
      await sock.groupSettingUpdate(chatId, value2.value);
      const content = {
        text: "✅ " + value2.label,
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("[GROUPSETTINGS] Error:", err.message);
      const content = {
        text: "❌ Failed to update setting: " + err.message,
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
