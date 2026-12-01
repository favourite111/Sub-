// Powered by Mr Frank
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
const fs = require("fs");
const path = require("path");
async function fileHelper(arg, extension) {
  const stream = await downloadContentFromMessage(arg, extension);
  let fromResult = Buffer.from([]);
  for await (const value of stream) {
    fromResult = Buffer.concat([fromResult, value]);
  }
  const joinedPath = path.join(__dirname, "../temp/", Date.now() + "." + extension);
  fs.writeFileSync(joinedPath, fromResult);
  return joinedPath;
}
module.exports = {
  command: "tag",
  aliases: ["tagall", "hidetag"],
  category: "admin",
  description: "Tag all group members",
  usage: ".tag [message] or reply to a message",
  groupOnly: true,
  adminOnly: true,
  async handler(sock, message, args, arg) {
    const { chatId, channelInfo } = arg;
    const groupMetadataResult = await sock.groupMetadata(chatId);
    const participants = groupMetadataResult.participants;
    const mapped = participants.map((item) => item.id);
    const quotedMessage = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const joined = args.join(" ");
    if (quotedMessage) {
      let options = {};
      if (quotedMessage.imageMessage) {
        const value = await fileHelper(quotedMessage.imageMessage, "image");
        const options2 = {
          url: value,
        };
        const options3 = {
          image: options2,
          caption: joined || quotedMessage.imageMessage.caption || "",
          mentions: mapped,
          ...channelInfo,
        };
        options = options3;
      } else if (quotedMessage.videoMessage) {
        const value = await fileHelper(quotedMessage.videoMessage, "video");
        const options2 = {
          url: value,
        };
        const options3 = {
          video: options2,
          caption: joined || quotedMessage.videoMessage.caption || "",
          mentions: mapped,
          ...channelInfo,
        };
        options = options3;
      } else if (quotedMessage.conversation || quotedMessage.extendedTextMessage) {
        const content = {
          text: quotedMessage.conversation || quotedMessage.extendedTextMessage.text,
          mentions: mapped,
          ...channelInfo,
        };
        options = content;
      } else if (quotedMessage.documentMessage) {
        const value = await fileHelper(quotedMessage.documentMessage, "document");
        const options2 = {
          url: value,
        };
        options = {
          document: options2,
          fileName: quotedMessage.documentMessage.fileName,
          caption: joined || "",
          mentions: mapped,
          ...channelInfo,
        };
      }
      if (Object.keys(options).length > 0) {
        await sock.sendMessage(chatId, options);
      }
    } else {
      await sock.sendMessage(chatId, {
        text: joined || "Tagged message",
        mentions: mapped,
        ...channelInfo,
      });
    }
  },
};
