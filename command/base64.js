// Powered by Mr Frank
module.exports = {
  command: "base64",
  aliases: ["b64", "encode"],
  category: "tools",
  description: "Encode text to Base64",
  usage: ".base64 <text> OR reply to a message",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      let text = args?.join(" ") || "";
      const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      if (quotedMessage) {
        text =
          quotedMessage.conversation ||
          quotedMessage.extendedTextMessage?.text ||
          quotedMessage.imageMessage?.caption ||
          quotedMessage.videoMessage?.caption ||
          text;
      }
      text = text.replace(/^\.\w+\s*/, "").trim();
      if (!text) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "*Please provide text to encode or reply to a message.*\nExample: .base64 Hello World",
          },
          sendOptions,
        );
      }
      const buffer = Buffer.from(text, "utf-8").toString("base64");
      const text3 = "*🔗 Base64 Encoded:*\n\n" + buffer;
      const content = {
        text: text3,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Base64 plugin error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to encode text.",
        },
        sendOptions,
      );
    }
  },
};
