// Powered by Mr Frank
const callback = (delay) => new Promise((resolve) => setTimeout(resolve, delay));
const fs = require("fs");
const path = require("path");
const node_webpmux = require("node-webpmux");
const crypto = require("crypto");
const { exec } = require("child_process");
module.exports = {
  command: "tgstk",
  aliases: ["telegram", "tgsticker"],
  category: "stickers",
  description: "Download stickers from Telegram",
  usage: ".tgstk <telegram sticker URL>",
  async handler(sock, quoted, arg, arg2) {
    const { chatId, config, channelInfo } = arg2;
    try {
      if (!arg[0]) {
        const content = {
          text: "⚠️ Please enter the Telegram sticker URL!\n\nExample: .tgstk https://t.me/addstickers/Porcientoreal",
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        return;
      }
      if (!arg[0].match(/(https:\/\/t.me\/addstickers\/)/gi)) {
        const content = {
          text: "❌ Invalid URL! Make sure it's a Telegram sticker URL.",
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        return;
      }
      const replaced = arg[0].replace("https://t.me/addstickers/", "");
      const text = "7801479976:AAGuPL0a7kXXBYz6XUSR_ll2SR5V_W6oHl4";
      try {
        const response = await fetch(
          "https://api.telegram.org/bot" +
            text +
            "/getStickerSet?name=" +
            encodeURIComponent(replaced),
          {
            method: "GET",
            headers: {
              Accept: "application/json",
              "User-Agent": "Mozilla/5.0",
            },
          },
        );
        if (!response.ok) {
          throw new Error("HTTP error! status: " + response.status);
        }
        const jsonResult = await response.json();
        if (!jsonResult.ok || !jsonResult.result) {
          throw new Error("Invalid sticker pack or API response");
        }
        const content = {
          text:
            "📦 Found " + jsonResult.result.stickers.length + " stickers\n⏳ Starting download...",
          ...channelInfo,
        };
        const sendOptions = {
          quoted,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        const joinedPath = path.join(process.cwd(), "temp");
        if (!fs.existsSync(joinedPath)) {
          fs.mkdirSync(joinedPath, {
            recursive: true,
          });
        }
        let count = 0;
        for (let count2 = 0; count2 < jsonResult.result.stickers.length; count2++) {
          try {
            const value = jsonResult.result.stickers[count2];
            const file_id = value.file_id;
            const response2 = await fetch(
              "https://api.telegram.org/bot" + text + "/getFile?file_id=" + file_id,
            );
            if (!response2.ok) {
              continue;
            }
            const jsonResult2 = await response2.json();
            if (!jsonResult2.ok || !jsonResult2.result.file_path) {
              continue;
            }
            const value2 =
              "https://api.telegram.org/file/bot" + text + "/" + jsonResult2.result.file_path;
            const response3 = await fetch(value2);
            const fromResult = Buffer.from(await response3.arrayBuffer());
            const joinedPath2 = path.join(joinedPath, "temp_" + Date.now() + "_" + count2);
            const joinedPath3 = path.join(
              joinedPath,
              "sticker_" + Date.now() + "_" + count2 + ".webp",
            );
            fs.writeFileSync(joinedPath2, fromResult);
            const is_video = value.is_animated || value.is_video;
            const value3 = is_video
              ? 'ffmpeg -i "' +
                joinedPath2 +
                '" -vf "scale=512:512:force_original_aspect_ratio=decrease,fps=15,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#00000000" -c:v libwebp -preset default -loop 0 -vsync 0 -pix_fmt yuva420p -quality 75 -compression_level 6 "' +
                joinedPath3 +
                '"'
              : 'ffmpeg -i "' +
                joinedPath2 +
                '" -vf "scale=512:512:force_original_aspect_ratio=decrease,format=rgba,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#00000000" -c:v libwebp -preset default -loop 0 -vsync 0 -pix_fmt yuva420p -quality 75 -compression_level 6 "' +
                joinedPath3 +
                '"';
            await new Promise((resolve, reject) => {
              exec(value3, (arg3) => {
                if (arg3) {
                  console.error("FFmpeg error:", arg3);
                  reject(arg3);
                } else {
                  resolve(undefined);
                }
              });
            });
            const fileContents = fs.readFileSync(joinedPath3);
            const value4 = new node_webpmux.Image();
            await value4.load(fileContents);
            const options = {
              "sticker-pack-id": crypto.randomBytes(32).toString("hex"),
              "sticker-pack-name": config.packname,
              emojis: value.emoji ? [value.emoji] : ["🤖"],
            };
            const fromResult2 = Buffer.from([
              73, 73, 42, 0, 8, 0, 0, 0, 1, 0, 65, 87, 7, 0, 0, 0, 0, 0, 22, 0, 0, 0,
            ]);
            const fromResult3 = Buffer.from(JSON.stringify(options), "utf8");
            const concatResult = Buffer.concat([fromResult2, fromResult3]);
            concatResult.writeUIntLE(fromResult3.length, 14, 4);
            value4.exif = concatResult;
            const saveResult = await value4.save(null);
            const options2 = {
              sticker: saveResult,
              ...channelInfo,
            };
            await sock.sendMessage(chatId, options2);
            count++;
            await callback(1000);
            try {
              fs.unlinkSync(joinedPath2);
              fs.unlinkSync(joinedPath3);
            } catch (err) {
              console.error("Error cleaning up temp files:", err);
            }
          } catch (err) {
            console.error("Error processing sticker " + count2 + ":", err);
            continue;
          }
        }
        const content2 = {
          text:
            "✅ Successfully downloaded " +
            count +
            "/" +
            jsonResult.result.stickers.length +
            " stickers!",
          ...channelInfo,
        };
        const sendOptions2 = {
          quoted,
        };
        await sock.sendMessage(chatId, content2, sendOptions2);
      } catch (err) {
        throw new Error("Failed to process sticker pack: " + err.message);
      }
    } catch (err) {
      console.error("Error in stickertelegram command:", err);
      const content = {
        text: "❌ Failed to process Telegram stickers!\nMake sure:\n1. The URL is correct\n2. The sticker pack exists\n3. The sticker pack is public",
        ...channelInfo,
      };
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
