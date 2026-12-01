// Powered by Mr Frank
const axios = require("axios");
const config = require("../config.js");
const text = "https://api.princetechn.com/api/download/pinterestdl";
const text2 = "prince";
const footer = config.footer;
const callback = (delay) => new Promise((resolve) => setTimeout(resolve, delay));
const callback2 = async (arg, arg2 = 3) => {
  for (let count = 0; count < arg2; count++) {
    try {
      const options = {
        apikey: text2,
        url: arg,
      };
      const options2 = {
        params: options,
        timeout: 90000,
      };
      const { data } = await axios.get(text, options2);
      if (data?.success && data?.result?.media?.length) {
        return data.result;
      }
      throw new Error("Failed to fetch Pinterest data");
    } catch (err) {
      if (count === arg2 - 1) {
        throw err;
      }
      console.log("Download attempt " + (count + 1) + " failed, retrying in 5s...");
      await callback(5000);
    }
  }
  throw new Error("All download attempts failed");
};
const callback3 = (arg) => {
  if (!arg) {
    return "Unknown size";
  }
  return arg;
};
const callback4 = (match) => {
  const matchResult = match.match(/(\d+p)\s*\(?([^)]*)\)?/i);
  if (matchResult) {
    const options = {
      quality: matchResult[1],
      size: matchResult[2] ? "(" + matchResult[2] + ")" : "",
    };
    return options;
  }
  const options = {
    quality: match,
    size: "",
  };
  return options;
};
module.exports = {
  command: "pinterest",
  aliases: ["pin", "pindl", "pinterestdl"],
  category: "download",
  description: "Download videos/images from Pinterest",
  usage: ".pinterest <pinterest url>",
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
          text: "📌 *Pinterest Downloader*\n\nUsage: .pinterest <pinterest url>\n\nExample:\n.pinterest https://pin.it/xxxxxx\n.pinterest https://pinterest.com/pin/xxxxxx",
        },
        sendOptions,
      );
    }
    if (!trimmed.includes("pinterest.com") && !trimmed.includes("pin.it")) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "❌ Please provide a valid Pinterest URL.",
        },
        sendOptions,
      );
    }
    try {
      const content = {
        text: "⏳",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const callback2Result = await callback2(trimmed);
      const filtered = callback2Result.media.filter(
        (item) => item.format === "MP4" && !item.type.includes("Thumbnail"),
      );
      const filtered2 = callback2Result.media.filter(
        (item) => item.format === "JPG" || item.type.includes("Thumbnail"),
      );
      const value = filtered2.length > 0 ? filtered2[0].download_url : null;
      const value2 = Date.now() + "-" + Math.random().toString(36).substr(2, 9);
      let value3 =
        "📌 *Pinterest " +
        (filtered.length > 0 ? "Video" : "Content") +
        "*\n\n" +
        ("📄 *Title:* " + (callback2Result.title || "Untitled") + "\n\n");
      if (filtered.length > 0) {
        value3 += "🎥 *Available Qualities:*\n";
        filtered.forEach((entry, entry2) => {
          const { quality, size } = callback4(entry.type);
          value3 += entry2 + 1 + "️⃣ *" + quality + "* " + size + "\n";
        });
        value3 += "\n📌 Reply with *1-" + filtered.length + "* to download\n\n";
      } else {
        value3 += "❌ No video streams found.\n\n";
      }
      value3 += "> " + footer;
      const content2 = {
        image: value
          ? {
              url: value,
            }
          : undefined,
        text: !value ? value3 : undefined,
        caption: value ? value3 : undefined,
      };
      const sendOptions = {
        quoted: msg,
      };
      const sentMessage = await sock.sendMessage(chatId, content2, sendOptions);
      if (filtered.length === 0) {
        const content3 = {
          text: "❌",
          key: msg.key,
        };
        const options2 = {
          react: content3,
        };
        await sock.sendMessage(chatId, options2);
        return;
      }
      const callback5 = async (messages) => {
        try {
          const quoted = messages?.messages[0];
          if (!quoted?.message) {
            return;
          }
          const text3 =
            quoted.message.extendedTextMessage?.text || quoted.message.conversation || "";
          const value4 =
            quoted.message.extendedTextMessage?.contextInfo?.stanzaId === sentMessage.key.id;
          const number = parseInt(text3.trim());
          const flag = !isNaN(number) && number >= 1 && number <= filtered.length;
          if (value4 && flag) {
            sock.ev.off("messages.upsert", callback5);
            const content3 = {
              text: "⏳",
              key: quoted.key,
            };
            const options2 = {
              react: content3,
            };
            await sock.sendMessage(chatId, options2);
            try {
              const value5 = filtered[number - 1];
              const { quality, size } = callback4(value5.type);
              const cached = await axios.get(value5.download_url, {
                responseType: "arraybuffer",
                headers: {
                  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                },
                timeout: 120000,
                maxContentLength: 52428800,
              });
              const fromResult = Buffer.from(cached.data);
              const text4 =
                callback2Result.title.replace(/[<>:"\/\\|?*]+/g, "").substring(0, 50) +
                "_" +
                quality +
                ".mp4";
              const options3 = {
                video: fromResult,
                caption:
                  "📌 *" +
                  callback2Result.title +
                  "*\n🎥 Quality: " +
                  quality +
                  " " +
                  size +
                  "\n\n> " +
                  footer,
                mimetype: "video/mp4",
                fileName: text4,
              };
              const sendOptions2 = {
                quoted,
              };
              await sock.sendMessage(chatId, options3, sendOptions2);
              const content4 = {
                text: "✅",
                key: quoted.key,
              };
              const options4 = {
                react: content4,
              };
              await sock.sendMessage(chatId, options4);
            } catch (err) {
              console.error("Download error:", err);
              const content4 = {
                text: "❌",
                key: quoted.key,
              };
              const options3 = {
                react: content4,
              };
              await sock.sendMessage(chatId, options3);
              let message = err.message;
              if (err.code === "ECONNABORTED") {
                message = "Download timeout. File may be too large.";
              } else if (err.response?.status === 403) {
                message = "Access forbidden.";
              } else if (err.response?.status === 404) {
                message = "Video not found.";
              }
              const content5 = {
                text: "❌ Error: " + message + "\n\nPlease try again.\n\n> " + footer,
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
      console.error("Pinterest plugin error:", err.message);
      const content = {
        text: "❌",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const value =
        err.response?.status === 408
          ? "Download timed out. Try again."
          : err.message.includes("timedout")
            ? "Connection timeout. Please try again."
            : err.message.includes("404")
              ? "Pinterest pin not found."
              : err.message;
      const content2 = {
        text: "❌ Failed: " + value + "\n\n> " + footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content2, sendOptions);
    }
  },
};
