// Powered by Mr Frank
const axios = require("axios");
const config = require("../config.js");
const text = "https://api.princetechn.com/api/search/wallpaper";
const apiKey = "prince";
const footer = config.footer;
const callback = (delay) => new Promise((resolve) => setTimeout(resolve, delay));
const callback2 = async (arg, arg2 = 3) => {
  for (let count = 0; count < arg2; count++) {
    try {
      const options = {
        apikey: apiKey,
        query: arg,
      };
      const options2 = {
        params: options,
        timeout: 30000,
      };
      const { data } = await axios.get(text, options2);
      if (data?.success && data?.results?.length) {
        return data.results;
      }
      throw new Error("No wallpapers found");
    } catch (err) {
      if (count === arg2 - 1) {
        throw err;
      }
      console.log("Attempt " + (count + 1) + " failed, retrying in 3s...");
      await callback(3000);
    }
  }
  throw new Error("All attempts failed");
};
const callback3 = (args) => {
  return args[0];
};
const callback4 = (match) => {
  const matchResult = match.match(/_w(\d+)\./);
  if (matchResult) {
    const value = matchResult[1];
    if (value === "635") {
      return "HD";
    }
    if (value === "330") {
      return "Medium";
    }
    if (value === "297") {
      return "Small";
    }
  }
  return "Unknown";
};
module.exports = {
  command: "wallpaper",
  aliases: ["wall", "wp", "hdwallpaper"],
  category: "search",
  description: "Search for HD wallpapers",
  usage: ".wallpaper <search query>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "🖼️ *HD Wallpaper Search*\n\nUsage: .wallpaper <search query>\n\nExamples:\n.wallpaper Sunset Scenes\n.wallpaper Mountains\n.wallpaper CyberpunkUsage: .wallpaper <search query>\n\n.wallpaper Sunset Scenes\n",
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
      const callback2Result = await callback2(trimmed);
      const sliceResult = callback2Result.slice(0, 15);
      const length = callback2Result.length;
      const options2 = {};
      sliceResult.forEach((entry) => {
        options2[entry.type] = (options2[entry.type] || 0) + 1;
      });
      let value =
        "🖼️ *Wallpaper Search Results*\n\n" +
        ("📝 *Query:* " + trimmed + "\n") +
        ("📊 *Found:* " + length + " wallpapers\n") +
        ("📌 *Categories Found:* " + Object.keys(options2).join(", ") + "\n\n");
      sliceResult.forEach((entry, entry2) => {
        const joined = entry.image.map((item) => callback4(item)).join("/");
        value += "*" + (entry2 + 1) + ".* [" + entry.type + "] - " + joined + "\n";
      });
      value += "\n📌 Reply with *1-" + sliceResult.length + "* to get the wallpaper\n\n";
      value += "> " + footer;
      const now = Date.now() + "-" + Math.random().toString(36).substr(2, 9);
      const content2 = {
        text: value,
      };
      const sendOptions = {
        quoted: msg,
      };
      const sentMessage = await sock.sendMessage(chatId, content2, sendOptions);
      const callback5 = async (messages) => {
        try {
          const quoted = messages?.messages[0];
          if (!quoted?.message) {
            return;
          }
          const text3 =
            quoted.message.extendedTextMessage?.text || quoted.message.conversation || "";
          const value3 =
            quoted.message.extendedTextMessage?.contextInfo?.stanzaId === sentMessage.key.id;
          const number = parseInt(text3.trim());
          const flag = !isNaN(number) && number >= 1 && number <= sliceResult.length;
          if (value3 && flag) {
            sock.ev.off("messages.upsert", callback5);
            const content3 = {
              text: "⏳",
              key: quoted.key,
            };
            const options3 = {
              react: content3,
            };
            await sock.sendMessage(chatId, options3);
            try {
              const value4 = sliceResult[number - 1];
              const callback3Result = callback3(value4.image);
              const cached = await axios.get(callback3Result, {
                responseType: "arraybuffer",
                headers: {
                  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                },
                timeout: 30000,
                maxContentLength: 15728640,
              });
              const fromResult = Buffer.from(cached.data);
              const caption =
                "🖼️ *Wallpaper*\n\n" +
                ("🏷️ *Category:* " + value4.type + "\n") +
                "📏 *Resolution:* HD\n" +
                ("🔍 *Search:* " + trimmed + "\n\n") +
                ("> " + footer);
              const options4 = {
                image: fromResult,
                caption,
              };
              const sendOptions2 = {
                quoted,
              };
              await sock.sendMessage(chatId, options4, sendOptions2);
              if (value4.image.length > 1) {
                const joined = value4.image
                  .slice(1)
                  .map((item) => {
                    const callback4Result = callback4(item);
                    return "• " + callback4Result + ": " + item;
                  })
                  .join("\n");
                const content4 = {
                  text: "📏 *Other resolutions available:*\n" + joined + "\n\n> " + footer,
                };
                const sendOptions3 = {
                  quoted,
                };
                await sock.sendMessage(chatId, content4, sendOptions3);
              }
              const content4 = {
                text: "✅",
                key: quoted.key,
              };
              const options5 = {
                react: content4,
              };
              await sock.sendMessage(chatId, options5);
            } catch (err) {
              console.error("Wallpaper download error:", err);
              const content4 = {
                text: "❌",
                key: quoted.key,
              };
              const options4 = {
                react: content4,
              };
              await sock.sendMessage(chatId, options4);
              const content5 = {
                text:
                  "❌ Error downloading wallpaper: " +
                  (err.message || "Unknown error") +
                  "\n\n> " +
                  footer,
              };
              const sendOptions2 = {
                quoted,
              };
              await sock.sendMessage(chatId, content5, sendOptions2);
            }
          }
        } catch (err) {
          console.error("Numbered handler error:", err);
        }
      };
      sock.ev.on("messages.upsert", callback5);
      setTimeout(() => {
        sock.ev.off("messages.upsert", callback5);
      }, 120000);
    } catch (err) {
      console.error("Wallpaper plugin error:", err.message);
      const content = {
        text: "❌",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const value = err.message.includes("timedout")
        ? "Request timeout. Please try again."
        : err.message === "No wallpapers found"
          ? 'No wallpapers found for "' + trimmed + '". Try a different search term.'
          : "Failed to search wallpapers. Please try again.";
      const content2 = {
        text: "❌ " + value + "\n\n> " + footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content2, sendOptions);
    }
  },
};
