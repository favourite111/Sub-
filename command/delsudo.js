// Powered by Mr Frank
const { removeSudo } = require("../utils/index.js");
const { cleanJid } = require("../utils/isOwner.js");
const config = require("../config.js");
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
  command: "delsudo",
  aliases: ["delowner", "deletesudo", "removesudo"],
  category: "owner",
  description: "Remove a temporary sudo owner",
  usage: ".delsudo @user or number",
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
    const cleanJidResult2 = cleanJid(config.ownerNumber);
    if (cleanJidResult === cleanJidResult2) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Cannot remove the Main Owner from sudo list.",
        },
        sendOptions,
      );
      return;
    }
    const removeSudo2 = await removeSudo(value);
    const options = {
      image: {
        url: "https://files.catbox.moe/18il7k.jpg",
      },
      caption: removeSudo2
        ? "✅ Successfully Removed @" + cleanJidResult + " From Temporary Owners"
        : "❌ Failed to remove sudo — user may not be in the list.",
      mentions: [value],
    };
    const sendOptions = {
      quoted: msg,
    };
    await sock.sendMessage(chatId, options, sendOptions);
  },
};
