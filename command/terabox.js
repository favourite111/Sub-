// Powered by Mr Frank
const axios = require("axios");
const fs = require("fs");
const path = require("path");
module.exports = {
  command: "terabox",
  aliases: ["tera", "tbox", "tbdl"],
  category: "download",
  description: "Download files from TeraBox",
  usage: ".terabox <terabox link>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const callback = (delay) => new Promise((resolve) => setTimeout(resolve, delay));
    const callback2 = async (arg, arg2 = 3, arg3 = 2000) => {
      for (let count = 1; count <= arg2; count++) {
        try {
          await callback(1000);
          const cached = await axios.get(arg, {
            timeout: 60000,
            headers: {
              "User-Agent": "Mozilla/5.0",
            },
          });
          return cached;
        } catch (err) {
          const value =
            err.response?.status === 429 || err.code === "ECONNABORTED" || err.code === "ETIMEDOUT";
          if (count === arg2) {
            throw err;
          }
          if (value) {
            const number = arg3 * Math.pow(2, count - 1);
            console.log("Retrying in " + number + "ms... (" + count + "/" + arg2 + ")");
            await callback(number);
          } else {
            throw err;
          }
        }
      }
    };
    const callback3 = async (arg, filePath, arg2 = 3) => {
      for (let count = 1; count <= arg2; count++) {
        try {
          const requestOptions = {
            method: "GET",
            url: arg,
            responseType: "arraybuffer",
            timeout: 600000,
            maxContentLength: Infinity,
            maxBodyLength: Infinity,
            headers: {},
          };
          requestOptions.headers["User-Agent"] = "Mozilla/5.0";
          requestOptions.headers.Referer = "https://1024terabox.com/";
          requestOptions.headers.Accept = "*/*";
          requestOptions.headers.Connection = "keep-alive";
          const axiosResult = await axios(requestOptions);
          fs.writeFileSync(filePath, axiosResult.data);
          return true;
        } catch (err) {
          console.error("Download attempt " + count + " failed:", err.message);
          if (count === arg2) {
            throw err;
          }
          const number = count * 2000;
          console.log("Retrying download in " + number + "ms...");
          await callback(number);
        }
      }
    };
    const callback4 = (includes) => {
      return (
        includes.includes("terabox.com") ||
        includes.includes("1024terabox.com") ||
        includes.includes("teraboxapp.com") ||
        includes.includes("terabox.app")
      );
    };
    try {
      const trimmed = args.join(" ").trim();
      if (!trimmed) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "📦 *TeraBox Downloader*\n\nUsage:\n.terabox <terabox link>\n\nExample:\n.terabox https://1024terabox.com/s/xxxxx",
          },
          sendOptions,
        );
      }
      if (!callback4(trimmed)) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ *Invalid TeraBox link!*\n\nPlease provide a valid TeraBox URL.",
          },
          sendOptions,
        );
      }
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "⏳ *Processing TeraBox link...*\n\nPlease wait, fetching file information...",
        },
        sendOptions,
      );
      const text =
        "https://api.qasimdev.dpdns.org/api/terabox/download?apiKey=qasim-dev&url=" +
        encodeURIComponent(trimmed);
      const callback2Result = await callback2(text, 3, 3000);
      if (
        !callback2Result?.data?.success ||
        !callback2Result.data?.data?.files ||
        callback2Result?.data?.data?.files?.length === 0
      ) {
        const sendOptions2 = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "❌ *Download failed!*\n\nNo files found or invalid link.",
          },
          sendOptions2,
        );
      }
      const data = callback2Result.data.data;
      const files = data.files;
      const totalFiles = data.totalFiles;
      const file = files[0];
      const title = file.title;
      const size = file.size;
      const downloadUrl = file.downloadUrl;
      const type = file.type;
      const content = {
        text:
          "📦 *TeraBox File*\n\n📄 *Name:* " +
          title +
          "\n📊 *Size:* " +
          size +
          "\n📁 *Type:* " +
          type +
          "\n📂 *Total Files:* " +
          totalFiles +
          "\n\n⏳ *Downloading...*\nPlease wait, this may take a while for large files...",
      };
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions2);
      const dirPath = path.join(process.cwd(), "tmp");
      if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, {
          recursive: true,
        });
      }
      const substringResult = title.replace(/[^a-z0-9.]/gi, "_").substring(0, 100);
      const now = Date.now() + "_" + substringResult;
      const joinedPath2 = path.join(dirPath, now);
      await callback3(downloadUrl, joinedPath2);
      const stats = fs.statSync(joinedPath2);
      const number = stats.size / 1048576;
      if (number > 100) {
        fs.unlinkSync(joinedPath2);
        const sendOptions3 = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text:
              "❌ *File too large!*\n\n📄 *File:* " +
              title +
              "\n📊 *Size:* " +
              size +
              "\n\n⚠️ WhatsApp has a 100MB file limit.\nThis file is " +
              number.toFixed(2) +
              "MB.",
          },
          sendOptions3,
        );
      }
      const lower = title.split(".").pop().toLowerCase();
      const items = ["mp4", "mkv", "avi", "mov", "wmv", "flv", "webm", "3gp"];
      const items2 = ["mp3", "wav", "aac", "flac", "m4a", "ogg", "opus"];
      const items3 = ["jpg", "jpeg", "png", "gif", "bmp", "webp"];
      const fileContents = fs.readFileSync(joinedPath2);
      if (items.includes(lower)) {
        const options = {
          video: fileContents,
          mimetype: "video/mp4",
          fileName: title,
          caption:
            "✅ *Download Complete!*\n\n📄 *File:* " +
            title +
            "\n📊 *Size:* " +
            size +
            "\n\n> *_Downloaded from TeraBox_*",
        };
        const sendOptions3 = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options, sendOptions3);
      } else if (items2.includes(lower)) {
        const options = {
          audio: fileContents,
          mimetype: "audio/mpeg",
          fileName: title,
          ptt: false,
        };
        const sendOptions3 = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options, sendOptions3);
        const content2 = {
          text: "✅ *Download Complete!*\n\n📄 *File:* " + title + "\n📊 *Size:* " + size,
        };
        const sendOptions4 = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content2, sendOptions4);
      } else if (items3.includes(lower)) {
        const options = {
          image: fileContents,
          caption: "✅ *Download Complete!*\n\n📄 *File:* " + title + "\n📊 *Size:* " + size,
        };
        const sendOptions3 = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options, sendOptions3);
      } else {
        const options = {
          document: fileContents,
          mimetype: "application/octet-stream",
          fileName: title,
          caption:
            "✅ *Download Complete!*\n\n📄 *File:* " +
            title +
            "\n📊 *Size:* " +
            size +
            "\n\n> *_Downloaded from TeraBox_*",
        };
        const sendOptions3 = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options, sendOptions3);
      }
      fs.unlinkSync(joinedPath2);
      if (totalFiles > 1) {
        const content2 = {
          text:
            "ℹ️ *Note:* This TeraBox link contains " +
            totalFiles +
            " files.\nOnly the first file was downloaded.",
        };
        const sendOptions3 = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content2, sendOptions3);
      }
    } catch (err) {
      console.error("[TERABOX] Command Error:", err);
      let text = "❌ *Download failed!*\n\n";
      if (err.code === "ETIMEDOUT" || err.code === "ECONNABORTED") {
        text += "*Reason:* Timeout - File might be too large or connection is slow";
      } else if (err.code === "ECONNRESET" || err.message?.includes("aborted")) {
        text += "*Reason:* Connection reset - The download was interrupted\nPlease try again.";
      } else if (err.response?.status === 429) {
        text += "*Reason:* Rate limit exceeded\nPlease wait a minute and try again.";
      } else if (err.response?.status === 403) {
        text += "*Reason:* Access forbidden - Link might be private or expired";
      } else if (err.response?.status === 404) {
        text += "*Reason:* File not found - Link might be invalid or deleted";
      } else {
        text += "*Error:* " + (err.message || "Unknown error");
      }
      text +=
        "\n\n💡 *Tips:*\n- Make sure the link is public\n- Check if the link hasn't expired\n- Try with smaller files first\n- Wait 10-15 seconds between requests";
      const content = {
        text,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
