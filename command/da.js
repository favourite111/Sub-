// Powered by Mr Frank
const { zeemoMp3 } = require("../utils/youtube-dl.js");
const axios = require("axios");
const config = require("../config.js");
const footer = config.footer;
const text = "https://i.postimg.cc/XNTmcqZ3/subzero-menu.png";
module.exports = {
  command: "play2",
  aliases: ["ytaudio", "song2", "mp3"],
  category: "download",
  description: "Download YouTube video as MP3 audio",
  usage: ".ytmp3 <youtube url>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    let includes = args[0]?.trim();
    if (!includes) {
      const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      if (quotedMessage) {
        const text2 = quotedMessage.conversation || quotedMessage.extendedTextMessage?.text || "";
        const matchResult = text2.match(/https?:\/\/(?:www\.)?(?:youtube\.com|youtu\.be)\/[^\s]+/i);
        if (matchResult) {
          includes = matchResult[0];
        }
      }
    }
    if (!includes) {
      const content = {
        text:
          "╭━━━〔 *🎵 YOUTUBE AUDIO DOWNLOADER* 〕━━━┈\n┃\n┃ 🎵 *Download YouTube videos as MP3*\n┃\n┣━━━〔 *📋 USAGE* 〕━━━┈\n┃\n┃ • .ytmp3 <url>\n┃ • Reply to a message with URL\n┃\n┣━━━〔 *✨ EXAMPLES* 〕━━━┈\n┃\n┃ • .ytmp3 https://youtu.be/dQw4w9WgXcQ\n┃ • .ytmp3 https://youtube.com/watch?v=xxxx\n┃\n┣━━━〔 *ℹ️ INFO* 〕━━━┈\n┃\n┃ Converts any YouTube video to MP3\n┃ High quality 128kbps audio\n┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━┈\n> " +
          footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(chatId, content, sendOptions);
    }
    if (!includes.includes("youtube.com") && !includes.includes("youtu.be")) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "❌ *Invalid YouTube URL*\n\nPlease provide a valid YouTube link.",
        },
        sendOptions,
      );
    }
    const content = {
      text: "🎵",
      key: msg.key,
    };
    const options = {
      react: content,
    };
    await sock.sendMessage(chatId, options);
    try {
      const content2 = {
        text: "🎵 *Processing audio...*\n\n🔗 URL: " + includes + "\n\n⏳ Converting to MP3...",
      };
      const sendOptions = {
        quoted: msg,
      };
      const sentMessage = await sock.sendMessage(chatId, content2, sendOptions);
      const zeemoMp3Result = await zeemoMp3(includes);
      if (!zeemoMp3Result.downloadUrl) {
        throw new Error("No download URL found");
      }
      const content3 = {
        text:
          "🎵 *Downloading audio...*\n\n📀 Title: " +
          zeemoMp3Result.title +
          "\n👤 Channel: " +
          zeemoMp3Result.channel +
          "\n\n⏳ Please wait...",
        edit: sentMessage.key,
      };
      await sock.sendMessage(chatId, content3);
      const cached = await axios.get(zeemoMp3Result.downloadUrl, {
        responseType: "arraybuffer",
        timeout: 60000,
        maxContentLength: 52428800,
      });
      const fromResult = Buffer.from(cached.data);
      const formatted = (fromResult.length / 1048576).toFixed(2);
      const text2 = zeemoMp3Result.title.replace(/[<>:"\/\\|?*]+/g, "_").substring(0, 50) + ".mp3";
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
          audio: fromResult,
          mimetype: "audio/mpeg",
          fileName: text2,
          ptt: false,
          caption:
            "╭━━━〔 *🎵 AUDIO READY* 〕━━━┈\n┃\n┃ ✅ *Download complete!*\n┃\n┣━━━〔 *📊 STATISTICS* 〕━━━┈\n┃\n┃ 📀 *Title:* " +
            zeemoMp3Result.title +
            "\n┃ 👤 *Channel:* " +
            zeemoMp3Result.channel +
            "\n┃ 📦 *Size:* " +
            formatted +
            " MB\n┃ 🎚️ *Quality:* 128kbps\n┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━┈\n> " +
            footer,
          contextInfo: {
            externalAdReply: {
              title: "🎵 AUDIO DOWNLOAD",
              body: zeemoMp3Result.title.substring(0, 50),
              thumbnailUrl: text,
              mediaType: 1,
              sourceUrl: includes,
              renderLargerThumbnail: false,
              showAdAttribution: false,
            },
          },
        },
        sendOptions2,
      );
      const content4 = {
        text: "✅",
        key: msg.key,
      };
      const options3 = {
        react: content4,
      };
      await sock.sendMessage(chatId, options3);
    } catch (err) {
      console.error("YTMP3 error:", err);
      const content2 = {
        text: "❌",
        key: msg.key,
      };
      const options2 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options2);
      const content3 = {
        text: "❌ *Download Failed*\n\nError: " + err.message + "\n\n> " + footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content3, sendOptions);
    }
  },
};
