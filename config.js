// Powered by Mr Frank
import settings from "./settings.js";
import "dotenv/config";
const value = process.env.PREFIXES ? process.env.PREFIXES.split(",") : [".", "!", "/", "#"];
const options = {
  botName: settings.botName || process.env.BOT_NAME || "SUBZERO-MD",
  botOwner: settings.botOwner || process.env.BOT_OWNER || "Darrell M",
  ownerNumber: settings.ownerNumber || process.env.OWNER_NUMBER || "263719647303",
  author: settings.author || process.env.AUTHOR || "Mr Frank OFC",
  packname: settings.packname || process.env.PACKNAME || "SUBZERO-MD",
  description: settings.description || process.env.DESCRIPTION || "Multi-device WhatsApp bot",
  version: "7.0.0",
  prefixes: value,
  prefix: value[0],
  commandMode: process.env.COMMAND_MODE || "public",
  timeZone: process.env.TIMEZONE || "Africa/Harare",
  channelLink: process.env.CHANNEL_LINK || "https://whatsapp.com/channel/0029Vb7D70MI7BeC0xUnKb05",
  channelInviteKey: process.env.CHANNEL_INVITE_KEY || "0029Vb7D70MI7BeC0xUnKb05",
  repoLink: process.env.REPO_LINK || "https://github.com/mrfrankofcc/SUBZERO-MD",
  updateZipUrl:
    process.env.UPDATE_URL ||
    "https://github.com/mrfrankofcc/SUBZERO-MD/archive/refs/heads/main.zip",
  ytChannel: process.env.YT_CHANNEL || "mrfr4nk",
  autoStatusReact: process.env.AUTO_STATUS_REACT || "false",
  autoStatusReply: process.env.AUTO_STATUS_REPLY || "false",
  autoStatusMsg: process.env.AUTO_STATUS_MSG || "❄️ Seen your status!",
  sessionId: settings.sessionId || process.env.SESSION_ID || "",
  pairingNumber: settings.pairingNumber || process.env.PAIRING_NUMBER || "",
  port: Number(process.env.PORT) || 5000,
  maxStoreMessages: Number(process.env.MAX_STORE_MESSAGES) || 20,
  tempCleanupInterval: Number(process.env.CLEANUP_INTERVAL) || 3600000,
  storeWriteInterval: Number(process.env.STORE_WRITE_INTERVAL) || 10000,
  giphyApiKey: process.env.GIPHY_API_KEY || "qnl7ssQChTdPjsKta2Ax2LMaGXz303tq",
  removeBgKey: process.env.REMOVEBG_KEY || "",
  footer: process.env.BOT_FOOTER || "𝙂𝙚𝙣𝙚𝙧𝙖𝙩𝙚𝙙 𝘽𝙮 𝙎𝙪𝙗𝙕𝙚𝙧𝙤",
  warnCount: 3,
  APIs: {
    xteam: "https://api.xteam.xyz",
    dzx: "https://api.dhamzxploit.my.id",
    lol: "https://api.lolhuman.xyz",
    violetics: "https://violetics.pw",
    neoxr: "https://api.neoxr.my.id",
    zenzapis: "https://zenzapis.xyz",
    akuari: "https://api.akuari.my.id",
    akuari2: "https://apimu.my.id",
    nrtm: "https://fg-nrtm.ddns.net",
    fgmods: "https://api-fgmods.ddns.net",
  },
  APIKeys: {
    "https://api.xteam.xyz": "d90a9e986e18778b",
    "https://api.lolhuman.xyz": "85faf717d0545d14074659ad",
    "https://api.neoxr.my.id": process.env.NEOXR_KEY || "yourkey",
    "https://violetics.pw": "beta",
    "https://zenzapis.xyz": process.env.ZENZAPIS_KEY || "yourkey",
    "https://api-fgmods.ddns.net": "fg-dylux",
  },
};
export default options;
