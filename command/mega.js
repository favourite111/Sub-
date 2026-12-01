// Powered by Mr Frank
const { File } = require("megajs");
const path = require("path");
const callback = (arg) => {
  if (arg === 0) {
    return "0 Bytes";
  }
  const count = 1024;
  const items = ["Bytes", "KB", "MB", "GB", "TB"];
  const number = Math.floor(Math.log(arg) / Math.log(count));
  return parseFloat((arg / Math.pow(count, number)).toFixed(2)) + " " + items[number];
};
const callback2 = (arg) => {
  const count = 10;
  const number = Math.floor((arg / 100) * count);
  return "█".repeat(number) + "░".repeat(count - number);
};
const options = {
  ".mp4": "video/mp4",
  ".pdf": "application/pdf",
  ".zip": "application/zip",
  ".apk": "application/vnd.android.package-archive",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".mp3": "audio/mpeg",
  ".mkv": "video/x-matroska",
};
module.exports = {
  command: "mega",
  aliases: ["megadl"],
  category: "download",
  description: "Download from MEGA with real-time progress",
  usage: ".mega <mega-url>",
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
          text: "*Usage:* .mega https://mega.nz/file/xxxx#xxxx",
        },
        sendOptions,
      );
    }
    try {
      const fromURLResult = File.fromURL(trimmed);
      await fromURLResult.loadAttributes();
      if (fromURLResult.size >= 524288000) {
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(
          chatId,
          {
            text: "❌ *Error:* File too large (Limit: 500MB)",
          },
          sendOptions,
        );
      }
      const sendOptions = {
        quoted: msg,
      };
      const { sentMessage } = await sock.sendMessage(
        chatId,
        {
          text:
            "🌩️ *MEGA DOWNLOAD*\n\n▢ *File:* " +
            fromURLResult.name +
            "\n▢ *Size:* " +
            callback(fromURLResult.size) +
            "\n\n*Progress:* 0% [░░░░░░░░░░]",
        },
        sendOptions,
      );
      const downloadResult = fromURLResult.download();
      const items = [];
      let now = Date.now();
      downloadResult.on("progress", async (eventHandler) => {
        const { bytesLoaded, bytesTotal } = eventHandler;
        const number = Math.floor((bytesLoaded / bytesTotal) * 100);
        if (Date.now() - now > 3000 || number === 100) {
          const callback2Result = callback2(number);
          await sock.sendMessage(chatId, {
            text:
              "🌩️ *MEGA DOWNLOAD*\n\n▢ *File:* " +
              fromURLResult.name +
              "\n▢ *Size:* " +
              callback(bytesTotal) +
              "\n\n*Progress:* " +
              number +
              "% [" +
              callback2Result +
              "]",
            edit: sentMessage,
          });
          now = Date.now();
        }
      });
      downloadResult.on("data", (chunk) => items.push(chunk));
      downloadResult.on("end", async () => {
        const concatResult = Buffer.concat(items);
        const lower = path.extname(fromURLResult.name ?? "").toLowerCase();
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            document: concatResult,
            fileName: fromURLResult.name,
            mimetype: options[lower] || "application/octet-stream",
            caption:
              "✅ *Download Complete*\n▢ *File:* " +
              fromURLResult.name +
              "\n▢ *Size:* " +
              callback(fromURLResult.size),
          },
          sendOptions2,
        );
      });
      downloadResult.on("error", async (error) => {
        const content = {
          text: "❌ *Download Error:* " + error.message,
        };
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions2);
      });
    } catch (err) {
      const content = {
        text: "❌ *Error:* " + err.message,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
