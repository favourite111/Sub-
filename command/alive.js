// Powered by Mr Frank
const os = require("os");
const process = require("process");
module.exports = {
  command: "alive",
  aliases: ["status", "bot"],
  category: "general",
  description: "Check bot status and system info",
  usage: ".alive",
  isPrefixless: true,
  async handler(sock, quoted, args, extra) {
    const { chatId, config } = extra;
    try {
      let number = Math.floor(process.uptime());
      const number2 = Math.floor(number / 86400);
      number %= 86400;
      const number3 = Math.floor(number / 3600);
      number %= 3600;
      const number4 = Math.floor(number / 60);
      const number5 = number % 60;
      const items = [];
      if (number2) {
        items.push(number2 + "d");
      }
      if (number3) {
        items.push(number3 + "h");
      }
      if (number4) {
        items.push(number4 + "m");
      }
      if (number5 || items.length === 0) {
        items.push(number5 + "s");
      }
      const joined = items.join(" ");
      const formatted = (os.totalmem() / 1024 / 1024).toFixed(0);
      const formatted2 = (os.freemem() / 1024 / 1024).toFixed(0);
      const formatted3 = (Number(formatted) - Number(formatted2)).toFixed(0);
      const number6 = Math.round((Number(formatted3) / Number(formatted)) * 100);
      const formatted4 = os.loadavg()[0].toFixed(2);
      const platformResult = os.platform();
      const archResult = os.arch();
      const version = process.version;
      const value = (() => {
        const number7 = Math.round(number6 / 10);
        return "█".repeat(number7) + "░".repeat(10 - number7);
      })();
      const text =
        "╔═══════════════════════╗\n" +
        ("║   *⚡ " + config.botName + " ⚡*   \n") +
        "╚═══════════════════════╝\n\n> *✅ Status:* _Online & Running_\n" +
        ("> *🔖 Version:* _" + config.version + "_\n") +
        ("> *⏱️ Uptime:* _" + joined + "_\n\n") +
        "*━━━━━ 📊 System Stats ━━━━━*\n\n" +
        ("> *💾 RAM:* `[" + value + "] " + number6 + "%`\n") +
        ("> *📦 Used:* _" + formatted3 + " MB / " + formatted + " MB_\n") +
        ("> *🖥️ CPU Load:* _" + formatted4 + "_\n") +
        ("> *⚙️ Platform:* _" + platformResult + " (" + archResult + ")_\n") +
        ("> *🟢 Node.js:* _" + version + "_\n\n") +
        "*━━━━━━━━━━━━━━━━━━━━━━━*\n> 🛠️ _Developed by *Mr Frank*_\n> 💬 _Powered by *SUBZERO MD*_";
      const newsletterInfo = {
        newsletterJid: "120363319098372999@newsletter",
        newsletterName: "𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐌𝐃 𝐕7",
        serverMessageId: -1,
      };
      const options2 = {
        forwardingScore: 999,
        isForwarded: true,
        forwardedNewsletterMessageInfo: newsletterInfo,
      };
      const content = {
        text,
        contextInfo: options2,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Error in alive command:", err);
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "✅ Bot is alive and running!",
        },
        sendOptions,
      );
    }
  },
};
