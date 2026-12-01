// Powered by Mr Frank
const { initConfig, saveConfig } = require("./autoreply.js");
module.exports = {
  command: "addreply",
  aliases: ["newtrigger", "setreply"],
  category: "owner",
  description: "Add an auto-reply trigger",
  usage:
    ".addreply <trigger> | <response>\nFor exact match: .addreply exact:<trigger> | <response>\nUse {name} in response to mention sender name",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const remoteJid = extra.senderId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    const joined = args.join(" ");
    const indexOfResult = joined.indexOf("|");
    if (!joined || indexOfResult === -1) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "*➕ ADD AUTO-REPLY*\n\n*Usage:*\n`.addreply <trigger> | <response>`\n\n*Examples:*\n• `.addreply hello | Hi there! 👋`\n• `.addreply exact:good morning | Good morning! ☀️`\n• `.addreply hi | Hello {name}! How are you?`\n\n*Tips:*\n• Use `exact:` prefix for full message match\n• Without `exact:` it matches if message *contains* trigger\n• Use `{name}` in response to mention the sender's name",
          ...options,
        },
        sendOptions,
      );
    }
    let trimmed = joined.substring(0, indexOfResult).trim();
    const trimmed2 = joined.substring(indexOfResult + 1).trim();
    if (!trimmed || !trimmed2) {
      const content = {
        text: "❌ Both trigger and response are required.\n\nExample: `.addreply hello | Hi there!`",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    let flag = false;
    if (trimmed.toLowerCase().startsWith("exact:")) {
      flag = true;
      trimmed = trimmed.substring(6).trim();
    }
    if (!trimmed) {
      const content = {
        text: "❌ Trigger cannot be empty after `exact:` prefix.",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const initConfigResult = await initConfig();
    const found = initConfigResult.replies.find((item) => item.trigger === trimmed.toLowerCase());
    if (found) {
      const content = {
        text:
          '⚠️ A reply for *"' +
          trimmed +
          '"* already exists!\n\nUse `.delreply ' +
          trimmed +
          "` to remove it first.",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    initConfigResult.replies.push({
      trigger: trimmed.toLowerCase(),
      response: trimmed2,
      exactMatch: flag,
      addedBy: remoteJid,
      createdAt: Date.now(),
    });
    await saveConfig(initConfigResult);
    const sendOptions = {
      quoted: msg,
    };
    await sock.sendMessage(
      chatId,
      {
        text:
          "✅ *Auto-Reply Added!*\n\n" +
          ("🔑 *Trigger:* " + trimmed + "\n") +
          ("🎯 *Match type:* " + (flag ? "Exact" : "Contains") + "\n") +
          ("💬 *Response:* " + trimmed2),
        ...options,
      },
      sendOptions,
    );
  },
};
