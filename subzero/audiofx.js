// Powered by Mr Frank
const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");
const text =
  "🎧 *Audio Effects* 🎧\n\n• *bass*\n• *blown*\n• *deep*\n• *earrape*\n• *fast*\n• *fat*\n• *nightcore*\n• *reverse*\n• *robot*\n• *slow*\n• *chipmunk*\n\n📌 *Usage:*\nReply to an audio / voice note with:\nExample: *.audiofx bass*";
function fn(arg) {
  if (/bass/i.test(arg)) {
    return "equalizer=f=94:width_type=o:width=2:g=30";
  }
  if (/blown/i.test(arg)) {
    return "acrusher=.1:1:64:0:log";
  }
  if (/deep/i.test(arg)) {
    return "atempo=1,asetrate=44500*2/3";
  }
  if (/earrape/i.test(arg)) {
    return "volume=12";
  }
  if (/fast/i.test(arg)) {
    return "atempo=1.63";
  }
  if (/fat/i.test(arg)) {
    return "atempo=1.6";
  }
  if (/nightcore/i.test(arg)) {
    return "atempo=1.06";
  }
  if (/reverse/i.test(arg)) {
    return "areverse";
  }
  if (/robot/i.test(arg)) {
    return "afftfilt=real='hypot(re,im)*sin(0)':imag='hypot(re,im)*cos(0)'";
  }
  if (/slow/i.test(arg)) {
    return "atempo=0.7";
  }
  if (/tupai|squirrel|chipmunk/i.test(arg)) {
    return "atempo=0.5";
  }
  return null;
}
async function fn2(message) {
  const options = message.message || {};
  const quotedMessage = options.extendedTextMessage?.contextInfo?.quotedMessage;
  const voiceMessage =
    options.audioMessage ||
    options.voiceMessage ||
    quotedMessage?.audioMessage ||
    quotedMessage?.voiceMessage;
  if (!voiceMessage) {
    return null;
  }
  const stream = await downloadContentFromMessage(voiceMessage, "audio");
  const items = [];
  for await (const value of stream) {
    items.push(value);
  }
  return Buffer.concat(items);
}
module.exports = {
  command: "audiofx",
  aliases: [
    "bass",
    "blown",
    "deep",
    "earrape",
    "fast",
    "fat",
    "nightcore",
    "reverse",
    "robot",
    "slow",
    "chipmunk",
  ],
  category: "menu",
  description: "Apply audio effects to voice notes",
  usage: ".bass / .nightcore (reply to audio)",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const joined = msg.body || args.join(" ");
    const value = fn(joined);
    const buffer = await fn2(msg);
    if (!buffer || !value) {
      const content = {
        text,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    }
    try {
      const joinedPath = path.join(process.cwd(), "tmp");
      if (!fs.existsSync(joinedPath)) {
        fs.mkdirSync(joinedPath, {
          recursive: true,
        });
      }
      const joinedPath2 = path.join(joinedPath, "in_" + Date.now() + ".ogg");
      const joinedPath3 = path.join(joinedPath, "out_" + Date.now() + ".ogg");
      fs.writeFileSync(joinedPath2, buffer);
      exec(
        'ffmpeg -y -i "' +
          joinedPath2 +
          '" -af "' +
          value +
          ',aresample=48000,asetpts=N/SR" -c:a libopus -b:a 64k -ac 1 "' +
          joinedPath3 +
          '"',
        async () => {
          const fileContents = fs.readFileSync(joinedPath3);
          const options = {
            audio: fileContents,
            mimetype: "audio/ogg; codecs=opus",
            ptt: true,
          };
          const sendOptions = {
            quoted: msg,
          };
          await sock.sendMessage(chatId, options, sendOptions);
          try {
            fs.unlinkSync(joinedPath2);
          } catch {}
          try {
            fs.unlinkSync(joinedPath3);
          } catch {}
        },
      );
    } catch {
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Audio processing failed. Make sure ffmpeg is installed.",
        },
        sendOptions,
      );
    }
  },
};
