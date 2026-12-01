// Powered by Mr Frank
module.exports = {
  command: "return",
  aliases: ["details", "det", "ret", "rawmsg"],
  category: "owner",
  description: "Show full raw structure of a quoted message (debugging)",
  usage: ".return (reply to a message)",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    if (!quotedMessage) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "⚠️ *Please reply to a message to inspect it.*\n\nUsage: *.return* (while quoting a message)",
        },
        sendOptions,
      );
    }
    try {
      const jsonString = JSON.stringify(quotedMessage, null, 2);
      const count = 3500;
      const items = [];
      for (let count2 = 0; count2 < jsonString.length; count2 += count) {
        items.push(jsonString.slice(count2, count2 + count));
      }
      for (let count2 = 0; count2 < items.length; count2++) {
        const value =
          items.length > 1 ? "📦 *Part " + (count2 + 1) + "/" + items.length + "*\n\n" : "";
        const content = {
          text: value + "```\n" + items[count2] + "\n```",
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        if (count2 < items.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 800));
        }
      }
    } catch (err) {
      console.error("[RETURN] Error:", err);
      const content = {
        text: "❌ Failed to process message: " + err.message,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
