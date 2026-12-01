// Powered by Mr Frank
const { igdl } = require("ruhend-scraper");
const config = require("../config.js");
const { sendButtons } = require("../utils/buttons.js");
const seen = new Set();
function listHelper(filter = []) {
  const set2 = new Set();
  return filter.filter((item) => {
    if (!item?.url || set2.has(item.url)) {
      return false;
    }
    set2.add(item.url);
    return true;
  });
}
module.exports = {
  command: "instagram",
  aliases: ["ig", "igdl", "insta"],
  category: "download",
  description: "Download Instagram posts, reels & videos",
  usage: ".ig <instagram link>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const text =
      args.join(" ") || msg.message?.conversation || msg.message?.extendedTextMessage?.text;
    try {
      if (seen.has(msg.key.id)) {
        return;
      }
      seen.add(msg.key.id);
      setTimeout(() => seen.delete(msg.key.id), 300000);
      if (!text) {
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(
          chatId,
          {
            text: "📸 *Instagram Downloader*\n\nUsage:\n.ig <post | reel | video link>",
          },
          sendOptions,
        );
      }
      const test = /https?:\/\/(www\.)?(instagram\.com|instagr\.am)\/(p|reel|tv)\//i;
      if (!test.test(text)) {
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(
          chatId,
          {
            text: "❌ Invalid Instagram link.\nPlease send a valid post, reel, or video URL.",
          },
          sendOptions,
        );
      }
      const content = {
        text: "⏳",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const igdlResult = await igdl(text);
      if (!igdlResult?.data?.length) {
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(
          chatId,
          {
            text: "❌ No media found.\nThe post may be private or unavailable.",
          },
          sendOptions,
        );
      }
      const sliceResult = listHelper(igdlResult.data).slice(0, 20);
      if (!sliceResult.length) {
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(
          chatId,
          {
            text: "❌ No downloadable media found.",
          },
          sendOptions,
        );
      }
      await sendButtons(
        sock,
        chatId,
        {
          text:
            "📸 *Instagram Downloader*\n\n" +
            ("> Found *" +
              sliceResult.length +
              "* media item" +
              (sliceResult.length > 1 ? "s" : "") +
              "\n") +
            "> Sending now...",
          footer: config.footer,
          buttons: [
            {
              name: "cta_url",
              text: "📢 Our Channel",
              url: config.channelLink,
            },
            {
              name: "cta_url",
              text: "🔗 Open Post",
              url: text,
            },
          ],
        },
        msg,
      );
      for (let count = 0; count < sliceResult.length; count++) {
        const value = sliceResult[count];
        const url = value.url;
        const includes =
          value.type === "video" ||
          /\.(mp4|mov|webm|mkv)$/i.test(url) ||
          text.includes("/reel/") ||
          text.includes("/tv/");
        if (includes) {
          const options2 = {
            url,
          };
          const options3 = {
            video: options2,
            mimetype: "video/mp4",
            caption: "📥 *" + config.footer + "*",
          };
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, options3, sendOptions);
        } else {
          const options2 = {
            url,
          };
          const options3 = {
            image: options2,
            caption: "📥 *" + config.footer + "*",
          };
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, options3, sendOptions);
        }
        if (count < sliceResult.length - 1) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      }
      const content2 = {
        text: "✅",
        key: msg.key,
      };
      const options2 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options2);
    } catch (err) {
      console.error("Instagram plugin error:", err);
      const content = {
        text: "❌",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to download Instagram media. Please try again later.",
        },
        sendOptions,
      );
    }
  },
};
