// Powered by Mr Frank
export default {
  command: "uptime",
  aliases: ["runtime"],
  category: "general",
  description: "Show bot status information",
  usage: ".uptime",
  isPrefixless: true,
  async handler(sock, key) {
    const remoteJid = key.key.remoteJid;
    const value = (await import("../lib/commandHandler.js")).default;
    const number = process.uptime() * 1000;
    const callback = (arg) => {
      const number2 = Math.floor(arg / 1000) % 60;
      const number3 = Math.floor(arg / 60000) % 60;
      const number4 = Math.floor(arg / 3600000) % 24;
      const number5 = Math.floor(arg / 86400000);
      const items = [];
      if (number5) {
        items.push(number5 + "d");
      }
      if (number4) {
        items.push(number4 + "h");
      }
      if (number3) {
        items.push(number3 + "m");
      }
      items.push(number2 + "s");
      return items.join(" ");
    };
    const value2 = new Date(Date.now() - number).toLocaleString();
    const formatted = (process.memoryUsage().rss / 1024 / 1024).toFixed(1);
    const size = value.commands.size;
    const value3 = (await import("../config.js")).default;
    const value4 =
      "🤖 *" +
      value3.botName +
      " STATUS*\n\n" +
      ("⏱ Uptime: " + callback(number) + "\n") +
      ("🚀 Started: " + value2 + "\n") +
      ("📦 Plugins: " + size + "\n") +
      ("💾 RAM: " + formatted + " MB");
    const content = {
      text: value4,
    };
    await sock.sendMessage(remoteJid, content);
  },
};
