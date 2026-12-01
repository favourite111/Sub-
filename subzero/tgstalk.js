// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "tgstalk",
  aliases: ["tguser", "tginfo"],
  category: "stalk",
  description: "Lookup Telegram channel or user",
  usage: ".tgstalk <username>",
  async handler(sock, msg, length, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    if (!length.length) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "*Please provide a Telegram username.*\nExample: .tginfo GlobalTechBots",
        },
        sendOptions,
      );
    }
    const value = length[0];
    try {
      const text = "https://discardapi.onrender.com/api/stalk/telegram?apikey=guru&url=" + value;
      const { data } = await axios.get(text, {
        timeout: 45000,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      });
      if (!data?.result) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ Telegram user/channel not found.",
          },
          sendOptions,
        );
      }
      const result = data.result;
      const image_url = result.image_url || null;
      const caption =
        "📱 *Telegram Info*\n\n" +
        ("👤 Title: " + (result.title || "N/A") + "\n") +
        ("📝 Description: " + (result.description || "N/A") + "\n") +
        ("🔗 Link: " + (result.url || "https://t.me/" + value));
      if (image_url) {
        const options = {
          url: image_url,
        };
        const options2 = {
          image: options,
          caption,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options2, sendOptions);
      } else {
        const content = {
          text: caption,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      }
    } catch (err) {
      console.error("Telegram plugin error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to fetch Telegram info.",
        },
        sendOptions,
      );
    }
  },
};
