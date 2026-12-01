// Powered by Mr Frank
const { gSpeak } = require("gspeak");
const fs = require("fs");
const path = require("path");
module.exports = {
  command: "tts",
  aliases: ["texttospeech", "speak"],
  category: "tools",
  description: "Convert text to speech and send as an audio message.",
  usage: ".tts <text> [language code]",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    if (!args.length) {
      const sendOptions = {
        quoted: msg,
      };
      return sock.sendMessage(
        chatId,
        {
          text: "*Please provide text for TTS.*\nExample: `.tts Hello world`\nWith language: `.tts Hola mundo es`",
        },
        sendOptions,
      );
    }
    let text = "en";
    if (args.length > 1 && /^[a-z]{2}$/.test(args[args.length - 1])) {
      text = args.pop();
    }
    const trimmed = args.join(" ").trim();
    const joinedPath = path.join(process.cwd(), "tmp", "tts-" + Date.now() + ".mp3");
    const dirnameResult = path.dirname(joinedPath);
    if (!fs.existsSync(dirnameResult)) {
      fs.mkdirSync(dirnameResult, {
        recursive: true,
      });
    }
    try {
      await new Promise((resolve, reject) => {
        const gSpeak2 = new gSpeak(trimmed, text);
        gSpeak2.save(joinedPath, (arg) => {
          if (arg) {
            reject(arg);
          } else {
            resolve();
          }
        });
      });
      const options = {
        url: joinedPath,
      };
      const options2 = {
        audio: options,
        mimetype: "audio/mpeg",
        fileName: "tts.mp3",
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, options2, sendOptions);
    } catch (err) {
      console.error("TTS error:", err.message);
      const content = {
        text: "❌ Failed to generate TTS audio.\nReason: " + err.message,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } finally {
      if (fs.existsSync(joinedPath)) {
        fs.unlinkSync(joinedPath);
      }
    }
  },
};
