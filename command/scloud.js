// Powered by Mr Frank
const axios = require("axios");
module.exports = {
  command: "scloud",
  aliases: ["scsearch", "soundcloud"],
  category: "music",
  description: "Search for tracks on SoundCloud",
  usage: ".scloud <song name>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const trimmed = args.join(" ").trim();
    try {
      if (!trimmed) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "*What do you want to search on SoundCloud?*\nUsage: .soundcloud <song name>\n\nExample: .soundcloud never gonna give you up",
          },
          sendOptions,
        );
      }
      await new Promise((resolve) => setTimeout(resolve, 10000));
      const text =
        "https://discardapi.dpdns.org/api/search/soundcloud?apikey=guru&query=" +
        encodeURIComponent(trimmed);
      const cached = await axios.get(text, {
        timeout: 30000,
      });
      if (!cached.data?.result?.result || cached.data.result.result.length === 0) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ *No results found!*\nTry a different search term.",
          },
          sendOptions,
        );
      }
      const result = cached.data.result.result;
      const length = result.length;
      const filtered = result.filter((item) => item.kind === "track");
      if (filtered.length === 0) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ *No tracks found!*\nOnly found user profiles. Try searching for specific songs.",
          },
          sendOptions,
        );
      }
      const minResult = Math.min(5, filtered.length);
      let text2 = "🎵 *SoundCloud Results*\n";
      text2 += "📊 Found " + length + " results (" + filtered.length + " tracks)\n\n";
      for (let count = 0; count < minResult; count++) {
        const value = filtered[count];
        const number = Math.floor(value.duration / 1000);
        const number2 = Math.floor(number / 60);
        const number3 = number % 60;
        text2 += "*" + (count + 1) + ". " + value.title + "*\n";
        text2 += "👤 Artist: " + (value.user_id ? "Available" : "Unknown") + "\n";
        text2 += "⏱️ Duration: " + number2 + ":" + number3.toString().padStart(2, "0") + "\n";
        text2 += "👂 Plays: " + (value.playback_count?.toLocaleString() || "N/A") + "\n";
        text2 += "❤️ Likes: " + (value.likes_count?.toLocaleString() || "N/A") + "\n";
        text2 += "💬 Comments: " + (value.comment_count?.toLocaleString() || "N/A") + "\n";
        text2 += "🎼 Genre: " + (value.genre || "Unknown") + "\n";
        text2 += "🔗 Link: " + value.permalink_url + "\n\n";
      }
      if (filtered.length > minResult) {
        text2 += "_+" + (filtered.length - minResult) + " more tracks available_";
      }
      const value = filtered[0];
      if (value.artwork_url) {
        try {
          const thenResult = await axios
            .get(value.artwork_url, {
              responseType: "arraybuffer",
              timeout: 15000,
            })
            .then((data) => Buffer.from(data.data));
          const options = {
            image: thenResult,
            caption: text2,
          };
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, options, sendOptions);
        } catch (err) {
          const content = {
            text: text2,
          };
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, content, sendOptions);
        }
      } else {
        const content = {
          text: text2,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      }
    } catch (err) {
      console.error("SoundCloud Search Error:", err);
      let text = "❌ *Search failed!*\n\n";
      if (err.code === "ETIMEDOUT" || err.code === "ECONNABORTED") {
        text += "*Reason:* Connection timeout\nThe API took too long to respond.";
      } else if (err.response) {
        text += "*Status:* " + err.response.status + "\n*Error:* " + err.response.statusText;
      } else {
        text += "*Error:* " + err.message;
      }
      text += "\n\nPlease try again later.";
      const content = {
        text,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
