// Powered by Mr Frank
module.exports = {
  command: "ship",
  aliases: ["couple"],
  category: "group",
  description: "Randomly ship two members in the group",
  usage: ".ship",
  groupOnly: true,
  async handler(sock, quoted, args, extra) {
    const { chatId, channelInfo } = extra;
    try {
      const groupMetadataResult = await sock.groupMetadata(chatId);
      const mapped = groupMetadataResult.participants.map((item) => item.id);
      const picked = mapped[Math.floor(Math.random() * mapped.length)];
      let value2;
      do {
        value2 = mapped[Math.floor(Math.random() * mapped.length)];
      } while (value2 === picked);
      const number = (senderId) => "@" + senderId.split("@")[0];
      await sock.sendMessage(chatId, {
        text: number(picked) + " ❤️ " + number(value2) + "\nCongratulations 💖🍻",
        mentions: [picked, value2],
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
