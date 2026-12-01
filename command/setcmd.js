// Powered by Mr Frank
const lightweightStore = require("../utils/lightweight_store.js");
const fs = require("fs");
const path = require("path");
const { dataFile } = require("../utils/paths.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const flag = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL;
const dataFileResult = dataFile("sticker_commands.json");
async function fileHelper() {
  if (flag) {
    const getSetting = await lightweightStore.getSetting("global", "stickerCommands");
    return getSetting || {};
  } else {
    try {
      const dirnameResult = path.dirname(dataFileResult);
      if (!fs.existsSync(dirnameResult)) {
        fs.mkdirSync(dirnameResult, {
          recursive: true,
        });
      }
      if (!fs.existsSync(dataFileResult)) {
        fs.writeFileSync(dataFileResult, JSON.stringify({}));
        return {};
      }
      return JSON.parse(fs.readFileSync(dataFileResult, "utf8"));
    } catch {
      return {};
    }
  }
}
async function fileHelper2(arg) {
  if (flag) {
    await lightweightStore.saveSetting("global", "stickerCommands", arg);
  } else {
    const dirnameResult = path.dirname(dataFileResult);
    if (!fs.existsSync(dirnameResult)) {
      fs.mkdirSync(dirnameResult, {
        recursive: true,
      });
    }
    fs.writeFileSync(dataFileResult, JSON.stringify(arg, null, 2));
  }
}
module.exports = {
  command: "setcmd",
  aliases: ["addcmd"],
  category: "owner",
  description: "Set a sticker command",
  usage: ".setcmd <text>",
  ownerOnly: true,
  async handler(sock, message, args, arg) {
    const { chatId, senderId } = arg;
    if (!message.message?.extendedTextMessage?.contextInfo?.quotedMessage) {
      const sendOptions = {
        quoted: message,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "✳️ Please reply to a sticker to set a command",
        },
        sendOptions,
      );
    }
    const quotedMessage = message.message.extendedTextMessage.contextInfo.quotedMessage;
    if (!quotedMessage.stickerMessage) {
      const sendOptions = {
        quoted: message,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "⚠️ Please reply to a sticker, not a regular message",
        },
        sendOptions,
      );
    }
    const fileSha256 = quotedMessage.stickerMessage.fileSha256;
    if (!fileSha256) {
      const sendOptions = {
        quoted: message,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "⚠️ File SHA256 not found",
        },
        sendOptions,
      );
    }
    const joined = args.join(" ");
    if (!joined) {
      const sendOptions = {
        quoted: message,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "Command text is missing",
        },
        sendOptions,
      );
    }
    const value = await fileHelper();
    const text = Buffer.from(fileSha256).toString("base64");
    if (value[text] && value[text].locked) {
      const sendOptions = {
        quoted: message,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "⚠️ You do not have permission to change this sticker command",
        },
        sendOptions,
      );
    }
    value[text] = {
      text: joined,
      mentionedJid: message.message?.extendedTextMessage?.contextInfo?.mentionedJid || [],
      creator: senderId,
      at: Date.now(),
      locked: false,
    };
    await fileHelper2(value);
    const sendOptions = {
      quoted: message,
    };
    await sock.sendMessage(
      chatId,
      {
        text: "✅ Command saved successfully",
      },
      sendOptions,
    );
  },
};
