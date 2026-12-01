// Powered by Mr Frank
const { exec } = require("child_process");
const { promisify } = require("util");
const path = require("path");
const promisifyResult = promisify(exec);
module.exports = {
  command: "siminfo",
  aliases: ["phoneinfo", "numinfo", "carrier", "phinfo"],
  category: "utility",
  description: "Lookup phone number country, carrier and type",
  usage: ".siminfo <phone number with country code>\nExample: .siminfo +923001234567",
  async handler(sock, quoted, args, arg) {
    const { chatId, channelInfo } = arg;
    const replaced = args.join("").trim().replace(/\s+/g, "");
    if (!replaced) {
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "📱 *SIM / Phone Info*\n\n*Usage:* `.siminfo <number>`\n\n*Examples:*\n• `.siminfo +923001234567` — Pakistan\n• `.siminfo +14155552671` — USA\n• `.siminfo +447911123456` — UK\n• `.siminfo +971501234567` — UAE\n\nℹ️ Include country code with or without +",
          ...channelInfo,
        },
        sendOptions,
      );
    }
    try {
      const joinedPath = path.join(process.cwd(), "utils", "siminfo.py");
      const { stdout } = await promisifyResult('python3 "' + joinedPath + '" "' + replaced + '"', {
        timeout: 10000,
      });
      const parsed = JSON.parse(stdout.trim());
      if (parsed.error) {
        const content = {
          text: "❌ " + parsed.error,
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      const value = parsed.valid ? "✅" : "⚠️";
      const value2 = parsed.carrier !== "Unknown" ? "\n📶 *Carrier:* " + parsed.carrier : "";
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "📱 *Phone Number Info*\n\n" +
            ("🔢 *Number:* " + parsed.number + "\n") +
            (parsed.flag + " *Country:* " + parsed.country + "\n") +
            ("🌍 *Region:* " + parsed.region + "\n") +
            ("🏷️ *Country Code:* " + parsed.country_code + "\n") +
            ("📞 *National Number:* " + parsed.national_number + "\n") +
            ("📡 *Line Type:* " + parsed.line_type) +
            (value2 + "\n") +
            (value + " *Valid:* " + (parsed.valid ? "Yes" : "Possibly invalid (check length)")),
          ...channelInfo,
        },
        sendOptions,
      );
    } catch (err) {
      const content = {
        text: "❌ Lookup failed: " + err.message,
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
