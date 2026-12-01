// Powered by Mr Frank
const axios = require("axios");
const config = require("../config.js");
const items = [
  "highfive",
  "cringe",
  "dance",
  "happy",
  "glomp",
  "smug",
  "blush",
  "wave",
  "smile",
  "poke",
  "wink",
  "bonk",
  "bully",
  "yeet",
  "bite",
  "lick",
  "kill",
];
const items2 = [
  "cry",
  "kill",
  "hug",
  "pat",
  "lick",
  "kiss",
  "bite",
  "yeet",
  "bully",
  "bonk",
  "wink",
  "poke",
  "nom",
  "slap",
  "smile",
  "wave",
  "awoo",
  "blush",
  "smug",
  "glomp",
  "happy",
  "dance",
  "cringe",
  "cuddle",
  "highfive",
  "shinobu",
  "handhold",
];
const options = {
  cry: "😭",
  kill: "💀",
  hug: "🤗",
  pat: "😊",
  lick: "😛",
  kiss: "😘",
  bite: "😬",
  yeet: "🤣",
  bully: "😈",
  bonk: "🔨",
  wink: "😉",
  poke: "👉",
  nom: "😋",
  slap: "✋",
  smile: "😊",
  wave: "👋",
  awoo: "🐺",
  blush: "😳",
  smug: "😏",
  glomp: "🤗",
  happy: "😄",
  dance: "💃",
  cringe: "😬",
  cuddle: "🥰",
  highfive: "🙌",
  shinobu: "🗡️",
  handhold: "🤝",
};
const mapped = items.map((item) => ({
  command: "anime" + item,
  category: "reactions",
  description: "Send anime " + item + " GIF",
  usage: ".anime" + item,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const { data } = await axios.get("https://waifu.pics/api/sfw/" + item, {
        timeout: 10000,
      });
      const options2 = {
        url: data.url,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          image: options2,
          caption:
            "🎌 *Anime " +
            (item.charAt(0).toUpperCase() + item.slice(1)) +
            "*\n\n> " +
            config.footer,
        },
        sendOptions,
      );
    } catch {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *Failed to fetch image. Try again.*",
        },
        sendOptions,
      );
    }
  },
}));
const mapped2 = items2.map((item) => ({
  command: item,
  category: "reactions",
  description: "Send " + item + " anime reaction",
  usage: "." + item,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const { data } = await axios.get("https://api.waifu.pics/sfw/" + item, {
        timeout: 10000,
      });
      const text = options[item] || "🎌";
      const options2 = {
        url: data.url,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          image: options2,
          caption:
            text +
            " *" +
            (item.charAt(0).toUpperCase() + item.slice(1)) +
            "*\n\n> " +
            config.footer,
        },
        sendOptions,
      );
    } catch {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *Failed to fetch image. Try again.*",
        },
        sendOptions,
      );
    }
  },
}));
const options2 = {
  command: "waifu",
  aliases: ["randomwaifu"],
  category: "reactions",
  description: "Get a random waifu image",
  usage: ".waifu",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const { data } = await axios.get("https://api.waifu.pics/sfw/waifu", {
        timeout: 10000,
      });
      const options3 = {
        url: data.url,
      };
      const options4 = {
        image: options3,
        caption: "🌸 *Random Waifu*\n\n> " + config.footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options4, sendOptions);
    } catch {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *Failed to fetch waifu.*",
        },
        sendOptions,
      );
    }
  },
};
const options3 = {
  command: "reactionmenu",
  aliases: ["reactions", "reactlist"],
  category: "reactions",
  description: "Show all reaction commands",
  usage: ".reactionmenu",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const text = config.prefix || ".";
    const value =
      "╔══════════════════╗\n║  *" +
      config.botName +
      " — REACTIONS*\n╚══════════════════╝\n\n😂 *Regular Reactions*\n" +
      items2.map((item) => "│❖ " + text + item).join("\n") +
      "\n\n🎌 *Anime Reactions*\n" +
      items.map((item) => "│❖ " + text + "anime" + item).join("\n") +
      "\n\n🌸 *Other*\n│❖ " +
      text +
      "waifu\n\n> " +
      config.footer;
    const content = {
      text: value,
    };
    const sendOptions = {
      quoted: msg,
    };
    await sock.sendMessage(chatId, content, sendOptions);
  },
};
module.exports = [...mapped, ...mapped2, options2, options3];
