// Powered by Mr Frank
const isAdmin = require("../utils/isAdmin.js");
module.exports = {
  command: "disappear",
  aliases: ["ephemeral", "disappearing", "vanish"],
  category: "admin",
  description: "Enable or disable disappearing messages in chat",
  usage: ".disappear off | .disappear 24h | .disappear 7d | .disappear 90d",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    const endsWith = chatId.endsWith("@g.us");
    const remoteJid = extra.senderId || msg.key.participant || msg.key.remoteJid;
    const flag = extra.senderIsOwnerOrSudo || false;
    if (endsWith && !flag) {
      const { isSenderAdmin } = await isAdmin(sock, chatId, remoteJid);
      if (!isSenderAdmin) {
        const content = {
          text: "❌ Only group admins or bot owner can change disappearing messages.",
          ...options,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
    }
    if (!endsWith && !flag && !msg.key.fromMe) {
      const content = {
        text: "❌ Only the bot owner can change disappearing messages in DMs.",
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
          text: "*⏳ DISAPPEARING MESSAGES*\n\n*Usage:*\n• `.disappear off` — Disable\n• `.disappear 24h` — 24 hours\n• `.disappear 7d` — 7 days (default)\n• `.disappear 90d` — 90 days",
          ...options,
        },
        sendOptions,
      );
    }
    const options2 = {
      off: false,
      0: false,
      "24h": 86400,
      "1d": 86400,
      "7d": 604800,
      "1w": 604800,
      "90d": 7776000,
      "3m": 7776000,
    };
    if (!(option in options2)) {
      const content = {
        text: "❌ Invalid option: *" + option + "*\n\nChoose: `off`, `24h`, `7d`, `90d`",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const value2 = options2[option];
    try {
      await sock.sendMessage(chatId, {
        disappearingMessagesInChat: value2 === false ? false : value2,
      });
      const options3 = {
        off: "❌ Disappearing messages *disabled*",
        0: "❌ Disappearing messages *disabled*",
        "24h": "⏳ Disappearing messages set to *24 hours*",
        "1d": "⏳ Disappearing messages set to *24 hours*",
        "7d": "⏳ Disappearing messages set to *7 days*",
        "1w": "⏳ Disappearing messages set to *7 days*",
        "90d": "⏳ Disappearing messages set to *90 days*",
        "3m": "⏳ Disappearing messages set to *90 days*",
      };
      const content = {
        text: options3[option],
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("[DISAPPEAR] Error:", err.message);
      const content = {
        text: "❌ Failed to change disappearing messages: " + err.message,
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
