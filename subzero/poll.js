// Powered by Mr Frank
module.exports = {
  command: "poll",
  aliases: ["createpoll", "newpoll"],
  category: "group",
  description: "Create a native WhatsApp poll in the group",
  usage: ".poll <Question> | <Option1> | <Option2> | ...",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    const joined = args.join(" ");
    const filtered = joined
      .split("|")
      .map((item) => item.trim())
      .filter(Boolean);
    if (filtered.length < 3) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "*📊 CREATE A POLL*\n\n*Usage:*\n`.poll <Question> | <Option1> | <Option2> | ...`\n\n*Example:*\n`.poll Favourite color? | Red | Blue | Green | Yellow`\n\n_Minimum 2 options. Maximum 12 options._",
          ...options,
        },
        sendOptions,
      );
    }
    const value = filtered[0];
    const sliceResult = filtered.slice(1);
    if (sliceResult.length > 12) {
      const content = {
        text: "❌ Maximum 12 options allowed.",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    try {
      const options2 = {
        name: value,
        values: sliceResult,
        selectableCount: 1,
      };
      const options3 = {
        poll: options2,
      };
      await sock.sendMessage(chatId, options3);
    } catch (err) {
      console.error("[POLL] Error sending poll:", err.message);
      const content = {
        text: "❌ Failed to create poll. Please try again.",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
