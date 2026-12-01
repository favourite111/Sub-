// Powered by Mr Frank
const { Sticker, StickerTypes } = require("wa-sticker-formatter");
const config = require("../config.js");
const axios = require("axios");
const fs_extra = require("fs-extra");
const path = require("path");
const footer = config.footer;
const text = "https://i.postimg.cc/XNTmcqZ3/subzero-menu.png";
const dirPath = path.join(process.cwd(), "temp");
if (!fs_extra.existsSync(dirPath)) {
  fs_extra.mkdirSync(dirPath, {
    recursive: true,
  });
}
module.exports = {
  command: "tgs",
  aliases: ["tgsticker", "telegramsticker", "tgpack"],
  category: "sticker",
  description: "Download and convert Telegram sticker packs",
  usage: ".tgs <telegram sticker link>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const trimmed = args.join(" ").trim();
    if (!trimmed) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text:
            "🎴 *Telegram Sticker Downloader*\n\nUsage: .tgs <telegram sticker link>\n\nExample: .tgs https://t.me/addstickers/JodelStoriesHub\n\n" +
            ("> " + footer),
        },
        sendOptions,
      );
    }
    const value = trimmed.split("/addstickers/")[1];
    if (!value) {
      const content = {
        text: "❌ Invalid Telegram sticker link.\n\n> " + footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(chatId, content, sendOptions);
    }
    const content = {
      text: "⏳",
      key: msg.key,
    };
    const options = {
      react: content,
    };
    await sock.sendMessage(chatId, options);
    try {
      const content2 = {
        text: "🎴 *Fetching Telegram sticker pack...*\n\nPack: " + value,
      };
      const sendOptions = {
        quoted: msg,
      };
      const sentMessage = await sock.sendMessage(chatId, content2, sendOptions);
      const text2 =
        "https://api.telegram.org/bot7025486524:AAGNJ3lMa8610p7OAIycwLtNmF9vG8GfboM/getStickerSet?name=" +
        encodeURIComponent(value);
      const cached = await axios.get(text2);
      const data = cached.data;
      if (!data?.ok || !data?.result) {
        throw new Error("Sticker pack not found");
      }
      const result = data.result;
      const is_animated = result.is_animated;
      const length = result.stickers.length;
      const text3 =
        "🎴 *Telegram Sticker Pack*\n\n" +
        ("📦 *Name:* " + result.name + "\n") +
        ("✨ *Type:* " + (is_animated ? "Animated" : "Static") + "\n") +
        ("📊 *Total:* " + length + " stickers\n\n") +
        "⏳ Sending stickers...";
      const options2 = {
        delete: sentMessage.key,
      };
      await sock.sendMessage(chatId, options2);
      const options3 = {
        url: text,
      };
      const newsletterInfo = {
        image: options3,
        caption: text3,
        contextInfo: {
          forwardingScore: 999,
          isForwarded: true,
          forwardedNewsletterMessageInfo: {
            newsletterJid: "120363404082008434@newsletter",
            newsletterName: "𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐌𝐃 𝐕𝟕",
            serverMessageId: 1,
          },
        },
      };
      const sendOptions2 = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, newsletterInfo, sendOptions2);
      for (let count = 0; count < Math.min(length, 30); count++) {
        try {
          const cached2 = await axios.get(
            "https://api.telegram.org/bot7025486524:AAGNJ3lMa8610p7OAIycwLtNmF9vG8GfboM/getFile?file_id=" +
              result.stickers[count].file_id,
          );
          const data2 = cached2.data;
          if (!data2?.ok || !data2?.result?.file_path) {
            continue;
          }
          const cached3 = await axios.get(
            "https://api.telegram.org/file/bot7025486524:AAGNJ3lMa8610p7OAIycwLtNmF9vG8GfboM/" +
              data2.result.file_path,
            {
              responseType: "arraybuffer",
            },
          );
          const fromResult = Buffer.from(cached3.data);
          const options5 = {
            pack: "❄️ SUBZERO-MD ❄️",
            author: "ɱɾ ƒɾαɳƙ σƒc",
            type: StickerTypes.FULL,
            categories: ["🎨", "✨"],
            quality: 50,
            background: "#000000",
          };
          const sticker = new Sticker(fromResult, options5);
          const toBufferResult = await sticker.toBuffer();
          const options6 = {
            sticker: toBufferResult,
          };
          const sendOptions3 = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, options6, sendOptions3);
          await new Promise((resolve) => setTimeout(resolve, 1000));
        } catch (err) {
          console.error("Error sending sticker " + (count + 1) + ":", err);
        }
      }
      const sendOptions3 = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "✅ *Download complete!*\n\nSent " +
            Math.min(length, 30) +
            "/" +
            length +
            " stickers.\n\n> " +
            footer,
        },
        sendOptions3,
      );
      const content3 = {
        text: "✅",
        key: msg.key,
      };
      const options5 = {
        react: content3,
      };
      await sock.sendMessage(chatId, options5);
    } catch (err) {
      console.error("TGS error:", err);
      const content2 = {
        text: "❌",
        key: msg.key,
      };
      const options2 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options2);
      const content3 = {
        text: "❌ *Error:* " + err.message + "\n\n> " + footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content3, sendOptions);
    }
  },
};
