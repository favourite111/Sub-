// Powered by Mr Frank
import axios from "axios";
import yt_search from "yt-search";
import config from "../config.js";
import { isButtonMode } from "../lib/buttons.js";
import { createRequire } from "module";
const createRequireResult = createRequire(import.meta.url);
const text = "https://api.giftedtech.co.ke/api/download/ytmp4";
const text2 = "gifted";
const footer = config.footer;
const callback = (delay) => new Promise((resolve) => setTimeout(resolve, delay));
const items = ["144p", "360p", "480p", "720p", "1080p"];
const callback2 = async (arg, arg2 = "720p", arg3 = 3) => {
  for (let count = 0; count < arg3; count++) {
    try {
      const options = {
        apikey: text2,
        url: arg,
        quality: arg2,
      };
      const options2 = {
        params: options,
        timeout: 90000,
      };
      const { data } = await axios.get(text, options2);
      if (data?.success && data?.result?.download_url) {
        return data.result;
      }
      throw new Error("No download URL");
    } catch (err) {
      if (count === arg3 - 1) {
        throw err;
      }
      await callback(5000);
    }
  }
  throw new Error("All download attempts failed");
};
function parseHelper(message) {
  try {
    const paramsJson =
      message.message?.interactiveResponseMessage?.nativeFlowResponseMessage?.paramsJson;
    if (paramsJson) {
      return JSON.parse(paramsJson)?.id || null;
    }
  } catch {}
  return null;
}
export default {
  command: "video",
  aliases: ["ytvideo", "mp4", "ytmp4"],
  category: "download",
  description: "Download YouTube video (MP4) with quality selection",
  usage: ".video <song name | youtube link>",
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
          text: "🎬 *YouTube Video Downloader*\n\nUsage: .video <query/url>",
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
      let value;
      let value2;
      if (trimmed.includes("youtube.com") || trimmed.includes("youtu.be")) {
        value = trimmed;
        const value3 = trimmed.match(
          /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/i,
        )?.[1];
        if (value3) {
          const options2 = {
            videoId: value3,
          };
          const videos = await yt_search(options2);
          value2 = "videos" in videos && Array.isArray(videos.videos) ? videos.videos[0] : videos;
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
        value2 = filtered[0] || videos[0];
        value = value2.url;
      }
      const callback2Result = await callback2(value, "720p");
      const isButtonMode2 = await isButtonMode();
      const text3 =
        value2?.thumbnail ||
        "https://i.ytimg.com/vi/" + callback2Result.youtube_id + "/hqdefault.jpg";
      const joined = items.map((item, item2) => item2 + 1 + ". " + item).join("\n");
      const caption =
        "🎬 *" +
        (callback2Result.title || value2?.title || "Unknown Title") +
        "*\n\n" +
        ("⏱️ *Duration:* " + (value2?.timestamp || "N/A") + "\n") +
        ("🎚️ *Default Quality:* " + (callback2Result.quality || "720p") + "\n") +
        ("👤 *Channel:* " + (value2?.author?.name || "Unknown") + "\n") +
        ("👀 *Views:* " + (value2?.views ? value2.views.toLocaleString() : "N/A") + "\n") +
        ("📅 *Uploaded:* " + (value2?.ago || "N/A") + "\n\n") +
        ("*Available Qualities:*\n" + joined + "\n\n") +
        (isButtonMode2
          ? "> " + footer
          : "📌 Reply with *1-" + items.length + "* to select quality\n\n> " + footer);
      let key;
      if (isButtonMode2) {
        try {
          const createRequireResultResult = createRequireResult("gifted-btns");
          const options2 = {
            url: text3,
          };
          key = await createRequireResultResult.sendInteractiveMessage(sock, chatId, {
            image: options2,
            text: caption,
            footer,
            interactiveButtons: [
              {
                name: "single_select",
                buttonParamsJson: JSON.stringify({
                  title: "🎚️ Select Quality",
                  sections: [
                    {
                      title: "Video Quality",
                      rows: items.map((item, item2) => ({
                        id: String(item2 + 1),
                        title: item,
                        description: "Download in " + item,
                      })),
                    },
                  ],
                }),
              },
              {
                name: "cta_url",
                buttonParamsJson: JSON.stringify({
                  display_text: "📢 Channel",
                  url: config.channelLink,
                }),
              },
            ],
          });
        } catch {
          const options2 = {
            url: text3,
          };
          const options3 = {
            image: options2,
            caption,
          };
          const sendOptions = {
            quoted: msg,
          };
          key = await sock.sendMessage(chatId, options3, sendOptions);
        }
      } else {
        const options2 = {
          url: text3,
        };
        const options3 = {
          image: options2,
          caption,
        };
        const sendOptions = {
          quoted: msg,
        };
        key = await sock.sendMessage(chatId, options3, sendOptions);
      }
      const callback3 = async (messages) => {
        try {
          const quoted = messages?.messages[0];
          if (!quoted?.message) {
            return;
          }
          const trimmed2 = (
            quoted.message.extendedTextMessage?.text ||
            quoted.message.conversation ||
            ""
          ).trim();
          const value3 = parseHelper(quoted);
          const stanzaId = quoted.message.extendedTextMessage?.contextInfo?.stanzaId;
          const value4 = stanzaId === key?.key?.id;
          const number = parseInt(value3 || (value4 ? trimmed2 : ""));
          if (isNaN(number) || number < 1 || number > items.length) {
            return;
          }
          if (!value4 && !value3) {
            return;
          }
          sock.ev.off("messages.upsert", callback3);
          const content2 = {
            text: "⏳",
            key: quoted.key,
          };
          const options2 = {
            react: content2,
          };
          await sock.sendMessage(chatId, options2);
          const value5 = items[number - 1];
          const content3 = {
            text: "🎬 *Fetching " + value5 + " video...*\nPlease wait...",
          };
          const sendOptions = {
            quoted,
          };
          const sentMessage = await sock.sendMessage(chatId, content3, sendOptions);
          const callback2Result2 = await callback2(value, value5);
          const options3 = {
            delete: sentMessage.key,
          };
          await sock.sendMessage(chatId, options3);
          const cached = await axios.get(callback2Result2.download_url, {
            responseType: "arraybuffer",
            headers: {
              "User-Agent": "Mozilla/5.0",
            },
            timeout: 300000,
            maxContentLength: 524288000,
          });
          const fromResult = Buffer.from(cached.data);
          const formatted = (fromResult.length / 1048576).toFixed(2);
          const text4 =
            (callback2Result2.title || "video").replace(/[<>:"/\\|?*]+/g, "").substring(0, 50) +
            "_" +
            value5 +
            ".mp4";
          const options4 = {
            video: fromResult,
            caption:
              "🎬 *" +
              callback2Result2.title +
              "*\n🎚️ *Quality:* " +
              callback2Result2.quality +
              "\n📦 *Size:* " +
              formatted +
              " MB\n\n> " +
              footer,
            mimetype: "video/mp4",
            fileName: text4,
          };
          const sendOptions2 = {
            quoted,
          };
          await sock.sendMessage(chatId, options4, sendOptions2);
          const content4 = {
            text: "✅",
            key: quoted.key,
          };
          const options5 = {
            react: content4,
          };
          await sock.sendMessage(chatId, options5);
        } catch (err) {
          console.error("Video handler error:", err);
          const content2 = {
            text: "❌",
            key: messageData.key,
          };
          const options2 = {
            react: content2,
          };
          await sock.sendMessage(chatId, options2);
          const content3 = {
            text: "❌ Download failed: " + err.message,
          };
          const sendOptions = {
            quoted: messageData,
          };
          await sock.sendMessage(chatId, content3, sendOptions);
        }
      };
      sock.ev.on("messages.upsert", callback3);
      setTimeout(() => sock.ev.off("messages.upsert", callback3), 180000);
    } catch (err) {
      console.error("Video plugin error:", err.message);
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
