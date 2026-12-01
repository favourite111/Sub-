// Powered by Mr Frank
const config = require("../config.js");
const axios = require("axios");
const options = {};
const text = "https://www.dark-yasiya-api.site/movie/sinhalasub";
module.exports = [
  {
    command: "movie2",
    aliases: ["moviesearch", "film"],
    category: "download",
    description: "Search for movies to download",
    usage: ".movie2 <movie name>",
    async handler(sock, msg, args, extra) {
      const chatId = extra.chatId || msg.key.remoteJid;
      const remoteJid = extra.senderId || msg.key.participant || msg.key.remoteJid;
      const sendOptions = {
        quoted: msg,
      };
      if (!args.length) {
        return sock.sendMessage(
          chatId,
          {
            text: "🎬 *Usage:* .movie2 Avengers",
          },
          sendOptions,
        );
      }
      const joined = args.join(" ");
      const content = {
        text: "🔍",
        key: msg.key,
      };
      const options2 = {
        react: content,
      };
      await sock.sendMessage(chatId, options2);
      const content2 = {
        text: '🔍 *Searching for "' + joined + '"...*',
      };
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content2, sendOptions2);
      try {
        const { data } = await axios.get(text + "/search?text=" + encodeURIComponent(joined), {
          timeout: 15000,
        });
        if (!data.status || !data.result?.movies?.length) {
          const content3 = {
            text: '❌ *No movies found for "' + joined + '"*',
          };
          const sendOptions3 = {
            quoted: msg,
          };
          return sock.sendMessage(chatId, content3, sendOptions3);
        }
        options[remoteJid] = {
          movies: data.result.movies,
          timestamp: Date.now(),
        };
        let text2 = '🎥 *Movie Results for "' + joined + '"*\n\n';
        data.result.movies.slice(0, 8).forEach((entry, entry2) => {
          text2 +=
            entry2 +
            1 +
            ". *" +
            entry.title +
            "*\n   ⭐ " +
            (entry.imdb || "N/A") +
            " | 📅 " +
            (entry.year || "N/A") +
            "\n\n";
        });
        if (data.result.movies.length > 8) {
          text2 += "_...and " + (data.result.movies.length - 8) + " more_\n\n";
        }
        text2 += "📌 *Select one:* .selectmovie <number>\n\n> " + config.footer;
        const content3 = {
          text: text2,
        };
        const sendOptions3 = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content3, sendOptions3);
        const content4 = {
          text: "✅",
          key: msg.key,
        };
        const options3 = {
          react: content4,
        };
        await sock.sendMessage(chatId, options3);
      } catch (err) {
        const content3 = {
          text: "❌ *Search failed:* " + err.message,
        };
        const sendOptions3 = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content3, sendOptions3);
        const content4 = {
          text: "❌",
          key: msg.key,
        };
        const options3 = {
          react: content4,
        };
        await sock.sendMessage(chatId, options3);
      }
    },
  },
  {
    command: "selectmovie",
    aliases: ["pickmovie"],
    category: "download",
    description: "Select a movie from search results",
    usage: ".selectmovie <number>",
    async handler(sock, msg, args, extra) {
      const chatId = extra.chatId || msg.key.remoteJid;
      const remoteJid = extra.senderId || msg.key.participant || msg.key.remoteJid;
      const value = options[remoteJid];
      const sendOptions = {
        quoted: msg,
      };
      if (!value?.movies?.length) {
        return sock.sendMessage(
          chatId,
          {
            text: "❌ *No search results. Use .movie2 first*",
          },
          sendOptions,
        );
      }
      const value2 = parseInt(args[0]) - 1;
      if (isNaN(value2) || value2 < 0 || value2 >= value.movies.length) {
        const content = {
          text: "❌ *Invalid number. Choose 1–" + value.movies.length + "*",
        };
        const sendOptions2 = {
          quoted: msg,
        };
        return sock.sendMessage(chatId, content, sendOptions2);
      }
      const link = value.movies[value2];
      const content = {
        text: "🔍",
        key: msg.key,
      };
      const options2 = {
        react: content,
      };
      await sock.sendMessage(chatId, options2);
      try {
        const { data } = await axios.get(text + "/movie?url=" + encodeURIComponent(link.link), {
          timeout: 15000,
        });
        const sendOptions2 = {
          quoted: msg,
        };
        if (!data.status || !data.result) {
          return sock.sendMessage(
            chatId,
            {
              text: "❌ *Failed to fetch movie details*",
            },
            sendOptions2,
          );
        }
        const data2 = data.result.data;
        const options3 = {
          title: data2.title,
          links: data2.dl_links || [],
        };
        value.selectedMovie = options3;
        let text2 =
          "🎬 *" +
          data2.title +
          "*\n\n" +
          ("📅 *Year:* " + (data2.date || "N/A") + "\n") +
          ("🌍 *Country:* " + (data2.country || "N/A") + "\n") +
          ("⏳ *Runtime:* " + (data2.runtime || "N/A") + "\n") +
          ("⭐ *IMDB:* " + (data2.imdbRate || "N/A") + "/10\n\n") +
          "📥 *Available Qualities:*\n";
        if (data2.dl_links?.length) {
          data2.dl_links.forEach((entry, entry2) => {
            text2 +=
              entry2 +
              1 +
              ". " +
              (entry.quality || "Unknown") +
              " — " +
              (entry.size || "N/A") +
              "\n";
          });
          text2 += "\n📌 *Download:* .dlmovie <number>";
        } else {
          text2 += "No download links available";
        }
        text2 += "\n\n> " + config.footer;
        if (data2.image) {
          const options4 = {
            url: data2.image,
          };
          const options5 = {
            image: options4,
            caption: text2,
          };
          const sendOptions3 = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, options5, sendOptions3);
        } else {
          const content2 = {
            text: text2,
          };
          const sendOptions3 = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, content2, sendOptions3);
        }
        const content2 = {
          text: "✅",
          key: msg.key,
        };
        const options4 = {
          react: content2,
        };
        await sock.sendMessage(chatId, options4);
      } catch (err) {
        const content2 = {
          text: "❌ *Failed to fetch details:* " + err.message,
        };
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content2, sendOptions2);
      }
    },
  },
  {
    command: "dlmovie",
    aliases: ["downloadmovie", "getmovie"],
    category: "download",
    description: "Download a selected movie quality",
    usage: ".dlmovie <quality number>",
    async handler(sock, msg, args, extra) {
      const chatId = extra.chatId || msg.key.remoteJid;
      const remoteJid = extra.senderId || msg.key.participant || msg.key.remoteJid;
      const selectedMovie = options[remoteJid];
      const sendOptions = {
        quoted: msg,
      };
      if (!selectedMovie?.selectedMovie) {
        return sock.sendMessage(
          chatId,
          {
            text: "❌ *No movie selected. Use .selectmovie first*",
          },
          sendOptions,
        );
      }
      const value = parseInt(args[0]) - 1;
      const links = selectedMovie.selectedMovie.links;
      if (isNaN(value) || value < 0 || value >= links.length) {
        const content = {
          text: "❌ *Invalid number. Choose 1–" + links.length + "*",
        };
        const sendOptions2 = {
          quoted: msg,
        };
        return sock.sendMessage(chatId, content, sendOptions2);
      }
      const value2 = links[value];
      const content = {
        text: "📥",
        key: msg.key,
      };
      const options2 = {
        react: content,
      };
      await sock.sendMessage(chatId, options2);
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "📥 *" +
            selectedMovie.selectedMovie.title +
            "*\n\n" +
            ("🎬 *Quality:* " + (value2.quality || "Unknown") + "\n") +
            ("📦 *Size:* " + (value2.size || "N/A") + "\n") +
            ("🔗 *Link:* " +
              (value2.link || value2.url || "No link available") +
              "\n\n> " +
              config.footer),
        },
        sendOptions2,
      );
      const content2 = {
        text: "✅",
        key: msg.key,
      };
      const options3 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options3);
    },
  },
];
