// Powered by Mr Frank
module.exports = {
  command: "ship",
  aliases: ["couple"],
  category: "group",
  description: "Randomly ship two members in the group",
  usage: ".ship",
  groupOnly: true,
  async handler(sock, quoted, args, arg) {
    const { chatId, channelInfo } = arg;
    try {
      const groupMetadataResult = await sock.groupMetadata(chatId);
      const mapped = groupMetadataResult.participants.map((item) => item.id);
      const value = mapped[Math.floor(Math.random() * mapped.length)];
      let value2;
      do {
        value2 = mapped[Math.floor(Math.random() * mapped.length)];
      } while (value2 === value);
      const callback = (split) => "@" + split.split("@")[0];
      await sock.sendMessage(chatId, {
        text: callback(value) + " ❤️ " + callback(value2) + "\nCongratulations 💖🍻",
        mentions: [value, value2],
        ...channelInfo,
      });
    } catch (err) {
      console.error("Error in ship command:", err);
      const content = {
        text: "❌ Failed to ship! Make sure this is a group.",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
