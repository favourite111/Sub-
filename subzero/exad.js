// Powered by Mr Frank
module.exports = {
  command: "excard",
  aliases: [],
  category: "tools",
  description: "Create a rich media card",
  usage: ".excard Title | Body | ImageURL",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const joined = args.join(" ");
    if (!joined.includes("|")) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "*Usage:* .excard Title | Body | ImageURL\n\n*Example:* .excard Google | Search anything | https://google.com/logo.png",
        },
        sendOptions,
      );
    }
    const [item, item2, item3] = joined.split("|").map((item4) => item4.trim());
    const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const imageMessage = quotedMessage?.imageMessage;
    const sendOptions = {
      quoted: msg,
    };
    await sock.sendMessage(
      chatId,
      {
        text: item2 || " ",
        contextInfo: {
          externalAdReply: {
            title: item,
            body: "Shared via SubZero MD",
            thumbnailUrl: item3 || "https://i.ibb.co/3S6f0mS/default.jpg",
            mediaType: 1,
            renderLargerThumbnail: true,
            sourceUrl: item3 || "https://github.com",
          },
        },
      },
      sendOptions,
    );
  },
};
