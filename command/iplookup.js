// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "whoisip",
  aliases: ["ip", "iplookup"],
  category: "search",
  description: "Get location info from an IP or Domain",
  usage: ".ip <address/domain>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const option = args[0];
    if (!option) {
      return await sock.sendMessage(chatId, {
        text: "Enter an IP or Domain (e.g., google.com).",
      });
    }
    try {
      const cached = await axios.get(
        "http://ip-api.com/json/" +
          option +
          "?fields=status,message,country,regionName,city,zip,isp,org,as,query",
      );
      const data = cached.data;
      if (data.status === "fail") {
        return await sock.sendMessage(chatId, {
          text: "❌ Error: " + data.message,
        });
      }
      const trimmed = (
        "\n🌐 *IP/Domain Lookup*\n---\n📍 *Target:* " +
        data.query +
        "\n🌍 *Country:* " +
        data.country +
        "\n🏙️ *City/Region:* " +
        data.city +
        ", " +
        data.regionName +
        "\n📮 *Zip:* " +
        data.zip +
        "\n📡 *ISP:* " +
        data.isp +
        "\n🏢 *Organization:* " +
        data.org +
        "\n      "
      ).trim();
      const content = {
        text: trimmed,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      await sock.sendMessage(chatId, {
        text: "❌ Network error.",
      });
    }
  },
};
