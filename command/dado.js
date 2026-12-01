// Powered by Mr Frank
module.exports = {
  command: "dado",
  aliases: ["dados", "dice"],
  category: "games",
  description: "Roll a random dice sticker",
  usage: ".dado",
  async handler(sock, msg, args, arg) {
    const remoteJid = msg.key.remoteJid;
    const items = [
      "https://tinyurl.com/gdd01",
      "https://tinyurl.com/gdd02",
      "https://tinyurl.com/gdd003",
      "https://tinyurl.com/gdd004",
      "https://tinyurl.com/gdd05",
      "https://tinyurl.com/gdd006",
    ];
    const picked = items[Math.floor(Math.random() * items.length)];
    try {
      const options = {
        url: picked,
      };
      const options2 = {
        sticker: options,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(remoteJid, options2, sendOptions);
    } catch (err) {
      console.error("Dice Plugin Error:", err);
      const options = {
        url: picked,
      };
      const options2 = {
        image: options,
        caption: "🎲 The dice rolled!",
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(remoteJid, options2, sendOptions);
    }
  },
};
