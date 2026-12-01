// Powered by Mr Frank
const lightweightStore = require("../utils/lightweight_store.js");
const config = require("../config.js");
module.exports = {
  command: "setprefix",
  aliases: ["prefix", "changeprefix"],
  category: "owner",
  description: "Change the bot command prefix at runtime",
  usage: ".setprefix <new_prefix>",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const prefix = config.prefix;
    const option = args[0];
    if (!option) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text:
            "*📌 PREFIX SETTINGS*\n\n" +
            ("*Current Prefix:* `" + prefix + "`\n\n") +
            "*Usage:* .setprefix <new_prefix>\n*Examples:*\n• .setprefix !\n• .setprefix #\n• .setprefix /\n\n_Prefix must be 1–3 characters._",
        },
        sendOptions,
      );
    }
    if (option.length > 3) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "❌ *Prefix too long!*\nPrefix must be 1–3 characters only.",
        },
        sendOptions,
      );
    }
    try {
      const options = {
        prefix: option,
      };
      await lightweightStore.saveSetting("global", "customPrefix", options);
      config.prefix = option;
      config.prefixes = [option];
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "✅ *Prefix changed to:* `" +
            option +
            "`\n\nAll commands now use this prefix.\n" +
            ("*Example:* " + option + "menu\n\n") +
            "_Note: This resets on bot restart unless set in your environment._",
        },
        sendOptions,
      );
    } catch (err) {
      console.error("Setprefix error:", err);
      const content = {
        text: "❌ Failed to change prefix: " + err.message,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
