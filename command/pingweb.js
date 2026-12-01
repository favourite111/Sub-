// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "pingweb",
  aliases: ["pweb"],
  category: "general",
  description: "Check bot response time and ping a website",
  usage: ".pingweb [website URL]",
  async handler(sock, quoted, args, extra) {
    const { chatId, channelInfo, rawText } = extra;
    const text = rawText.match(/^[.!#]/)?.[0] || ".";
    const trimmed = rawText.slice(text.length).trim();
    const parts = trimmed.split(/\s+/);
    const trimmed2 = parts.slice(1).join(" ").trim();
    const now = Date.now();
    const content = {
      text: "🏓 Pinging...",
      ...channelInfo,
    };
    const sendOptions = {
      quoted,
    };
    const sentMessage = await sock.sendMessage(chatId, content, sendOptions);
    const now2 = Date.now();
    const value = now2 - now;
    let text2 = "🏓 *Pong!*\n\n📶 *Bot Latency:* " + value + "ms";
    if (trimmed2) {
      try {
        let trimmed22 = trimmed2;
        if (!trimmed22.startsWith("http://") && !trimmed22.startsWith("https://")) {
          trimmed22 = "https://" + trimmed22;
        }
        const uRL = new URL(trimmed22);
        const now3 = Date.now();
        const requestOptions = {
          timeout: 10000,
          validateStatus: () => true,
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
          },
        };
        const cached = await axios.get(trimmed22, requestOptions);
        const now4 = Date.now();
        const value2 = now4 - now3;
        text2 += "\n\n🌐 *Website:* " + uRL.hostname;
        text2 += "\n⚡ *Response Time:* " + value2 + "ms";
        text2 += "\n📡 *Status:* " + cached.status + " " + cached.statusText;
        text2 += "\n✅ *Reachable:* Yes";
      } catch (err) {
        if (err.code === "ENOTFOUND") {
          text2 += "\n\n🌐 *Website:* " + trimmed2;
          text2 += "\n❌ *Error:* Domain not found";
        } else if (err.code === "ETIMEDOUT" || err.code === "ECONNABORTED") {
          text2 += "\n\n🌐 *Website:* " + trimmed2;
          text2 += "\n❌ *Error:* Connection timeout";
        } else if (err.message.includes("Invalid URL")) {
          text2 += "\n\n❌ *Invalid URL format*";
          text2 += "\n💡 Example: .ping google.com";
        } else {
          text2 += "\n\n🌐 *Website:* " + trimmed2;
          text2 += "\n❌ *Error:* " + err.message;
        }
      }
    } else {
      text2 += "\n\n💡 *Tip:* Use `.ping <url>` to test website response time";
      text2 += "\n📝 *Example:* .ping google.com";
    }
    const content2 = {
      text: text2,
      edit: sentMessage.key,
      ...channelInfo,
    };
    await sock.sendMessage(chatId, content2);
  },
};
