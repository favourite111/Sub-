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
      if (!fs.existsSync(dataFileResult)) {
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
  command: "delcmd",
  aliases: ["removecmd"],
  category: "owner",
  description: "Delete a sticker command",
  usage: ".delcmd <text>",
  ownerOnly: true,
  async handler(sock, message, args, arg) {
    const { chatId } = arg;
    let joined = args.join(" ");
    if (message.message?.extendedTextMessage?.contextInfo?.quotedMessage?.stickerMessage) {
      const fileSha256 =
        message.message.extendedTextMessage.contextInfo.quotedMessage.stickerMessage.fileSha256;
      if (fileSha256) {
        joined = Buffer.from(fileSha256).toString("base64");
      }
    }
    if (!joined) {
      const sendOptions = {
        quoted: message,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "✳️ Please enter the command name or reply to a sticker",
        },
        sendOptions,
      );
    }
    const value = await fileHelper();
    if (!value[joined]) {
      const found = Object.entries(value).find(([, value]) => value.text === joined);
      if (found) {
        joined = found[0];
      }
    }
    if (value[joined] && value[joined].locked) {
      const sendOptions = {
        quoted: message,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "✳️ You cannot delete this command",
        },
        sendOptions,
      );
    }
    if (!value[joined]) {
      const sendOptions = {
        quoted: message,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "⚠️ Command not found",
        },
        sendOptions,
      );
    }
    delete value[joined];
    await fileHelper2(value);
    const sendOptions = {
      quoted: message,
    };
    await sock.sendMessage(
      chatId,
      {
        text: "✅ Command deleted",
      },
      sendOptions,
    );
  },
};
