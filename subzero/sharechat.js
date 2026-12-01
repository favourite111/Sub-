// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "sharechat",
  aliases: ["sharechatdl", "sharechatvideo"],
  category: "download",
  description: "Download video from ShareChat",
  usage: ".sharechat <ShareChat URL>",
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
          text: "Please provide a ShareChat URL.\nExample: .sharechat https://sharechat.com/video/XDPQKxb?referrer=url",
        },
        sendOptions,
      );
    }
    try {
      const text =
        "https://discardapi.dpdns.org/api/dl/sharechat?apikey=guru&url=" + encodeURIComponent(arg);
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
          caption: "🖼️ ShareChat Thumbnail",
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
          caption: "🎬 ShareChat Video",
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options2, sendOptions);
      }
    } catch (err) {
      console.error("ShareChat plugin error:", err);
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
            text: "❌ Failed to fetch ShareChat video.",
          },
          sendOptions,
        );
      }
    }
  },
};
