// Powered by Mr Frank
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
module.exports = {
  command: "dlstatus",
  aliases: ["swdl", "statusdl"],
  category: "download",
  description: "Download quoted Status updates",
  usage: "Reply to a status and type .dlstatus",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const message = msg.message;
    const value = Object.keys(message)[0];
    const contextInfo = message[value]?.contextInfo;
    if (!contextInfo || contextInfo.remoteJid !== "status@broadcast") {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "Please reply/quote a Status update to download it.",
        },
        sendOptions,
      );
    }
    const quotedMessage = contextInfo.quotedMessage;
    if (!quotedMessage) {
      return;
    }
    try {
      const replace = Object.keys(quotedMessage)[0];
      const caption = quotedMessage[replace];
      if (replace === "conversation" || replace === "extendedTextMessage") {
        const text = quotedMessage.conversation || quotedMessage.extendedTextMessage?.text;
        const content = {
          text: "📝 *Status Text:*\n\n" + text,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      const stream = await downloadContentFromMessage(caption, replace.replace("Message", ""));
      let fromResult = Buffer.from([]);
      for await (const value2 of stream) {
        fromResult = Buffer.concat([fromResult, value2]);
      }
      if (replace === "imageMessage") {
        const options = {
          image: fromResult,
          caption: caption.caption || "",
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options, sendOptions);
      } else if (replace === "videoMessage") {
        const options = {
          video: fromResult,
          caption: caption.caption || "",
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options, sendOptions);
      }
    } catch (err) {
      console.error("SW Download Error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to download status media.",
        },
        sendOptions,
      );
    }
  },
};
