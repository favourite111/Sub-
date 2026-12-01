// Powered by Mr Frank
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
const { exec } = require("child_process");
const fs = require("fs");
const path = require("path");
const { promisify } = require("util");
const promisifyResult = promisify(exec);
module.exports = {
  command: "vnote",
  aliases: ["voicenote", "vn"],
  category: "tools",
  description: "Convert any audio message into a voice note",
  usage: "Reply to an audio file with .vnote",
  async handler(sock, msg, args, arg) {
    const remoteJid = msg.key.remoteJid;
    const quotedMessage = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    if (!quotedMessage?.audioMessage) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        remoteJid,
        {
          text: "❌ Please reply to an *audio file* to convert it to a voice note.",
        },
        sendOptions,
      );
    }
    const joinedPath = path.join(process.cwd(), "tmp");
    if (!fs.existsSync(joinedPath)) {
      fs.mkdirSync(joinedPath, {
        recursive: true,
      });
    }
    const joinedPath2 = path.join(joinedPath, "vnote_in_" + Date.now());
    const joinedPath3 = path.join(joinedPath, "vnote_out_" + Date.now() + ".ogg");
    try {
      const stream = await downloadContentFromMessage(quotedMessage.audioMessage, "audio");
      let fromResult = Buffer.from([]);
      for await (const value of stream) {
        fromResult = Buffer.concat([fromResult, value]);
      }
      console.log(
        "[VNOTE] original size:",
        fromResult.length,
        "mimetype:",
        quotedMessage.audioMessage.mimetype,
      );
      fs.writeFileSync(joinedPath2, fromResult);
      await promisifyResult(
        'ffmpeg -y -i "' +
          joinedPath2 +
          '" -c:a libopus -b:a 64k -ar 48000 -ac 1 "' +
          joinedPath3 +
          '"',
      );
      const fileContents = fs.readFileSync(joinedPath3);
      console.log("[VNOTE] converted size:", fileContents.length);
      const options = {
        audio: fileContents,
        ptt: true,
        mimetype: "audio/ogg; codecs=opus",
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(remoteJid, options, sendOptions);
    } catch (err) {
      console.error("[VNOTE] Error:", err.message);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        remoteJid,
        {
          text: "❌ Failed to convert audio to voice note.",
        },
        sendOptions,
      );
    } finally {
      try {
        fs.unlinkSync(joinedPath2);
      } catch {}
      try {
        fs.unlinkSync(joinedPath3);
      } catch {}
    }
  },
};
