// Powered by Mr Frank
const lightweightStore = require("../utils/lightweight_store.js");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const useDatabase = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL;
async function loadData() {
  if (useDatabase) {
    const options = (await lightweightStore.getAllSettings("clones")) || {};
    return Object.entries(options)
      .filter(([key, value]) => value && value.status)
      .map(([key, value]) => ({
        authId: key,
        ...value,
      }));
  } else {
    const value = require("fs");
    const value2 = require("path");
    const joined = value2.join(process.cwd(), "session", "clones");
    if (!value.existsSync(joined)) {
      return [];
    }
    const readdirSyncResult = value.readdirSync(joined);
    return readdirSyncResult.map((item) => {
      const joined2 = value2.join(joined, item, "session.json");
      if (value.existsSync(joined2)) {
        try {
          const parsed = JSON.parse(value.readFileSync(joined2, "utf-8"));
          const options = {
            authId: item,
            ...parsed,
          };
          return options;
        } catch (err) {
          const options = {
            authId: item,
            status: "unknown",
          };
          return options;
        }
      }
      const options = {
        authId: item,
        status: "unknown",
      };
      return options;
    });
  }
}
module.exports = {
  command: "listrent",
  aliases: ["listclone", "botclones"],
  category: "owner",
  description: "List all currently active sub-bots",
  usage: ".listrent",
  async handler(sock, quoted, args, extra) {
    const { chatId } = extra;
    const items = global.conns || [];
    const value = await loadData();
    if (items.length === 0 && value.length === 0) {
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "*❌ No sub-bots are currently active or stored.*",
        },
        sendOptions,
      );
    }
    let text = "*─── [ CLONE BOTS ] ───*\n\n";
    text += "*Storage:* " + (useDatabase ? "Database 🗄️" : "File System 📁") + "\n\n";
    if (items.length > 0) {
      text += "*🟢 ONLINE CLONES:*\n\n";
      items.forEach((entry, entry2) => {
        const user = entry.user;
        text += "*" + (entry2 + 1) + ".* @" + user.id.split(":")[0] + "\n";
        text += "   └ Name: " + (user.name || "Sub-Bot") + "\n";
        text += "   └ Status: Connected ✅\n\n";
      });
    }
    if (useDatabase && value.length > 0) {
      const filtered = value.filter((item) => {
        return !items.some((item2) => {
          const value2 = item2.user.id.split(":")[0];
          return item.userNumber === value2;
        });
      });
      if (filtered.length > 0) {
        text += "*⚪ STORED CLONES (Offline):*\n\n";
        filtered.forEach((entry, entry2) => {
          text += "*" + (entry2 + 1) + ".* ID: " + entry.authId + "\n";
          text += "   └ Number: " + (entry.userNumber || "N/A") + "\n";
          text += "   └ Status: " + (entry.status || "offline") + "\n";
          if (entry.createdAt) {
            const date = new Date(entry.createdAt);
            text += "   └ Created: " + date.toLocaleString() + "\n";
          }
          text += "\n";
        });
      }
    }
    text += "*Total Online:* " + items.length + "\n";
    if (useDatabase) {
      text += "*Total Stored:* " + value.length;
    }
    const mapped = items.map((item) => item.user.id);
    const content = {
      text,
      mentions: mapped,
    };
    const sendOptions = {
      quoted,
    };
    await sock.sendMessage(chatId, content, sendOptions);
  },
};
