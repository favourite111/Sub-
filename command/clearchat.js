// Powered by Mr Frank
const isAdmin = require("../utils/isAdmin.js");
module.exports = {
  command: "clearchat",
  aliases: ["deletechat"],
  category: "owner",
  description: "Clear/delete the current chat",
  usage: ".clearchat",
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
          text: "❌ Only group admins or bot owner can clear this chat.",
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
        text: "❌ Only the bot owner can clear DM chats.",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    try {
      const options2 = {
        key: msg.key,
        messageTimestamp: msg.messageTimestamp,
      };
      const options3 = {
        delete: true,
        lastMessages: [options2],
      };
      await sock.chatModify(options3, chatId);
      const content = {
        text: "🗑️ *Chat cleared successfully!*",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("[CLEARCHAT] Error:", err.message);
      const content = {
        text: "❌ Failed to clear chat: " + err.message,
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
