// Powered by Mr Frank
module.exports = {
  command: "clear",
  aliases: ["clr", "clean"],
  category: "owner",
  description: "Clear bot messages from chat",
  usage: ".clear",
  ownerOnly: true,
  async handler(sock, quoted, args, extra) {
    const { chatId, channelInfo } = extra;
    try {
      const content = {
        text: "Clearing bot messages...",
        ...channelInfo,
      };
      const sentMessage = await sock.sendMessage(chatId, content);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const options = {
        delete: sentMessage.key,
      };
      await sock.sendMessage(chatId, options);
    } catch (err) {
      console.error("Error clearing messages:", err);
      const content = {
        text: "An error occurred while clearing messages.",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
