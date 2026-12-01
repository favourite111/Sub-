// Powered by Mr Frank
const axios = require("axios");
const config = require("../config.js");
const text = "https://api.princetechn.com/api/download/gdrivedl";
const apiKey = "prince";
const footer = config.footer;
const callback = (delay) => new Promise((resolve) => setTimeout(resolve, delay));
const callback2 = async (arg, arg2 = 3) => {
  for (let count = 0; count < arg2; count++) {
    try {
      const options = {
        apikey: apiKey,
        url: arg,
      };
      const options2 = {
        params: options,
        timeout: 90000,
      };
      const { data } = await axios.get(text, options2);
      if (data?.success && data?.result?.download_url) {
        return data.result;
      }
      throw new Error("Failed to fetch file data");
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
const callback3 = (match, match2) => {
  const matchResult = match.match(/\.([0-9a-z]+)(?:[?#]|$)/i);
  if (matchResult) {
    return matchResult[1].toLowerCase();
  }
  const matchResult2 = match2.match(/\.([0-9a-z]+)(?:[?#]|$)/i);
  if (matchResult2) {
    return matchResult2[1].toLowerCase();
  }
  return "bin";
};
const callback4 = (arg) => {
  const options = {
    pdf: "application/pdf",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xls: "application/vnd.ms-excel",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ppt: "application/vnd.ms-powerpoint",
    pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    txt: "text/plain",
    rtf: "application/rtf",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    gif: "image/gif",
    bmp: "image/bmp",
    webp: "image/webp",
    svg: "image/svg+xml",
    mp4: "video/mp4",
    mkv: "video/x-matroska",
    avi: "video/x-msvideo",
    mov: "video/quicktime",
    wmv: "video/x-ms-wmv",
    flv: "video/x-flv",
    webm: "video/webm",
    mp3: "audio/mpeg",
    wav: "audio/wav",
    ogg: "audio/ogg",
    m4a: "audio/mp4",
    aac: "audio/aac",
    zip: "application/zip",
    rar: "application/x-rar-compressed",
    "7z": "application/x-7z-compressed",
    tar: "application/x-tar",
    gz: "application/gzip",
    exe: "application/vnd.microsoft.portable-executable",
    apk: "application/vnd.android.package-archive",
    deb: "application/vnd.debian.binary-package",
    rpm: "application/x-rpm",
    iso: "application/x-iso9660-image",
    epub: "application/epub+zip",
    cbz: "application/x-cbz",
    cbr: "application/x-cbr",
  };
  return options[arg] || "application/octet-stream";
};
module.exports = {
  command: "gdrive",
  aliases: ["gd", "googledrive", "gdl"],
  category: "download",
  description: "Download files from Google Drive",
  usage: ".gdrive <google drive url>",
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
          text: "📁 *Google Drive Downloader*\n\nUsage: .gdrive <google drive url>\n\nExample:\n.gdrive https://drive.google.com/file/d/1xxxxxx/view\n.gdrive https://drive.google.com/uc?id=xxxxxx",
        },
        sendOptions,
      );
    }
    if (!trimmed.includes("drive.google.com")) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "❌ Please provide a valid Google Drive URL.",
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
      if (callback2Result.name === "Page Not Found") {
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
            text: "❌ File not found or inaccessible. Please check the URL and make sure the file is publicly shared.\n\n> ${BOT_FOOTER}",
          },
          sendOptions,
        );
      }
      const now = Date.now() + "-" + Math.random().toString(36).substr(2, 9);
      const callback3Result = callback3(callback2Result.name, callback2Result.download_url);
      const text3 = "Unknown";
      const value2 =
        "📁 *Google Drive File*\n\n" +
        ("📄 *Name:* " + callback2Result.name + "\n") +
        ("📦 *Type:* " + callback3Result.toUpperCase() + " File\n") +
        ("📊 *Size:* " + text3 + "\n\n") +
        "*Options:*\n1️⃣ *Download File*\n2️⃣ *Cancel*\n\n📌 Reply with *1* to download or *2* to cancel\n\n" +
        ("> " + footer);
      const content2 = {
        text: value2,
      };
      const sendOptions = {
        quoted: msg,
      };
      const sentMessage = await sock.sendMessage(chatId, content2, sendOptions);
      const callback5 = async (messages) => {
        try {
          const quoted = messages?.messages[0];
          if (!quoted?.message) {
            return;
          }
          const text4 =
            quoted.message.extendedTextMessage?.text || quoted.message.conversation || "";
          const value3 =
            quoted.message.extendedTextMessage?.contextInfo?.stanzaId === sentMessage.key.id;
          if (value3 && /^[12]$/.test(text4.trim())) {
            sock.ev.off("messages.upsert", callback5);
            if (text4.trim() === "2") {
              const content3 = {
                text: "❌",
                key: quoted.key,
              };
              const content4 = {
                text: "❌ Download cancelled.\n\n> " + footer,
                react: content3,
              };
              await sock.sendMessage(chatId, content4);
              return;
            }
            const content3 = {
              text: "⏳",
              key: quoted.key,
            };
            const options2 = {
              react: content3,
            };
            await sock.sendMessage(chatId, options2);
            try {
              const cached = await axios.get(callback2Result.download_url, {
                responseType: "arraybuffer",
                headers: {
                  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                },
                timeout: 300000,
                maxContentLength: Infinity,
                onDownloadProgress: (arg) => {
                  if (arg.total) {
                    const number = Math.round((arg.loaded * 100) / arg.total);
                    console.log("Download progress: " + number + "%");
                  }
                },
              });
              const fromResult = Buffer.from(cached.data);
              const callback4Result = callback4(callback3Result);
              const options3 = {
                document: fromResult,
                mimetype: callback4Result,
                fileName: callback2Result.name,
                caption:
                  "📁 *" +
                  callback2Result.name +
                  "*\n📦 Type: " +
                  callback3Result.toUpperCase() +
                  "\n\n> " +
                  footer,
              };
              if (callback4Result.startsWith("image/")) {
                options3.image = fromResult;
                delete options3.document;
              } else if (callback4Result.startsWith("video/")) {
                options3.video = fromResult;
                delete options3.document;
              } else if (callback4Result.startsWith("audio/")) {
                options3.audio = fromResult;
                delete options3.document;
              }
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
                message = "Access forbidden. File may be private.";
              } else if (err.response?.status === 404) {
                message = "File not found.";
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
      sock.ev.on("messages.upt", callback5);
      setTimeout(() => {
        sock.ev.off("messages.upsert", callback5);
      }, 180000);
    } catch (err) {
      console.error("Google Drive plugin error:", err.message);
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
              ? "File not found or inaccessible."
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
