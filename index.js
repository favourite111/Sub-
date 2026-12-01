// Powered by Mr Frank
require("./config.js");
const fs = require("fs");
const { existsSync, mkdirSync, rmSync } = require("fs");
const path = require("path");
const chalk = require("chalk").default;
const syntaxError = require("syntax-error");
const { parsePhoneNumber } = require("awesome-phonenumber");
const readline = require("readline");
const qrcode = require("qrcode");
const { smsg } = require("./utils/myfunc.js");
const { compileAll } = require("./utils/compile.js");
const makeWASocket = require("@whiskeysockets/baileys").default;
const { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, Browsers, jidDecode, jidNormalizedUser, makeCacheableSignalKeyStore, delay } = require("@whiskeysockets/baileys");
const NodeCache = require("node-cache");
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
const fallbackNumber = config.pairingNumber || config.ownerNumber || "263719647303";
const defaultDataFiles = {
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
for (const [fileName, defaultContent] of Object.entries(defaultDataFiles)) {
  const filePath = "./data/" + fileName;
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultContent, null, 2));
  }
}
let ownerNumbers = [];
try {
  ownerNumbers = JSON.parse(fs.readFileSync("./data/owner.json", "utf-8"));
} catch {
  ownerNumbers = [];
}
global.botname = config.botName || "SUBZERO-MD";
global.themeemoji = "•";
const usePairingCode = !process.argv.includes("--qr-code");
const isMobileApi = process.argv.includes("--mobile");
let rl = null;
let rlClosed = false;
if (process.stdin.isTTY && !config.pairingNumber) {
  const rlOptions = {
    input: process.stdin,
    output: process.stdout,
  };
  rl = readline.createInterface(rlOptions);
  rl.on("close", () => {
    rlClosed = true;
  });
}
const askForPhoneNumber = (prompt) => {
  if (rl && !rlClosed) {
    return new Promise((resolve) => rl.question(prompt, resolve));
  } else {
    return Promise.resolve(config.ownerNumber || fallbackNumber);
  }
};
process.on("exit", () => {
  if (rl && !rlClosed) {
    rl.close();
  }
});
process.on("SIGINT", () => {
  if (rl && !rlClosed) {
    rl.close();
  }
  process.exit(0);
});
function ensureSessionDir() {
  const sessionDir = path.join(__dirname, "session");
  if (!existsSync(sessionDir)) {
    mkdirSync(sessionDir, {
      recursive: true,
    });
  }
  return sessionDir;
}
function validateSession() {
  try {
    const credsPath = path.join(__dirname, "session", "creds.json");
    if (!existsSync(credsPath)) {
      return false;
    }
    const fileContents = fs.readFileSync(credsPath, "utf8");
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
    const baileysModule = require("@whiskeysockets/baileys");
    if (typeof baileysModule.fetchLatestWaWebVersion === "function") {
      const result = await baileysModule.fetchLatestWaWebVersion();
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

async function prepareSession() {
  ensureSessionDir();
  const sessionId = config.sessionId;
  if (!sessionId) {
    if (validateSession()) {
      printLog("success", "Existing session found. Using saved credentials");
      return true;
    }
    return false;
  }
  if (validateSession()) {
    return true;
  }
  try {
    await session(sessionId);
    await delay(2000);
    if (validateSession()) {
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
async function connectSocket() {
  try {
    const waVersion = await resolveWaWebVersion();
    if (Array.isArray(waVersion)) {
      printLog("connection", "WA Web version: " + waVersion.join("."));
    }
    ensureSessionDir();
    await delay(1000);
    const { state, saveCreds } = await useMultiFileAuthState("./session");
    const onCredsUpdate = async () => {
      ensureSessionDir();
      await saveCreds();
    };
    const msgRetryCache = new NodeCache();
    const stealthSetting = await lightweightStore.getSetting("global", "stealthMode");
    const stealthEnabled = stealthSetting && stealthSetting.enabled;
    const sock = makeWASocket({
      waVersion,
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
      markOnlineOnConnect: !stealthEnabled,
      generateHighQualityLinkPreview: true,
      syncFullHistory: false,
      getMessage: async (key) => {
        const jid = jidNormalizedUser(key.remoteJid);
        const loadMessageResult = await lightweightStore.loadMessage(jid, key.id);
        return loadMessageResult?.message || "";
      },
      msgRetryCounterCache: msgRetryCache,
      defaultQueryTimeoutMs: 60000,
      connectTimeoutMs: 60000,
      keepAliveIntervalMs: 10000,
    });
    sock.store = lightweightStore;
    const originalSendPresenceUpdate = sock.sendPresenceUpdate;
    const originalReadMessages = sock.readMessages;
    const originalSendReceipt = sock.sendReceipt;
    sock.sendPresenceUpdate = async function (...args) {
      const stealthSetting = await lightweightStore.getSetting("global", "stealthMode");
      if (stealthSetting && stealthSetting.enabled) {
        printLog("info", "👻 Blocked presence update (stealth mode)");
        return;
      }
      return originalSendPresenceUpdate.apply(this, args);
    };
    sock.readMessages = async function (...args) {
      const stealthSetting = await lightweightStore.getSetting("global", "stealthMode");
      if (stealthSetting && stealthSetting.enabled) {
        return;
      }
      return originalReadMessages.apply(this, args);
    };
    if (originalSendReceipt) {
      sock.sendReceipt = async function (...args) {
        const stealthSetting = await lightweightStore.getSetting("global", "stealthMode");
        if (stealthSetting && stealthSetting.enabled) {
          return;
        }
        return originalSendReceipt.apply(this, args);
      };
    }
    const originalQuery = sock.query;
    sock.query = async function (iq, ...args) {
      const stealthSetting = await lightweightStore.getSetting("global", "stealthMode");
      if (stealthSetting && stealthSetting.enabled) {
        if (iq && iq.tag === "receipt") {
          return;
        }
        if (iq && iq.attrs && (iq.attrs.type === "read" || iq.attrs.type === "read-self")) {
          return;
        }
      }
      return originalQuery.apply(this, [iq, ...args]);
    };
    sock.isGhostMode = async () => {
      const stealthSetting = await lightweightStore.getSetting("global", "stealthMode");
      return stealthSetting && stealthSetting.enabled;
    };
    sock.ev.on("creds.update", onCredsUpdate);
    lightweightStore.bind(sock.ev);
    sock.ev.on("messages.upsert", async (event) => {
      try {
        const message = event.messages[0];
        if (!message.message) {
          return;
        }
        message.message =
          Object.keys(message.message)[0] === "ephemeralMessage"
            ? message.message.ephemeralMessage.message
            : message.message;
        if (message.key && message.key.remoteJid === "status@broadcast") {
          await handleStatus(sock, event);
          return;
        }
        if (!sock.public && !message.key.fromMe && event.type === "notify") {
          const isGroup = message.key?.remoteJid?.endsWith("@g.us");
          if (!isGroup) {
            return;
          }
        }
        if (message.key.id.startsWith("BAE5") && message.key.id.length === 16) {
          return;
        }
        if (sock?.msgRetryCounterCache) {
          sock.msgRetryCounterCache.clear();
        }
        try {
          await handleMessages(sock, event);
        } catch (err) {
          printLog("error", "Error in handleMessages: " + err.message);
          if (message.key && message.key.remoteJid) {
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
            await sock.sendMessage(message.key.remoteJid, content).catch(console.error);
          }
        }
      } catch (err) {
        printLog("error", "Error in messages.upsert: " + err.message);
      }
    });
    sock.decodeJid = (jid) => {
      if (!jid) {
        return jid;
      }
      if (/:\d+@/gi.test(jid)) {
        const decoded = jidDecode(jid) || {};
        return (decoded.user && decoded.server && decoded.user + "@" + decoded.server) || jid;
      } else {
        return jid;
      }
    };
    sock.ev.on("contacts.update", (event) => {
      for (const contact of event) {
        const jid = sock.decodeJid(contact.id);
        if (lightweightStore && lightweightStore.contacts) {
          lightweightStore.contacts[jid] = {
            id: jid,
            name: contact.notify,
          };
        }
      }
    });
    sock.getName = (inputJid, withoutContact = false) => {
      const jid = sock.decodeJid(inputJid);
      withoutContact = sock.withoutContact || withoutContact;
      let contact;
      if (jid.endsWith("@g.us")) {
        return new Promise(async (resolve) => {
          contact = lightweightStore.contacts[jid] || {};
          if (!contact.name && !contact.subject) {
            contact = sock.groupMetadata(jid) || {};
          }
          resolve(
            contact.name ||
              contact.subject ||
              parsePhoneNumber("+" + jid.replace("@s.whatsapp.net", "")).number?.international,
          );
        });
      } else {
        contact =
          jid === "0@s.whatsapp.net"
            ? {
                id: jid,
                name: "WhatsApp",
              }
            : jid === sock.decodeJid(sock.user.id)
              ? sock.user
              : lightweightStore.contacts[jid] || {};
      }
      return (
        (withoutContact ? "" : contact.name) ||
        contact.subject ||
        contact.verifiedName ||
        parsePhoneNumber("+" + inputJid.replace("@s.whatsapp.net", "")).number?.international
      );
    };
    sock.public = true;
    sock.serializeM = (msg) => smsg(sock, msg, lightweightStore);
    const isRegistered = state.creds?.registered === true;
    if (usePairingCode && !isRegistered) {
      if (isMobileApi) {
        throw new Error("Cannot use pairing code with mobile api");
      }
      let phoneNumber;
      if (config.pairingNumber) {
        phoneNumber = config.pairingNumber;
      } else if (process.env.PAIRING_NUMBER) {
        phoneNumber = process.env.PAIRING_NUMBER;
      } else if (rl && !rlClosed) {
        phoneNumber = await askForPhoneNumber(
          chalk.bgBlack(
            chalk.greenBright(
              "Please type your WhatsApp number 😍\nFormat: 923001234567 (without + or spaces) : ",
            ),
          ),
        );
      } else {
        phoneNumber = fallbackNumber;
        printLog("info", "Using default phone number: " + phoneNumber);
      }
      phoneNumber = phoneNumber.replace(/[^0-9]/g, "");
      const parsedNumber = parsePhoneNumber("+" + phoneNumber);
      if (!parsedNumber.valid) {
        printLog("error", "Invalid phone number format");
        if (rl && !rlClosed) {
          rl.close();
        }
        process.exit(1);
      }
      const generatePairingCode = async (number, attempt = 1) => {
        try {
          let requestPairingCodeResult = await sock.requestPairingCode(number);
          requestPairingCodeResult =
            requestPairingCodeResult?.match(/.{1,4}/g)?.join("-") || requestPairingCodeResult;
          console.log(
            chalk.black(chalk.bgGreen("Your Pairing Code : ")),
            chalk.black(chalk.white(requestPairingCodeResult)),
          );
          printLog("success", "Pairing code generated: " + requestPairingCodeResult);
          if (rl && !rlClosed) {
            rl.close();
            rl = null;
          }
        } catch (err) {
          if (attempt < 3) {
            try {
              rmSync("./session", {
                recursive: true,
                force: true,
              });
            } catch (err2) {}
            await delay(3000);
            connectSocket();
          } else {
            printLog("error", "All 3 pairing attempts failed. Please restart manually.");
          }
        }
      };
      setTimeout(() => generatePairingCode(phoneNumber), 3000);
    } else if (isRegistered) {
      if (rl && !rlClosed) {
        rl.close();
        rl = null;
      }
    } else {
      printLog("warning", "Waiting for connection to establish...");
      if (rl && !rlClosed) {
        rl.close();
        rl = null;
      }
    }
    sock.ev.on("connection.update", async (event) => {
      const { connection, lastDisconnect, qr } = event;
      if (qr) {
        if (!usePairingCode) {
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
          const setbioModule = require("./command/setbio.js");
          const startAutoBio = setbioModule.startAutoBio || setbioModule.default?.startAutoBio;
          if (typeof startAutoBio === "function") {
            startAutoBio(connection);
          }
        } catch (err) {
          printLog("error", "Failed to start auto bio: " + err.message);
        }
        const stealthSetting = await lightweightStore.getSetting("global", "stealthMode");
        if (stealthSetting && stealthSetting.enabled) {
          printLog("info", "👻 STEALTH MODE ACTIVE");
        }
        printLog(
          "success",
          "Connected to => " +
            (sock.user?.id || "unknown") +
            (sock.user?.name ? " (" + sock.user.name + ")" : ""),
        );
        try {
          const ownJid = (sock.user?.id || "").split(":")[0] + "@s.whatsapp.net";
          const botStatus =
            stealthSetting && stealthSetting.enabled ? "STEALTH 👻" : "Active & Online ✅";
          const platform =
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
          const commandCount = commandHandler.commands.size;
          const ownerDisplay = ownerNumbers[0] || config.ownerNumber || "Not Set";
          const prefixList = config.prefixes.join("  ");
          const mode = config.commandMode || "public";
          const ownerName = config.botOwner || "Not Set";
          const botName = config.botName || "SUBZERO-MD";
          const version = config.version || "7.0.0";
          const prefix = config.prefixes[0] || ".";
          const dbUrl = process.env.DATABASE_URL || "";
          let dbLabel;
          if (!dbUrl) {
            dbLabel = "Local JSON (no DB)";
          } else if (dbUrl.startsWith("mongodb")) {
            dbLabel = "MongoDB ✅";
          } else if (dbUrl.startsWith("postgres") || dbUrl.startsWith("postgresql")) {
            dbLabel = "PostgreSQL ✅";
          } else if (dbUrl.startsWith("mysql") || dbUrl.startsWith("mysql2")) {
            dbLabel = "MySQL ✅";
          } else {
            dbLabel = "Custom DB ✅";
          }
          const repoLink = config.repoLink || "https://github.com/mrfrankofcc/SUBZERO-MD";
          const banner =
            "╭──⌈ ```" +
            botName +
            " CONNECTED!``` 🔗 ⌋\n┃\n┃ ◆ *Bot Name     :* " +
            botName +
            "\n┃ ◆ *Owner Name   :* " +
            ownerName +
            "\n┃ ◆ *Owner Number :* " +
            ownerDisplay +
            "\n┃ ◆ *Version      :* v" +
            version +
            "\n┃ ◆ *Prefix       :* [ " +
            prefixList +
            " ]\n┃ ◆ *Mode         :* " +
            mode.toUpperCase() +
            "\n┃ ◆ *Platform     :* " +
            platform +
            "\n┃ ◆ *Status       :* " +
            botStatus +
            "\n┃ ◆ *Database     :* " +
            dbLabel +
            "\n┃ ◆ *Commands     :* " +
            commandCount +
            " loaded\n┃ ◆ *Connected At :* " +
            new Date().toLocaleString() +
            "\n╰────────────────────────\n\n╭─⊷ *⚡ QUICK COMMANDS*\n│  • `" +
            prefix +
            "menu`      → View all commands\n│  • `" +
            prefix +
            "setprefix` → Change bot prefix\n│  • `" +
            prefix +
            "ping`      → Check bot speed\n│  • `" +
            prefix +
            "mode`      → Set bot mode\n╰─⊷\n\n╭─⊷ *🌐 SUPPORT*\n│  • " +
            repoLink +
            "\n╰─⊷\n\n> 𝘾𝙍𝙀𝘼𝙏𝙀𝘿 𝘽𝙔 𝙈𝙍 𝙁𝙍𝘼𝙉𝙆 𝙊𝙁𝘾";
          const thumbPath = path.join(__dirname, "assets", "thumb.png");
          if (fs.existsSync(thumbPath)) {
            const newsletterInfo = {
              newsletterJid: "120363404082008434@newsletter",
              newsletterName: "𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐌𝐃 𝐕7",
              serverMessageId: -1,
            };
            const forwardContext = {
              forwardingScore: 1,
              isForwarded: true,
              forwardedNewsletterMessageInfo: newsletterInfo,
            };
            await sock.sendMessage(ownJid, {
              image: fs.readFileSync(thumbPath),
              caption: banner,
              contextInfo: forwardContext,
            });
          } else {
            const newsletterInfo = {
              newsletterJid: "120363404082008434@newsletter",
              newsletterName: "𝐒𝐔𝐁𝐙𝐄𝐑𝐎 𝐌𝐃 𝐕7",
              serverMessageId: -1,
            };
            const forwardContext = {
              forwardingScore: 1,
              isForwarded: true,
              forwardedNewsletterMessageInfo: newsletterInfo,
            };
            const content = {
              text: banner,
              contextInfo: forwardContext,
            };
            await sock.sendMessage(ownJid, content);
          }
        } catch (err) {
          printLog("error", "Failed to send connection message: " + err.message);
        }
        try {
          const inviteLink = "https://chat.whatsapp.com/JLC2FZuUTue52ERUe8jc0u";
          const matchResult = inviteLink.match(/chat\.whatsapp\.com\/([a-zA-Z0-9-_]+)/);
          if (matchResult) {
            const inviteCode = matchResult[1];
            const groupAcceptInviteResult = await sock.groupAcceptInvite(inviteCode);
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
          await sock.newsletterFollow("120363404082008434@newsletter");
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
          ownerNumbers = JSON.parse(fs.readFileSync("./data/owner.json", "utf-8"));
        } catch (err) {}
        printLog("info", "[ " + (config.botName || "SUBZERO-MD") + " ]");
        printLog("info", "WA NUMBER  : " + (ownerNumbers[0] || config.ownerNumber || ""));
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
        const shouldReconnect = statusCode !== DisconnectReason.loggedOut && statusCode !== 401;
        if (statusCode === DisconnectReason.loggedOut || statusCode === 401) {
          try {
            rmSync("./session", {
              recursive: true,
              force: true,
            });
          } catch (err) {}
          await delay(3000);
          connectSocket();
          return;
        }
        if (shouldReconnect) {
          consecutiveCloses += 1;
          const waitMs = Math.min(5000 * Math.pow(1.6, consecutiveCloses - 1), 60000);
          printLog(
            "connection",
            "Reconnecting in " + Math.round(waitMs / 1000) + "s (attempt " + consecutiveCloses + ")...",
          );
          await delay(waitMs);
          connectSocket();
        }
      }
    });
    sock.ev.on("call", async (event) => {
      await handleCall(sock, event);
    });
    sock.ev.on("group-participants.update", async (event) => {
      await handleGroupParticipantUpdate(sock, event);
    });
    sock.ev.on("status.update", async (event) => {
      await handleStatus(sock, event);
    });
    sock.ev.on("messages.reaction", async (event) => {
      await handleStatus(sock, event);
    });
    sock.ev.on("messages.update", async (event) => {
      try {
        for (const update of event) {
          const message = update?.update?.message;
          if (message?.editedMessage || message?.protocolMessage?.editedMessage) {
            await handleEditedMessage(sock, update);
          }
        }
      } catch (err) {
        printLog("error", "messages.update error: " + err.message);
      }
    });
    return sock;
  } catch (err) {
    printLog("error", "Error in startSubZero: " + err.message);
    if (rl && !rlClosed) {
      rl.close();
      rl = null;
    }
    await delay(5000);
    connectSocket();
  }
}
async function startBot() {
  await compileAll();
  await commandHandler.loadCommands();
  try {
    const prefixSetting = await lightweightStore.getSetting("global", "customPrefix");
    if (prefixSetting?.prefix) {
      config.prefix = prefixSetting.prefix;
      config.prefixes = [prefixSetting.prefix];
      printLog("info", "Loaded persisted prefix: " + prefixSetting.prefix);
    }
  } catch (err) {
    printLog("error", "Failed to load persisted prefix: " + err.message);
  }
  printLog("info", "Starting SUBZERO MD BOT...");
  await prepareSession();
  await delay(3000);
  connectSocket().catch((error) => {
    printLog("error", "Fatal error: " + error.message);
    if (rl && !rlClosed) {
      rl.close();
    }
    process.exit(1);
  });
}
startBot();
const sessionDir = path.join(process.cwd(), "session");
setInterval(() => {
  if (!fs.existsSync(sessionDir)) {
    return;
  }
  fs.readdir(sessionDir, (err, files) => {
    if (err) {
      return;
    }
    for (const fileName of files) {
      if (fileName === "creds.json") {
        continue;
      }
      if (fileName.startsWith("app-state-sync-key-")) {
        continue;
      }
      fs.unlink(path.join(sessionDir, fileName), () => {});
    }
  });
}, 180000);
const tempDir = path.join(process.cwd(), "temp");
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, {
    recursive: true,
  });
}
process.env.TMPDIR = tempDir;
process.env.TEMP = tempDir;
process.env.TMP = tempDir;
setInterval(() => {
  fs.readdir(tempDir, (err, files) => {
    if (err) {
      return;
    }
    for (const fileName of files) {
      const filePath = path.join(tempDir, fileName);
      fs.stat(filePath, (statErr, stats) => {
        if (!statErr && Date.now() - stats.mtimeMs > 10800000) {
          fs.unlink(filePath, () => {});
        }
      });
    }
  });
}, 3600000);
const sourceDirs = [path.join(__dirname, "./utils"), path.join(__dirname, "./command")];
sourceDirs.forEach((sourceDir) => {
  if (!fs.existsSync(sourceDir)) {
    return;
  }
  fs.readdirSync(sourceDir)
    .filter((fileName) => fileName.endsWith(".js"))
    .forEach((fileName) => {
      const filePath = path.join(sourceDir, fileName);
      try {
        const fileContents = fs.readFileSync(filePath, "utf-8");
        const syntaxErrorResult = syntaxError(fileContents, fileName, {
          sourceType: "module",
          allowAwaitOutsideFunction: true,
        });
        if (syntaxErrorResult) {
          console.error(chalk.red("❌ Syntax error in " + filePath + ":\n" + syntaxErrorResult));
        }
      } catch (err) {
        console.error(chalk.yellow("⚠️ Cannot read file " + filePath + ":\n" + err));
      }
    });
});
process.on("uncaughtException", (error) => {
  printLog("error", "Uncaught Exception: " + error.message);
  console.error(error.stack);
  writeErrorLog({
    type: "uncaughtException",
    error: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString(),
  });
});
process.on("unhandledRejection", (reason) => {
  printLog("error", "Unhandled Rejection: " + reason.message);
  console.error(reason.stack);
  writeErrorLog({
    type: "unhandledRejection",
    error: reason.message,
    stack: reason.stack,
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
