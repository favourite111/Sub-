// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "stickers",
  aliases: ["stickersearch", "ssticker"],
  category: "stickers",
  description: "Search for stickers using Tenor",
  usage: ".stickers <search term>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const value = args?.join(" ")?.trim();
    if (!value) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "*Provide a search term.*\nExample: .stickers funny",
        },
        sendOptions,
      );
    }
    try {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "Searching for stickers...",
        },
        sendOptions,
      );
      const { data } = await axios.get(
        "https://g.tenor.com/v1/search?q=" +
          encodeURIComponent(value) +
          "&key=LIVDSRZULELA&limit=8",
      );
      if (!data?.results?.length) {
        const sendOptions2 = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ No stickers found.",
          },
          sendOptions2,
        );
      }
      const minResult = Math.min(data.results.length, 5);
      for (let count = 0; count < minResult; count++) {
        const url = data.results[count].media?.[0]?.mp4?.url;
        if (!url) {
          continue;
        }
        const options = {
          url,
        };
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            video: options,
            caption: "Sticker " + (count + 1),
            mimetype: "video/mp4",
          },
          sendOptions2,
        );
      }
    } catch (err) {
      console.error("StickerSearch plugin error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to fetch stickers.",
        },
        sendOptions,
      );
    }
  },
};
