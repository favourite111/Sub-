// Powered by Mr Frank
const { setCommandReactState } = require("../utils/reactions.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const useDatabase = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL;
module.exports = {
  command: "cmdreact",
  aliases: ["creact", "commandreact"],
  category: "owner",
  description: "Toggle command reactions",
  usage: ".creact on/off",
  ownerOnly: true,
  async handler(sock, quoted, args, extra) {
    const { chatId, channelInfo } = extra;
    if (!args[0] || !["on", "off"].includes(args[0])) {
      const content = {
        text: "*Usage:*\n.creact on/off\n\nStorage: " + (useDatabase ? "Database" : "File System"),
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      return;
    }
    if (args[0] === "on") {
      await setCommandReactState(true);
      const content = {
        text: "*✅ Command reactions enabled*\n\nStorage: " + (useDatabase ? "Database" : "File System"),
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } else if (args[0] === "off") {
      await setCommandReactState(false);
      const content = {
        text: "*❌ Command reactions disabled*\n\nStorage: " + (useDatabase ? "Database" : "File System"),
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
