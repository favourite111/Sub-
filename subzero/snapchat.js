// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "snapchat",
  aliases: ["scspot", "snapdl"],
  category: "download",
  description: "Download media (video or image) from Snapchat Spotlight URL",
  usage: ".snapchat <Snapchat URL>",
  async handler(sock, quoted, args, rawText2) {
    const { chatId, channelInfo, rawText } = rawText2;
    const text = rawText2.rawText.match(/^[.!#]/)?.[0] || ".";
    const trimmed = rawText.slice(text.length).trim();
    const parts = trimmed.split(/\s+/);
    const trimmed2 = parts.slice(1).join(" ").trim();
    if (!trimmed2) {
      const content = {
        text: "Please provide a Snapchat Spotlight URL.\nExample: .snapchat https://www.snapchat.com/spotlight/...",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    try {
      const content = {
        text: "⏳ Fetching Snapchat media...",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      const text2 =
        "https://discardapi.dpdns.org/api/dl/snapchat?apikey=guru&url=" +
        encodeURIComponent(trimmed2);
      console.log("Requesting URL:", text2);
      console.log("Original URL:", trimmed2);
      const { data } = await axios.get(text2, {
        timeout: 15000,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        },
      });
      console.log("Snapchat API Response:", JSON.stringify(data, null, 2));
      if (
        !data ||
        data.status !== true ||
        !data.result ||
        !Array.isArray(data.result) ||
        data.result.length === 0
      ) {
        const content2 = {
          text: "❌ No media found for this Snapchat Spotlight URL.",
          ...channelInfo,
        };
        const sendOptions2 = {
          quoted,
        };
        return await sock.sendMessage(chatId, content2, sendOptions2);
      }
      for (const value of data.result) {
        if (value.video) {
          const options = {
            url: value.video,
          };
          const options2 = {
            video: options,
            caption: "📹 Snapchat Spotlight Video",
            ...channelInfo,
          };
          const sendOptions2 = {
            quoted,
          };
          await sock.sendMessage(chatId, options2, sendOptions2);
        }
        if (value.image) {
          const options = {
            url: value.image,
          };
          const options2 = {
            image: options,
            caption: "🖼 Snapchat Spotlight Image",
            ...channelInfo,
          };
          const sendOptions2 = {
            quoted,
          };
          await sock.sendMessage(chatId, options2, sendOptions2);
        }
      }
    } catch (err) {
      console.error("Snapchat plugin error:", err.message);
      const content = {
        text: "❌ Failed to fetch Snapchat media.\nError: " + err.message,
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
