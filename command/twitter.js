// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "twitter",
  aliases: ["xtweet", "tweetdl", "twitterdl"],
  category: "download",
  description: "Download media (video or image) from X/Twitter post",
  usage: ".twitter <Tweet URL>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const arg = args?.[0];
    if (!arg) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "Please provide a Twitter/X URL.\nExample: .twitter https://x.com/i/status/2002054360428167305",
        },
        sendOptions,
      );
    }
    try {
      const text =
        "https://discardapi.dpdns.org/api/dl/twitter?apikey=guru&url=" + encodeURIComponent(arg);
      const { data } = await axios.get(text, {
        timeout: 10000,
      });
      if (!data?.status || !data.result?.media?.length) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ No media found for this Tweet.",
          },
          sendOptions,
        );
      }
      const result = data.result;
      const trimmed = (
        "\n📝 @" +
        result.authorUsername +
        " (" +
        result.authorName +
        ")\n📅 " +
        result.date +
        "\n❤️ Likes: " +
        result.likes +
        " | 🔁 Retweets: " +
        result.retweets +
        " | 💬 Replies: " +
        result.replies +
        "\n\n💬 " +
        result.text +
        "\n      "
      ).trim();
      for (const value of result.media) {
        if (value.type === "video") {
          const options = {
            url: value.url,
          };
          const options2 = {
            video: options,
            caption: trimmed,
          };
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, options2, sendOptions);
        } else if (value.type === "image") {
          const options = {
            url: value.url,
          };
          const options2 = {
            image: options,
            caption: trimmed,
          };
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, options2, sendOptions);
        }
      }
    } catch (err) {
      console.error("Twitter plugin error:", err);
      if (err.code === "ECONNABORTED") {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "❌ Request timed out. The API may be slow or unreachable.",
          },
          sendOptions,
        );
      } else {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "❌ Failed to fetch Twitter/X media.",
          },
          sendOptions,
        );
      }
    }
  },
};
