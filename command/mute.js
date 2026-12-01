// Powered by Mr Frank
module.exports = {
  command: "mute",
  aliases: ["silence"],
  category: "admin",
  description: "Mute the group for a specified duration",
  usage: ".mute [duration in minutes]",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, quoted, args, extra) {
    const { chatId, channelInfo } = extra;
    const value = args[0] ? parseInt(args[0], 10) : undefined;
    try {
      await sock.groupSettingUpdate(chatId, "announcement");
      if (value !== undefined && value > 0) {
        const number = value * 60 * 1000;
        const content = {
          text: "The group has been muted for " + value + " minutes.",
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        setTimeout(async () => {
          try {
            await sock.groupSettingUpdate(chatId, "not_announcement");
            const content2 = {
              text: "The group has been unmuted.",
              ...channelInfo,
            };
            await sock.sendMessage(chatId, content2);
          } catch (err) {
            console.error("Error unmuting group:", err);
          }
        }, number);
      } else {
        const content = {
          text: "The group has been muted.",
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      }
    } catch (err) {
      console.error("Error muting/unmuting the group:", err);
      const content = {
        text: "An error occurred while muting/unmuting the group. Please try again.",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
