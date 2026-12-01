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
const mapped = items.map((args) => ({
  command: "anime" + args,
  category: "reactions",
  description: "Send anime " + args + " GIF",
  usage: ".anime" + args,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const { data } = await axios.get("https://waifu.pics/api/sfw/" + args, {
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
            (args.charAt(0).toUpperCase() + args.slice(1)) +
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
const mapped2 = items2.map((args) => ({
  command: args,
  category: "reactions",
  description: "Send " + args + " anime reaction",
  usage: "." + args,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const { data } = await axios.get("https://api.waifu.pics/sfw/" + args, {
        timeout: 10000,
      });
      const text = options[args] || "🎌";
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
            (args.charAt(0).toUpperCase() + args.slice(1)) +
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
const sentMessage = {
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
module.exports = [...mapped, ...mapped2, sentMessage, options3];
