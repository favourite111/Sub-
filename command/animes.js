// Powered by Mr Frank
const axios = require("axios");
const items = [
  "akira",
  "akiyama",
  "anna",
  "asuna",
  "ayuzawa",
  "boruto",
  "chiho",
  "chitoge",
  "deidara",
  "erza",
  "elaina",
  "eba",
  "emilia",
  "hestia",
  "hinata",
  "inori",
  "isuzu",
  "itachi",
  "itori",
  "kaga",
  "kagura",
  "kaori",
  "keneki",
  "kotori",
  "kurumi",
  "madara",
  "mikasa",
  "miku",
  "minato",
  "naruto",
  "nezuko",
  "sagiri",
  "sasuke",
  "sakura",
];
function mathHelper(slice, arg = 1) {
  const sortResult = slice.slice().sort(() => 0.5 - Math.random());
  return sortResult.slice(0, arg);
}
const text =
  "🎀 *Animes Menu* 🎀\n\n• *akira*\n• *akiyama*\n• *anna*\n• *asuna*\n• *ayuzawa*\n• *boruto*\n• *chiho*\n• *chitoge*\n• *deidara*\n• *erza*\n• *elaina*\n• *eba*\n• *emilia*\n• *hestia*\n• *hinata*\n• *inori*\n• *isuzu*\n• *itachi*\n• *itori*\n• *kaga*\n• *kagura*\n• *kaori*\n• *keneki*\n• *kotori*\n• *kurumi*\n• *madara*\n• *mikasa*\n• *miku*\n• *minato*\n• *naruto*\n• *nezuko*\n• *sagiri*\n• *sasuke*\n• *sakura*\n\n📌 *Usage:*\n.animes <name>\nExample: *.animes naruto*";
module.exports = {
  command: "animes",
  aliases: ["animeimg", "animepic"],
  category: "menu",
  description: "Send random anime images",
  usage: ".animes <anime_name>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const value = args[0] ? args[0] : "";
    const lower = value.toLowerCase();
    if (!value || !items.includes(lower)) {
      const value2 = value && !items.includes(lower) ? "Unsupported anime: " + lower + "\n\n" : "";
      const content = {
        text: value2 + text,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    try {
      const text2 =
        "https://raw.githubusercontent.com/Guru322/api/Guru/BOT-JSON/anime-" + lower + ".json";
      const options = {
        timeout: 15000,
        validateStatus: (arg) => arg < 500,
      };
      const cached = await axios.get(text2, options);
      const data = cached.data;
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error("No images found");
      }
      const value2 = mathHelper(data, Math.min(3, data.length));
      for (const value3 of value2) {
        try {
          const cached2 = await axios.get(value3, {
            responseType: "arraybuffer",
            timeout: 15000,
          });
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(
            chatId,
            {
              image: Buffer.from(cached2.data),
              caption: "_" + lower + "_",
            },
            sendOptions,
          );
        } catch {}
      }
    } catch (err) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to fetch anime images. Please try again later.",
        },
        sendOptions,
      );
    }
  },
};
