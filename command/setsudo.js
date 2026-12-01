// Powered by Mr Frank
const { addSudo } = require("../utils/index.js");
const { cleanJid } = require("../utils/isOwner.js");
function fn(message, args) {
  if (message.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0]) {
    return message.message.extendedTextMessage.contextInfo.mentionedJid[0];
  }
  if (message.message?.extendedTextMessage?.contextInfo?.quotedMessage) {
    return message.message.extendedTextMessage.contextInfo.participant;
  }
  const joined = args.join(" ");
  const matchResult = joined.match(/\b(\d{7,15})\b/);
  if (matchResult) {
    return matchResult[1] + "@s.whatsapp.net";
  }
  return null;
}
module.exports = {
  command: "setsudo",
  aliases: ["addsudo", "addowner"],
  category: "owner",
  description: "Add a temporary sudo owner",
  usage: ".setsudo @user or number",
  strictOwnerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const senderIsOwnerOrSudo = msg.key.fromMe || extra.senderIsOwnerOrSudo;
    if (!senderIsOwnerOrSudo) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "_❗ This Command Can Only Be Used By My Owner!_",
        },
        sendOptions,
      );
      return;
    }
    const value = fn(msg, args);
    if (!value) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Please mention a user, reply to a message, or provide a number.",
        },
        sendOptions,
      );
      return;
    }
    const cleanJidResult = cleanJid(value);
    const addSudo2 = await addSudo(value);
    const options = {
      image: {
        url: "https://files.catbox.moe/18il7k.jpg",
      },
      caption: addSudo2
        ? "✅ Successfully Added @" + cleanJidResult + " As Temporary Owner"
        : "❌ Failed to add sudo — user may already be in the list.",
      mentions: [value],
    };
    const sendOptions = {
      quoted: msg,
    };
    await sock.sendMessage(chatId, options, sendOptions);
  },
};
