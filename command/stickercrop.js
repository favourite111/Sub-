// Powered by Mr Frank
const config = require("../config.js");
const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const { exec } = require("child_process");
const fs = require("fs");
const path = require("path");
const node_webpmux = require("node-webpmux");
const crypto = require("crypto");
async function stickercropFromBuffer(length, arg) {
  const joinedPath = path.join(process.cwd(), "temp");
  if (!fs.existsSync(joinedPath)) {
    fs.mkdirSync(joinedPath, {
      recursive: true,
    });
  }
  const joinedPath2 = path.join(joinedPath, "cropbuf_" + Date.now());
  const joinedPath3 = path.join(joinedPath, "cropbuf_out_" + Date.now() + ".webp");
  fs.writeFileSync(joinedPath2, length);
  const number = length.length / 1024;
  const flag = number > 5000;
  let command;
  if (arg) {
    if (flag) {
      command =
        'ffmpeg -y -i "' +
        joinedPath2 +
        '" -t 2 -vf "crop=min(iw\\,ih):min(iw\\,ih),scale=512:512,fps=8" -c:v libwebp -preset default -loop 0 -vsync 0 -pix_fmt yuva420p -quality 30 -compression_level 6 -b:v 100k -max_muxing_queue_size 1024 "' +
        joinedPath3 +
        '"';
    } else {
      command =
        'ffmpeg -y -i "' +
        joinedPath2 +
        '" -t 3 -vf "crop=min(iw\\,ih):min(iw\\,ih),scale=512:512,fps=12" -c:v libwebp -preset default -loop 0 -vsync 0 -pix_fmt yuva420p -quality 50 -compression_level 6 -b:v 150k -max_muxing_queue_size 1024 "' +
        joinedPath3 +
        '"';
    }
  } else {
    command =
      'ffmpeg -y -i "' +
      joinedPath2 +
      '" -vf "crop=min(iw\\,ih):min(iw\\,ih),scale=256:256" -c:v libwebp -quality 15 -compression_level 6 "' +
      joinedPath3 +
      '"';
  }
  await new Promise((resolve, reject) => {
    exec(command, (arg2) => {
      if (arg2) {
        return reject(arg2);
      }
      resolve(undefined);
    });
  });
  const fileContents = fs.readFileSync(joinedPath3);
  const value = new node_webpmux.Image();
  await value.load(fileContents);
  const options = {
    "sticker-pack-id": crypto.randomBytes(32).toString("hex"),
    "sticker-pack-name": config.packname || "SubZero MD",
    emojis: ["✂️"],
  };
  const fromResult = Buffer.from([
    73, 73, 42, 0, 8, 0, 0, 0, 1, 0, 65, 87, 7, 0, 0, 0, 0, 0, 22, 0, 0, 0,
  ]);
  const fromResult2 = Buffer.from(JSON.stringify(options), "utf8");
  const concatResult = Buffer.concat([fromResult, fromResult2]);
  concatResult.writeUIntLE(fromResult2.length, 14, 4);
  value.exif = concatResult;
  const saveResult = await value.save(null);
  try {
    fs.unlinkSync(joinedPath2);
    fs.unlinkSync(joinedPath3);
  } catch {}
  return saveResult;
}
module.exports = {
  command: "crop",
  aliases: ["stickercrop", "scrop"],
  category: "stickers",
  description: "Crop image/video/sticker to circle sticker",
  usage: ".crop (reply to image/video/sticker)",
  async handler(sock, message, args, arg) {
    const { chatId, channelInfo } = arg;
    const message2 = message;
    let message3 = message;
    if (message.message?.extendedTextMessage?.contextInfo?.quotedMessage) {
      const contextInfo = message.message.extendedTextMessage.contextInfo;
      const options = {
        remoteJid: chatId,
        id: contextInfo.stanzaId,
        participant: contextInfo.participant,
      };
      const pollMessage = {
        key: options,
        message: contextInfo.quotedMessage,
      };
      message3 = pollMessage;
    }
    const stickerMessage =
      message3.message?.imageMessage ||
      message3.message?.videoMessage ||
      message3.message?.documentMessage ||
      message3.message?.stickerMessage;
    if (!stickerMessage) {
      const content = {
        text: "Please reply to an image/video/sticker with .crop, or send an image/video/sticker with .crop as the caption.",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: message2,
      };
      await sock.sendMessage(chatId, content, sendOptions);
      return;
    }
    try {
      const options = {
        logger: undefined,
        reuploadRequest: sock.updateMediaMessage,
      };
      const downloadMediaMessageResult = await downloadMediaMessage(
        message3,
        "buffer",
        {},
        options,
      );
      if (!downloadMediaMessageResult) {
        const content = {
          text: "Failed to download media. Please try again.",
          ...channelInfo,
        };
        const sendOptions = {
          quoted: message2,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        return;
      }
      const joinedPath = path.join(process.cwd(), "temp");
      if (!fs.existsSync(joinedPath)) {
        fs.mkdirSync(joinedPath, {
          recursive: true,
        });
      }
      const joinedPath2 = path.join(joinedPath, "temp_" + Date.now());
      const joinedPath3 = path.join(joinedPath, "crop_" + Date.now() + ".webp");
      fs.writeFileSync(joinedPath2, downloadMediaMessageResult);
      const value =
        stickerMessage.mimetype?.includes("gif") ||
        stickerMessage.mimetype?.includes("video") ||
        stickerMessage.seconds > 0;
      const number = downloadMediaMessageResult.length / 1024;
      const flag = number > 5000;
      let command;
      if (value) {
        if (flag) {
          command =
            'ffmpeg -i "' +
            joinedPath2 +
            '" -t 2 -vf "crop=min(iw\\,ih):min(iw\\,ih),scale=512:512,fps=8" -c:v libwebp -preset default -loop 0 -vsync 0 -pix_fmt yuva420p -quality 30 -compression_level 6 -b:v 100k -max_muxing_queue_size 1024 "' +
            joinedPath3 +
            '"';
        } else {
          command =
            'ffmpeg -i "' +
            joinedPath2 +
            '" -t 3 -vf "crop=min(iw\\,ih):min(iw\\,ih),scale=512:512,fps=12" -c:v libwebp -preset default -loop 0 -vsync 0 -pix_fmt yuva420p -quality 50 -compression_level 6 -b:v 150k -max_muxing_queue_size 1024 "' +
            joinedPath3 +
            '"';
        }
      } else {
        command =
          'ffmpeg -i "' +
          joinedPath2 +
          '" -vf "crop=min(iw\\,ih):min(iw\\,ih),scale=512:512,format=rgba" -c:v libwebp -preset default -loop 0 -vsync 0 -pix_fmt yuva420p -quality 75 -compression_level 6 "' +
          joinedPath3 +
          '"';
      }
      await new Promise((resolve, reject) => {
        exec(command, (arg2, arg3, arg4) => {
          if (arg2) {
            console.error("FFmpeg error:", arg2);
            console.error("FFmpeg stderr:", arg4);
            reject(arg2);
          } else {
            console.log("FFmpeg stdout:", arg3);
            resolve(undefined);
          }
        });
      });
      if (!fs.existsSync(joinedPath3)) {
        throw new Error("FFmpeg failed to create output file");
      }
      const stats = fs.statSync(joinedPath3);
      if (stats.size === 0) {
        throw new Error("FFmpeg created empty output file");
      }
      const fileContents = fs.readFileSync(joinedPath3);
      const number2 = fileContents.length / 1024;
      console.log("Final sticker size: " + Math.round(number2) + " KB");
      if (number2 > 1000) {
        console.log(
          "⚠️ Warning: Sticker size (" +
            Math.round(number2) +
            " KB) exceeds recommended limit but will be sent anyway",
        );
      }
      const value2 = new node_webpmux.Image();
      await value2.load(fileContents);
      const options2 = {
        "sticker-pack-id": crypto.randomBytes(32).toString("hex"),
        "sticker-pack-name": config.packname || "MegaBot",
        emojis: ["✂️"],
      };
      const fromResult = Buffer.from([
        73, 73, 42, 0, 8, 0, 0, 0, 1, 0, 65, 87, 7, 0, 0, 0, 0, 0, 22, 0, 0, 0,
      ]);
      const fromResult2 = Buffer.from(JSON.stringify(options2), "utf8");
      const concatResult = Buffer.concat([fromResult, fromResult2]);
      concatResult.writeUIntLE(fromResult2.length, 14, 4);
      value2.exif = concatResult;
      const saveResult = await value2.save(null);
      const options3 = {
        sticker: saveResult,
        ...channelInfo,
      };
      const sendOptions = {
        quoted: message2,
      };
      await sock.sendMessage(chatId, options3, sendOptions);
      try {
        fs.unlinkSync(joinedPath2);
        fs.unlinkSync(joinedPath3);
      } catch (err) {
        console.error("Error cleaning up temp files:", err);
      }
    } catch (err) {
      console.error("Error in stickercrop command:", err);
      const content = {
        text: "Failed to crop sticker! Try with an image.",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: message2,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
  stickercropFromBuffer,
};
module.exports.stickercropFromBuffer = stickercropFromBuffer;
