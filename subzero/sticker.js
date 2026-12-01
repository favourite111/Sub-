// Powered by Mr Frank
const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const config = require("../config.js");
const fluent_ffmpeg = require("fluent-ffmpeg");
const ffmpeg = require("@ffmpeg-installer/ffmpeg");
const fs_extra = require("fs-extra");
const path = require("path");
const crypto = require("crypto");
const node_webpmux = require("node-webpmux");
const pino = require("pino");
fluent_ffmpeg.setFfmpegPath(ffmpeg.path);
const footer = config.footer;
const joinedPath = path.join(process.cwd(), "temp");
const pinoResult = pino({
  level: "silent",
});
if (!fs_extra.existsSync(joinedPath)) {
  fs_extra.mkdirSync(joinedPath, {
    recursive: true,
  });
}
function fileHelper(buffer) {
  return new Promise((resolve, reject) => {
    const joinedPath2 = path.join(
      joinedPath,
      crypto.randomBytes(6).readUIntLE(0, 6).toString(36) + ".mp4",
    );
    const joinedPath3 = path.join(
      joinedPath,
      crypto.randomBytes(6).readUIntLE(0, 6).toString(36) + ".webp",
    );
    fs_extra.writeFileSync(joinedPath2, buffer);
    fluent_ffmpeg(joinedPath2)
      .on("error", (error) => {
        fs_extra.unlinkSync(joinedPath2);
        reject(error);
      })
      .on("end", () => {
        const fileContents = fs_extra.readFileSync(joinedPath3);
        fs_extra.unlinkSync(joinedPath2);
        fs_extra.unlinkSync(joinedPath3);
        resolve(fileContents);
      })
      .addOutputOptions([
        "-vcodec",
        "libwebp",
        "-vf",
        "scale=512:512:force_original_aspect_ratio=decrease,format=rgba,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#00000000",
        "-loop",
        "0",
        "-preset",
        "default",
        "-an",
        "-vsync",
        "0",
        "-s",
        "512:512",
      ])
      .toFormat("webp")
      .save(joinedPath3);
  });
}
async function fn(arg, arg2, arg3) {
  try {
    const value = new node_webpmux.Image();
    await value.load(arg);
    const options = {
      "sticker-pack-id": crypto.randomBytes(32).toString("hex"),
      "sticker-pack-name": arg2,
      "sticker-pack-publisher": arg3,
      emojis: ["😊", "✨"],
    };
    const fromResult = Buffer.from([
      73, 73, 42, 0, 8, 0, 0, 0, 1, 0, 65, 87, 7, 0, 0, 0, 0, 0, 22, 0, 0, 0,
    ]);
    const fromResult2 = Buffer.from(JSON.stringify(options), "utf8");
    const concatResult = Buffer.concat([fromResult, fromResult2]);
    concatResult.writeUIntLE(fromResult2.length, 14, 4);
    value.exif = concatResult;
    return await value.save(null);
  } catch (err) {
    console.error("Error adding metadata:", err);
    return arg;
  }
}
module.exports = {
  command: "sticker",
  aliases: ["s", "stkr", "stickergif"],
  category: "sticker",
  description: "Create a sticker from an image or video",
  usage: ".sticker (reply to image/video)",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      const stanzaId = msg.message?.extendedTextMessage?.contextInfo?.stanzaId;
      if (!quotedMessage) {
        const content = {
          text: "❌",
          key: msg.key,
        };
        const options = {
          react: content,
        };
        await sock.sendMessage(chatId, options);
        const content2 = {
          text:
            "🎨 *Sticker Creator*\n\n❌ Please reply to an image or video.\n\nExample: Reply to any image with .sticker\n\n> " +
            footer,
        };
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(chatId, content2, sendOptions);
      }
      const imageMessage = quotedMessage.imageMessage;
      const videoMessage = quotedMessage.videoMessage;
      if (!imageMessage && !videoMessage) {
        const content = {
          text: "❌",
          key: msg.key,
        };
        const options = {
          react: content,
        };
        await sock.sendMessage(chatId, options);
        const content2 = {
          text: "❌ *Invalid Media*\n\nPlease reply to an image or video.\n\n> " + footer,
        };
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(chatId, content2, sendOptions);
      }
      const content = {
        text: "⏳",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const sendOptions = {
        quoted: msg,
      };
      const sentMessage = await sock.sendMessage(
        chatId,
        {
          text: "🎨 *Creating sticker...*\n\nPlease wait.",
        },
        sendOptions,
      );
      const options2 = {
        remoteJid: chatId,
        id: stanzaId,
        fromMe: false,
        participant:
          msg.message?.extendedTextMessage?.contextInfo?.participant || msg.key.participant,
      };
      const pollMessage = {
        key: options2,
        message: quotedMessage,
      };
      let downloadMediaMessageResult = await downloadMediaMessage(pollMessage, "buffer", {});
      if (!downloadMediaMessageResult) {
        throw new Error("Failed to download media");
      }
      if (videoMessage) {
        downloadMediaMessageResult = await fileHelper(downloadMediaMessageResult);
      }
      const text = args.join(" ") || config.packname || "❄️ SUBZERO-MD ❄️";
      const text2 = config.author || "ɱɾ ƒɾαɳƙ σƒc";
      const value = await fn(downloadMediaMessageResult, text, text2);
      const options3 = {
        delete: sentMessage.key,
      };
      await sock.sendMessage(chatId, options3);
      const options4 = {
        sticker: value,
      };
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options4, sendOptions2);
      const content2 = {
        text: "✅",
        key: msg.key,
      };
      const options5 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options5);
    } catch (err) {
      console.error("Sticker error:", err);
      const content = {
        text: "❌",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const content2 = {
        text:
          "❌ *Error:* " +
          err.message +
          "\n\nPlease try again with a different media.\n\n> " +
          footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content2, sendOptions);
    }
  },
};
