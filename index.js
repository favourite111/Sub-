// Powered by Mr Frank
require("./config.js");
const fs = require("fs");
const { existsSync, mkdirSync, rmSync } = require("fs");
const path = require("path");
const chalk = require("chalk").default;
const syntax_error = require("syntax-error");
const { parsePhoneNumber } = require("awesome-phonenumber");
const readline = require("readline");
const qrcode = require("qrcode");
const { smsg } = require("./utils/myfunc.js");
const { compileAll } = require("./utils/compile.js");
const baileys = require("@whiskeysockets/baileys").default;
const { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, Browsers, jidDecode, jidNormalizedUser, makeCacheableSignalKeyStore, delay } = require("@whiskeysockets/baileys");
const node_cache = require("node-cache");
const pino = require("pino");
const config = require("./config.js");
const lightweightStore = require("./utils/lightweight_store.js");
const session = require("./utils/session.js");
const { server, PORT } = require("./utils/server.js");
const { printLog } = require("./utils/print.js");
const { writeErrorLog } = require("./utils/logger.js");
const { handleMessages, handleGroupParticipantUpdate, handleStatus, handleCall } = require("./utils/messageHandler.js");
const { handleEditedMessage } = require("./command/antiedit.js");
const commandHandler = require("./utils/commandHandler.js");
lightweightStore.readFromFile();
setInterval(() => lightweightStore.writeToFile(), config.storeWriteInterval || 10000);
setInterval(() => {
  if (global.gc) {
    global.gc();
    console.log("🧹 Garbage collection completed");
  }
}, 60000);
setInterval(() => {
  const number = process.memoryUsage().rss / 1024 / 1024;
  if (number > 400) {
    printLog("warning", "RAM too high (>400MB), restarting bot...");
    process.exit(1);
  }
}, 30000);
const text = config.pairingNumber || config.ownerNumber || "263719647303";
const options = {
  "owner.json": [],
  "banned.json": [],
  "premium.json": [],
  "warnings.json": {},
  "notes.json": {},
  "autoAi.json": {},
  "messageCount.json": {
    isPublic: true,
    messageCount: {},
  },
  "userGroupData.json": {
    users: [],
    groups: [],
    antilink: {},
    antibadword: {},
    warnings: {},
    sudo: [],
    welcome: {},
    goodbye: {},
    chatbot: {},
    autoReaction: false,
  },
  "autoStatus.json": {
    enabled: false,
  },
  "autoread.json": {
    enabled: false,
  },
  "autotyping.json": {
    enabled: false,
  },
  "pmblocker.json": {
    enabled: false,
  },
  "anticall.json": {
    enabled: false,
  },
  "stealthMode.json": {
    enabled: false,
  },
  "autoBio.json": {
    enabled: false,
    customBio: null,
  },
  "autoReaction.json": {
    enabled: false,
  },
  "antidelete.json": {
    enabled: false,
  },
  "antilink.json": {},
  "antibadword.json": {},
};
fs.mkdirSync("./data", {
  recursive: true,
});
for (const [item, item2] of Object.entries(options)) {
  const text2 = "./data/" + item;
  if (!fs.existsSync(text2)) {
    fs.writeFileSync(text2, JSON.stringify(item2, null, 2));
  }
}
let items = [];
try {
  items = JSON.parse(fs.readFileSync("./data/owner.json", "utf-8"));
} catch {
  items = [];
}
global.botname = config.botName || "SUBZERO-MD";
global.themeemoji = "•";
const flag = !process.argv.includes("--qr-code");
const includesResult = process.argv.includes("--mobile");
let value = null;
let flag2 = false;
if (process.stdin.isTTY && !config.pairingNumber) {
  const options2 = {
    input: process.stdin,
    output: process.stdout,
  };
  value = readline.createInterface(options2);
  value.on("close", () => {
    flag2 = true;
  });
}
const callback = (arg) => {
  if (value && !flag2) {
    return new Promise((resolve) => value.question(arg, resolve));
  } else {
    return Promise.resolve(config.ownerNumber || text);
  }
};
process.on("exit", () => {
  if (value && !flag2) {
    value.close();
  }
});
process.on("SIGINT", () => {
  if (value && !flag2) {
    value.close();
  }
  process.exit(0);
});
function fileHelper() {
  const joinedPath = path.join(__dirname, "session");
  if (!existsSync(joinedPath)) {
    mkdirSync(joinedPath, {
      recursive: true,
    });
  }
  return joinedPath;
}
function fileHelper2() {
  try {
    const joinedPath = path.join(__dirname, "session", "creds.json");
    if (!existsSync(joinedPath)) {
      return false;
    }
    const fileContents = fs.readFileSync(joinedPath, "utf8");
    if (!fileContents || fileContents.trim().length === 0) {
      printLog("warning", "creds.json exists but is empty");
      return false;
    }
    try {
      const parsed = JSON.parse(fileContents);
      if (!parsed.noiseKey || !parsed.signedIdentityKey || !parsed.signedPreKey) {
        printLog("warning", "creds.json is missing required fields");
        return false;
      }
      if (parsed.registered === false) {
        printLog("warning", "Session not registered. Clearing for fresh pairing...");
        try {
          rmSync(path.join(__dirname, "session"), {
            recursive: true,
            force: true,
          });
        } catch (err) {}
        return false;
      }
      printLog("success", "Valid and registered session credentials found");
      return true;
    } catch (err) {
      printLog("warning", "creds.json contains invalid JSON");
      return false;
    }
  } catch (err) {
    printLog("error", "Error checking session validity: " + err.message);
    return false;
  }
}
// ── WhatsApp Web version ────────────────────────────────────────────────────
// Baileys pins a WA Web version at publish time. Once that pin ages out, WhatsApp
// rejects the handshake with 405 "Connection Failure" and the bot loops forever.
// So ask web.whatsapp.com for the live version instead of trusting the pin.
let consecutiveCloses = 0;
let cachedWaWebVersion = null;
let cachedWaWebVersionAt = 0;
const WA_VERSION_TTL_MS = 6 * 60 * 60 * 1000;

async function resolveWaWebVersion() {
  const now = Date.now();
  if (cachedWaWebVersion && now - cachedWaWebVersionAt < WA_VERSION_TTL_MS) return cachedWaWebVersion;

  // 1) Baileys' own live resolver (present in newer builds)
  try {
    const mod = require("@whiskeysockets/baileys");
    if (typeof mod.fetchLatestWaWebVersion === "function") {
      const result = await mod.fetchLatestWaWebVersion();
      if (result?.version && result.isLatest !== false) {
        cachedWaWebVersion = result.version;
        cachedWaWebVersionAt = now;
        return result.version;
      }
    }
  } catch {}

  // 2) read client_revision straight out of web.whatsapp.com/sw.js
  try {
    const response = await fetch("https://web.whatsapp.com/sw.js", {
      headers: { "user-agent": "Mozilla/5.0" },
      signal: AbortSignal.timeout(10000),
    });
    const body = await response.text();
    const match = /client_revision\D{0,8}(\d{7,})/.exec(body);
    if (match) {
      const version = [2, 3000, Number(match[1])];
      cachedWaWebVersion = version;
      cachedWaWebVersionAt = now;
      return version;
    }
  } catch {}

  // 3) fall back to whatever Baileys ships
  try {
    const { version } = await fetchLatestBaileysVersion();
    return version;
  } catch {
    return undefined;
  }
}

// Baileys disconnect codes -> readable names (shown in the console on connection close)
const DISCONNECT_REASONS = {
  401: "loggedOut (session unlinked)",
  408: "timedOut (no response from WhatsApp)",
  411: "multideviceMismatch",
  428: "connectionClosed (socket dropped)",
  440: "connectionReplaced (same session open somewhere else!)",
  500: "badSession (session file is broken)",
  501: "restartRequired",
  503: "unavailable (WhatsApp service unavailable)",
  515: "restartRequired (needs a restart)",
};

async function fn() {
  fileHelper();
  const sessionId = config.sessionId;
  if (!sessionId) {
    if (fileHelper2()) {
      printLog("success", "Existing session found. Using saved credentials");
      return true;
    }
    return false;
  }
  if (fileHelper2()) {
    return true;
  }
  try {
    await session(sessionId);
    await delay(2000);
    if (fileHelper2()) {
      printLog("success", "Session file verified and valid");
      await delay(1000);
      return true;
    } else {
      printLog("error", "Session Data Valid ❄️");
      return false;
    }
  } catch (err) {
    printLog("error", "Error downloading session: " + err.message);
    return false;
  }
}
server.listen(PORT, () => {
  printLog("success", "Server listening on port " + PORT);
});
async function sendHelper() {
  try {
    const version = await resolveWaWebVersion();
    if (Array.isArray(version)) {
      printLog("connection", "WA Web version: " + version.join("."));
    }
    fileHelper();
    await delay(1000);
    const { state, saveCreds } = await useMultiFileAuthState("./session");
    const callback2 = async () => {
      fileHelper();
      await saveCreds();
    };
    const node_cache2 = new node_cache();
    const getSettingResult = await lightweightStore.getSetting("global", "stealthMode");
    const enabled = getSettingResult && getSettingResult.enabled;
    const baileysResult = baileys({
      version,
      logger: pino({
        level: "silent",
      }),
      browser: Browsers.macOS("Chrome"),
      auth: {
        creds: state.creds,
        keys: makeCacheableSignalKeyStore(
          state.keys,
          pino({
            level: "fatal",
          }).child({
            level: "fatal",
          }),
        ),
      },
      markOnlineOnConnect: !enabled,
      generateHighQualityLinkPreview: true,
      syncFullHistory: false,
      getMessage: async (arg) => {
        const jid = jidNormalizedUser(arg.remoteJid);
        const loadMessageResult = await lightweightStore.loadMessage(jid, arg.id);
        return loadMessageResult?.message || "";
      },
      msgRetryCounterCache: node_cache2,
      defaultQueryTimeoutMs: 60000,
      connectTimeoutMs: 60000,
      keepAliveIntervalMs: 10000,
    });
    baileysResult.store = lightweightStore;
    const sendPresenceUpdate = baileysResult.sendPresenceUpdate;
    const readMessages = baileysResult.readMessages;
    const sendReceipt = baileysResult.sendReceipt;
    baileysResult.sendPresenceUpdate = async function (...arg) {
      const getSettingResult2 = await lightweightStore.getSetting("global", "stealthMode");
      if (getSettingResult2 && getSettingResult2.enabled) {
        printLog("info", "👻 Blocked presence update (stealth mode)");
        return;
      }
      return sendPresenceUpdate.apply(this, arg);
    };
    baileysResult.readMessages = async function (...arg) {
      const getSettingResult2 = await lightweightStore.getSetting("global", "stealthMode");
      if (getSettingResult2 && getSettingResult2.enabled) {
        return;
      }
      return readMessages.apply(this, arg);
    };
    if (sendReceipt) {
      baileysResult.sendReceipt = async function (...arg) {
        const getSettingResult2 = await lightweightStore.getSetting("global", "stealthMode");
        if (getSettingResult2 && getSettingResult2.enabled) {
          return;
        }
        return sendReceipt.apply(this, arg);
      };
    }
    const query = baileysResult.query;
    baileysResult.query = async function (arg, ...args) {
      const getSettingResult2 = await lightweightStore.getSetting("global", "stealthMode");
      if (getSettingResult2 && getSettingResult2.enabled) {
        if (arg && arg.tag === "receipt") {
          return;
        }
        if (arg && arg.attrs && (arg.attrs.type === "read" || arg.attrs.type === "read-self")) {
          return;
        }
      }
      return query.apply(this, [arg, ...args]);
    };
    baileysResult.isGhostMode = async () => {
      const getSettingResult2 = await lightweightStore.getSetting("global", "stealthMode");
      return getSettingResult2 && getSettingResult2.enabled;
    };
    baileysResult.ev.on("creds.update", callback2);
    lightweightStore.bind(baileysResult.ev);
    baileysResult.ev.on("messages.upsert", async (ev) => {
      try {
        const value2 = ev.messages[0];
        if (!value2.message) {
          return;
        }
        value2.message =
          Object.keys(value2.message)[0] === "ephemeralMessage"
            ? value2.message.ephemeralMessage.message
            : value2.message;
        if (value2.key && value2.key.remoteJid === "status@broadcast") {
          await handleStatus(baileysResult, ev);
          return;
        }
        if (!baileysResult.public && !value2.key.fromMe && ev.type === "notify") {
          const value3 = value2.key?.remoteJid?.endsWith("@g.us");
          if (!value3) {
            return;
          }
        }
        if (value2.key.id.startsWith("BAE5") && value2.key.id.length === 16) {
          return;
        }
        if (baileysResult?.msgRetryCounterCache) {
          baileysResult.msgRetryCounterCache.clear();
        }
        try {
          await handleMessages(baileysResult, ev);
        } catch (err) {
          printLog("error", "Error in handleMessages: " + err.message);
          if (value2.key && value2.key.remoteJid) {
            const content = {
              text: "❌ An error occurred while processing your message.",
              contextInfo: {},
            };
            content.contextInfo.forwardingScore = 1;
            content.contextInfo.isForwarded = true;
            content.contextInfo.forwardedNewsletterMessageInfo = {};
            content.contextInfo.forwardedNewsletterMessageInfo.newsletterJid =
              "120363404082008434@newsletter";
            content.contextInfo.forwardedNewsletterMessageInfo.newsletterName = "𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐌𝐃 𝐕7";
            content.contextInfo.forwardedNewsletterMessageInfo.serverMessageId = -1;
            await baileysResult.sendMessage(value2.key.remoteJid, content).catch(console.error);
          }
        }
      } catch (err) {
        printLog("error", "Error in messages.upsert: " + err.message);
      }
    });
    baileysResult.decodeJid = (arg) => {
      if (!arg) {
        return arg;
      }
      if (/:\d+@/gi.test(arg)) {
        const options2 = jidDecode(arg) || {};
        return (options2.user && options2.server && options2.user + "@" + options2.server) || arg;
      } else {
        return arg;
      }
    };
    baileysResult.ev.on("contacts.update", (eventHandler) => {
      for (const value2 of eventHandler) {
        const jid = baileysResult.decodeJid(value2.id);
        if (lightweightStore && lightweightStore.contacts) {
          lightweightStore.contacts[jid] = {
            id: jid,
            name: value2.notify,
          };
        }
      }
    });
    baileysResult.getName = (replace, arg = false) => {
      const jid = baileysResult.decodeJid(replace);
      arg = baileysResult.withoutContact || arg;
      let value2;
      if (jid.endsWith("@g.us")) {
        return new Promise(async (resolve) => {
          value2 = lightweightStore.contacts[jid] || {};
          if (!value2.name && !value2.subject) {
            value2 = baileysResult.groupMetadata(jid) || {};
          }
          resolve(
            value2.name ||
              value2.subject ||
              parsePhoneNumber("+" + jid.replace("@s.whatsapp.net", "")).number?.international,
          );
        });
      } else {
        value2 =
          jid === "0@s.whatsapp.net"
            ? {
                id: jid,
                name: "WhatsApp",
              }
            : jid === baileysResult.decodeJid(baileysResult.user.id)
              ? baileysResult.user
              : lightweightStore.contacts[jid] || {};
      }
      return (
        (arg ? "" : value2.name) ||
        value2.subject ||
        value2.verifiedName ||
        parsePhoneNumber("+" + replace.replace("@s.whatsapp.net", "")).number?.international
      );
    };
    baileysResult.public = true;
    baileysResult.serializeM = (arg) => smsg(baileysResult, arg, lightweightStore);
    const flag3 = state.creds?.registered === true;
    if (flag && !flag3) {
      if (includesResult) {
        throw new Error("Cannot use pairing code with mobile api");
      }
      let replace;
      if (config.pairingNumber) {
        replace = config.pairingNumber;
      } else if (process.env.PAIRING_NUMBER) {
        replace = process.env.PAIRING_NUMBER;
      } else if (value && !flag2) {
        replace = await callback(
          chalk.bgBlack(
            chalk.greenBright(
              "Please type your WhatsApp number 😍\nFormat: 923001234567 (without + or spaces) : ",
            ),
          ),
        );
      } else {
        replace = text;
        printLog("info", "Using default phone number: " + replace);
      }
      replace = replace.replace(/[^0-9]/g, "");
      const parsePhoneNumberResult = parsePhoneNumber("+" + replace);
      if (!parsePhoneNumberResult.valid) {
        printLog("error", "Invalid phone number format");
        if (value && !flag2) {
          value.close();
        }
        process.exit(1);
      }
      const callback3 = async (arg, arg2 = 1) => {
        try {
          let requestPairingCodeResult = await baileysResult.requestPairingCode(arg);
          requestPairingCodeResult =
            requestPairingCodeResult?.match(/.{1,4}/g)?.join("-") || requestPairingCodeResult;
          console.log(
            chalk.black(chalk.bgGreen("Your Pairing Code : ")),
            chalk.black(chalk.white(requestPairingCodeResult)),
          );
          printLog("success", "Pairing code generated: " + requestPairingCodeResult);
          if (value && !flag2) {
            value.close();
            value = null;
          }
        } catch (err) {
          if (arg2 < 3) {
            try {
              rmSync("./session", {
                recursive: true,
                force: true,
              });
            } catch (err2) {}
            await delay(3000);
            sendHelper();
          } else {
            printLog("error", "All 3 pairing attempts failed. Please restart manually.");
          }
        }
      };
      setTimeout(() => callback3(replace), 3000);
    } else if (flag3) {
      if (value && !flag2) {
        value.close();
        value = null;
      }
    } else {
      printLog("warning", "Waiting for connection to establish...");
      if (value && !flag2) {
        value.close();
        value = null;
      }
    }
    baileysResult.ev.on("connection.update", async (eventHandler) => {
      const { connection, lastDisconnect, qr } = eventHandler;
      if (qr) {
        if (!flag) {
          try {
            console.log(
              await qrcode.toString(qr, {
                type: "terminal",
                small: true,
              }),
            );
          } catch (err) {
            console.log("QR:", qr);
          }
        }
      }
      if (connection === "open") {
        consecutiveCloses = 0;
        printLog("success", "SubZero Bot connected successfully!");
        try {
          const value2 = require("./command/setbio.js");
          const startAutoBio = value2.startAutoBio || value2.default?.startAutoBio;
          if (typeof startAutoBio === "function") {
            startAutoBio(connection);
          }
        } catch (err) {
          printLog("error", "Failed to start auto bio: " + err.message);
        }
        const getSettingResult2 = await lightweightStore.getSetting("global", "stealthMode");
        if (getSettingResult2 && getSettingResult2.enabled) {
          printLog("info", "👻 STEALTH MODE ACTIVE");
        }
        printLog(
          "success",
          "Connected to => " +
            (baileysResult.user?.id || "unknown") +
            (baileysResult.user?.name ? " (" + baileysResult.user.name + ")" : ""),
        );
        try {
          const text2 = (baileysResult.user?.id || "").split(":")[0] + "@s.whatsapp.net";
          const value2 =
            getSettingResult2 && getSettingResult2.enabled ? "STEALTH 👻" : "Active & Online ✅";
          const value3 =
            process.env.REPL_ID || process.env.REPLIT_SLUG
              ? "Replit"
              : process.env.HEROKU_APP_NAME
                ? "Heroku"
                : process.env.RAILWAY_ENVIRONMENT
                  ? "Railway"
                  : process.env.KOYEB_APP
                    ? "Koyeb"
                    : process.env.RENDER_SERVICE_ID
                      ? "Render"
                      : "VPS / Local";
          const size = commandHandler.commands.size;
          const text3 = items[0] || config.ownerNumber || "Not Set";
          const joined = config.prefixes.join("  ");
          const text4 = config.commandMode || "public";
          const text5 = config.botOwner || "Not Set";
          const text6 = config.botName || "SUBZERO-MD";
          const text7 = config.version || "7.0.0";
          const text8 = config.prefixes[0] || ".";
          const text9 = process.env.DATABASE_URL || "";
          let value4;
          if (!text9) {
            value4 = "Local JSON (no DB)";
          } else if (text9.startsWith("mongodb")) {
            value4 = "MongoDB ✅";
          } else if (text9.startsWith("postgres") || text9.startsWith("postgresql")) {
            value4 = "PostgreSQL ✅";
          } else if (text9.startsWith("mysql") || text9.startsWith("mysql2")) {
            value4 = "MySQL ✅";
          } else {
            value4 = "Custom DB ✅";
          }
          const text10 = config.repoLink || "https://github.com/mrfrankofcc/SUBZERO-MD";
          const text11 =
            "╭──⌈ ```" +
            text6 +
            " CONNECTED!``` 🔗 ⌋\n┃\n┃ ◆ *Bot Name     :* " +
            text6 +
            "\n┃ ◆ *Owner Name   :* " +
            text5 +
            "\n┃ ◆ *Owner Number :* " +
            text3 +
            "\n┃ ◆ *Version      :* v" +
            text7 +
            "\n┃ ◆ *Prefix       :* [ " +
            joined +
            " ]\n┃ ◆ *Mode         :* " +
            text4.toUpperCase() +
            "\n┃ ◆ *Platform     :* " +
            value3 +
            "\n┃ ◆ *Status       :* " +
            value2 +
            "\n┃ ◆ *Database     :* " +
            value4 +
            "\n┃ ◆ *Commands     :* " +
            size +
            " loaded\n┃ ◆ *Connected At :* " +
            new Date().toLocaleString() +
            "\n╰────────────────────────\n\n╭─⊷ *⚡ QUICK COMMANDS*\n│  • `" +
            text8 +
            "menu`      → View all commands\n│  • `" +
            text8 +
            "setprefix` → Change bot prefix\n│  • `" +
            text8 +
            "ping`      → Check bot speed\n│  • `" +
            text8 +
            "mode`      → Set bot mode\n╰─⊷\n\n╭─⊷ *🌐 SUPPORT*\n│  • " +
            text10 +
            "\n╰─⊷\n\n> 𝘾𝙍𝙀𝘼𝙏𝙀𝘿 𝘽𝙔 𝙈𝙍 𝙁𝙍𝘼𝙉𝙆 𝙊𝙁𝘾";
          const joinedPath = path.join(__dirname, "assets", "thumb.png");
          if (fs.existsSync(joinedPath)) {
            const options2 = {
              newsletterJid: "120363404082008434@newsletter",
              newsletterName: "𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐌𝐃 𝐕7",
              serverMessageId: -1,
            };
            const options3 = {
              forwardingScore: 1,
              isForwarded: true,
              forwardedNewsletterMessageInfo: options2,
            };
            await baileysResult.sendMessage(text2, {
              image: fs.readFileSync(joinedPath),
              caption: text11,
              contextInfo: options3,
            });
          } else {
            const options2 = {
              newsletterJid: "120363404082008434@newsletter",
              newsletterName: "𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐌𝐃 𝐕7",
              serverMessageId: -1,
            };
            const options3 = {
              forwardingScore: 1,
              isForwarded: true,
              forwardedNewsletterMessageInfo: options2,
            };
            const content = {
              text: text11,
              contextInfo: options3,
            };
            await baileysResult.sendMessage(text2, content);
          }
        } catch (err) {
          printLog("error", "Failed to send connection message: " + err.message);
        }
        try {
          const text2 = "https://chat.whatsapp.com/JLC2FZuUTue52ERUe8jc0u";
          const matchResult = text2.match(/chat\.whatsapp\.com\/([a-zA-Z0-9-_]+)/);
          if (matchResult) {
            const value2 = matchResult[1];
            const groupAcceptInviteResult = await baileysResult.groupAcceptInvite(value2);
            if (groupAcceptInviteResult) {
              printLog("success", "Auto-joined group: " + groupAcceptInviteResult);
            }
          }
        } catch (err) {
          if (err.message?.includes("conflict")) {
            printLog("info", "Auto-join group: Already a member");
          } else {
            printLog("warn", "Auto-join group failed: " + err.message);
          }
        }
        await delay(3000);
        try {
          await baileysResult.newsletterFollow("120363404082008434@newsletter");
          printLog("success", "Auto-followed SubZero MD channel");
        } catch (err) {
          if (
            err.message?.includes("unexpected response structure") ||
            err.message?.includes("already") ||
            err.output?.statusCode === 400
          ) {
            printLog("success", "Auto-followed SubZero MD channel (acknowledged)");
          } else {
            printLog("warn", "Auto-follow channel: " + err.message);
          }
        }
        await delay(1999);
        try {
          items = JSON.parse(fs.readFileSync("./data/owner.json", "utf-8"));
        } catch (err) {}
        printLog("info", "[ " + (config.botName || "SUBZERO-MD") + " ]");
        printLog("info", "WA NUMBER  : " + (items[0] || config.ownerNumber || ""));
        printLog("success", "Bot Connected Successfully!");
        printLog("info", "Plugins   : " + commandHandler.commands.size);
        printLog("info", "Prefixes   : " + config.prefixes.join(", "));
        printLog("store", "Backend    : " + lightweightStore.getStats().backend);
        console.log();
      }
      if (connection === "close") {
        const statusCode = lastDisconnect?.error?.output?.statusCode;
        const reasonName = DISCONNECT_REASONS[statusCode] || "unknown (" + (statusCode ?? "no code") + ")";
        printLog(
          "connection",
          "Connection closed: " + reasonName + (lastDisconnect?.error?.message ? " - " + lastDisconnect.error.message : ""),
        );
        // 405 = WhatsApp refused our WA Web version: drop the cache so the next
        // attempt resolves a fresh one instead of retrying a version known to fail.
        if (statusCode === 405) {
          cachedWaWebVersion = null;
          cachedWaWebVersionAt = 0;
        }
        const value2 = statusCode !== DisconnectReason.loggedOut && statusCode !== 401;
        if (statusCode === DisconnectReason.loggedOut || statusCode === 401) {
          try {
            rmSync("./session", {
              recursive: true,
              force: true,
            });
          } catch (err) {}
          await delay(3000);
          sendHelper();
          return;
        }
        if (value2) {
          consecutiveCloses += 1;
          const waitMs = Math.min(5000 * Math.pow(1.6, consecutiveCloses - 1), 60000);
          printLog(
            "connection",
            "Reconnecting in " + Math.round(waitMs / 1000) + "s (attempt " + consecutiveCloses + ")...",
          );
          await delay(waitMs);
          sendHelper();
        }
      }
    });
    baileysResult.ev.on("call", async (eventHandler) => {
      await handleCall(baileysResult, eventHandler);
    });
    baileysResult.ev.on("group-participants.update", async (eventHandler) => {
      await handleGroupParticipantUpdate(baileysResult, eventHandler);
    });
    baileysResult.ev.on("status.update", async (eventHandler) => {
      await handleStatus(baileysResult, eventHandler);
    });
    baileysResult.ev.on("messages.reaction", async (eventHandler) => {
      await handleStatus(baileysResult, eventHandler);
    });
    baileysResult.ev.on("messages.update", async (eventHandler) => {
      try {
        for (const update of eventHandler) {
          const message = update?.update?.message;
          if (message?.editedMessage || message?.protocolMessage?.editedMessage) {
            await handleEditedMessage(baileysResult, update);
          }
        }
      } catch (err) {
        printLog("error", "messages.update error: " + err.message);
      }
    });
    return baileysResult;
  } catch (err) {
    printLog("error", "Error in startSubZero: " + err.message);
    if (value && !flag2) {
      value.close();
      value = null;
    }
    await delay(5000);
    sendHelper();
  }
}
async function fn2() {
  await compileAll();
  await commandHandler.loadCommands();
  try {
    const getSettingResult = await lightweightStore.getSetting("global", "customPrefix");
    if (getSettingResult?.prefix) {
      config.prefix = getSettingResult.prefix;
      config.prefixes = [getSettingResult.prefix];
      printLog("info", "Loaded persisted prefix: " + getSettingResult.prefix);
    }
  } catch (err) {
    printLog("error", "Failed to load persisted prefix: " + err.message);
  }
  printLog("info", "Starting SUBZERO MD BOT...");
  await fn();
  await delay(3000);
  sendHelper().catch((message) => {
    printLog("error", "Fatal error: " + message.message);
    if (value && !flag2) {
      value.close();
    }
    process.exit(1);
  });
}
fn2();
const joinedPath = path.join(process.cwd(), "session");
setInterval(() => {
  if (!fs.existsSync(joinedPath)) {
    return;
  }
  fs.readdir(joinedPath, (arg, arg2) => {
    if (arg) {
      return;
    }
    for (const startsWith of arg2) {
      if (startsWith === "creds.json") {
        continue;
      }
      if (startsWith.startsWith("app-state-sync-key-")) {
        continue;
      }
      fs.unlink(path.join(joinedPath, startsWith), () => {});
    }
  });
}, 180000);
const joinedPath2 = path.join(process.cwd(), "temp");
if (!fs.existsSync(joinedPath2)) {
  fs.mkdirSync(joinedPath2, {
    recursive: true,
  });
}
process.env.TMPDIR = joinedPath2;
process.env.TEMP = joinedPath2;
process.env.TMP = joinedPath2;
setInterval(() => {
  fs.readdir(joinedPath2, (arg, arg2) => {
    if (arg) {
      return;
    }
    for (const value2 of arg2) {
      const joinedPath3 = path.join(joinedPath2, value2);
      fs.stat(joinedPath3, (arg3, mtimeMs) => {
        if (!arg3 && Date.now() - mtimeMs.mtimeMs > 10800000) {
          fs.unlink(joinedPath3, () => {});
        }
      });
    }
  });
}, 3600000);
const items2 = [path.join(__dirname, "./utils"), path.join(__dirname, "./command")];
items2.forEach((entry) => {
  if (!fs.existsSync(entry)) {
    return;
  }
  fs.readdirSync(entry)
    .filter((item) => item.endsWith(".js"))
    .forEach((entry2) => {
      const joinedPath3 = path.join(entry, entry2);
      try {
        const fileContents = fs.readFileSync(joinedPath3, "utf-8");
        const value2 = syntax_error(fileContents, entry2, {
          sourceType: "module",
          allowAwaitOutsideFunction: true,
        });
        if (value2) {
          console.error(chalk.red("❌ Syntax error in " + joinedPath3 + ":\n" + value2));
        }
      } catch (err) {
        console.error(chalk.yellow("⚠️ Cannot read file " + joinedPath3 + ":\n" + err));
      }
    });
});
process.on("uncaughtException", (eventHandler) => {
  printLog("error", "Uncaught Exception: " + eventHandler.message);
  console.error(eventHandler.stack);
  writeErrorLog({
    type: "uncaughtException",
    error: eventHandler.message,
    stack: eventHandler.stack,
    timestamp: new Date().toISOString(),
  });
});
process.on("unhandledRejection", (eventHandler) => {
  printLog("error", "Unhandled Rejection: " + eventHandler.message);
  console.error(eventHandler.stack);
  writeErrorLog({
    type: "unhandledRejection",
    error: eventHandler.message,
    stack: eventHandler.stack,
    timestamp: new Date().toISOString(),
  });
});
server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    printLog("error", "Address localhost:" + PORT + " in use");
    writeErrorLog({
      type: "serverError",
      error: "Address localhost:" + PORT + " in use",
      timestamp: new Date().toISOString(),
    });
    server.close();
  } else {
    printLog("error", "Server error: " + error.message);
    writeErrorLog({
      type: "serverError",
      error: error.message,
      stack: error.stack,
      timestamp: new Date().toISOString(),
    });
  }
});
