// Powered by Mr Frank
const axios = require("axios");
const config = require("../config.js");
const text = "https://api.princetechn.com/api/search/npmsearch";
const apiKey = "prince";
const footer = config.footer;
const callback = (delay) => new Promise((resolve) => setTimeout(resolve, delay));
const callback2 = async (arg, arg2 = 3) => {
  for (let count = 0; count < arg2; count++) {
    try {
      const options = {
        apikey: apiKey,
        packagename: arg,
      };
      const options2 = {
        params: options,
        timeout: 30000,
      };
      const { data } = await axios.get(text, options2);
      if (data?.success && data?.result) {
        return data.result;
      }
      throw new Error("Package not found");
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
const callback3 = (arg) => {
  if (!arg || arg.length === 0) {
    return "None";
  }
  return arg.map((senderId) => "#" + senderId.replace(/\s+/g, "")).join(" ");
};
const callback4 = (arg) => {
  if (!arg || Object.keys(arg).length === 0) {
    return "No dependencies";
  }
  const joined = Object.entries(arg)
    .map(([key, value]) => "• " + key + ": " + value)
    .join("\n");
  if (joined.length > 500) {
    return joined.substring(0, 500) + "...";
  }
  return joined;
};
const callback5 = (replace) => {
  if (!replace || replace === "N/A") {
    return "No readme available";
  }
  const replaced = replace.replace(/<[^>]*>/g, "");
  if (replaced.length > 500) {
    return replaced.substring(0, 500) + "...\n\n_(Full readme on npm)_";
  }
  return replaced;
};
module.exports = {
  command: "npm",
  aliases: ["npmsearch", "npmpackage", "node-package"],
  category: "search",
  description: "Search for NPM packages",
  usage: ".npm <package-name>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const lower = args.join(" ").trim().toLowerCase();
    if (!lower) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "📦 *NPM Package Search*\n\nUsage: .npm <package-name>\n\nExamples:\n.npm gifted-dls\n.npm axios\n.npm express",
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
      const callback2Result = await callback2(lower);
      const value =
        "📦 *NPM Package: " +
        callback2Result.name +
        "*\n\n" +
        ("📝 *Description:*\n" + callback2Result.description + "\n\n") +
        ("🔢 *Version:* v" + callback2Result.version + "\n") +
        ("👤 *Owner:* " + callback2Result.owner + "\n") +
        ("📅 *Published:* " + callback2Result.publishedDate + "\n") +
        ("📅 *Created:* " + callback2Result.createdDate + "\n") +
        ("📜 *License:* " + callback2Result.license + "\n\n") +
        ("🏷️ *Keywords:*\n" + callback3(callback2Result.keywords) + "\n\n") +
        ("📦 *Dependencies (" +
          callback2Result.dependencyCount +
          "):*\n" +
          callback4(callback2Result.dependencies) +
          "\n\n") +
        ("📖 *Readme Preview:*\n" + callback5(callback2Result.readme) + "\n\n") +
        "🔗 *Links:*\n" +
        ("• Package: " + callback2Result.packageLink + "\n") +
        ("• Download: " + callback2Result.downloadLink + "\n") +
        ("" +
          (callback2Result.homepage !== "N/A"
            ? "• Homepage: " + callback2Result.homepage + "\n"
            : "")) +
        ((callback2Result.repository !== "N/A"
          ? "• Repository: " + callback2Result.repository + "\n"
          : "") +
          "\n") +
        ("> " + footer);
      const content2 = {
        text: value,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content2, sendOptions);
      const content3 = {
        text: "✅",
        key: msg.key,
      };
      const options2 = {
        react: content3,
      };
      await sock.sendMessage(chatId, options2);
    } catch (err) {
      console.error("NPM plugin error:", err.message);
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
        : err.message === "Package not found"
          ? 'Package "' + lower + '" not found on NPM. Check the name and try again.'
          : "Failed to fetch package information. Please try again.";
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
