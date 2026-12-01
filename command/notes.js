// Powered by Mr Frank
const lightweightStore = require("../utils/lightweight_store.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const useDatabase = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL;
const options = {};
async function fn(arg) {
  if (useDatabase) {
    const setting = await lightweightStore.getSetting(arg, "notes");
    return setting || [];
  } else {
    return options[arg] || [];
  }
}
async function fn2(data, arg2) {
  if (useDatabase) {
    await lightweightStore.saveSetting(data, "notes", arg2);
  } else {
    options[data] = arg2;
  }
}
module.exports = {
  command: "notes",
  aliases: ["note"],
  category: "menu",
  description: "Store, view, and delete your personal notes",
  usage: ".notes <add|all|del|delall> [text|ID]",
  async handler(sock, msg, args, extra) {
    const chatId = extra.chatId || msg.key.remoteJid;
    const remoteJid = msg.key.participant || msg.key.remoteJid;
    try {
      const value = args[0] ? args[0].toLowerCase() : null;
      const trimmed = args.slice(1).join(" ").trim();
      const text =
        "\n╭───── *『 NOTES 』* ───◆\n┃ Store notes for later use\n┃ Storage: " +
        (useDatabase ? "Database 🗄️" : "Memory 📁") +
        "\n┃\n┃ ● Add Note\n┃    .notes add your text here\n┃\n┃ ● Get All Notes\n┃    .notes all\n┃\n┃ ● Delete Note\n┃    .notes del noteID\n┃\n┃ ● Delete All Notes\n┃    .notes delall\n╰━━━━━━━━━━━━━━━━━──⊷";
      if (!value) {
        const content = {
          text,
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      if (value === "add") {
        if (!trimmed) {
          const sendOptions = {
            quoted: msg,
          };
          return await sock.sendMessage(
            chatId,
            {
              text: "*Please write a note to save.*\nExample: .notes add buy milk",
            },
            sendOptions,
          );
        }
        const value2 = await fn(remoteJid);
        const value3 = value2.length + 1;
        value2.push({
          id: value3,
          text: trimmed,
          createdAt: Date.now(),
        });
        await fn2(remoteJid, value2);
        const content = {
          text: "✅ Note saved.\nID: " + value3 + "\nStorage: " + (useDatabase ? "Database" : "Memory"),
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      if (value === "all") {
        const value2 = await fn(remoteJid);
        if (value2.length === 0) {
          const sendOptions = {
            quoted: msg,
          };
          return await sock.sendMessage(
            chatId,
            {
              text: "*You have no notes saved.*",
            },
            sendOptions,
          );
        }
        const joined = value2.map((item) => item.id + ". " + item.text).join("\n");
        const content = {
          text: "*📝 Your Notes:*\n\n" + joined + "\n\n_Total: " + value2.length + " notes_",
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      if (value === "del") {
        const number = parseInt(args[1], 10);
        const value2 = await fn(remoteJid);
        if (!number || !value2.find((item) => item.id === number)) {
          const sendOptions = {
            quoted: msg,
          };
          return await sock.sendMessage(
            chatId,
            {
              text: "Invalid note ID.\nExample: .notes del 1",
            },
            sendOptions,
          );
        }
        const filtered = value2.filter((item) => item.id !== number);
        await fn2(remoteJid, filtered);
        const content = {
          text: "*✅ Note ID " + number + " deleted.*",
        };
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(chatId, content, sendOptions);
      }
      if (value === "delall") {
        const length = await fn(remoteJid);
        if (length.length === 0) {
          const sendOptions = {
            quoted: msg,
          };
          return await sock.sendMessage(
            chatId,
            {
              text: "*You have no notes to delete.*",
            },
            sendOptions,
          );
        }
        await fn2(remoteJid, []);
        const sendOptions = {
          quoted: msg,
        };
        return await sock.sendMessage(
          chatId,
          {
            text: "*✅ All notes deleted successfully.*",
          },
          sendOptions,
        );
      }
      const content = {
        text,
      };
      const sendOptions = {
        quoted: msg,
      };
      return await sock.sendMessage(chatId, content, sendOptions);
    } catch (err) {
      console.error("Notes Command Error:", err);
      const sendOptions = {
        quoted: msg,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Error in notes module.",
        },
        sendOptions,
      );
    }
  },
};
