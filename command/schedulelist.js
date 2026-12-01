// Powered by Mr Frank
const { loadSchedules, formatTimeLeft } = require("./schedule.js");
module.exports = {
  command: "schedulelist",
  aliases: ["schedlist", "schedules", "reminders"],
  category: "utility",
  description: "View all scheduled messages for this chat",
  usage: ".schedulelist",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const remoteJid = extra.senderId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    const loadSchedulesResult = await loadSchedules();
    const filtered = loadSchedulesResult.filter(
      (item) => item.chatId === chatId || item.senderId === remoteJid,
    );
    if (filtered.length === 0) {
      const content = {
        text: "📭 *No scheduled messages found*\n\nUse `.schedule <time> <message>` to schedule one!",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const now = Date.now();
    const joined = filtered
      .map((item, item2) => {
        const formatTimeLeftResult = formatTimeLeft(item.sendAt - now);
        const value =
          item.message.length > 40 ? item.message.substring(0, 40) + "..." : item.message;
        return (
          item2 +
          1 +
          ". 📌 *ID:* " +
          item.id +
          " | ⏳ " +
          formatTimeLeftResult +
          "\n    💬 " +
          value
        );
      })
      .join("\n\n");
    const content = {
      text:
        "*⏰ SCHEDULED MESSAGES (" +
        filtered.length +
        ")*\n\n" +
        joined +
        "\n\n_Use .schedulecancel <ID> to cancel_",
      ...options,
    };
    const sendOptions = {
      quoted: msg,
    };
    await sock.sendMessage(chatId, content, sendOptions);
  },
};
