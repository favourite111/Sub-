// Powered by Mr Frank
const chalk = require("chalk").default;
const awesome_phonenumber = require("awesome-phonenumber").default ?? require("awesome-phonenumber");
const { parsePhoneNumber } = require("awesome-phonenumber");
const config = require("../config.js");
function fn(arg) {
  if (!arg) {
    return null;
  }
  const length = arg
    .replace("@s.whatsapp.net", "")
    .replace("@lid", "")
    .replace("@g.us", "")
    .split(":")[0];
  if (length.length < 10 && arg.includes("@lid")) {
    return null;
  }
  return length;
}
async function fn2(split, store, trim) {
  try {
    if (trim && trim.trim()) {
      return trim.trim();
    }
    if (store.store?.contacts?.[split]) {
      const value = store.store.contacts[split];
      if (value.name || value.notify) {
        return value.name || value.notify;
      }
    }
    const length = fn(split);
    if (length && length.length >= 10) {
      const valid = awesome_phonenumber("+" + length);
      if (valid.valid) {
        return null;
      }
    }
    return split.split("@")[0].split(":")[0];
  } catch (err) {
    return split.split("@")[0].split(":")[0];
  }
}
async function printMessage(key, sock) {
  try {
    if (!key?.key) {
      return;
    }
    const key2 = key;
    const chatId = key2.key.remoteJid;
    const remoteJid = key2.key.participant || key2.key.remoteJid;
    const endsWith = chatId.endsWith("@g.us");
    const fromMe = key2.key.fromMe;
    let text = "";
    let text2 = "";
    try {
      if (fromMe) {
        text = sock.user?.name || "Owner";
        const value = fn(sock.user?.id || sock.user?.jid);
        if (value) {
          const parsePhoneNumberResult = parsePhoneNumber("+" + value);
          text2 = parsePhoneNumberResult.valid
            ? parsePhoneNumberResult.number?.international || value
            : value;
        }
      } else {
        text = await fn2(remoteJid, sock, key2.pushName);
        const length = fn(remoteJid);
        if (length && length.length >= 10) {
          const value = awesome_phonenumber("+" + length);
          text2 = value.valid ? value.getNumber("international") : length;
        } else {
          text2 = remoteJid.split("@")[0].split(":")[0];
        }
      }
    } catch (err) {
      text = key2.pushName || remoteJid.split("@")[0];
      text2 = remoteJid.split("@")[0].split(":")[0];
    }
    let value = null;
    try {
      if (endsWith) {
        const catchResult = await sock.groupMetadata(chatId).catch(() => null);
        value = catchResult?.subject || null;
      }
    } catch (err) {
      value = null;
    }
    const replace = Object.keys(key2.message || {})[0];
    let text3 = "";
    let count = 0;
    let flag = false;
    if (
      replace === "senderKeyDistributionMessage" ||
      replace === "protocolMessage" ||
      replace === "reactionMessage"
    ) {
      flag = true;
    }
    if (flag) {
      return;
    }
    const options = {
      conversation: "TEXT",
      extendedTextMessage: "TEXT",
      imageMessage: "IMAGE",
      videoMessage: "VIDEO",
      audioMessage: "AUDIO",
      documentMessage: "DOCUMENT",
      stickerMessage: "STICKER",
      contactMessage: "CONTACT",
      locationMessage: "LOCATION",
    };
    if (key2.message) {
      if (replace === "conversation") {
        text3 = key2.message.conversation;
      } else if (replace === "extendedTextMessage") {
        text3 = key2.message.extendedTextMessage?.text || "";
      } else if (replace === "imageMessage") {
        text3 = key2.message.imageMessage?.caption || "[Image]";
        count = key2.message.imageMessage?.fileLength || 0;
      } else if (replace === "videoMessage") {
        text3 = key2.message.videoMessage?.caption || "[Video]";
        count = key2.message.videoMessage?.fileLength || 0;
      } else if (replace === "audioMessage") {
        const count2 = key2.message.audioMessage?.seconds || 0;
        text3 =
          "[Audio " +
          Math.floor(count2 / 60) +
          ":" +
          (count2 % 60).toString().padStart(2, "0") +
          "]";
        count = key2.message.audioMessage?.fileLength || 0;
      } else if (replace === "documentMessage") {
        const text4 = key2.message.documentMessage?.fileName || "Document";
        text3 = "[📄 " + text4 + "]";
        count = key2.message.documentMessage?.fileLength || 0;
      } else if (replace === "stickerMessage") {
        text3 = "[Sticker]";
        count = key2.message.stickerMessage?.fileLength || 0;
      } else if (replace === "contactMessage") {
        text3 = "[👤 " + (key2.message.contactMessage?.displayName || "Contact") + "]";
      } else if (replace === "locationMessage") {
        text3 = "[📍 Location]";
      } else {
        text3 = "[" + replace.replace("Message", "") + "]";
      }
    }
    let text4 = "";
    if (count > 0) {
      const items = ["B", "KB", "MB", "GB"];
      const number = Math.floor(Math.log(count) / Math.log(1024));
      text4 = " (" + (count / Math.pow(1024, number)).toFixed(1) + " " + items[number] + ")";
    }
    const value2 = key2.messageTimestamp
      ? new Date((key2.messageTimestamp.low || key2.messageTimestamp) * 1000)
      : new Date();
    const toLocaleTimeStringResult = value2.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone: config.timeZone || "Asia/Karachi",
    });
    const startsWith =
      text3.startsWith(".") ||
      text3.startsWith("!") ||
      text3.startsWith("#") ||
      text3.startsWith("/");
    const upper = options[replace] || replace.replace("Message", "").toUpperCase();
    console.log(chalk.hex("#00D9FF").bold("╭─────────────────────────────────"));
    console.log(
      chalk.hex("#00D9FF").bold("│") +
        " " +
        chalk.cyan.bold("🤖 Bot") +
        " " +
        chalk.black(chalk.bgCyan.bold(" " + toLocaleTimeStringResult + " ")) +
        " " +
        chalk.magenta.bold(upper) +
        chalk.gray.bold(text4),
    );
    const value3 = text && text !== text2 ? text + " (" + text2 + ")" : text2;
    console.log(
      chalk.hex("#00D9FF").bold("│") +
        " " +
        (fromMe ? chalk.green.bold("📤 ME") : chalk.yellow.bold("📨 FROM")) +
        " " +
        chalk.white.bold(value3),
    );
    if (endsWith && value) {
      console.log(
        chalk.hex("#00D9FF").bold("│") +
          " " +
          chalk.blue.bold("👥 GROUP") +
          " " +
          chalk.white.bold(value),
      );
    } else if (!endsWith) {
      console.log(
        chalk.hex("#00D9FF").bold("│") +
          " " +
          chalk.magenta.bold("💬 PRIVATE") +
          " " +
          chalk.white.bold("Private Chat"),
      );
    }
    if (text3) {
      const count2 = 100;
      const value4 = text3.length > count2 ? text3.substring(0, count2) + "..." : text3;
      const includes =
        text3.includes("SubZero MD") ||
        text3.includes("Pinging...") ||
        text3.includes("*🤖") ||
        (fromMe && text3.includes("*"));
      console.log(
        chalk.hex("#00D9FF").bold("│") +
          " " +
          chalk.hex("#FFD700").bold("💭 MSG") +
          " " +
          (startsWith
            ? chalk.greenBright.bold(value4)
            : includes
              ? chalk.cyan.bold(value4)
              : fromMe
                ? chalk.blueBright.bold(value4)
                : chalk.white.bold(value4)),
      );
    }
    console.log(chalk.hex("#00D9FF").bold("╰─────────────────────────────────"));
    console.log();
  } catch (err) {
    console.log(chalk.red.bold("❌ Error logging message:"), err.message);
    console.log(
      chalk.gray.bold("[" + (key.key?.fromMe ? "ME" : "MSG") + "] " + key.key?.remoteJid),
    );
  }
}
function printLog(arg, arg2) {
  const options = {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: config.timeZone || "Asia/Karachi",
  };
  const toLocaleTimeStringResult = new Date().toLocaleTimeString("en-US", options);
  const options2 = {
    info: chalk.blue,
    success: chalk.green,
    warning: chalk.yellow,
    error: chalk.red,
    connection: chalk.cyan,
    store: chalk.magenta,
  };
  const options22 = options2;
  const options3 = {
    info: "💡",
    success: "✅",
    warning: "⚠️",
    error: "❌",
    connection: "🔌",
    store: "🗄️",
  };
  const white = options22[arg] || chalk.white;
  const text = options3[arg] || "•";
  console.log(
    chalk.gray.bold("[" + toLocaleTimeStringResult + "]") + " " + white(text) + " " + white(arg2),
  );
}
module.exports.printMessage = printMessage;
module.exports.printLog = printLog;
