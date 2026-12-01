// Powered by Mr Frank
const config = require("../config.js");
const { igdl } = require("ruhend-scraper");
const axios = require("axios");
const { exec } = require("child_process");
const fs = require("fs");
const path = require("path");
const node_webpmux = require("node-webpmux");
const crypto = require("crypto");
async function ensureDataFile(data, arg, arg2) {
  const dirPath = path.join(process.cwd(), "temp");
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, {
      recursive: true,
    });
  }
  const joinedPath2 = path.join(
    dirPath,
    "igs_" + Date.now() + "_" + Math.random().toString(36).slice(2),
  );
  const value = arg ? joinedPath2 + ".mp4" : joinedPath2 + ".jpg";
  const joinedPath3 = path.join(
    dirPath,
    "igs_out_" + Date.now() + "_" + Math.random().toString(36).slice(2) + ".webp",
  );
  fs.writeFileSync(value, data);
  const items = [];
  const callback = (filePath) => {
    if (!filePath) {
      return;
    }
    items.push(filePath);
    setTimeout(() => {
      try {
        fs.unlinkSync(filePath);
      } catch {}
    }, 5000);
  };
  const text = "crop=min(iw\\,ih):min(iw\\,ih),scale=512:512";
  const text2 =
    "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#00000000";
  let command;
  if (arg) {
    const flag = data.length > 5242880;
    if (arg2) {
      if (flag) {
        command =
          'ffmpeg -y -i "' +
          value +
          '" -t 2 -vf "crop=min(iw\\,ih):min(iw\\,ih),scale=512:512,fps=8" -c:v libwebp -preset default -loop 0 -vsync 0 -pix_fmt yuva420p -quality 30 -compression_level 6 -b:v 100k -max_muxing_queue_size 1024 "' +
          joinedPath3 +
          '"';
      } else {
        command =
          'ffmpeg -y -i "' +
          value +
          '" -t 3 -vf "crop=min(iw\\,ih):min(iw\\,ih),scale=512:512,fps=12" -c:v libwebp -preset default -loop 0 -vsync 0 -pix_fmt yuva420p -quality 50 -compression_level 6 -b:v 150k -max_muxing_queue_size 1024 "' +
          joinedPath3 +
          '"';
      }
    } else if (flag) {
      command =
        'ffmpeg -y -i "' +
        value +
        '" -t 2 -vf "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#00000000,fps=8" -c:v libwebp -preset default -loop 0 -vsync 0 -pix_fmt yuva420p -quality 35 -compression_level 6 -b:v 100k -max_muxing_queue_size 1024 "' +
        joinedPath3 +
        '"';
    } else {
      command =
        'ffmpeg -y -i "' +
        value +
        '" -t 3 -vf "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#00000000,fps=12" -c:v libwebp -preset default -loop 0 -vsync 0 -pix_fmt yuva420p -quality 45 -compression_level 6 -b:v 150k -max_muxing_queue_size 1024 "' +
        joinedPath3 +
        '"';
    }
  } else {
    const text3 = (arg2 ? text : text2) + ",format=rgba";
    command =
      'ffmpeg -y -i "' +
      value +
      '" -vf "' +
      text3 +
      '" -c:v libwebp -preset default -loop 0 -vsync 0 -pix_fmt yuva420p -quality 20 -compression_level 6 "' +
      joinedPath3 +
      '"';
  }
  await new Promise((resolve, reject) => {
    exec(command, (arg3) => {
      if (arg3) {
        return reject(arg3);
      }
      resolve(undefined);
    });
  });
  let fileContents = fs.readFileSync(joinedPath3);
  callback(joinedPath3);
  if (arg && fileContents.length > 1024000) {
    try {
      const joinedPath4 = path.join(
        dirPath,
        "igs_out2_" + Date.now() + "_" + Math.random().toString(36).slice(2) + ".webp",
      );
      const value2 = arg2
        ? 'ffmpeg -y -i "' +
          value +
          '" -t 2 -vf "crop=min(iw\\,ih):min(iw\\,ih),scale=512:512,fps=8" -c:v libwebp -preset default -loop 0 -vsync 0 -pix_fmt yuva420p -quality 30 -compression_level 6 -b:v 100k -max_muxing_queue_size 1024 "' +
          joinedPath4 +
          '"'
        : 'ffmpeg -y -i "' +
          value +
          '" -t 2 -vf "scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#00000000,fps=8" -c:v libwebp -preset default -loop 0 -vsync 0 -pix_fmt yuva420p -quality 35 -compression_level 6 -b:v 100k -max_muxing_queue_size 1024 "' +
          joinedPath4 +
          '"';
      await new Promise((resolve, reject) => {
        exec(value2, (arg3) => (arg3 ? reject(arg3) : resolve(undefined)));
      });
      if (fs.existsSync(joinedPath4)) {
        fileContents = fs.readFileSync(joinedPath4);
        callback(joinedPath4);
      }
    } catch {}
  }
  const value2 = new node_webpmux.Image();
  await value2.load(fileContents);
  const options = {
    "sticker-pack-id": crypto.randomBytes(32).toString("hex"),
    "sticker-pack-name": config.packname || "MegaBot",
    emojis: ["📸"],
  };
  const fromResult = Buffer.from([
    73, 73, 42, 0, 8, 0, 0, 0, 1, 0, 65, 87, 7, 0, 0, 0, 0, 0, 22, 0, 0, 0,
  ]);
  const fromResult2 = Buffer.from(JSON.stringify(options), "utf8");
  const concatResult = Buffer.concat([fromResult, fromResult2]);
  concatResult.writeUIntLE(fromResult2.length, 14, 4);
  value2.exif = concatResult;
  let saveResult = await value2.save(null);
  if (saveResult.length > 921600) {
    try {
      const joinedPath4 = path.join(
        dirPath,
        "igs_out3_" + Date.now() + "_" + Math.random().toString(36).slice(2) + ".webp",
      );
      const value3 = arg2
        ? "crop=min(iw\\,ih):min(iw\\,ih),scale=320:320" + (arg ? ",fps=8" : "")
        : "scale=320:320:force_original_aspect_ratio=decrease,pad=320:320:(ow-iw)/2:(oh-ih)/2:color=#00000000" +
          (arg ? ",fps=8" : "");
      const text3 =
        'ffmpeg -y -i "' +
        value +
        '" ' +
        (arg ? "-t 2" : "") +
        ' -vf "' +
        value3 +
        '" -c:v libwebp -preset default -loop 0 -vsync 0 -pix_fmt yuva420p -quality ' +
        (arg ? 28 : 65) +
        ' -compression_level 6 -b:v 80k -max_muxing_queue_size 1024 "' +
        joinedPath4 +
        '"';
      await new Promise((resolve, reject) => {
        exec(text3, (arg3) => (arg3 ? reject(arg3) : resolve(undefined)));
      });
      if (fs.existsSync(joinedPath4)) {
        const fileContents2 = fs.readFileSync(joinedPath4);
        const value4 = new node_webpmux.Image();
        await value4.load(fileContents2);
        const options2 = {
          "sticker-pack-id": crypto.randomBytes(32).toString("hex"),
          "sticker-pack-name": config.packname || "MegaBot",
          emojis: ["📸"],
        };
        const fromResult3 = Buffer.from([
          73, 73, 42, 0, 8, 0, 0, 0, 1, 0, 65, 87, 7, 0, 0, 0, 0, 0, 22, 0, 0, 0,
        ]);
        const fromResult4 = Buffer.from(JSON.stringify(options2), "utf8");
        const concatResult2 = Buffer.concat([fromResult3, fromResult4]);
        concatResult2.writeUIntLE(fromResult4.length, 14, 4);
        value4.exif = concatResult2;
        saveResult = await value4.save(null);
        callback(joinedPath4);
      }
    } catch {}
  }
  callback(value);
  return saveResult;
}
async function fn(arg) {
  try {
    const requestOptions = {
      responseType: "arraybuffer",
      headers: {},
      timeout: 30000,
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
      decompress: true,
      validateStatus: (arg2) => arg2 >= 200 && arg2 < 400,
    };
    requestOptions.headers["User-Agent"] = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";
    requestOptions.headers.Accept = "*/*";
    requestOptions.headers["Accept-Encoding"] = "identity";
    const cached = await axios.get(arg, requestOptions);
    return Buffer.from(cached.data);
  } catch (err) {
    try {
      const requestOptions = {
        responseType: "stream",
        headers: {},
        timeout: 40000,
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
        validateStatus: (arg2) => arg2 >= 200 && arg2 < 400,
      };
      requestOptions.headers["User-Agent"] =
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36";
      requestOptions.headers.Accept = "*/*";
      requestOptions.headers["Accept-Encoding"] = "identity";
      const cached = await axios.get(arg, requestOptions);
      const items = [];
      await new Promise((resolve, reject) => {
        cached.data.on("data", (chunk) => items.push(chunk));
        cached.data.on("end", resolve);
        cached.data.on("error", reject);
      });
      return Buffer.concat(items);
    } catch (err2) {
      console.error(
        "Both axios download attempts failed:",
        err?.message || err,
        err2?.message || err2,
      );
      throw err2;
    }
  }
}
async function fileHelper2(buffer, arg, arg2) {
  const dirPath = path.join(process.cwd(), "temp");
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, {
      recursive: true,
    });
  }
  const joinedPath2 = path.join(dirPath, "mini_" + Date.now() + "." + (arg ? "mp4" : "jpg"));
  const joinedPath3 = path.join(dirPath, "mini_out_" + Date.now() + ".webp");
  fs.writeFileSync(joinedPath2, buffer);
  const value = arg2
    ? "crop=min(iw\\,ih):min(iw\\,ih),scale=256:256" + (arg ? ",fps=6" : "")
    : "scale=256:256:force_original_aspect_ratio=decrease,pad=256:256:(ow-iw)/2:(oh-ih)/2:color=#00000000" +
      (arg ? ",fps=6" : "");
  const text =
    'ffmpeg -y -i "' +
    joinedPath2 +
    '" ' +
    (arg ? "-t 2" : "") +
    ' -vf "' +
    value +
    '" -c:v libwebp -preset default -loop 0 -pix_fmt yuva420p -quality 10 -compression_level 6 -b:v 40k "' +
    joinedPath3 +
    '"';
  await new Promise((resolve, reject) => {
    exec(text, (arg3) => (arg3 ? reject(arg3) : resolve(undefined)));
  });
  if (!fs.existsSync(joinedPath3)) {
    try {
      fs.unlinkSync(joinedPath2);
    } catch {}
    return null;
  }
  const fileContents = fs.readFileSync(joinedPath3);
  const value2 = new node_webpmux.Image();
  await value2.load(fileContents);
  const options = {
    "sticker-pack-id": crypto.randomBytes(32).toString("hex"),
    "sticker-pack-name": config.packname || "MegaBot",
    emojis: ["📸"],
  };
  const fromResult = Buffer.from([
    73, 73, 42, 0, 8, 0, 0, 0, 1, 0, 65, 87, 7, 0, 0, 0, 0, 0, 22, 0, 0, 0,
  ]);
  const fromResult2 = Buffer.from(JSON.stringify(options), "utf8");
  const concatResult = Buffer.concat([fromResult, fromResult2]);
  concatResult.writeUIntLE(fromResult2.length, 14, 4);
  value2.exif = concatResult;
  const saveResult = await value2.save(null);
  try {
    fs.unlinkSync(joinedPath2);
  } catch {}
  try {
    fs.unlinkSync(joinedPath3);
  } catch {}
  return saveResult;
}
module.exports = {
  command: "igs",
  aliases: ["igsticker", "instasticker"],
  category: "stickers",
  description: "Convert Instagram post/reel to sticker",
  usage: ".igs <instagram URL>",
  async handler(sock, msg, args, extra) {
    const { chatId, channelInfo } = extra;
    try {
      const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text || "";
      const matchResult = text.match(/https?:\/\/\S+/);
      if (!matchResult) {
        const content = {
          text: "Send an Instagram post/reel link.\nUsage: .igs <url>",
          ...channelInfo,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        return;
      }
      const content = {
        text: "🔄",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const catchResult = await igdl(matchResult[0]).catch(() => null);
      if (!catchResult || !catchResult.data) {
        const content2 = {
          text: "❌ Failed to fetch media from Instagram link.",
          ...channelInfo,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content2, sendOptions);
        return;
      }
      const filtered = (catchResult?.data || []).filter((item) => item && item.url);
      const seen = new Set();
      const items = [];
      for (const url of filtered) {
        if (!seen.has(url.url)) {
          seen.add(url.url);
          items.push(url);
        }
      }
      if (items.length === 0) {
        const content2 = {
          text: "❌ No media found at the provided link.",
          ...channelInfo,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, content2, sendOptions);
        return;
      }
      const minResult = Math.min(items.length, 10);
      const set2 = new Set();
      for (let count = 0; count < minResult; count++) {
        try {
          const value = items[count];
          const url = value.url;
          const testResult = value?.type === "video" || /\.(mp4|mov|avi|mkv|webm)$/i.test(url);
          const value2 = await fn(url);
          const { createHash } = require("crypto");
          const digestResult = createHash("sha1").update(value2).digest("hex");
          if (set2.has(digestResult)) {
            continue;
          }
          set2.add(digestResult);
          let value3 = await fileHelper2(value2, testResult, false);
          if (!value3) {
            value3 = await ensureDataFile(value2, testResult, false);
          }
          const options2 = {
            sticker: value3,
            ...channelInfo,
          };
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, options2, sendOptions);
          if (count < minResult - 1) {
            await new Promise((resolve) => setTimeout(resolve, 800));
          }
        } catch (err) {
          console.error("IGS item error:", err);
        }
      }
    } catch (err) {
      console.error("Error in igs command:", err);
      const content = {
        text: "Failed to create sticker from Instagram link.",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
