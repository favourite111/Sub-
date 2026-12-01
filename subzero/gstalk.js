// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "github",
  aliases: ["ghprofile", "gh"],
  category: "stalk",
  description: "Lookup GitHub user profile",
  usage: ".github <username>",
  async handler(sock, msg, length, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    if (!length.length) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "*Please provide a GitHub username.*\nExample: .github Mr Frank",
        },
        sendOptions,
      );
    }
    const value = length[0];
    try {
      const text = "https://discardapi.onrender.com/api/stalk/github?apikey=guru&url=" + value;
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
            text: "❌ GitHub user not found.",
          },
          sendOptions,
        );
      }
      const result = data.result;
      const caption =
        "🐙 *GitHub Profile Info*\n\n" +
        ("👤 Name: " + (result.nickname || "N/A") + "\n") +
        ("🆔 Username: " + (result.username || "N/A") + "\n") +
        ("🏢 Company: " + (result.company || "N/A") + "\n") +
        ("📍 Location: " + (result.location || "N/A") + "\n") +
        ("💬 Bio: " + (result.bio || "N/A") + "\n") +
        ("📦 Public Repos: " + (result.public_repo || 0) + "\n") +
        ("📜 Public Gists: " + (result.public_gists || 0) + "\n") +
        ("👥 Followers: " + (result.followers || 0) + "\n") +
        ("➡ Following: " + (result.following || 0) + "\n") +
        ("🔗 Profile URL: " + (result.url || "N/A") + "\n") +
        ("📅 Created At: " + new Date(result.created_at).toDateString() + "\n") +
        ("🕒 Last Updated: " + new Date(result.updated_at).toDateString());
      const options = {
        url: result.profile_pic,
      };
      const options2 = {
        image: options,
        caption,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options2, sendOptions);
    } catch (err) {
      console.error("GitHub plugin error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to fetch GitHub profile.",
        },
        sendOptions,
      );
    }
  },
};
