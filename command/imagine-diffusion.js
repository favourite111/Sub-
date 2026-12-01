// Powered by Mr Frank
const axios = require("axios");
const items = [
  (arg) => "https://stable.stacktoy.workers.dev/?apikey=Suhail&prompt=" + encodeURIComponent(arg),
  (arg) => "https://dalle.stacktoy.workers.dev/?apikey=Suhail&prompt=" + encodeURIComponent(arg),
  (arg) => "https://flux.gtech-apiz.workers.dev/?apikey=Suhail&text=" + encodeURIComponent(arg),
];
const callback = async (arg) => {
  for (const value of items) {
    try {
      const { data } = await axios.get(value(arg), {
        responseType: "arraybuffer",
        timeout: 30000,
      });
      const fromResult = Buffer.from(data);
      if (fromResult[0] === 137 || fromResult[0] === 255) {
        return fromResult;
      }
    } catch {
      continue;
    }
  }
  throw new Error("All image generation APIs failed");
};
const callback2 = (arg) => {
  const items2 = [
    "high quality",
    "detailed",
    "masterpiece",
    "best quality",
    "ultra realistic",
    "4k",
    "highly detailed",
    "cinematic lighting",
  ];
  const sliceResult = items2
    .sort(() => Math.random() - 0.5)
    .slice(0, Math.floor(Math.random() * 2) + 3);
  return arg + ", " + sliceResult.join(", ");
};
module.exports = {
  command: "diffusion",
  aliases: ["aiimage", "draw", "genimage"],
  category: "ai",
  description: "Generate an AI image based on your prompt",
  usage: ".diffusion <prompt>",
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
          text: "🎨 *AI Image Generator*\n\nUsage: `.diffusion <prompt>`\nExample: `.diffusion a beautiful sunset over mountains`",
        },
        sendOptions,
      );
    }
    const content = {
      text: "🎨",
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
        text: "🎨 Generating your image... Please wait.",
      },
      sendOptions,
    );
    try {
      const callback2Result = callback2(trimmed);
      const callbackResult = await callback(callback2Result);
      const options2 = {
        image: callbackResult,
        caption: "🎨 *Generated Image*\n📝 Prompt: _" + trimmed + "_",
      };
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options2, sendOptions2);
    } catch (err) {
      console.error("Imagine error:", err.message);
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to generate image. Please try again later.",
        },
        sendOptions2,
      );
    }
  },
};
