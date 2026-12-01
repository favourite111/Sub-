// Powered by Mr Frank
const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const node_webpmux = require("node-webpmux");
const crypto = require("crypto");
module.exports = {
  command: "take",
  aliases: ["steal", "wm"],
  category: "stickers",
  description: "Change sticker pack name",
  usage: ".take <packname> (reply to sticker)",
  async handler(sock, message, args, arg) {
    const { chatId, channelInfo } = arg;
    try {
      const quotedMessage = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      if (!quotedMessage?.stickerMessage) {
        const content = {
          text: "❌ Reply to a sticker with .take <packname>",
          ...channelInfo,
        };
        const sendOptions = {
          quoted: message,
        };
        await sock.sendMessage(chatId, content, sendOptions);
        return;
      }
      const text = args.join(" ") || "Mr Frank OFC";
      try {
        const pollMessage = {
          key: message.message.extendedTextMessage.contextInfo.stanzaId,
          message: quotedMessage,
        };
        const options = {
          logger: console,
          reuploadRequest: sock.updateMediaMessage,
        };
        const downloadMediaMessageResult = await downloadMediaMessage(
          pollMessage,
          "buffer",
          {},
          options,
        );
        if (!downloadMediaMessageResult) {
          const content = {
            text: "❌ Failed to download sticker",
            ...channelInfo,
          };
          const sendOptions = {
            quoted: message,
          };
          await sock.sendMessage(chatId, content, sendOptions);
          return;
        }
        const value = new node_webpmux.Image();
        await value.load(downloadMediaMessageResult);
        const options2 = {
          "sticker-pack-id": crypto.randomBytes(32).toString("hex"),
          "sticker-pack-name": text,
          emojis: ["🤖"],
        };
        const fromResult = Buffer.from([
          73, 73, 42, 0, 8, 0, 0, 0, 1, 0, 65, 87, 7, 0, 0, 0, 0, 0, 22, 0, 0, 0,
        ]);
        const fromResult2 = Buffer.from(JSON.stringify(options2), "utf8");
        const concatResult = Buffer.concat([fromResult, fromResult2]);
        concatResult.writeUIntLE(fromResult2.length, 14, 4);
        value.exif = concatResult;
        const saveResult = await value.save(null);
        const options3 = {
          sticker: saveResult,
          ...channelInfo,
        };
        const sendOptions = {
          quoted: message,
        };
        await sock.sendMessage(chatId, options3, sendOptions);
      } catch (err) {
        console.error("Sticker processing error:", err);
        const content = {
          text: "❌ Error processing sticker",
          ...channelInfo,
        };
        const sendOptions = {
          quoted: message,
        };
        await sock.sendMessage(chatId, content, sendOptions);
      }
    } catch (err) {
      console.error("Error in take command:", err);
      const content = {
        text: "❌ Error processing command",
        ...channelInfo,
      };
      const sendOptions = {
        quoted: message,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    }
  },
};
