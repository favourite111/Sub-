// Powered by Mr Frank
module.exports = {
  command: "brainfuck",
  aliases: ["bfcode", "obfuscate"],
  category: "tools",
  description: "Convert text into Brainfuck code",
  usage: ".brainfuck <text> OR reply to a message",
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
            text: "*Please provide text or reply to a message to obfuscate!*",
          },
          sendOptions,
        );
      }
      let text2 = "";
      let count = 0;
      for (let count2 = 0; count2 < text.length; count2++) {
        const charCodeAtResult = text.charCodeAt(count2);
        const count3 = charCodeAtResult - count;
        if (count3 > 0) {
          text2 += "+".repeat(count3);
        } else if (count3 < 0) {
          text2 += "-".repeat(Math.abs(count3));
        }
        text2 += ".";
        count = charCodeAtResult;
      }
      const text3 = "*❄️ Brainfuck Obfuscated Text:*\n\n" + text2;
      const content = {
        text: text3,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("BF Encoding Error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Error generating code.",
        },
        sendOptions,
      );
    }
  },
};
