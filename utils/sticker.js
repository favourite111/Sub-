// Powered by Mr Frank
const { Sticker, StickerTypes } = require("wa-sticker-formatter");
const path = require("path");
const crypto = require("crypto");
const node_webpmux = require("node-webpmux");
const config = require("../config.js");
const dirnameResult = path.dirname(__filename);
const dirPath = path.join(process.cwd(), "temp");
async function sticker(arg, arg2, arg3, arg4) {
  try {
    const response = await fetch(arg2);
    const fromResult = Buffer.from(await response.arrayBuffer());
    const options = {
      pack: config.packname || "SubZero MD",
      author: config.author || "Mr Frank OFC",
      type: StickerTypes.DEFAULT,
    };
    return await new Sticker(fromResult, options).toBuffer();
  } catch (err) {
    console.error("Error in sticker creation:", err);
    return null;
  }
}
async function sticker2(arg, arg2) {
  const arg3 = arg2 || arg;
  const options = {
    type: StickerTypes.DEFAULT,
  };
  return await new Sticker(arg3, options).toBuffer();
}
async function sticker3(arg, arg2, arg3, arg4) {
  const arg5 = arg2 || arg;
  const options = {
    pack: arg3,
    author: arg4,
    type: StickerTypes.DEFAULT,
  };
  return await new Sticker(arg5, options).toBuffer();
}
async function sticker4(arg, arg2) {
  const arg3 = arg2 || arg;
  const options = {
    type: StickerTypes.DEFAULT,
  };
  return await new Sticker(arg3, options).toBuffer();
}
async function sticker5(arg, arg2, arg3, arg4, arg5 = [""], arg6 = {}) {
  const arg7 = arg2 || arg;
  const options = {
    pack: arg3 || config.packname,
    author: arg4 || config.author,
    type: StickerTypes.DEFAULT,
    categories: arg5,
    ...arg6,
  };
  return await new Sticker(arg7, options).toBuffer();
}
async function sticker6(arg, arg2) {
  const arg3 = arg2 || arg;
  const options = {
    type: StickerTypes.FULL,
  };
  return await new Sticker(arg3, options).toBuffer();
}
async function addExif(arg, arg2, arg3, arg4 = [""], arg5 = {}) {
  const value = new node_webpmux.Image();
  const randomBytes = crypto.randomBytes(32).toString("hex");
  const options = {
    "sticker-pack-id": randomBytes,
    "sticker-pack-name": arg2,
    "sticker-pack-publisher": arg3,
    emojis: arg4,
    ...arg5,
  };
  const options2 = options;
  const fromResult = Buffer.from([
    73, 73, 42, 0, 8, 0, 0, 0, 1, 0, 65, 87, 7, 0, 0, 0, 0, 0, 22, 0, 0, 0,
  ]);
  const fromResult2 = Buffer.from(JSON.stringify(options2), "utf8");
  const concatResult = Buffer.concat([fromResult, fromResult2]);
  concatResult.writeUIntLE(fromResult2.length, 14, 4);
  await value.load(arg);
  value.exif = concatResult;
  return await value.save(null);
}
const support = {
  ffmpeg: true,
  ffprobe: true,
  ffmpegWebp: true,
  convert: true,
  magick: false,
  gm: false,
  find: false,
};
module.exports.sticker = sticker;
module.exports.sticker2 = sticker2;
module.exports.sticker3 = sticker3;
module.exports.sticker4 = sticker4;
module.exports.sticker5 = sticker5;
module.exports.sticker6 = sticker6;
module.exports.addExif = addExif;
module.exports.support = support;
