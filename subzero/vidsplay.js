// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "vidsplay",
  aliases: ["vidsplaydl", "vidsplayvideo"],
  category: "download",
  description: "Download video and thumbnail from Vidsplay",
  usage: ".vidsplay <Vidsplay URL>",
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
          text: "Please provide a Vidsplay URL.\nExample: .vidsplay https://www.vidsplay.com/golf-free-stock-video/",
        },
        sendOptions,
      );
    }
    try {
      const text =
        "https://discardapi.dpdns.org/api/dl/vidsplay?apikey=guru&url=" + encodeURIComponent(arg);
      const { data } = await axios.get(text, {
        timeout: 10000,
      });
      if (!data?.status || !data.result?.length) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ No video found for this URL.",
          },
          sendOptions,
        );
      }
      const video = data.result[0].video;
      const image = data.result[0].image;
      if (image) {
        const options = {
          url: image,
        };
        const options2 = {
          image: options,
          caption: "🖼️ Vidsplay Thumbnail",
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options2, sendOptions);
      }
      if (video) {
        const options = {
          url: video,
        };
        const options2 = {
          video: options,
          caption: "🎬 Vidsplay Video",
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options2, sendOptions);
      }
    } catch (err) {
      console.error("Vidsplay plugin error:", err);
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
            text: "❌ Failed to fetch Vidsplay video.",
          },
          sendOptions,
        );
      }
    }
  },
};
