// Powered by Mr Frank
import axios from "axios";
import config from "../config.js";
import { isButtonMode } from "../lib/buttons.js";
import { createRequire } from "module";
const createRequireResult = createRequire(import.meta.url);
const text = "https://api.princetechn.com/api/download/facebook";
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
      if (data?.success && data?.result) {
        return data.result;
      }
      throw new Error("Failed to fetch video data");
    } catch (err) {
      if (count === arg2 - 1) {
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
  command: "fb",
  aliases: ["facebook", "fbdl", "facebookvideo"],
  category: "download",
  description: "Download Facebook video (HD/SD)",
  usage: ".fb <facebook video url>",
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
          text: "📱 *Facebook Video Downloader*\n\nUsage: .fb <facebook video url>",
        },
        sendOptions,
      );
    }
    if (!trimmed.includes("facebook.com") && !trimmed.includes("fb.watch")) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "❌ Please provide a valid Facebook video URL.",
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
      const isButtonMode2 = await isButtonMode();
      const caption =
        "📱 *Facebook Video*\n\n" +
        ("🎬 *Title:* " + (callback2Result.title || "N/A") + "\n") +
        ("⏱️ *Duration:* " + (callback2Result.duration || "N/A") + "\n\n") +
        (isButtonMode2
          ? "> " + footer
          : "*1️⃣ HD Video* — High Quality\n*2️⃣ SD Video* — Standard Quality\n\n📌 Reply with *1* or *2*\n\n> " +
            footer);
      let key;
      if (isButtonMode2 && callback2Result.thumbnail) {
        try {
          const createRequireResultResult = createRequireResult("gifted-btns");
          const options2 = {
            url: callback2Result.thumbnail,
          };
          key = await createRequireResultResult.sendButtons(sock, chatId, {
            image: options2,
            text: caption,
            footer,
            buttons: [
              {
                name: "quick_reply",
                buttonParamsJson: JSON.stringify({
                  display_text: "🔵 HD Video",
                  id: "1",
                }),
              },
              {
                name: "quick_reply",
                buttonParamsJson: JSON.stringify({
                  display_text: "⚪ SD Video",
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
            url: callback2Result.thumbnail,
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
        const sendOptions = {
          quoted: msg,
        };
        const sendOptions2 = {
          quoted: msg,
        };
        key = callback2Result.thumbnail
          ? await sock.sendMessage(
              chatId,
              {
                image: {
                  url: callback2Result.thumbnail,
                },
                caption,
              },
              sendOptions,
            )
          : await sock.sendMessage(
              chatId,
              {
                text: caption,
              },
              sendOptions2,
            );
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
          const value = parseHelper(quoted);
          const stanzaId = quoted.message.extendedTextMessage?.contextInfo?.stanzaId;
          const value2 = stanzaId === key?.key?.id;
          const includes =
            (value2 && (trimmed2 === "1" || trimmed2.toLowerCase().includes("hd"))) ||
            value === "1";
          const includesResult =
            (value2 && (trimmed2 === "2" || trimmed2.toLowerCase().includes("sd"))) ||
            value === "2";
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
          const value3 = includes ? "HD" : "SD";
          const value4 = includes ? callback2Result.hd_video : callback2Result.sd_video;
          const cached = await axios.get(value4, {
            responseType: "arraybuffer",
            headers: {
              "User-Agent": "Mozilla/5.0",
            },
            timeout: 120000,
          });
          const fromResult = Buffer.from(cached.data);
          const text3 =
            (callback2Result.title || "facebook").replace(/[<>:"/\\|?*]+/g, "").substring(0, 50) +
            "_" +
            value3 +
            ".mp4";
          const options3 = {
            video: fromResult,
            caption:
              "📱 *" +
              callback2Result.title +
              "*\n🎥 Quality: " +
              value3 +
              "\n⏱️ " +
              callback2Result.duration +
              "\n\n> " +
              footer,
            mimetype: "video/mp4",
            fileName: text3,
          };
          const sendOptions = {
            quoted,
          };
          await sock.sendMessage(chatId, options3, sendOptions);
          const content3 = {
            text: "✅",
            key: quoted.key,
          };
          const options4 = {
            react: content3,
          };
          await sock.sendMessage(chatId, options4);
        } catch (err) {
          console.error("FB handler error:", err);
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
      setTimeout(() => sock.ev.off("messages.upsert", callback3), 120000);
    } catch (err) {
      console.error("Facebook plugin error:", err.message);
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
          text:
            "❌ Failed: " +
            (err.message.includes("404") ? "Video not found or private." : err.message) +
            "\n\n> " +
            footer,
        },
        sendOptions,
      );
    }
  },
};
