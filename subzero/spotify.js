// Powered by Mr Frank
const axios = require("axios");
const text = "https://api.qasimdev.dpdns.org/api/spotify/download";
const text2 = "qasim-dev";
const callback = (arg) => {
  const number = Math.floor(arg / 60000);
  const number2 = Math.floor((arg % 60000) / 1000);
  return number + ":" + number2.toString().padStart(2, "0");
};
module.exports = {
  command: "spotify",
  aliases: ["sptfdl", "spotifydl"],
  category: "download",
  description: "Download music from Spotify",
  usage: ".spotify <spotify-url>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const trimmed = args.join(" ").trim();
    if (!trimmed || !trimmed.includes("spotify.com")) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "🎵 *Spotify Downloader*\n\nUsage: `.spotify <spotify track url>`\nExample: `.spotify https://open.spotify.com/track/4LMlVCXHJtCE9abhmn0mYo`",
        },
        sendOptions,
      );
    }
    try {
      const content = {
        text: "🎵",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const options2 = {
        apiKey: text2,
        url: trimmed,
      };
      const options3 = {
        params: options2,
        timeout: 30000,
      };
      const { data } = await axios.get(text, options3);
      if (!data?.success || !data?.data) {
        throw new Error("Invalid API response");
      }
      const data2 = data.data;
      if (!data2.download) {
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(
          chatId,
          {
            text: "❌ No downloadable audio found for this track.",
          },
          sendOptions,
        );
      }
      const joined = [
        "🎵 *" + (data2.title || "Unknown Title") + "*",
        data2.artist ? "👤 " + data2.artist : "",
        data2.duration ? "⏱ " + callback(data2.duration) : "",
        data2.format ? "🎧 Format: " + data2.format.toUpperCase() : "",
      ]
        .filter(Boolean)
        .join("\n");
      if (data2.cover) {
        const options4 = {
          url: data2.cover,
        };
        const options5 = {
          image: options4,
          caption: joined,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options5, sendOptions);
      } else if (joined) {
        const content2 = {
          text: joined,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content2, sendOptions);
      }
      const options4 = {
        url: data2.download,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          audio: options4,
          mimetype: "audio/mpeg",
          fileName: (data2.title || "track").replace(/[\\/:*?"<>|]/g, "") + ".mp3",
        },
        sendOptions,
      );
    } catch (err) {
      console.error("[SPOTIFY] error:", err.message);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to download track. Please check the URL and try again.",
        },
        sendOptions,
      );
    }
  },
};
