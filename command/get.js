// Powered by Mr Frank
const axios = require("axios");
const path = require("path");
const fs = require("fs");
const mime_types = require("mime-types");
const config = require("../config.js");
const footer = config.footer;
const text = "https://i.postimg.cc/XNTmcqZ3/subzero-menu.png";
const callback = () => {
  const joinedPath = path.join(process.cwd(), "temp");
  if (!fs.existsSync(joinedPath)) {
    fs.mkdirSync(joinedPath, {
      recursive: true,
    });
  }
  return joinedPath;
};
const callback2 = (arg, extension) => {
  const now = Date.now();
  const substringResult = Math.random().toString(36).substring(2, 8);
  return arg + "_" + now + "_" + substringResult + "." + extension;
};
const callback3 = (arg) => {
  if (arg < 1024) {
    return arg + " B";
  }
  if (arg < 1048576) {
    return (arg / 1024).toFixed(2) + " KB";
  }
  if (arg < 1073741824) {
    return (arg / 1048576).toFixed(2) + " MB";
  }
  return (arg / 1073741824).toFixed(2) + " GB";
};
const callback4 = (arg, arg2, arg3) => {
  try {
    const uRL = new URL(arg);
    const pathname = uRL.pathname;
    const baseName = path.basename(pathname);
    if (baseName && baseName.includes(".")) {
      const replaced = baseName.split("?")[0].replace(/[^a-zA-Z0-9.-]/g, "_");
      if (replaced.length > 10) {
        return replaced;
      }
    }
  } catch (err) {}
  return callback2("file", arg3);
};
module.exports = {
  command: "fetch",
  aliases: ["get", "http", "curl", "download"],
  category: "tools",
  description: "Fetch URL and send content based on type (image, video, audio, text, document)",
  usage: ".fetch <url>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    let trimmed = args.join(" ").trim();
    if (!trimmed && msg.message?.extendedTextMessage?.contextInfo?.quotedMessage) {
      const quotedMessage = msg.message.extendedTextMessage.contextInfo.quotedMessage;
      const caption =
        quotedMessage.conversation ||
        quotedMessage.extendedTextMessage?.text ||
        quotedMessage.imageMessage?.caption ||
        quotedMessage.videoMessage?.caption;
      if (caption) {
        const matchResult = caption.match(/https?:\/\/[^\s]+/i);
        if (matchResult) {
          trimmed = matchResult[0];
        }
      }
    }
    if (!trimmed) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text:
            "🌐 *Fetch URL Tool*\n\nUsage: .fetch <url>\n\nExamples:\n.fetch https://example.com/image.jpg\n.fetch https://example.com/video.mp4\n.fetch https://example.com/data.json\n\nYou can also reply to a message containing a URL.\n\n" +
            ("> " + footer),
        },
        sendOptions,
      );
    }
    try {
      new URL(trimmed);
    } catch {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "❌ *Invalid URL format*",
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
    const content2 = {
      text: "🌐 *Fetching URL*\n\n🔗 *URL:* " + trimmed + "\n\n⏳ Downloading... Please wait.",
    };
    const sendOptions = {
      quoted: msg,
    };
    const sentMessage = await sock.sendMessage(chatId, content2, sendOptions);
    const callbackResult = callback();
    try {
      const cached = await axios.get(trimmed, {
        responseType: "arraybuffer",
        timeout: 60000,
        maxContentLength: 104857600,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Accept: "*/*",
          "Accept-Language": "en-US,en;q=0.9",
          "Accept-Encoding": "gzip, deflate, br",
          Connection: "keep-alive",
          "Upgrade-Insecure-Requests": "1",
        },
        decompress: true,
        validateStatus: (arg) => arg >= 200 && arg < 300,
      });
      const text2 = cached.headers["content-type"] || "application/octet-stream";
      const value = cached.headers["content-length"]
        ? parseInt(cached.headers["content-length"])
        : cached.data.length;
      const fromResult = Buffer.from(cached.data);
      const startsWith = text2.startsWith("image/");
      const startsWith2 = text2.startsWith("video/");
      const startsWith3 = text2.startsWith("audio/");
      const includes =
        text2.includes("text") ||
        text2.includes("json") ||
        text2.includes("javascript") ||
        text2.includes("xml") ||
        text2.includes("css") ||
        text2.includes("csv");
      let text3 = mime_types.extension(text2) || "bin";
      if (text2.includes("json")) {
        text3 = "json";
      }
      if (text2.includes("javascript")) {
        text3 = "js";
      }
      if (text2.includes("xml")) {
        text3 = "xml";
      }
      if (text2.includes("csv")) {
        text3 = "csv";
      }
      if (text2.includes("pdf")) {
        text3 = "pdf";
      }
      if (text2.includes("zip")) {
        text3 = "zip";
      }
      if (text2.includes("rar")) {
        text3 = "rar";
      }
      const now = Date.now();
      const substringResult = Math.random().toString(36).substring(2, 8);
      const options2 = {
        delete: sentMessage.key,
      };
      await sock.sendMessage(chatId, options2);
      if (startsWith) {
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            image: fromResult,
            caption:
              "🖼️ *Fetched Image*\n\n" +
              ("🔗 *URL:* " + trimmed + "\n") +
              ("📦 *Size:* " + callback3(fromResult.length) + "\n") +
              ("📋 *Type:* " + text2 + "\n") +
              ("📏 *Dimensions:* " +
                (cached.headers["image-width"] || "Unknown") +
                "x" +
                (cached.headers["image-height"] || "Unknown") +
                "\n\n") +
              ("> " + footer),
            contextInfo: {
              externalAdReply: {
                title: "🌐 FETCH - IMAGE",
                body: trimmed.substring(0, 100),
                thumbnailUrl: text,
                mediaType: 1,
                sourceUrl: trimmed,
                renderLargerThumbnail: false,
                showAdAttribution: false,
              },
            },
          },
          sendOptions2,
        );
      } else if (startsWith2) {
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            video: fromResult,
            caption:
              "🎥 *Fetched Video*\n\n" +
              ("🔗 *URL:* " + trimmed + "\n") +
              ("📦 *Size:* " + callback3(fromResult.length) + "\n") +
              ("📋 *Type:* " + text2 + "\n\n") +
              ("> " + footer),
            contextInfo: {
              externalAdReply: {
                title: "🌐 FETCH - VIDEO",
                body: trimmed.substring(0, 100),
                thumbnailUrl: text,
                mediaType: 1,
                sourceUrl: trimmed,
                renderLargerThumbnail: false,
                showAdAttribution: false,
              },
            },
          },
          sendOptions2,
        );
      } else if (startsWith3) {
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            audio: fromResult,
            mimetype: text2,
            ptt: text2.includes("ogg") || text2.includes("opus"),
            fileName: callback2("audio", text3),
            contextInfo: {
              externalAdReply: {
                title: "🌐 FETCH - AUDIO",
                body: trimmed.substring(0, 100),
                thumbnailUrl: text,
                mediaType: 1,
                sourceUrl: trimmed,
                renderLargerThumbnail: false,
                showAdAttribution: false,
              },
            },
          },
          sendOptions2,
        );
      } else if (includes) {
        const text4 = fromResult.toString("utf-8");
        if (text4.length < 4000) {
          const sendOptions2 = {
            quoted: msg,
          };
          await sock.sendMessage(
            chatId,
            {
              text:
                "📄 *Fetched Text*\n\n" +
                ("🔗 *URL:* " + trimmed + "\n") +
                ("📦 *Size:* " + callback3(fromResult.length) + "\n") +
                ("📋 *Type:* " + text2 + "\n\n") +
                ("```" + text4 + "```\n\n") +
                ("> " + footer),
            },
            sendOptions2,
          );
        } else {
          const callback2Result = callback2("text", "txt");
          const joinedPath = path.join(callbackResult, callback2Result);
          fs.writeFileSync(joinedPath, text4);
          const sendOptions2 = {
            quoted: msg,
          };
          await sock.sendMessage(
            chatId,
            {
              document: fs.readFileSync(joinedPath),
              mimetype: "text/plain",
              fileName: "fetched_content.txt",
              caption:
                "📄 *Fetched Text Document*\n\n" +
                ("🔗 *URL:* " + trimmed + "\n") +
                ("📦 *Size:* " + callback3(fromResult.length) + "\n") +
                ("📋 *Type:* " + text2 + "\n\n") +
                ("> " + footer),
              contextInfo: {
                externalAdReply: {
                  title: "🌐 FETCH - TEXT",
                  body: trimmed.substring(0, 100),
                  thumbnailUrl: text,
                  mediaType: 1,
                  sourceUrl: trimmed,
                  renderLargerThumbnail: false,
                  showAdAttribution: false,
                },
              },
            },
            sendOptions2,
          );
          fs.unlinkSync(joinedPath);
        }
      } else {
        const callback2Result = callback2("file", text3);
        const joinedPath = path.join(callbackResult, callback2Result);
        fs.writeFileSync(joinedPath, fromResult);
        const callback4Result = callback4(trimmed, text2, text3);
        const sendOptions2 = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            document: fs.readFileSync(joinedPath),
            mimetype: text2,
            fileName: callback4Result,
            caption:
              "📁 *Fetched File*\n\n" +
              ("🔗 *URL:* " + trimmed + "\n") +
              ("📦 *Size:* " + callback3(fromResult.length) + "\n") +
              ("📋 *Type:* " + text2 + "\n") +
              ("📁 *File:* " + callback4Result + "\n\n") +
              ("> " + footer),
            contextInfo: {
              externalAdReply: {
                title: "🌐 FETCH - DOCUMENT",
                body: trimmed.substring(0, 100),
                thumbnailUrl: text,
                mediaType: 1,
                sourceUrl: trimmed,
                renderLargerThumbnail: false,
                showAdAttribution: false,
              },
            },
          },
          sendOptions2,
        );
        fs.unlinkSync(joinedPath);
      }
      const content3 = {
        text: "✅",
        key: msg.key,
      };
      const options3 = {
        react: content3,
      };
      await sock.sendMessage(chatId, options3);
    } catch (err) {
      console.error("Fetch plugin error:", err);
      try {
        const options2 = {
          delete: sentMessage.key,
        };
        await sock.sendMessage(chatId, options2);
      } catch {}
      const content3 = {
        text: "❌",
        key: msg.key,
      };
      const options2 = {
        react: content3,
      };
      await sock.sendMessage(chatId, options2);
      let text2 = "";
      if (err.code === "ECONNABORTED") {
        text2 = "Request timeout. The server took too long to respond.";
      } else if (err.code === "ENOTFOUND") {
        text2 = "Could not resolve the domain. Please check if the URL is correct.";
      } else if (err.code === "ECONNREFUSED") {
        text2 = "Connection refused. The server might be down.";
      } else if (err.response) {
        text2 = "Server returned " + err.response.status + " " + err.response.statusText + ".";
      } else if (err.request) {
        text2 = "No response received from server.";
      } else if (err.message.includes("maxContentLength")) {
        text2 = "File too large (max 100MB).";
      } else {
        text2 = err.message;
      }
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "❌ *Fetch Error*\n\n" +
            ("🔗 *URL:* " + trimmed + "\n") +
            ("⚠️ *Error:* " + text2 + "\n\n") +
            ("> " + footer),
        },
        sendOptions2,
      );
    }
  },
};
