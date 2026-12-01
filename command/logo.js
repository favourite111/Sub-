// Powered by Mr Frank
const config = require("../config.js");
const axios = require("axios");
const text = "https://apis.prexzyvilla.site";
async function sendHelper(sock, chatId, quoted, arg2, caption, arg3) {
  try {
    const value = text + "/" + arg2 + "?text=" + encodeURIComponent(arg3);
    const cached = await axios.get(value, {
      responseType: "arraybuffer",
      timeout: 15000,
    });
    const fromResult = Buffer.from(cached.data);
    const options = {
      image: fromResult,
      caption,
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(chatId, options, sendOptions);
  } catch (err) {
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(
      chatId,
      {
        text: "⚠️ *Error generating image. The API may be temporarily unavailable.*",
      },
      sendOptions,
    );
  }
}
function sendHelper2({ command, aliases = [], endpoint, emoji, label }) {
  return {
    command,
    aliases,
    category: "logo",
    description: "Generate " + label + " image from text",
    usage: "." + command + " <your text>",
    async handler(sock, msg, args, extra) {
      const chatId = extra.chatId || msg.key.remoteJid;
      const content = {
        text: "✏️ *Usage:* ." + command + " <your text>\n\n_Example: ." + command + " SUBZERO_",
      };
      const sendOptions = {
        quoted: msg,
      };
      if (!args.length) {
        return sock.sendMessage(chatId, content, sendOptions);
      }
      const content2 = {
        text: "🎨",
        key: msg.key,
      };
      const options = {
        react: content2,
      };
      await sock.sendMessage(chatId, options);
      await sendHelper(
        sock,
        chatId,
        msg,
        endpoint,
        emoji + " *" + label + "*\n\n> " + config.footer,
        args.join(" "),
      );
      const content3 = {
        text: "✅",
        key: msg.key,
      };
      const options2 = {
        react: content3,
      };
      await sock.sendMessage(chatId, options2);
    },
  };
}
const items = [
  sendHelper2({
    command: "logomaker",
    aliases: ["makelogo"],
    endpoint: "logomaker",
    emoji: "🐻",
    label: "Logo Maker",
  }),
  sendHelper2({
    command: "glitchtext",
    aliases: ["glitch"],
    endpoint: "glitchtext",
    emoji: "⚡",
    label: "Glitch Text",
  }),
  sendHelper2({
    command: "writetext",
    aliases: ["writefont"],
    endpoint: "writetext",
    emoji: "✍️",
    label: "Write Text",
  }),
  sendHelper2({
    command: "advancedglow",
    aliases: ["aglow"],
    endpoint: "advancedglow",
    emoji: "💡",
    label: "Advanced Glow",
  }),
  sendHelper2({
    command: "typographytext",
    aliases: ["typography"],
    endpoint: "typographytext",
    emoji: "🖋️",
    label: "Typography Text",
  }),
  sendHelper2({
    command: "pixelglitch",
    aliases: ["pixel"],
    endpoint: "pixelglitch",
    emoji: "🧩",
    label: "Pixel Glitch",
  }),
  sendHelper2({
    command: "neonglitch",
    aliases: ["neonglit"],
    endpoint: "neonglitch",
    emoji: "💥",
    label: "Neon Glitch",
  }),
  sendHelper2({
    command: "flagtext",
    aliases: ["flag"],
    endpoint: "flagtext",
    emoji: "🇳🇬",
    label: "Flag Text",
  }),
  sendHelper2({
    command: "flag3dtext",
    aliases: ["flag3d"],
    endpoint: "flag3dtext",
    emoji: "🇺🇸",
    label: "3D Flag Text",
  }),
  sendHelper2({
    command: "deletingtext",
    aliases: ["deleting"],
    endpoint: "deletingtext",
    emoji: "🩶",
    label: "Deleting Text",
  }),
  sendHelper2({
    command: "blackpinkstyle",
    aliases: ["bpstyle"],
    endpoint: "blackpinkstyle",
    emoji: "🎀",
    label: "Blackpink Style",
  }),
  sendHelper2({
    command: "blackpinklogo",
    aliases: ["bplogo"],
    endpoint: "blackpinklogo",
    emoji: "💖",
    label: "Blackpink Logo",
  }),
  sendHelper2({
    command: "glowingtext",
    aliases: ["glowing"],
    endpoint: "glowingtext",
    emoji: "💫",
    label: "Glowing Text",
  }),
  sendHelper2({
    command: "underwatertext",
    aliases: ["underwater"],
    endpoint: "underwatertext",
    emoji: "🌊",
    label: "Underwater Text",
  }),
  sendHelper2({
    command: "cartoonstyle",
    aliases: ["cartoon"],
    endpoint: "cartoonstyle",
    emoji: "🎨",
    label: "Cartoon Style",
  }),
  sendHelper2({
    command: "papercutstyle",
    aliases: ["papercut"],
    endpoint: "papercutstyle",
    emoji: "✂️",
    label: "Paper Cut Style",
  }),
  sendHelper2({
    command: "watercolortext",
    aliases: ["watercolor"],
    endpoint: "watercolortext",
    emoji: "🖌️",
    label: "Watercolor Text",
  }),
  sendHelper2({
    command: "effectclouds",
    aliases: ["clouds"],
    endpoint: "effectclouds",
    emoji: "☁️",
    label: "Cloud Effect Text",
  }),
  sendHelper2({
    command: "gradienttext",
    aliases: ["gradient"],
    endpoint: "gradienttext",
    emoji: "🌈",
    label: "Gradient Text",
  }),
  sendHelper2({
    command: "sandsummer",
    aliases: ["sand"],
    endpoint: "sandsummer",
    emoji: "🏜️",
    label: "Sand Summer Text",
  }),
  sendHelper2({
    command: "summerbeach",
    aliases: ["beach"],
    endpoint: "summerbeach",
    emoji: "🏖️",
    label: "Summer Beach Text",
  }),
  sendHelper2({
    command: "galaxywallpaper",
    aliases: ["galaxy"],
    endpoint: "galaxywallpaper",
    emoji: "🌌",
    label: "Galaxy Wallpaper",
  }),
  sendHelper2({
    command: "galaxystyle",
    aliases: ["galaxys"],
    endpoint: "galaxystyle",
    emoji: "🪐",
    label: "Galaxy Style Logo",
  }),
  sendHelper2({
    command: "style1917",
    aliases: ["s1917"],
    endpoint: "style1917",
    emoji: "🎖️",
    label: "1917 Style Text",
  }),
  sendHelper2({
    command: "makingneon",
    aliases: ["neonmake"],
    endpoint: "makingneon",
    emoji: "🌠",
    label: "Making Neon Text",
  }),
  sendHelper2({
    command: "multicoloredneon",
    aliases: ["mcneon"],
    endpoint: "multicoloredneon",
    emoji: "🌈",
    label: "Multicolored Neon",
  }),
  sendHelper2({
    command: "royaltext",
    aliases: ["royal"],
    endpoint: "royaltext",
    emoji: "👑",
    label: "Royal Text",
  }),
  sendHelper2({
    command: "freecreate",
    aliases: ["hologram"],
    endpoint: "freecreate",
    emoji: "🧊",
    label: "3D Hologram Text",
  }),
  sendHelper2({
    command: "lighteffects",
    aliases: ["lightfx"],
    endpoint: "lighteffects",
    emoji: "💡",
    label: "Light Effects Text",
  }),
  sendHelper2({
    command: "luxurygold",
    aliases: ["goldtext"],
    endpoint: "luxurygold",
    emoji: "🥇",
    label: "Luxury Gold Text",
  }),
];
const sentMessage = {
  command: "logomenu",
  aliases: ["logolist", "logos"],
  category: "logo",
  description: "Show all logo/text maker commands",
  usage: ".logomenu",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const text2 = config.prefix || ".";
    const value =
      "╔══════════════════╗\n║  *" +
      config.botName +
      " — LOGO MENU*\n╚══════════════════╝\n\n🎨 *Text & Logo Maker Commands*\n_Usage: .command <your text>_\n\n┌─────────────────────\n│❖ " +
      text2 +
      "logomaker\n│❖ " +
      text2 +
      "glitchtext\n│❖ " +
      text2 +
      "writetext\n│❖ " +
      text2 +
      "advancedglow\n│❖ " +
      text2 +
      "typographytext\n│❖ " +
      text2 +
      "pixelglitch\n│❖ " +
      text2 +
      "neonglitch\n│❖ " +
      text2 +
      "makingneon\n│❖ " +
      text2 +
      "multicoloredneon\n│❖ " +
      text2 +
      "glowingtext\n│❖ " +
      text2 +
      "royaltext\n│❖ " +
      text2 +
      "luxurygold\n│❖ " +
      text2 +
      "gradienttext\n│❖ " +
      text2 +
      "lighteffects\n│❖ " +
      text2 +
      "galaxystyle\n│❖ " +
      text2 +
      "galaxywallpaper\n│❖ " +
      text2 +
      "style1917\n│❖ " +
      text2 +
      "freecreate\n│❖ " +
      text2 +
      "underwatertext\n│❖ " +
      text2 +
      "watercolortext\n│❖ " +
      text2 +
      "effectclouds\n│❖ " +
      text2 +
      "cartoonstyle\n│❖ " +
      text2 +
      "papercutstyle\n│❖ " +
      text2 +
      "sandsummer\n│❖ " +
      text2 +
      "summerbeach\n│❖ " +
      text2 +
      "blackpinklogo\n│❖ " +
      text2 +
      "blackpinkstyle\n│❖ " +
      text2 +
      "flagtext\n│❖ " +
      text2 +
      "flag3dtext\n│❖ " +
      text2 +
      "deletingtext\n└─────────────────────\n\n> _Send any command with your text to generate a styled image_\n\n> " +
      config.footer;
    const content = {
      text: value,
    };
    const sendOptions = {
      quoted: msg,
    };
    await sock.sendMessage(chatId, content, sendOptions);
    const content2 = {
      text: "🎨",
      key: msg.key,
    };
    const options2 = {
      react: content2,
    };
    await sock.sendMessage(chatId, options2);
  },
};
module.exports = [...items, sentMessage];
