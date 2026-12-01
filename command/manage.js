// Powered by Mr Frank
const commandHandler = require("../utils/commandHandler.js");
module.exports = {
  command: "manage",
  aliases: ["ctrl", "control"],
  category: "owner",
  description: "Manage bot commands and aliases",
  usage: ".manage [toggle/alias] [command_name] [new_alias]",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const option = args[0]?.toLowerCase();
    const value2 = args[1]?.toLowerCase();
    try {
      if (option === "toggle") {
        if (!commandHandler.commands.has(value2)) {
          const content = {
            text: "❌ Command *" + value2 + "* not found.",
          };
          const sendOptions = {
            quoted: msg,
          };
          return await sock.sendMessage(chatId, content, sendOptions);
        }
        const toggleCommandResult = commandHandler.toggleCommand(value2);
        const content = {
          text: "✅ Command *" + value2 + "* has been *" + toggleCommandResult + "*.",
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      if (option === "alias") {
        const value3 = args[2]?.toLowerCase();
        if (!value2 || !value3) {
          const sendOptions = {
            quoted: msg,
          };
          return await sock.sendMessage(
            chatId,
            {
              text: "❌ Usage: .manage alias [command] [new_alias]",
            },
            sendOptions,
          );
        }
        if (!commandHandler.commands.has(value2)) {
          const content = {
            text: "❌ Source command *" + value2 + "* not found.",
          };
          const sendOptions = {
            quoted: msg,
          };
          return await sock.sendMessage(chatId, content, sendOptions);
        }
        commandHandler.aliases.set(value3, value2);
        const content = {
          text: "✅ Added alias *" + value3 + "* for command *" + value2 + "*.",
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      const text =
        "🛠️ *COMMAND MANAGER*\n\n*⁠• Toggle:* .manage toggle [name]\n*• Alias:* .manage alias [name] [new_alias]\n*• Reload:* Run your reload command to reset changes.";
      const content = {
        text,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Error in manage plugin:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Management action failed.",
        },
        sendOptions,
      );
    }
  },
};
