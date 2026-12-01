// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "ttstalk",
  aliases: ["tikstalk", "ttprofile"],
  category: "stalk",
  description: "Lookup TikTok user profile",
  usage: ".ttstalk <username>",
  async handler(sock, msg, length, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    if (!length.length) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "*Please provide a TikTok username.*\nExample: .ttstalk truepakistanofficial",
        },
        sendOptions,
      );
    }
    const value = length[0];
    try {
      const { data } = await axios.get("https://discardapi.dpdns.org/api/stalk/tiktok", {
        params: {
          apikey: "guru",
          username: value,
        },
      });
      if (!data?.result?.user) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ TikTok user not found.",
          },
          sendOptions,
        );
      }
      const user = data.result.user;
      const stats = data.result.statsV2 || data.result.stats;
      const avatarThumb = user.avatarLarger || user.avatarMedium || user.avatarThumb;
      const value2 = user.verified ? "✅ Verified" : "";
      const caption =
        "🎵 *TikTok Profile Info*\n\n" +
        ("👤 Nickname: " + (user.nickname || "N/A") + " " + value2 + "\n") +
        ("🆔 Username: @" + (user.uniqueId || "N/A") + "\n") +
        ("📝 Bio: " + (user.signature || "N/A") + "\n") +
        ("🔒 Private Account: " + (user.privateAccount ? "Yes" : "No") + "\n\n") +
        ("👥 Followers: " + (stats?.followerCount || 0) + "\n") +
        ("➡ Following: " + (stats?.followingCount || 0) + "\n") +
        ("❤️ Likes: " + (stats?.heartCount || 0) + "\n") +
        ("🎥 Videos: " + (stats?.videoCount || 0) + "\n\n") +
        ("🔗 Profile URL: https://www.tiktok.com/@" + user.uniqueId);
      if (avatarThumb) {
        const options = {
          url: avatarThumb,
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
      console.error("TikTok plugin error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to fetch TikTok profile.",
        },
        sendOptions,
      );
    }
  },
};
