// Powered by Mr Frank
const axios = require("axios");
const text = "trilogy";
module.exports = {
  command: "movie",
  aliases: ["film", "bollywood", "omdb", "imdb"],
  category: "info",
  description: "Search movie info, ratings, cast, plot",
  usage: ".movie <movie name>\n.movie Pathaan\n.movie Jawan 2023",
  async handler(sock, quoted, args, extra) {
    const { chatId, channelInfo } = extra;
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "🎬 *Movie Info*\n\n*Usage:* `.movie <name>`\n\n*Examples:*\n• `.movie Pathaan`\n• `.movie Jawan 2023`\n• `.movie Avengers Endgame`\n• `.movie RRR`\n• `.movie Black Panther`\n\nWorks for Bollywood, Hollywood, and all languages!",
          ...channelInfo,
        },
        sendOptions,
      );
    }
    const content = {
      text: "🔍 Searching *" + trimmed + "*...",
      ...channelInfo,
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(chatId, content, sendOptions);
    try {
      const value = trimmed.match(/\b(19|20)\d{2}\b/)?.[0];
      const trimmed2 = trimmed.replace(/\b(19|20)\d{2}\b/, "").trim();
      let text2 =
        "https://www.omdbapi.com/?t=" +
        encodeURIComponent(trimmed2) +
        "&apikey=" +
        text +
        "&plot=full";
      if (value) {
        text2 += "&y=" + value;
      }
      const cached = await axios.get(text2, {
        timeout: 15000,
      });
      let data = cached.data;
      if (data.Response === "False") {
        const cached2 = await axios.get(
          "https://www.omdbapi.com/?s=" +
            encodeURIComponent(trimmed2) +
            "&apikey=" +
            text +
            "&type=movie",
          {
            timeout: 15000,
          },
        );
        const data2 = cached2.data;
        if (data2.Response === "True" && data2.Search?.length) {
          const imdbID = data2.Search[0];
          const cached3 = await axios.get(
            "https://www.omdbapi.com/?i=" + imdbID.imdbID + "&apikey=" + text + "&plot=full",
            {
              timeout: 15000,
            },
          );
          data = cached3.data;
        }
      }
      if (data.Response === "False") {
        const content2 = {
          text: "❌ Movie not found: *" + trimmed + "*",
          ...channelInfo,
        };
        const sendOptions2 = {
          quoted,
        };
        return await sock.sendMessage(chatId, content2, sendOptions2);
      }
      const joined = (data.Ratings || [])
        .map((item) => "• " + item.Source + ": *" + item.Value + "*")
        .join("\n");
      const value2 =
        data.imdbRating !== "N/A"
          ? "⭐".repeat(Math.round(parseFloat(data.imdbRating) / 2)) +
            (" (" + data.imdbRating + "/10)")
          : "N/A";
      const value3 =
        "🎬 *" +
        data.Title +
        "* (" +
        data.Year +
        ")\n\n" +
        ("🎭 *Genre:* " + data.Genre + "\n") +
        ("🌍 *Language:* " + data.Language + "\n") +
        ("🎬 *Director:* " + data.Director + "\n") +
        ("🎭 *Cast:* " + data.Actors + "\n") +
        ("⏱️ *Runtime:* " + data.Runtime + "\n") +
        ("🏆 *Awards:* " + data.Awards + "\n\n") +
        (value2 + "\n") +
        (joined + "\n\n") +
        ("📝 *Plot:*\n" + data.Plot + "\n\n") +
        (data.BoxOffice && data.BoxOffice !== "N/A"
          ? "💰 *Box Office:* " + data.BoxOffice + "\n"
          : "") +
        ("🔗 imdb.com/title/" + data.imdbID);
      const content2 = {
        text: value3,
        ...channelInfo,
      };
      const sendOptions2 = {
        quoted,
      };
      await sock.sendMessage(chatId, content2, sendOptions2);
    } catch (err) {
      const content2 = {
        text: "❌ Failed: " + err.message,
        ...channelInfo,
      };
      const sendOptions2 = {
        quoted,
      };
      await sock.sendMessage(chatId, content2, sendOptions2);
    }
  },
};
