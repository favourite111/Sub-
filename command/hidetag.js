// Powered by Mr Frank
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
const fs = require("fs");
const path = require("path");
async function ensureDataFile(arg, extension) {
  const stream = await downloadContentFromMessage(arg, extension);
  let fromResult = Buffer.from([]);
  for await (const value of stream) {
    fromResult = Buffer.concat([fromResult, value]);
  }
  const dirPath = path.join(__dirname, "../temp/", Date.now() + "." + extension);
  if (!fs.existsSync(path.dirname(dirPath))) {
    fs.mkdirSync(path.dirname(dirPath), {
      recursive: true,
    });
  }
  fs.writeFileSync(dirPath, fromResult);
  return dirPath;
}
module.exports = {
  command: "hidetag",
  aliases: ["ht", "htag"],
  category: "admin",
  description: "Tag all non-admin members without showing their names",
  usage: ".hidetag <message> or reply to message",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const isBotAdmin = extra.isBotAdmin;
    const text = extra.rawText || "";
    const trimmed = text.slice(8).trim();
    if (!isBotAdmin) {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ *Please make the bot an admin first*",
        },
        sendOptions,
      );
      return;
    }
    const groupMetadataResult = await sock.groupMetadata(chatId);
    const items = groupMetadataResult.participants || [];
    const mapped = items.filter((item) => !item.admin).map((item) => item.id);
    const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    if (quotedMessage) {
      let options = {};
      if (quotedMessage.imageMessage) {
        const value = await ensureDataFile(quotedMessage.imageMessage, "image");
        const options2 = {
          url: value,
        };
        const options3 = {
          image: options2,
          caption: trimmed || quotedMessage.imageMessage.caption || "",
          mentions: mapped,
        };
        options = options3;
      } else if (quotedMessage.videoMessage) {
        const value = await ensureDataFile(quotedMessage.videoMessage, "video");
        const options2 = {
          url: value,
        };
        const options3 = {
          video: options2,
          caption: trimmed || quotedMessage.videoMessage.caption || "",
          mentions: mapped,
        };
        options = options3;
      } else if (quotedMessage.conversation || quotedMessage.extendedTextMessage) {
        const content = {
          text: quotedMessage.conversation || quotedMessage.extendedTextMessage.text,
          mentions: mapped,
        };
        options = content;
      } else if (quotedMessage.documentMessage) {
        const value = await ensureDataFile(quotedMessage.documentMessage, "document");
        const options2 = {
          url: value,
        };
        options = {
          document: options2,
          fileName: quotedMessage.documentMessage.fileName,
          caption: trimmed || "",
          mentions: mapped,
        };
      }
      if (Object.keys(options).length > 0) {
        await sock.sendMessage(chatId, options);
      }
    } else {
      const content = {
        text: trimmed || "📢 *Announcement for all members*",
        mentions: mapped,
      };
      await sock.sendMessage(chatId, content);
    }
  },
};
