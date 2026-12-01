// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "pinstalk",
  aliases: ["pstalk", "pinprofile"],
  category: "stalk",
  description: "Lookup Pinterest user profile",
  usage: ".pinstalk <username>",
  async handler(sock, msg, length, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    if (!length.length) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "*Please provide a Pinterest username.*\nExample: .pinstalk anti_establishment",
        },
        sendOptions,
      );
    }
    const value = length[0];
    try {
      const options = {
        apikey: "guru",
        username: value,
      };
      const options2 = {
        params: options,
      };
      const { data } = await axios.get(
        "https://discardapi.dpdns.org/api/stalk/pinterest",
        options2,
      );
      if (!data?.result) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ Pinterest user not found.",
          },
          sendOptions,
        );
      }
      const result = data.result;
      const original = result.image?.large || result.image?.original || null;
      const caption =
        "📌 *Pinterest Profile Info*\n\n" +
        ("👤 Full Name: " + (result.full_name || "N/A") + "\n") +
        ("🆔 Username: " + (result.username || "N/A") + "\n") +
        ("📝 Bio: " + (result.bio || "N/A") + "\n") +
        ("📌 Boards: " + (result.stats?.boards || 0) + "\n") +
        ("👥 Followers: " + (result.stats?.followers || 0) + "\n") +
        ("➡ Following: " + (result.stats?.following || 0) + "\n") +
        ("❤️ Likes: " + (result.stats?.likes || 0) + "\n") +
        ("📌 Pins: " + (result.stats?.pins || 0) + "\n") +
        ("💾 Saves: " + (result.stats?.saves || 0) + "\n") +
        ("🔗 Profile URL: " + (result.profile_url || "N/A") + "\n") +
        ("🌐 Website: " + (result.website || "N/A"));
      if (original) {
        const options3 = {
          url: original,
        };
        const options4 = {
          image: options3,
          caption,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options4, sendOptions);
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
      console.error("Pinterest plugin error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to fetch Pinterest profile.",
        },
        sendOptions,
      );
    }
  },
};
