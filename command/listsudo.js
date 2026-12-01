// Powered by Mr Frank
const { getSudoList } = require("../utils/index.js");
const { cleanJid } = require("../utils/isOwner.js");
module.exports = {
  command: "listsudo",
  aliases: ["listowner", "sudolist"],
  category: "owner",
  description: "List all temporary sudo owners",
  usage: ".listsudo",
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
    const getSudoListResult = await getSudoList();
    if (!getSudoListResult || getSudoListResult.length === 0) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ No temporary owners found.",
        },
        sendOptions,
      );
      return;
    }
    let text = "`🤴 List of Sudo Owners:`\n\n";
    getSudoListResult.forEach((entry, entry2) => {
      text += entry2 + 1 + ". " + cleanJid(entry) + "\n";
    });
    const options = {
      image: {
        url: "https://files.catbox.moe/18il7k.jpg",
      },
      caption: text,
      mentions: getSudoListResult,
    };
    const sendOptions = {
      quoted: msg,
    };
    await sock.sendMessage(chatId, options, sendOptions);
  },
};
