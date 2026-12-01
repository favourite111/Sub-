// Powered by Mr Frank
const { initConfig, saveConfig } = require("./autoreply.js");
module.exports = {
  command: "delreply",
  aliases: ["removereply", "rmreply"],
  category: "owner",
  description: "Delete an auto-reply trigger",
  usage: ".delreply <trigger>",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    if (!args || args.length === 0) {
      const content = {
        text: "❌ Please provide the trigger to delete.\n\nUsage: `.delreply hello`\nSee all triggers: `.listreplies`",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const trimmed = args.join(" ").toLowerCase().trim();
    const initConfigResult = await initConfig();
    const length = initConfigResult.replies.length;
    initConfigResult.replies = initConfigResult.replies.filter((item) => item.trigger !== trimmed);
    if (initConfigResult.replies.length === length) {
      const content = {
        text:
          '❌ No auto-reply found for *"' +
          trimmed +
          '"*\n\nUse `.listreplies` to see all triggers.',
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    await saveConfig(initConfigResult);
    const content = {
      text: '🗑️ *Auto-reply deleted!*\n\nTrigger *"' + trimmed + '"* has been removed.',
      ...options,
    };
    const sendOptions = {
      quoted: msg,
    };
    await sock.sendMessage(chatId, content, sendOptions);
  },
};
