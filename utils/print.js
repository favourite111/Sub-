// Powered by Mr Frank
const chalk = require("chalk").default;
const awesome_phonenumber = require("awesome-phonenumber").default ?? require("awesome-phonenumber");
const { parsePhoneNumber } = require("awesome-phonenumber");
const config = require("../config.js");
function stripJid(senderId) {
  if (!senderId) {
    return null;
  }
  const cleanJid = senderId
    .replace("@s.whatsapp.net", "")
    .replace("@lid", "")
    .replace("@g.us", "")
    .split(":")[0];
  if (cleanJid.length < 10 && senderId.includes("@lid")) {
    return null;
  }
  return cleanJid;
}
async function resolveSenderName(senderId, sock, pushName) {
  try {
    if (pushName && pushName.trim()) {
      return pushName.trim();
    }
    if (sock.store?.contacts?.[senderId]) {
      const contact = sock.store.contacts[senderId];
      if (contact.name || contact.notify) {
        return contact.name || contact.notify;
      }
    }
    const cleanJid = stripJid(senderId);
    if (cleanJid && cleanJid.length >= 10) {
      const valid = awesome_phonenumber("+" + cleanJid);
      if (valid.valid) {
        return null;
      }
    }
    return senderId.split("@")[0].split(":")[0];
  } catch (err) {
    return senderId.split("@")[0].split(":")[0];
  }
}
async function printMessage(msg, sock) {
  try {
    if (!msg?.key) {
      return;
    }
    const chatId = msg.key.remoteJid;
    const remoteJid = msg.key.participant || msg.key.remoteJid;
    const isGroup = chatId.endsWith("@g.us");
    const fromMe = msg.key.fromMe;
    let senderName = "";
    let senderNumber = "";
    try {
      if (fromMe) {
        senderName = sock.user?.name || "Owner";
        const cleanJid = stripJid(sock.user?.id || sock.user?.jid);
        if (cleanJid) {
          const parsePhoneNumberResult = parsePhoneNumber("+" + cleanJid);
          senderNumber = parsePhoneNumberResult.valid
            ? parsePhoneNumberResult.number?.international || cleanJid
            : cleanJid;
        }
      } else {
        senderName = await resolveSenderName(remoteJid, sock, msg.pushName);
        const cleanJid = stripJid(remoteJid);
        if (cleanJid && cleanJid.length >= 10) {
          const parsed = awesome_phonenumber("+" + cleanJid);
          senderNumber = parsed.valid ? parsed.getNumber("international") : cleanJid;
        } else {
          senderNumber = remoteJid.split("@")[0].split(":")[0];
        }
      }
    } catch (err) {
      senderName = msg.pushName || remoteJid.split("@")[0];
      senderNumber = remoteJid.split("@")[0].split(":")[0];
    }
    let groupName = null;
    try {
      if (isGroup) {
        const catchResult = await sock.groupMetadata(chatId).catch(() => null);
        groupName = catchResult?.subject || null;
      }
    } catch (err) {
      groupName = null;
    }
    const messageType = Object.keys(msg.message || {})[0];
    let preview = "";
    let count = 0;
    let isIgnored = false;
    if (
      messageType === "senderKeyDistributionMessage" ||
      messageType === "protocolMessage" ||
      messageType === "reactionMessage"
    ) {
      isIgnored = true;
    }
    if (isIgnored) {
      return;
    }
    const typeLabels = {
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
    if (msg.message) {
      if (messageType === "conversation") {
        preview = msg.message.conversation;
      } else if (messageType === "extendedTextMessage") {
        preview = msg.message.extendedTextMessage?.text || "";
      } else if (messageType === "imageMessage") {
        preview = msg.message.imageMessage?.caption || "[Image]";
        count = msg.message.imageMessage?.fileLength || 0;
      } else if (messageType === "videoMessage") {
        preview = msg.message.videoMessage?.caption || "[Video]";
        count = msg.message.videoMessage?.fileLength || 0;
      } else if (messageType === "audioMessage") {
        const count2 = msg.message.audioMessage?.seconds || 0;
        preview =
          "[Audio " +
          Math.floor(count2 / 60) +
          ":" +
          (count2 % 60).toString().padStart(2, "0") +
          "]";
        count = msg.message.audioMessage?.fileLength || 0;
      } else if (messageType === "documentMessage") {
        const fileName = msg.message.documentMessage?.fileName || "Document";
        preview = "[📄 " + fileName + "]";
        count = msg.message.documentMessage?.fileLength || 0;
      } else if (messageType === "stickerMessage") {
        preview = "[Sticker]";
        count = msg.message.stickerMessage?.fileLength || 0;
      } else if (messageType === "contactMessage") {
        preview = "[👤 " + (msg.message.contactMessage?.displayName || "Contact") + "]";
      } else if (messageType === "locationMessage") {
        preview = "[📍 Location]";
      } else {
        preview = "[" + messageType.replace("Message", "") + "]";
      }
    }
    let sizeLabel = "";
    if (count > 0) {
      const units = ["B", "KB", "MB", "GB"];
      const unitIndex = Math.floor(Math.log(count) / Math.log(1024));
      sizeLabel = " (" + (count / Math.pow(1024, unitIndex)).toFixed(1) + " " + units[unitIndex] + ")";
    }
    const timestamp = msg.messageTimestamp
      ? new Date((msg.messageTimestamp.low || msg.messageTimestamp) * 1000)
      : new Date();
    const toLocaleTimeStringResult = timestamp.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone: config.timeZone || "Asia/Karachi",
    });
    const isCommand =
      preview.startsWith(".") ||
      preview.startsWith("!") ||
      preview.startsWith("#") ||
      preview.startsWith("/");
    const upper = typeLabels[messageType] || messageType.replace("Message", "").toUpperCase();
    console.log(chalk.hex("#00D9FF").bold("╭─────────────────────────────────"));
    console.log(
      chalk.hex("#00D9FF").bold("│") +
        " " +
        chalk.cyan.bold("🤖 Bot") +
        " " +
        chalk.black(chalk.bgCyan.bold(" " + toLocaleTimeStringResult + " ")) +
        " " +
        chalk.magenta.bold(upper) +
        chalk.gray.bold(sizeLabel),
    );
    const senderLabel = senderName && senderName !== senderNumber ? senderName + " (" + senderNumber + ")" : senderNumber;
    console.log(
      chalk.hex("#00D9FF").bold("│") +
        " " +
        (fromMe ? chalk.green.bold("📤 ME") : chalk.yellow.bold("📨 FROM")) +
        " " +
        chalk.white.bold(senderLabel),
    );
    if (isGroup && groupName) {
      console.log(
        chalk.hex("#00D9FF").bold("│") +
          " " +
          chalk.blue.bold("👥 GROUP") +
          " " +
          chalk.white.bold(groupName),
      );
    } else if (!isGroup) {
      console.log(
        chalk.hex("#00D9FF").bold("│") +
          " " +
          chalk.magenta.bold("💬 PRIVATE") +
          " " +
          chalk.white.bold("Private Chat"),
      );
    }
    if (preview) {
      const count2 = 100;
      const displayPreview = preview.length > count2 ? preview.substring(0, count2) + "..." : preview;
      const includes =
        displayPreview.includes("SubZero MD") ||
        displayPreview.includes("Pinging...") ||
        displayPreview.includes("*🤖") ||
        (fromMe && displayPreview.includes("*"));
      console.log(
        chalk.hex("#00D9FF").bold("│") +
          " " +
          chalk.hex("#FFD700").bold("💭 MSG") +
          " " +
          (isCommand
            ? chalk.greenBright.bold(displayPreview)
            : includes
              ? chalk.cyan.bold(displayPreview)
              : fromMe
                ? chalk.blueBright.bold(displayPreview)
                : chalk.white.bold(displayPreview)),
      );
    }
    console.log(chalk.hex("#00D9FF").bold("╰─────────────────────────────────"));
    console.log();
  } catch (err) {
    console.log(chalk.red.bold("❌ Error logging message:"), err.message);
    console.log(
      chalk.gray.bold("[" + (msg.key?.fromMe ? "ME" : "MSG") + "] " + msg.key?.remoteJid),
    );
  }
}
function printLog(type, message) {
  const timeOptions = {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: config.timeZone || "Asia/Karachi",
  };
  const toLocaleTimeStringResult = new Date().toLocaleTimeString("en-US", timeOptions);
  const colorMap = {
    info: chalk.blue,
    success: chalk.green,
    warning: chalk.yellow,
    error: chalk.red,
    connection: chalk.cyan,
    store: chalk.magenta,
  };
  const colors = colorMap;
  const emojiMap = {
    info: "💡",
    success: "✅",
    warning: "⚠️",
    error: "❌",
    connection: "🔌",
    store: "🗄️",
  };
  const white = colors[type] || chalk.white;
  const line = emojiMap[type] || "•";
  console.log(
    chalk.gray.bold("[" + toLocaleTimeStringResult + "]") + " " + white(line) + " " + white(message),
  );
}
module.exports.printMessage = printMessage;
module.exports.printLog = printLog;
