// Powered by Mr Frank
const qrcode = require("qrcode");
module.exports = {
  command: "qrcode",
  aliases: ["qr"],
  category: "tools",
  description: "Generate a QR code from text",
  usage: ".qrcode <text>",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const slice = args?.join(" ")?.trim();
    if (!slice) {
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "*Provide text to generate QR*\nExample: .qrcode Hello World",
        },
        sendOptions,
      );
    }
    try {
      const toDataURLResult = await qrcode.toDataURL(slice.slice(0, 2048), {
        errorCorrectionLevel: "H",
        scale: 8,
      });
      const options = {
        url: toDataURLResult,
      };
      const options2 = {
        image: options,
        caption: "✅ QR Code Generated",
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options2, sendOptions);
    } catch (err) {
      console.error("QR plugin error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to generate QR code.",
        },
        sendOptions,
      );
    }
  },
};
