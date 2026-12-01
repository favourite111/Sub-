// Powered by Mr Frank
const config = require("../config.js");
const axios = require("axios");
const text = "https://apis.prexzyvilla.site/random/anime/";
const items = [
  "akiyama",
  "ana",
  "art",
  "asuna",
  "ayuzawa",
  "boruto",
  "bts",
  "cecan",
  "chiho",
  "chitoge",
  "cogan",
  "cosplay",
  "cosplayloli",
  "cosplaysagiri",
  "deidara",
  "doraemon",
  "elaina",
  "emilia",
  "erza",
  "exo",
  "freefire",
  "gamewallpaper",
  "glasses",
  "gremory",
  "hacker",
  "hestia",
  "husbu",
  "inori",
  "isuzu",
  "itachi",
  "itori",
  "jennie",
  "jiso",
  "justina",
  "kaga",
  "kagura",
  "kakashi",
  "kaori",
  "cartoon",
  "shortquote",
  "keneki",
  "kotori",
  "kpop",
  "kucing",
  "kurumi",
  "lisa",
  "loli",
  "madara",
  "megumin",
  "mikasa",
  "mikey",
  "miku",
  "minato",
  "mobile",
  "motor",
  "naruto",
  "neko",
  "neko2",
  "nekonime",
  "nezuko",
  "onepiece",
  "pentol",
  "pokemon",
  "profil",
  "programming",
  "pubg",
  "randblackpink",
  "randomnime",
  "randomnime2",
  "rize",
  "rose",
  "ryujin",
  "sagiri",
  "sakura",
  "sasuke",
  "satanic",
  "shina",
  "shinka",
  "shinomiya",
  "shizuka",
  "shota",
  "space",
  "technology",
  "tejina",
  "toukachan",
  "tsunade",
  "wfbbbu",
  "wallhp",
  "wallml",
  "wallmlnime",
  "yotsuba",
  "yuki",
  "yulibocil",
  "yumeko",
];
function sendHelper(extension) {
  return {
    command: extension,
    category: "animewallpaper",
    description: "Send random " + extension + " image",
    usage: "." + extension,
    async handler(sock, msg, args, extra) {
      const chatId = extra.chatId || msg.key.remoteJid;
      try {
        const options = {
          url: text + extension,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            image: options,
            caption:
              "🎌 *" +
              (extension.charAt(0).toUpperCase() + extension.slice(1)) +
              "*\n\n> " +
              config.footer,
          },
          sendOptions,
        );
      } catch {
        const content = {
          text: "❌ *Failed to fetch " + extension + " image*",
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      }
    },
  };
}
const sentMessage = {
  command: "animewallpaper",
  aliases: ["animewalls", "animepics"],
  category: "animewallpaper",
  description: "Show all anime wallpaper commands",
  usage: ".animewallpaper",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const text2 = config.prefix || ".";
    const items2 = [];
    for (let count = 0; count < items.length; count += 3) {
      items2.push(
        items
          .slice(count, count + 3)
          .map((item) => "" + text2 + item)
          .join("  "),
      );
    }
    const value =
      "╔══════════════════╗\n║  *" +
      config.botName +
      " — ANIME WALLPAPERS*\n╚══════════════════╝\n\n🎌 *" +
      items.length +
      " Categories Available*\n\n" +
      items.map((item) => "│❖ " + text2 + item).join("\n") +
      "\n\n> _Send any command to get a random image_\n> " +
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
module.exports = [...items.map(sendHelper), sentMessage];
