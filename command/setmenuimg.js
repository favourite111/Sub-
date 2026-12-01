// Powered by Mr Frank
const { downloadMediaMessage } = require("@whiskeysockets/baileys");
const axios = require("axios");
const form_data = require("form-data");
const fs_extra = require("fs-extra");
const path = require("path");
const os = require("os");
const lightweightStore = require("../utils/lightweight_store.js");
const config = require("../config.js");
const footer = config.footer;
const options = {
  BASE_URL: "https://mrfrankk-cdn.hf.space",
  API_KEY: "subzero",
  DEFAULT_PATH: "ice/",
};
function fn(includes) {
  const options2 = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/gif": ".gif",
    "image/webp": ".webp",
    "video/mp4": ".mp4",
    "video/quicktime": ".mov",
    "video/x-matroska": ".mkv",
  };
  for (const [item, item2] of Object.entries(options2)) {
    if (includes.includes(item)) {
      return item2;
    }
  }
  return ".bin";
}
module.exports = {
  command: "setmenuimg",
  aliases: ["setmenuimage", "menuimg", "setmenuvid"],
  category: "owner",
  description: "Set a custom image or video for the menu (reply to media)",
  usage: ".setmenuimg (reply to an image or video)",
  strictOwnerOnly: true,
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const senderIsOwnerOrSudo = msg.key.fromMe || extra.senderIsOwnerOrSudo;
    if (!senderIsOwnerOrSudo) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "_❗ This Command Can Only Be Used By My Owner!_",
        },
        sendOptions,
      );
    }
    if (args[0]?.toLowerCase() === "reset" || args[0]?.toLowerCase() === "clear") {
      await lightweightStore.saveSetting("global", "menuImage", null);
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "✅ Menu image reset to default.",
        },
        sendOptions,
      );
    }
    const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    const stanzaId = msg.message?.extendedTextMessage?.contextInfo?.stanzaId;
    if (!quotedMessage || !stanzaId) {
      const content = {
        text:
          "╭━━━〔 *🖼️ SET MENU IMAGE* 〕━━━┈\n┃\n┃ Reply to an *image or video* with\n┃ this command to set it as the\n┃ menu photo.\n┃\n┃ • .setmenuimg reset → clear custom\n┃\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━┈\n> " +
          footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(chatId, content, sendOptions);
    }
    const items = ["imageMessage", "videoMessage"];
    const found = items.find((item) => quotedMessage[item]);
    if (!found) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "❌ Please reply to an *image* or *video* only.",
        },
        sendOptions,
      );
    }
    const content = {
      text: "⬆️",
      key: msg.key,
    };
    const options2 = {
      react: content,
    };
    await sock.sendMessage(chatId, options2);
    let filePath = null;
    try {
      const mimetype = quotedMessage[found];
      const value = mimetype.mimetype || (found === "videoMessage" ? "video/mp4" : "image/jpeg");
      const value2 = found === "videoMessage";
      const options3 = {
        remoteJid: chatId,
        id: stanzaId,
        fromMe: false,
        participant:
          msg.message?.extendedTextMessage?.contextInfo?.participant || msg.key.participant,
      };
      const pollMessage = {
        key: options3,
        message: quotedMessage,
      };
      const downloadMediaMessageResult = await downloadMediaMessage(pollMessage, "buffer", {});
      if (!downloadMediaMessageResult) {
        throw new Error("Failed to download media");
      }
      const value3 = fn(value);
      const value4 = "menuimg_" + Date.now() + value3;
      filePath = path.join(os.tmpdir(), value4);
      fs_extra.writeFileSync(filePath, downloadMediaMessageResult);
      const form_data2 = new form_data();
      form_data2.append("file", fs_extra.createReadStream(filePath), value4);
      form_data2.append("path", options.DEFAULT_PATH);
      const response = await axios.post(options.BASE_URL + "/upload", form_data2, {
        headers: {
          ...form_data2.getHeaders(),
          "X-API-Key": options.API_KEY,
        },
        timeout: 60000,
        maxContentLength: 104857600,
      });
      if (!response.data?.success) {
        throw new Error(response.data?.message || "Upload failed");
      }
      const url = response.data.cdnUrl || response.data.url;
      await lightweightStore.saveSetting("global", "menuImage", {
        url,
        type: value2 ? "video" : "image",
      });
      const content2 = {
        text: "✅",
        key: msg.key,
      };
      const options4 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options4);
      const content3 = {
        text:
          "✅ *Menu " +
          (value2 ? "video" : "image") +
          " set successfully!*\n\n🔗 `" +
          url +
          "`\n\nUse *.menu* to see it in action.\nUse *.setmenuimg reset* to revert to default.\n\n> " +
          footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content3, sendOptions);
    } catch (err) {
      console.error("setmenuimg error:", err);
      const content2 = {
        text: "❌",
        key: msg.key,
      };
      const options3 = {
        react: content2,
      };
      await sock.sendMessage(chatId, options3);
      const content3 = {
        text: "❌ *Failed to set menu image*\n\n" + err.message + "\n\n> " + footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content3, sendOptions);
    } finally {
      if (filePath && fs_extra.existsSync(filePath)) {
        try {
          fs_extra.unlinkSync(filePath);
        } catch (err) {}
      }
    }
  },
};
