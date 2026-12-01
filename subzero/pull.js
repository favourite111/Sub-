// Powered by Mr Frank
import { createRequire } from "module";
const require = createRequire(import.meta.url);
// simple-git is CJS behind an ESM wrapper — it exposes no `default`.
const simple_git = require("simple-git");
export default {
  command: "gitpull",
  aliases: ["refresh", "pull"],
  category: "owner",
  description: "Reload all plugins (Pull changes from git if available)",
  usage: ".gitpull",
  ownerOnly: true,
  async handler(sock, key) {
    const remoteJid = key.key.remoteJid;
    const value = (await import("../lib/commandHandler.js")).default;
    const value2 = simple_git();
    const now = Date.now();
    let text = "Local reload only";
    try {
      const checkIsRepo = await value2.checkIsRepo();
      if (checkIsRepo) {
        const getRemotesResult = await value2.getRemotes(true);
        if (getRemotesResult.some((item) => item.name === "origin")) {
          await value2.pull();
          text = "Pulled from git remote";
        }
      }
    } catch (err) {
      text = "Git unavailable, used local files";
    }
    try {
      value.reloadCommands();
      const now2 = Date.now();
      await sock.sendMessage(remoteJid, {
        text:
          "✅ Reload complete\n" +
          ("🔄 Mode: " + text + "\n") +
          ("📦 Plugins: " + value.commands.size + "\n") +
          ("⏱ Time: " + (now2 - now) + "ms"),
      });
    } catch (err) {
      const content = {
        text: "❌ Reload failed: " + err.message,
      };
      await sock.sendMessage(remoteJid, content);
    }
  },
};
