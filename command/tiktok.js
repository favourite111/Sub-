// Powered by Mr Frank
const axios = require("axios");
const { sendButtons } = require("../utils/buttons.js");
const config = require("../config.js");
module.exports = {
  command: "tiktok",
  aliases: ["tt", "ttdl", "tiktokdl"],
  category: "download",
  description: "Download TikTok video without watermark",
  usage: ".tiktok <TikTok URL>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "🎵 *TikTok Downloader*\n\nPlease provide a TikTok URL.\nExample:\n.tiktok https://vm.tiktok.com/XXXX",
        },
        sendOptions,
      );
    }
    try {
      const content = {
        text: "⏳",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const text =
        "https://discardapi.onrender.com/api/dl/tiktok?apikey=guru&url=" +
        encodeURIComponent(trimmed);
      const { data } = await axios.get(text, {
        timeout: 45000,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      });
      if (!data?.status || !data?.result) {
        throw new Error("Invalid API response");
      }
      const result = data.result;
      const found = result.data.find((item) => item.type === "nowatermark_hd");
      const found2 = result.data.find((item) => item.type === "nowatermark");
      const url = found?.url || found2?.url;
      if (!url) {
        throw new Error("No downloadable video found");
      }
      const text2 =
        "🎵 *TikTok Downloader*\n━━━━━━━━━━━━━━━━━━━\n" +
        ("👤 *User:* " + (result.author?.nickname || "Unknown") + "\n") +
        ("🌍 *Region:* " + (result.region || "N/A") + "\n") +
        ("⏱️ *Duration:* " + (result.duration || "N/A") + "\n\n") +
        ("❤️ *Likes:* " + (result.stats?.likes || 0) + "\n") +
        ("💬 *Comments:* " + (result.stats?.comment || 0) + "\n") +
        ("👀 *Views:* " + (result.stats?.views || 0) + "\n\n") +
        ("🎧 *Sound:* " + (result.music_info?.title || "N/A") + "\n") +
        ("✨ *Quality:* " + (found ? "HD No Watermark" : "No Watermark") + "\n") +
        "━━━━━━━━━━━━━━━━━━━";
      await sendButtons(
        sock,
        chatId,
        {
          text: text2,
          footer: config.footer,
          buttons: [
            {
              id: "tiktok_dl_video",
              text: "📥 Download Video",
            },
            {
              id: "tiktok_dl_audio",
              text: "🎵 Audio Only",
            },
            {
              name: "cta_url",
              text: "📢 Our Channel",
              url: config.channelLink,
            },
          ],
        },
        msg,
      );
      const options2 = {
        url,
      };
      const options3 = {
        video: options2,
        mimetype: "video/mp4",
        caption: "📥 *" + config.botName + "*",
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options3, sendOptions);
      const content2 = {
        text: "✅",
        key: msg.key,
      };
      const options4 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options4);
    } catch (err) {
      console.error("TikTok plugin error:", err);
      const content = {
        text: "❌",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            err.code === "ECONNABORTED"
              ? "⏱️ Request timed out. Please try again later."
              : "❌ Failed to download TikTok video.\nReason: " + err.message,
        },
        sendOptions,
      );
    }
  },
};
