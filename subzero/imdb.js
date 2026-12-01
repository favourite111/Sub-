// Powered by Mr Frank
module.exports = {
  command: "imdb",
  aliases: ["movie", "film"],
  category: "info",
  description: "Get detailed information about a movie or series from IMDB",
  usage: ".imdb <movie/series title>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const sendOptions = {
        text: "*Please provide a movie or series title.*\nExample: `.imdb Inception`",
        quoted: msg,
      };
      await sock.sendMessage(chatId, sendOptions);
      return;
    }
    try {
      const response = await fetch("https://api.popcat.xyz/imdb?q=" + encodeURIComponent(trimmed));
      if (!response.ok) {
        throw new Error("API request failed with status " + response.status);
      }
      const jsonResult = await response.json();
      const text =
        (jsonResult.ratings || [])
          .map((item) => "⭐ *" + item.source + ":* " + item.value)
          .join("\n") || "No ratings available";
      const trimmed2 = (
        "\n🎬 *" +
        (jsonResult.title || "N/A") +
        "* (" +
        (jsonResult.year || "N/A") +
        ")\n🎭 *Genres:* " +
        (jsonResult.genres || "N/A") +
        "\n📺 *Type:* " +
        (jsonResult.type || "N/A") +
        "\n📝 *Plot:* " +
        (jsonResult.plot || "N/A") +
        "\n⭐ *IMDB Rating:* " +
        (jsonResult.rating || "N/A") +
        " (" +
        (jsonResult.votes || "N/A") +
        " votes)\n🏆 *Awards:* " +
        (jsonResult.awards || "N/A") +
        "\n🎬 *Director:* " +
        (jsonResult.director || "N/A") +
        "\n✍️ *Writer:* " +
        (jsonResult.writer || "N/A") +
        "\n👨‍👩‍👧‍👦 *Actors:* " +
        (jsonResult.actors || "N/A") +
        "\n⏱️ *Runtime:* " +
        (jsonResult.runtime || "N/A") +
        "\n📅 *Released:* " +
        (jsonResult.released || "N/A") +
        "\n🌐 *Country:* " +
        (jsonResult.country || "N/A") +
        "\n🗣️ *Languages:* " +
        (jsonResult.languages || "N/A") +
        "\n💰 *Box Office:* " +
        (jsonResult.boxoffice || "N/A") +
        "\n💽 *DVD Release:* " +
        (jsonResult.dvd || "N/A") +
        "\n🏢 *Production:* " +
        (jsonResult.production || "N/A") +
        "\n🔗 *Website:* " +
        (jsonResult.website || "N/A") +
        "\n\n*Ratings:*\n" +
        text +
        "\n      "
      ).trim();
      if (jsonResult.poster) {
        const options = {
          url: jsonResult.poster,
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
      console.error("IMDB Command Error:", err);
      const sendOptions = {
        text: "❌ Failed to fetch movie information. Please try again later.",
        quoted: msg,
      };
      await sock.sendMessage(chatId, sendOptions);
    }
  },
};
