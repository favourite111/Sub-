// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "xstalk",
  aliases: ["twstalk", "xprofile"],
  category: "stalk",
  description: "Lookup Twitter user profile",
  usage: ".xstalk <username>",
  async handler(sock, msg, length, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    if (!length.length) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "*Please provide a Twitter username.*\nExample: .xstalk HarmeetSinghPk",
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
      const { data } = await axios.get("https://discardapi.dpdns.org/api/stalk/twitter", options2);
      if (!data?.result) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ Twitter user not found.",
          },
          sendOptions,
        );
      }
      const result = data.result;
      const image = result.profile?.image || null;
      const banner = result.profile?.banner || null;
      const value2 = result.verified ? "✅ Verified" : "";
      const caption =
        "🐦 *Twitter Profile Info*\n\n" +
        ("👤 Name: " + (result.name || "N/A") + " " + value2 + "\n") +
        ("🆔 Username: @" + (result.username || "N/A") + "\n") +
        ("📝 Bio: " + (result.description || "N/A") + "\n") +
        ("📍 Location: " + (result.location || "N/A") + "\n") +
        ("📅 Joined: " + new Date(result.created_at).toDateString() + "\n\n") +
        ("👥 Followers: " + (result.stats?.followers || 0) + "\n") +
        ("➡ Following: " + (result.stats?.following || 0) + "\n") +
        ("❤️ Likes: " + (result.stats?.likes || 0) + "\n") +
        ("🖼 Media: " + (result.stats?.media || 0) + "\n") +
        ("🐦 Tweets: " + (result.stats?.tweets || 0) + "\n") +
        ("🔗 Profile URL: https://twitter.com/" + result.username);
      if (image) {
        const options3 = {
          url: image,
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
      if (banner) {
        const options3 = {
          url: banner,
        };
        const options4 = {
          image: options3,
          caption: "📌 Banner of @" + value,
        };
        await sock.sendMessage(chatId, options4);
      }
    } catch (err) {
      console.error("Twitter plugin error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to fetch Twitter profile.",
        },
        sendOptions,
      );
    }
  },
};
