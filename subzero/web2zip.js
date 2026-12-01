// Powered by Mr Frank
const axios = require("axios");
const config = require("../config.js");
const footer = config.footer;
const text = "https://i.postimg.cc/XNTmcqZ3/subzero-menu.png";
const text2 = "gifted";
module.exports = {
  command: "web2zip",
  aliases: ["site2zip", "webarchive", "archive", "websitezip"],
  category: "tools",
  description: "Convert website to downloadable ZIP archive",
  usage: ".web2zip <url>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const match = args[0]?.trim();
    if (!match) {
      const content = {
        text:
          "╭━━━〔 *🗂️ WEB TO ZIP* 〕━━━┈\n┃\n┃ 📦 *Convert website to ZIP archive*\n┃\n┣━━━〔 *📋 USAGE* 〕━━━┈\n┃\n┃ • .web2zip <url>\n┃\n┣━━━〔 *✨ EXAMPLES* 〕━━━┈\n┃\n┃ • .web2zip https://google.com\n┃ • .web2zip https://example.com\n┃\n┣━━━〔 *ℹ️ INFO* 〕━━━┈\n┃\n┃ Downloads the entire website as a ZIP\n┃ archive containing HTML, CSS, JS, images\n┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━┈\n> " +
          footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(chatId, content, sendOptions);
    }
    if (!match.match(/^https?:\/\//)) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "❌ *Invalid URL*\n\nPlease include http:// or https://\nExample: .web2zip https://google.com",
        },
        sendOptions,
      );
    }
    const content = {
      text: "🗂️",
      key: msg.key,
    };
    const options = {
      react: content,
    };
    await sock.sendMessage(chatId, options);
    try {
      const sendOptions = {
        quoted: msg,
      };
      const sentMessage = await sock.sendMessage(
        chatId,
        {
          text:
            "🗂️ *Web to ZIP*\n\n" +
            ("🔗 *URL:* " + match + "\n\n") +
            "⏳ Fetching website data... Please wait.",
        },
        sendOptions,
      );
      const value =
        "https://api.giftedtech.web.id/api/tools/web2zip?apikey=" +
        text2 +
        "&url=" +
        encodeURIComponent(match);
      const cached = await axios.get(value, {
        timeout: 30000,
      });
      if (!cached.data?.success || !cached.data?.result?.download_url) {
        const options2 = {
          delete: sentMessage.key,
        };
        await sock.sendMessage(chatId, options2);
        const sendOptions2 = {
          quoted: msg,
        };
        return sock.sendMessage(
          chatId,
          {
            text: "❌ *Failed to archive website*\n\nThe site may be too large, restricted, or inaccessible.\n\n> ${BOT_FOOTER}",
          },
          sendOptions2,
        );
      }
      const { siteUrl, copiedFilesAmount, download_url } = cached.data.result;
      await sock.sendMessage(chatId, {
        text:
          "🗂️ *Web to ZIP*\n\n" +
          ("🌐 *Site:* " + siteUrl + "\n") +
          ("📂 *Files:* " + copiedFilesAmount + " files found\n\n") +
          "⏳ Downloading archive... (this may take a moment)",
        edit: sentMessage.key,
      });
      const cached2 = await axios.get(download_url, {
        responseType: "arraybuffer",
        timeout: 120000,
        maxContentLength: 104857600,
      });
      if (!cached2.data) {
        throw new Error("No data received");
      }
      const fromResult = Buffer.from(cached2.data);
      const formatted = (fromResult.length / 1048576).toFixed(2);
      const now = Date.now();
      const replaced = siteUrl.replace(/^https?:\/\//, "").replace(/[^a-zA-Z0-9]/g, "_");
      const text3 = replaced + "_" + now + ".zip";
      const options2 = {
        delete: sentMessage.key,
      };
      await sock.sendMessage(chatId, options2);
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          document: fromResult,
          fileName: text3,
          mimetype: "application/zip",
          caption:
            "╭━━━〔 *🗂️ ARCHIVE COMPLETE* 〕━━━┈\n┃\n┃ ✅ *Website archived successfully!*\n┃\n┣━━━〔 *📊 STATISTICS* 〕━━━┈\n┃\n┃ 🌐 *URL:* " +
            siteUrl +
            "\n┃ 📂 *Files:* " +
            copiedFilesAmount +
            "\n┃ 📦 *Size:* " +
            formatted +
            " MB\n┃ 📁 *File:* " +
            text3 +
            "\n┃\n┣━━━〔 *✨ DETAILS* 〕━━━┈\n┃\n┃ • Contains HTML, CSS, JavaScript\n┃ • Images and assets included\n┃ • Ready to host locally\n┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━┈\n> " +
            footer,
          contextInfo: {
            externalAdReply: {
              title: "🗂️ WEB TO ZIP",
              body: siteUrl.substring(0, 50),
              thumbnailUrl: text,
              mediaType: 1,
              sourceUrl: siteUrl,
              renderLargerThumbnail: false,
              showAdAttribution: false,
            },
          },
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
    } catch (err) {
      console.error("Web2Zip error:", err);
      const content2 = {
        text: "❌",
        key: msg.key,
      };
      const options2 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options2);
      let message = err.message;
      if (err.code === "ECONNABORTED") {
        message = "Request timeout. The website may be too large.";
      } else if (err.response?.status === 404) {
        message = "Website not found.";
      } else if (err.response?.status === 403) {
        message = "Access forbidden.";
      } else if (err.message.includes("maxContentLength")) {
        message = "Archive too large (max 100MB).";
      }
      const content3 = {
        text: "❌ *Error*\n\n" + message + "\n\n> " + footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content3, sendOptions);
    }
  },
};
