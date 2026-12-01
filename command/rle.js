// Powered by Mr Frank
const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const { exec } = require("child_process");
const { promisify } = require("util");
const path = require("path");
const fs = require("fs");
const promisifyResult = promisify(exec);
function fn(message) {
  return message?.message?.extendedTextMessage?.contextInfo?.quotedMessage || null;
}
function fn2(arg) {
  if (arg?.imageMessage) {
    return "image";
  }
  if (arg?.videoMessage) {
    return "video";
  }
  if (arg?.audioMessage) {
    return "audio";
  }
  if (arg?.documentMessage) {
    return "document";
  }
  if (arg?.stickerMessage) {
    return "sticker";
  }
  return null;
}
module.exports = {
  command: "rle",
  aliases: ["compress", "decompress", "rlecompress"],
  category: "utility",
  description: "Compress or decompress text/files using Run-Length Encoding (C++ powered)",
  usage:
    ".rle compress <text or reply to media>\n.rle decompress <encoded or reply to compressed file>",
  async handler(sock, quoted, args, arg) {
    const { chatId, channelInfo } = arg;
    const value = fn(quoted);
    const text = value?.conversation || value?.extendedTextMessage?.text || "";
    const value2 = fn2(value);
    if (!args.length) {
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "🗜️ *RLE Compressor*\n\n*Text:*\n`.rle compress AAABBBCCDDDD`\n`.rle decompress <encoded>`\n\n*File/Media (reply to any file or media):*\n`.rle compress` — reply to image/video/audio/doc\n`.rle decompress` — reply to .rle compressed file\n\n⚠️ RLE works best on data with repeated bytes.\nFor photos/videos, compression may increase size.",
          ...channelInfo,
        },
        sendOptions,
      );
    }
    const value3 = args[0]?.toLowerCase();
    if (value3 !== "compress" && value3 !== "decompress") {
      const content = {
        text: "❌ Use `compress` or `decompress`",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const joinedPath = path.join(process.cwd(), "utils", "bin", "rle");
    if (!fs.existsSync(joinedPath)) {
      const content = {
        text: "❌ RLE binary not available on this server (g++ not installed).",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    const joinedPath2 = path.join(process.cwd(), "temp");
    fs.mkdirSync(joinedPath2, {
      recursive: true,
    });
    const now = Date.now();
    try {
      if (value3 === "compress") {
        let length;
        let value4;
        let text2 = "file_" + now;
        if (value2 && value) {
          const content = {
            text: "⏳ Downloading media...",
            ...channelInfo,
          };
          const sendOptions = {
            quoted,
          };
          await sock.sendMessage(chatId, content, sendOptions);
          const options = {
            [value2 + "Message"]: value[value2 + "Message"],
          };
          const options2 = {
            message: options,
          };
          const options22 = options2;
          length = await downloadMediaMessage(options22, "buffer", {});
          value4 = value2 + " (" + length.length.toLocaleString() + " bytes)";
          text2 = value2 + "_" + now;
        } else {
          const text3 = args.slice(1).join(" ").trim() || text;
          if (!text3) {
            const content = {
              text: "❌ No input. Provide text or reply to a media message.",
              ...channelInfo,
            };
            const sendOptions = {
              quoted,
            };
            return await sock.sendMessage(chatId, content, sendOptions);
          }
          length = Buffer.from(text3, "utf8");
          value4 = "text (" + length.length + " bytes)";
        }
        const joinedPath3 = path.join(joinedPath2, "rle_in_" + now);
        const joinedPath4 = path.join(joinedPath2, "rle_out_" + now + ".rle");
        fs.writeFileSync(joinedPath3, length);
        const content = {
          text: "🗜️ Compressing...",
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        const { stdout, stderr } = await promisifyResult(
          '"' + joinedPath + '" compress file "' + joinedPath3 + '"',
          {
            timeout: 60000,
            maxBuffer: 104857600,
          },
        );
        const trimmed = stdout.trim();
        fs.writeFileSync(joinedPath4, trimmed);
        let text3 = "";
        if (stderr) {
          const matchResult = stderr.match(
            /STATS\|original=(\d+)\|compressed=(\d+)\|ratio=(-?\d+)%/,
          );
          if (matchResult) {
            const number = parseInt(matchResult[1], 10);
            const length2 = trimmed.length;
            const value5 = number - length2;
            const formatted = ((1 - length2 / number) * 100).toFixed(1);
            text3 =
              value5 > 0
                ? "\n💾 Saved: " + Math.abs(value5).toLocaleString() + " bytes (" + formatted + "%)"
                : "\n⚠️ File grew by " +
                  Math.abs(value5).toLocaleString() +
                  " bytes (RLE not ideal for this data)";
          }
        }
        const sendOptions2 = {
          quoted,
        };
        await sock.sendMessage(
          chatId,
          {
            document: fs.readFileSync(joinedPath4),
            mimetype: "application/octet-stream",
            fileName: text2 + ".rle",
            caption:
              "🗜️ *RLE Compressed*\n\n" +
              ("📥 *Source:* " + value4 + text3 + "\n\n") +
              "_Reply with `.rle decompress` to restore_",
            ...channelInfo,
          },
          sendOptions2,
        );
        for (const filePath of [joinedPath3, joinedPath4]) {
          try {
            fs.unlinkSync(filePath);
          } catch {}
        }
      } else {
        let replace;
        if (value?.documentMessage) {
          const content = {
            text: "⏳ Reading compressed file...",
            ...channelInfo,
          };
          const sendOptions = {
            quoted,
          };
          await sock.sendMessage(chatId, content, sendOptions);
          const options = {
            documentMessage: value.documentMessage,
          };
          const options2 = {
            message: options,
          };
          const options22 = options2;
          const downloadMediaMessageResult = await downloadMediaMessage(options22, "buffer", {});
          replace = downloadMediaMessageResult.toString("utf8").trim();
        } else {
          replace = args.slice(1).join(" ").trim() || text;
        }
        if (!replace) {
          const content = {
            text: "❌ No compressed input. Reply to an .rle file or provide encoded text.",
            ...channelInfo,
          };
          const sendOptions = {
            quoted,
          };
          return await sock.sendMessage(chatId, content, sendOptions);
        }
        const content = {
          text: "📦 Decompressing...",
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        const joinedPath3 = path.join(joinedPath2, "rle_dec_in_" + now + ".txt");
        fs.writeFileSync(joinedPath3, replace);
        const { stdout, stderr } = await promisifyResult(
          '"' + joinedPath + '" decompress text "' + replace.replace(/"/g, '\\"') + '"',
          {
            timeout: 60000,
            maxBuffer: 104857600,
          },
        );
        if (stderr && !stdout) {
          const sendOptions2 = {
            quoted,
          };
          return await sock.sendMessage(
            chatId,
            {
              text: "❌ " + stderr.trim(),
              ...channelInfo,
            },
            sendOptions2,
          );
        }
        const stdout2 = stdout;
        const fromResult = Buffer.from(stdout2);
        const joinedPath4 = path.join(joinedPath2, "rle_decompressed_" + now);
        fs.writeFileSync(joinedPath4, fromResult);
        if (
          stdout2.length > 800 ||
          fromResult.some((item) => item < 9 || (item > 13 && item < 32))
        ) {
          const sendOptions2 = {
            quoted,
          };
          await sock.sendMessage(
            chatId,
            {
              document: fromResult,
              mimetype: "application/octet-stream",
              fileName: "rle_decompressed_" + now,
              caption:
                "📦 *RLE Decompressed*\n\n📤 *Size:* " +
                fromResult.length.toLocaleString() +
                " bytes",
              ...channelInfo,
            },
            sendOptions2,
          );
        } else {
          const sendOptions2 = {
            quoted,
          };
          await sock.sendMessage(
            chatId,
            {
              text: "📦 *RLE Decompressed*\n\n```\n" + stdout2.trim() + "\n```",
              ...channelInfo,
            },
            sendOptions2,
          );
        }
        for (const filePath of [joinedPath3, joinedPath4]) {
          try {
            fs.unlinkSync(filePath);
          } catch {}
        }
      }
    } catch (err) {
      const content = {
        text: "❌ Failed: " + err.message,
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
