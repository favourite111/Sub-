// Powered by Mr Frank
const { join } = require("path");
const { unlinkSync, readdirSync } = require("fs");
module.exports = {
  command: "delplugin",
  aliases: ["deleteplugin", "rmplugin"],
  category: "owner",
  description: "Delete a plugin by name (owner only)",
  usage: ".delplugin <plugin_name>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      if (!args || !args[0]) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "*🌟Example usage:*\n.delplugin main-menu",
          },
          sendOptions,
        );
      }
      const joined = join(process.cwd(), "command");
      const filtered = readdirSync(joined).filter((senderId) => senderId.endsWith(".js"));
      const mapped = filtered.map((senderId) => senderId.replace(".js", ""));
      if (!mapped.includes(args[0])) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "🗃️ This plugin doesn't exist!\n\nAvailable plugins:\n" + mapped.join("\n"),
          },
          sendOptions,
        );
      }
      const joined2 = join(joined, args[0] + ".js");
      unlinkSync(joined2);
      const content = {
        text: '⚠️ Plugin "' + args[0] + '.js" has been deleted.',
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("rmplugin error:", err);
      const content = {
        text: "❌ Failed to delete plugin: " + err.message,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
