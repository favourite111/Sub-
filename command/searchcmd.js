// Powered by Mr Frank
const commandHandler = require("../utils/commandHandler.js");
module.exports = {
  command: "find",
  aliases: ["lookup", "searchcmd"],
  category: "general",
  description: "Find a command by keyword or description",
  usage: ".find [keyword]",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const lower = args.join(" ").toLowerCase();
    if (!lower) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "What are you looking for? Example: *.find status*",
        },
        sendOptions,
      );
    }
    try {
      const fromResult = Array.from(commandHandler.commands.values());
      const filtered = fromResult.filter((item) => {
        const value = item.command?.toLowerCase().includes(lower);
        const value2 = item.description?.toLowerCase().includes(lower);
        const value3 = item.aliases?.some((toLowerCase) =>
          toLowerCase.toLowerCase().includes(lower),
        );
        return value || value2 || value3;
      });
      if (filtered.length === 0) {
        const findSuggestionResult = commandHandler.findSuggestion(lower);
        let text = '❌ No commands found matching *"' + lower + '"*';
        if (findSuggestionResult) {
          text += "\n\nDid you mean: *." + findSuggestionResult + "*?";
        }
        const content = {
          text,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      let text = '🔍 *SEARCH RESULTS FOR:* "' + lower.toUpperCase() + '"\n\n';
      filtered.forEach((entry, entry2) => {
        const value = commandHandler.disabledCommands.has(entry.command.toLowerCase())
          ? "🔸"
          : "🔹";
        text += entry2 + 1 + ". " + value + " *." + entry.command + "*\n";
        text += "📝 _" + (entry.description || "No description available.") + "_\n";
        if (entry.aliases && entry.aliases.length > 0) {
          text += "🔗 Aliases: " + entry.aliases.join(", ") + "\n";
        }
        text += "\n";
      });
      text += "💡 _Tip: Use the prefix before the command name to run it._";
      const content = {
        text,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Search Error:", err);
      await sock.sendMessage(chatId, {
        text: "❌ An error occurred during the search.",
      });
    }
  },
};
