// Powered by Mr Frank
import { fileURLToPath } from "url";
import { dirname } from "path";
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
import fs from "fs";
import path from "path";
import { spawn } from "child_process";
function ffmpeg(buffer, args = [], extension = "", extension2 = "") {
  return new Promise(async (resolve, cb) => {
    try {
      const joinedPath = path.join(process.cwd(), "temp", +new Date() + "." + extension);
      const filePath = joinedPath + "." + extension2;
      await fs.promises.writeFile(joinedPath, buffer);
      spawn("ffmpeg", ["-y", "-i", joinedPath, ...args, filePath])
        .on("error", cb)
        .on("close", async (code) => {
          try {
            await fs.promises.unlink(joinedPath);
            if (code !== 0) {
              return cb(code);
            }
            resolve(await fs.promises.readFile(filePath));
            await fs.promises.unlink(filePath);
          } catch (err) {
            cb(err);
          }
        });
    } catch (err) {
      cb(err);
    }
  });
}
function toAudio(arg, arg2) {
  return ffmpeg(arg, ["-vn", "-ac", "2", "-b:a", "128k", "-ar", "44100", "-f", "mp3"], arg2, "mp3");
}
function toPTT(arg, arg2) {
  return ffmpeg(
    arg,
    ["-vn", "-c:a", "libopus", "-b:a", "128k", "-vbr", "on", "-compression_level", "10"],
    arg2,
    "opus",
  );
}
function toVideo(arg, arg2) {
  return ffmpeg(
    arg,
    [
      "-c:v",
      "libx264",
      "-c:a",
      "aac",
      "-ab",
      "128k",
      "-ar",
      "44100",
      "-crf",
      "32",
      "-preset",
      "slow",
    ],
    arg2,
    "mp4",
  );
}
export { toAudio, toPTT, toVideo, ffmpeg };
