// Powered by Mr Frank
const yt_search = require("yt-search");
const config = require("../config.js");
module.exports = {
  command: "ytsearch",
  aliases: ["yts", "playlist", "playlista"],
  category: "music",
  description: "Search YouTube",
  usage: ".yts [query]",
  async handler(sock, msg, args, extra) {
    const { chatId } = extra;
    const joined = args.join(" ");
    if (!joined) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "Example: *.yts* Lil Peep",
        },
        sendOptions,
      );
    }
    try {
      const content = {
        text: "🔍",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const videos = await yt_search(joined);
      const sliceResult = videos.videos.slice(0, 10);
      if (sliceResult.length === 0) {
        return sock.sendMessage(chatId, {
          text: "❌ No results found.",
        });
      }
      let text = "✨ *MUSIC SEARCH* ✨\n\n";
      sliceResult.forEach((entry, entry2) => {
        text += "*" + (entry2 + 1) + ".🎧 " + entry.title + "*\n";
        text += "*⌚ Duration:* " + entry.timestamp + "\n";
        text += "*👀 Views:* " + entry.views + "\n";
        text += "*🔗 URL:* " + entry.url + "\n";
        text += "──────────────────\n";
      });
      text += "\n> " + config.footer;
      const options2 = {
        url: sliceResult[0].image,
      };
      const options3 = {
        image: options2,
        caption: text,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options3, sendOptions);
    } catch (err) {
      console.error("YouTube Search Error:", err);
      await sock.sendMessage(chatId, {
        text: "❌ Error searching YouTube.",
      });
    }
  },
};
