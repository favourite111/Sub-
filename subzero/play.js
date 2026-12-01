// Powered by Mr Frank
import axios from "axios";
import yt_search from "yt-search";
import config from "../config.js";
import { isButtonMode } from "../lib/buttons.js";
import { createRequire } from "module";
const createRequireResult = createRequire(import.meta.url);
const text = "https://api.giftedtech.co.ke/api/download/ytmp3";
const text2 = "gifted";
const footer = config.footer;
const callback = (delay) => new Promise((resolve) => setTimeout(resolve, delay));
const callback2 = async (arg, arg2 = 3) => {
  for (let count = 0; count < arg2; count++) {
    try {
      const options = {
        apikey: text2,
        url: arg,
        quality: "128kbps",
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
      if (count === arg2 - 1) {
        throw err;
      }
      console.log("Download attempt " + (count + 1) + " failed, retrying in 5s...");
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
  command: "play",
  aliases: ["mp3", "ytaudio", "ytmp3"],
  category: "music",
  description: "Download song from YouTube (MP3)",
  usage: ".play <song name | youtube link>",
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
          text: "🎵 *Usage:* .play <query/url>\n\nExample:\n.play Alan Walker Faded",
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
        const filtered = videos.filter((item) => !item.live && item.seconds < 7200);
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
              text: "❌ Only live streams found.",
            },
            sendOptions,
          );
        }
        value2 = filtered[0];
        value = value2.url;
      }
      const callback2Result = await callback2(value);
      const isButtonMode2 = await isButtonMode();
      const caption =
        "🎧 *" +
        (callback2Result.title || value2?.title || "Unknown Title") +
        "*\n\n" +
        ("⏱️ *Duration:* " + (value2?.timestamp || "N/A") + "\n") +
        ("🎚️ *Quality:* " + (callback2Result.quality || "128kbps") + "\n") +
        ("👤 *Channel:* " + (value2?.author?.name || "Unknown") + "\n") +
        ("👀 *Views:* " + (value2?.views ? value2.views.toLocaleString() : "N/A") + "\n") +
        ("📅 *Uploaded:* " + (value2?.ago || "N/A") + "\n\n") +
        (isButtonMode2
          ? "> " + footer
          : "*1.* 🎵 Send as Audio (Play)\n*2.* 📁 Send as Document (Save)\n\n📌 Reply with *1* or *2*\n\n> " +
            footer);
      let key;
      const text3 =
        value2?.thumbnail ||
        "https://i.ytimg.com/vi/" + callback2Result.youtube_id + "/hqdefault.jpg";
      if (isButtonMode2) {
        try {
          const createRequireResultResult = createRequireResult("gifted-btns");
          const options2 = {
            url: text3,
          };
          key = await createRequireResultResult.sendButtons(sock, chatId, {
            image: options2,
            text: caption,
            footer,
            buttons: [
              {
                name: "quick_reply",
                buttonParamsJson: JSON.stringify({
                  display_text: "🎵 Audio",
                  id: "1",
                }),
              },
              {
                name: "quick_reply",
                buttonParamsJson: JSON.stringify({
                  display_text: "📁 Document",
                  id: "2",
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
          const remoteJid = quoted.key.remoteJid;
          if (remoteJid !== chatId) {
            return;
          }
          const trimmed2 = (
            quoted.message.extendedTextMessage?.text ||
            quoted.message.conversation ||
            ""
          ).trim();
          const value3 = parseHelper(quoted);
          const stanzaId = quoted.message.extendedTextMessage?.contextInfo?.stanzaId;
          const value4 = key?.key?.id ? stanzaId === key.key.id : false;
          const includes =
            (value4 && (trimmed2 === "1" || trimmed2.toLowerCase().includes("audio"))) ||
            value3 === "1";
          const includesResult =
            (value4 && (trimmed2 === "2" || trimmed2.toLowerCase().includes("document"))) ||
            value3 === "2";
          if (!includes && !includesResult) {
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
          const cached = await axios.get(callback2Result.download_url, {
            responseType: "arraybuffer",
            headers: {
              "User-Agent": "Mozilla/5.0",
            },
            timeout: 60000,
          });
          const fromResult = Buffer.from(cached.data);
          const text4 = (callback2Result.title || "audio").replace(/[<>:"/\\|?*]+/g, "") + ".mp3";
          if (includes) {
            const options3 = {
              audio: fromResult,
              mimetype: "audio/mpeg",
              fileName: text4,
              ptt: false,
            };
            const sendOptions = {
              quoted,
            };
            await sock.sendMessage(chatId, options3, sendOptions);
          } else {
            const options3 = {
              document: fromResult,
              mimetype: "audio/mpeg",
              fileName: text4,
            };
            const sendOptions = {
              quoted,
            };
            await sock.sendMessage(chatId, options3, sendOptions);
          }
          const content3 = {
            text: "✅",
            key: quoted.key,
          };
          const options3 = {
            react: content3,
          };
          await sock.sendMessage(chatId, options3);
        } catch (err) {
          console.error("Play handler error:", err);
          const content2 = {
            text: "❌",
            key: msg.key,
          };
          const options2 = {
            react: content2,
          };
          await sock.sendMessage(chatId, options2);
        }
      };
      sock.ev.on("messages.upsert", callback3);
      setTimeout(() => sock.ev.off("messages.upsert", callback3), 120000);
    } catch (err) {
      console.error("Play plugin error:", err.message);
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
