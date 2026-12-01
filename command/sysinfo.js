// Powered by Mr Frank
const { exec } = require("child_process");
const { promisify } = require("util");
const os = require("os");
const promisifyResult = promisify(exec);
module.exports = {
  command: "sysinfo",
  aliases: ["system", "serverstats", "serverinfo"],
  category: "owner",
  description: "Show detailed server system information",
  usage: ".sysinfo",
  ownerOnly: true,
  async handler(sock, quoted, args, extra) {
    const { chatId, channelInfo } = extra;
    try {
      const totalmemResult = os.totalmem();
      const freememResult = os.freemem();
      const value = totalmemResult - freememResult;
      const callback = (arg2) =>
        arg2 > 1073741824
          ? (arg2 / 1073741824).toFixed(2) + " GB"
          : (arg2 / 1048576).toFixed(0) + " MB";
      const callbackResult = callback(totalmemResult);
      const callbackResult2 = callback(value);
      const callbackResult3 = callback(freememResult);
      let text = "N/A";
      let text2 = "N/A";
      let text3 = "N/A";
      let text4 = "N/A";
      try {
        const trimmed = (await promisifyResult("df -h /")).stdout.trim();
        const items = trimmed.split("\n")[1]?.split(/\s+/) || [];
        text = items[1] || "N/A";
        text2 = items[2] || "N/A";
        text3 = items[3] || "N/A";
        text4 = items[4] || "N/A";
      } catch {}
      const number = Math.floor(process.uptime());
      const number2 = Math.floor(number / 86400);
      const number3 = Math.floor((number % 86400) / 3600);
      const number4 = Math.floor((number % 3600) / 60);
      const number5 = number % 60;
      const value2 =
        number2 > 0
          ? number2 + "d " + number3 + "h " + number4 + "m"
          : number3 > 0
            ? number3 + "h " + number4 + "m " + number5 + "s"
            : number4 + "m " + number5 + "s";
      const cpusResult = os.cpus();
      const text5 = cpusResult[0]?.model?.trim() || "Unknown";
      const length = cpusResult.length;
      const joined = os
        .loadavg()
        .map((item) => item.toFixed(2))
        .join(", ");
      const platformResult = os.platform();
      const archResult = os.arch();
      const version = process.version;
      const hostnameResult = os.hostname();
      const value3 =
        "╔══════════════════════════════╗\n║     🖥️  *SERVER STATS*        ║\n╚══════════════════════════════╝\n\n" +
        ("🏠 *Host:* " + hostnameResult + "\n") +
        ("🐧 *OS:* " + platformResult + " (" + archResult + ")\n") +
        ("⏱️ *Bot Uptime:* " + value2 + "\n") +
        ("🟢 *Node.js:* " + version + "\n\n") +
        "━━━━━━ 🧠 CPU ━━━━━━\n" +
        ("🔧 *Model:* " + text5 + "\n") +
        ("⚙️ *Cores:* " + length + "\n") +
        ("📊 *Load Avg:* " + joined + "\n\n") +
        "━━━━━━ 💾 Memory ━━━━━━\n" +
        ("📦 *Total:* " + callbackResult + "\n") +
        ("🔴 *Used:* " + callbackResult2 + "\n") +
        ("🟢 *Free:* " + callbackResult3 + "\n\n") +
        "━━━━━━ 💿 Disk (/) ━━━━━━\n" +
        ("📦 *Total:* " + text + "\n") +
        ("🔴 *Used:* " + text2 + " (" + text4 + ")\n") +
        ("🟢 *Free:* " + text3);
      const content = {
        text: value3,
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      const content = {
        text: "❌ Failed to get system info: " + err.message,
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
