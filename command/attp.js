// Powered by Mr Frank
const { spawn } = require("child_process");
const fs = require("fs");
const { writeExifVid } = require("../utils/exif.js");
module.exports = {
  command: "attp",
  aliases: ["texts", "textsticker"],
  category: "stickers",
  description: "Generate an animated sticker from text",
  usage: ".attp <text>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const joined = args.join(" ");
    if (!joined) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "Please provide text after the .attp command.",
        },
        sendOptions,
      );
    }
    try {
      const value = await fn2(joined);
      const writeExifVidResult = await writeExifVid(value, {
        packname: "SubZero MD",
        author: "SubZero MD",
      });
      const fileContents = fs.readFileSync(writeExifVidResult);
      try {
        fs.unlinkSync(writeExifVidResult);
      } catch {}
      const options = {
        sticker: fileContents,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options, sendOptions);
    } catch {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to generate the sticker locally.",
        },
        sendOptions,
      );
    }
  },
};
function fn(arg) {
  return new Promise((resolve, reject) => {
    const value =
      process.platform === "win32"
        ? "C:/Windows/Fonts/arialbd.ttf"
        : "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf";
    const callback = (replace) =>
      replace
        .replace(/\\/g, "\\\\")
        .replace(/:/g, "\\:")
        .replace(/'/g, "\\'")
        .replace(/\[/g, "\\[")
        .replace(/\]/g, "\\]")
        .replace(/%/g, "\\%");
    const callbackResult = callback(arg);
    const value2 =
      process.platform === "win32" ? value.replace(/\\/g, "/").replace(":", "\\:") : value;
    const items = [
      "-y",
      "-f",
      "lavfi",
      "-i",
      "color=c=#00000000:s=512x512",
      "-vf",
      "drawtext=fontfile='" +
        value2 +
        "':text='" +
        callbackResult +
        "':fontcolor=white:fontsize=56:borderw=2:bordercolor=black@0.6:x=(w-text_w)/2:y=(h-text_h)/2",
      "-frames:v",
      "1",
      "-f",
      "image2",
      "pipe:1",
    ];
    const process2 = spawn("ffmpeg", items);
    const items2 = [];
    const items3 = [];
    process2.stdout.on("data", (chunk) => items2.push(chunk));
    process2.stderr.on("data", (chunk) => items3.push(chunk));
    process2.on("error", reject);
    process2.on("close", (code) => {
      if (code === 0) {
        return resolve(Buffer.concat(items2));
      }
      reject(new Error(Buffer.concat(items3).toString() || "ffmpeg exited with code " + code));
    });
  });
}
function fn2(arg) {
  return new Promise((resolve, reject) => {
    const value =
      process.platform === "win32"
        ? "C:/Windows/Fonts/arialbd.ttf"
        : "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf";
    const callback = (replace) =>
      replace
        .replace(/\\/g, "\\\\")
        .replace(/:/g, "\\:")
        .replace(/,/g, "\\,")
        .replace(/'/g, "\\'")
        .replace(/\[/g, "\\[")
        .replace(/\]/g, "\\]")
        .replace(/%/g, "\\%");
    const callbackResult = callback(arg);
    const value2 =
      process.platform === "win32" ? value.replace(/\\/g, "/").replace(":", "\\:") : value;
    const count = 0.3;
    const count2 = 1.8;
    const text =
      "drawtext=fontfile='" +
      value2 +
      "':text='" +
      callbackResult +
      "':fontcolor=red:borderw=2:bordercolor=black@0.6:fontsize=56:x=(w-text_w)/2:y=(h-text_h)/2:enable='lt(mod(t," +
      count +
      "),0.1)'";
    const text2 =
      "drawtext=fontfile='" +
      value2 +
      "':text='" +
      callbackResult +
      "':fontcolor=blue:borderw=2:bordercolor=black@0.6:fontsize=56:x=(w-text_w)/2:y=(h-text_h)/2:enable='between(mod(t," +
      count +
      "),0.1,0.2)'";
    const text3 =
      "drawtext=fontfile='" +
      value2 +
      "':text='" +
      callbackResult +
      "':fontcolor=green:borderw=2:bordercolor=black@0.6:fontsize=56:x=(w-text_w)/2:y=(h-text_h)/2:enable='gte(mod(t," +
      count +
      "),0.2)'";
    const value3 = text + "," + text2 + "," + text3;
    const items = [
      "-y",
      "-f",
      "lavfi",
      "-i",
      "color=c=black:s=512x512:d=" + count2 + ":r=20",
      "-vf",
      value3,
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart+frag_keyframe+empty_moov",
      "-t",
      String(count2),
      "-f",
      "mp4",
      "pipe:1",
    ];
    const process2 = spawn("ffmpeg", items);
    const items2 = [];
    const items3 = [];
    process2.stdout.on("data", (chunk) => items2.push(chunk));
    process2.stderr.on("data", (chunk) => items3.push(chunk));
    process2.on("error", reject);
    process2.on("close", (code) => {
      if (code === 0) {
        return resolve(Buffer.concat(items2));
      }
      reject(new Error(Buffer.concat(items3).toString() || "ffmpeg exited with code " + code));
    });
  });
}
