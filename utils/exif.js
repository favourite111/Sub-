// Powered by Mr Frank
const { Sticker, StickerTypes } = require("wa-sticker-formatter");
const path = require("path");
const { tmpdir } = require("os");
const crypto = require("crypto");
const fs = require("fs");
function fn() {
  return path.join(tmpdir(), crypto.randomBytes(6).readUIntLE(0, 6).toString(36) + ".webp");
}
async function imageToWebp(arg) {
  const options = {
    type: StickerTypes.DEFAULT,
  };
  return await new Sticker(arg, options).toBuffer();
}
async function videoToWebp(arg) {
  const options = {
    type: StickerTypes.DEFAULT,
  };
  return await new Sticker(arg, options).toBuffer();
}
async function writeExifImg(arg, arg2) {
  const options = {
    pack: arg2.packname,
    author: arg2.author,
    categories: arg2.categories || [""],
    type: StickerTypes.DEFAULT,
  };
  const toBufferResult = await new Sticker(arg, options).toBuffer();
  const filePath = fn();
  fs.writeFileSync(filePath, toBufferResult);
  return filePath;
}
async function writeExifVid(arg, arg2) {
  const options = {
    pack: arg2.packname,
    author: arg2.author,
    categories: arg2.categories || [""],
    type: StickerTypes.DEFAULT,
  };
  const toBufferResult = await new Sticker(arg, options).toBuffer();
  const filePath = fn();
  fs.writeFileSync(filePath, toBufferResult);
  return filePath;
}
async function writeExif(arg, arg2) {
  const value = /webp|image|video/.test(arg.mimetype) ? arg.data : null;
  if (!value) {
    return null;
  }
  const options = {
    pack: arg2.packname,
    author: arg2.author,
    categories: arg2.categories || [""],
    type: StickerTypes.DEFAULT,
  };
  const toBufferResult = await new Sticker(value, options).toBuffer();
  const filePath = fn();
  fs.writeFileSync(filePath, toBufferResult);
  return filePath;
}
module.exports.imageToWebp = imageToWebp;
module.exports.videoToWebp = videoToWebp;
module.exports.writeExifImg = writeExifImg;
module.exports.writeExifVid = writeExifVid;
module.exports.writeExif = writeExif;
