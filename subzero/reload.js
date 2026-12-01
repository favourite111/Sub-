// Powered by Mr Frank
export default {
  command: "reload",
  aliases: ["refresh", "reloadsubzero"],
  category: "owner",
  description: "Reload all subzero commands",
  usage: ".reload",
  ownerOnly: true,
  async handler(sock, key, arg) {
    const remoteJid = key.key.remoteJid;
    const value = (await import("../lib/commandHandler.js")).default;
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
