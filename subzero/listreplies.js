// Powered by Mr Frank
const { initConfig } = require("./autoreply.js");
module.exports = {
  command: "listreplies",
  aliases: ["autoreplies", "replylist", "replies"],
  category: "owner",
  description: "List all configured auto-reply triggers",
  usage: ".listreplies",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    const initConfigResult = await initConfig();
    if (initConfigResult.replies.length === 0) {
      const content = {
        text:
          "📭 *No auto-replies configured yet*\n\nStatus: " +
          (initConfigResult.enabled ? "✅ Enabled" : "❌ Disabled") +
          "\n\nUse `.addreply <trigger> | <response>` to add one!",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const joined = initConfigResult.replies
      .map((item, item2) => {
        const value =
          item.response.length > 40 ? item.response.substring(0, 40) + "..." : item.response;
        const value2 = item.exactMatch ? "🎯" : "🔍";
        return item2 + 1 + ". " + value2 + " *" + item.trigger + "*\n    ↳ " + value;
      })
      .join("\n\n");
    const sendOptions = {
      quoted: msg,
    };
    await sock.sendMessage(
      chatId,
      {
        text:
          "*🤖 AUTO-REPLIES (" +
          initConfigResult.replies.length +
          ")*\n" +
          ("*Status:* " + (initConfigResult.enabled ? "✅ Enabled" : "❌ Disabled") + "\n\n") +
          (joined + "\n\n") +
          "🎯 = exact match | 🔍 = contains\n_Use .delreply <trigger> to remove one_",
        ...options,
      },
      sendOptions,
    );
  },
};
