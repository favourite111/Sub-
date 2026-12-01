// Powered by Mr Frank
const axios = require("axios");
const config = require("../config.js");
const text = "https://api.princetechn.com/api/search/lyricsv2";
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
      if (data?.success && data?.result?.lyrics) {
        return data.result;
      }
      throw new Error("Lyrics not found");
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
const callback3 = (replace) => {
  return replace.replace(/[‣]/g, "").trim();
};
const callback4 = (replace, arg, arg2) => {
  const trimmed = replace
    .replace(/\\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  const text3 = "🎤 *" + arg + "* - _" + callback3(arg2) + "_\n\n";
  const text4 = "\n\n> " + footer;
  const value = 4096 - text4.length;
  const length = text3 + trimmed + text4;
  if (length.length <= value) {
    return [length];
  }
  const items = [];
  let trimmed2 = trimmed;
  while (trimmed2.length > 0) {
    let substringResult = trimmed2.substring(0, value - text3.length);
    const lastIndexOfResult = substringResult.lastIndexOf("\n");
    if (lastIndexOfResult > value * 0.8) {
      substringResult = substringResult.substring(0, lastIndexOfResult);
    }
    if (items.length === 0) {
      items.push(text3 + substringResult + text4);
    } else {
      items.push(substringResult + text4);
    }
    trimmed2 = trimmed2.substring(substringResult.length).trim();
  }
  return items;
};
module.exports = {
  command: "lyrics2",
  aliases: ["lyrics", "songlyrics", "ly"],
  category: "search",
  description: "Search song lyrics",
  usage: ".lyrics <song name> [artist]",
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
          text: "🎤 *Lyrics Finder v2*\n\nUsage: .lyrics <song name> [artist]\n\nExamples:\n.lyrics Faded Alan Walker\n.lyrics Bohemian Rhapsody\n.lyrics Shape of You Ed Sheeran.lyrics Shape of You Ed Sheeran",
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
      const callback4Result = callback4(
        callback2Result.lyrics,
        callback2Result.title,
        callback2Result.artist,
      );
      const content2 = {
        text: callback4Result[0],
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content2, sendOptions);
      for (let count = 1; count < callback4Result.length; count++) {
        const content3 = {
          text: callback4Result[count],
        };
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content3, sendOptions2);
        await callback(500);
      }
      const content3 = {
        text: "✅",
        key: msg.key,
      };
      const options2 = {
        react: content3,
      };
      await sock.sendMessage(chatId, options2);
    } catch (err) {
      console.error("Lyrics plugin error:", err.message);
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
        : err.message === "Lyrics not found"
          ? "Lyrics not found. Try with a different search query."
          : "Failed to fetch lyrics. Please try again.";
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
