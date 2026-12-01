// Powered by Mr Frank
module.exports = {
  command: "reload",
  aliases: ["refresh", "reloadsubzero"],
  category: "owner",
  description: "Reload all subzero commands",
  usage: ".reload",
  ownerOnly: true,
  async handler(sock, msg, arg) {
    const remoteJid = msg.key.remoteJid;
    const value = require("../utils/commandHandler.js");
    try {
      const now = Date.now();
      value.reloadCommands();
      const now2 = Date.now();
      await sock.sendMessage(remoteJid, {
        text: "✅ Reloaded " + value.commands.size + " commands in " + (now2 - now) + "ms",
      });
    } catch (err) {
      const content = {
        text: "❌ Reload failed: " + err.message,
      };
      await sock.sendMessage(remoteJid, content);
    }
  },
};
