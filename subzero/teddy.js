// Powered by Mr Frank
const options = {};
const callback = (delay) => new Promise((resolve) => setTimeout(resolve, delay));
module.exports = {
  command: "teddy",
  aliases: [],
  category: "fun",
  description: "Send an animated teddy with cute emojis",
  usage: ".teddy",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const remoteJid = msg.key.participant || msg.key.remoteJid;
    if (options[remoteJid]) {
      return;
    }
    options[remoteJid] = true;
    const items = [
      "❤",
      "💕",
      "😻",
      "🧡",
      "💛",
      "💚",
      "💙",
      "💜",
      "🖤",
      "❣",
      "💞",
      "💓",
      "💗",
      "💖",
      "💘",
      "💝",
      "💟",
      "♥",
      "💌",
      "🙂",
      "🤗",
      "😌",
      "😉",
      "🤗",
      "😊",
      "🎊",
      "🎉",
      "🎁",
      "🎈",
    ];
    try {
      const sendOptions = {
        quoted: msg,
      };
      const sentMessage = await sock.sendMessage(
        chatId,
        {
          text: "(\\_/)\n( •.•)\n/>🤍",
        },
        sendOptions,
      );
      for (let count = 0; count < items.length; count++) {
        await callback(500);
        const options2 = {
          conversation: "(\\_/)\n( •.•)\n/>" + items[count],
        };
        const options3 = {
          key: sentMessage.key,
          type: 14,
          editedMessage: options2,
        };
        const options4 = {
          protocolMessage: options3,
        };
        await sock.relayMessage(chatId, options4, {});
      }
    } catch (err) {
      console.error("Error in teddy command:", err);
      try {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "❌ Something went wrong while sending teddy emojis.",
          },
          sendOptions,
        );
      } catch {}
    } finally {
      delete options[remoteJid];
    }
  },
};
