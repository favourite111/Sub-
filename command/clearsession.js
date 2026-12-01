// Powered by Mr Frank
const fs = require("fs");
const path = require("path");
const isOwner = require("../utils/isOwner.js");
const { channelInfo } = require("../utils/messageConfig.js");
module.exports = {
  command: "clearsession",
  aliases: ["clearses", "csession"],
  category: "owner",
  description: "Clear session files",
  usage: ".clearsession",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const remoteJid = msg.key.participant || msg.key.remoteJid;
      const isOwnerResult = await isOwner(remoteJid, sock, chatId);
      if (!msg.key.fromMe && !isOwnerResult) {
        const content = {
          text: "*This command can only be used by the owner!*",
          ...channelInfo,
        };
        return await sock.sendMessage(chatId, content);
      }
      const joinedPath = path.join(process.cwd(), "session");
      if (!fs.existsSync(joinedPath)) {
        const content = {
          text: "*Session directory not found!*",
          ...channelInfo,
        };
        return await sock.sendMessage(chatId, content);
      }
      let count = 0;
      let count2 = 0;
      const items = [];
      const content = {
        text: "🔍 Optimizing session files for better performance...",
        ...channelInfo,
      };
      await sock.sendMessage(chatId, content);
      const readdirSyncResult = fs.readdirSync(joinedPath);
      let count3 = 0;
      let count4 = 0;
      for (const startsWith of readdirSyncResult) {
        if (startsWith.startsWith("app-state-sync-")) {
          count3++;
        }
        if (startsWith.startsWith("pre-key-")) {
          count4++;
        }
      }
      for (const startsWith of readdirSyncResult) {
        if (startsWith === "creds.json") {
          continue;
        }
        if (startsWith.startsWith("app-state-sync-key-")) {
          continue;
        }
        try {
          fs.unlinkSync(path.join(joinedPath, startsWith));
          count++;
        } catch (err) {
          count2++;
          items.push("Failed to delete " + startsWith + ": " + err.message);
        }
      }
      const value =
        "✅ Session files cleared successfully!\n\n📊 Statistics:\n" +
        ("• Total files cleared: " + count + "\n") +
        ("• App state sync files: " + count3 + "\n") +
        ("• Pre-key files: " + count4 + "\n") +
        (count2 > 0 ? "\n⚠️ Errors encountered: " + count2 + "\n" + items.join("\n") : "");
      const content2 = {
        text: value,
        ...channelInfo,
      };
      await sock.sendMessage(chatId, content2);
    } catch {
      const content = {
        text: "❌ Failed to clear session files!",
        ...channelInfo,
      };
      await sock.sendMessage(chatId, content);
    }
  },
};
