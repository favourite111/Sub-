// Powered by Mr Frank
const moment_timezone = require("moment-timezone");
const fs = require("fs");
const path = require("path");
const config = require("../config.js");
const { sendButtons } = require("../utils/buttons.js");
const footer = config.footer;
const text = "https://i.postimg.cc/XNTmcqZ3/subzero-menu.png";
module.exports = {
  command: "script",
  aliases: ["repo", "sc", "github"],
  category: "info",
  description: "Get detailed information about the SubZero MD GitHub repository",
  usage: ".script",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const content = {
        text: "🔄",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const response = await fetch("https://api.github.com/repos/mrfr8nk/subzero-md");
      if (!response.ok) {
        throw new Error("Error fetching repository data");
      }
      const jsonResult = await response.json();
      const callback = (toString) => {
        if (toString >= 1000000) {
          return (toString / 1000000).toFixed(1) + "M";
        }
        if (toString >= 1000) {
          return (toString / 1000).toFixed(1) + "K";
        }
        return toString.toString();
      };
      const formatResult = moment_timezone(jsonResult.created_at)
        .tz("Africa/Nairobi")
        .format("DD MMM YYYY");
      const formatResult2 = moment_timezone(jsonResult.updated_at)
        .tz("Africa/Nairobi")
        .format("DD MMM YYYY HH:mm");
      const formatResult3 = moment_timezone(jsonResult.pushed_at)
        .tz("Africa/Nairobi")
        .format("DD MMM YYYY HH:mm");
      const fromNowResult = moment_timezone(jsonResult.created_at).fromNow();
      let text2 = "╭━━━〔 *📊 SUBZERO MD — REPO INFO* 〕━━━┈\n┃\n";
      text2 += "┃ 📦 *Repo:* " + jsonResult.name + "\n";
      text2 += "┃ 📝 *Description:* " + (jsonResult.description || "N/A") + "\n";
      text2 += "┃ 💻 *Language:* " + (jsonResult.language || "N/A") + "\n";
      text2 += "┃ 📜 *License:* " + (jsonResult.license?.name || "N/A") + "\n";
      text2 += "┃ 🌿 *Branch:* " + jsonResult.default_branch + "\n";
      text2 +=
        "┃ 🔒 *Visibility:* " +
        (jsonResult.visibility === "public" ? "🌍 Public" : "🔒 Private") +
        "\n";
      text2 += "┃\n";
      text2 += "┃ ⭐ *Stars:* " + callback(jsonResult.stargazers_count) + "\n";
      text2 += "┃ 🍴 *Forks:* " + callback(jsonResult.forks_count) + "\n";
      text2 += "┃ 👀 *Watchers:* " + callback(jsonResult.watchers_count) + "\n";
      text2 += "┃ 🐛 *Open Issues:* " + jsonResult.open_issues_count + "\n";
      text2 += "┃ 📏 *Size:* " + (jsonResult.size / 1024).toFixed(2) + " MB\n";
      text2 += "┃\n";
      text2 += "┃ 📅 *Created:* " + formatResult + " (" + fromNowResult + ")\n";
      text2 += "┃ 🔄 *Updated:* " + formatResult2 + "\n";
      text2 += "┃ 🚀 *Last Push:* " + formatResult3 + "\n";
      if (jsonResult.topics?.length) {
        text2 += "┃ 🏷️ *Topics:* " + jsonResult.topics.map((item) => "#" + item).join(", ") + "\n";
      }
      text2 += "┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━┈\n";
      const joinedPath = path.join(process.cwd(), "assets/thumb.png");
      const exists = fs.existsSync(joinedPath);
      const options2 = {
        url: text,
      };
      const value = exists ? fs.readFileSync(joinedPath) : options2;
      await sendButtons(
        sock,
        chatId,
        {
          image: value,
          text: text2,
          footer,
          buttons: [
            {
              name: "cta_url",
              text: "⭐ Star Repo",
              url: jsonResult.html_url,
            },
            {
              name: "cta_url",
              text: "🍴 Fork Repo",
              url: jsonResult.html_url + "/fork",
            },
            {
              name: "cta_url",
              text: "📢 Channel",
              url: config.channelLink,
            },
          ],
        },
        msg,
      );
      const content2 = {
        text: "✅",
        key: msg.key,
      };
      const options3 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options3);
    } catch (err) {
      console.error("Error in script command:", err);
      const content = {
        text: "❌",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const content2 = {
        text: "❌ *Error fetching repo info*\n\n" + err.message + "\n\n> " + footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content2, sendOptions);
    }
  },
};
