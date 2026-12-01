// Powered by Mr Frank
const fs = require("fs");
const path = require("path");
const isOwner = require("../utils/isOwner.js");
function fileHelper(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      return {
        success: false,
        message: "Directory not found: " + path.basename(filePath),
      };
    }
    const readdirSyncResult = fs.readdirSync(filePath);
    let count = 0;
    for (const value of readdirSyncResult) {
      const joinedPath = path.join(filePath, value);
      const lstatSyncResult = fs.lstatSync(joinedPath);
      if (lstatSyncResult.isDirectory()) {
        fs.rmSync(joinedPath, {
          recursive: true,
          force: true,
        });
      } else {
        fs.unlinkSync(joinedPath);
      }
      count++;
    }
    return {
      success: true,
      message: "Cleared " + count + " items in " + path.basename(filePath),
      count,
    };
  } catch (err) {
    console.error("clearDirectory error:", err);
    return {
      success: false,
      message: "Failed clearing " + path.basename(filePath),
    };
  }
}
async function listHelper() {
  const joinedPath = path.join(process.cwd(), "tmp");
  const joinedPath2 = path.join(process.cwd(), "temp");
  const items = [fileHelper(joinedPath), fileHelper(joinedPath2)];
  const everyResult = items.every((item) => item.success);
  const reduceResult = items.reduce(
    (accumulator, accumulator2) => accumulator + (accumulator2.count || 0),
    0,
  );
  const joined = items.map((item) => item.message).join(" | ");
  const options = {
    success: everyResult,
    message: joined,
    totalDeleted: reduceResult,
  };
  return options;
}
module.exports = {
  command: "cleartmp",
  aliases: ["cleartemp", "tmpclear"],
  category: "owner",
  description: "Clear tmp and temp directories",
  usage: ".cleartmp",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const remoteJid = msg.key.participant || msg.key.remoteJid;
    try {
      const isOwnerResult = await isOwner(remoteJid, sock, chatId);
      if (!msg.key.fromMe && !isOwnerResult) {
        const sendOptions = {
          quoted: msg,
        };
        await sock.sendMessage(
          chatId,
          {
            text: "*This command is only for the owner!*",
          },
          sendOptions,
        );
        return;
      }
      const value = await listHelper();
      const value2 = value.success
        ? "✅ *Temporary Files Cleared!*\n\n" + value.message
        : "❌ *Clear Failed!*\n\n" + value.message;
      const content = {
        text: value2,
      };
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Error in cleartmp command:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Failed to clear temporary files!",
        },
        sendOptions,
      );
    }
  },
};
function timeHelper() {
  listHelper();
  setInterval(listHelper, 3600000);
}
timeHelper();
