// Powered by Mr Frank
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
const config = require("../config.js");
const footer = config.footer;
const ownerNumber = config.ownerNumber;
module.exports = {
  command: "vv2",
  aliases: ["viewonce2", "vvinbox", "vvsave"],
  category: "general",
  description: "Save a view-once media to bot owner's inbox.",
  usage: ".vv2 (reply to a view-once media)",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const remoteJid = msg.key.participant || msg.key.remoteJid;
    try {
      const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      const imageMessage = quotedMessage?.imageMessage;
      const videoMessage = quotedMessage?.videoMessage;
      if (!quotedMessage) {
        const content = {
          text:
            "❌ *Please reply to a view-once media.*\n\nUsage: Reply to a view-once image/video with .vv2\n\n> " +
            footer,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      const viewOnce = imageMessage?.viewOnce || videoMessage?.viewOnce;
      if (!viewOnce) {
        const content = {
          text:
            "❌ *This is not a view-once media.*\n\nPlease reply to a view-once image or video.\n\n> " +
            footer,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      const content = {
        text: "⏳",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      if (imageMessage && imageMessage.viewOnce) {
        const stream = await downloadContentFromMessage(imageMessage, "image");
        let fromResult = Buffer.from([]);
        for await (const value of stream) {
          fromResult = Buffer.concat([fromResult, value]);
        }
        const value = ownerNumber.includes("@s.whatsapp.net")
          ? ownerNumber
          : ownerNumber + "@s.whatsapp.net";
        await sock.sendMessage(value, {
          image: fromResult,
          caption:
            "📸 *View-Once Image Saved*\n\n" +
            ("👤 *From:* @" + remoteJid.split("@")[0] + "\n") +
            ("💬 *Chat:* " + (chatId.includes("g.us") ? "Group" : "Private") + "\n") +
            ("📝 *Caption:* " + (imageMessage.caption || "No caption") + "\n") +
            ("📅 *Time:* " + new Date().toLocaleString() + "\n\n") +
            ("> " + footer),
          mentions: [remoteJid],
        });
        const content2 = {
          text: "✅",
          key: msg.key,
        };
        const options2 = {
          react: content2,
        };
        await sock.sendMessage(chatId, options2);
      } else if (videoMessage && videoMessage.viewOnce) {
        const stream = await downloadContentFromMessage(videoMessage, "video");
        let fromResult = Buffer.from([]);
        for await (const value of stream) {
          fromResult = Buffer.concat([fromResult, value]);
        }
        const value = ownerNumber.includes("@s.whatsapp.net")
          ? ownerNumber
          : ownerNumber + "@s.whatsapp.net";
        await sock.sendMessage(value, {
          video: fromResult,
          caption:
            "🎥 *View-Once Video Saved*\n\n" +
            ("👤 *From:* @" + remoteJid.split("@")[0] + "\n") +
            ("💬 *Chat:* " + (chatId.includes("g.us") ? "Group" : "Private") + "\n") +
            ("📝 *Caption:* " + (videoMessage.caption || "No caption") + "\n") +
            ("📅 *Time:* " + new Date().toLocaleString() + "\n\n") +
            ("> " + footer),
          mentions: [remoteJid],
        });
        const content2 = {
          text: "✅",
          key: msg.key,
        };
        const options2 = {
          react: content2,
        };
        await sock.sendMessage(chatId, options2);
      }
    } catch (err) {
      console.error("Error in vv2 command:", err);
      const content = {
        text: "❌",
        key: msg.key,
      };
      const options = {
        react: content,
      };
      await sock.sendMessage(chatId, options);
      const content2 = {
        text:
          "❌ *Failed to save view-once media.*\n\nError: " +
          err.message +
          "\n\nPlease try again later.\n\n> " +
          footer,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content2, sendOptions);
    }
  },
};
