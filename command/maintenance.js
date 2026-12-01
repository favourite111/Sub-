// Powered by Mr Frank
const commandHandler = require("../utils/commandHandler.js");
let value = null;
module.exports = {
  command: "maintenance",
  aliases: ["mtnc", "lockdown"],
  category: "owner",
  description: "Disable non-owner commands for a duration or stop it early",
  usage: ".maintenance [minutes / stop]",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const number = args[0]?.toLowerCase();
    if (number === "stop" || number === "off") {
      if (value) {
        clearTimeout(value);
        value = null;
      }
      const fromResult = Array.from(commandHandler.commands.values());
      fromResult.forEach((entry) => {
        if (entry.category !== "owner") {
          commandHandler.disabledCommands.delete(entry.command.toLowerCase());
        }
      });
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "✅ *MAINTENANCE ENDED EARLY*\nAll commands are now active.",
        },
        sendOptions,
      );
    }
    const number2 = parseInt(number, 10);
    if (isNaN(number2) || number2 <= 0) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "❌ Usage: .maintenance [minutes] OR .maintenance stop",
        },
        sendOptions,
      );
    }
    try {
      if (value) {
        clearTimeout(value);
      }
      const fromResult = Array.from(commandHandler.commands.values());
      let count = 0;
      fromResult.forEach((entry) => {
        if (entry.category !== "owner" && entry.command !== "maintenance") {
          const lower = entry.command.toLowerCase();
          if (!commandHandler.disabledCommands.has(lower)) {
            commandHandler.disabledCommands.add(lower);
            count++;
          }
        }
      });
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "⚠️ *MAINTENANCE MODE STARTING*\n\n" +
            ("Locked: " + count + " commands\n") +
            ("Duration: " + number2 + "m\n\n") +
            '_Type ".maintenance stop" to enable commands early._',
        },
        sendOptions,
      );
      value = setTimeout(async () => {
        fromResult.forEach((entry) => {
          if (entry.category !== "owner") {
            commandHandler.disabledCommands.delete(entry.command.toLowerCase());
          }
        });
        value = null;
        await sock.sendMessage(chatId, {
          text: "✅ *MAINTENANCE FINISHED*\nCommands re-enabled automatically.",
        });
      }, number2 * 60000);
    } catch (err) {
      console.error("Maintenance Error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Action failed.",
        },
        sendOptions,
      );
    }
  },
};
