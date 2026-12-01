// Powered by Mr Frank
const lightweightStore = require("../utils/lightweight_store.js");
const fs = require("fs");
const path = require("path");
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const flag = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL;
async function fileHelper(arg) {
  if (flag) {
    await lightweightStore.saveSetting("clones", arg, null);
  } else {
    const joinedPath = path.join(process.cwd(), "session", "clones", arg);
    if (fs.existsSync(joinedPath)) {
      fs.rmSync(joinedPath, {
        recursive: true,
        force: true,
      });
    }
  }
}
async function fileHelper2() {
  if (flag) {
    const options = (await lightweightStore.getAllSettings("clones")) || {};
    return Object.entries(options)
      .filter(([key, value]) => value && value.status)
      .map(([item]) => item);
  } else {
    const joinedPath = path.join(process.cwd(), "session", "clones");
    if (!fs.existsSync(joinedPath)) {
      return [];
    }
    return fs.readdirSync(joinedPath);
  }
}
async function fn() {
  const value = await fileHelper2();
  for (const value2 of value) {
    await fileHelper(value2);
  }
}
module.exports = {
  command: "stoprent",
  aliases: ["stopclone", "delrent"],
  category: "owner",
  description: "Stop a specific sub-bot or all sub-bots",
  usage: ".stoprent [number/all]",
  ownerOnly: true,
  async handler(sock, quoted, arg, arg2) {
    const { chatId } = arg2;
    if (!global.conns || global.conns.length === 0) {
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "❌ No sub-bots are currently running.",
        },
        sendOptions,
      );
    }
    if (!arg[0]) {
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "❌ Please provide a number from the list or type 'all'.\nExample: `.stoprent 1`",
        },
        sendOptions,
      );
    }
    if (arg[0].toLowerCase() === "all") {
      let count = 0;
      for (const value of global.conns) {
        try {
          await value.logout();
          value.end();
          count++;
        } catch (err) {
          console.error("Error stopping clone:", err.message);
        }
      }
      global.conns = [];
      if (flag) {
        try {
          await fn();
        } catch (err) {
          console.error("Error deleting clone sessions:", err.message);
        }
      } else {
        const joinedPath = path.join(process.cwd(), "session", "clones");
        if (fs.existsSync(joinedPath)) {
          fs.rmSync(joinedPath, {
            recursive: true,
            force: true,
          });
          fs.mkdirSync(joinedPath, {
            recursive: true,
          });
        }
      }
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text:
            "✅ All sub-bots have been stopped and removed.\n\n" +
            ("Stopped: " + count + "\n") +
            ("Storage: " + (flag ? "Database cleared" : "Files deleted")),
        },
        sendOptions,
      );
    }
    const value = parseInt(arg[0], 10) - 1;
    if (isNaN(value) || !global.conns[value]) {
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "❌ Invalid index number. Check `.listrent` first.",
        },
        sendOptions,
      );
    }
    try {
      const value2 = global.conns[value];
      const id = value2.user.id;
      const value3 = id.split(":")[0];
      await value2.logout();
      global.conns.splice(value, 1);
      if (flag) {
        const options = (await lightweightStore.getAllSettings("clones")) || {};
        for (const [item, item2] of Object.entries(options)) {
          if (item2 && item2.userNumber === value3) {
            await fileHelper(item);
            break;
          }
        }
      } else {
        const joinedPath = path.join(process.cwd(), "session", "clones");
        if (fs.existsSync(joinedPath)) {
          const readdirSyncResult = fs.readdirSync(joinedPath);
          for (const value4 of readdirSyncResult) {
            const joinedPath2 = path.join(joinedPath, value4, "session.json");
            if (fs.existsSync(joinedPath2)) {
              try {
                const parsed = JSON.parse(fs.readFileSync(joinedPath2, "utf-8"));
                if (parsed.userNumber === value3) {
                  fs.rmSync(path.join(joinedPath, value4), {
                    recursive: true,
                    force: true,
                  });
                  break;
                }
              } catch (err) {
                continue;
              }
            }
          }
        }
      }
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(
        chatId,
        {
          text:
            "✅ Stopped and removed sub-bot: @" +
            value3 +
            "\n\n" +
            ("Storage: " + (flag ? "Database cleared" : "Files deleted")),
          mentions: [id],
        },
        sendOptions,
      );
    } catch (err) {
      console.error(err);
      const sendOptions = {
        quoted,
      };
      await sock.sendMessage(
        chatId,
        {
          text: "❌ Error while stopping the sub-bot.",
        },
        sendOptions,
      );
    }
  },
};
