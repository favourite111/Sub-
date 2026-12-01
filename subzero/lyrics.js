// Powered by Mr Frank
module.exports = {
  command: "lyrics",
  aliases: ["lyric", "songlyrics"],
  category: "music",
  description: "Get lyrics of a song along with artist and image",
  usage: ".lyrics <song name>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const sendOptions = {
        text: "*Please enter the song name to get the lyrics!*\nUsage: `.lyrics <song name>`",
        quoted: msg,
      };
      await sock.sendMessage(chatId, sendOptions);
      return;
    }
    try {
      const text =
        "https://discardapi.dpdns.org/api/music/lyrics?apikey=qasim&song=" +
        encodeURIComponent(trimmed);
      const response = await fetch(text);
      if (!response.ok) {
        throw new Error("API request failed with status " + response.status);
      }
      const jsonResult = await response.json();
      const message = jsonResult?.result?.message;
      if (!message?.lyrics) {
        const sendOptions = {
          text: "❌ Sorry, I couldn't find any lyrics for \"" + trimmed + '".',
          quoted: msg,
        };
        await sock.sendMessage(chatId, sendOptions);
        return;
      }
      const { artist, lyrics, image, title, url } = message;
      const count = 4096;
      const value = lyrics.length > count ? lyrics.slice(0, count - 3) + "..." : lyrics;
      const trimmed2 = (
        "\n🎵 *" +
        title +
        "*\n👤 *Artist:* " +
        artist +
        "\n🔗 *URL:* " +
        url +
        "\n\n📝 *Lyrics:*\n" +
        value +
        "\n      "
      ).trim();
      if (image) {
        const options = {
          url: image,
        };
        const sendOptions = {
          image: options,
          caption: trimmed2,
          quoted: msg,
        };
        await sock.sendMessage(chatId, sendOptions);
      } else {
        const sendOptions = {
          text: trimmed2,
          quoted: msg,
        };
        await sock.sendMessage(chatId, sendOptions);
      }
    } catch (err) {
      console.error("Lyrics Command Error:", err);
      const sendOptions = {
        text: '❌ An error occurred while fetching the lyrics for "' + trimmed + '".',
        quoted: msg,
      };
      await sock.sendMessage(chatId, sendOptions);
    }
  },
};
