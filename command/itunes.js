// Powered by Mr Frank
module.exports = {
  command: "itunes",
  aliases: ["song", "music", "track"],
  category: "info",
  description: "Get detailed information about a song from iTunes",
  usage: ".itunes <song name>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const sendOptions = {
        text: "*Please provide a song name.*\nExample: `.itunes Blinding Lights`",
        quoted: msg,
      };
      await sock.sendMessage(chatId, sendOptions);
      return;
    }
    try {
      const text = "https://api.popcat.xyz/itunes?q=" + encodeURIComponent(trimmed);
      const response = await fetch(text);
      if (!response.ok) {
        throw new Error("API request failed with status " + response.status);
      }
      const jsonResult = await response.json();
      const trimmed2 = (
        "\n🎵 *" +
        (jsonResult.name || "N/A") +
        "*\n👤 *Artist:* " +
        (jsonResult.artist || "N/A") +
        "\n💿 *Album:* " +
        (jsonResult.album || "N/A") +
        "\n📅 *Release Date:* " +
        (jsonResult.release_date || "N/A") +
        "\n💰 *Price:* " +
        (jsonResult.price || "N/A") +
        "\n⏱️ *Length:* " +
        (jsonResult.length || "N/A") +
        "\n🎼 *Genre:* " +
        (jsonResult.genre || "N/A") +
        "\n🔗 *URL:* " +
        (jsonResult.url || "N/A") +
        "\n      "
      ).trim();
      if (jsonResult.thumbnail) {
        const options = {
          url: jsonResult.thumbnail,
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
      console.error("iTunes Command Error:", err);
      const sendOptions = {
        text: "❌ An error occurred while fetching the song info. Please try again later.",
        quoted: msg,
      };
      await sock.sendMessage(chatId, sendOptions);
    }
  },
};
