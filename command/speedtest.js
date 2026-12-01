// Powered by Mr Frank
const { exec } = require("child_process");
const { promisify } = require("util");
const promisifyResult = promisify(exec);
module.exports = {
  command: "speedtest",
  aliases: ["speed", "netspeed"],
  category: "utility",
  description: "Test internet speed of the server",
  usage: ".speedtest",
  ownerOnly: true,
  async handler(sock, quoted, args, extra) {
    const { chatId, channelInfo } = extra;
    const content = {
      text: "🔄 *Testing internet speed...*\n\nPlease wait, this may take a moment.",
      ...channelInfo,
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(chatId, content, sendOptions);
    try {
      const { stdout, stderr } = await promisifyResult("python3 utils/speed.py", {
        timeout: 120000,
      });
      const trimmed = (stdout || stderr || "").trim();
      if (!trimmed) {
        const content2 = {
          text: "❌ No output from speed test.",
          ...channelInfo,
        };
        const sendOptions2 = {
          quoted,
        };
        return await sock.sendMessage(chatId, content2, sendOptions2);
      }
      const content2 = {
        text: trimmed,
        ...channelInfo,
      };
      const sendOptions2 = {
        quoted,
      };
      await sock.sendMessage(chatId, content2, sendOptions2);
    } catch (err) {
      const content2 = {
        text: "❌ Speed test failed: " + err.message,
        ...channelInfo,
      };
      const sendOptions2 = {
        quoted,
      };
      await sock.sendMessage(chatId, content2, sendOptions2);
    }
  },
};
