// Powered by Mr Frank
const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const fs = require("fs");
const path = require("path");
const { UploadFileUgu, TelegraPh } = require("../utils/uploader.js");
async function fn(arg, arg2) {
  const options = {
    logger: arg2.logger,
    reuploadRequest: arg2.updateMediaMessage,
  };
  return await downloadMediaMessage(arg, "buffer", {}, options);
}
function fn2(arg) {
  const contextInfo = arg.message?.extendedTextMessage?.contextInfo;
  if (!contextInfo?.quotedMessage) {
    return null;
  }
  const options = {
    remoteJid: arg.key.remoteJid,
    fromMe: false,
    id: contextInfo.stanzaId,
    participant: contextInfo.participant,
  };
  const pollMessage = {
    key: options,
    message: contextInfo.quotedMessage,
  };
  return pollMessage;
}
function fn3(message) {
  const message2 = message.message;
  if (message2.imageMessage) {
    return ".jpg";
  }
  if (message2.videoMessage) {
    return ".mp4";
  }
  if (message2.audioMessage) {
    return ".mp3";
  }
  if (message2.stickerMessage) {
    return ".webp";
  }
  if (message2.documentMessage) {
    return path.extname(message2.documentMessage.fileName || "") || ".bin";
  }
  return null;
}
module.exports = {
  command: "url",
  aliases: ["geturl", "mediaurl"],
  category: "tools",
  description: "Get a URL for media (image, video, audio, sticker, document).",
  usage: ".url (send or reply to media)",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    try {
      let value = null;
      if (
        msg.message?.imageMessage ||
        msg.message?.videoMessage ||
        msg.message?.audioMessage ||
        msg.message?.stickerMessage ||
        msg.message?.documentMessage
      ) {
        value = msg;
      }
      if (!value) {
        const value2 = fn2(msg);
        if (value2) {
          value = value2;
        }
      }
      if (!value) {
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(
          chatId,
          {
            text: "Send or reply to a media to get a URL.",
          },
          sendOptions,
        );
      }
      const search = fn3(value);
      if (!search) {
        throw new Error("Unsupported media type");
      }
      const buffer = await fn(value, sock);
      if (!buffer) {
        throw new Error("Failed to download media");
      }
      const joinedPath = path.join(process.cwd(), "tmp");
      if (!fs.existsSync(joinedPath)) {
        fs.mkdirSync(joinedPath, {
          recursive: true,
        });
      }
      const joinedPath2 = path.join(joinedPath, "" + Date.now() + search);
      fs.writeFileSync(joinedPath2, buffer);
      let text = "";
      try {
        if ([".jpg", ".png", ".webp"].includes(search)) {
          try {
            text = await TelegraPh(joinedPath2);
          } catch {
            const value2 = await UploadFileUgu(joinedPath2);
            text = typeof value2 === "string" ? value2 : value2.url || value2.url_full || "";
          }
        } else {
          const value2 = await UploadFileUgu(joinedPath2);
          text = typeof value2 === "string" ? value2 : value2.url || value2.url_full || "";
        }
      } finally {
        setTimeout(() => {
          try {
            fs.unlinkSync(joinedPath2);
          } catch {}
        }, 2000);
      }
      if (!text) {
        const sendOptions = {
          quoted: msg,
        };
        return sock.sendMessage(
          chatId,
          {
            text: "Failed to upload media.",
          },
          sendOptions,
        );
      }
      const content = {
        text: "URL: " + text,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("[URL] error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to convert media to URL.",
        },
        sendOptions,
      );
    }
  },
};
