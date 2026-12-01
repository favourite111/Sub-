// Powered by Mr Frank
const axios = require("axios");
const { Sticker, StickerTypes } = require("wa-sticker-formatter");
module.exports = {
  command: "quoted",
  aliases: ["q", "fakereply"],
  category: "stickers",
  description: "Generate a quote sticker from text",
  usage: ".quote <text> or reply to a message",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const contextInfo = msg.message?.extendedTextMessage?.contextInfo;
    let trimmed = args.join(" ").trim();
    if (!trimmed) {
      const quotedMessage = contextInfo?.quotedMessage;
      const sendOptions = {
        quoted: msg,
      };
      if (!quotedMessage) {
        return sock.sendMessage(
          chatId,
          {
            text: "📝 Please provide text or reply to a message.\n\nUsage: .quote <text>",
          },
          sendOptions,
        );
      }
      trimmed =
        quotedMessage.conversation ||
        quotedMessage.extendedTextMessage?.text ||
        quotedMessage.imageMessage?.caption ||
        quotedMessage.videoMessage?.caption ||
        "Media message";
    }
    const remoteJid =
      contextInfo?.participant ||
      contextInfo?.mentionedJid?.[0] ||
      msg.key.participant ||
      msg.key.remoteJid;
    const [item, item2] = await Promise.allSettled([
      sock.profilePictureUrl(remoteJid, "image"),
      sock.onWhatsApp(remoteJid),
    ]);
    const value =
      item.status === "fulfilled"
        ? item.value
        : "https://i.ibb.co/9HY4wjz/a4c0b1af253197d4837ff6760d5b81c0.jpg";
    const value2 = item2.status === "fulfilled" ? item2.value : null;
    const value3 = sock.store?.contacts?.[remoteJid];
    const value4 =
      value3?.name ||
      value3?.notify ||
      value2?.[0]?.notify ||
      (remoteJid.includes("@s.whatsapp.net")
        ? "+" + remoteJid.replace("@s.whatsapp.net", "")
        : "User");
    try {
      const options = {
        url: value,
      };
      const options2 = {
        id: 1,
        name: value4,
        photo: options,
      };
      const content = {
        entities: [],
        avatar: true,
        from: options2,
        text: trimmed,
        replyMessage: {},
      };
      const response = await axios.post(
        "https://bot.lyo.su/quote/generate",
        {
          type: "quote",
          format: "png",
          backgroundColor: "#FFFFFF",
          width: 1800,
          height: 200,
          scale: 2,
          messages: [content],
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          timeout: 30000,
        },
      );
      if (!response.data?.result?.image) {
        throw new Error("Invalid API response");
      }
      const fromResult = Buffer.from(response.data.result.image, "base64");
      try {
        const options3 = {
          pack: "SubZero MD",
          author: value4,
          type: StickerTypes.FULL,
          categories: ["🤩", "🎉"],
          quality: 100,
          background: "#00000000",
        };
        const toBufferResult = await new Sticker(fromResult, options3).toBuffer();
        const options4 = {
          sticker: toBufferResult,
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options4, sendOptions);
      } catch {
        const options3 = {
          image: fromResult,
          caption: "📝 Quote image (sticker conversion failed)",
        };
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(chatId, options3, sendOptions);
      }
    } catch (err) {
      console.error("Quote plugin error:", err);
      const value5 = err.message.includes("timeout")
        ? "Request timed out."
        : err.message.includes("Invalid API")
          ? "API returned invalid data."
          : "Please try again later.";
      const content = {
        text: "❌ Failed to generate quote. " + value5,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
