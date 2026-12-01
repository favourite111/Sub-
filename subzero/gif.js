// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "gif",
  aliases: ["giphy", "searchgif"],
  category: "stickers",
  description: "Get a GIF based on a search term",
  usage: ".gif <search term>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const config = extra.config;
    const joined = args.join(" ");
    if (!joined) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "Please provide a search term for the GIF.",
        },
        sendOptions,
      );
      return;
    }
    try {
      const options = {
        api_key: config.giphyApiKey,
        q: joined,
        limit: 1,
        rating: "g",
      };
      const options2 = {
        params: options,
      };
      const cached = await axios.get("https://api.giphy.com/v1/gifs/search", options2);
      const images = cached.data.data[0];
      if (!images) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "No GIFs found for your search term.",
          },
          sendOptions,
        );
        return;
      }
      const mp4 = images.images.original_mp4?.mp4;
      if (mp4) {
        const options3 = {
          url: mp4,
        };
        const options4 = {
          video: options3,
          caption: 'Here is your GIF for "' + joined + '"',
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options4, sendOptions);
      } else {
        const url = images.images.original?.url;
        const options3 = {
          url,
        };
        const options4 = {
          document: options3,
          mimetype: "image/gif",
          caption: 'Here is your GIF for "' + joined + '"',
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options4, sendOptions);
      }
    } catch (err) {
      console.error("Error in gif command:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to fetch GIF. Please try again later.",
        },
        sendOptions,
      );
    }
  },
};
