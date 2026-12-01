// Powered by Mr Frank
import { createRequire } from "module";
import fs from "fs";
import path from "path";
const value = createRequire(import.meta.url)("acrcloud");
import { downloadContentFromMessage } from "@whiskeysockets/baileys";
const value2 = new value({
  host: "identify-eu-west-1.acrcloud.com",
  access_key: "c33c767d683f78bd17d4bd4991955d81",
  access_secret: "bvgaIAEtADBTbLwiPGYlxupWqkNGIjT7J9Ag2vIu",
});
function fn(message) {
  const options = message.message || {};
  if (options.audioMessage) {
    return {
      msg: options.audioMessage,
      type: "audio",
      ext: ".mp3",
    };
  }
  if (options.videoMessage) {
    return {
      msg: options.videoMessage,
      type: "video",
      ext: ".mp4",
    };
  }
  const quotedMessage = options.extendedTextMessage?.contextInfo?.quotedMessage;
  if (!quotedMessage) {
    return null;
  }
  if (quotedMessage.audioMessage) {
    return {
      msg: quotedMessage.audioMessage,
      type: "audio",
      ext: ".mp3",
    };
  }
  if (quotedMessage.videoMessage) {
    return {
      msg: quotedMessage.videoMessage,
      type: "video",
      ext: ".mp4",
    };
  }
  return null;
}
async function fn2(arg, arg2) {
  const stream = await downloadContentFromMessage(arg, arg2);
  const items = [];
  for await (const value3 of stream) {
    items.push(value3);
  }
  return Buffer.concat(items);
}
export default {
  command: "shazam",
  aliases: ["whatmusic", "songid"],
  category: "info",
  description: "Identify a song from audio or video",
  usage: ".shazam (reply to audio or video)",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      const value3 = fn(msg);
      if (!value3) {
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "⚠️ *RESPOND TO AN AUDIO OR VIDEO*",
          },
          sendOptions,
        );
      }
      const buffer = await fn2(value3.msg, value3.type);
      const joinedPath = path.join(process.cwd(), "tmp");
      if (!fs.existsSync(joinedPath)) {
        fs.mkdirSync(joinedPath, {
          recursive: true,
        });
      }
      const joinedPath2 = path.join(joinedPath, "" + Date.now() + value3.ext);
      fs.writeFileSync(joinedPath2, buffer);
      const identifyResult = await value2.identify(fs.readFileSync(joinedPath2));
      fs.unlinkSync(joinedPath2);
      const { code, msg: msg2 } = identifyResult.status;
      if (code !== 0) {
        throw msg2;
      }
      const value4 = identifyResult.metadata.music?.[0];
      if (!value4) {
        throw new Error("No match found");
      }
      const trimmed = (
        "\n𝚁𝙴𝚂𝚄𝙻𝚃\n• 📌 *TITLE*: " +
        (value4.title || "NOT FOUND") +
        "\n• 👨‍🎤 *ARTIST*: " +
        (value4.artists?.map((name) => name.name).join(", ") || "NOT FOUND") +
        "\n• 💾 *ALBUM*: " +
        (value4.album?.name || "NOT FOUND") +
        "\n• 🌐 *GENRE*: " +
        (value4.genres?.map((name) => name.name).join(", ") || "NOT FOUND") +
        "\n• 📆 *RELEASE DATE*: " +
        (value4.release_date || "NOT FOUND") +
        "\n"
      ).trim();
      const content = {
        text: trimmed,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("[SHZ]", err);
      const content = {
        text: "❌ Error: " + err,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
