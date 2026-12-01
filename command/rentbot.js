// Powered by Mr Frank
const baileys = require("@whiskeysockets/baileys").default;
const { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, makeCacheableSignalKeyStore, Browsers } = require("@whiskeysockets/baileys");
const node_cache = require("node-cache");
const pino = require("pino");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const lightweightStore = require("../utils/lightweight_store.js");
if (!global.conns) {
  global.conns = [];
}
const MONGO_URL = process.env.MONGO_URL;
const POSTGRES_URL = process.env.POSTGRES_URL;
const MYSQL_URL = process.env.MYSQL_URL;
const DB_URL = process.env.DB_URL;
const flag = !!MONGO_URL || !!POSTGRES_URL || !!MYSQL_URL || !!DB_URL;
async function fileHelper(arg, arg2) {
  if (flag) {
    await lightweightStore.saveSetting("clones", arg, arg2);
  } else {
    const joinedPath = path.join(process.cwd(), "session", "clones", arg);
    if (!fs.existsSync(joinedPath)) {
      fs.mkdirSync(joinedPath, {
        recursive: true,
      });
    }
    fs.writeFileSync(path.join(joinedPath, "session.json"), JSON.stringify(arg2));
  }
}
async function fileHelper2(arg) {
  if (flag) {
    return await lightweightStore.getSetting("clones", arg);
  } else {
    const joinedPath = path.join(process.cwd(), "session", "clones", arg, "session.json");
    if (fs.existsSync(joinedPath)) {
      return JSON.parse(fs.readFileSync(joinedPath, "utf-8"));
    }
    return null;
  }
}
async function fileHelper3(arg) {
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
async function fileHelper4() {
  if (flag) {
    const options = (await lightweightStore.getSetting("clones", "all")) || {};
    return Object.keys(options);
  } else {
    const joinedPath = path.join(process.cwd(), "session", "clones");
    if (!fs.existsSync(joinedPath)) {
      return [];
    }
    return fs.readdirSync(joinedPath);
  }
}
module.exports = {
  command: "rentbot",
  aliases: ["botclone", "clonebot"],
  category: "owner",
  description: "Start a sub-bot clone via pairing code",
  usage: ".rentbot 263xxxxxxx",
  ownerOnly: true,
  async handler(sock, quoted, arg, arg2) {
    const { chatId } = arg2;
    if (!arg[0]) {
      const sendOptions = {
        quoted,
      };
      return await sock.sendMessage(
        chatId,
        {
          text: "*Usage:* `.rentbot 262xxx`",
        },
        sendOptions,
      );
    }
    const replaced = arg[0].replace(/[^0-9]/g, "");
    const text = crypto.randomBytes(4).toString("hex");
    const joinedPath = path.join(process.cwd(), "session", "clones", text);
    if (!flag && !fs.existsSync(joinedPath)) {
      fs.mkdirSync(joinedPath, {
        recursive: true,
      });
    }
    async function sendHelper() {
      const { state, saveCreds } = await useMultiFileAuthState(joinedPath);
      const { version } = await fetchLatestBaileysVersion();
      const node_cache2 = new node_cache();
      const baileysResult = baileys({
        version,
        logger: pino({
          level: "silent",
        }),
        printQRInTerminal: false,
        browser: Browsers.macOS("Chrome"),
        auth: {
          creds: state.creds,
          keys: makeCacheableSignalKeyStore(
            state.keys,
            pino({
              level: "fatal",
            }),
          ),
        },
        markOnlineOnConnect: true,
        msgRetryCounterCache: node_cache2,
        connectTimeoutMs: 120000,
        defaultQueryTimeoutMs: 0,
        keepAliveIntervalMs: 30000,
        mobile: false,
      });
      if (!baileysResult.authState.creds.registered) {
        await new Promise((resolve) => setTimeout(resolve, 6000));
        try {
          let requestPairingCodeResult = await baileysResult.requestPairingCode(replaced);
          requestPairingCodeResult =
            requestPairingCodeResult?.match(/.{1,4}/g)?.join("-") || requestPairingCodeResult;
          const text2 =
            "*SubZero MD CLONE SYSTEM*\n\n" +
            ("Code: *" + requestPairingCodeResult + "*\n") +
            ("Storage: *" + (flag ? "Database" : "File System") + "*\n\n") +
            "1. Open WhatsApp Settings\n2. Tap Linked Devices > Link with Phone Number\n3. Enter the code above.\n\n*Tip:* If no popup appears, go to 'Link with phone number' on your phone and enter the code manually.";
          const content = {
            text: text2,
          };
          const sendOptions = {
            quoted,
          };
          await sock.sendMessage(chatId, content, sendOptions);
        } catch (err) {
          console.error("Pairing Error:", err);
          await sock.sendMessage(chatId, {
            text: "❌ Failed to request code. Try again in 1 minute.",
          });
        }
      }
      baileysResult.ev.on("creds.update", async () => {
        await saveCreds();
        if (flag) {
          try {
            await fileHelper(text, {
              userNumber: replaced,
              createdAt: Date.now(),
              status: "active",
            });
          } catch (err) {
            console.error("DB save error:", err.message);
          }
        }
      });
      baileysResult.ev.on("connection.update", async (eventHandler) => {
        const { connection, lastDisconnect } = eventHandler;
        if (connection === "open") {
          global.conns.push(connection);
          if (flag) {
            await fileHelper(text, {
              userNumber: replaced,
              createdAt: Date.now(),
              status: "online",
              connectedAt: Date.now(),
            });
          }
          const sendOptions = {
            quoted,
          };
          await sock.sendMessage(
            chatId,
            {
              text:
                "✔️ SubZero Sub-Bot is now Online!\n\n" +
                ("ID: " + text + "\n") +
                ("Storage: " + (flag ? "Database" : "File System")),
            },
            sendOptions,
          );
        }
        if (connection === "close") {
          const statusCode = lastDisconnect?.error?.output?.statusCode;
          if (statusCode !== DisconnectReason.loggedOut) {
            sendHelper();
          } else {
            await fileHelper3(text);
            const indexOfResult = global.conns.indexOf(connection);
            if (indexOfResult > -1) {
              global.conns.splice(indexOfResult, 1);
            }
          }
        }
      });
      try {
        const { handleMessages } = require("../utils/messageHandler.js");
        handleMessages.ev.on("messages.upsert", async (eventHandler) => {
          await handleMessages(handleMessages, eventHandler);
        });
      } catch (err) {
        console.error("Handler linkage failed:", err.message);
      }
      return baileysResult;
    }
    await sendHelper();
  },
};
