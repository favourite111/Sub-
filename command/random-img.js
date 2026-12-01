// Powered by Mr Frank
const options = {
  chinese:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/tiktokpics/china.json",
  hijab:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/tiktokpics/hijab.json",
  malaysia:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/tiktokpics/malaysia.json",
  japanese:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/tiktokpics/japan.json",
  korean:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/tiktokpics/korea.json",
  malay:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/tiktokpics/malaysia.json",
  random:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/tiktokpics/random.json",
  random2:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/tiktokpics/random2.json",
  thai: "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/tiktokpics/thailand.json",
  vietnamese:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/tiktokpics/vietnam.json",
  indo: "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/tiktokpics/indonesia.json",
  boneka:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/boneka.json",
  blackpink3:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/blackpink.json",
  bike: "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/bike.json",
  antiwork:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/antiwork.json",
  aesthetic:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/aesthetic.json",
  justina:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/justina.json",
  doggo:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/doggo.json",
  cosplay2:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/cosplay.json",
  cat: "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/cat.json",
  car: "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/car.json",
  profile2:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/profile.json",
  ppcouple2:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/ppcouple.json",
  notnot:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/notnot.json",
  kpop: "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/kpop.json",
  kayes:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/kayes.json",
  ulzzanggirl:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/ulzzanggirl.json",
  ulzzangboy:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/ulzzangboy.json",
  ryujin:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/ryujin.json",
  rose: "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/rose.json",
  pubg: "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/pubg.json",
  wallml:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/wallml.json",
  wallhp:
    "https://raw.githubusercontent.com/Mr Frank/GLOBAL-XMD/master/src/media/randompics/wallhp.json",
};
function mathHelper(args, arg = 1) {
  const items = [];
  const items2 = [...args];
  for (let count = 0; count < arg; count++) {
    if (items2.length === 0) {
      break;
    }
    const picked = Math.floor(Math.random() * items2.length);
    items.push(items2.splice(picked, 1)[0]);
  }
  return items;
}
module.exports = {
  command: "images",
  aliases: ["wallpics", "pics"],
  category: "menu",
  description: "Send 3 random images for a given category",
  usage: ".images <category>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const lower = (args[0] || "").toLowerCase();
    if (!lower || !options[lower]) {
      const joined = Object.keys(options)
        .map((item, item2) => "┃ " + (item2 + 1) + ". " + item)
        .join("\n");
      const trimmed = (
        "\n╭──── *『 IMAGES 』* ──◆\n┃ Available Categories:\n" +
        joined +
        "\n┃\n┃ *Usage example:*\n┃   .images cat\n╰━━━━━━━━━━━━━━────⊷\n            "
      ).trim();
      const content = {
        text: trimmed,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    try {
      const response = await fetch(options[lower]);
      if (!response.ok) {
        throw new Error("Failed to fetch image dataset");
      }
      const jsonResult = await response.json();
      if (!Array.isArray(jsonResult) || jsonResult.length === 0) {
        throw new Error("No images found in the dataset");
      }
      const value = mathHelper(jsonResult, 3);
      for (const url of value) {
        const options2 = {
          url: url.url,
        };
        const options3 = {
          image: options2,
          caption: "📷 Random " + lower + " image",
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options3, sendOptions);
      }
    } catch (err) {
      console.error("Images Command Error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ An error occurred while processing your request. Please try again later.",
        },
        sendOptions,
      );
    }
  },
};
