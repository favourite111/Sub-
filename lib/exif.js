// Powered by Mr Frank
import { Sticker, StickerTypes } from "wa-sticker-formatter";
import path from "path";
import { tmpdir } from "os";
import crypto from "crypto";
import fs from "fs";
function fn() {
  return path.join(tmpdir(), crypto.randomBytes(6).readUIntLE(0, 6).toString(36) + ".webp");
}
export async function imageToWebp(arg) {
  const options = {
    type: StickerTypes.DEFAULT,
  };
  return await new Sticker(arg, options).toBuffer();
}
export async function videoToWebp(arg) {
  const options = {
    type: StickerTypes.DEFAULT,
  };
  return await new Sticker(arg, options).toBuffer();
}
export async function writeExifImg(arg, arg2) {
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
export async function writeExifVid(arg, arg2) {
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
export async function writeExif(arg, arg2) {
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
