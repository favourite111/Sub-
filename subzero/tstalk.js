// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "thrstalk",
  aliases: ["threadsprofile", "threadsuser"],
  category: "stalk",
  description: "Lookup Threads user profile",
  usage: ".thrstalk <username>",
  async handler(sock, msg, length, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    if (!length.length) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "*Please provide a Threads username.*\nExample: .thrstalk google",
        },
        sendOptions,
      );
    }
    const value = length[0];
    try {
      const text = "https://discardapi.onrender.com/api/stalk/threads?apikey=guru&url=" + value;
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
            text: "❌ Threads user not found.",
          },
          sendOptions,
        );
      }
      const result = data.result;
      const profile_picture = result.hd_profile_picture || result.profile_picture || null;
      const value2 = result.is_verified ? "✅ Verified" : "";
      const caption =
        "🧵 *Threads Profile Info*\n\n" +
        ("👤 Name: " + (result.name || "N/A") + " " + value2 + "\n") +
        ("🆔 Username: " + (result.username || "N/A") + "\n") +
        ("📎 Links: " + (result.links?.length ? result.links.join("\n") : "N/A") + "\n") +
        ("👥 Followers: " + (result.followers || 0) + "\n") +
        ("📝 Bio: " + (result.bio || "N/A") + "\n") +
        ("🔗 Profile URL: https://threads.net/@" + (result.username || value));
      if (profile_picture) {
        const options = {
          url: profile_picture,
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
      console.error("Threads plugin error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to fetch Threads profile.",
        },
        sendOptions,
      );
    }
  },
};
