// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "istock",
  aliases: ["istockdl", "istockdownload"],
  category: "download",
  description: "Download image or video from iStock URL",
  usage: ".istock <iStock URL>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const value = args?.[0]?.trim();
    if (!value) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "Please provide an iStock URL.\nExample: .istock https://www.istockphoto.com/video/...",
        },
        sendOptions,
      );
    }
    try {
      const text =
        "https://discardapi.dpdns.org/api/dl/istock?apikey=guru&url=" + encodeURIComponent(value);
      const { data } = await axios.get(text, {
        timeout: 10000,
      });
      if (!data?.status || !data.result) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ Failed to fetch media from the provided iStock URL.",
          },
          sendOptions,
        );
      }
      const result = data.result;
      if (result.video) {
        const options = {
          url: result.video,
        };
        const options2 = {
          video: options,
          caption: "🎬 *iStock Video*",
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options2, sendOptions);
      }
      if (result.image) {
        const options = {
          url: result.image,
        };
        const options2 = {
          image: options,
          caption: "🖼️ *iStock Image*",
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options2, sendOptions);
      }
    } catch (err) {
      console.error("iStock download plugin error:", err);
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
            text: "❌ Failed to download media from iStock URL.",
          },
          sendOptions,
        );
      }
    }
  },
};
