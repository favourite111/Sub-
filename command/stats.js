// Powered by Mr Frank
const commandHandler = require("../utils/commandHandler.js");
module.exports = {
  command: "perf",
  aliases: ["metrics", "diagnostics"],
  category: "general",
  description: "View command performance and error metrics",
  usage: ".perf",
  ownerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const getDiagnosticsResult = commandHandler.getDiagnostics();
      if (!getDiagnosticsResult || getDiagnosticsResult.length === 0) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "_No performance data collected yet._",
          },
          sendOptions,
        );
      }
      let text = "📊 *PLUGINS PERFORMANCE*\n\n";
      getDiagnosticsResult.forEach((entry, entry2) => {
        const value = entry.errors > 0 ? "❗ Errors: " + entry.errors : "✅ Smooth";
        text += entry2 + 1 + ". *" + entry.command.toUpperCase() + "*\n";
        text += "   ↳ Calls: " + entry.usage + "\n";
        text += "   ↳ Latency: " + entry.average_speed + "\n";
        text += "   ↳ Status: " + value + "\n\n";
      });
      const newsletterInfo = {
        newsletterJid: "120363319098372999@newsletter",
        newsletterName: "MEGA MD PERFORMANCE",
        serverMessageId: -1,
      };
      const options2 = {
        forwardingScore: 999,
        isForwarded: true,
        forwardedNewsletterMessageInfo: newsletterInfo,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: text.trim(),
          contextInfo: options2,
        },
        sendOptions,
      );
    } catch (err) {
      console.error("Error in perf command:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to fetch performance metrics.",
        },
        sendOptions,
      );
    }
  },
};
