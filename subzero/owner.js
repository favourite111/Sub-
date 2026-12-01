// Powered by Mr Frank
module.exports = {
  command: "owner",
  aliases: ["creator"],
  category: "info",
  description: "Get the contact of the bot owner",
  usage: ".owner",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const config = extra.config;
    try {
      const trimmed = (
        "\nBEGIN:VCARD\nVERSION:3.0\nFN:" +
        config.botOwner +
        "\nTEL;waid=" +
        config.ownerNumber +
        ":" +
        config.ownerNumber +
        "\nEND:VCARD\n      "
      ).trim();
      const options = {
        vcard: trimmed,
      };
      const options2 = {
        displayName: config.botOwner,
        contacts: [options],
      };
      const options3 = {
        contacts: options2,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options3, sendOptions);
    } catch (err) {
      console.error("Owner Command Error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to fetch owner contact.",
        },
        sendOptions,
      );
    }
  },
};
