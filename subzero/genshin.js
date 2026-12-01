// Powered by Mr Frank
const axios = require("axios");
function fn(replace) {
  if (!replace) {
    return "N/A";
  }
  return replace.replace(/\\u[\dA-F]{4}/gi, (replace2) =>
    String.fromCharCode(parseInt(replace2.replace("\\u", ""), 16)),
  );
}
module.exports = {
  command: "genshin",
  aliases: ["gh", "uid"],
  category: "stalk",
  description: "Stalk Genshin Impact UID",
  usage: ".genshin <UID>",
  async handler(sock, msg, length, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    if (!length.length) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "*Please provide a Genshin UID.*\nExample: .genshin 826401293",
        },
        sendOptions,
      );
    }
    const value = length[0];
    try {
      const content = {
        apikey: "guru",
        text: value,
      };
      const options = {
        params: content,
      };
      const { data } = await axios.get("https://discardapi.dpdns.org/api/stalk/genshin", options);
      if (!data?.result) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ UID not found or invalid.",
          },
          sendOptions,
        );
      }
      const result = data.result;
      const caption =
        "🎮 *Genshin UID Info*\n\n" +
        ("👤 Nickname: " + (result.nickname || "N/A") + "\n") +
        ("🆔 UID: " + (result.uid || "N/A") + "\n") +
        ("🏆 Achievements: " + (result.achivement || "N/A") + "\n") +
        ("⚡ Level: " + (result.level || "N/A") + "\n") +
        ("🌌 World Level: " + (result.world_level || "N/A") + "\n") +
        ("🌀 Spiral Abyss: " + fn(result.spiral_abyss) + "\n") +
        ("💳 Card ID: " + (result.card_id || "N/A"));
      const options2 = {
        url: result.image,
      };
      const options3 = {
        image: options2,
        caption,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options3, sendOptions);
    } catch (err) {
      console.error("Genshin plugin error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to fetch UID info.",
        },
        sendOptions,
      );
    }
  },
};
