// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "snack",
  aliases: ["snackvideo", "snackdl"],
  category: "download",
  description: "Download media (video or image) from SnackVideo URL",
  usage: ".snack <SnackVideo URL>",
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
          text: "Please provide a SnackVideo URL.\nExample: .snack https://sck.io/p/...",
        },
        sendOptions,
      );
    }
    try {
      const text =
        "https://discardapi.dpdns.org/api/dl/snack?apikey=guru&url=" + encodeURIComponent(arg);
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
            text: "❌ No media found for this SnackVideo URL.",
          },
          sendOptions,
        );
      }
      for (const value of data.result) {
        if (value.video) {
          const options = {
            url: value.video,
          };
          const options2 = {
            video: options,
            caption: "📹 SnackVideo Video",
          };
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, options2, sendOptions);
        }
        if (value.image) {
          const options = {
            url: value.image,
          };
          const options2 = {
            image: options,
            caption: "🖼 SnackVideo Image",
          };
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, options2, sendOptions);
        }
      }
    } catch (err) {
      console.error("SnackVideo plugin error:", err);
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
            text: "❌ Failed to fetch SnackVideo media.",
          },
          sendOptions,
        );
      }
    }
  },
};
