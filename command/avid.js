// Powered by Mr Frank
const { zeemoMp4 } = require("../utils/youtube-dl.js");
const axios = require("axios");
const yt_search = require("yt-search");
const config = require("../config.js");
const footer = config.footer;
const text = "https://i.postimg.cc/XNTmcqZ3/subzero-menu.png";
const items = ["144", "240", "360", "480", "720", "1080"];
const createResult = axios.create({
  timeout: 120000,
  maxContentLength: 524288000,
  headers: {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
    Accept:
      "video/webm,video/ogg,video/mp4,video/*;q=0.9,application/ogg;q=0.7,audio/*;q=0.6,*/*;q=0.5",
    "Accept-Language": "en-US,en;q=0.9",
    "Accept-Encoding": "gzip, deflate, br",
    Range: "bytes=0-",
    Referer: "https://www.youtube.com/",
    Origin: "https://www.youtube.com",
    "Sec-Fetch-Dest": "video",
    "Sec-Fetch-Mode": "no-cors",
    "Sec-Fetch-Site": "cross-site",
  },
});
module.exports = {
  command: "avid",
  aliases: ["ytvideo", "video", "mp4", "ytmp4"],
  category: "download",
  description: "Download YouTube videos as MP4 with quality selection",
  usage: ".avid <song name | youtube link>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const content = {
        text:
          "╭━━━〔 *🎬 YOUTUBE VIDEO DOWNLOADER* 〕━━━┈\n┃\n┃ 📹 *Download YouTube videos as MP4*\n┃\n┣━━━〔 *📋 USAGE* 〕━━━┈\n┃\n┃ • .avid <song name or URL>\n┃\n┣━━━〔 *✨ EXAMPLES* 〕━━━┈\n┃\n┃ • .avid https://youtu.be/dQw4w9WgXcQ\n┃ • .avid Rick Astley Never Gonna Give You Up\n┃\n┣━━━〔 *🎚️ QUALITIES* 〕━━━┈\n┃\n┃ 144p | 240p | 360p | 480p | 720p | 1080p\n┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━┈\n> " +
          footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(chatId, content, sendOptions);
    }
    try {
      const content = {
        text: "🎬",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      let value;
      let value2;
      if (trimmed.includes("youtube.com") || trimmed.includes("youtu.be")) {
        value = trimmed;
        const value3 = trimmed.match(
          /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i,
        )?.[1];
        if (value3) {
          const options2 = {
            videoId: value3,
          };
          const videos = await yt_search(options2);
          if (videos) {
            if ("videos" in videos && Array.isArray(videos.videos)) {
              value2 = videos.videos[0];
            } else {
              value2 = videos;
            }
          }
        }
      } else {
        const { videos } = await yt_search(trimmed);
        if (!videos?.length) {
          const content2 = {
            text: "❌",
            key: msg.key,
          };
          const options2 = {
            react: content2,
          };
          await sock.sendMessage(chatId, options2);
          const sendOptions = {
            quoted: msg,
          };
          return sock.sendMessage(
            chatId,
            {
              text: "❌ No results found.",
            },
            sendOptions,
          );
        }
        const filtered = videos.filter((item) => !item.live);
        if (!filtered.length) {
          const content2 = {
            text: "❌",
            key: msg.key,
          };
          const options2 = {
            react: content2,
          };
          await sock.sendMessage(chatId, options2);
          const sendOptions = {
            quoted: msg,
          };
          return sock.sendMessage(
            chatId,
            {
              text: "❌ Only live streams found. Try a different search.",
            },
            sendOptions,
          );
        }
        value2 = filtered[0];
        value = value2.url;
      }
      const content2 = {
        text:
          "🎬 *Processing video...*\n\n📹 Title: " +
          (value2?.title || "Fetching...") +
          "\n⏱️ Duration: " +
          (value2?.timestamp || "...") +
          "\n\n⏳ Fetching download links...",
      };
      const sendOptions = {
        quoted: msg,
      };
      const sentMessage = await sock.sendMessage(chatId, content2, sendOptions);
      const zeemoMp4Result = await zeemoMp4(value, "720");
      const mapped = zeemoMp4Result.availableQualities || items.map((item) => item + "p");
      const joined = mapped
        .map((senderId, item2) => {
          const replaced = senderId.replace("p", "");
          const value3 = replaced === "720";
          return item2 + 1 + ". " + senderId + " " + (value3 ? "(default)" : "");
        })
        .join("\n");
      const options2 = {
        delete: sentMessage.key,
      };
      await sock.sendMessage(chatId, options2);
      const caption =
        "🎬 *" +
        (zeemoMp4Result.title || value2?.title || "Unknown Title") +
        "*\n\n" +
        ("⏱️ *Duration:* " + (zeemoMp4Result.duration || value2?.timestamp || "N/A") + "\n") +
        ("👤 *Channel:* " + (value2?.author?.name || "Unknown") + "\n") +
        ("👀 *Views:* " + (value2?.views ? value2.views.toLocaleString() : "N/A") + "\n") +
        ("📅 *Uploaded:* " + (value2?.ago || "N/A") + "\n\n") +
        ("*Available Qualities:*\n" + joined + "\n\n") +
        ("📌 Reply with *1-" + mapped.length + "* to select quality\n\n") +
        ("> " + footer);
      const options3 = {
        url: value2?.thumbnail || zeemoMp4Result.thumbnail || text,
      };
      const options4 = {
        image: options3,
        caption,
      };
      const sendOptions2 = {
        quoted: msg,
      };
      const sentMessage2 = await sock.sendMessage(chatId, options4, sendOptions2);
      const callback = async (messages) => {
        try {
          const quoted = messages?.messages[0];
          if (!quoted?.message) {
            return;
          }
          const text2 =
            quoted.message.extendedTextMessage?.text || quoted.message.conversation || "";
          const value3 =
            quoted.message.extendedTextMessage?.contextInfo?.stanzaId === sentMessage2.key.id;
          const number = parseInt(text2.trim());
          const flag = !isNaN(number) && number >= 1 && number <= mapped.length;
          if (value3 && flag) {
            sock.ev.off("messages.upsert", callback);
            const content3 = {
              text: "⏳",
              key: quoted.key,
            };
            const options5 = {
              react: content3,
            };
            await sock.sendMessage(chatId, options5);
            try {
              const replace = mapped[number - 1];
              const replaced = replace.replace("p", "");
              const content4 = {
                text:
                  "🎬 *Downloading " +
                  replace +
                  " video...*\n\n📹 Title: " +
                  zeemoMp4Result.title +
                  "\n\n⏳ Please wait, this may take a few moments...",
              };
              const sendOptions3 = {
                quoted,
              };
              const sentMessage3 = await sock.sendMessage(chatId, content4, sendOptions3);
              const zeemoMp4Result2 = await zeemoMp4(value, replaced);
              if (!zeemoMp4Result2.downloadUrl) {
                throw new Error("No download URL found");
              }
              let length;
              try {
                const cached = await createResult.get(zeemoMp4Result2.downloadUrl, {
                  responseType: "arraybuffer",
                  headers: {
                    Referer: "https://zeemo.to/",
                    Origin: "https://zeemo.to",
                  },
                });
                length = Buffer.from(cached.data);
              } catch (err) {
                console.log("Direct download failed, trying with alternative headers...");
                const requestOptions = {
                  responseType: "arraybuffer",
                  headers: {},
                  timeout: 120000,
                };
                requestOptions.headers["User-Agent"] =
                  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";
                requestOptions.headers.Referer = "https://www.youtube.com/";
                requestOptions.headers.Accept = "video/mp4";
                const cached = await axios.get(zeemoMp4Result2.downloadUrl, requestOptions);
                if (!cached.data) {
                  throw new Error("Download failed");
                }
                length = Buffer.from(cached.data);
              }
              const formatted = (length.length / 1048576).toFixed(2);
              const text3 =
                (zeemoMp4Result2.title || zeemoMp4Result.title || "video")
                  .replace(/[<>:"\/\\|?*]+/g, "_")
                  .substring(0, 50) +
                "_" +
                replace +
                ".mp4";
              const options6 = {
                delete: sentMessage3.key,
              };
              await sock.sendMessage(chatId, options6);
              const sendOptions4 = {
                quoted,
              };
              await sock.sendMessage(
                chatId,
                {
                  video: length,
                  caption:
                    "╭━━━〔 *🎬 VIDEO READY* 〕━━━┈\n┃\n┃ ✅ *Download complete!*\n┃\n┣━━━〔 *📊 STATISTICS* 〕━━━┈\n┃\n┃ 📹 *Title:* " +
                    zeemoMp4Result2.title +
                    "\n┃ 🎚️ *Quality:* " +
                    zeemoMp4Result2.quality +
                    "\n┃ 📦 *Size:* " +
                    formatted +
                    " MB\n┃ ⏱️ *Duration:* " +
                    (zeemoMp4Result2.duration || "Unknown") +
                    "\n┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━┈\n> " +
                    footer,
                  mimetype: "video/mp4",
                  fileName: text3,
                  contextInfo: {
                    externalAdReply: {
                      title: "🎬 VIDEO DOWNLOAD",
                      body: zeemoMp4Result2.title.substring(0, 50),
                      thumbnailUrl: value2?.thumbnail || zeemoMp4Result2.thumbnail || text,
                      mediaType: 1,
                      sourceUrl: value,
                      renderLargerThumbnail: true,
                      showAdAttribution: false,
                    },
                  },
                },
                sendOptions4,
              );
              const content5 = {
                text: "✅",
                key: quoted.key,
              };
              const options7 = {
                react: content5,
              };
              await sock.sendMessage(chatId, options7);
            } catch (err) {
              console.error("Download error:", err);
              const content4 = {
                text: "❌",
                key: quoted.key,
              };
              const options6 = {
                react: content4,
              };
              await sock.sendMessage(chatId, options6);
              let message = err.message;
              if (err.code === "ECONNABORTED") {
                message = "Download timeout. File may be too large.";
              } else if (err.message.includes("403")) {
                message = "Access denied. The video may be age-restricted or private.";
              } else if (err.message.includes("404")) {
                message = "Video not found or expired.";
              } else if (err.message.includes("maxContentLength")) {
                message = "File too large (max 500MB).";
              }
              const content5 = {
                text:
                  "❌ Error: " +
                  message +
                  "\n\nPlease try again with a different video.\n\n> " +
                  footer,
              };
              const sendOptions3 = {
                quoted,
              };
              await sock.sendMessage(chatId, content5, sendOptions3);
            }
          }
        } catch (err) {
          console.error("Numbered handler error:", err);
        }
      };
      sock.ev.on("messages.upsert", callback);
      setTimeout(() => {
        sock.ev.off("messages.upsert", callback);
      }, 180000);
    } catch (err) {
      console.error("AVid plugin error:", err.message);
      const content = {
        text: "❌",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const content2 = {
        text: "❌ Failed: " + err.message + "\n\n> " + footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content2, sendOptions);
    }
  },
};
