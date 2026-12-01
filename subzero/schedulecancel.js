// Powered by Mr Frank
const { loadSchedules, saveSchedules } = require("./schedule.js");
module.exports = {
  command: "schedulecancel",
  aliases: ["schedcancel", "cancelschedule", "unschedule"],
  category: "utility",
  description: "Cancel a scheduled message by its ID",
  usage: ".schedulecancel <ID>",
  async handler(sock, msg, length, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const remoteJid = extra.senderId || msg.key.remoteJid;
    const options = extra.channelInfo || {};
    if (!length || length.length === 0) {
      const content = {
        text: "❌ Please provide the schedule ID.\n\nUsage: `.schedulecancel <ID>`\nGet IDs: `.schedulelist`",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const upper = length[0].toUpperCase();
    const loadSchedulesResult = await loadSchedules();
    const findIndexResult = loadSchedulesResult.findIndex(
      (extra2) =>
        extra2.id === upper && (extra2.chatId === chatId || extra2.senderId === remoteJid),
    );
    if (findIndexResult === -1) {
      const content = {
        text:
          "❌ No scheduled message found with ID *" +
          upper +
          "*\n\nUse `.schedulelist` to see your scheduled messages.",
        ...options,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const value = loadSchedulesResult.splice(findIndexResult, 1)[0];
    await saveSchedules(loadSchedulesResult);
    const content = {
      text: "🗑️ *Schedule Cancelled!*\n\n📌 *ID:* " + value.id + "\n💬 *Message:* " + value.message,
      ...options,
    };
    const sendOptions = {
      quoted: msg,
    };
    await sock.sendMessage(chatId, content, sendOptions);
  },
};
