// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "sora",
  aliases: ["txt2video", "aiVideo"],
  category: "ai",
  description: "Generate AI video from text prompt",
  usage: ".sora <prompt>",
  async handler(sock, message, args, extra) {
    const { chatId, channelInfo } = extra;
    try {
      const quotedMessage = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      const text = quotedMessage?.conversation || quotedMessage?.extendedTextMessage?.text || "";
      const text2 = args.join(" ") || text;
      if (!text2) {
        const content = {
          text: "Provide a prompt. Example: .sora anime girl with short blue hair",
          ...channelInfo,
        };
        const sendOptions = {
          quoted: message,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        return;
      }
      const text3 =
        "https://okatsu-rolezapiiz.vercel.app/ai/txt2video?text=" + encodeURIComponent(text2);
      const { data } = await axios.get(text3, {
        timeout: 60000,
        headers: {
          "user-agent": "Mozilla/5.0",
        },
      });
      const videoUrl = data?.videoUrl || data?.result || data?.data?.videoUrl;
      if (!videoUrl) {
        throw new Error("No videoUrl in API response");
      }
      const options = {
        url: videoUrl,
      };
      const options2 = {
        video: options,
        mimetype: "video/mp4",
        caption: "Prompt: " + text2,
        ...channelInfo,
      };
      const sendOptions = {
        quoted: message,
      };
      await sock.sendMessage(chatId, options2, sendOptions);
    } catch (err) {
      console.error("[SORA] error:", err?.message || err);
      const content = {
        text: "Failed to generate video. Try a different prompt later.",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: message,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
